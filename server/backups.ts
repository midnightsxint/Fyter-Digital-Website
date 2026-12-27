import { createHash } from 'node:crypto';
import {
  closeSync,
  fsyncSync,
  openSync,
  readFileSync,
  readdirSync,
  readSync,
  statSync,
  statfsSync,
  writeFileSync,
  linkSync,
  unlinkSync,
  existsSync,
} from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { privatePath } from './storage';
import type { Ledger } from './ledger';

const day = 86400000;
const manifest = z.strictObject({
  version: z.literal(1),
  created: z.number().int().positive(),
  file: z.string(),
  bytes: z.number().int().positive(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
});
const files = (dir: string) =>
  readdirSync(dir)
    .filter((f) => /^fyter-\d{13}\.sqlite$/.test(f))
    .sort()
    .reverse();

export function digest(path: string) {
  const fd = openSync(path, 'r'),
    chunk = Buffer.alloc(65536),
    hash = createHash('sha256');
  try {
    for (let n; (n = readSync(fd, chunk)) > 0;) hash.update(chunk.subarray(0, n));
    return hash.digest('hex');
  } finally {
    closeSync(fd);
  }
}

function inspect(path: string) {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    if (
      db.prepare('PRAGMA integrity_check').get()?.integrity_check !== 'ok' ||
      db.prepare('PRAGMA user_version').get()?.user_version !== 1
    )
      throw Error('Invalid snapshot');
    db.prepare('SELECT id,attempt,state FROM leads LIMIT 1').get();
    return !!db.prepare('SELECT id FROM holds LIMIT 1').get();
  } finally {
    db.close();
  }
}

function verify(dir: string, file: string, root: string) {
  const path = privatePath(join(dir, file), root);
  const input = privatePath(path + '.json', root);
  if (statSync(input).size > 1024) throw Error('Oversize manifest');
  const m = manifest.parse(JSON.parse(readFileSync(input, 'utf8')));
  if (
    m.file !== file ||
    file !== 'fyter-' + m.created + '.sqlite' ||
    m.bytes !== statSync(path).size ||
    m.sha256 !== digest(path)
  )
    throw Error('Backup mismatch');
  return { ...m, held: inspect(path) };
}

function sync(path: string) {
  const fd = openSync(path, 'r');
  try {
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
}
function publish(path: string) {
  sync(path + '.part');
  linkSync(path + '.part', path);
  unlinkSync(path + '.part');
}
function capacity(dir: string, file: string, env: NodeJS.ProcessEnv) {
  const { bavail, bsize } = statfsSync(dir);
  const reserve = z.coerce
    .number()
    .int()
    .min(8)
    .max(1048576)
    .parse(env.FYTER_RESERVE_MIB ?? 32);
  return bavail * bsize > statSync(file).size * 2 + 1048576 * reserve;
}

// The manifest is the commit marker. Interrupted publications remain visible to the monitor.
export async function snapshot(db: Ledger, env: NodeJS.ProcessEnv, root: string, created = Date.now()) {
  const dir = env.FYTER_BACKUP_DIR!,
    file = 'fyter-' + created + '.sqlite';
  const path = privatePath(join(dir, file), root, true),
    part = path + '.part';
  if (!capacity(dir, env.FYTER_LEDGER_PATH!, env)) throw Error('Low reserve');
  closeSync(openSync(part, 'wx', 0o600));
  await db.snapshot(part);
  // FYTR. A scheduled backup must never be accepted as a live ledger.
  const sealed = new DatabaseSync(part);
  try {
    sealed.exec('PRAGMA application_id = 0x46595452');
  } finally {
    sealed.close();
  }
  inspect(part);
  const m = manifest.parse({ version: 1, created, file, bytes: statSync(part).size, sha256: digest(part) });
  writeFileSync(path + '.json.part', JSON.stringify(m), { flag: 'wx', mode: 0o600 });
  publish(path);
  sync(dir);
  publish(path + '.json');
  sync(dir);
  return verify(dir, file, root).sha256;
}

export function backupHealth(env: NodeJS.ProcessEnv, root: string, now = Date.now()) {
  const dir = env.FYTER_BACKUP_DIR!;
  privatePath(join(dir, '.probe-never-created'), root, true);
  const disk = capacity(dir, env.FYTER_LEDGER_PATH!, env);
  const names = readdirSync(dir);
  let status = 'missing',
    recoveredAt: number | null = null;
  try {
    const record = env.FYTER_LEDGER_PATH + '.rehearsal.json';
    if (existsSync(record)) {
      const r = JSON.parse(readFileSync(privatePath(record, root), 'utf8'));
      if (Number.isSafeInteger(r.at) && r.at <= now && r.at > 0 && /^[a-f0-9]{64}$/.test(r.source))
        recoveredAt = r.at;
    }
    const newest = files(dir)[0];
    if (
      names.some(
        (f) =>
          /^fyter-\d{13}\.sqlite/.test(f) &&
          (f.endsWith('.part') ||
            (f.endsWith('.json') && !existsSync(join(dir, f.slice(0, -5)))) ||
            (f.endsWith('.sqlite') && !existsSync(join(dir, f + '.json')))),
      )
    )
      status = 'incomplete';
    else if (newest) {
      const age = now - verify(dir, newest, root).created;
      status = age < 0 || age > day / 3 ? 'stale' : 'verified';
    }
  } catch {
    status = 'invalid';
  }
  return { status, disk, recoveredAt, vault: 'unverified', ready: disk && status === 'verified' };
}

export function prune(db: Ledger, env: NodeJS.ProcessEnv, root: string, now = Date.now()) {
  const days = z.coerce.number().int().min(1).max(3650).parse(env.FYTER_BACKUP_DAYS);
  if (
    env.FYTER_PRUNE_APPROVED !== 'true' ||
    env.FYTER_RETENTION_APPROVED !== 'true' ||
    !backupHealth(env, root, now).ready
  )
    throw Error('Pruning blocked');
  const dir = env.FYTER_BACKUP_DIR!;
  let removed = 0;
  for (const file of files(dir).slice(1)) {
    const m = verify(dir, file, root),
      path = join(dir, file);
    if (m.held || m.created > now - days * day || existsSync(path + '.hold')) continue;
    db.withoutHolds(() => {
      unlinkSync(path + '.json');
      unlinkSync(path);
      sync(dir);
      removed++;
    });
  }
  return removed;
}
