import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Town, fixtures } from './store.mjs';
import { createApp } from './server.mjs';

function site(ctx) {
  const root = mkdtempSync(join(tmpdir(), 'alder-test-')),
    file = join(root, 'site.sqlite');
  const t = new Town(file, true);
  t.migrate(fixtures());
  ctx.after(() => {
    if (t.db.isOpen) t.close();
    rmSync(root, { recursive: true, force: true });
  });
  return { root, file, t };
}
async function http(ctx) {
  const { root, file, t } = site(ctx),
    keys = t.reset();
  let clock = 0;
  const app = createApp(t, { clock: () => clock });
  await new Promise((ok) => app.listen(0, '127.0.0.1', ok));
  ctx.after(() => app.close());
  const origin = 'http://127.0.0.1:' + app.address().port;
  async function call(path, data, s = {}, options = {}) {
    const body =
      data instanceof FormData ? data : data ? new URLSearchParams({ ...data, csrf: s.csrf || '' }) : undefined;
    const response = await fetch(origin + path, {
      method: body ? 'POST' : 'GET',
      redirect: 'manual',
      headers: { cookie: s.cookie || '', origin, ...options },
      body,
    });
    return { status: response.status, headers: response.headers, text: await response.text() };
  }
  async function login(login) {
    const res = await call('/staff/login', { login, password: keys[login] });
    assert.equal(res.status, 303);
    const cookie = res.headers.get('set-cookie').split(';')[0];
    assert.match(res.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
    const desk = await call('/staff', null, { cookie });
    const csrf = desk.text.match(/name="csrf" value="([^"]+)"/)[1];
    return { cookie, csrf };
  }
  return { root, file, t, keys, call, login, advance: () => (clock += 1800001) };
}
const fields = {
  title: 'Lantern walk',
  date: '2027-02-12',
  body: 'Join the walk at the garden entrance at noon.',
};
const edit = (action, stamp, data = {}) => ({ action, stamp, ...data });
test('HTTP sign-in, origin, token, revocation, logout and absolute expiry', async (ctx) => {
  const { call, login, advance } = await http(ctx);
  assert.equal((await call('/staff/snow', null, { cookie: 'fake=bad' })).status, 401);
  assert.equal((await call('/staff/login', { login: 'works', password: 'invalid' })).status, 401);
  assert.equal((await call('/staff/login', {}, undefined, { origin: 'https://example.invalid' })).status, 403);
  const w = await login('works'),
    a = await login('admin');
  assert.equal((await call('/staff/account', { target: 'works' }, w)).status, 403);
  assert.equal((await call('/staff/logout', {}, { cookie: w.cookie })).status, 403);
  for (const _ of [1, 2]) assert.equal((await call('/staff/account', { target: 'works' }, a)).status, 303);
  assert.equal((await call('/staff/snow', null, w)).status, 401);
  assert.equal((await call('/staff/logout', {}, a)).status, 303);
  assert.equal((await call('/staff/agenda', null, a)).status, 401);
  const u = await login('works');
  advance();
  assert.equal((await call('/staff/snow', null, u)).status, 401);
});
test('HTTP department and role enforcement, stale writes, independent review, release and rollback', async (ctx) => {
  const { call, login, t, file } = await http(ctx);
  const [w, r, p, a, parks] = await Promise.all(['works', 'review', 'publish', 'admin', 'parks'].map(login));
  const id = 'street-work';
  const save = async (actor, action, stamp, x = {}) =>
    (await call('/staff/save', { id, ...edit(action, stamp, x) }, actor)).status;
  for (const user of [a, parks]) assert.equal((await call('/staff/' + id, null, user)).status, 404);
  assert.equal(await save(parks, 'save', 1, fields), 404);
  for (const f of [{ dept: 'parks' }, { role: 'publisher' }])
    assert.equal(await save(w, 'save', 1, { ...fields, ...f }), 403);
  assert.equal(await save(p, 'save', 1, fields), 403);
  assert.equal(await save(w, 'save', 1, { ...fields, body: 'click here to see the detailed item' }), 422);
  assert.deepEqual(
    (await Promise.all([save(w, 'save', 1, fields), save(w, 'save', 1, fields)])).sort(),
    [303, 409],
  );
  assert.equal(t.search('Lantern').length, 0);
  assert.equal(await save(w, 'publish', 2), 403);
  assert.equal(await save(w, 'submit', 2), 303);
  assert.equal(await save(w, 'save', 3, fields), 403);
  assert.equal(await save(w, 'approve', 3, { checked: 'yes' }), 403);
  assert.equal(await save(p, 'publish', 3), 403);
  assert.equal(await save(r, 'approve', 3), 422);
  assert.equal(await save(r, 'return', 3), 303);
  assert.equal(await save(w, 'submit', 4), 303);
  assert.equal(await save(r, 'approve', 5, { checked: 'yes' }), 303);
  assert.equal(await save(r, 'publish', 6), 403);
  assert.equal(await save(p, 'publish', 6), 303);
  assert.match((await call('/?q=Lantern')).text, /Lantern walk/);
  assert.equal(await save(w, 'restore', 7, { old: 1 }), 303);
  assert.equal(t.version(id, 3).title, t.version(id, 1).title);
  assert.equal(t.published(id).version, 2);
  t.close();
  const reopened = new Town(file);
  assert.equal(reopened.access(reopened.user('works'), id).state, 'draft');
  assert.equal(reopened.search('Lantern')[0].id, id);
  reopened.close();
});
test('Documents require safe text, remain private through approval and retain previous release during editing', async (ctx) => {
  const { call, login, t } = await http(ctx),
    s = await login('clerk');
  const id = 'minutes-file';
  async function upload(name, content, type = 'text/plain', stamp = 0) {
    const f = new FormData();
    for (const [k, v] of Object.entries({
      ...fields,
      id,
      stamp,
      action: stamp ? 'save' : 'create',
      ...(!stamp ? { type: 'document' } : {}),
      csrf: s.csrf,
    }))
      f.set(k, v);
    f.set('upload', new Blob([content], { type }), name);
    return (await call('/staff/save', f, s)).status;
  }
  const text = 'Fictional Riverbank minutes and summary';
  for (const args of [
    ['bad.html', text],
    ['bad.txt', '<b>invalid file</b>'],
    ['bad.txt', text, 'application/pdf'],
    ['bad.txt', 'x'.repeat(32769)],
    ['bad.txt', new Uint8Array([255])],
    ['bad.txt', '%PDF sample file here'],
  ])
    assert.ok([422, 400].includes(await upload(...args)));
  assert.equal(await upload('record.txt', text), 303);
  t.change('clerk', id, edit('submit', 1));
  t.change('review', id, edit('approve', 2, { checked: 'yes' }));
  assert.equal((await call('/files/' + id)).status, 404);
  assert.equal((await call('/record/' + id)).status, 404);
  assert.equal(t.search('Riverbank').length, 0);
  t.change('publish', id, edit('publish', 3));
  assert.equal(await upload('updated.txt', 'New private text pending.', undefined, 4), 303);
  const doc = await call('/files/' + id);
  assert.match(doc.headers.get('content-disposition'), /^attachment/);
  assert.equal(doc.text, text);
  assert.equal(t.search('Riverbank', 'document')[0].id, id);
  assert.match((await call('/record/' + id)).text, /Fictional Riverbank/);
  assert.equal(t.search('New private').length, 0);
});
test('Allowlisted service requests and department inbox isolation, redirects and content headers', async (ctx) => {
  const { call, login } = await http(ctx);
  const res = await call('/legacy/record-101');
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('location'), '/record/street-work');
  assert.match(res.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal((await call('/service', new URLSearchParams())).status, 422);
  const form = new FormData();
  form.set('topic', 'street');
  form.set('place', 'bridge');
  assert.equal((await call('/service', form)).status, 200);
  form.set('email', 'private');
  assert.equal((await call('/service', form)).status, 422);
  assert.match((await call('/staff', null, await login('works'))).text, /street · bridge/);
  assert.doesNotMatch((await call('/staff', null, await login('parks'))).text, /street · bridge/);
});
test('Migration, portable export and clean import, failed import rolls back all tables', (ctx) => {
  const { root, t } = site(ctx),
    rows = fixtures();
  assert.equal(t.search().length, rows.length);
  for (const x of rows) {
    assert.equal(t.published(x.id).title, x.title);
    assert.equal(t.published(x.id).related, x.related || null);
    assert.equal(t.one('SELECT legacyId FROM items WHERE legacy=?', x.legacy).legacyId, x.legacyId);
  }
  t.reset();
  t.change('works', 'street-work', edit('save', 1, fields));
  t.service('trail', 'garden');
  const folder = join(root, 'out'),
    m = t.export(folder);
  const clean = new Town(join(root, 'copy.sqlite'), true);
  clean.import(folder);
  assert.deepEqual(clean.dump(), t.dump());
  assert.equal(clean.user('works'), undefined);
  clean.reset();
  clean.change('works', 'street-work', edit('submit', 2));
  assert.equal(t.access(t.user('works'), 'street-work').state, 'draft');
  clean.close();
  const failed = new Town(join(root, 'fail.sqlite'), true);
  writeFileSync(join(folder, 'requests.json'), '[]');
  assert.throws(() => failed.import(folder), /Checksum/);
  assert.equal(failed.search().length, 0);
  assert.throws(() => failed.migrate([...rows, { ...rows[0], id: 'bad id' }]), /Invalid source/);
  assert.equal(failed.search().length, 0);
  failed.close();
  console.log(
    'Reconciled export',
    Object.values(m.files).map((x) => x.records),
    'redirects',
    rows.length,
    'related links',
    rows.filter((r) => r.related).length,
  );
});
test('Offline operator backup, checksum refusal, isolated restore and role reconciliation', (ctx) => {
  const { root, t } = site(ctx),
    keys = t.reset(),
    dest = join(root, 'copy'),
    backup = join(root, 'backup');
  const id = 'street-work';
  t.change('works', id, edit('save', 1, fields));
  t.change('works', id, edit('submit', 2));
  t.change('review', id, edit('approve', 3, { checked: 'yes' }));
  t.change('publish', id, edit('publish', 4));
  t.toggle('admin', 'parks');
  t.service('records', 'bridge');
  const expected = t.dump(),
    accounts = t.all('SELECT * FROM users');
  const cli = (home, cmd) =>
    execFileSync(process.execPath, [fileURLToPath(new URL('./start.mjs', import.meta.url)), cmd, backup], {
      env: { ...process.env, ALDER_HOME: home },
      stdio: 'pipe',
    });
  const src = join(root, 'source');
  mkdirSync(src, { mode: 0o700 });
  t.close();
  writeFileSync(join(src, 'town.sqlite'), readFileSync(t.path), { mode: 0o600 });
  const start = performance.now();
  cli(src, 'backup');
  const middle = performance.now();
  cli(dest, 'restore');
  const copy = new Town(join(dest, 'town.sqlite'));
  assert.deepEqual(copy.dump(), expected);
  assert.deepEqual(copy.all('SELECT * FROM users'), accounts);
  assert.equal(copy.authenticate('works', keys.works).role, 'author');
  assert.equal(copy.authenticate('parks', keys.parks), null);
  assert.equal(copy.published(id).title, fields.title);
  copy.close();
  console.log(
    'Backup ms',
    Math.round(middle - start),
    'restore and verify ms',
    Math.round(performance.now() - middle),
    'bytes',
    readFileSync(copy.path).length,
    'items/revisions/events/requests',
    Object.values(expected).map((x) => x.length),
  );
  assert.throws(() => cli(dest, 'restore'));
  writeFileSync(join(backup, 'sha256'), 'broken');
  assert.throws(() => cli(join(root, 'bad'), 'restore'), /checksum/i);
});

