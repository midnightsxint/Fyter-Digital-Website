import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createInquiryHandler } from './handler';
import { buildIntakeEnvelope, readIntakeConfigFromEnv } from './intakeAdapter';
import {
  type Inbox,
  type CRMAdapter,
  type CRMPlan,
  crmPlan,
  fulfill,
  lifecycleSchema,
  receiveSigned,
} from './crm';
import { signWebhook } from './webhook';
import { inquiryPayloadSchema, SCHEMA_VERSION } from '../src/shared/inquirySchema';
const secret = randomBytes(32).toString('hex');
const env = {
  FYTER_WEBHOOK_SIGNING_KEY: secret,
  FYTER_INTAKE_ENABLED: 'true',
  FYTER_INTAKE_ENDPOINT_URL: 'https://test.example.org/inbox',
  FYTER_INTAKE_AUTH_TOKEN: 'synthetic',
  FYTER_ROUTE_COMMERCIAL: 'sales',
  FYTER_ROUTE_AUDIT: 'review',
  FYTER_ROUTE_GOVERNMENT: 'civic',
  FYTER_ROUTE_ENTERPRISE: 'stores',
  FYTER_ROUTE_GENERAL: 'desk',
};
const config = readIntakeConfigFromEnv(env);
const person = { name: 'Sample Editor', email: 'sample@example.org' };
const government = {
  ...person,
  kind: 'government_proposal',
  scope: 'Review a fictional service directory',
  service: 'municipal-websites',
  organization: 'Alder Crossing',
  deadline: '2027-03-01',
  deadlineTimezone: 'US Eastern',
  deadlineTime: '13:00',
  rfpReference: 'EXERCISE',
};
const shared = {
  ...person,
  business: 'Fictional',
  service: 'website-design',
  objectives: 'Rework sample service directory',
};
class MemoryInbox implements Inbox {
  rows = new Map<string, { plan: CRMPlan; digest: string }>();
  async reserve(plan: CRMPlan, digest: string) {
    const row = this.rows.get(plan.requestId);
    if (row) return row.digest === digest ? ('duplicate' as const) : ('conflict' as const);
    this.rows.set(plan.requestId, { plan, digest });
    return 'created' as const;
  }
}
test('real inquiry handler and signed HTTP adapter queue all five routes, matching replays have one effect', async () => {
  const inbox = new MemoryInbox();
  const handler = createInquiryHandler({
    config,
    env: {},
    fetchImpl: async (_url, init) => {
      const raw = Buffer.from(String(init?.body)),
        headers = new Headers(init?.headers);
      assert.equal(headers.get('authorization'), 'Bearer synthetic');
      const receipt = await receiveSigned(raw, headers, secret, config, inbox);
      assert.deepEqual(await receiveSigned(raw, headers, secret, config, inbox), receipt);
      return Response.json(receipt, { status: 202 });
    },
  });
  for (const body of [
    government,
    { ...person, kind: 'audit', publicUrl: 'https://example.org' },
    { ...shared, kind: 'commercial_proposal' },
    { ...shared, kind: 'enterprise_proposal' },
    { ...person, kind: 'contact', intent: 'inquiry', message: 'Sample only' },
  ]) {
    const request = {
      method: 'POST',
      path: '/api/inquiries',
      headers: { origin: 'https://example.org', host: 'example.org', 'content-type': 'application/json' },
      body,
      clientIp: body.kind,
    };
    const result = await handler.handlePost(request);
    assert.equal(result.status, 201);
    assert.equal(result.body.crmSyncStatus, 'queued');
    assert.equal((await handler.handlePost(request)).status, 200);
  }
  assert.deepEqual(
    [...inbox.rows.values()].map((x) => x.plan.opportunity.target),
    ['civic', 'review', 'sales', 'stores', 'desk'],
  );
});
const envelope = buildIntakeEnvelope(inquiryPayloadSchema.parse(government), config);
test('webhook rejects tampering, stale timestamps, mismatched identities, unknown versions and changed retries', async () => {
  const inbox = new MemoryInbox();
  const receive = (data: unknown, now = Date.now(), tamper = false, id = envelope.requestId) => {
    const raw = Buffer.from(JSON.stringify(data));
    const headers = new Headers({
      ...signWebhook(raw, secret, now),
      'Idempotency-Key': id,
      'X-FYTER-Request-Id': id,
      'X-FYTER-Schema-Version': SCHEMA_VERSION,
    });
    return receiveSigned(
      tamper ? Buffer.concat([raw, Buffer.from(' ')]) : raw,
      headers,
      secret,
      config,
      inbox,
    );
  };
  assert.equal(readIntakeConfigFromEnv({ ...env, FYTER_WEBHOOK_SIGNING_KEY: 'bad' }).enabled, false);
  await assert.rejects(receive(envelope, Date.now(), true));
  await assert.rejects(receive(envelope, Date.now() - 310000));
  await assert.rejects(receive(envelope, Date.now(), false, 'wrong'));
  await assert.rejects(receive({ ...envelope, schemaVersion: 'future' }));
  await assert.rejects(receive({ ...envelope, routingTarget: 'other' }));
  assert.equal(inbox.rows.size, 0);
  await Promise.all([receive(envelope), receive(envelope)]);
  await assert.rejects(
    receive({ ...envelope, fields: { ...envelope.fields, scope: 'A different scope' } }),
    /conflict/,
  );
  assert.equal(inbox.rows.size, 1);
});
test('delivery requires CRM read-back and separate staff outcome, inquiry cannot become an award', async () => {
  const plan = crmPlan(envelope, '2027-02-10');
  assert.equal(plan.opportunity.solicitation.time, '13:00');
  for (const patch of [
    { deadlineTime: '24:00' },
    { deadlineTime: '09:60' },
    { deadline: '' },
    { deadlineTimezone: '' },
  ])
    assert.equal(inquiryPayloadSchema.safeParse({ ...government, ...patch }).success, false);
  assert.equal(plan.opportunity.solicitation.deadline, '2027-03-01');
  assert.equal(plan.opportunity.internalFollowUp, '2027-02-10');
  assert.equal(plan.contact.marketingOptIn, false);
  assert.throws(() => lifecycleSchema.parse({ ...plan.lifecycle, stage: 'won' }));
  const actions: string[] = [];
  const adapter: CRMAdapter = {
    async upsertContact() {
      return 'contact';
    },
    async createOrFindOpportunity() {
      return 'opportunity';
    },
    async readBack(requestId) {
      return {
        requestId,
        ownerId: 'test-owner',
        contactId: 'contact',
        opportunityId: 'opportunity',
        target: 'civic',
        providerReference: 'job',
      };
    },
    async notifyStaff(event) {
      actions.push(event.key);
      return 'failed';
    },
    async acknowledge(event) {
      actions.push(event.key);
      return 'withheld';
    },
  };
  await assert.rejects(
    fulfill(plan, {
      ...adapter,
      async readBack(id) {
        return { ...(await adapter.readBack(id)), target: 'wrong' };
      },
    }),
  );
  assert.deepEqual(actions, []);
  assert.equal((await fulfill(plan, adapter)).notification, 'failed');
  assert.deepEqual(actions, [envelope.requestId + ':team', envelope.requestId + ':receipt']);
});

