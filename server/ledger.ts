import { lstatSync, realpathSync } from 'node:fs';
import { verifyWebhook } from './webhook';
import { amendment, changeDigest } from './amendment';
import { createHash, randomUUID } from 'node:crypto';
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
      if (this.db.prepare('PRAGMA application_id').get()?.application_id !== 0)
        throw Error('Sealed snapshot requires offline reconciliation');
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
      CREATE TABLE IF NOT EXISTS challenges(id TEXT PRIMARY KEY,challenge TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS downstream(id TEXT PRIMARY KEY,destination TEXT,revision INTEGER,operation TEXT,action TEXT,status TEXT,digest TEXT);
      CREATE TABLE IF NOT EXISTS amendments(id TEXT PRIMARY KEY,version INTEGER);
      INSERT OR IGNORE INTO amendments SELECT id,count(*) FROM intake_actions
        WHERE event LIKE 'correct:PR-%' AND id IN (SELECT id FROM leads) GROUP BY id;
      CREATE TABLE IF NOT EXISTS duty(id TEXT PRIMARY KEY, version INTEGER NOT NULL, acknowledged INTEGER, due INTEGER NOT NULL, outcome TEXT, closure TEXT);
      INSERT OR IGNORE INTO duty(id,version,acknowledged,due)
        SELECT id,1,updated,updated+86400000 FROM leads WHERE state='reviewed' AND operator IS NOT NULL;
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

  // Serialized with receipt/retention. Only the authenticated host wrapper can delegate or reopen.
  transition(
    id: string,
    actor: string,
    version: number,
    action: string,
    value: string,
    due?: number,
    now = Date.now(),
  ) {
    return this.transaction(() => {
      const row = this.db
        .prepare(
          `SELECT state,operator,d.* FROM leads LEFT JOIN duty d USING(id)
        WHERE leads.id=? AND envelope IS NOT NULL AND json_extract(receipt,'$.capture')='first-party'`,
        )
        .get(id);
      if (!row || version !== (row.version ?? 0) || (row.state === 'resolved') !== (action === 'reopen'))
        throw Error('Stale or invalid transition');
      const owner = row.operator === actor;
      const deadline = () => {
        if (!due || !Number.isSafeInteger(due) || due <= now || due > now + this.policy.reviewDays * day)
          throw Error('Invalid deadline');
        return due;
      };
      if (action === 'assign' || action === 'reopen') {
        if (!/^[a-z][a-z0-9_-]{0,31}$/.test(value)) throw Error('Invalid assignee');
        this.db
          .prepare("UPDATE leads SET state='stored',resolved=NULL,operator=?,updated=? WHERE id=?")
          .run(value, now, id);
        this.db
          .prepare('INSERT OR REPLACE INTO duty(id,version,due) VALUES(?,?,?)')
          .run(id, version + 1, deadline());
      } else if (owner && row.acknowledged && row.state === 'reviewed' && action === 'follow') {
        const outcome = z.enum(['waiting', 'contacted', 'declined', 'invalid', 'duplicate']).parse(value);
        this.db
          .prepare('UPDATE duty SET version=version+1,outcome=?,due=? WHERE id=?')
          .run(outcome, deadline(), id);
      } else if (
        owner &&
        row.acknowledged &&
        row.state === 'reviewed' &&
        action === 'close' &&
        value === row.outcome &&
        ['contacted', 'declined', 'invalid', 'duplicate'].includes(value)
      ) {
        if (this.notice(id)?.status === 'sending') throw Error('Reconcile active notice');
        this.db.prepare('UPDATE duty SET version=version+1,closure=? WHERE id=?').run(value, id);
        this.db
          .prepare("UPDATE leads SET state='resolved',resolved=?,updated=? WHERE id=?")
          .run(now, now, id);
        this.db
          .prepare(
            "UPDATE staff_notices SET status='cancelled',updated=? WHERE id=? AND status IN ('queued','retry')",
          )
          .run(now, id);
      } else throw Error('Unauthorized or incomplete');
      this.audit(id, [action, version + 1, value, due].join(':'), actor);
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
      if (action === 'export' && this.db.prepare('SELECT id FROM holds WHERE id=?').get(id))
        throw Error('Resolve hold before exporting');
      if (!row || action === 'close') throw Error('Use a versioned closure');
      if (action === 'review') {
        if (
          !this.db
            .prepare(
              `UPDATE leads SET state='reviewed',operator=?,updated=? WHERE id=?
         AND state IN ('stored','reviewed') AND (operator IS NULL OR operator=?)`,
            )
            .run(actor, now, id, actor).changes
        )
          throw Error('Assigned elsewhere');
        this.db
          .prepare(
            `INSERT INTO duty(id,version,acknowledged,due) VALUES(?,1,?,?)
          ON CONFLICT(id) DO UPDATE SET version=version+1,acknowledged=excluded.acknowledged
          WHERE acknowledged IS NULL`,
          )
          .run(id, now, now + this.policy.escalationHours * 3600000);
      }
      this.db
        .prepare('INSERT INTO intake_actions VALUES(?,?,?,?)')
        .run(id, action === 'export' ? 'export_requested' : action, actor, now);
      if (action === 'export' && token) {
        this.db.prepare("INSERT INTO custody VALUES(?,?,'attempted',?)").run(reference.parse(token), id, now);
        this.audit(id, 'export_attempted:' + token, actor);
      }
      const envelope = JSON.parse(String(row.envelope));
      const changed = this.db.prepare('SELECT version FROM amendments WHERE id=?').get(id);
      if (action === 'export' && changed) {
        envelope.schemaVersion = 'fyter.corrected-copy/1';
        envelope.correctionRevision = changed.version;
      }
      return envelope as IntakeEnvelope;
    });
  }

  audit(id: string, event: string, operator: string) {
    this.db
      .prepare('INSERT INTO intake_actions VALUES(?,?,?,?)')
      .run(id, event, reference.parse(operator), Date.now());
  }

  history(id: string, actor: string) {
    if (!this.db.prepare('SELECT 1 FROM intake_actions WHERE id=?').get(id)) throw Error('Missing history');
    this.audit(id, 'inspect_history', actor);
    return this.db.prepare('SELECT event,operator,at FROM intake_actions WHERE id=? ORDER BY rowid').all(id);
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

  // Bind only after independently authenticated original import read-back. No background forwarding.
  bindImport(id: string, actor: string, destination: string, originalDigest: string) {
    this.transaction(() => {
      const row = this.db
        .prepare(
          `SELECT envelope FROM leads WHERE id=? AND envelope IS NOT NULL
        AND json_extract(receipt,'$.capture')='first-party' AND id NOT IN (SELECT id FROM holds)
        AND id NOT IN (SELECT id FROM amendments)`,
        )
        .get(id);
      if (
        !row ||
        hash(String(row.envelope)) !== originalDigest ||
        !/^[a-z][a-z0-9-]{1,40}$/.test(destination)
      )
        throw Error('Unverified original');
      this.db.prepare("INSERT INTO downstream VALUES(?,?,0,NULL,'import','acked',NULL)").run(id, destination);
      this.audit(id, 'import:' + destination, actor);
    });
  }

  private queueChange(id: string, action: 'correct' | 'erase', actor: string) {
    const row = this.db.prepare('SELECT status FROM downstream WHERE id=?').get(id);
    if (!row) return;
    if (row.status !== 'acked') throw Error('Reconcile prior change first');
    const operation = randomUUID();
    this.db
      .prepare(
        "UPDATE downstream SET revision=revision+1,operation=?,action=?,status='queued',digest=NULL WHERE id=?",
      )
      .run(operation, action, id);
    this.audit(id, 'queued:' + operation, actor);
  }

  claimChange(id: string, destination: string, actor: string) {
    return this.transaction(() => {
      const row = this.db
        .prepare(
          `SELECT d.*,l.envelope FROM downstream d JOIN leads l USING(id)
        WHERE id=? AND destination=? AND status='queued' AND id NOT IN (SELECT id FROM holds)`,
        )
        .get(id, destination);
      if (!row) throw Error('Change unavailable');
      const fields = row.envelope ? JSON.parse(String(row.envelope)).fields : null;
      const raw = Buffer.from(
        JSON.stringify(
          amendment.parse({
            schema: 'fyter.change/1',
            operationId: row.operation,
            requestId: id,
            destination,
            revision: row.revision,
            action: row.action,
            ...(row.action === 'correct' ? { patch: { name: fields.name, email: fields.email } } : {}),
          }),
        ),
      );
      this.db
        .prepare("UPDATE downstream SET status='uncertain',digest=? WHERE id=?")
        .run(changeDigest(raw), id);
      this.db.prepare('INSERT OR REPLACE INTO challenges VALUES(?,?)').run(id, randomUUID());
      this.audit(id, 'claimed:' + row.operation, actor);
      return raw;
    });
  }

  confirmChange(raw: Buffer, headers: Headers, readbackKey: string, actor: string) {
    verifyWebhook(raw, headers, readbackKey);
    const { requestId, destination, operationId, revision, digest, result, challenge } = z
      .strictObject({
        schema: z.literal('fyter.change-receipt/1'),
        challenge: z.uuid(),
        requestId: reference,
        destination: reference,
        operationId: z.uuid(),
        revision: z.number().int().positive(),
        digest: z.string().regex(/^[a-f0-9]{64}$/),
        result: z.enum(['applied', 'verified_absent']),
      })
      .parse(JSON.parse(raw.toString()));
    this.transaction(() => {
      const absent = result === 'verified_absent';
      const row = this.db
        .prepare(
          `SELECT status FROM downstream WHERE id=? AND destination=? AND operation=? AND revision=?
        AND digest=? AND status IN ('uncertain','deletion_review')`,
        )
        .get(requestId, destination, operationId, revision, digest);
      if (
        !row ||
        !this.db.prepare('DELETE FROM challenges WHERE id=? AND challenge=?').run(requestId, challenge)
          .changes
      )
        throw Error('Invalid change evidence');
      const deleting = row.status === 'deletion_review';
      this.db
        .prepare('UPDATE downstream SET status=?,revision=revision-? WHERE id=?')
        .run(absent && !deleting ? 'queued' : 'acked', absent && deleting ? 1 : 0, requestId);
      this.audit(requestId, result + ':' + operationId, actor);
      if (deleting) this.queueChange(requestId, 'erase', actor);
    });
  }

  changes() {
    return this.db
      .prepare(
        "SELECT id,destination,revision,operation,action,status,challenge FROM downstream LEFT JOIN challenges USING(id) WHERE status!='acked'",
      )
      .all();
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
          this.queueChange(id, 'correct', operator);
          this.db
            .prepare('INSERT INTO amendments VALUES(?,1) ON CONFLICT(id) DO UPDATE SET version=version+1')
            .run(id);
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
          this.queueChange(id, 'erase', operator);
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
        `SELECT id,created,updated,state,reason,operator AS assigned,coalesce(d.version,0) AS version,d.due,d.acknowledged,d.outcome,
      json_extract(envelope,'$.crmMappingHint.ownerRole') AS owner,
      cast((?-created)/60000 AS INTEGER) AS ageMinutes,created<=? AS privacyReview,
      EXISTS(SELECT 1 FROM holds WHERE holds.id=leads.id) AS held,
      json_extract(envelope,'$.routingTarget') AS route,
      coalesce((SELECT status FROM staff_notices WHERE id=leads.id),json_extract(evidence,'$.notification')) AS notification,
      json_extract(evidence,'$.acknowledgment') AS acknowledgment,
      CASE WHEN d.due<=? OR (d.acknowledged IS NULL AND created<=?) THEN 'escalate'
        WHEN state IN ('failed','awaiting_reconciliation') OR updated <= ? OR
          json_extract(evidence,'$.notification')='failed' OR json_extract(evidence,'$.acknowledgment')='failed'
          THEN 'review' ELSE 'open' END AS urgency
      FROM leads LEFT JOIN duty d USING(id) WHERE state NOT IN ('resolved','expired') OR id IN (SELECT id FROM holds) ORDER BY created`,
      )
      .all(
        now,
        now - this.policy.reviewDays * day,
        now,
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
      // Do not retain old contact content for an unavailable partner. Escalate deletion even if an earlier acknowledgment was lost.
      for (const row of this.db
        .prepare(
          `SELECT d.id,d.status FROM downstream d JOIN leads l USING(id)
        WHERE l.state='resolved' AND l.resolved<=? AND d.id NOT IN (SELECT id FROM holds)`,
        )
        .all(now - this.policy.resolvedDays * day)) {
        if (row.status === 'queued') {
          this.db.prepare("UPDATE downstream SET status='acked',revision=revision-1 WHERE id=?").run(row.id);
          this.queueChange(String(row.id), 'erase', 'retention');
        } else if (row.status === 'acked') this.queueChange(String(row.id), 'erase', 'retention');
        else this.db.prepare("UPDATE downstream SET status='deletion_review' WHERE id=?").run(row.id);
      }
      const expired = this.db
        .prepare(
          `UPDATE leads SET state='expired',updated=?,evidence=NULL,operator=NULL,
      receipt=NULL,fingerprint=NULL,envelope=NULL,reason=NULL,resolved=NULL
      WHERE state='resolved' AND id NOT IN (SELECT id FROM holds) AND resolved <= ?`,
        )
        .run(now, now - this.policy.resolvedDays * day).changes;
      this.db.exec(`DELETE FROM staff_notices WHERE id IN (SELECT id FROM leads WHERE state='expired');
`);
      const disposable = `state='expired' AND updated<=? AND id NOT IN (SELECT id FROM holds)
        AND id NOT IN (SELECT id FROM downstream WHERE status!='acked') AND id NOT IN (SELECT id FROM custody WHERE status IN ('completed','attempted'))`;
      const cutoff = now - this.policy.tombstoneDays * day;
      for (const table of ['intake_actions', 'duty', 'custody', 'downstream', 'amendments', 'challenges'])
        this.db
          .prepare(`DELETE FROM ${table} WHERE id IN (SELECT id FROM leads WHERE ${disposable})`)
          .run(cutoff);
      // Phase VII could leave custody without a lead. Never guess a missing replay key.
      const orphan = `SELECT id FROM custody WHERE id NOT IN (SELECT id FROM leads)
        AND id NOT IN (SELECT id FROM holds) GROUP BY id
        HAVING max(updated)<=? AND sum(status NOT IN ('disposed','failed'))=0`;
      for (const table of ['intake_actions', 'custody'])
        this.db.prepare(`DELETE FROM ${table} WHERE id IN (${orphan})`).run(cutoff);
      this.db.prepare("DELETE FROM intake_actions WHERE id='queue' AND event='list' AND at<=?").run(cutoff);
      const removed = this.db.prepare(`DELETE FROM leads WHERE ${disposable}`).run(cutoff).changes;
      return { expired, removed };
    });
  }

  withoutHolds(fn: () => void) {
    this.transaction(() => {
      if (this.db.prepare('SELECT 1 FROM holds LIMIT 1').get()) throw Error('Active hold');
      fn();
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
