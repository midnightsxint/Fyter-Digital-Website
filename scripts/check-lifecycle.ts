// Real browser + disposable loopback TLS ingress and production process. No external destination.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { execFileSync, spawn } from 'node:child_process';
import { createHash, X509Certificate } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:https';
import { request } from 'node:http';
import { createServer as listen } from 'node:net';
import { mkdtempSync, readFileSync, rmSync, openSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { Ledger, retentionPolicy } from '../server/ledger';
import { DatabaseSync } from 'node:sqlite';

const dir = mkdtempSync(join(tmpdir(), 'fyter-e2e-')),
  file = join(dir, 'practice.sqlite');
const host = 'practice.example',
  origin = 'https://' + host;
const allocator = listen().listen(0, '127.0.0.1');
await once(allocator, 'listening');
const address = allocator.address();
assert(address && typeof address === 'object');
allocator.close();
await once(allocator, 'close');
const port = address.port;
const env = {
  NODE_ENV: 'production',
  PORT: String(port),
  DOTENV_CONFIG_PATH: '/dev/null',
  FYTER_RELEASE_MODE: 'operations',
  FYTER_CONTACTS_VERIFIED: 'true',
  FYTER_RELEASE_APPROVED: 'true',
  FYTER_OPERATIONS_APPROVED: 'true',
  FYTER_PUBLIC_ORIGIN: origin,
  FYTER_EXPECT_REVISION: JSON.parse(readFileSync('dist/build-info.json', 'utf8')).revision,
  FYTER_TRUST_PROXY: '1',
  FYTER_LOOPBACK: 'true',
  FYTER_ALLOWED_ORIGINS: origin,
  FYTER_INTAKE_ENABLED: 'true',
  FYTER_STORAGE: 'persistent-single-host',
  FYTER_LEDGER_PATH: file,
  FYTER_OPERATORS_APPROVED: 'true',
  FYTER_RETENTION_APPROVED: 'true',
  FYTER_NOTIFY_QUEUE: 'false',
  FYTER_INTAKE_MODE: 'first-party',
  FYTER_RATE_LIMIT_MAX: '32',
  FYTER_RATE_LIMIT_WINDOW_MS: '120000',
  FYTER_ROUTE_GENERAL: 'general',
  FYTER_ROUTE_AUDIT: 'audit',
  FYTER_ROUTE_COMMERCIAL: 'commercial',
  FYTER_ROUTE_ENTERPRISE: 'enterprise',
  FYTER_ROUTE_GOVERNMENT: 'government',
};
closeSync(openSync(file, 'wx', 0o600));
const db = new Ledger(file, retentionPolicy(env)),
  sql = new DatabaseSync(file);
async function start() {
  const child = spawn(process.execPath, ['dist/server.js'], { env, stdio: ['ignore', 'pipe', 'inherit'] });
  await once(child.stdout, 'data', { signal: AbortSignal.timeout(10000) });
  return child;
}
let child = await start();
const stop = async () => {
  child.kill();
  await once(child, 'exit');
};
execFileSync(
  'openssl',
  [
    'req',
    '-x509',
    '-newkey',
    'rsa:2048',
    '-nodes',
    '-days',
    '1',
    '-subj',
    '/CN=' + host,
    '-addext',
    'subjectAltName=DNS:' + host,
    '-keyout',
    'key',
    '-out',
    'cert',
  ],
  { cwd: dir, stdio: 'ignore' },
);
const cert = readFileSync(join(dir, 'cert'));
const pin = createHash('sha256')
  .update(new X509Certificate(cert).publicKey.export({ format: 'der', type: 'spki' }))
  .digest('base64');
let fault = '';
const gateway = createServer({ cert, key: readFileSync(join(dir, 'key')) }, (req, res) => {
  if (req.headers.host !== host) {
    res.writeHead(403).end();
    return;
  }
  const proxy = request(
    {
      host: '127.0.0.1',
      port,
      path: req.url,
      method: req.method,
      headers: { ...req.headers, 'x-forwarded-for': '192.0.2.20', 'x-forwarded-proto': 'https' },
    },
    (r) => {
      if (req.method === 'POST' && fault) {
        r.resume();
        if (fault === 'lost') res.destroy();
        return;
      }
      res.writeHead(r.statusCode!, r.headers);
      r.pipe(res);
    },
  );
  proxy.on('error', () => res.destroy());
  req.pipe(proxy);
}).listen(0, '127.0.0.1');
await once(gateway, 'listening');
const addr = gateway.address();
assert(addr && typeof addr === 'object');
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  args: [
    '--no-proxy-server',
    '--host-resolver-rules=MAP ' + host + ':443 127.0.0.1:' + addr.port,
    '--ignore-certificate-errors-spki-list=' + pin,
  ],
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(12000);
  const post = (body: Record<string, unknown>) =>
    page.evaluate(async (body) => {
      const r = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      return { status: r.status, data: await r.json() };
    }, body);
  const requests = [];
  for (const [path, expected] of [
    ['/proposal', 'commercial'],
    ['/proposal?division=government', 'government'],
    ['/proposal?division=enterprise', 'enterprise'],
    ['/contact', 'general'],
    ['/audit', 'audit'],
  ]) {
    fault = expected === 'enterprise' ? 'lost' : expected === 'general' ? 'timeout' : '';
    await page.goto(origin + path);

    const button = page
      .locator('form button[type=submit]')
      .filter({ hasNotText: /Review draft/ })
      .first();
    await button.click();
    await page.locator('#error-summary-heading').waitFor();
    if (path === '/proposal?division=government')
      await page.locator('details.proposal-extras summary').click();
    for (const [key, value] of Object.entries({
      name: 'Sample Person',
      email: 'sample@example.org',
      organization: 'Example Town',
      business: 'Test Business',
      message: 'Example message for testing',
      scope: 'Review sample project scope',
      rfpReference: 'SYNTHETIC-10',
      deadline: '2027-05-01',
      deadlineTime: '13:00',
      deadlineTimezone: 'America/New_York',
      objectives: 'Review project objectives',
      publicUrl: 'https://example.org',
    })) {
      const field = page.locator('#field-' + key);
      if (await field.count()) await field.fill(value);
    }
    const sent = page.waitForRequest((r) => r.method() === 'POST');
    await button.click();
    const body = (await sent).postDataJSON();
    if (fault) {
      await page
        .getByText(/confirm receipt/)
        .first()
        .waitFor({ timeout: 24000 });
      fault = '';
      await button.click();
    }
    await page
      .getByText(/fyter_[0-9a-f-]{36}/)
      .first()
      .waitFor();
    const row = db.outstanding().find((r) => r.route === expected);
    assert(row, expected);
    const id = String(row.id);
    assert.equal(row.state, 'stored');
    assert.equal(db.notice(id), undefined);
    await page.reload();
    await page.getByText(new RegExp(id)).first().waitFor();
    requests.push({ body, id, expected });
    console.log(expected, 'validated, accepted, receipt recovered');
  }
  await stop();
  child = await start();
  assert.equal(db.outstanding().length, 5);
  for (const { body, id, expected } of requests) {
    const retry = await post(body);
    assert.equal(retry.status, 200);
    assert.equal(retry.data.requestId, id);
    assert.equal(retry.data.capture, 'first-party');
    assert.equal((await post({ ...body, name: 'Changed Person' })).status, 409);
    const due = Date.now() + 3600000;
    db.transition(id, 'supervisor', 0, 'assign', 'tester', due);
    const record = db.localAction(id, 'tester', 'review');
    assert.equal(record.routingTarget, expected);
    if (expected === 'government') {
      assert.equal(record.fields.rfpReference, 'SYNTHETIC-10');
      assert.equal(record.fields.deadline, '2027-05-01');
      assert.equal(record.fields.deadlineTime, '13:00');
      assert.equal(record.fields.deadlineTimezone, 'America/New_York');
    }
    db.transition(id, 'tester', 2, 'follow', 'contacted', due);
    db.transition(id, 'tester', 3, 'close', 'contacted');
  }
  assert.equal(db.outstanding().length, 0);
  sql.exec("CREATE TRIGGER offline BEFORE INSERT ON leads BEGIN SELECT RAISE(ABORT,'disk');END;");
  assert.equal((await post({ ...requests[0].body, idempotencyKey: 'req_failure_synthetic' })).status, 503);
  sql.exec('DROP TRIGGER offline');
  assert.equal(db.purge(Date.now() + 31 * 86400000).expired, 5);
  let status = 409;
  for (let i = 0; i < 33 && status === 409; i++) status = (await post(requests[0].body)).status;
  assert.equal(status, 429);
  console.log(
    '5 queue-only workflows passed including response loss, abort timeout, restart, replay, ownership, closure, storage fault, expiry and throttle.',
  );
} finally {
  await browser.close();
  gateway.closeAllConnections();
  gateway.close();
  await stop();
  sql.close();
  db.close();
  rmSync(dir, { recursive: true, force: true });
}
