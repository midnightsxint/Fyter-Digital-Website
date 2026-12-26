import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, chmodSync, readFileSync, closeSync, openSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createInquiryHandler } from './handler';
import { Ledger, retentionPolicy } from './ledger';
import { dispatchNotice } from './notices';
import { requireDurableIntake } from './storage';
function fixture(t: import('node:test').TestContext) {
  const dir = mkdtempSync(join(tmpdir(), 'private-'));
  const file = join(dir, 'local.sqlite');
  const env = {
    NODE_ENV: 'production',
    FYTER_ALLOWED_ORIGINS: 'https://example.org',
    FYTER_STORAGE: 'persistent-single-host',
    FYTER_INTAKE_ENABLED: 'true',
    FYTER_INTAKE_MODE: 'first-party',
    FYTER_LEDGER_PATH: file,
    FYTER_OPERATORS_APPROVED: 'true',
    FYTER_RETENTION_APPROVED: 'true',
    FYTER_NOTIFY_QUEUE: 'true',
    FYTER_ROUTE_COMMERCIAL: 'store',
    FYTER_ROUTE_GENERAL: 'desk',
    FYTER_ROUTE_AUDIT: 'audit',
    FYTER_ROUTE_ENTERPRISE: 'locations',
    FYTER_ROUTE_GOVERNMENT: 'town',
    FYTER_BACKUP_DIR: dir,
    FYTER_OPERATOR_ID: 'operator',
    FYTER_EXPORT_PATH: join(dir, 'data.json'),
  };
  // Mirror reconcile init before pinning the identity, independent of the runner's umask.
  closeSync(openSync(file,'wx',0o600));
  const db = new Ledger(file, retentionPolicy(env));
  requireDurableIntake(env, process.cwd());
  const h = createInquiryHandler({
    env,
    fetchImpl: async () => {
      throw Error('Transport forbidden');
    },
  });
  const sql = new DatabaseSync(file);
  t.after(() => {
    sql.close();
    db.close();
    h.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const body = {
    kind: 'contact',
    name: 'Sample',
    email: 'sample@example.org',
    intent: 'inquiry',
    message: 'Synthetic data only',
    idempotencyKey: 'req_practice_test',
  };
  const send = (origin = 'https://example.org', message = body.message) =>
    h.handlePost({
      method: 'POST',
      path: '/api/inquiries',
      headers: { host: 'example.org', origin, 'content-type': 'application/json' },
      body: { ...body, message },
    });
  const cli = (args: string[], changes: NodeJS.ProcessEnv = {}) =>
    spawnSync(process.execPath, ['--import', 'tsx', 'scripts/reconcile.ts', ...args], {
      env: { ...env, ...changes, DOTENV_CONFIG_PATH: join(dir, 'nothing') },
      encoding: 'utf8',
    });
  return { db, env, send, sql, cli, file, dir, h };
}
const mail = {
  FYTER_MAIL_APPROVED: 'true',
  FYTER_MAIL_TOKEN: 'unused-synthetic-test-token',
  FYTER_MAIL_HOST: 'mail.example.org',
  FYTER_MAIL_URL: 'https://mail.example.org/send',
  FYTER_MAIL_TO: 'staff@example.org',
  FYTER_MAIL_FROM: 'alerts@example.org',
};
test('first-party origin, operator approval, storage and duplicate barriers', async (t) => {
  const { db, env, send, file } = fixture(t);
  for (const bad of [
    { FYTER_NOTIFY_QUEUE: 'yes' },
    { FYTER_RETENTION_APPROVED: 'false' },
    { FYTER_OPERATORS_APPROVED: '' },
    { FYTER_ROUTE_GENERAL: '' },
    { FYTER_INTAKE_ENDPOINT_URL: 'https://example.org' },
    { FYTER_RATE_LIMIT_MAX: '9bad' },
  ])
    assert.throws(() => requireDurableIntake({ ...env, ...bad }, process.cwd()));
  assert.equal((await send('https://wrong.example')).status, 403);
  const [a, b] = await Promise.all([send(), send()]);
  assert.equal(a.status, 201);
  assert.equal(b.status, 200);
  assert.deepEqual(a.body, b.body);
  assert.equal((await send(undefined, 'Another message')).status, 409);
  assert.equal(db.outstanding().length, 1);
  assert.doesNotMatch(JSON.stringify(a.body), /sample@|desk|message/);
  chmodSync(file, 0o644);
  assert.equal((await send()).status,503);
  assert.throws(() => requireDurableIntake(env, process.cwd()));
});
test('transactional first-party storage failure, unsafe close and retention rollback', async (t) => {
  const { sql, send, db } = fixture(t);
  sql.exec("CREATE TRIGGER blocked BEFORE INSERT ON staff_notices BEGIN SELECT RAISE(ABORT,'full');END;");
  assert.equal((await send()).status, 503);
  assert.equal(db.outstanding().length, 0);
  sql.exec('DROP TRIGGER blocked');
  const id = String((await send()).body.requestId);
  assert.throws(() => db.localAction(id, 'reader', 'close'));
  db.localAction(id, 'reader', 'review');
  db.localAction(id, 'reader', 'close');
  const later = Date.now() + 31 * 86400000;
  sql.exec("CREATE TRIGGER stop BEFORE DELETE ON staff_notices BEGIN SELECT RAISE(ABORT,'busy');END;");
  assert.throws(() => db.purge(later));
  assert.equal(db.localAction(id, 'reader', 'export').requestId, id);
  sql.exec('DROP TRIGGER stop');
  assert.equal(db.purge(later).expired, 1);
  assert.throws(() => db.localAction(id, 'reader', 'review'));
  assert.equal(db.notice(id), undefined);
  assert.equal((await send()).status, 409);
});
test('notice timeouts require verified recovery, duplicate and retry budgets survive reopening', async (t) => {
  const { db, send, file } = fixture(t);
  const id = String((await send()).body.requestId);
  const now = Date.now() + 100;
  const sendNotice = (at: number) =>
    dispatchNotice(
      db,
      id,
      'worker',
      mail,
      async (_, init) => {
        assert.equal(init!.redirect, 'error');
        assert.doesNotMatch(String(init!.body), /sample@|Synthetic data/);
        return new Response(null, { status: 429, headers: { 'Idempotency-Key': id + ':staff' } });
      },
      at,
    );
  await assert.rejects(
    dispatchNotice(db, id, 'worker', { ...mail, FYTER_MAIL_HOST: 'other.example' }, async () => {
      throw Error();
    }),
  );
  assert.equal(db.notice(id)?.attempts, 0);
  assert.equal(
    await dispatchNotice(
      db,
      id,
      'worker',
      mail,
      async () => {
        throw Error('timeout');
      },
      now,
    ),
    'uncertain',
  );
  await assert.rejects(sendNotice(now + 1000));
  assert.equal(db.recoverNotice(id, 'operator', now + 2000), 1);
  assert.equal(await sendNotice(now + 3000), 'retry');
  await assert.rejects(sendNotice(now + 4000));
  assert.equal(await sendNotice(now + 310000), 'failed');
  await assert.rejects(sendNotice(now + 800000));
  const copy = new Ledger(file);
  assert.equal(copy.notice(id)?.attempts, 3);
  copy.close();
});
test('operator export, no redirected private display, restore digest and original idempotency after recovery', async (t) => {
  const { cli, db, send, env, dir } = fixture(t);
  const id = String((await send()).body.requestId);
  for (const args of [
    ['review', id, '--private'],
    ['export', id],
    ['export', id, '--approved'],
  ]) {
    const res = cli(args, args.length === 3 && args[0] === 'export' ? { FYTER_OPERATOR_ID: '' } : {});
    assert.notEqual(res.status, 0);
    assert.doesNotMatch(res.stdout + res.stderr, /sample@/);
  }
  assert.equal(cli(['export', id, '--approved']).status, 0);
  assert.equal(JSON.parse(readFileSync(env.FYTER_EXPORT_PATH, 'utf8')).requestId, id);
  assert.notEqual(cli(['export', id, '--approved']).status, 0);
  const backup = join(dir, 'copy.sqlite');
  await db.snapshot(backup);
  chmodSync(backup, 0o600);
  const restored = join(dir, 'new.sqlite');
  const run = (digest: string) =>
    cli(['restore', backup, '--offline'], { FYTER_LEDGER_PATH: restored, FYTER_RESTORE_SHA256: digest });
  assert.notEqual(run('wrong').status, 0);
  assert.equal(run(createHash('sha256').update(readFileSync(backup)).digest('hex')).status, 0);
  const h = createInquiryHandler({ env: { ...env, FYTER_LEDGER_PATH: restored } });
  const result = await h.handlePost({
    method: 'POST',
    path: '/api/inquiries',
    headers: { origin: 'https://example.org', host: 'example.org', 'content-type': 'application/json' },
    body: {
      kind: 'contact',
      name: 'Sample',
      email: 'sample@example.org',
      intent: 'inquiry',
      message: 'Synthetic data only',
      idempotencyKey: 'req_practice_test',
    },
  });
  assert.equal(result.status, 200);
  assert.equal(result.body.requestId, id);
  h.close();
});

import { stripeProposalLink } from './paymentLink';
test('private hosted payment boundary defaults off and binds a specific written scope', () => {
  const grant = {
    tier: 'growth' as const,
    writtenProposal: 'test-1',
    approvalReference: 'test-approval',
    hostedUrl: 'https://buy.stripe.com/exampleOnly',
  };
  assert.equal(stripeProposalLink('growth', 'test-1'), null);
  assert.equal(stripeProposalLink('essential', 'test-1', grant), null);
  assert.equal(stripeProposalLink('growth', 'other', grant), null);
  assert.equal(
    stripeProposalLink('growth', 'test-1', { ...grant, hostedUrl: 'https://example.org/test' }),
    null,
  );
  assert.equal(stripeProposalLink('growth', 'test-1', { ...grant, approvalReference: '' }), null);
  assert.equal(stripeProposalLink('growth', 'test-1', grant), grant.hostedUrl);
});

import { processNotices, summary, exportRecord } from './operations';
import { renameSync, symlinkSync, writeSync, existsSync, readdirSync } from 'node:fs';

test('storage probe fails closed on locks, write denial, moved ledger and invalid initialization', async (t) => {
  const { db, sql, h, send, file, env, dir } = fixture(t);
  sql.exec('BEGIN IMMEDIATE');
  assert.deepEqual(h.handleStatus().body, { configured: true, ready: false });
  assert.equal((await send()).status, 503);
  sql.exec('ROLLBACK');
  sql.exec("CREATE TRIGGER no_write BEFORE UPDATE ON intake_control BEGIN SELECT RAISE(ABORT,'disk');END;");
  assert.equal(h.handleStatus().body.ready, false);
  sql.exec('DROP TRIGGER no_write');
  assert.equal(h.handleStatus().body.ready, true);
  assert.throws(() => new Ledger(dir));
  assert.throws(() =>
    requireDurableIntake({ ...env, FYTER_LEDGER_PATH: join(dir, 'absent', 'db') }, process.cwd()),
  );
  renameSync(file, file + '.old');
  assert.equal(h.handleStatus().body.ready, false);
  assert.equal((await send()).status, 503);
  assert.equal(db.outstanding().length, 0);
});

test('scheduler detects aged work, stale notice, verified absence and retry timing without disclosing contacts', async (t) => {
  const { db, send, file } = fixture(t);
  const id = String((await send()).body.requestId);
  const now = Date.now();
  db.localAction(id, 'sam', 'review');
  assert.equal(db.outstanding()[0].assigned, 'sam');
  assert.equal(db.outstanding()[0].route, 'desk');
  db.claimNotice(id, 'worker', now);
  const restarted = new Ledger(file, retentionPolicy({}));
  t.after(() => restarted.close());
  const later = now + 31 * 86400000;
  let attempts = 0;
  const gateway: typeof fetch = async (_, options) => {
    attempts++;
    assert.doesNotMatch(String(options?.body), /Sample|sample@|Synthetic data/);
    return new Response(null, {
      status: attempts === 1 ? 429 : 202,
      headers: { 'Idempotency-Key': id + ':staff', 'Retry-After': '600' },
    });
  };
  await processNotices(restarted, mail, gateway, () => later);
  const report = summary(db, true, later);
  assert.equal(report.uncertain, 1);
  assert.equal(report.privacy, 1);
  assert.equal(report.escalations, 1);
  assert.equal(report.status, 'degraded');
  assert.doesNotMatch(JSON.stringify(report), /sample|fyter_|desk|sam/i);
  assert.equal(attempts, 0);
  assert.equal(db.recoverNotice(id, 'operator', later), 1);
  assert.equal((await processNotices(db, mail, gateway, () => later)).retry, 1);
  await processNotices(db, mail, gateway, () => later + 599999);
  assert.equal(attempts, 1);
  assert.equal((await processNotices(restarted, mail, gateway, () => later + 600000)).accepted, 1);
  await processNotices(db, mail, gateway, () => later + 610000);
  assert.equal(attempts, 2);
});

test('permanent gateway rejection is escalated until independently handled', async (t) => {
  const { db, send } = fixture(t);
  const id = String((await send()).body.requestId);
  const result = await processNotices(
    db,
    mail,
    async () => new Response(null, { status: 403, headers: { 'Idempotency-Key': id + ':staff' } }),
  );
  assert.equal(result.failed, 1);
  assert.equal(summary(db, true).notifications, 1);
  assert.equal(db.recoverNotice(id, 'worker'), 0);
  db.acknowledge(id, 'operator', 'abandoned');
  assert.equal(summary(db, true).notifications, 0);
});

test('private custody records interrupted and failed writes, holds block correction and erasure, tombstones block replay', async (t) => {
  const { db, send, dir, sql, file } = fixture(t);
  const id = String((await send()).body.requestId);
  const dest = join(dir, 'receipt.json'),
    ticket = 'PR-12000';
  const actor = 'steward';
  const root = process.cwd();
  const bad = join(dir, 'symlink');
  symlinkSync(file, bad);
  assert.throws(() => exportRecord(db, id, actor, root, bad));
  assert.throws(() =>
    exportRecord(db, id, actor, root, dest, (fd) => {
      writeSync(fd, 'partial');
      throw Error('full');
    }),
  );
  assert.equal(existsSync(dest), false);
  assert.ok(!readdirSync(dir).some((f) => f.endsWith('.part')));
  const events = () =>
    sql
      .prepare('SELECT event FROM intake_actions WHERE id=? ORDER BY rowid')
      .all(id)
      .map((r) => String(r.event).split(':')[0]);
  assert.deepEqual(events().slice(-3), ['export_requested', 'export_attempted', 'export_failed']);
  db.localAction(id, actor, 'export', Date.now(), 'interrupted');
  assert.equal(summary(db, true).interrupted, 1);
  db.transfer(id, 'interrupted', actor, 'disposed');
  db.privacy(id, actor, 'hold', ticket);
  assert.throws(()=>exportRecord(db,id,actor,root,dest));
  assert.throws(() => db.privacy(id, actor, 'erase', ticket));
  const patch = { name: 'Fixture', email: 'updated@example.org' };
  assert.throws(() => db.privacy(id, actor, 'correct', ticket, patch));
  db.privacy(id, actor, 'release', ticket);
  db.privacy(id, actor, 'correct', ticket, patch);
  const token = exportRecord(db, id, actor, root, dest);
  assert.equal(events().at(-1), 'export_completed');
  assert.equal(JSON.parse(readFileSync(dest, 'utf8')).crmMappingHint.email, patch.email);
  assert.throws(() => db.privacy(id, actor, 'erase', ticket));
  rmSync(dest);
  db.transfer(id, token, actor, 'disposed');
  assert.throws(() => db.privacy(id, actor, 'erase', 'unapproved'));
  db.privacy(id, actor, 'erase', ticket);
  assert.equal(db.outstanding().length, 0);
  assert.equal((await send()).status, 409);
  assert.equal(sql.prepare('SELECT envelope FROM leads WHERE id=?').get(id)?.envelope, null);
});

test('scheduled expiry respects held resolved records', async (t) => {
  const { db, send } = fixture(t);
  const id = String((await send()).body.requestId);
  db.localAction(id, 'actor', 'review');
  db.localAction(id, 'actor', 'close');
  db.privacy(id, 'actor', 'hold', 'PR-99999');
  assert.equal(db.purge(Date.now() + 400 * 86400000).expired, 0);
  db.privacy(id, 'actor', 'release', 'PR-99999');
  assert.equal(db.purge(Date.now() + 400 * 86400000).expired, 1);
});
