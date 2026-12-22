import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import type { DeliveryReceipt, IntakeEnvelope, InquiryPayload } from '../src/shared/inquirySchema';

const hash = (value: string) => createHash('sha256').update(value).digest('hex');
type Entry = { id: string; fingerprint: string; state: string; receipt: string | null };

// Use a private, encrypted persistent disk outside the checkout. Never serve this file.
export class Ledger {
  private db: DatabaseSync;
  constructor(file = ':memory:') {
    this.db = new DatabaseSync(file);
    this.db.exec(`PRAGMA busy_timeout = 3000;
      PRAGMA secure_delete = ON;
      CREATE TABLE IF NOT EXISTS leads (
        id TEXT PRIMARY KEY, attempt TEXT UNIQUE, fingerprint TEXT, created INTEGER,
        state TEXT, envelope TEXT, receipt TEXT, reason TEXT
      );
      CREATE INDEX IF NOT EXISTS expiry ON leads(created);`);
  }

  reserve(payload: InquiryPayload, envelope: IntakeEnvelope, now: number) {
    this.purge(now);
    const fingerprint = hash(JSON.stringify(payload));
    const attempt = hash(payload.idempotencyKey ?? fingerprint);
    const inserted = this.db
      .prepare(
        `INSERT OR IGNORE INTO leads
      (id,attempt,fingerprint,created,state,envelope) VALUES (?,?,?,?,'pending',?)`,
      )
      .run(envelope.requestId, attempt, fingerprint, now, JSON.stringify(envelope));
    if (inserted.changes) return null;
    return (
      (this.db
        .prepare('SELECT id, fingerprint, state, receipt FROM leads WHERE attempt=? AND fingerprint=?')
        .get(attempt, fingerprint) as Entry | undefined) ?? 'conflict'
    );
  }

  finish(id: string, receipt: DeliveryReceipt) {
    this.db
      .prepare("UPDATE leads SET state='accepted', envelope=NULL, reason=NULL, receipt=? WHERE id=?")
      .run(JSON.stringify(receipt), id);
  }

  uncertain(id: string, reason: string) {
    this.db.prepare("UPDATE leads SET state='review', reason=? WHERE id=?").run(reason, id);
    console.error(JSON.stringify({ event: 'fyter.intake.review', requestId: id, reason }));
  }

  outstanding() {
    return this.db.prepare("SELECT id, created, state, reason FROM leads WHERE state!='accepted'").all();
  }

  // Explicit operator action only, after checking the provider for this ID.
  claim(id: string) {
    const row = this.db
      .prepare(
        `UPDATE leads SET state='retrying' WHERE id=? AND state='review'
      RETURNING envelope`,
      )
      .get(id);
    return row ? (JSON.parse(String(row.envelope)) as IntakeEnvelope) : null;
  }

  purge(now = Date.now()) {
    this.db.prepare('DELETE FROM leads WHERE created < ?').run(now - 7 * 86400000);
  }

  close() {
    this.db.close();
  }
}
