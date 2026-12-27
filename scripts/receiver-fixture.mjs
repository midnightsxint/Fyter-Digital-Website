// Test subprocess only. No network listener, external actions or contact database.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
process.umask(0o077);
const db = new DatabaseSync(process.argv[2]);
db.exec(
  "PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS inbox(id TEXT PRIMARY KEY,digest TEXT,plan TEXT,state TEXT CHECK(state IN ('queued','review'))); BEGIN IMMEDIATE",
);
try {
  const { plan, digest, review } = JSON.parse(readFileSync(0, 'utf8'));
  const row = db.prepare('SELECT * FROM inbox WHERE id=?').get(plan.requestId);
  const result = !row ? 'created' : row.digest === digest ? 'duplicate' : 'conflict';
  if (!row)
    db.prepare("INSERT INTO inbox VALUES(?,?,?,'queued')").run(plan.requestId, digest, JSON.stringify(plan));
  if (review && result === 'duplicate')
    db.prepare("UPDATE inbox SET state='review' WHERE id=?").run(plan.requestId);
  const state = db.prepare('SELECT state FROM inbox WHERE id=?').get(plan.requestId).state;
  const count = db.prepare('SELECT COUNT(*) AS n FROM inbox').get().n;
  db.exec('COMMIT');
  console.log(JSON.stringify({ result, state, count }));
} finally {
  db.close();
}
