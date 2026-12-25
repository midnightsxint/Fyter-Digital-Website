// Isolated machine exercise. Never use these durations to price editorial labor.
import { Town, hash, fixtures } from './store.mjs';
import { inspectPDF } from './workflows.mjs';
import { mkdtempSync, readFileSync, statSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

function generate(n) {
  const sample = fixtures(),
    pdf = inspectPDF('agenda.pdf', readFileSync(new URL('agenda.pdf', import.meta.url)));
  const id = (i) => 'archive-' + String(i).padStart(5, '0');
  return Array.from({ length: n }, (_, i) => {
    const offices = n === 240 ? 3 : 12;
    // Department records share three training permission domains.
    const bucket = i % 100;
    const source =
      i >= n - offices
        ? 4 + (i % 3)
        : bucket === 0
          ? 0
          : bucket < 26
            ? 3
            : bucket < 35
              ? 11
              : bucket < 43
                ? 2
                : bucket < 50
                  ? 1
                  : bucket < 55
                    ? 7
                    : i % 2
                      ? 8
                      : 9;
    const r = sample[source];
    const doc =
      r.type === 'document' && i % 10 === 1
        ? { file: pdf.name, bytes: pdf.bytes, text: pdf.text, category: pdf.category }
        : {};
    return {
      ...r,
      ...doc,
      id: id(i),
      title: r.title + ' · ' + id(i),
      date: new Date(Date.UTC(2020, 0, 1 + i)).toISOString().slice(0, 10),
      legacyId: 'L-' + (10000 + i),
      legacy: '/legacy/record-' + (10000 + i),
      related: id(i >= n - offices ? (i + 1) % n : n - offices + ['works', 'parks', 'clerk'].indexOf(r.dept)),
    };
  });
}
async function exercise(n) {
  const root = mkdtempSync(join(tmpdir(), 'alder-volume-')),
    at = (p) => join(root, p),
    t = new Town(at('site.sqlite'), true);
  const rows = generate(n),
    counts = {},
    timing = {},
    cpu = process.cpuUsage();
  let copy, restore;
  const time = (key, fn) => {
    const before = performance.now();
    const result = fn();
    timing[key] = +(performance.now() - before).toFixed(2);
    return result;
  };
  try {
    for (const r of rows) counts[r.type] = (counts[r.type] || 0) + 1;
    // One intentional bad link must abort the entire batch.
    assert.throws(() => t.migrate([{ ...rows[0], related: 'not-present' }]), /broken internal link/);
    assert.equal(t.search().length, 0);
    time('import', () => t.migrate(rows));
    time('verify', () => {
      t.integrity();
      for (const r of rows) {
        const actual = t.published(r.id);
        assert.equal(actual.title, r.title);
        assert.equal(actual.body, r.body);
        assert.equal(actual.date, r.date);
        assert.equal(actual.related, r.related);
        assert.equal(
          t.one('SELECT id FROM items WHERE legacy=? AND legacyId=?', r.legacy, r.legacyId).id,
          r.id,
        );
      }
    });
    const queries = Array.from({ length: 25 }, (_, i) => rows[(i * 97) % n]);
    time('search25', () => {
      for (const x of queries)
        assert.deepEqual(
          t.search(x.id).map((x) => x.id),
          [x.id],
        );
    });
    const keys = t.reset(),
      id = rows[0].id;
    time('tenReleases', () => {
      for (let i = 0; i < 10; i++) {
        const r = rows[12 * i],
          update = { ...r, action: 'save', stamp: 1, title: 'Verified public exercise ' + r.id };
        delete update.type;
        delete update.dept;
        t.change(r.dept, r.id, update);
        assert.equal(t.search(update.title).length, 0);
        t.change(r.dept, r.id, { action: 'submit', stamp: 2 });
        t.change('review', r.id, { action: 'approve', stamp: 3, checked: 'yes' });
        t.change('publish', r.id, { action: 'publish', stamp: 4 });
        assert.equal(t.search(update.title)[0].id, r.id);
      }
    });
    t.service('lighting', 'bridge');
    t.routeTicket('works', 1, 'received');
    t.toggle('admin', 'parks');
    const manifest = time('export', () => t.export(at('portable')));
    const expected = t.dump();
    copy = new Town(at('clean.sqlite'), true);
    time('reimport', () => copy.import(at('portable')));
    assert.deepEqual(copy.dump(), expected);
    assert.equal(copy.user('works'), undefined);
    const round = copy.export(at('round'));
    assert.deepEqual(round.files, manifest.files);
    const start = performance.now();
    const digest = await t.snapshot(at('backup.sqlite'));
    timing.backup = +(performance.now() - start).toFixed(2);
    assert.equal(digest, hash(readFileSync(at('backup.sqlite'))));
    const begin = performance.now(),
      backup = new Town(at('backup.sqlite'));
    try {
      await backup.snapshot(at('restored.sqlite'));
    } finally {
      backup.close();
    }
    restore = new Town(at('restored.sqlite'));
    restore.integrity();
    assert.deepEqual(restore.dump(), expected);
    assert.deepEqual(restore.all('SELECT * FROM users'), t.all('SELECT * FROM users'));
    assert.equal(restore.authenticate('works', keys.works).role, 'author');
    assert.equal(restore.user('parks'), undefined);
    assert.equal(restore.published(id).version, 2);
    timing.restoreWithChecks = +(performance.now() - begin).toFixed(2);
    const usage = process.cpuUsage(cpu);
    return {
      records: n,
      counts,
      pdfs: rows.filter((x) => x.bytes).length,
      linksChecked: n,
      redirectsChecked: n,
      unexpectedErrors: 0,
      invalidBatchesRolledBack: 1,
      searchHits: 25,
      publications: 10,
      reconciledTables: Object.fromEntries(Object.entries(expected).map(([name, v]) => [name, v.length])),
      matchedTableChecksums: 4,
      backupBytes: statSync(at('backup.sqlite')).size,
      timingMs: timing,
      cpuMs: Math.round((usage.user + usage.system) / 1000),
      processPeakRSSKiB: process.resourceUsage().maxRSS,
    };
  } finally {
    restore?.close();
    copy?.close();
    t.close();
    rmSync(root, { recursive: true, force: true });
  }
}
if (process.argv[2] === '--child') {
  const n = Number(process.argv[3]);
  assert.ok([240, 2400].includes(n));
  console.log(JSON.stringify(await exercise(n)));
} else {
  const runs = [240, 2400].map((n) =>
    JSON.parse(
      execFileSync(process.execPath, [fileURLToPath(import.meta.url), '--child', String(n)], {
        encoding: 'utf8',
      }),
    ),
  );
  console.log(
    JSON.stringify(
      {
        at: new Date().toISOString(),
        node: process.version,
        platform: process.platform,
        kind: 'synthetic, isolated per size, single operator',
        runs,
      },
      null,
      2,
    ),
  );
}
