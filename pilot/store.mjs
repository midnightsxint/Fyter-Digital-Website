import { checkDocument, serviceConfig as spec } from './workflows.mjs';
import { DatabaseSync, backup } from 'node:sqlite';
import { randomBytes, createHash, scryptSync, timingSafeEqual } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  statSync,
  renameSync,
  chmodSync,
  lstatSync,
} from 'node:fs';
import { join, dirname, resolve } from 'node:path';

export const names = { works: 'Public Works', parks: 'Parks and Recreation', clerk: 'Town Clerk' };
export const types = {
  page: 'Pages',
  department: 'Departments',
  staff: 'Staff directory',
  notice: 'Notices',
  event: 'Calendar',
  meeting: 'Meetings',
  document: 'Documents',
};
export const desks = Object.fromEntries(Object.entries(spec.topics).map(([key, x]) => [key, x[1]]));
const accounts = [
  ['works', 'author', 'works'],
  ['parks', 'author', 'parks'],
  ['clerk', 'author', 'clerk'],
  ['review', 'reviewer', '*'],
  ['publish', 'publisher', '*'],
  ['admin', 'administrator', '*'],
];
export const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
export const random = () => randomBytes(24).toString('base64url');
export function check(condition, message = 'Access denied.', status = 403) {
  if (!condition) throw Object.assign(Error(message), { status });
}
const validId = (s) => typeof s === 'string' && /^[a-z][a-z0-9-]{1,47}$/.test(s);
const clean = (s, min, max) =>
  typeof s === 'string' &&
  s.trim().length >= min &&
  s.length <= max &&
  !/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e]/u.test(s);