test('Each collection can be authored, released and recovered without materializing an orphaned draft', (ctx) => {
  const { t } = site(ctx);
  t.reset();
  for (const type of new Set(fixtures().map((r) => r.type))) {
    const id = 'new-' + type;
    const f = edit('create', 0, { ...fields, type, related: 'town-clerk' });
    if (type === 'document') f.upload = { name: 'sample.txt', text: 'Plain language training agenda.' };
    t.change('clerk', id, f);
    assert.equal(t.published(id), undefined);
    t.change('clerk', id, edit('submit', 1));
    t.change('review', id, edit('approve', 2, { checked: 'yes' }));
    t.integrity();
    t.change('publish', id, edit('publish', 3));
    assert.equal(t.published(id).type, type);
  }
  t.integrity();
  t.run("DELETE FROM events WHERE id='new-page' AND action='approve'");
  assert.throws(() => t.integrity(), /history/);
});

import { inspectPDF, mapVerifiedIdentity, connectorReview } from './workflows.mjs';
test('Approved PDF, matching alternative, revision history and private export. Other bytes are rejected.', async (ctx) => {
  const { call, login, t, root } = await http(ctx),
    s = await login('clerk');
  const id = 'study-agenda',
    file = 'agenda.pdf',
    buf = readFileSync(new URL(file, import.meta.url));
  const upload = async (bytes, name = file, mime = 'application/pdf') => {
    const form = new FormData();
    for (const [k, x] of Object.entries({
      ...fields,
      id,
      type: 'document',
      stamp: 0,
      action: 'create',
      csrf: s.csrf,
    }))
      form.set(k, x);
    form.set('upload', new Blob([bytes], { type: mime }), name);
    return (await call('/staff/save', form, s)).status;
  };
  assert.equal(await upload(Buffer.concat([buf, Buffer.from('extra')])), 422);
  assert.equal(await upload(buf, 'different.pdf'), 422);
  assert.equal(await upload(buf, file, 'application/octet-stream'), 422);
  assert.equal(await upload(Buffer.alloc(300000)), 413);
  assert.equal(await upload(buf), 303);
  assert.equal((await call('/files/' + id)).status, 404);
  assert.equal(t.search('seating', 'document').length, 0);
  t.change('clerk', id, edit('submit', 1));
  t.change('review', id, edit('approve', 2, { checked: 'yes' }));
  assert.equal((await call('/files/' + id)).status, 404);
  t.change('publish', id, edit('publish', 3));
  assert.equal((await call('/files/' + id)).headers.get('content-type'), 'application/pdf');
  assert.match((await call('/record/' + id)).text, /step-free entrance and seating/);
  assert.equal(t.search('seating', 'document')[0].category, 'Agenda');
  const second = 'minutes.pdf';
  t.change(
    'clerk',
    id,
    edit('save', 4, { ...fields, upload: inspectPDF(second, readFileSync(new URL(second, import.meta.url))) }),
  );
  assert.equal(t.published(id).file, file);
  assert.equal(t.version(id, 2).category, 'Minutes');
  const path = join(root, 'transfer');
  t.export(path);
  const copy = new Town(join(root, 'test.sqlite'), true);
  copy.import(path);
  assert.deepEqual(Buffer.from(copy.version(id, 1).bytes, 'base64'), buf);
  copy.run("UPDATE revisions SET text='Unexpected alternative text' WHERE id=? AND version=1", id);
  assert.throws(() => copy.integrity(), /mismatch/);
  copy.close();
});
test('Service routing, staff-only status, stale conflict, explicit training disposal and non-reused receipt', async (ctx) => {
  const { t, login, call } = await http(ctx);
  const w = await login('works'),
    p = await login('parks');
  const form = new FormData();
  form.set('topic', 'lighting');
  form.set('place', 'garden');
  const result = await call('/service', form);
  assert.match(result.text, /Public Works/);
  const advance = (s, expected) => call('/staff/ticket', { seq: 1, expected }, s);
  assert.equal((await advance({}, 'received')).status, 401);
  assert.equal((await advance(p, 'received')).status, 404);
  assert.equal((await advance(w, 'received')).status, 303);
  assert.equal((await advance(w, 'received')).status, 409);
  assert.equal((await advance(w, 'assigned')).status, 303);
  assert.equal(t.dump().requests[0].status, 'resolved');
  assert.throws(() => t.expireTraining('unapproved'));
  assert.equal(t.expireTraining('training-30'), 0);
  t.service('trail', 'library');
  assert.equal(t.expireTraining('training-30', Date.now() + 31 * 86400000), 1);
  assert.equal(t.dump().requests.length, 1);
  assert.equal(t.service('lighting', 'bridge').id, 3);
});
test('Individual recovery revokes existing sessions, throttles failures, emits scrubbed audit and refuses disabled access', async (ctx) => {
  const { t, keys, login, advance, call } = await http(ctx);
  const a = await login('works');
  const newer = t.recover('works');
  assert.equal(t.authenticate('works', keys.works), null);
  assert.equal((await call('/staff/snow', null, a)).status, 401);
  for (let i = 0; i < 5; i++)
    assert.equal((await call('/staff/login', { login: 'works', password: keys.works })).status, 401);
  const blocked = await call('/staff/login', { login: 'works', password: newer.works });
  assert.equal(blocked.status, 429);
  assert.ok(blocked.headers.get('retry-after'));
  assert.equal((await call('/staff/login', { login: 'clerk', password: keys.clerk })).status, 303);
  advance();
  assert.equal((await call('/staff/login', { login: 'works', password: newer.works })).status, 303);
  t.toggle('admin', 'works');
  assert.equal(t.authenticate('works', t.recover('works').works), null);
  const log = JSON.stringify(t.dump().events);
  assert.match(log, /rate limited/);
  assert.ok(!log.includes(newer.works));
});
test('Verified identity boundary requires a recent approved assurance and an explicit subject mapping', () => {
  const policy = {
    audience: 'pilot',
    allowedAssurance: ['mfa'],
    bindings: [{ issuer: 'https://id.example.org', sub: 'training-user', enabled: true, localId: 'parks' }],
  };
  const a = {
    sub: 'training-user',
    iss: policy.bindings[0].issuer,
    acr: 'mfa',
    aud: 'pilot',
    exp: 3000,
    auth_time: 990,
    role: 'admin',
  };
  assert.equal(mapVerifiedIdentity(a, policy, 1000), 'parks');
  for (const change of [
    { aud: 'other' },
    { acr: 'password' },
    { exp: 999 },
    { auth_time: 0 },
    { auth_time: 1500 },
    { iss: 'https://other.example.org' },
    { sub: 'unmapped' },
  ])
    assert.equal(mapVerifiedIdentity({ ...a, ...change }, policy, 1000), null);
  policy.bindings[0].enabled = false;
  assert.equal(mapVerifiedIdentity(a, policy, 1000), null);
  for (const scope of ['payments', 'gis', 'permitting', 'services']) {
    const c = connectorReview(scope);
    assert.equal(c.missing.length, 3);
    assert.equal(
      connectorReview(scope, Object.fromEntries(c.missing.map((k) => [k, 'sample']))).enabled,
      false,
    );
  }
});
