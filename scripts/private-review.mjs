// Run through the authenticated Cloud HTTP preview controller only. No inherited integrations.
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const build = JSON.parse(readFileSync('dist/build-info.json', 'utf8'));
assert.equal(build.indexingAllowed, false);
assert.equal(build.revision, git('rev-parse', 'HEAD'));
assert.equal(git('status', '--porcelain'), '', 'Rebuild from the clean release checkout');
const local = process.argv[2] === '--local';
if (!local) {
  assert.equal(process.argv[2], '--protected-portal', 'Only use a confirmed authenticated HTTP preview');
}
const child = spawn(process.execPath, ['dist/server.js'], {
  env: {
    NODE_ENV: 'production',
    FYTER_EXPECT_REVISION: build.revision,
    DOTENV_CONFIG_PATH: '/dev/null',
    PORT: '3001',
    FYTER_INTAKE_ENABLED: 'false',
    FYTER_ALLOW_INDEXING: 'false',
    FYTER_LOOPBACK: String(local),
    FYTER_TRUST_PROXY: '0',
  },
  stdio: 'inherit',
});
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => child.kill(signal));
child.on('exit', (code) => {
  process.exitCode = code ?? 1;
});
