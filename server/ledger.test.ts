import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { chmodSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Ledger, retentionPolicy } from './ledger';
import { privatePath, requireDurableIntake } from './storage';
import { createInquiryHandler } from './handler';
import { buildIntakeEnvelope, readIntakeConfigFromEnv } from './intakeAdapter';
import { inquiryPayloadSchema } from '../src/shared/inquirySchema';

const payload = inquiryPayloadSchema.parse({
  kind: 'audit',
  name: 'Test',
  email: 'test@example.org',
  publicUrl: 'https://example.org',
  idempotencyKey: 'unique_test_123',
});
const env = {
  FYTER_INTAKE_ENABLED: 'true',
  FYTER_INTAKE_HOST: 'relay.example.org',
  FYTER_INTAKE_MODE: 'webhook',
  FYTER_INTAKE_ENDPOINT_URL: 'https://relay.example.org/submit',
  FYTER_STORAGE: 'persistent-single-host',
  FYTER_ALLOWED_ORIGINS: 'https://site.example.org',
  FYTER_RETENTION_APPROVED: 'true',
  FYTER_ROUTE_GENERAL: 'g',
  FYTER_ROUTE_COMMERCIAL: 'c',
  FYTER_ROUTE_ENTERPRISE: 'e',
  FYTER_ROUTE_GOVERNMENT: 'm',
  FYTER_ROUTE_AUDIT: 'a',
};
const envelope = buildIntakeEnvelope(payload, readIntakeConfigFromEnv(env));
const id = envelope.requestId;
const now = Date.now();
const day = 86400000;
const proof = {
  crmRecordId: 'contact1',
  opportunityId: 'opp1',
  providerReference: 'job1',
  notification: 'sent',
  acknowledgment: 'sent',
} as const;
const request = {
  method: 'POST',
  path: '/api/inquiries',
  headers: { origin: 'https://site.example.org', host: 'site.example.org', 'content-type': 'application/json' },
  body: payload,
};
function fixture(t: test.TestContext) {
  const dir = mkdtempSync(join(tmpdir(), 'fyter-ledger-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return join(dir, 'private.db');
}

test('acceptance still requires proof, notification and authorized resolution before expiry', async (t) => {
  const file = fixture(t);
  const ledger = new Ledger(file, retentionPolicy(env));
  t.after(() => ledger.close());
  const db = new DatabaseSync(file);
  t.after(() => db.close());
  const get = () => db.prepare('SELECT * FROM leads').get()!;
  ledger.reserve(payload, envelope, now);
  ledger.finish(id, { status: 'accepted', requestId: id, crmSyncStatus: 'unconfirmed' });
  ledger.purge(now + 90 * day);
  assert.equal(ledger.outstanding(now + 2 * day)[0].urgency, 'escalate');
  assert.ok(get().envelope);
  assert.equal(ledger.resolve(id, 'op'), 0);
  assert.throws(() => ledger.delivered(id, '', proof));
  assert.equal(ledger.delivered(id, 'verifier', { ...proof, notification: 'failed' }), 1);
  assert.equal(get().envelope, null);
  assert.equal(ledger.outstanding()[0].urgency, 'review');
  assert.equal(ledger.failed(id, 'op'), 0);
  assert.equal(ledger.claim(id, 'op'), null);
  assert.equal(ledger.resolve(id, 'op'), 0);
  assert.equal(ledger.delivered(id, 'verifier', { ...proof, providerReference: 'changed' }), 0);
  assert.equal(ledger.delivered(id, 'verifier', proof), 1);
  const resolved = now + 10 * day;
  assert.equal(ledger.resolve(id, 'closer', resolved), 1);
  assert.equal(ledger.outstanding().length, 0);
  assert.equal(ledger.resolve(id, 'other'), 0);
  ledger.purge(now + 31 * day);
  assert.equal(get().resolved, resolved);
  assert.equal(get().operator, 'closer');
  assert.deepEqual(JSON.parse(String(get().evidence)), proof);
  const backup = join(file, '..', 'backup.db');
  await ledger.snapshot(backup);
  const restored = new Ledger(backup);
  restored.check();
  restored.purge(now + 365 * day);
  assert.equal((restored.reserve(payload, envelope, now) as { id: string }).id, id);
  restored.close();
  assert.equal(ledger.purge(resolved + 30 * day).expired, 1);
  assert.equal(get().state, 'expired');
  assert.equal(get().evidence, null);
  assert.equal(get().fingerprint, null);
  assert.equal(ledger.reserve(payload, envelope, now), 'conflict');
  assert.equal(ledger.purge(resolved + 90 * day).removed, 1);
});

test('ambiguous dispatch reconciled by operator replays verified ID across connections without resend', async (t) => {
  const file = fixture(t);
  let calls = 0;
  const handler = () =>
    createInquiryHandler({
      env: { ...env, FYTER_LEDGER_PATH: file },
      fetchImpl: async () => {
        calls++;
        throw Error('synthetic interruption');
      },
    });
  const [first, second] = await Promise.all([handler().handlePost(request), handler().handlePost(request)]);
  assert.equal(first.status, 502);
  assert.equal(second.status, 409);
  const ledger = new Ledger(file, retentionPolicy(env));
  ledger.purge(now + 400 * day);
  ledger.privacy(String(first.body.requestId),'steward','hold','PR-11111');
  assert.equal(ledger.delivered(String(first.body.requestId), 'operator', proof),0);
  ledger.privacy(String(first.body.requestId),'steward','release','PR-11111');
  assert.equal(ledger.delivered(String(first.body.requestId), 'operator', proof), 1);
  ledger.close();
  const replay = await handler().handlePost(request);
  assert.equal(replay.status, 200);
  assert.deepEqual(replay.body, { status: 'accepted', requestId: first.body.requestId, crmSyncStatus: 'synced' });
  assert.equal(calls, 1);
});

test('storage failure before and after dispatch fails closed and preserves the reservation after interruption', async (t) => {
  const file = fixture(t);
  let calls = 0;
  const handler = createInquiryHandler({
    env: { ...env, FYTER_LEDGER_PATH: file },
    fetchImpl: async () => {
      calls++;
      return new Response();
    },
  });
  const db = new DatabaseSync(file);
  t.after(() => db.close());
  db.exec("CREATE TRIGGER no_insert BEFORE INSERT ON leads BEGIN SELECT RAISE(ABORT,'storage'); END;");
  assert.equal((await handler.handlePost(request)).status, 503);
  assert.equal(calls, 0);
  db.exec(
    "DROP TRIGGER no_insert; CREATE TRIGGER no_update BEFORE UPDATE ON leads BEGIN SELECT RAISE(ABORT,'storage'); END;",
  );
  const interrupted = await handler.handlePost(request);
  assert.equal(interrupted.status, 503);
  const duplicate = await handler.handlePost(request);
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.requestId, interrupted.body.requestId);
  assert.equal(calls, 1);
});

test('migrates existing Phase I rows without resetting their IDs, retry lease or receipt', (t) => {
  const file = fixture(t);
  const db = new DatabaseSync(file);
  db.exec(
    'CREATE TABLE leads(id TEXT PRIMARY KEY,attempt TEXT UNIQUE,fingerprint TEXT,created INTEGER,state TEXT,envelope TEXT,receipt TEXT,reason TEXT)',
  );
  for (const state of ['review', 'retrying', 'accepted'])
    db.prepare('INSERT INTO leads VALUES(?,?,NULL,?,?,NULL,?,?)').run(
      state,
      state,
      now - 15 * day,
      state,
      state === 'accepted' ? 'cached' : null,
      String(now),
    );
  db.close();
  const ledger = new Ledger(file, retentionPolicy(env));
  assert.equal(ledger.recover('retrying', now), 0);
  assert.equal(ledger.recover('retrying', now + 301000), 1);
  ledger.purge(now + 365 * day);
  assert.equal(ledger.outstanding().length, 3);
  assert.equal(ledger.failed('accepted', 'op'), 0);
  ledger.close();
  const check = new DatabaseSync(file);
  assert.equal(check.prepare("SELECT receipt FROM leads WHERE id='accepted'").get()?.receipt, 'cached');
  check.close();
});

test('live startup fails closed for ephemeral hosts, unapproved policy, missing mounts, insecure permissions and bad routing', (t) => {
  const file = fixture(t);
  const settings = { ...env, FYTER_LEDGER_PATH: file };
  const verify = (overrides = {}) => requireDurableIntake({ ...settings, ...overrides }, process.cwd());
  assert.throws(() => verify());
  writeFileSync(file, 'fixture', { mode: 0o600 });
  assert.equal(verify(), file);
  for (const override of [
    { K_SERVICE: 'cloud-run' },
    { FYTER_STORAGE: '' },
    { FYTER_RETENTION_APPROVED: '' },
    { FYTER_RESOLVED_DAYS: '0' },
    { FYTER_ALLOWED_ORIGINS: 'http://insecure.example' },
    { FYTER_ROUTE_AUDIT: '' },
  ])
    assert.throws(() => verify(override));
  symlinkSync(file, file + '.alias');
  assert.throws(() => privatePath(file + '.alias', process.cwd()));
  chmodSync(file, 0o644);
  assert.throws(() => verify());
});

import { planHighLevel } from './highlevel';

test('HighLevel plan separates routing, request keys, attribution, procurement dates and transactional messaging', () => {
  const mapping = {
    locationId: 'sandbox',
    routes: Object.fromEntries(
      ['commercial', 'government', 'enterprise', 'general', 'audit'].map((q) => [
        q,
        { pipelineId: q, stageId: 'new', ownerId: q + '-owner' },
      ]),
    ),
    fields: {
      requestId: 'reference',
      campaign: 'campaign',
      page: 'page',
      intent: 'intent',
      rfp: 'rfp',
      deadline: 'deadline',
      timezone: 'zone',
      followUp: 'followUp',
    },
  };
  const config = readIntakeConfigFromEnv(env);
  const shared = {
    name: 'Test Person',
    email: 'User@example.org',
    campaignCode: 'work',
    service: 'website-design',
    business: 'Fixture',
    objectives: 'New website and services',
  };
  const samples = [
    {
      kind: 'government_proposal',
      name: shared.name,
      email: shared.email,
      organization: 'Town',
      scope: 'Sample scope for migration',
      service: 'municipal-websites',
      rfpReference: 'test-ref',
      deadline: '2027-02-05',
      deadlineTimezone: 'US Eastern',
    },
    { ...shared, kind: 'commercial_proposal' },
    { ...shared, kind: 'enterprise_proposal' },
    { kind: 'contact', name: shared.name, email: shared.email, intent: 'inquiry', message: 'Hello team' },
    payload,
  ];
  for (const [i, data] of samples.entries()) {
    const queue = ['government', 'commercial', 'enterprise', 'general', 'audit'][i];
    const entry = buildIntakeEnvelope(inquiryPayloadSchema.parse(data), config);
    assert.throws(() => planHighLevel(entry, mapping, '2027-01-08'));
    const plan = planHighLevel({ ...entry, routingTarget: queue }, mapping, '2027-01-08');
    const opp = plan.opportunity('sample-contact');
    assert.equal(opp.pipelineId, queue);
    assert.equal(plan.notification.ownerId, queue + '-owner');
    assert.equal(plan.acknowledgment.key, entry.requestId + ':receipt');
    assert.equal(plan.acknowledgment.text.includes(shared.name), false);
    assert.equal('dnd' in plan.contactUpsert, false);
    if (i === 0) {
      assert.equal(plan.contactUpsert.email, 'user@example.org');
      const values = Object.fromEntries(opp.customFields.map((f) => [f.id, f.field_value]));
      assert.equal(values.rfp, 'test-ref');
      assert.equal(values.deadline, '2027-02-05');
      assert.equal(values.zone, 'US Eastern');
      assert.equal(values.followUp, '2027-01-08');
    }
  }
});
