// Execute this supplemental exercise with Node 24 in the checkout after installing dependencies.
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const at = (p) => join(process.cwd(), p);
const require = createRequire(at('package.json'));
const { chromium } = require('playwright'),
  axe = require('axe-core');
const { Town, fixtures } = await import(pathToFileURL(at('pilot/store.mjs')));
const { createApp } = await import(pathToFileURL(at('pilot/server.mjs')));
const dir = mkdtempSync(join(tmpdir(), 'alder-drill-')),
  town = new Town(join(dir, 'town.sqlite'), true);
town.migrate(fixtures());
const keys = town.reset(),
  app = createApp(town);
await new Promise((ok) => app.listen(0, '127.0.0.1', ok));
const root = 'http://127.0.0.1:' + app.address().port;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
page.setDefaultTimeout(4500);
const button = (n) =>
  Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: n, exact: true }).click()]);
const field = (n) => page.locator('[name=' + n + ']');
const check = async (name) => {
  await page.evaluate(axe.source);
  const errors = await page.evaluate(async () =>
    (
      await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      })
    ).violations.map((x) => x.id),
  );
  assert.deepEqual(errors, []);
  assert.ok(await page.evaluate(() => innerWidth >= document.documentElement.scrollWidth));
  console.log(name, 'narrow reflow and automated check passed');
};
const login = async (user) => {
  await page.goto(root + '/staff/login');
  await field('login').fill(user);
  await field('password').fill(keys[user]);
  await button('Sign in');
  await page.waitForURL(root + '/staff');
};
try {
  await page.goto(root + '/service');
  for (let i = 0; i < 14; i++) {
    if (await page.evaluate(() => document.activeElement.name === 'topic')) break;
    await page.keyboard.press('Tab');
  }
  assert.equal(await page.evaluate(() => document.activeElement.name), 'topic');
  for (const key of ['ArrowDown', 'Tab', 'ArrowDown', 'Tab', 'Enter']) await page.keyboard.press(key);
  await page.getByText('Routed locally to Public Works.').waitFor();
  console.log('Keyboard-only service routing confirmed');
  await login('admin');
  await check('Account administration');
  await button('Disable parks');
  await page.getByRole('button', { name: 'Enable parks' }).waitFor();
  await button('Sign out');
  await page.goto(root + '/staff/login');
  await field('login').fill('parks');
  await field('password').fill(keys.parks);
  await button('Sign in');
  await check('Revoked account error');
  await login('clerk');
  await page.goto(root + '/staff/new');
  await check('New record');
  await field('id').fill('library-agenda');
  await field('type').selectOption('document');
  await field('title').fill('Library meeting agenda');
  await field('body').fill('Review access to the library and the proposed trail route.');
  await field('date').fill('2027-01-21');
  await field('upload').setInputFiles(at('pilot/sample.txt'));
  await button('Save draft');
  await page.waitForURL(root + '/staff/library-agenda');
  await check('Private file draft');
  await button('Submit saved draft for review');
  await button('Sign out');
  assert.equal((await page.goto(root + '/files/library-agenda')).status(), 404);
  await login('review');
  await page.goto(root + '/staff/library-agenda');
  await check('Reviewer and HTML preview');
  await page.getByRole('checkbox').check();
  await button('Approve revision');
  await button('Sign out');
  await login('publish');
  await page.goto(root + '/staff/library-agenda');
  await button('Publish to town hall');
  await button('Sign out');
  await page.goto(root + '/record/library-agenda');
  await check('Published document');
  const dl = page.waitForEvent('download');
  await page.getByRole('link', { name: /Download sample.txt/ }).click();
  assert.deepEqual(readFileSync(await (await dl).path()), readFileSync(at('pilot/sample.txt')));
  console.log(
    'Actual browser upload, private refusal and authorized publication followed by byte-identical download passed',
  );
} finally {
  await browser.close();
  app.close();
  town.close();
  rmSync(dir, { recursive: true, force: true });
}
