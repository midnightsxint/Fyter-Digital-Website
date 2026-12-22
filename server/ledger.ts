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
  constructor(
    file = ':memory:',
    private policy = retentionPolicy({}),
  ) {
    this.db = new DatabaseSync(file);
    try {
      this.db.exec(`PRAGMA busy_timeout = 3000;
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
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.close();
      throw error;
    }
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
        `SELECT id,created,updated,state,reason,
      json_extract(evidence,'$.notification') AS notification,
      json_extract(evidence,'$.acknowledgment') AS acknowledgment,
      CASE WHEN created <= ? THEN 'escalate'
        WHEN state IN ('failed','awaiting_reconciliation') OR updated <= ? OR
          json_extract(evidence,'$.notification')='failed' OR json_extract(evidence,'$.acknowledgment')='failed'
          THEN 'review' ELSE 'open' END AS urgency
      FROM leads WHERE state NOT IN ('resolved','expired') ORDER BY created`,
      )
      .all(now - this.policy.escalationHours * 3600000, now - 300000);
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
      WHERE id=? AND state='failed' AND envelope IS NOT NULL RETURNING envelope`,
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
      WHERE id=? AND (state IN ('accepted','awaiting_reconciliation','failed') OR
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
    const expired = this.db
      .prepare(
        `UPDATE leads SET state='expired',updated=?,evidence=NULL,operator=NULL,
      receipt=NULL,fingerprint=NULL,envelope=NULL,reason=NULL,resolved=NULL
      WHERE state='resolved' AND resolved <= ?`,
      )
      .run(now, now - this.policy.resolvedDays * day).changes;
    const removed = this.db
      .prepare("DELETE FROM leads WHERE state='expired' AND updated <= ?")
      .run(now - this.policy.tombstoneDays * day).changes;
    return { expired, removed };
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
