import 'dotenv/config';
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
  const file = privatePath(env.FYTER_LEDGER_PATH, root, action === 'init');
  if (action === 'init') closeSync(openSync(file, 'wx', 0o600));
  ledger = new Ledger(file, retentionPolicy(env));
  ledger.check();
  if (action === 'init') console.log('Initialized private ledger');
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
      console.log('Verified snapshot complete');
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
        (row) => row.notification === 'failed' || row.acknowledgment === 'failed',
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
      if (!fresh || escalations || reviews) process.exitCode = 1;
    }
  } else if (action === 'expire') console.log(ledger.purge());
  else if (!operator || !id) throw Error('Operator and request ID required');
  else if (action === 'recover' && approval === '--sender-stopped') check(ledger.recover(id));
  else if (action === 'delivered' && approval === '--verified') {
    const proof = evidenceSchema.parse(JSON.parse(readFileSync(0, 'utf8')));
    check(ledger.delivered(id, operator, proof));
  } else if (action === 'resolve' && approval === '--verified') check(ledger.resolve(id, operator));
  else if (action === 'fail' && approval === '--verified-absent') check(ledger.failed(id, operator));
  else if (action === 'retry' && approval === '--verified-absent') {
    requireDurableIntake({ ...env, NODE_ENV: 'production' }, root);
    const config = readIntakeConfigFromEnv(env);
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
