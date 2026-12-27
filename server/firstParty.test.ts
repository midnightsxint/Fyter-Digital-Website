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
  closeSync(openSync(file, 'wx', 0o600));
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
  assert.equal((await send()).status, 503);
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
  db.transition(id, 'reader', 1, 'follow', 'contacted', Date.now() + 3600000);
  db.transition(id, 'reader', 2, 'close', 'contacted');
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
  const created=Date.now();
  const backup = join(dir, 'fyter-'+created+'.sqlite');
  const expected=await snapshot(db,env,process.cwd(),created);
  assert.equal(expected,createHash('sha256').update(readFileSync(backup)).digest('hex'));
  const restored = join(dir, 'new.sqlite');
  const cut = captureCut(cli, dir, backup, expected);
  const run = (digest: string) =>
    cli(['restore', backup, '--offline'], { ...cut, FYTER_LEDGER_PATH: restored, FYTER_RESTORE_SHA256: digest });
  assert.notEqual(run('wrong').status, 0);
  assert.equal(run(expected).status, 0);
  assert.equal(JSON.parse(readFileSync(restored+'.rehearsal.json','utf8')).source,expected);
  assert.ok(backupHealth({...env,FYTER_LEDGER_PATH:restored},process.cwd()).recoveredAt);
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
  await new Promise((resolve) => setTimeout(resolve, 2100));
  sql.exec("CREATE TRIGGER no_write BEFORE UPDATE ON intake_control BEGIN SELECT RAISE(ABORT,'disk');END;");
  assert.equal(h.handleStatus().body.ready, false);
  sql.exec('DROP TRIGGER no_write');
  assert.equal(h.handleStatus().body.ready, false);
  await new Promise((resolve) => setTimeout(resolve, 2100));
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
  assert.throws(() => exportRecord(db, id, actor, root, dest));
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
  db.transition(id, 'actor', 1, 'follow', 'contacted', Date.now() + 3600000);
  db.transition(id, 'actor', 2, 'close', 'contacted');
  db.privacy(id, 'actor', 'hold', 'PR-99999');
  assert.equal(db.purge(Date.now() + 400 * 86400000).expired, 0);
  db.privacy(id, 'actor', 'release', 'PR-99999');
  assert.equal(db.purge(Date.now() + 400 * 86400000).expired, 1);
});

test('expiry strips contact but keeps replay barrier and custody until verified disposal', async (t) => {
  const { db, sql, send, dir } = fixture(t);
  const id = String((await send()).body.requestId);
  const dest = join(dir, 'export.json');
  const token = exportRecord(db, id, 'custodian', process.cwd(), dest);
  db.localAction(id, 'sam', 'review');
  db.transition(id, 'sam', 1, 'follow', 'contacted', Date.now() + 3600000);
  db.transition(id, 'sam', 2, 'close', 'contacted');
  const at = (days: number) => Date.now() + days * 86400000;
  assert.equal(db.purge(at(31)).expired, 1);
  assert.equal(sql.prepare('SELECT envelope FROM leads WHERE id=?').get(id)?.envelope, null);
  assert.equal(db.purge(at(92)).removed, 0);
  assert.equal((await send()).status, 409);
  rmSync(dest);
  db.transfer(id, token, 'custodian', 'disposed');
  assert.equal(db.purge(at(93)).removed, 1);
  for (const table of ['leads', 'custody', 'intake_actions'])
    assert.equal(sql.prepare('SELECT count(*) n FROM ' + table + ' WHERE id=?').get(id)?.n, 0);
});

import { writeFileSync } from 'node:fs';
test('freshly corrupted snapshot fails monitoring even when timestamp is current', (t) => {
  const { cli, dir } = fixture(t);
  assert.equal(cli(['monitor']).status, 1);
  assert.equal(cli(['backup']).status, 0);
  assert.equal(cli(['monitor']).status, 0);
  writeFileSync(
    join(
      dir,
      readdirSync(dir).find((n) => /^fyter-\d+\.sqlite$/.test(n))!,
    ),
    'truncated',
  );
  assert.equal(cli(['monitor']).status, 1);
});

