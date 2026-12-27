import { chromium, firefox, webkit } from 'playwright';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import axe from 'axe-core';
import { Town, fixtures } from '../pilot/store.mjs';
import { createApp } from '../pilot/server.mjs';
const engines = { chromium, firefox, webkit };
async function run(name) {
  const dir = mkdtempSync(join(tmpdir(), 'town-browser-'));
  const town = new Town(join(dir, 'town.sqlite'), true),
    keys = town.reset();
  town.migrate(fixtures());
  const app = createApp(town);
  await new Promise((ok) => app.listen(0, '127.0.0.1', ok));
  const origin = 'http://127.0.0.1:' + app.address().port;
  const browser = await engines[name].launch(
    name === 'chromium' ? { executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' } : {},
  );
  try {
    const video = process.env.PILOT_VIDEO;
    const size = { width: 1280, height: 800 };
    const context = await browser.newContext({
      viewport: size,
      reducedMotion: 'reduce',
      ...(video ? { recordVideo: { dir: video, size } } : {}),
    });
    const page = await context.newPage(),
      start = Date.now(),
      marks = [];
    page.setDefaultTimeout(8000);
    const get = (role, name) => page.getByRole(role, { name, exact: true }).first();
    const click = async (role, name) => {
      // A POST may redirect to the same URL. Arm the next load before dispatch,
      // otherwise WebKit can report the previous page as already loaded.
      await Promise.all([page.waitForEvent('load'), get(role, name).click()]);
    };
    const button = (name) => click('button', name);
    const link = (name) => click('link', name);
    const mark = async (text) => {
      if (video) {
        marks.push([Date.now() - start, text]);
        await page.waitForTimeout(2200);
      }
    };
    let scans = 0;
    async function scan() {
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'horizontal overflow at ' + page.url(),
      );
      if (name !== 'chromium' || video) return;
      await page.evaluate(axe.source);
      const results = await page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
          })
        ).violations.map((x) => [x.id, x.nodes.map((n) => n.target)]),
      );
      assert.deepEqual(results, []);
      scans++;
    }
    async function capture(label) {
      if (video) return;
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: width > 600 ? 900 : 844 });
        await scan();
        if (process.env.PILOT_CAPTURE && width !== 320) {
          await page.screenshot({ path: 'docs/evidence/phase4-' + label + '-' + width + '.jpg', quality: 88 });
        }
      }
      await page.setViewportSize(size);
    }
    async function sign(user) {
      await link('Staff login');
      await page.getByLabel('Username').fill(user);
      await page.getByLabel('Password').fill(keys[user]);
      await button('Sign in');
      await get('heading', 'Publishing desk').waitFor();
    }
    const title = 'Cedar Street reopens Friday';
    await page.goto(origin);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Skip to content');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
    await page.goto(origin);
    await capture('resident');
    await mark('Residents see published records in this fictional town.');
    await link('Request a service');
    await scan();
    // Native required-field validation prevents navigation on this attempt.
    await get('button', 'Route sample request').click();
    assert.ok(await page.locator('select:invalid').count());
    await page.locator('select[name=topic]').selectOption('street');
    await page.getByLabel('Location').selectOption('bridge');
    await button('Route sample request');
    await page.getByText('Routed locally to Public Works.').waitFor();
    await mark('A practice request goes to the Public Works inbox.');
    await link('Staff login');
    await scan();
    await mark('Sign in with a local training account.');
    await sign('works');
    await mark('Author   /   Open a Public Works notice.');
    await link('Cedar Street paving');
    await scan();
    await page.getByLabel('Title (').fill(title);
    await page
      .getByLabel('Plain text (')
      .fill('The north lane reopens Friday at 9 am. Use the park path while crews remove signs.');
    await get('button', 'Save draft').scrollIntoViewIfNeeded();
    await mark('Edit the title and plain language summary. Save a draft.');
    await button('Save draft');
    await scan();
    await mark('Revision 2 is private. Residents still see revision 1.');
    await get('button', 'Submit saved draft for review').scrollIntoViewIfNeeded();
    await mark('Submit the saved version for independent review.');
    await button('Submit saved draft for review');
    await page.locator('article .state.review').waitFor();
    await capture('staff-record');
    await link('Workspace');
    await capture('staff');
    await mark('The record is in review. The author cannot release it.');
    await button('Sign out');
    assert.equal(await get('link', title).count(), 0);
    await sign('review');
    await link(title);
    await scan();
    await page.getByRole('checkbox').check();
    await mark('Reviewer   /   Check accuracy, reading order and links.');
    await button('Approve revision');
    await mark('Approve this revision or return it for corrections.');
    await button('Sign out');
    await sign('publish');
    await link(title);
    await scan();
    await mark('Publisher   /   Inspect the approved revision and release it.');
    await button('Publish to town hall');
    await button('Sign out');
    await page.getByRole('searchbox').fill('Friday');
    await button('Search');
    await link(title);
    await scan();
    await mark('Residents can now find revision 2 through search.');
    assert.match(await page.locator('main').innerText(), /Revision 2/);
    await page.goto(origin + '/record/agenda');
    await scan();
    await mark('The sample agenda includes a readable HTML alternative.');
    await sign('works');
    await link(title);
    await page.locator('summary').last().click();
    await get('button', 'Restore v1 as a new draft').scrollIntoViewIfNeeded();
    await mark('To correct an error, restore an earlier version as a draft.');
    await button('Restore v1 as a new draft');
    assert.equal(town.published('street-work').version, 2);
    await mark('The live version stays in place until another review and release.');
    await button('Sign out');
    if (video) writeFileSync(join(video, 'marks.json'), JSON.stringify([...marks, [Date.now() - start, '']]));
    await context.close();
    console.log(name, 'pilot workflow passed, axe scans', scans);
  } finally {
    await browser.close();
    app.close();
    town.close();
    rmSync(dir, { recursive: true, force: true });
  }
}
for (const name of process.argv.length > 2 ? process.argv.slice(2) : ['chromium']) await run(name);
