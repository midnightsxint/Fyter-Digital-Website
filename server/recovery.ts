// Offline administrator only. Capture the final state of changes, never re-execute an outbound event.
import { createHash, randomUUID } from 'node:crypto';
import {
  constants,
  copyFileSync,
  existsSync,
  linkSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { digest } from './backups';
import { Ledger, retentionPolicy } from './ledger';
import { privatePath } from './storage';

const tables = [
  'leads',
  'staff_notices',
  'intake_actions',
  'intake_control',
  'hits',
  'challenges',
  'downstream',
  'amendments',
  'duty',
  'holds',
  'custody',
] as const;
const hash = z.string().regex(/^[a-f0-9]{64}$/);
const journal = z.strictObject({
  schema: z.literal('fyter.recovery/1'),
  base: hash,
  through: z.number().int().positive(),
  policy: z.string(),
  ticket: z.string().regex(/^PR-\d{5,15}$/),
  changes: z.record(
    z.enum(tables),
    z.strictObject({
      remove: z.array(z.number().int()),
      put: z.array(z.array(z.union([z.number().int(), z.string(), z.null()]))),
      result: hash,
    }),
  ),
});
const maxBytes = 64 * 1024 * 1024;
function requireProof(ok: unknown) {
  if (!ok) throw Error('Unverified recovery');
}

function checkTables(db: DatabaseSync) {
  const names = db.prepare("SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name").all();
  requireProof(names.map((x) => x.name).join() === [...tables].sort().join());
  requireProof(db.prepare('PRAGMA integrity_check').get()?.integrity_check === 'ok');
  requireProof(db.prepare('PRAGMA user_version').get()?.user_version === 1);
}

type Table = (typeof tables)[number];
// Rowids include repeated audit/hit rows without a declared primary key. Bind every table to its final digest.
function rows(db: DatabaseSync, table: Table) {
  return db.prepare('SELECT rowid AS seq,* FROM ' + table + ' ORDER BY rowid').iterate();
}
function fingerprint(db: DatabaseSync, table: Table) {
  const h = createHash('sha256');
  for (const row of rows(db, table)) h.update(JSON.stringify(row) + '\n');
  return h.digest('hex');
}
function capture(base: string, file: string, env: NodeJS.ProcessEnv, root: string) {
  const live = new DatabaseSync(privatePath(env.FYTER_LEDGER_PATH, root), { readOnly: true });
  const old = new DatabaseSync(base, { readOnly: true });
  try {
    const through = Date.now();
    live.exec('BEGIN');
    checkTables(live);
    checkTables(old);
    requireProof(live.prepare('PRAGMA application_id').get()?.application_id === 0);
    const salt = (db: DatabaseSync) => db.prepare('SELECT salt FROM intake_control WHERE k=1').get()?.salt;
    requireProof(salt(old) && salt(old) === salt(live));
    const changes = Object.fromEntries(
      tables.map((table) => {
        const prior = new Map<number, string>();
        for (const r of rows(old, table)) prior.set(Number(r.seq), JSON.stringify(r));
        const put = [];
        for (const r of rows(live, table)) {
          const seq = Number(r.seq);
          if (prior.get(seq) === JSON.stringify(r)) prior.delete(seq);
          else put.push(Object.values(r));
        }
        return [table, { remove: [...prior.keys()], put, result: fingerprint(live, table) }];
      }),
    );
    const input = JSON.stringify(
      journal.parse({
        schema: 'fyter.recovery/1',
        base: env.FYTER_RESTORE_SHA256,
        through,
        changes,
        policy: JSON.stringify(retentionPolicy(env)),
        ticket: env.FYTER_RECOVERY_CASE,
      }),
    );
    requireProof(Buffer.byteLength(input) <= maxBytes && digest(base) === env.FYTER_RESTORE_SHA256);
    writeFileSync(file, input, { mode: 0o600, flag: 'wx', flush: true });
    return { through, sha256: digest(file) };
  } finally {
    live.close();
    old.close();
  }
}

function replay(path: string, cut: z.infer<typeof journal>) {
  const db = new DatabaseSync(path);
  try {
    checkTables(db);
    db.exec('PRAGMA secure_delete=ON; BEGIN IMMEDIATE');
    for (const table of tables) {
      const change = cut.changes[table];
      const del = db.prepare('DELETE FROM ' + table + ' WHERE rowid=?');
      for (const seq of change.remove) requireProof(del.run(seq).changes === 1);
      if (change.put.length) {
        const columns = db.prepare('SELECT * FROM ' + table + ' LIMIT 0').columns()
          .map(x => '"' + x.name.replaceAll('"', '""') + '"');
        const insert = db.prepare(
          `INSERT INTO ${table}(rowid,${columns.join(',')}) VALUES(?${',?'.repeat(columns.length)})`,
        );
        for (const row of change.put) insert.run(...row);
      }
      requireProof(fingerprint(db, table) === change.result);
    }
    // Never infer absence from a restore. Require independent provider read-back before another send.
    db.exec(`UPDATE staff_notices SET status='uncertain' WHERE status IN ('queued','sending','retry');
      UPDATE leads SET state='awaiting_reconciliation',reason='restore_review' WHERE state IN ('failed','pending');`);
    const refresh = db.prepare('UPDATE challenges SET challenge=? WHERE id=?');
    for (const { id } of db.prepare('SELECT id FROM challenges').all()) refresh.run(randomUUID(), id);
    db.exec('PRAGMA application_id=0; COMMIT;');
  } finally {
    db.close();
  }
}

export function recovery(action: string, source: string, env: NodeJS.ProcessEnv, root: string) {
  const policy = retentionPolicy(env);
  requireProof(
    policy.approved &&
      env.FYTER_OPERATORS_APPROVED === 'true' &&
      env.FYTER_RECOVERY_APPROVED === 'true' &&
      env.FYTER_INTAKE_ENABLED === 'false' &&
      env.FYTER_MAIL_APPROVED !== 'true' &&
      !env.FYTER_MAIL_TOKEN &&
      !env.FYTER_INTAKE_AUTH_TOKEN &&
      /^[a-z][a-z0-9_-]{0,31}$/.test(env.FYTER_OPERATOR_ID ?? ''),
  );
  const base = privatePath(source, root);
  requireProof(digest(base) === hash.parse(env.FYTER_RESTORE_SHA256));
  const file = privatePath(env.FYTER_RECOVERY_DELTA, root, action === 'recovery-delta');
  if (action === 'recovery-delta') return capture(base, file, env, root);
  requireProof(action === 'restore' && statSync(file).size <= maxBytes);
  const input = readFileSync(file);
  requireProof(createHash('sha256').update(input).digest('hex') === hash.parse(env.FYTER_DELTA_SHA256));
  const cut = journal.parse(JSON.parse(input.toString()));
  requireProof(
    cut.base === env.FYTER_RESTORE_SHA256 &&
      cut.ticket === env.FYTER_RECOVERY_CASE &&
      cut.policy === JSON.stringify(policy) &&
      cut.through <= Date.now() &&
      String(cut.through) === env.FYTER_RECOVERY_THROUGH,
  );
  const target = privatePath(env.FYTER_LEDGER_PATH, root, true);
  for (const suffix of ['-wal', '-shm', '-journal', '.rehearsal.json'])
    requireProof(!existsSync(target + suffix));
  const dir = mkdtempSync(join(dirname(target), '.fyter-restore-')),
    staged = join(dir, 'isolated.sqlite');
  try {
    copyFileSync(base, staged, constants.COPYFILE_EXCL);
    requireProof(digest(staged) === cut.base);
    replay(staged, cut);
    const verified = new Ledger(staged, policy);
    try {
      verified.purge();
      verified.audit('queue', 'restore:' + cut.ticket, env.FYTER_OPERATOR_ID!);
      verified.check();
    } finally {
      verified.close();
    }
    const record = { at: Date.now(), source: cut.base, through: cut.through, delta: env.FYTER_DELTA_SHA256 };
    writeFileSync(target + '.rehearsal.json', JSON.stringify(record), {
      flag: 'wx',
      mode: 0o600,
      flush: true,
    });
    linkSync(staged, target);
    return record;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
