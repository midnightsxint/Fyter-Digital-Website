const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');

(async () => {
  const base = 'http://127.0.0.1:3001';
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 660 }, reducedMotion: 'reduce' });
    const events = [],
      errors = [];
    page.on('request', (r) => {
      if (r.url().startsWith('https:')) events.push(new URL(r.url()).hostname);
    });
    page.on('pageerror', (r) => errors.push(r.message));
    page.setDefaultTimeout(15000);
    const button = (name) => page.getByRole('button', { name }).first();
    const dialog = page.getByRole('dialog');
    const goto = async (path) => {
      await page.goto(base + path);
      await page.waitForSelector('html[data-theme]');
    };
    await goto('/');
    const menu = button('Open navigation menu');
    await menu.click();
    await page.getByRole('navigation', { name: 'Mobile navigation' }).waitFor();
    await page.keyboard.press('Escape');
    assert.ok(await menu.evaluate((el) => el === document.activeElement));
    assert.equal(
      await page.locator('header a[href^="tel:"]:visible').first().getAttribute('href'),
      'tel:+18642548706',
    );
    await menu.click();
    await page
      .getByRole('navigation', { name: 'Mobile navigation' })
      .getByText('Paper', { exact: true })
      .first()
      .click();
    await page.waitForSelector('html[data-theme=civic-paper]');
    await goto('/commercial');
    await page.waitForSelector('html[data-theme=civic-paper]');
    await button(/Local SEO Checklist/).click();
    await dialog.getByRole('checkbox').first().check();
    const file = page.waitForEvent('download');
    await button(/Download \(.txt\)/).click();
    assert.match(readFileSync(await (await file).path(), 'utf8'), /254-8706/);
    await page.keyboard.press('Escape');
    await button('Cookie Preferences').click();
    await button('Essential only').click();
    await dialog.waitFor({ state: 'hidden' });
    assert.ok(
      await page.evaluate(
        () =>
          !localStorage.getItem('fyter-theme-mode') &&
          !localStorage.getItem('fyter_seo_checklist_v1') &&
          JSON.parse(localStorage.getItem('fyter_cookie_prefs')).analytics === false,
      ),
    );
    console.log('Mobile menu, call, theme persistence, checklist download and withdrawal passed');
    await goto('/government');
    const photos = page.locator('#local-pilot img');
    assert.equal(await photos.count(), 2);
    for (const photo of await photos.all()) {
      await photo.scrollIntoViewIfNeeded();
      await photo.evaluate((img) => img.decode());
      assert.equal(await photo.evaluate((img) => img.naturalWidth), 1440);
    }
    await page.getByRole('link', { name: 'Review the migration and recovery evidence' }).click();
    await page.getByText('An exercise your evaluation team can repeat').waitFor();
    await page.locator('img[src="/alder-request.jpg"]').evaluate((img) => {
      img.loading = 'eager';
      return img.decode();
    });
    assert.match(await page.locator('#evidence').innerText(), /2,400/);
    await goto('/government/procurement');
    await page.waitForSelector('html[data-theme=obsidian]');
    await page.locator('main a[href$=".pdf"]').first().click();
    await dialog.getByText('Municipal Capability Statement', { exact: true }).waitFor();
    const pdf = page.waitForEvent('download');
    await dialog.getByRole('button', { name: 'Download PDF' }).click();
    assert.deepEqual(
      readFileSync(await (await pdf).path()),
      readFileSync('public/fyter-digital-capability-statement.pdf'),
    );
    const print = await page.pdf({ format: 'Letter', printBackground: true, tagged: true });
    const text = execFileSync('pdftotext', ['-', '-'], { input: print }).toString();
    assert.match(text, /Local publishing pilot/);
    assert.match(text, /hello@fyterdigital.com/);
    assert.equal(text.split('\f').filter((p) => p.trim()).length, 1);
    await page.keyboard.press('Escape');
    console.log('PDF matches file. Modal printed on one page');
    await goto('/enterprise');
    await button(/Central · 02/).click();
    await page.getByText('One display has an old menu').waitFor();
    await page.getByText('Explore the 24 proposed ONE HOUSE modules').click();
    assert.equal(await page.locator('details li').count(), 24);
    await button(/Mark reviewed/).click();
    await page.getByText(/1 of 3 reviewed/).waitFor();
    await button(/Central · 02/).focus();
    await page.keyboard.press('ArrowDown');
    await page.getByText('Opening checklist in progress').waitFor();
    assert.equal(
      await page.locator('.studio-dock').evaluate((el) => getComputedStyle(el).position),
      'relative',
    );
    await button('Open Studio Controls').click();
    await page.keyboard.press('Escape');
    assert.ok(await button('Open Studio Controls').evaluate((el) => el === document.activeElement));
    await goto('/demo/municipal?q=sidewalk');
    await page
      .getByText(/Public Notice: October 8 Council Meeting/)
      .first()
      .waitFor();
    await goto('/audit');
    await button('Review draft locally').waitFor();
    await page.locator('#field-name').fill('Test Person');
    await page.locator('#field-email').fill('sample@example.org');
    await page.locator('#field-publicUrl').fill('https://example.org');
    await button('Review draft locally').click();
    await page
      .getByText(/nothing was sent/)
      .first()
      .waitFor();
    assert.deepEqual(events, []);
    assert.deepEqual(errors, []);
    console.log('ONE HOUSE, municipal record deep link, draft, no third party requests passed');
  } finally {
    await browser.close();
  }
})();
