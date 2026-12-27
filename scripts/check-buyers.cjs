const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const origin = 'http://127.0.0.1:3001';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const errors = [];
    p.on('request', (r) => {
      if (r.method() === 'POST') errors.push('unexpected post');
    });
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(12000);
    await p.addInitScript({ path: require.resolve('axe-core/axe.min.js') });
    const go = async (path) => {
      await p.goto(origin + path);
      await p.waitForSelector('html[data-theme]');
    };
    const byButton = (name) => p.getByRole('button', { name }).first();
    const follow = async (path) => {
      await p
        .locator('main a[href="' + path + '"]')
        .first()
        .tap();
      await p.waitForURL(origin + path);
    };
    const scan = async (name) => {
      const results = await p.evaluate(async () => {
        const r = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        });
        return r.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]);
      });
      assert.deepEqual(results, [], name + ' ' + JSON.stringify(results));
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), name);
      console.log(name, 'passed');
    };
    const field = (k) => p.locator('#field-' + k);
    const submit = () => byButton(/Review draft locally/).click();
    const fill = async (extra = {}) => {
      await p
        .getByText(/Draft only/)
        .first()
        .waitFor();
      for (const [k, v] of Object.entries({ name: 'Example Person', email: 'example@example.org', ...extra }))
        await field(k).fill(v);
      await submit();
      await p.locator('[data-inquiry-outcome]:focus').waitFor();
    };
    await go('/');
    await byButton('Open navigation menu').press('Enter');
    await p.getByRole('navigation', { name: 'Mobile navigation' }).waitFor();
    await scan('open navigation');
    await p.keyboard.press('Escape');
    await follow('/demo/service');
    await p.getByRole('radio').first().check();
    await go('/commercial');
    await byButton(/Automotive, detailing/).tap();
    await follow('/pricing');
    await byButton('Get more inquiries').tap();
    await p.getByRole('link', { name: 'Request pricing for Growth' }).tap();
    await field('business').waitFor();
    await submit();
    await p.locator('[role=alert]:focus').waitFor();
    await scan('commercial validation');
    await fill({ business: 'Sample repair', objectives: 'Offer a shorter estimate journey' });
    console.log('Commercial demo, industry, package and proposal passed');
    await go('/government');
    await follow('/government/procurement');
    const open = p.locator('main a[href$=".pdf"]').first();
    await open.press('Enter');
    await p.getByRole('dialog').waitFor();
    await p.keyboard.press('Shift+Tab');
    assert.ok(await p.getByRole('dialog').evaluate((d) => d.contains(document.activeElement)));
    await scan('capability dialog');
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => document.activeElement?.getAttribute('href')?.endsWith('.pdf'));
    await follow('/government/procurement#evidence');
    await p.locator('#evidence:focus').waitFor();
    await byButton('Recovery').press('Space');
    await p
      .getByText(/four table checksums/)
      .first()
      .waitFor();
    assert.ok(
      await p
        .locator('video')
        .first()
        .evaluate((v) => v.controls && !!v.querySelector('track[kind=captions]')),
    );
    await scan('recovery evidence');
    await follow('/contact?division=government&intent=procurement');
    await fill({
      organization: 'Example Borough',
      message: 'Please present the resident and staff workflows.',
    });
    await go('/government/procurement');
    await follow('/proposal?division=government&service=municipal-websites');
    await p.locator('.proposal-extras summary').press('Enter');
    await field('deadlineTime').fill('13:00');
    await p.locator('.proposal-extras summary').click();
    await submit();
    await p.locator('#err-deadlineTimezone').waitFor();
    await scan('conditional deadline errors');
    await fill({
      organization: 'Example Borough',
      scope: 'Prepare a fictional municipal website',
      deadline: '2027-01-06',
      deadlineTimezone: 'Central Time',
      rfpReference: 'SAMPLE-00031',
    });
    assert.match(await p.locator('[data-inquiry-outcome]').innerText(), /2027-01-06 13:00 Central Time/);
    await p.locator('input[value=enterprise]').check();
    await field('business').waitFor();
    assert.equal(await field('service').inputValue(), 'multi-location');
    assert.doesNotMatch(await p.locator('form').innerText(), /SAMPLE-00031/);
    console.log('Government presentation, solicitation and division switch passed');
    await go('/enterprise');
    await byButton(/South · 03/).tap();
    await p.getByText('Opening checklist in progress').waitFor();
    await follow('/proposal?division=enterprise');
    await fill({ business: 'Fictional group', objectives: 'Coordinate store opening procedures' });
    await go('/about');
    assert.match(await p.locator('main').innerText(), /Michael Bardsley/);
    await follow('/contact');
    await p.locator('main a[href^="tel:"]').first().waitFor();
    await fill({ message: 'General project inquiry for review.' });
    await go('/commercial');
    await follow('/audit');
    await p
      .getByText(/manual review request/i)
      .first()
      .waitFor();
    await fill({ publicUrl: 'https://example.org' });
    console.log('Enterprise, general contact and audit drafts passed');
    await p.evaluate(() => localStorage.setItem('fyter-theme-mode', 'civic-paper'));
    await p.setViewportSize({ width: 320, height: 660 });
    await go('/government/procurement');
    await p.waitForSelector('html[data-theme=civic-paper]');
    await byButton('Documents').press('Enter');
    await scan('paper evidence at 320px');
    await go('/proposal');
    await submit();
    await p.locator('[role=alert]:focus').waitFor();
    await scan('paper validation at 320px');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
