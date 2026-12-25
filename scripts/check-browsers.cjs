const { strict: assert } = require('node:assert');
const { chromium, firefox, webkit } = require('playwright');

async function run(name, engine) {
  const browser = await engine.launch(
    name === 'chromium' ? { executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' } : {},
  );
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.setDefaultTimeout(15000);
    const goto = async (path) => {
      const result = await page.goto('http://127.0.0.1:3001' + path);
      assert.equal(result.status(), 200);
      await page.waitForSelector('html[data-theme]');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path);
    };
    for (const slug of ['municipal-services', 'service-estimate', 'one-house', 'fyter-digital']) {
      await goto('/work/' + slug);
      const alt = await page.locator('.screen-shot img').getAttribute('alt');
      await page.locator('.screen-rail button').last().click();
      await page.waitForFunction((alt) => document.querySelector('.screen-shot img')?.alt !== alt, alt);
      await page.locator('.screen-shot img').evaluate((i) => i.decode());
    }
    await goto('/');
    const menu = page.getByRole('button', { name: 'Open navigation menu' });
    await menu.click();
    await page.getByRole('navigation', { name: 'Mobile navigation' }).waitFor();
    await page.keyboard.press('Escape');
    assert.ok(await menu.evaluate((el) => el === document.activeElement));
    await page.getByRole('button', { name: 'Community', exact: true }).first().click();
    await page.getByText('Fictional Town of Alder Crossing directory search').waitFor();
    await goto('/commercial');
    await page.getByRole('button', { name: /Automotive, detailing/ }).click();
    await page
      .locator('#industry-example')
      .getByText(/A driver picks/)
      .waitFor();
    await goto('/government/procurement');
    await page.locator('main a[href$=".pdf"]').first().click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await goto('/enterprise');
    await page.getByRole('button', { name: /South · 03/ }).click();
    await page.getByText('Opening checklist in progress').waitFor();
    for (const path of ['/contact', '/audit', '/proposal']) {
      await goto(path);
      await page
        .getByRole('button', { name: /Review draft locally/ })
        .first()
        .click();
      await page.locator('#error-summary-heading').waitFor();
    }
    assert.deepEqual(errors, []);
    console.log(
      name,
      browser.version(),
      'mobile navigation, pages, procurement modal, dashboard and three validation paths passed',
    );
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const name of process.argv.slice(2)) await run(name, { chromium, firefox, webkit }[name]);
})();
