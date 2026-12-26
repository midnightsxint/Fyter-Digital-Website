import { build } from 'esbuild';
import { cpSync, readFileSync, writeFileSync, readdirSync, mkdirSync, statSync } from 'node:fs';
import { resolve, join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const host = process.argv[3] === '--host';
const output = resolve(process.argv[2] || '.');
assert.ok(
  relative(process.cwd(), output).replaceAll('\\', '/').startsWith('../'),
  'Use a new directory outside the source tree',
);
assert.equal(JSON.parse(readFileSync('dist/build-info.json')).indexingAllowed, false);
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
assert.equal(
  JSON.parse(readFileSync('dist/build-info.json')).revision,
  revision,
  'Rebuild from a clean checkout',
);
assert.equal(
  execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim(),
  '',
  'Use a clean checkout',
);
mkdirSync(output, { mode: 0o700 });
cpSync('dist', join(output, 'dist'), { recursive: true });
if (host) {
  cpSync('deployment/flagship', join(output, 'deployment/flagship'), { recursive: true });
  cpSync('scripts/monitor.mjs', join(output, 'monitor.mjs'));
} else {
  cpSync('preview', output, { recursive: true });
  for (const file of ['START-HERE.html', 'Launch-Windows.cmd']) {
    const target = join(output, file);
    const data = readFileSync(target, 'utf8').replace('@REVISION@', revision);
    writeFileSync(target, file.endsWith('cmd') ? data.replace(/\r?\n/g, '\r\n') : data);
  }
}
writeFileSync(
  join(output, 'package.json'),
  JSON.stringify({
    name: host ? 'fyter-single-host' : 'fyter-private-preview',
    type: 'module',
    private: true,
    engines: { node: '>=24' },
  }),
);
for (const [input, dest] of [
  ['server.ts', 'dist/server.js'],
  host ? ['scripts/reconcile.ts', 'reconcile.js'] : ['scripts/sample-inbox.ts', 'sample.mjs'],
]) {
  await build({
    entryPoints: [input],
    outfile: join(output, dest),
    bundle: true,
    platform: 'node',
    target: 'node24',
    format: 'esm',
    legalComments: 'inline',
    external: ['vite'],
    banner: {
      js: "import {createRequire} from 'node:module'; const require=createRequire(import.meta.url);",
    },
    plugins: [
      {
        name: 'no-dotenv',
        setup(b) {
          b.onResolve({ filter: /^dotenv\/config$/ }, () => ({ path: 'dotenv', namespace: 'empty' }));
          b.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: '' }));
        },
      },
    ],
  });
}
const manifest = readdirSync(output, { recursive: true })
  .sort()
  .filter((name) => statSync(join(output, name)).isFile())
  .map(
    (name) =>
      createHash('sha256')
        .update(readFileSync(join(output, name)))
        .digest('hex') +
      '  ' +
      name.replaceAll('\\', '/'),
  );
writeFileSync(join(output, 'SHA256SUMS'), manifest.join('\n') + '\n');
console.log('Prepared', manifest.length, 'files at', revision);
