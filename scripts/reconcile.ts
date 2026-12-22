import 'dotenv/config';
import { Ledger } from '../server/ledger';
import { deliverToIntakeEndpoint, readIntakeConfigFromEnv } from '../server/intakeAdapter';

const file = process.env.FYTER_LEDGER_PATH;
if (!file || file === ':memory:') throw Error('Private ledger path required');
const ledger = new Ledger(file);
try {
  ledger.purge();
  const [action, id, approval] = process.argv.slice(2);
  if (!action || action === 'list') console.table(ledger.outstanding());
  else if (action === 'recover' && approval === '--verified-absent') {
    if (!ledger.recover(id)) throw Error('No stale attempt');
  } else if (action === 'retry' && approval === '--verified-absent') {
    const config = readIntakeConfigFromEnv();
    if (!config.enabled) throw Error('Intake disabled');
    const envelope = ledger.claim(id);
    if (!envelope) throw Error('No reviewable attempt');
    const result = await deliverToIntakeEndpoint(envelope, config);
    if (result.ok === true) ledger.finish(id, result.receipt);
    else {
      ledger.uncertain(id, result.code);
      process.exitCode = 1;
    }
  } else throw Error('Use list or retry ID --verified-absent');
} finally {
  ledger.close();
}
