// Executable offline drill. No network listener, user input, dotenv or SMTP.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createInquiryHandler } from '../server/handler';
import { Ledger, retentionPolicy } from '../server/ledger';
import { dispatchNotice } from '../server/notices';
const dir = mkdtempSync(join(tmpdir(), 'fyter-training-'));
const file = join(dir, 'isolated.sqlite');
const settings = {
  FYTER_INTAKE_MODE: 'first-party',
  FYTER_LEDGER_PATH: file,
  FYTER_INTAKE_ENABLED: 'true',
  FYTER_RETENTION_APPROVED: 'true',
  FYTER_NOTIFY_QUEUE: 'true',
  FYTER_ROUTE_COMMERCIAL: 'commercial',
  FYTER_ROUTE_GOVERNMENT: 'government',
  FYTER_ROUTE_GENERAL: 'general',
  FYTER_ROUTE_ENTERPRISE: 'enterprise',
  FYTER_ROUTE_AUDIT: 'audit',
};
const sample = {
  name: 'Sample Operator',
  email: 'training@example.invalid',
  message: 'Fictional exercise only.',
};
const input = [
  ['general', { kind: 'contact', intent: 'inquiry' }],
  [
    'government',
    {
      kind: 'government_proposal',
      organization: 'Fictional town',
      scope: 'Synthetic website request',
      rfpReference: 'TEST-10',
      deadline: '2027-05-01',
      deadlineTimezone: 'America/New_York',
      service: 'municipal-websites',
    },
  ],
  [
    'commercial',
    {
      kind: 'commercial_proposal',
      business: 'Sample',
      objectives: 'Review the public contact page',
      service: 'website-design',
      tier: 'growth',
    },
  ],
  [
    'enterprise',
    {
      kind: 'enterprise_proposal',
      business: 'Sample',
      objectives: 'Three synthetic locations',
      service: 'multi-location',
    },
  ],
  ['audit', { kind: 'audit', publicUrl: 'https://example.org/' }],
] as const;
console.log(
  'FYTER Digital | Offline demonstration. Five fictional inquiries. No messages will leave this computer.',
);
let emails = 0;
try {
  const mail = {
    FYTER_MAIL_APPROVED: 'true',
    FYTER_MAIL_URL: 'https://mail.example.invalid/send',
    FYTER_MAIL_HOST: 'mail.example.invalid',
    FYTER_MAIL_TOKEN: 'dummy-token-used-for-local-exercise',
    FYTER_MAIL_FROM: 'sender@example.invalid',
    FYTER_MAIL_TO: 'operator@example.invalid',
  };
  for (const [route, item] of input) {
    const body = {
      ...item,
      email: sample.email,
      name: sample.name,
      idempotencyKey: 'req_practice_' + route,
      ...(route === 'general' ? { message: sample.message } : {}),
    };
    const submit = async () => {
      const h = createInquiryHandler({
        env: settings,
        fetchImpl: async () => {
          throw Error('No transport');
        },
      });
      try {
        return await h.handlePost({
          // Five synthetic visitors. Their individual retries keep the same network identity.
          clientIp: '192.0.2.' + (input.findIndex(([key]) => key === route) + 1),
          method: 'POST',
          path: '/api/inquiries',
          headers: { 'content-type': 'application/json', host: 'localhost', origin: 'http://localhost' },
          body,
        });
      } finally {
        h.close();
      }
    };
    const receipt = await submit();
    assert.equal(receipt.status, 201, JSON.stringify(receipt.body));
    assert.equal(receipt.body.capture, 'first-party');
    const repeat = await submit();
    assert.equal(repeat.status, 200);
    assert.deepEqual(receipt.body, repeat.body);
    const id = String(receipt.body.requestId);
    const db = new Ledger(file, retentionPolicy(settings));
    try {
      const record = db.localAction(id, 'training', 'review');
      assert.equal(record.routingTarget, route);
      if (route === 'government') {
        assert.equal(record.fields.rfpReference, 'TEST-10');
        assert.equal(record.fields.deadlineTimezone, 'America/New_York');
        assert.equal(record.fields.deadline, '2027-05-01');
      }
      const transport: typeof fetch = async (_, init) => {
        emails++;
        assert.doesNotMatch(String(init?.body), /training@|Fictional town|Sample Operator/);
        return new Response(null, {
          status: 202,
          headers: { 'Idempotency-Key': new Headers(init?.headers).get('Idempotency-Key')! },
        });
      };
      assert.equal(await dispatchNotice(db, id, 'training', mail, transport), 'accepted');
      await assert.rejects(dispatchNotice(db, id, 'training', mail, transport));
      db.transition(id,'training',1,'follow','contacted',Date.now()+3600000);
      db.transition(id,'training',2,'close','contacted');
      console.log(route.padEnd(11), id, 'stored once, reopened, reviewed and closed');
    } finally {
      db.close();
    }
  }
  assert.equal(emails, 5);
  const ledger = new Ledger(file);
  const backup = join(dir, 'backup.sqlite');
  await ledger.snapshot(backup);
  ledger.close();
  const copy = new Ledger(backup);
  copy.check();
  assert.equal(copy.outstanding().length, 0);
  copy.close();
  console.log(
    'PASS | 5 distinct records. 5 duplicate requests suppressed. Simulated staff receipts only. Snapshot verified. Practice files removed on exit.',
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