import { backupHealth, snapshot, prune } from './backups';
test('verified backup generation, capacity, atomic marker, stale, pins and active holds', async (t) => {
  const { db, dir, env, send } = fixture(t),
    root = process.cwd(),
    now = Date.now();
  const policy = { ...env, FYTER_BACKUP_DAYS: '1', FYTER_PRUNE_APPROVED: 'true' };
  const status = () => backupHealth(policy, root, now);
  const id = String((await send()).body.requestId);
  await assert.rejects(snapshot(db, { ...env, FYTER_RESERVE_MIB: '1048576' }, root, now), /reserve/);
  const old = now - 172800000;
  await snapshot(db, env, root, old);
  assert.equal(status().status, 'stale');
  const temp = join(dir, 'fyter-' + now + '.sqlite.part');
  writeFileSync(temp, 'partial', { mode: 0o600 });
  assert.equal(status().status, 'incomplete');
  await assert.rejects(snapshot(db, env, root, now));
  rmSync(temp);
  await snapshot(db, env, root, now);
  const pin = join(dir, 'fyter-' + old + '.sqlite.hold');
  writeFileSync(pin, '');
  assert.equal(prune(db, policy, root, now), 0);
  rmSync(pin);
  db.privacy(id, 'steward', 'hold', 'PR-12345');
  assert.throws(() => prune(db, policy, root, now));
  db.privacy(id, 'steward', 'release', 'PR-12345');
  assert.throws(() => prune(db, env, root, now));
  assert.equal(prune(db, policy, root, now), 1);
  writeFileSync(join(dir, 'fyter-' + now + '.sqlite.json'), '{}');
  assert.equal(status().ready, false);
});

test('serialized owner, acknowledgment, deadline, intervention, reassignment and reopening', async (t) => {
  const { db, send, file, sql } = fixture(t),
    id = String((await send()).body.requestId);
  const other = new Ledger(file);
  t.after(() => other.close());
  const due = Date.now() + 60000;
  db.transition(id, 'chief', 0, 'assign', 'sam', due);
  assert.throws(() => other.transition(id, 'chief', 0, 'assign', 'ted', due));
  assert.throws(() => other.localAction(id, 'ted', 'review'));
  assert.throws(() => db.transition(id, 'sam', 1, 'close', 'contacted'));
  db.localAction(id, 'sam', 'review');
  assert.throws(() => db.transition(id, 'sam', 2, 'close', 'contacted'));
  db.transition(id, 'sam', 2, 'follow', 'waiting', due);
  assert.equal(summary(other, true, due + 1).overdue, 1);
  assert.throws(() => db.transition(id, 'sam', 3, 'close', 'waiting'));
  other.transition(id, 'chief', 3, 'assign', 'ted', due);
  assert.throws(() => db.transition(id, 'sam', 3, 'follow', 'declined', due));
  other.localAction(id, 'ted', 'review');
  other.transition(id, 'ted', 5, 'follow', 'contacted', due);
  assert.throws(() => db.transition(id, 'sam', 6, 'close', 'contacted'));
  other.transition(id, 'ted', 6, 'close', 'contacted');
  assert.equal(db.outstanding().length, 0);
  db.transition(id, 'chief', 7, 'reopen', 'sam', due);
  assert.equal(db.outstanding()[0].assigned, 'sam');
  assert.equal(db.outstanding()[0].acknowledged, null);
  assert.equal(sql.prepare('SELECT count(*) AS n FROM intake_actions WHERE id=?').get(id)?.n, 8);
});

