import { strict as assert } from 'node:assert';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Only the isolated child sees this synthetic outbound transport. No external network.
const preload = `
globalThis.fetch = async (url, init) => {
  if (url !== 'https://receiver.example/collect' || init.redirect !== 'error') throw Error('unexpected destination');
  const body = JSON.parse(init.body);
  if (init.headers['Idempotency-Key'] !== body.requestId || body.routingTarget !== 'audit-fixture') throw Error('routing');
  console.log('OUTBOUND ' + body.requestId);
  return new Response('ok', {status:200});
};
`;
const allocator = createServer();
allocator.listen(0, '127.0.0.1');
await once(allocator, 'listening');
const { port } = allocator.address();
allocator.close();
await once(allocator, 'close');
const dir = mkdtempSync(join(tmpdir(), 'fyter-check-'));
const env = {
  NODE_ENV: 'production',
  PORT: String(port),
  DOTENV_CONFIG_PATH: join(dir, 'empty.env'),
  FYTER_INTAKE_ENABLED: 'true',
  FYTER_INTAKE_MODE: 'webhook',
  FYTER_INTAKE_ENDPOINT_URL: 'https://receiver.example/collect',
  FYTER_INTAKE_HOST: 'receiver.example',
  FYTER_WEBHOOK_SUCCESS_CODES: '200',
  FYTER_ALLOWED_ORIGINS: 'https://staging.example',
  FYTER_LEDGER_PATH: join(dir, 'fixture.sqlite'),
  FYTER_STORAGE: 'persistent-single-host',
  FYTER_RETENTION_APPROVED: 'true',
  FYTER_BACKUP_DIR: dir,
  FYTER_OPERATOR_ID: 'fixture-operator',
  FYTER_LOOPBACK: 'true',
  FYTER_ROUTE_COMMERCIAL: 'commercial',
  FYTER_ROUTE_ENTERPRISE: 'enterprise',
  FYTER_ROUTE_GOVERNMENT: 'government',
  FYTER_ROUTE_GENERAL: 'general',
  FYTER_ROUTE_AUDIT: 'audit-fixture',
};
let child,
  output = '';
async function start() {
  child = spawn(
    process.execPath,
    ['--import', 'data:text/javascript,' + encodeURIComponent(preload), 'dist/server.js'],
    { env, stdio: ['ignore', 'pipe', 'inherit'] },
  );
  await new Promise((resolve, reject) => {
    let current = '';
    const timer = setTimeout(() => reject(Error('Startup timeout')), 8000);
    child.once('exit', () => {
      clearTimeout(timer);
      reject(Error('Server exited'));
    });
    child.stdout.on('data', (chunk) => {
      current += chunk;
      output += chunk;
      if (current.includes('FYTER Digital server running')) {
        clearTimeout(timer);
        resolve();
      }
    });
  });
}
async function stop() {
  if (child && child.exitCode === null && child.signalCode === null) {
    const closed = once(child, 'close');
    child.kill();
    await closed;
  }
}
const base = 'http://127.0.0.1:' + port + '/api/inquiries';
const post = () =>
  fetch(base, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://staging.example' },
    body: JSON.stringify({
      kind: 'audit',
      sourceRoute: '/audit',
      publicUrl: 'https://example.org',
      name: 'Synthetic Test',
      email: 'test@example.org',
      idempotencyKey: 'attempt_abc_123456',
    }),
  });
try {
  execFileSync(process.execPath, ['--import', 'tsx', 'scripts/reconcile.ts', 'init'], { env });
  await start();
  assert.deepEqual(await (await fetch(base + '/status')).json(), { configured: true });
  const initial = await post();
  assert.equal(initial.status, 201);
  const receipt = await initial.json();
  assert.match(receipt.requestId, /^fyter_/);
  assert.equal(receipt.crmSyncStatus, 'unconfirmed');
  await stop();
  await start();
  const retry = await post();
  assert.equal(retry.status, 200);
  assert.deepEqual(await retry.json(), receipt);
  await stop();
  const operate = (args, input) =>
    execFileSync(process.execPath, ['--import', 'tsx', 'scripts/reconcile.ts', ...args], {
      env,
      input,
      encoding: 'utf8',
    });
  const evidence = {
    crmRecordId: 'fixture-contact',
    opportunityId: 'fixture-opportunity',
    providerReference: 'test-job',
    notification: 'sent',
    acknowledgment: 'sent',
  };
  operate(['delivered', receipt.requestId, '--verified'], JSON.stringify(evidence));
  operate(['resolve', receipt.requestId, '--verified']);
  operate(['backup']);
  assert.match(operate(['monitor']), /"freshBackup":true/);
  await start();
  const resolved = await post();
  assert.equal(resolved.status, 200);
  assert.deepEqual(await resolved.json(), { ...receipt, crmSyncStatus: 'synced' });
  await stop();
  assert.equal(output.split('OUTBOUND ').length - 1, 1);
  assert.ok(output.includes('OUTBOUND ' + receipt.requestId));
  console.log(
    'Express, SQLite restart, verified resolution, backup, monitor and replay passed. Exactly one synthetic outbound dispatch.',
  );
} finally {
  await stop();
  rmSync(dir, { recursive: true, force: true });
}
