import { closeSync, fsyncSync, openSync, linkSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { privatePath } from './storage';
import type { Ledger } from './ledger';
import { dispatchNotice } from './notices';

// Exclusive, same-volume publish. A crash leaves a visible attempt, never an inferred success.
export function exportRecord(
  db: Ledger,
  id: string,
  actor: string,
  root: string,
  destination?: string,
  write = (fd: number, s: string) => writeFileSync(fd, s),
) {
  const token = randomUUID();
  const record = db.localAction(id, actor, 'export', Date.now(), token);
  let pending: string | undefined,
    linked = false;
  try {
    const path = privatePath(destination, root, true);
    const temp = path + '.' + token + '.part';
    const fd = openSync(temp, 'wx', 0o600);
    pending = temp;
    try {
      write(fd, JSON.stringify(record));
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
    linkSync(temp, path);
    linked = true;
    unlinkSync(temp);
    pending = undefined;
    const dir = openSync(dirname(path), 'r');
    try {
      fsyncSync(dir);
    } finally {
      closeSync(dir);
    }
    db.transfer(id, token, actor, 'completed');
    return token;
  } catch (error) {
    if (pending) unlinkSync(pending);
    if (!linked) db.transfer(id, token, actor, 'failed');
    throw error;
  }
}

export async function processNotices(
  db: Ledger,
  env: NodeJS.ProcessEnv,
  send: typeof fetch = fetch,
  clock = Date.now,
) {
  const counts = { accepted: 0, retry: 0, failed: 0, uncertain: 0, skipped: 0 };
  for (const id of db.due(clock())) {
    try {
      const result = await dispatchNotice(db, id, 'notice-worker', env, send, clock());
      if (result === 'accepted' || result === 'failed' || result === 'retry' || result === 'uncertain')
        counts[result]++;
    } catch (e) {
      if (!(e instanceof Error && e.message === 'No eligible notice')) throw e;
      counts.skipped++;
    }
  }
  return counts;
}

export function summary(db: Ledger, freshBackup: boolean, now = Date.now()) {
  db.probe();
  const rows = db.outstanding(now);
  const reviews = rows.filter((r) => r.urgency === 'review').length;
  const escalations = rows.filter((r) => r.urgency === 'escalate').length;
  const privacy = rows.filter((r) => r.privacyReview).length;
  const unresolved =
    db.changes().length +
    rows.filter((r) => ['awaiting_reconciliation', 'failed'].includes(String(r.state))).length;
  const errors = db.exceptions(now);
  const uncertain = errors.filter((r) => r.status === 'uncertain' || r.status === 'sending').length;
  const notifications =
    errors.length +
    rows.filter(
      (r) =>
        r.acknowledgment === 'failed' || (r.notification === 'failed' && !errors.some((e) => e.id === r.id)),
    ).length;
  const custody = db.exports();
  const interrupted = custody.filter(
    (r) => r.status === 'attempted' || Number(r.updated) <= now - 86400000,
  ).length;
  return {
    event: 'fyter.ledger.health',
    status:
      !freshBackup || reviews || escalations || notifications || unresolved || interrupted || privacy
        ? 'degraded'
        : 'ready',
    open: rows.filter((r) => r.state !== 'resolved').length,
    unassigned: rows.filter((r) => r.state === 'stored' && !r.assigned).length,
    awaitingReview: rows.filter((r) => r.state === 'stored').length,
    overdue: rows.filter((r) => r.due && Number(r.due) <= now && r.state !== 'resolved').length,
    reviews,
    escalations,
    privacy,
    unresolved,
    notifications,
    uncertain,
    interrupted,
    freshBackup,
  };
}