import { crmPlan } from './crm';
import { receiveChange } from './amendment';
import { signWebhook } from './webhook';
import { randomUUID, randomBytes } from 'node:crypto';
test('signed correction and erasure survive receiver restart and never create another opportunity', async (t) => {
  const { db, send, dir } = fixture(t),
    id = String((await send()).body.requestId);
  const envelope = db.localAction(id, 'steward', 'access');
  const digest = createHash('sha256').update(JSON.stringify(envelope)).digest('hex');
  const file = join(dir, 'receiver.sqlite'),
    key = randomBytes(32).toString('hex'),
    ackKey = randomBytes(32).toString('hex');
  const receiver = spawnSync(process.execPath, ['scripts/receiver-fixture.mjs', file], {
    input: JSON.stringify({ plan: crmPlan(envelope), digest }),
    encoding: 'utf8',
  });
  assert.equal(JSON.parse(receiver.stdout).result, 'created');
  const destination = 'partner-fixture';
  db.bindImport(id, 'steward', destination, digest);
  const patch = { name: 'Corrected', email: 'corrected@example.org' };
  db.privacy(id, 'steward', 'correct', 'PR-19000', patch);
  assert.throws(() => db.claimChange(id, 'wrong', 'steward'));
  const body = db.claimChange(id, destination, 'steward');
  const read = (raw: Buffer, dest = destination, secret = key) => {
    const store = new DatabaseSync(file);
    try {
      return receiveChange(store, dest, key, raw, new Headers(signWebhook(raw, secret)));
    } finally {
      store.close();
    }
  };
  const ack = (receipt: object, secret = ackKey) => {
    const raw = Buffer.from(
      JSON.stringify({
        schema: 'fyter.change-receipt/1',
        result: 'applied',
        challenge: db.changes()[0].challenge,
        ...receipt,
      }),
    );
    db.confirmChange(raw, new Headers(signWebhook(raw, secret)), ackKey, 'steward');
  };
  assert.throws(() => read(body, 'other'));
  assert.throws(() => read(body, destination, ackKey));
  const proof = read(body);
  assert.throws(() => db.claimChange(id, destination, 'steward'));
  assert.deepEqual(read(body), proof);
  assert.throws(() =>
    read(Buffer.from(JSON.stringify({ ...JSON.parse(body.toString()), operationId: randomUUID() }))),
  );
  assert.throws(() => ack(proof, key));
  assert.throws(() => ack({ ...proof, revision: 7 }));
  ack(proof);
  assert.equal(db.changes().length, 0);
  const check = new DatabaseSync(file);
  t.after(() => check.close());
  assert.equal(check.prepare('SELECT count(*) n FROM inbox').get()?.n, 1);
  assert.equal(
    check.prepare("SELECT json_extract(plan,'$.contact.email') email FROM inbox").get()?.email,
    patch.email,
  );
  assert.equal(db.localAction(id, 'steward', 'export').schemaVersion, 'fyter.corrected-copy/1');
  db.privacy(id, 'steward', 'erase', 'PR-19001');
  const deletion = db.claimChange(id, destination, 'steward');
  assert.equal(db.purge(Date.now() + 91 * 86400000).removed, 0);
  ack(read(deletion));
  assert.equal(check.prepare('SELECT plan FROM inbox').get()?.plan, null);
  assert.equal(db.purge(Date.now() + 91 * 86400000).removed, 1);
});

test('legacy orphan dispositions expire only after review, old corrections stay segregated', async (t) => {
  const { db, sql, send, file } = fixture(t),
    id = String((await send()).body.requestId);
  db.audit(id, 'correct:PR-19002', 'steward');
  const reopened = new Ledger(file);
  t.after(() => reopened.close());
  assert.equal(reopened.localAction(id, 'steward', 'export').schemaVersion, 'fyter.corrected-copy/1');
  sql.prepare("INSERT INTO custody VALUES('legacy','lost','completed',1)").run();
  db.audit('lost', 'export_completed:legacy', 'custodian');
  assert.equal(db.history('lost', 'chief').length, 2);
  db.purge(Date.now() + 365 * 86400000);
  assert.equal(db.exports().length, 1);
  db.transfer('lost', 'legacy', 'custodian', 'disposed');
  db.purge();
  assert.ok(sql.prepare("SELECT id FROM custody WHERE id='lost'").get());
  db.purge(Date.now() + 61 * 86400000);
  assert.equal(sql.prepare("SELECT id FROM custody WHERE id='lost'").get(), undefined);
  assert.throws(() => db.history('lost', 'chief'));
});

test('expiry during uncertain transfer strips content and reconciles erasure without a revision gap', async (t) => {
  const { db, sql, send } = fixture(t),
    id = String((await send()).body.requestId);
  const original = db.localAction(id, 'steward', 'access');
  const destination = 'sandbox',
    actor = 'steward';
  db.bindImport(id, actor, destination, createHash('sha256').update(JSON.stringify(original)).digest('hex'));
  db.privacy(id, actor, 'correct', 'PR-19009', { name: 'Tester', email: 'changed@example.org' });
  const update = db.claimChange(id, destination, actor);
  const op = JSON.parse(update.toString());
  const response = () =>
    Buffer.from(
      JSON.stringify({
        schema: 'fyter.change-receipt/1',
        challenge: db.changes()[0].challenge,
        requestId: id,
        destination,
        operationId: op.operationId,
        revision: 1,
        digest: createHash('sha256').update(update).digest('hex'),
        result: 'verified_absent',
      }),
    );
  const key = randomBytes(32).toString('hex');
  const confirm = (input: Buffer) =>
    db.confirmChange(input, new Headers(signWebhook(input, key)), key, actor);
  const prior = response();
  confirm(prior);
  assert.deepEqual(db.claimChange(id, destination, actor), update);
  db.localAction(id, 'sam', 'review');
  db.transition(id, 'sam', 1, 'follow', 'contacted', Date.now() + 60000);
  db.transition(id, 'sam', 2, 'close', 'contacted');
  db.purge(Date.now() + 31 * 86400000);
  assert.equal(sql.prepare('SELECT envelope FROM leads WHERE id=?').get(id)?.envelope, null);
  assert.equal(db.changes()[0].status, 'deletion_review');
  assert.throws(() => confirm(prior));
  confirm(response());
  const erase = JSON.parse(db.claimChange(id, destination, actor).toString());
  assert.equal(erase.action, 'erase');
  assert.equal(erase.revision, 1);
  assert.notEqual(erase.operationId, op.operationId);
  assert.equal(erase.patch, undefined);
});

