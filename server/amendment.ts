import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { verifyWebhook } from './webhook';

const common = {
  schema: z.literal('fyter.change/1'),
  operationId: z.uuid(),
  requestId: z.string().regex(/^fyter_[\w-]{10,80}$/),
  destination: z.string().regex(/^[a-z][a-z0-9-]{1,40}$/),
  revision: z.number().int().positive(),
};
export const amendment = z.discriminatedUnion('action', [
  z.strictObject({
    ...common,
    action: z.literal('correct'),
    patch: z.strictObject({ name: z.string().min(2).max(80), email: z.email() }),
  }),
  z.strictObject({ ...common, action: z.literal('erase') }),
]);
export const changeDigest = (raw: Buffer) => createHash('sha256').update(raw).digest('hex');

// Isolated receiver contract exercise. inbox is the existing synthetic original-import table.
export function receiveChange(
  db: DatabaseSync,
  destination: string,
  key: string,
  raw: Buffer,
  headers: Headers,
) {
  verifyWebhook(raw, headers, key);
  const change = amendment.parse(JSON.parse(raw.toString()));
  if (change.destination !== destination) throw Error('Wrong destination');
  const { operationId, requestId, revision, action } = change;
  const digest = changeDigest(raw);
  db.exec(
    `CREATE TABLE IF NOT EXISTS changes(operationId TEXT PRIMARY KEY,id TEXT,revision INTEGER,digest TEXT,action TEXT,UNIQUE(id,revision)); BEGIN IMMEDIATE`,
  );
  try {
    const seen = db.prepare('SELECT digest FROM changes WHERE operationId=?').get(operationId);
    if (seen && seen.digest !== digest) throw Error('Change conflict');
    if (!seen) {
      const prior = db
        .prepare('SELECT revision,action FROM changes WHERE id=? ORDER BY revision DESC LIMIT 1')
        .get(requestId);
      const original = db.prepare('SELECT plan FROM inbox WHERE id=?').get(requestId);
      if (!original?.plan || prior?.action === 'erase' || revision !== Number(prior?.revision ?? 0) + 1)
        throw Error('Revision conflict');
      if (change.action === 'erase') {
        db.prepare('UPDATE inbox SET plan=NULL,digest=NULL WHERE id=?').run(requestId);
      } else {
        const plan = JSON.parse(String(original.plan));
        Object.assign(plan.contact, change.patch);
        Object.assign(plan.opportunity.details, change.patch);
        db.prepare('UPDATE inbox SET plan=? WHERE id=?').run(JSON.stringify(plan), requestId);
      }
      db.prepare('INSERT INTO changes VALUES(?,?,?,?,?)').run(
        operationId,
        requestId,
        revision,
        digest,
        action,
      );
    }
    db.exec('COMMIT');
    return { operationId, requestId, destination, revision, digest };
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
