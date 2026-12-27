import { DatabaseSync, backup } from 'node:sqlite';
import { Town, fixtures, hash, check, random, upgradeSQL } from './store.mjs';
import { createApp } from './server.mjs';
import { homedir } from 'node:os';
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { resolve, join } from 'node:path';
process.umask(0o077);
const home = resolve(process.env.ALDER_HOME || join(homedir(), '.alder-crossing-v'));
const file = join(home, 'town.sqlite'),
  [cmd = 'serve', dir] = process.argv.slice(2);
const print = (keys) => {
  console.log('Local training credentials. Keep this terminal private.');
  for (const [login, key] of Object.entries(keys)) console.log(login, key);
};
async function run() {
  check(
    [
      'serve',
      'backup',
      'restore',
      'import',
      'export',
      'keys',
      'recover',
      'dispose',
      'upgrade',
      'check',
    ].includes(cmd),
    'Unknown command.',
  );
  if (['backup', 'restore', 'import', 'export', 'upgrade'].includes(cmd)) check(dir, 'Specify a directory.');
  if (cmd === 'upgrade') {
    check(!existsSync(file), 'Use a new data home.');
    mkdirSync(home, { recursive: true, mode: 0o700 });
    const tmp = file + '.' + random() + '.part';
    const original = new DatabaseSync(join(dir, 'town.sqlite'), { readOnly: true });
    try {
      check(
        original.prepare('PRAGMA user_version').get().user_version === 1,
        'Expected a trusted Phase IV database.',
      );
      writeFileSync(tmp, '', { flag: 'wx', mode: 0o600 });
      await backup(original, tmp);
    } finally {
      original.close();
    }
    const clone = new DatabaseSync(tmp);
    try {
      clone.exec('PRAGMA trusted_schema=OFF;BEGIN IMMEDIATE;' + upgradeSQL + 'COMMIT;');
    } finally {
      clone.close();
    }
    const t = new Town(tmp);
    try {
      t.integrity();
    } finally {
      t.close();
    }
    check(!existsSync(file), 'Site already exists.');
    renameSync(tmp, file);
    console.log('Copy upgraded. Original unchanged.');
    return;
  }
  const cert = process.env.ALDER_TLS_CERT,
    key = process.env.ALDER_TLS_KEY;
  check(Boolean(cert) === Boolean(key), 'TLS requires both certificate and key.');
  const tls = cert ? { cert: readFileSync(cert), key: readFileSync(key), minVersion: 'TLSv1.2' } : null;
  if (cmd === 'restore') {
    const src = join(dir, 'town.sqlite');
    check(
      hash(readFileSync(src)) === readFileSync(join(dir, 'sha256'), 'utf8').trim(),
      'Backup checksum mismatch.',
    );
    mkdirSync(home, { recursive: true, mode: 0o700 });
    const b = new Town(src);
    try {
      b.integrity();
      await b.snapshot(file);
      console.log('Restore verified.');
    } finally {
      b.close();
    }
    return;
  }
  if (cmd === 'import' || (cmd === 'serve' && !existsSync(file))) {
    check(!existsSync(file), 'Use an empty data home.');
    const tmp = file + '.' + random() + '.part',
      t = new Town(tmp, true);
    let keys;
    try {
      if (cmd === 'import') t.import(dir);
      else t.migrate(fixtures());
      keys = t.reset();
    } finally {
      t.close();
    }
    check(!existsSync(file), 'Site already exists.');
    renameSync(tmp, file);
    print(keys);
    if (cmd === 'import') return;
  }
  const t = new Town(file);
  try {
    t.integrity();
    switch (cmd) {
      case 'recover':
        check(dir, 'Choose one local account.');
        print(t.recover(dir));
        break;
      case 'dispose':
        console.log(t.expireTraining(dir), 'closed practice requests cleared.');
        break;
      case 'keys':
        print(t.reset());
        break;
      case 'export':
        console.log(t.export(dir));
        break;
      case 'check':
        console.log('Integrity OK', t.search().length, 'published records');
        break;
      case 'backup':
        mkdirSync(dir, { mode: 0o700 });
        writeFileSync(join(dir, 'sha256'), await t.snapshot(join(dir, 'town.sqlite')), { flag: 'wx' });
        console.log('Verified backup created.');
        break;
      case 'serve': {
        const app = createApp(t, { tls });
        app.listen(Number(process.env.ALDER_PORT || 4317), '127.0.0.1', () =>
          console.log(
            'Alder Crossing training only · http' + (tls ? 's' : '') + '://127.0.0.1:' + app.address().port,
          ),
        );
        app.once('close', () => t.close());
        return;
      }
    }
  } finally {
    if (cmd !== 'serve') t.close();
  }
}
run().catch((err) => {
  console.error(
    err.status ? err.message : err.code || 'Operation failed. Check the directory and permissions.',
  );
  process.exitCode = 1;
});