test('a digest alone cannot activate a stale pre-erasure recovery copy', async (t) => {
  const { db, send, cli, dir, env } = fixture(t);
  const id = String((await send()).body.requestId);
  const now = Date.now(),
    base = join(dir, 'fyter-' + now + '.sqlite');
  const hash = await snapshot(db, env, process.cwd(), now);
  db.privacy(id, 'steward', 'erase', 'PR-19080');
  const target = join(dir, 'unsafe.sqlite');
  const run = cli(['restore', base, '--offline'], { FYTER_LEDGER_PATH: target, FYTER_RESTORE_SHA256: hash });
  assert.notEqual(run.status, 0);
  assert.equal(existsSync(target), false);
  assert.throws(() => new Ledger(base), /sealed/i);
});

function captureCut(cli: ReturnType<typeof fixture>['cli'], dir: string, base: string, hash: string) {
  const session = {
    FYTER_INTAKE_ENABLED: 'false',
    FYTER_RECOVERY_CASE: 'PR-19808',
    FYTER_RECOVERY_APPROVED: 'true',
    FYTER_RESTORE_SHA256: hash,
    FYTER_RECOVERY_DELTA: join(dir, 'delta.json'),
  };
  const result = cli(['recovery-delta', base, '--offline'], session);
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stdout, /example.org/);
  const { through, sha256 } = JSON.parse(result.stdout);
  return { ...session, FYTER_RECOVERY_THROUGH: String(through), FYTER_DELTA_SHA256: sha256 };
}

