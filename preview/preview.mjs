import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
const dir = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2);
const sample = args.includes('--sample');
const url = 'http://127.0.0.1:3001/';
const fail = (message) => {
  console.error('FYTER Digital | ' + message);
  process.exit(1);
};
if (Number(process.versions.node.split('.')[0]) < 24)
  fail('Install Node.js 24 LTS or later from nodejs.org and reopen the launcher.');
try {
  for (const line of readFileSync(join(dir, 'SHA256SUMS'), 'utf8').trim().split(/\r?\n/)) {
    const [hash, file] = line.split('  ');
    if (!file || file.includes('..') || !/^[a-z0-9 ./_-]+$/i.test(file)) throw Error();
    if (
      createHash('sha256')
        .update(readFileSync(join(dir, file)))
        .digest('hex') !== hash
    )
      throw Error();
  }
} catch {
  fail('A file is missing or changed. Extract the entire original ZIP to a new folder and try again.');
}
const build = JSON.parse(readFileSync(join(dir,'dist','build-info.json'),'utf8'));
if (build.indexingAllowed!==false || !/^[a-f0-9]{40}$/.test(build.revision) ||
    !readFileSync(join(dir,'START-HERE.html'),'utf8').includes('Git revision '+build.revision))
  fail('The guide and private build do not match. Extract a fresh copy.');
if (args.includes('--verify')) {
  console.log('All packaged files verified.');
  process.exit(0);
}
// Pass no inherited intake, provider, indexing, Node preload or dotenv configuration.
const env = {
  NODE_ENV: 'production',
  FYTER_EXPECT_REVISION: build.revision,
  FYTER_RELEASE_MODE: 'review',
  PORT: '3001',
  FYTER_LOOPBACK: 'true',
  FYTER_ALLOW_INDEXING: 'false',
  FYTER_INTAKE_ENABLED: 'false',
  FYTER_NOTIFY_QUEUE: 'false',
  FYTER_MAIL_APPROVED: 'false',
};
for (const key of ['PATH', 'SystemRoot', 'TEMP', 'TMP', 'TMPDIR', 'WINDIR'])
  if (process.env[key]) env[key] = process.env[key];
console.log('FYTER Digital LLC   /   '+build.revision+'   /   Fictional data only');
if (!sample) console.log('Draft forms only. Keep this window open. Press Ctrl+C to stop.');
const child = spawn(process.execPath, [sample ? 'sample.mjs' : 'dist/server.js'], {
  cwd: dir,
  env,
  stdio: ['ignore', 'pipe', 'pipe'],
});
let ready = false,
  output = '',
  errors = '',
  stopping = false;
child.on('error', () => fail('Unable to start Node. Check the installation and extract the complete ZIP.'));
child.stderr.on('data', (chunk) => {
  errors += chunk;
});
child.stdout.on('data', (chunk) => {
  if (sample) {
    process.stdout.write(chunk);
    return;
  }
  output += chunk;
  if (!ready && output.includes('FYTER Digital server running')) {
    ready = true;
    console.log('Open ' + url + ' in your browser.');
    if (args.includes('--no-open')) return;
    const command =
      process.platform === 'win32'
        ? ['rundll32.exe', 'url.dll,FileProtocolHandler', url]
        : process.platform === 'darwin'
          ? ['open', url]
          : ['xdg-open', url];
    const browser = spawn(command[0], command.slice(1), { stdio: 'ignore', detached: true });
    browser.on('error', () => console.log('Please open the address above manually.'));
    browser.unref();
  }
});
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => {
    stopping = true;
    child.kill();
  });
child.on('exit', (code) => {
  if (stopping) return;
  if (errors.includes('EADDRINUSE'))
    fail('Port 3001 is already in use. Close the other preview before restarting.');
  if (code !== 0 || (!sample && !ready))
    fail('Unable to run this example. Check Node.js 24 LTS and extract a fresh copy.');
});
