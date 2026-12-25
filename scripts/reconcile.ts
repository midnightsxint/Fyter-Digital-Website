import 'dotenv/config';
import { createHash } from 'node:crypto';
import { writeFileSync, copyFileSync, constants } from 'node:fs';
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
  else if (action === 'list') console.table(ledger.outstanding());
  else if (action === 'backup' || action === 'monitor') {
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
          return age >= 0 && age <= 26 * 3600000;
        });
      const rows = ledger.outstanding(now);
      const escalations = rows.filter((row) => row.urgency === 'escalate').length;
      const reviews = rows.filter((row) => row.urgency === 'review').length;
      const notifications = rows.filter(
        (row) =>
          ['uncertain', 'failed', 'sending'].includes(String(row.notification)) ||
          row.acknowledgment === 'failed',
      ).length;
      console.log(
        JSON.stringify({
          event: 'fyter.ledger.health',
          open: rows.length,
          reviews,
          escalations,
          notifications,
          freshBackup: fresh,
        }),
      );
      if (!fresh || escalations || reviews || notifications) process.exitCode = 1;
    }
  } else if (action === 'expire') console.log(ledger.purge());
  else if (!operator || !id) throw Error('Operator and request ID required');
  else if (['review', 'export', 'close', 'notify', 'notice-recover'].includes(action)) {
    check(env.FYTER_OPERATORS_APPROVED === 'true' && env.FYTER_RETENTION_APPROVED === 'true');
    if (action === 'review' && approval === '--private') {
      check(process.stdout.isTTY);
      const record = ledger.localAction(id, operator, 'review');
      console.log(JSON.stringify(record, null, 2).replace(/[\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ''));
    } else if (action === 'export' && approval === '--approved') {
      const destination = privatePath(env.FYTER_EXPORT_PATH, root, true);
      const record = ledger.localAction(id, operator, 'export');
      writeFileSync(destination, JSON.stringify(record), { flag: 'wx', mode: 0o600 });
      console.log('One private envelope exported');
    } else if (action === 'close' && approval === '--handled') ledger.localAction(id, operator, 'close');
    else if (action === 'notice-recover' && approval === '--verified-absent')
      check(ledger.recoverNotice(id, operator));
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
  console.error(JSON.stringify({ event: 'fyter.ledger.operation_failed' }));
  process.exitCode = 1;
} finally {
  ledger?.close();
}