export function validate(x) {
  check(
    clean(x.title, 5, 100) &&
      clean(x.body, 24, 4000) &&
      !/(click here|read more)/i.test(x.title + ' ' + x.body),
    'Use a descriptive heading (5–100 characters) and plain text (24–4,000 characters). Replace vague links and markup.',
    422,
  );
  check(
    /^\d{4}-\d{2}-\d{2}$/.test(x.date) &&
      Number.isFinite(Date.parse(x.date)) &&
      new Date(x.date).toISOString().slice(0, 10) === x.date,
    'Enter a valid date.',
    422,
  );
  check(!x.related || validId(x.related), 'Choose a related record.', 422);
  checkDocument(x);
  if (!x.bytes && (x.file || x.text))
    check(
      /^[\w-]{1,60}\.txt$/.test(x.file) &&
        clean(x.text, 12, 32768) &&
        Buffer.byteLength(x.text) <= 32768 &&
        !/^(%PDF|MZ|PK\x03|#!)/.test(x.text),
      'Use a small UTF-8 plain text file with a simple .txt name. No markup, scripts or binary files.',
      422,
    );
}
const tables = ['items', 'revisions', 'events', 'requests'];
const ddl = `
CREATE TABLE IF NOT EXISTS users(login TEXT PRIMARY KEY,role TEXT,dept TEXT,salt TEXT,digest BLOB,enabled INTEGER);
CREATE TABLE IF NOT EXISTS items(id TEXT PRIMARY KEY,type TEXT,dept TEXT,legacy TEXT UNIQUE,legacyId TEXT UNIQUE,
version INTEGER, live INTEGER, state TEXT CHECK(state IN ('draft','review','approved','published')), stamp INTEGER);
CREATE TABLE IF NOT EXISTS revisions(id TEXT REFERENCES items(id),version INTEGER,title TEXT,body TEXT,date TEXT,related TEXT,
file TEXT,text TEXT,author TEXT,created TEXT,PRIMARY KEY(id,version));
CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY,id TEXT,version INTEGER,actor TEXT,action TEXT,at TEXT);
CREATE TABLE IF NOT EXISTS requests(seq INTEGER PRIMARY KEY,topic TEXT,place TEXT,dept TEXT,created TEXT);
PRAGMA user_version=1;`;
export const upgradeSQL = `
 ALTER TABLE users ADD COLUMN epoch INTEGER NOT NULL DEFAULT 0;
 ALTER TABLE revisions ADD COLUMN bytes TEXT;
 ALTER TABLE revisions ADD COLUMN category TEXT;
 UPDATE revisions SET category='Public record' WHERE file IS NOT NULL;
 ALTER TABLE requests ADD COLUMN status TEXT NOT NULL DEFAULT 'received';
 ALTER TABLE requests ADD COLUMN changed TEXT;
 ALTER TABLE requests ADD COLUMN policy TEXT NOT NULL DEFAULT 'training/1';
 CREATE INDEX event_history ON events(id,seq);
 PRAGMA user_version=2;`;
const liveSQL =
  'SELECT i.id,i.dept,i.type,r.title,r.body,r.date,r.file,r.text,r.category,r.related,r.version FROM items i JOIN revisions r ON i.id=r.id AND i.live=r.version';
const now = () => new Date().toISOString();
export class Town {
  constructor(file, fresh = false) {
    this.path = resolve(file);
    if (fresh) {
      check(!existsSync(this.path), 'Use an empty destination.', 409);
      mkdirSync(dirname(this.path), { recursive: true, mode: 0o700 });
      writeFileSync(this.path, '', { flag: 'wx', mode: 0o600 });
    }
    const stat = lstatSync(this.path);
    check(
      stat.isFile() &&
        stat.nlink === 1 &&
        (process.platform === 'win32' ||
          (!(stat.mode & 0o077) && !(statSync(dirname(this.path)).mode & 0o077))),
      'Private data folder and file required.',
      400,
    );
    this.db = new DatabaseSync(this.path);
    this.db.exec(
      'PRAGMA busy_timeout=3000; PRAGMA foreign_keys=ON; PRAGMA synchronous=FULL; PRAGMA trusted_schema=OFF;',
    );
    if (fresh) this.db.exec(ddl + upgradeSQL);
    check(
      this.one('PRAGMA user_version').user_version === 2,
      'Use start.mjs upgrade with a clean ALDER_HOME for Phase IV data.',
      400,
    );
  }
  statements = new Map();
  statement(q) {
    if (!this.statements.has(q)) {
      if (this.statements.size >= 96) this.statements.delete(this.statements.keys().next().value);
      this.statements.set(q, this.db.prepare(q));
    }
    return this.statements.get(q);
  }
  one(q, ...args) {
    return this.statement(q).get(...args);
  }
  all(q, ...args) {
    return this.statement(q).all(...args);
  }
  run(q, ...args) {
    return this.statement(q).run(...args);
  }
  close() {
    this.statements.clear();
    this.db.close();
  }
  tx(fn) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      this.db.exec('COMMIT');
      return result;
    } catch (e) {
      this.db.exec('ROLLBACK');
      throw e;
    }
  }
  event(id, version, actor, action) {
    this.run('INSERT INTO events VALUES(NULL,?,?,?,?,?)', id, version, actor, action, now());
  }
  reset() {
    return this.tx(() =>
      Object.fromEntries(
        accounts.map(([login, role, dept]) => {
          const password = randomBytes(12).toString('base64url'),
            salt = random();
          this.run(
            'INSERT INTO users(login,role,dept,salt,digest,enabled) VALUES(?,?,?,?,?,1) ON CONFLICT(login) DO UPDATE SET salt=excluded.salt,digest=excluded.digest,epoch=users.epoch+1',
            login,
            role,
            dept,
            salt,
            scryptSync(password, salt, 64),
          );
          return [login, password];
        }),
      ),
    );
  }
  recover(login) {
    const account = accounts.find((x) => x[0] === login);
    check(account, 'Unknown account.', 422);
    return this.tx(() => {
      const key = random(),
        salt = random();
      check(
        this.run(
          'UPDATE users SET salt=?,digest=?,epoch=epoch+1 WHERE login=?',
          salt,
          scryptSync(key, salt, 64),
          login,
        ).changes === 1,
      );
      this.event('accounts', 0, 'operator', 'rotated ' + login);
      return { [login]: key };
    });
  }
  user(login) {
    return this.one('SELECT login,role,dept,epoch FROM users WHERE login=? AND enabled=1', login);
  }
  authenticate(login, password) {
    const u = this.one('SELECT * FROM users WHERE login=? AND enabled=1', login);
    const ok = timingSafeEqual(scryptSync(password, u?.salt || 'disabled', 64), u?.digest || Buffer.alloc(64));
    return ok && u ? this.user(login) : null;
  }
  access(u, id) {
    const item = this.one('SELECT * FROM items WHERE id=?', id);
    check(
      item && u && u.role !== 'administrator' && (u.dept === '*' || item.dept === u.dept),
      'Record unavailable.',
      404,
    );
    return item;
  }
  version(id, v) {
    return this.one('SELECT * FROM revisions WHERE id=? AND version=?', id, v);
  }
  append(id, v, x, actor) {
    validate(x);
    this.run(
      'INSERT INTO revisions VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
      id,
      v,
      x.title.trim(),
      x.body.trim(),
      x.date,
      x.related || null,
      x.file || null,
      x.text || null,
      actor,
      now(),
      x.bytes || null,
      x.file ? x.category || 'Public record' : null,
    );
  }
  migrate(rows) {
    return this.tx(() => {
      check(!this.one('SELECT id FROM items'), 'Migration requires an empty site.', 409);
      for (const x of rows) {
        check(
          validId(x.id) &&
            Object.hasOwn(types, x.type) &&
            Object.hasOwn(names, x.dept) &&
            /^\/legacy\/record-\d+$/.test(x.legacy) &&
            /^L-\d+$/.test(x.legacyId) &&
            !!x.file === (x.type === 'document'),
          'Invalid source record.',
          422,
        );
        this.run(
          "INSERT INTO items VALUES(?,?,?,?,?,1,1,'published',1)",
          x.id,
          x.type,
          x.dept,
          x.legacy,
          x.legacyId,
        );
        this.append(x.id, 1, x, 'migration');
        this.event(x.id, 1, 'migration', 'imported published fixture');
      }
      this.integrity();
    });
  }
  published(id) {
    return this.one(liveSQL + ' WHERE i.id=?', id);
  }
  search(q = '', type = '') {
    return this.all(
      liveSQL +
        " WHERE (?='' OR i.type=?) AND instr(lower(r.title||' '||r.body||' '||coalesce(r.text,'')||' '||coalesce(r.category,'')||' '||coalesce(r.file,'')),lower(?))>0 ORDER BY r.date DESC,i.id",
      type,
      type,
      q.slice(0, 100),
    );
  }
  change(login, id, form) {
    return this.tx(() => {
      const u = this.user(login);
      check(u);
      const a = form.action;
      if (a === 'create') {
        check(
          u.role === 'author' &&
            validId(id) &&
            !['accounts', 'ticket', 'new', 'login', 'logout', 'account', 'save'].includes(id) &&
            Object.hasOwn(types, form.type) &&
            !this.one('SELECT id FROM items WHERE id=?', id),
          'Choose an unused lowercase ID and a valid type as a department author.',
          422,
        );
        this.run("INSERT INTO items VALUES(?,?,?,NULL,NULL,0,NULL,'draft',0)", id, form.type, u.dept);
      }
      const row = this.access(u, id);
      check(
        form.dept === undefined && form.role === undefined && (!form.type || a === 'create'),
        'Department and role are fixed.',
      );
      check(
        Number(form.stamp) === row.stamp,
        'A newer change exists. Reopen the record before continuing.',
        409,
      );
      let { state, version, live } = row;
      const current = this.version(id, version);
      if (['create', 'save', 'restore'].includes(a)) {
        check(u.role === 'author' && ['published', 'draft'].includes(state));
        const x = a === 'restore' ? this.version(id, Number(form.old)) : form;
        check(
          x && (!x.related || (x.related !== id && this.published(x.related))),
          'Choose a current related record or a valid revision.',
          422,
        );
        const payload = { title: x.title, body: x.body, date: x.date, related: x.related };
        if (row.type === 'document') {
          if (a === 'restore') {
            payload.file = x.file;
            payload.text = x.text;
          } else if (form.upload) {
            payload.file = form.upload.name;
            payload.text = form.upload.text;
          } else {
            payload.file = current?.file;
            payload.text = current?.text;
          }
          const original = a === 'restore' ? x : form.upload || current;
          payload.bytes = original?.bytes;
          payload.category =
            payload.bytes || a === 'restore'
              ? original?.category
              : form.category || original?.category || 'Public record';
          check(payload.file && payload.text, 'Attach a UTF-8 plain text file.', 422);
        } else check(!form.upload, 'Only document records accept files.', 422);
        this.append(id, ++version, payload, login);
        state = 'draft';
      } else if (a === 'submit') {
        check(u.role === 'author' && state === 'draft');
        state = 'review';
      } else if (a === 'return') {
        check(u.role === 'reviewer' && state === 'review');
        state = 'draft';
      } else if (a === 'approve') {
        check(u.role === 'reviewer' && state === 'review' && current.author !== login);
        check(form.checked === 'yes', 'Confirm the accessibility and document review.', 422);
        validate(current);
        state = 'approved';
      } else if (a === 'publish') {
        check(
          u.role === 'publisher' &&
            state === 'approved' &&
            this.one(
              "SELECT seq FROM events WHERE id=? AND version=? AND action='approve' AND actor<>?",
              id,
              version,
              login,
            ),
        );
        validate(current);
        state = 'published';
        live = version;
      } else check(false, 'Unknown action.', 422);
      this.run('UPDATE items SET version=?,live=?,state=?,stamp=stamp+1 WHERE id=?', version, live, state, id);
      this.event(id, version, login, a === 'restore' ? 'restore v' + form.old : a);
    });
  }
  toggle(login, target) {
    this.tx(() => {
      check(
        this.user(login)?.role === 'administrator' &&
          target !== login &&
          this.one('SELECT login FROM users WHERE login=?', target),
      );
      this.run('UPDATE users SET enabled=1-enabled,epoch=epoch+1 WHERE login=?', target);
      this.event('accounts', 0, login, (this.user(target) ? 'enabled ' : 'disabled ') + target);
    });
  }
  routeTicket(login, seq, expected) {
    return this.tx(() => {
      const u = this.user(login),
        next = spec.transitions[expected];
      check(u?.role === 'author' && Object.hasOwn(spec.transitions, expected));
      const row = this.one('SELECT * FROM requests WHERE seq=? AND dept=?', Number(seq), u.dept);
      check(row, 'Request unavailable.', 404);
      check(row.status === expected, 'This request has changed.', 409);
      this.run('UPDATE requests SET status=?,changed=? WHERE seq=?', next, now(), row.seq);
      this.event('service:' + row.seq, 0, login, next);
    });
  }
  expireTraining(policy, instant = Date.now()) {
    check(policy === spec.retention.id, 'Explicit training retention policy required.', 403);
    return this.tx(() => {
      const cutoff = new Date(instant - spec.retention.days * 86400000).toISOString();
      const cleared = this.run(
        "DELETE FROM requests WHERE status='resolved' AND changed<=? AND policy=?",
        cutoff,
        spec.version,
      ).changes;
      this.event('accounts', 0, 'operator', 'disposed ' + cleared + ' closed samples under ' + policy);
      return cleared;
    });
  }
  service(topic, place) {
    check(
      Object.hasOwn(spec.topics, topic) && Object.hasOwn(spec.places, place),
      'Choose a sample topic and location.',
      422,
    );
    const dept = spec.topics[topic][1];
    const checkId = this.one(
      "SELECT coalesce(max(CAST(substr(id,9) AS INTEGER)),0) AS n FROM events WHERE id LIKE 'service:%'",
    ).n;
    const seq = 1 + Math.max(checkId, this.one('SELECT coalesce(max(seq),0) AS n FROM requests').n);
    const result = this.run(
      'INSERT INTO requests(seq,topic,place,dept,created,policy) VALUES(?,?,?,?,?,?)',
      seq,
      topic,
      place,
      dept,
      now(),
      spec.version,
    );
    return { dept, id: result.lastInsertRowid };
  }
  integrity() {
    check(
      this.one('PRAGMA integrity_check').integrity_check === 'ok' && !this.one('PRAGMA foreign_key_check'),
      'Storage check failed.',
      500,
    );
    for (const x of this.all('SELECT * FROM requests')) {
      check(
        x.policy === spec.version &&
          spec.topics[x.topic]?.[1] === x.dept &&
          Object.hasOwn(spec.places, x.place) &&
          ['received', 'assigned', 'resolved'].includes(x.status) &&
          (x.status === 'received' || Number.isFinite(Date.parse(x.changed))),
        'Invalid service history.',
        422,
      );
    }
    for (const row of this.all('SELECT * FROM items')) {
      check(
        validId(row.id) &&
          !['accounts', 'ticket', 'new', 'login', 'logout', 'account', 'save'].includes(row.id) &&
          Object.hasOwn(names, row.dept) &&
          Object.hasOwn(types, row.type) &&
          this.version(row.id, row.version) &&
          (!row.live || this.published(row.id)) &&
          (!row.legacy || /^\/legacy\/record-\d+$/.test(row.legacy)),
        'Invalid inventory.',
        422,
      );
      const log = this.all('SELECT * FROM events WHERE id=? ORDER BY seq', row.id);
      const revisions = this.all('SELECT * FROM revisions WHERE id=? ORDER BY version', row.id);
      check(
        row.version === revisions.length &&
          row.stamp === log.length &&
          (row.state === 'published' ? row.live === row.version : row.live === null || row.live < row.version),
        'Incomplete history.',
        422,
      );
      for (const [index, r] of revisions.entries()) {
        const actions = log.filter((x) => x.version === r.version);
        const released = actions.at(-1);
        check(index + 1 === r.version && released, 'Missing revision.', 422);
        if (r.version === row.live || (r.version === row.version && row.state === 'approved')) {
          const migrated =
            r.version === 1 &&
            row.legacy &&
            released.actor === 'migration' &&
            released.action === 'imported published fixture';
          const approval = actions.at(r.version === row.live ? -2 : -1);
          check(
            migrated ||
              (approval?.actor === 'review' &&
                approval.action === 'approve' &&
                (r.version !== row.live || (released.actor === 'publish' && released.action === 'publish'))),
            'No verified release history.',
            422,
          );
        }
        validate(r);
        check(
          (row.type === 'document') === !!r.file &&
            !!r.file === !!r.text &&
            (!r.related || this.published(r.related)),
          'Missing document or broken internal link.',
          422,
        );
      }
    }
  }
  dump() {
    return Object.fromEntries(tables.map((t) => [t, this.all('SELECT * FROM ' + t + ' ORDER BY rowid')]));
  }
  export(folder) {
    const data = this.tx(() => {
      this.integrity();
      return this.dump();
    });
    mkdirSync(folder, { mode: 0o700 });
    const manifest = { format: 'alder/2', created: now(), files: {} };
    for (const [table, rows] of Object.entries(data)) {
      const file = table + '.json',
        bytes = JSON.stringify(rows, null, 2) + '\n';
      writeFileSync(join(folder, file), bytes, { mode: 0o600, flag: 'wx' });
      manifest.files[file] = { records: rows.length, sha256: hash(bytes) };
    }
    writeFileSync(join(folder, 'manifest.json'), JSON.stringify(manifest, null, 2), {
      mode: 0o600,
      flag: 'wx',
    });
    return manifest;
  }
  import(folder) {
    const m = JSON.parse(readFileSync(join(folder, 'manifest.json'), 'utf8'));
    check(['alder/1', 'alder/2'].includes(m.format), 'Unknown export format.', 422);
    this.tx(() => {
      for (const table of tables) {
        check(!this.one('SELECT 1 FROM ' + table), 'Import requires empty tables.', 409);
        const file = table + '.json',
          data = readFileSync(join(folder, file));
        check(hash(data) === m.files[file].sha256, 'Checksum mismatch.', 422);
        const rows = JSON.parse(data);
        check(Array.isArray(rows) && rows.length === m.files[file].records, 'Count mismatch.', 422);
        const cols = this.all('PRAGMA table_info(' + table + ')').map((x) => x.name);
        for (const row of rows) {
          if (m.format === 'alder/1' && table === 'requests')
            Object.assign(row, { status: 'received', changed: null, policy: spec.version });
          if (m.format === 'alder/1' && table === 'revisions')
            Object.assign(row, { bytes: null, category: row.file ? 'Public record' : null });
          this.run(
            'INSERT INTO ' + table + ' VALUES(' + cols.map(() => '?').join(',') + ')',
            ...cols.map((k) => row[k]),
          );
        }
      }
      this.integrity();
    });
  }
  async snapshot(dest) {
    check(!existsSync(dest), 'Destination already exists.', 409);
    const tmp = dest + '.' + random() + '.part';
    writeFileSync(tmp, '', { flag: 'wx', mode: 0o600 });
    await backup(this.db, tmp);
    chmodSync(tmp, 0o600);
    const copy = new Town(tmp);
    try {
      copy.integrity();
    } finally {
      copy.close();
    }
    check(!existsSync(dest), 'Destination already exists.', 409);
    renameSync(tmp, dest);
    return hash(readFileSync(dest));
  }
}
export const fixtures = () => JSON.parse(readFileSync(new URL('./legacy.json', import.meta.url), 'utf8'));