test('frozen post-snapshot decisions survive recovery, retention, custody and duplicate checks', async (t) => {
  const { db, send, cli, dir, env, h, sql } = fixture(t);
  const id = String((await send()).body.requestId);
  async function add(key: string) {
    const result = await h.handlePost({
      method: 'POST',
      path: '/api/inquiries',
      headers: {
        host: 'example.org',
        origin: 'https://example.org',
        'content-type': 'application/json',
      },
      body: {
        kind: 'contact',
        name: 'Customer',
        email: key + '@example.org',
        intent: 'inquiry',
        message: 'Synthetic only',
        idempotencyKey: 'req_practice_' + key,
      },
    });
    assert.equal(result.status, 201);
    return String(result.body.requestId);
  }
  const corrected = await add('correction'),
    closed = await add('finished'),
    held = await add('preserve');
  const actor = 'steward',
    dest = 'partner-fixture',
    key = randomBytes(32).toString('hex');
  for (const request of [id, corrected]) {
    const original = db.localAction(request, actor, 'access');
    db.bindImport(request, actor, dest, createHash('sha256').update(JSON.stringify(original)).digest('hex'));
  }
  const now = Date.now(),
    old = now - 32 * 86400000;
  // Simulate the original receipt dates before the snapshot and subsequent closure.
  sql.prepare('UPDATE leads SET created=?,updated=?').run(old - 2000, old - 2000);
  const base = join(dir, 'fyter-' + (old - 1000) + '.sqlite');
  const hash = await snapshot(db, env, process.cwd(), old - 1000);
  const added = await add('later');
  db.privacy(corrected, actor, 'correct', 'PR-19801', { name: 'Revised', email: 'new@example.org' });
  db.privacy(id, actor, 'erase', 'PR-19802');
  for (const request of [corrected, id]) {
    const body = db.claimChange(request, dest, actor);
    const { requestId, destination, operationId, revision } = JSON.parse(body.toString());
    const raw = Buffer.from(
      JSON.stringify({
        schema: 'fyter.change-receipt/1',
        requestId,
        destination,
        operationId,
        revision,
        digest: createHash('sha256').update(body).digest('hex'),
        result: 'applied',
        challenge: db.changes().find((x) => x.id === request)!.challenge,
      }),
    );
    db.confirmChange(raw, new Headers(signWebhook(raw, key)), key, actor);
  }
  assert.ok(db.claimNotice(corrected, 'worker'));
  db.finishNotice(corrected, 'accepted');
  const token = exportRecord(db, closed, actor, process.cwd(), env.FYTER_EXPORT_PATH);
  for (const request of [closed, held]) {
    db.localAction(request, actor, 'review', old);
    db.transition(request, actor, 1, 'follow', 'contacted', old + 50000, old);
    db.transition(request, actor, 2, 'close', 'contacted', undefined, old);
  }
  db.privacy(held, actor, 'hold', 'PR-19803');
  const cut = captureCut(cli, dir, base, hash);
  const target = join(dir, 'recovered.sqlite');
  const restore = (extra = {}) =>
    cli(['restore', base, '--offline'], { ...cut, FYTER_LEDGER_PATH: target, ...extra });
  for (const refused of [
    { FYTER_RECOVERY_APPROVED: 'false' },
    { FYTER_RECOVERY_THROUGH: '1' },
    { FYTER_DELTA_SHA256: 'a'.repeat(64) },
    { FYTER_RESOLVED_DAYS: '365' },
    { FYTER_INTAKE_ENABLED: 'true' },
    { FYTER_RECOVERY_CASE: 'PR-19809' },
  ]) {
    assert.notEqual(restore(refused).status, 0);
    assert.equal(existsSync(target), false);
  }
  // A correctly transmitted but incomplete delta must fail the per-table reconciliation too.
  const truncated = JSON.parse(readFileSync(cut.FYTER_RECOVERY_DELTA, 'utf8'));
  truncated.changes.custody.put = [];
  const bad = join(dir, 'missing-custody.json');
  writeFileSync(bad, JSON.stringify(truncated), {mode: 0o600});
  assert.notEqual(restore({
    FYTER_RECOVERY_DELTA: bad,
    FYTER_DELTA_SHA256: createHash('sha256').update(readFileSync(bad)).digest('hex'),
  }).status, 0);
  assert.equal(existsSync(target), false);
  const result = restore();
  assert.equal(result.status, 0, result.stderr);
  assert.notEqual(restore().status, 0);
  const copy = new Ledger(target, retentionPolicy(env));
  t.after(() => copy.close());
  assert.throws(() => copy.localAction(id, actor, 'access'));
  assert.equal(copy.localAction(corrected, actor, 'access').fields.email, 'new@example.org');
  assert.deepEqual(copy.changes(), []);
  assert.throws(() => copy.claimChange(id, dest, actor));
  assert.equal(copy.notice(corrected)?.status, 'accepted');
  assert.equal(copy.notice(added)?.status, 'uncertain');
  assert.equal(copy.claimNotice(corrected, actor), undefined);
  assert.deepEqual(copy.due(), []);
  assert.equal(copy.exports()[0].token, token);
  assert.throws(() => copy.localAction(closed, actor, 'access'));
  assert.ok(copy.history(closed, actor).some((a) => a.event === 'close:3:contacted:'));
  assert.ok(copy.outstanding().find((x) => x.id === held)?.held);
  assert.ok(copy.localAction(held, actor, 'access'));
  const recovered = createInquiryHandler({ env: { ...env, FYTER_LEDGER_PATH: target } });
  t.after(() => recovered.close());
  const retry = await recovered.handlePost({
    method: 'POST',
    path: '/api/inquiries',
    headers: { host: 'example.org', origin: 'https://example.org', 'content-type': 'application/json' },
    body: {
      kind: 'contact',
      name: 'Sample',
      email: 'sample@example.org',
      intent: 'inquiry',
      message: 'Synthetic data only',
      idempotencyKey: 'req_practice_test',
    },
  });
  assert.equal(retry.status, 409);
  copy.purge(now + 100 * 86400000);
  assert.equal(copy.exports()[0].token, token);
  copy.transfer(closed, token, actor, 'disposed');
  assert.equal(copy.purge(now + 100 * 86400000).removed, 1);
});
