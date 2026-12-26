import 'dotenv/config';
import { createHash } from 'node:crypto';
import { exportRecord, processNotices, summary } from '../server/operations';
import { copyFileSync, constants, lstatSync } from 'node:fs';
import { dispatchNotice } from '../server/notices';
import { closeSync, openSync, readFileSync, readdirSync, renameSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { Ledger, evidenceSchema, retentionPolicy } from '../server/ledger';
import { deliverToIntakeEndpoint, readIntakeConfigFromEnv } from '../server/intakeAdapter';
import { privatePath, requireDurableIntake } from '../server/storage';

process.umask(0o077);
const env = process.env;
const [action = 'list', id, approval] = process.argv.slice(2);
const operator = env.FYTER_OPERATOR_ID;
const root = process.cwd();
const check = (ok: unknown) => {
  if (!ok) throw Error('Action refused');
};
let ledger: Ledger | undefined;
try {
  if (action === 'restore') {
    check(operator && approval === '--offline' && env.FYTER_RESTORE_SHA256);
    const source = privatePath(id, root);
    const target = privatePath(env.FYTER_LEDGER_PATH, root, true);
    const verify = (file: string) =>
      check(createHash('sha256').update(readFileSync(file)).digest('hex') === env.FYTER_RESTORE_SHA256);
    verify(source);
    copyFileSync(source, target, constants.COPYFILE_EXCL);
    verify(target);
  }
  const file = privatePath(env.FYTER_LEDGER_PATH, root, action === 'init');
  if (action === 'init') closeSync(openSync(file, 'wx', 0o600));
  ledger = new Ledger(file, retentionPolicy(env));
  ledger.check();
  if (action === 'init') console.log('Initialized private ledger');
  else if (action === 'restore')
    console.log('Restored into new private file. Check outstanding work before switching.');
  else if (action === 'list') {
    check(operator);
    ledger.audit('queue', 'list', operator!);
    console.table(ledger.outstanding());
    console.table(ledger.exceptions());
    console.table(ledger.exports());
  } else if (action === 'worker') {
    check(
      env.FYTER_NOTIFY_QUEUE === 'true' &&
        env.FYTER_MAIL_APPROVED === 'true' &&
        env.FYTER_OPERATORS_APPROVED === 'true',
    );
    const credential = env.CREDENTIALS_DIRECTORY;
    const mail = credential
      ? { ...env, FYTER_MAIL_TOKEN: readFileSync(join(credential, 'mail-token'), 'utf8').trim() }
      : env;
    const results = await processNotices(ledger, mail);
    console.log(JSON.stringify(results));
    if (ledger.exceptions().length) process.exitCode = 1;
  } else if (action === 'backup' || action === 'monitor') {
    const dir = env.FYTER_BACKUP_DIR;
    if (!dir) throw Error('Set a private backup directory');
    const target = privatePath(join(dir, 'fyter-' + Date.now() + '.sqlite'), root, true);
    if (action === 'backup') {
      const temp = target + '.part';
      closeSync(openSync(temp, 'wx', 0o600));
      await ledger.snapshot(temp);
      const copy = new Ledger(temp);
      try {
        copy.check();
      } finally {
        copy.close();
      }
      renameSync(temp, target);
      console.log(
        'Verified snapshot complete',
        createHash('sha256').update(readFileSync(target)).digest('hex'),
      );
    } else {
      const now = Date.now();
      const fresh = readdirSync(dir)
        .filter((f) => /^fyter-\d{13}\.sqlite$/.test(f))
        .some((f) => {
          const age = now - statSync(privatePath(join(dir, f), root)).mtimeMs;
          return age >= 0 && age <= 8 * 3600000;
        });
      const report = summary(ledger, fresh, now);
      console.log(JSON.stringify(report));
      if (report.status !== 'ready') process.exitCode = 1;
    }
  } else if (action === 'expire') console.log(ledger.purge());
  else if (!operator || !id) throw Error('Operator and request ID required');
  else if (['hold', 'release', 'correct', 'erase', 'access', 'dispose'].includes(action)) {
    const ticket = process.argv[5];
    check(
      env.FYTER_OPERATORS_APPROVED === 'true' &&
        env.FYTER_RETENTION_APPROVED === 'true' &&
        approval === '--verified' &&
        /^PR-[0-9]{5,15}$/.test(ticket),
    );
    if (action === 'access') {
      check(process.stdout.isTTY);
      ledger.audit(id, 'access:' + ticket, operator);
      console.log(
        JSON.stringify(ledger.localAction(id, operator, 'access')).replace(
          /[\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,
          '',
        ),
      );
    } else if (action === 'dispose') {
      check(env.FYTER_EXPORT_PATH);
      const dest = env.FYTER_EXPORT_PATH!;
      check(
        !lstatSync(dest, { throwIfNoEntry: false }) &&
          !lstatSync(dest + '.' + process.argv[6] + '.part', { throwIfNoEntry: false }),
      );
      ledger.transfer(id, process.argv[6], operator, 'disposed');
      ledger.audit(id, 'disposition:' + ticket, operator);
    } else
      ledger.privacy(
        id,
        operator,
        action,
        ticket,
        action === 'correct' ? JSON.parse(readFileSync(0, 'utf8')) : undefined,
      );
  } else if (
    ['review', 'export', 'close', 'notify', 'notice-recover', 'notice-accepted', 'notice-abandon'].includes(
      action,
    )
  ) {
    check(env.FYTER_OPERATORS_APPROVED === 'true' && env.FYTER_RETENTION_APPROVED === 'true');
    if (action === 'review' && approval === '--private') {
      check(process.stdout.isTTY);
      const record = ledger.localAction(id, operator, 'review');
      console.log(JSON.stringify(record, null, 2).replace(/[\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ''));
    } else if (action === 'export' && approval === '--approved') {
      const token = exportRecord(ledger, id, operator, root, env.FYTER_EXPORT_PATH);
      console.log('One private envelope exported', token);
    } else if (action === 'close' && approval === '--handled') ledger.localAction(id, operator, 'close');
    else if (action === 'notice-recover' && approval === '--verified-absent')
      check(ledger.recoverNotice(id, operator));
    else if (action === 'notice-accepted' && approval === '--verified')
      ledger.acknowledge(id, operator, 'accepted');
    else if (action === 'notice-abandon' && approval === '--handled')
      ledger.acknowledge(id, operator, 'abandoned');
    else if (action === 'notify' && approval === '--approved') {
      const result = await dispatchNotice(ledger, id, operator, env);
      console.log('Notice status', result);
      if (result !== 'accepted') process.exitCode = 1;
    } else throw Error('Missing operator approval');
  } else if (action === 'recover' && approval === '--sender-stopped') check(ledger.recover(id));
  else if (action === 'delivered' && approval === '--verified') {
    const proof = evidenceSchema.parse(JSON.parse(readFileSync(0, 'utf8')));
    check(ledger.delivered(id, operator, proof));
  } else if (action === 'resolve' && approval === '--verified') check(ledger.resolve(id, operator));
  else if (action === 'fail' && approval === '--verified-absent') check(ledger.failed(id, operator));
  else if (action === 'retry' && approval === '--verified-absent') {
    requireDurableIntake({ ...env, NODE_ENV: 'production' }, root);
    const config = readIntakeConfigFromEnv(env);
    check(config.mode !== 'first-party');
    const envelope = ledger.claim(id, operator);
    if (!envelope) throw Error('Attempt unavailable');
    if (envelope.routingTarget !== config.routes[envelope.intent === 'audit' ? 'audit' : envelope.division]) {
      ledger.uncertain(id, 'route_changed');
      throw Error('Routing changed');
    }
    const result = await deliverToIntakeEndpoint(envelope, config);
    if (result.ok === true) ledger.finish(id, result.receipt);
    else {
      ledger.uncertain(id, result.code);
      process.exitCode = 1;
    }
  } else throw Error('Unknown or unauthorized action');
} catch {
  console.error(
    JSON.stringify({
      event: 'fyter.ledger.operation_failed',
      ...(action === 'monitor' ? { status: 'unavailable', fault: 'storage_or_backup' } : {}),
    }),
  );
  process.exitCode = 1;
} finally {
  ledger?.close();
}
