const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = 'http://127.0.0.1:3001/demo/municipal';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const posted = [],
      errors = [],
      scans = {};
    page.on('request', (r) => {
      if (r.method() !== 'GET' || r.url().includes('/api/inquiries') || r.url().includes('Orchard'))
        posted.push(r.method());
    });
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(10000);
    await page.addInitScript({ path: require.resolve('axe-core/axe.min.js') });
    const button = (name) => page.getByRole('button', { name, exact: typeof name === 'string' });
    const capture = async (name) => {
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(120);
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          name + ' ' + width,
        );
        if (name === 'review')
          await page
            .locator('fieldset')
            .first()
            .evaluate((el) => el.scrollIntoView({ block: 'center' }));
        if (process.argv[2] && width !== 320)
          await page.screenshot({
            path: 'docs/evidence/' + process.argv[2] + '-' + name + '-' + width + '.jpg',
            quality: 85,
          });
      }
      scans[name] = await page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
          })
        ).violations.map((v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target)]),
      );
    };
    await page.goto(base);
    await button('Staff publishing').waitFor();
    await capture('residents');
    await button('Departments & staff').click();
    await page.getByText(/Avery Lin/).waitFor();
    await button('Calendar').click();
    await button(/Community garden workshop/).waitFor();
    await button('Staff publishing').focus();
    await page.keyboard.press('Enter');
    const heading = page.getByLabel('Heading', { exact: true });
    await heading.waitFor();
    await capture('publishing');
    await button(/Planning.*Calendar event/).click();
    assert.ok(await heading.isDisabled());
    await button(/Public Works.*Public notice/).click();
    await heading.fill('Click here');
    await button('Save draft').click();
    assert.ok(await button('Send for review').isDisabled());
    await heading.fill('Orchard trail repairs');
    await button('Save draft').click();
    await button('Send for review').click();
    await button('View resident record').click();
    await page.getByRole('heading', { name: 'Cedar Street resurfacing' }).waitFor();
    await button('Staff publishing').click();
    await button(/In review.*Public notice/).click();
    await page.getByLabel('Act as').selectOption({ label: 'Clerk reviewer' });
    assert.ok(await button('Approve and publish').isDisabled());
    await page.getByRole('checkbox').check();
    await capture('review');
    await button('Approve and publish').click();
    await button('View resident record').click();
    await page.getByRole('heading', { name: 'Orchard trail repairs' }).waitFor();
    await button('All records').click();
    await page.getByRole('searchbox').fill('Orchard');
    await button('Search').click();
    await button(/Orchard trail repairs/).waitFor();
    assert.ok(!page.url().includes('Orchard'));
    await page.reload();
    await button('Staff publishing').waitFor();
    assert.equal(await page.getByText('Orchard trail repairs').count(), 0);
    console.log({ scans: JSON.stringify(scans), posted, errors });
    assert.deepEqual(posted, []);
    assert.deepEqual(errors, []);
    for (const result of Object.values(scans)) assert.deepEqual(result, []);
    if (process.argv[2])
      fs.writeFileSync(
        'docs/evidence/' + process.argv[2] + '-municipal.json',
        JSON.stringify(
          { scans, posted, errors, widths: [320, 390, 1440], published: true, reset: true },
          null,
          2,
        ) + '\n',
      );
    console.log('Municipal author, safeguard, clerk, publication, resident search and reset passed');
  } finally {
    await browser.close();
  }
})();