test('signed receipt survives receiver process restarts, preserves review and rejects changed bodies', async () => {
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { execFileSync } = await import('node:child_process');
  const dir = mkdtempSync(join(tmpdir(), 'receiver-'));
  const states: string[] = [];
  const inbox: Inbox = {
    async reserve(plan, digest) {
      const result = JSON.parse(
        execFileSync(process.execPath, ['scripts/receiver-fixture.mjs', join(dir, 'jobs.sqlite')], {
          input: JSON.stringify({ plan, digest, review: states.length === 1 }),
          encoding: 'utf8',
        }),
      );
      assert.equal(result.count, 1);
      states.push(result.result + '/' + result.state);
      return result.result;
    },
  };
  const transmit = (data: unknown) => {
    const raw = Buffer.from(JSON.stringify(data));
    return receiveSigned(
      raw,
      new Headers({
        ...signWebhook(raw, secret, Date.now()),
        'Idempotency-Key': envelope.requestId,
        'X-FYTER-Request-Id': envelope.requestId,
        'X-FYTER-Schema-Version': SCHEMA_VERSION,
      }),
      secret,
      config,
      inbox,
    );
  };
  try {
    const { Ledger } = await import('./ledger');
    const { exportRecord } = await import('./operations');
    const { readFileSync } = await import('node:fs');
    const local = new Ledger(join(dir, 'local.sqlite'));
    const history = join(dir, 'approved.json');
    try {
      local.store(
        inquiryPayloadSchema.parse(government),
        envelope,
        Date.now(),
        {
          status: 'accepted',
          requestId: envelope.requestId,
          capture: 'first-party',
          crmSyncStatus: 'unconfirmed',
        },
        false,
      );
      exportRecord(local, envelope.requestId, 'fixture', process.cwd(), history);
    } finally {
      local.close();
    }
    const transfer = JSON.parse(readFileSync(history, 'utf8'));
    assert.deepEqual(transfer, JSON.parse(JSON.stringify(envelope)));
    for (let i = 0; i < 3; i++) assert.equal((await transmit(transfer)).crmSyncStatus, 'queued');
    await assert.rejects(
      transmit({ ...envelope, fields: { ...envelope.fields, scope: 'Another synthetic scope' } }),
      /conflict/,
    );
    assert.deepEqual(states, ['created/queued', 'duplicate/review', 'duplicate/review', 'conflict/review']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
