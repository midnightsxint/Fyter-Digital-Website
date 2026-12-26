import { lstatSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { DatabaseSync, backup } from 'node:sqlite';
import { z } from 'zod';
import type { DeliveryReceipt, IntakeEnvelope, InquiryPayload } from '../src/shared/inquirySchema';

const hash = (value: string) => createHash('sha256').update(value).digest('hex');
type Entry = { id: string; fingerprint: string; state: string; receipt: string | null };
const day = 86400000;
const reference = z.string().regex(/^[A-Za-z0-9_.:-]{1,128}$/);
export const evidenceSchema = z
  .object({
    crmRecordId: reference,
    opportunityId: reference,
    providerReference: reference,
    notification: z.enum(['pending', 'failed', 'sent']),
    acknowledgment: z.enum(['pending', 'failed', 'sent', 'withheld']),
  })
  .strict();
type Evidence = z.infer<typeof evidenceSchema>;

export function retentionPolicy(env: NodeJS.ProcessEnv) {
  const days = (key: string, fallback: number) =>
    z.coerce
      .number()
      .int()
      .min(1)
      .max(365)
      .parse(env[key] ?? fallback);
  return {
    approved: env.FYTER_RETENTION_APPROVED === 'true',
    reviewDays: days('FYTER_PRIVACY_REVIEW_DAYS', 30),
    resolvedDays: days('FYTER_RESOLVED_DAYS', 30),
    tombstoneDays: days('FYTER_TOMBSTONE_DAYS', 60),
    escalationHours: z.coerce
      .number()
      .int()
      .min(1)
      .max(168)
      .parse(env.FYTER_ESCALATION_HOURS ?? 24),
  };
}

// A single encrypted disk. All state transitions use conditional writes, including operator actions.
export class Ledger {
  private db: DatabaseSync;
  private identity?: string;
  constructor(
    private file = ':memory:',
    private policy = retentionPolicy({}),
  ) {
    this.db = new DatabaseSync(file);
    try {
      if (file !== ':memory:') this.identity = this.fileIdentity();
      this.db.exec(`PRAGMA busy_timeout = 350;
        PRAGMA secure_delete = ON;
        PRAGMA synchronous = FULL;
        BEGIN IMMEDIATE;`);
      const version = this.db.prepare('PRAGMA user_version').get()!.user_version;
      if (version === 0) {
        this.db.exec(`CREATE TABLE IF NOT EXISTS leads (
          id TEXT PRIMARY KEY, attempt TEXT UNIQUE, fingerprint TEXT, created INTEGER,
          state TEXT, envelope TEXT, receipt TEXT, reason TEXT
        );
        ALTER TABLE leads ADD COLUMN updated INTEGER;
        ALTER TABLE leads ADD COLUMN evidence TEXT;
        ALTER TABLE leads ADD COLUMN operator TEXT;
        ALTER TABLE leads ADD COLUMN resolved INTEGER;
        UPDATE leads SET updated=CASE WHEN state='retrying' THEN CAST(reason AS INTEGER) ELSE created END,
          state=CASE state WHEN 'review' THEN 'awaiting_reconciliation' WHEN 'retrying' THEN 'pending' ELSE state END;
        CREATE INDEX lifecycle ON leads(state,updated);
        PRAGMA user_version = 1;`);
      } else if (version !== 1) throw Error('Unsupported ledger version');
      this.db.exec(`CREATE TABLE IF NOT EXISTS staff_notices(
        id TEXT PRIMARY KEY, status TEXT NOT NULL, attempts INTEGER NOT NULL, updated INTEGER NOT NULL,
        due INTEGER NOT NULL, operator TEXT
      );
      CREATE TABLE IF NOT EXISTS intake_actions(
        id TEXT NOT NULL, event TEXT NOT NULL, operator TEXT NOT NULL, at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS intake_control(k INTEGER PRIMARY KEY, probe INTEGER, salt TEXT);
      INSERT OR IGNORE INTO intake_control VALUES(1,0,hex(randomblob(32)));
      CREATE TABLE IF NOT EXISTS hits(bucket TEXT, expires INTEGER);
      CREATE INDEX IF NOT EXISTS hit_key ON hits(bucket);
      CREATE INDEX IF NOT EXISTS hit_expiry ON hits(expires);
      CREATE TABLE IF NOT EXISTS holds(id TEXT PRIMARY KEY);
      CREATE TABLE IF NOT EXISTS custody(token TEXT PRIMARY KEY,id TEXT,status TEXT,updated INTEGER);
      CREATE INDEX IF NOT EXISTS actions_by_id ON intake_actions(id);
      COMMIT;`);
    } catch (error) {
      this.db.close();
      throw error;
    }
  }

  private fileIdentity() {
    const stat = lstatSync(this.file, { bigint: true });
    if (!stat.isFile() || stat.nlink !== 1n || realpathSync(this.file) !== this.file)
      throw Error('Invalid storage');
    return [stat.dev, stat.ino, stat.uid, stat.mode].join(':');
  }

  verifyFile() {
    if (this.identity && this.fileIdentity() !== this.identity) throw Error('Storage changed');
  }

  probe() {
    this.verifyFile();
    if (!this.db.prepare('UPDATE intake_control SET probe=1-probe WHERE k=1').run().changes)
      throw Error('Unavailable');
  }

  admit(ip: string, now: number, window: number, limit: number) {
    this.verifyFile();
    return this.transaction(() => {
      this.db.prepare('DELETE FROM hits WHERE expires<=?').run(now);
      const key = hash(String(this.db.prepare('SELECT salt FROM intake_control WHERE k=1').get()!.salt) + ip);
      if (
        Number(this.db.prepare('SELECT count(*) n FROM hits WHERE bucket=?').get(key)!.n) >= limit ||
        Number(this.db.prepare('SELECT count(*) n FROM hits').get()!.n) >= 50000
      )
        return false;
      this.db.prepare('INSERT INTO hits VALUES(?,?)').run(key, now + window);
      return true;
    });
  }

  reserve(payload: InquiryPayload, envelope: IntakeEnvelope, now: number) {
    const fingerprint = hash(JSON.stringify(payload));
    const attempt = hash(payload.idempotencyKey ?? fingerprint);
    const inserted = this.db
      .prepare(
        `INSERT INTO leads
      (id,attempt,fingerprint,created,updated,state,envelope) VALUES (?,?,?,?,?,'pending',?)
      ON CONFLICT(attempt) DO NOTHING`,
      )
      .run(envelope.requestId, attempt, fingerprint, now, now, JSON.stringify(envelope));
    if (inserted.changes) return null;
    return (
      (this.db
        .prepare('SELECT id, fingerprint, state, receipt FROM leads WHERE attempt=? AND fingerprint=?')
        .get(attempt, fingerprint) as Entry | undefined) ?? 'conflict'
    );
  }

  private transaction<T>(fn: () => T) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  // The receipt, recoverable payload and optional staff notice commit together.
  store(
    payload: InquiryPayload,
    envelope: IntakeEnvelope,
    now: number,
    receipt: DeliveryReceipt,
    notify: boolean,
  ) {
    return this.transaction(() => {
      const existing = this.reserve(payload, envelope, now);
      if (existing) return existing;
      if (
        receipt.requestId !== envelope.requestId ||
        receipt.capture !== 'first-party' ||
        !envelope.routingTarget
      )
        throw Error('Invalid local reservation');
      if (
        !this.db
          .prepare("UPDATE leads SET state='stored',receipt=? WHERE id=? AND state='pending'")
          .run(JSON.stringify(receipt), envelope.requestId).changes
      )
        throw Error('Storage transition refused');
      if (notify)
        this.db
          .prepare("INSERT INTO staff_notices VALUES(?,'queued',0,?,?,NULL)")
          .run(envelope.requestId, now, now);
      return null;
    });
  }

  localAction(
    id: string,
    operator: string,
    action: 'review' | 'export' | 'access' | 'close',
    now = Date.now(),
    token?: string,
  ) {
    return this.transaction(() => {
      const actor = reference.parse(operator);
      const row = this.db
        .prepare(
          `SELECT envelope,state FROM leads WHERE id=? AND envelope IS NOT NULL
        AND state IN ('stored','reviewed','resolved') AND json_extract(receipt,'$.capture')='first-party'`,
        )
        .get(id);
      if(action==='export' && this.db.prepare("SELECT id FROM holds WHERE id=?").get(id))
        throw Error('Resolve hold before exporting');
      if (!row || (action === 'close' && row.state !== 'reviewed')) throw Error('Local action refused');
      if (action === 'review' && row.state === 'stored')
        this.db
          .prepare("UPDATE leads SET state='reviewed',updated=?,operator=? WHERE id=?")
          .run(now, actor, id);
      if (action === 'close') {
        this.db
          .prepare("UPDATE leads SET state='resolved',resolved=?,updated=?,operator=? WHERE id=?")
          .run(now, now, actor, id);
        this.db
          .prepare(
            "UPDATE staff_notices SET status='cancelled',updated=? WHERE id=? AND status IN ('queued','retry')",
          )
          .run(now, id);
      }
      this.db
        .prepare('INSERT INTO intake_actions VALUES(?,?,?,?)')
        .run(id, action === 'export' ? 'export_requested' : action, actor, now);
      if (action === 'export' && token) {
        this.db.prepare("INSERT INTO custody VALUES(?,?,'attempted',?)").run(reference.parse(token), id, now);
        this.audit(id, 'export_attempted:' + token, actor);
      }
      return JSON.parse(String(row.envelope)) as IntakeEnvelope;
    });
  }

  audit(id: string, event: string, operator: string) {
    this.db
      .prepare('INSERT INTO intake_actions VALUES(?,?,?,?)')
      .run(id, event, reference.parse(operator), Date.now());
  }

  exports() {
    return this.db.prepare("SELECT * FROM custody WHERE status NOT IN ('failed','disposed')").all();
  }

  transfer(id: string, token: string, operator: string, status: 'completed' | 'failed' | 'disposed') {
    this.transaction(() => {
      if (
        !this.db
          .prepare(
            `UPDATE custody SET status=?,updated=? WHERE token=? AND id=?
        AND (status='attempted' OR (status='completed' AND ?='disposed'))`,
          )
          .run(status, Date.now(), token, id, status).changes
      )
        throw Error('Custody transition refused');
      this.audit(id, 'export_' + status + ':' + token, operator);
    });
  }

  privacy(id: string, operator: string, action: string, ticket: string, changes?: unknown, now = Date.now()) {
    if (!this.policy.approved || !/^PR-[0-9]{5,15}$/.test(ticket)) throw Error('Approved case required');
    return this.transaction(() => {
      const row = this.db.prepare(`SELECT state,envelope FROM leads WHERE id=? AND state!='expired'`).get(id);
      if (!row) throw Error('Missing');
      const held = this.db.prepare('SELECT id FROM holds WHERE id=?').get(id);
      if (action === 'hold') this.db.prepare('INSERT INTO holds VALUES(?)').run(id);
      else if (action === 'release' && held) this.db.prepare('DELETE FROM holds WHERE id=?').run(id);
      else if (!held && ['stored', 'reviewed', 'resolved'].includes(String(row.state)) && row.envelope) {
        if (action === 'correct') {
          const patch = z
            .object({
              name: z
                .string()
                .trim()
                .min(2)
                .max(80)
                .regex(/^[^\p{C}]+$/u),
              email: z.string().email().max(254),
            })
            .strict()
            .parse(changes);
          const data = JSON.parse(String(row.envelope));
          Object.assign(data.fields, patch);
          Object.assign(data.crmMappingHint, { contactName: patch.name, email: patch.email });
          this.db
            .prepare('UPDATE leads SET envelope=?,updated=? WHERE id=?')
            .run(JSON.stringify(data), now, id);
        } else if (action === 'erase') {
          if (
            this.db
              .prepare("SELECT 1 FROM custody WHERE id=? AND status IN ('completed','attempted')")
              .get(id) ||
            this.notice(id)?.status === 'sending'
          )
            throw Error('Reconcile copies and in-flight work first');
          this.db
            .prepare(
              "UPDATE leads SET state='expired',updated=?,evidence=NULL,operator=NULL,receipt=NULL,fingerprint=NULL,envelope=NULL,reason=NULL,resolved=NULL WHERE id=?",
            )
            .run(now, id);
          this.db.prepare('DELETE FROM staff_notices WHERE id=?').run(id);
        } else throw Error('Invalid action');
      } else throw Error('Requires case review');
      this.audit(id, action + ':' + ticket, operator);
    });
  }

  due(now = Date.now()) {
    this.db
      .prepare("UPDATE staff_notices SET status='uncertain',updated=? WHERE status='sending' AND updated<=?")
      .run(now, now - 300000);
    return this.db
      .prepare(
        `SELECT n.id FROM staff_notices n JOIN leads l USING(id)
      WHERE n.status IN ('queued','retry') AND n.due<=? AND n.attempts<3 AND l.state IN ('stored','reviewed')
      ORDER BY n.due,n.id LIMIT 20`,
      )
      .all(now)
      .map((row) => String(row.id));
  }

  exceptions(now = Date.now()) {
    return this.db
      .prepare(
        `SELECT id,status FROM staff_notices WHERE status IN ('failed','uncertain')
        OR (status='sending' AND updated<=?) OR (status IN ('queued','retry') AND due<=?)`,
      )
      .all(now - 300000, now - 300000);
  }

  notice(id: string) {
    return this.db.prepare('SELECT status,attempts,updated,due FROM staff_notices WHERE id=?').get(id);
  }
  claimNotice(id: string, operator: string, now = Date.now()) {
    return this.db
      .prepare(
        `UPDATE staff_notices SET status='sending',updated=?,operator=?,attempts=attempts+1
      WHERE id=? AND status IN ('queued','retry') AND attempts<3 AND due<=?
      AND EXISTS(SELECT 1 FROM leads WHERE id=? AND state IN ('stored','reviewed')) RETURNING attempts`,
      )
      .get(now, reference.parse(operator), id, now, id);
  }
  finishNotice(
    id: string,
    result: 'accepted' | 'retry' | 'failed' | 'uncertain',
    now = Date.now(),
    delay = 60000,
  ) {
    if (
      !this.db
        .prepare(
          `UPDATE staff_notices SET status=CASE WHEN ?='retry' AND attempts>=3 THEN 'failed' ELSE ? END,
      updated=?,due=? WHERE id=? AND status='sending'`,
        )
        .run(result, result, now, now + delay, id).changes
    )
      throw Error('Notice transition refused');
  }
  recoverNotice(id: string, operator: string, now = Date.now()) {
    // Only an operator with verified evidence of absence can requeue uncertain work.
    return this.db
      .prepare(
        `UPDATE staff_notices SET status='retry',updated=?,due=?,operator=?
      WHERE id=? AND attempts<3 AND (status='uncertain' OR (status='sending' AND updated<?))
      AND EXISTS(SELECT 1 FROM leads WHERE id=? AND state IN ('stored','reviewed'))`,
      )
      .run(now, now, reference.parse(operator), id, now - 300000, id).changes;
  }

  acknowledge(id: string, operator: string, outcome: 'accepted' | 'abandoned') {
    this.transaction(() => {
      if (
        !this.db
          .prepare(
            "UPDATE staff_notices SET status=?,updated=?,operator=? WHERE id=? AND status IN ('uncertain','failed')",
          )
          .run(outcome, Date.now(), reference.parse(operator), id).changes
      )
        throw Error('No exception');
      this.audit(id, 'notice_' + outcome, operator);
    });
  }

  finish(id: string, receipt: DeliveryReceipt) {
    // Acceptance alone cannot establish downstream delivery. Keep the recovery copy until verified.
    if (
      receipt.requestId !== id ||
      !this.db
        .prepare(
          "UPDATE leads SET state='accepted', updated=?, reason=NULL, receipt=? WHERE id=? AND state='pending'",
        )
        .run(Date.now(), JSON.stringify(receipt), id).changes
    )
      throw Error('Receipt transition refused');
  }

  uncertain(id: string, reason: string) {
    if (
      !this.db
        .prepare(
          "UPDATE leads SET state='awaiting_reconciliation', updated=?, reason=? WHERE id=? AND state='pending'",
        )
        .run(Date.now(), reason, id).changes
    )
      throw Error('Review transition refused');
    console.error(JSON.stringify({ event: 'fyter.intake.review', requestId: id, reason }));
  }

  outstanding(now = Date.now()) {
    return this.db
      .prepare(
        `SELECT id,created,updated,state,reason,operator AS assigned,
      json_extract(envelope,'$.crmMappingHint.ownerRole') AS owner,
      cast((?-created)/60000 AS INTEGER) AS ageMinutes,created<=? AS privacyReview,
      EXISTS(SELECT 1 FROM holds WHERE holds.id=leads.id) AS held,
      json_extract(envelope,'$.routingTarget') AS route,
      coalesce((SELECT status FROM staff_notices WHERE id=leads.id),json_extract(evidence,'$.notification')) AS notification,
      json_extract(evidence,'$.acknowledgment') AS acknowledgment,
      CASE WHEN created <= ? THEN 'escalate'
        WHEN state IN ('failed','awaiting_reconciliation') OR updated <= ? OR
          json_extract(evidence,'$.notification')='failed' OR json_extract(evidence,'$.acknowledgment')='failed'
          THEN 'review' ELSE 'open' END AS urgency
      FROM leads WHERE state NOT IN ('resolved','expired') OR id IN (SELECT id FROM holds) ORDER BY created`,
      )
      .all(
        now,
        now - this.policy.reviewDays * day,
        now - this.policy.escalationHours * 3600000,
        now - 300000,
      );
  }

  recover(id: string, now = Date.now()) {
    return this.db
      .prepare(
        `UPDATE leads SET state='awaiting_reconciliation',reason='interrupted',updated=?
      WHERE id=? AND state='pending' AND updated < ?`,
      )
      .run(now, id, now - 300000).changes;
  }

  // Only a confirmed failure can be retried. A webhook may have accepted and then lost the job.
  failed(id: string, operator: string) {
    return this.db
      .prepare(
        `UPDATE leads SET state='failed', reason='verified_absent',operator=?,updated=?,receipt=NULL
      WHERE id=? AND state IN ('awaiting_reconciliation','accepted') AND envelope IS NOT NULL`,
      )
      .run(reference.parse(operator), Date.now(), id).changes;
  }

  claim(id: string, operator: string, now = Date.now()) {
    const row = this.db
      .prepare(
        `UPDATE leads SET state='pending',reason='retry',updated=?,operator=?
      WHERE id=? AND id NOT IN (SELECT id FROM holds) AND state='failed' AND envelope IS NOT NULL RETURNING envelope`,
      )
      .get(now, reference.parse(operator), id);
    return row ? (JSON.parse(String(row.envelope)) as IntakeEnvelope) : null;
  }

  delivered(id: string, operator: string, input: Evidence) {
    const evidence = evidenceSchema.parse(input);
    const receipt: DeliveryReceipt = { requestId: id, status: 'accepted', crmSyncStatus: 'synced' };
    return this.db
      .prepare(
        `UPDATE leads SET state='delivered',updated=?,reason=NULL,envelope=NULL,
        receipt=?,evidence=?,operator=?
      WHERE id=? AND id NOT IN (SELECT id FROM holds) AND (state IN ('accepted','awaiting_reconciliation','failed') OR
        (state='delivered' AND json_extract(evidence,'$.providerReference')=?
          AND json_extract(evidence,'$.crmRecordId')=? AND json_extract(evidence,'$.opportunityId')=?))`,
      )
      .run(
        Date.now(),
        JSON.stringify(receipt),
        JSON.stringify(evidence),
        reference.parse(operator),
        id,
        evidence.providerReference,
        evidence.crmRecordId,
        evidence.opportunityId,
      ).changes;
  }

  resolve(id: string, operator: string, now = Date.now()) {
    return this.db
      .prepare(
        `UPDATE leads SET state='resolved', resolved=?, updated=?, operator=?
      WHERE id=? AND state='delivered' AND json_extract(evidence,'$.notification')='sent'
        AND json_extract(evidence,'$.acknowledgment') IN ('sent','withheld')`,
      )
      .run(now, now, reference.parse(operator), id).changes;
  }

  // Only explicit scheduled maintenance expires resolved evidence. Retain a short replay barrier.
  purge(now = Date.now()) {
    if (!this.policy.approved) return { expired: 0, removed: 0 };
    return this.transaction(() => {
      this.db.prepare('DELETE FROM hits WHERE expires<=?').run(now);
      const expired = this.db
        .prepare(
          `UPDATE leads SET state='expired',updated=?,evidence=NULL,operator=NULL,
      receipt=NULL,fingerprint=NULL,envelope=NULL,reason=NULL,resolved=NULL
      WHERE state='resolved' AND id NOT IN (SELECT id FROM holds) AND resolved <= ?`,
        )
        .run(now, now - this.policy.resolvedDays * day).changes;
      this.db.exec(`DELETE FROM staff_notices WHERE id IN (SELECT id FROM leads WHERE state='expired');
`);
      for (const table of ['intake_actions', 'custody'])
        this.db
          .prepare(
            `DELETE FROM ${table} WHERE id IN (SELECT id FROM leads WHERE state='expired' AND updated<=?) AND id NOT IN (SELECT id FROM custody WHERE status IN ('completed','attempted'))`,
          )
          .run(now - this.policy.tombstoneDays * day);
      const removed = this.db
        .prepare("DELETE FROM leads WHERE state='expired' AND updated <= ?")
        .run(now - this.policy.tombstoneDays * day).changes;
      return { expired, removed };
    });
  }

  check() {
    if (this.db.prepare('PRAGMA quick_check').get()?.quick_check !== 'ok') throw Error('Ledger check failed');
  }

  snapshot(destination: string) {
    return backup(this.db, destination);
  }

  close() {
    this.db.close();
  }
}
