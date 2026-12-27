import { strict as assert } from 'node:assert';
import { request } from 'node:http';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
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
  FYTER_RELEASE_MODE:'operations', FYTER_CONTACTS_VERIFIED:'true', FYTER_RELEASE_APPROVED:'true',
  FYTER_PUBLIC_ORIGIN:'https://staging.example', FYTER_OPERATIONS_APPROVED:'true',
  FYTER_EXPECT_REVISION:JSON.parse(readFileSync('dist/build-info.json','utf8')).revision,
  FYTER_TRUST_PROXY:'1',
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
let behindProxy=true;
const post = (headers = {}, patch = {}) =>
  new Promise((resolve, reject) => {
    const req = request(
      base,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://staging.example',
          Host: 'staging.example',
          ...(behindProxy?{'X-Forwarded-Proto':'https','X-Forwarded-For':'127.0.0.1'}:{}),
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => resolve(new Response(data, { status: res.statusCode })));
      },
    );
    req.on('error', reject);
    req.end(
      JSON.stringify({
        kind: 'audit',
        sourceRoute: '/audit',
        publicUrl: 'https://example.org',
        name: 'Synthetic Test',
        email: 'test@example.org',
        idempotencyKey: 'attempt_abc_123456',
        ...patch,
      }),
    );
  });
try {
  execFileSync(process.execPath, ['--import', 'tsx', 'scripts/reconcile.ts', 'init'], { env });
  for (const invalid of [
    { PORT: '0bad' },
    { FYTER_RELEASE_MODE:'review' },
    { FYTER_RELEASE_MODE:'information' },
    { FYTER_CONTACTS_VERIFIED:'false' },
    { FYTER_RELEASE_APPROVED:'false' },
    { FYTER_TRUST_PROXY:'0' },
    { FYTER_OPERATIONS_APPROVED:'false' },
    { FYTER_EXPECT_REVISION: 'invalid' },
    { FYTER_TRUST_PROXY: '2' },
    { FYTER_TRUST_PROXY: '1', FYTER_LOOPBACK: 'false' },
    { FYTER_MAIL_TOKEN: 'fixture' },
    { FYTER_INTAKE_ENABLED: 'yes' },
  ]) {
    assert.throws(
      () =>
        execFileSync(process.execPath, ['dist/server.js'], {
          env: { ...env, ...invalid },
          timeout: 6000,
          stdio: 'pipe',
        }),
      (e) =>
        e.status === 1 &&
        /Invalid listener|Invalid release setting|Mail credentials|Unexpected build revision/.test(
          e.stderr.toString(),
        ),
    );
  }
  await start();
  assert.deepEqual(await (await fetch(base + '/status')).json(), { configured: true, ready: true });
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
      stdio: 'pipe',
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
  // Exercise the same built server and CLI without a configured destination.
  delete env.FYTER_INTAKE_HOST;
  delete env.FYTER_INTAKE_ENDPOINT_URL;
  Object.assign(env, {
    FYTER_INTAKE_MODE: 'first-party',
    FYTER_RATE_LIMIT_MAX: '4',
    FYTER_OPERATORS_APPROVED: 'true',
    FYTER_LEDGER_PATH: join(dir, 'private.sqlite'),
    FYTER_EXPORT_PATH: join(dir, 'private.json'),
  });
  operate(['init']);
  const dispatchCount = output.split('OUTBOUND ').length;
  await start();
  for (const h of [
    { Host: 'other.example' },
    { Origin: 'https://other.example' },
    { 'X-Forwarded-For': '192.0.2.1', 'X-Forwarded-Host':'forged.example' },
  ])
    assert.equal((await post(h)).status, 403);
  assert.equal((await post({}, { name: '' })).status, 422);
  const stored = await post();
  assert.equal(stored.status, 201);
  const saved = await stored.json();
  assert.equal(saved.capture, 'first-party');
  assert.equal(saved.crmSyncStatus, 'unconfirmed');
  // Host scheduler actions against the actual first-party ledger.
  assert.match(operate(['backup']), /Verified snapshot/);
  const status = JSON.parse(operate(['monitor']));
  assert.equal(status.status, 'ready');
  assert.equal(status.open, 1);
  assert.doesNotMatch(JSON.stringify(status), /example.org|Synthetic Test|fyter_/);
  assert.match(operate(['list']), /audit-fixture/);
  assert.match(operate(['expire']), /expired: 0/);
  assert.throws(
    () => operate(['worker']),
    (e) => e instanceof Error && e.message.includes('operation_failed'),
  );

  await stop();
  await start();
  const duplicate = await post();
  assert.equal(duplicate.status, 200);
  assert.deepEqual(await duplicate.json(), saved);
  assert.equal((await post({}, { name: 'Changed Name' })).status, 409);
  assert.equal((await post()).status, 429);
  await stop();
  behindProxy=false;
  await start();
  const forwarded = { 'X-Forwarded-Proto': 'https', 'X-Forwarded-For': '127.0.0.1' };
  assert.equal((await post()).status, 403);
  assert.equal((await post({ ...forwarded, 'X-Forwarded-For': '192.0.2.1, 192.0.2.2' })).status, 403);
  assert.equal((await post(forwarded)).status, 429);
  assert.equal((await post({ ...forwarded, 'X-Forwarded-For': '192.0.2.1' })).status, 200);
  for (const url of [
    base,
    base + '/' + saved.requestId,
    base + '/export',
    base.replace('/api/inquiries', '/private.sqlite'),
  ]) {
    const res = await fetch(url);
    assert.ok([404, 405].includes(res.status));
    assert.doesNotMatch(await res.text(), /test@example.org|Synthetic Test/);
  }
  await stop();
  operate(['export', saved.requestId, '--approved']);
  const data = JSON.parse(readFileSync(env.FYTER_EXPORT_PATH, 'utf8'));
  assert.equal(data.routingTarget, 'audit-fixture');
  assert.equal(data.requestId, saved.requestId);
  assert.equal(output.split('OUTBOUND ').length, dispatchCount);
  assert.doesNotMatch(output, /test@example.org|Synthetic Test/);
  console.log(
    'First-party HTTP restart, stable receipt, protected retrieval, isolated export and zero outbound dispatches passed.',
  );
} finally {
  await stop();
  rmSync(dir, { recursive: true, force: true });
}
