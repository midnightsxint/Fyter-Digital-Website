// Local fictional evaluator exercise. Optional recording and screenshots never contain passwords.
import { chromium } from 'playwright';
import axe from 'axe-core';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Town, fixtures } from '../pilot/store.mjs';
import { createApp } from '../pilot/server.mjs';
const dir = mkdtempSync(join(tmpdir(), 'evaluation-'));
const town = new Town(join(dir, 'site.sqlite'), true);
town.migrate(fixtures());
const keys = town.reset(),
  server = createApp(town);
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const root = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
const size = { width: 1280, height: 800 },
  video = process.env.EVALUATOR_VIDEO;
const context = await browser.newContext({
  viewport: size,
  reducedMotion: 'reduce',
  ...(video ? { recordVideo: { dir: video, size } } : {}),
});
const page = await context.newPage(),
  start = Date.now(),
  marks = [];
let scans = 0;
page.setDefaultTimeout(10000);
const field = (n) => page.locator('[name="' + n + '"]');
const hit = async (label, role = 'button') => {
  const control = page.getByRole(role, { name: label, exact: true }).first();
  await Promise.all([page.waitForEvent('load'), control.click()]);
};
const go = (path) => page.goto(root + path);
const sign = async (id) => {
  await go('/staff/login');
  await field('login').fill(id);
  await field('password').fill(keys[id]);
  await hit('Sign in');
  await page.waitForURL(root + '/staff');
};
async function show(text, name, focus) {
  if (focus)
    await page
      .locator(focus)
      .first()
      .evaluate((el) => el.scrollIntoView({ block: 'center' }));
  if (video) {
    marks.push([Date.now() - start, text]);
    await page.waitForTimeout(2550);
    return;
  }
  if (!name) return;
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
    if (focus)
      await page
        .locator(focus)
        .first()
        .evaluate((el) => el.scrollIntoView({ block: 'center' }));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.evaluate(axe.source);
    const errors = await page.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        })
      ).violations.map((v) => v.id),
    );
    assert.deepEqual(errors, []);
    scans++;
    if (process.env.EVALUATOR_CAPTURE)
      await page.screenshot({ path: `docs/evidence/phase5-${name}-${width}.jpg`, quality: 89 });
  }
  await page.setViewportSize(size);
}
try {
  await go('/');
  await show('Alder Crossing   /   A fictional town with synthetic records', 'resident');
  await go('/service');
  await field('topic').selectOption('lighting');
  await field('place').selectOption('bridge');
  await show('Residents choose a service and a landmark. No contact data is collected.', 'service');
  await hit('Route sample request');
  await page.getByText('Routed locally to Public Works.').waitFor();
  await show('The local receipt identifies the responsible department.', 'receipt');
  await sign('works');
  await show('Public Works staff see only their department’s queue.', 'staff');
  await show('The operator assigns the request.', 'inbox', '#inbox');
  await hit('Mark #1 assigned');
  await show('A status change is recorded against the staff account.', 'assigned', '#inbox');
  await hit('Mark #1 resolved');
  await show('The resolved request stays available for a retention review.', 'resolved', '#inbox');
  await hit('Sign out');
  await sign('clerk');
  assert.equal(await page.getByText(/lighting · bridge/).count(), 0);
  await show('The town clerk has a separate inbox and publishing permissions.');
  await hit('Create a record', 'link');
  await field('id').fill('library-review');
  await field('type').selectOption('document');
  await field('title').fill('Library access meeting agenda');
  await field('body').fill('Review the accessible entrance and planned improvements to the library crossing.');
  await field('date').fill('2027-05-06');
  await field('related').selectOption('clerk-office');
  await field('upload').setInputFiles('pilot/agenda.pdf');
  await show('The clerk attaches one of two approved PDF training files.', 'upload', '[name=upload]');
  await hit('Save draft');
  await page.waitForURL(root + '/staff/library-review');
  await show('Check the private draft and its readable HTML alternative.', 'draft', '.inset');
  await hit('Submit saved draft for review');
  await hit('Sign out');
  assert.equal((await go('/files/library-review')).status(), 404);
  await show('The direct download remains unavailable during review.');
  await sign('review');
  await hit('Library access meeting agenda', 'link');
  await page.getByRole('checkbox').check();
  await show('A separate reviewer checks accuracy, meaning and reading order.', 'review', '[name=checked]');
  await hit('Approve revision');
  await hit('Sign out');
  await sign('publish');
  await hit('Library access meeting agenda', 'link');
  await show('Only the publisher can release this approved revision.', 'release', 'button[value=publish]');
  await hit('Publish to town hall');
  await hit('Sign out');
  await field('q').fill('seating');
  await hit('Search');
  await show('Search now finds the published text inside the agenda alternative.', 'results');
  await hit('Library access meeting agenda', 'link');
  await show('Residents can read the HTML or download the matching PDF.', 'document', '.inset');
  const dl = page.waitForEvent('download');
  await page.locator('a[href^="/files/"]').click();
  assert.deepEqual(readFileSync(await (await dl).path()), readFileSync('pilot/agenda.pdf'));
  const manifest = town.export(join(dir, 'transfer')),
    copy = new Town(join(dir, 'copy.sqlite'), true);
  copy.import(join(dir, 'transfer'));
  assert.deepEqual(copy.dump(), town.dump());
  copy.close();
  const snapshot = join(dir, 'snapshot.sqlite');
  await town.snapshot(snapshot);
  const snap = new Town(snapshot);
  await snap.snapshot(join(dir, 'restored.sqlite'));
  snap.close();
  const restored = new Town(join(dir, 'restored.sqlite'));
  assert.deepEqual(restored.dump(), town.dump());
  assert.deepEqual(restored.all('SELECT * FROM users'), town.all('SELECT * FROM users'));
  restored.close();
  const counts = Object.entries(manifest.files)
    .map(([k, v]) => k + ' · ' + v.records + ' records')
    .join('<br>');
  if (video) {
    await page.setContent(
      `<!doctype html><html lang="en"><title>Operator exercise</title><body style="background:#073f40;color:white;font:26px/1.6 system-ui;padding:65px"><strong style="color:#ffda88">ALDER CROSSING &nbsp; / &nbsp; LOCAL OPERATOR CHECK</strong><h1>Transfer and restore verified</h1><p>${counts}</p><p>The clean import and the restored copy matched the source.<br>All six synthetic staff accounts matched after restoration.</p></body></html>`,
    );
    await show('The operator compares exported records and a separate restored copy.');
    await show('Synthetic exercise only. Production recovery needs a witnessed test.');
    writeFileSync(join(video, 'marks.json'), JSON.stringify([...marks, [Date.now() - start, '']]));
  }
  console.log(
    'Evaluator routing, PDF release, byte equality, import, restore and role checks passed. Chromium axe scans',
    scans,
  );
} finally {
  await context.close();
  await browser.close();
  server.close();
  town.close();
  rmSync(dir, { recursive: true, force: true });
}
