import { Town, fixtures, hash, check, random } from './store.mjs';
import { createApp } from './server.mjs';
import { homedir } from 'node:os';
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { resolve, join } from 'node:path';
process.umask(0o077);
const home = resolve(process.env.ALDER_HOME || join(homedir(), '.alder-crossing-pilot'));
const file = join(home, 'town.sqlite'),
  [cmd = 'serve', dir] = process.argv.slice(2);
const print = (keys) => {
  console.log('Local training credentials. Keep this terminal private.');
  for (const [login, key] of Object.entries(keys)) console.log(login, key);
};
async function run() {
  check(['serve', 'backup', 'restore', 'import', 'export', 'keys', 'check'].includes(cmd), 'Unknown command.');
  if (['backup', 'restore', 'import', 'export'].includes(cmd)) check(dir, 'Specify a directory.');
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
        const app = createApp(t);
        app.listen(Number(process.env.ALDER_PORT || 4317), '127.0.0.1', () =>
          console.log('Alder Crossing training only · http://127.0.0.1:' + app.address().port),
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
