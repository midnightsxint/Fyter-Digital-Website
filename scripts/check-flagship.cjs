const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:3001';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(12000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const goto = async (path) => {
      await p.goto(base + path);
      await p.waitForSelector('html[data-theme]');
    };
    await goto('/');
    await p.keyboard.press('Tab');
    await p.locator('.skip-link:focus').waitFor();
    await p.keyboard.press('Enter');
    await p.locator('main:focus').waitFor();
    const next = p.getByRole('button', { name: 'Next division' });
    await next.focus();
    await p.keyboard.press('Enter');
    await p.locator('.scene-controls a[href="/government"]').waitFor();
    await p.getByRole('group', { name: 'Choose a demonstration' }).getByText('Enterprise').press('Space');
    await p.locator('#try-the-work a[href="/enterprise#owner-preview"]').waitFor();
    assert.match(await p.locator('main').ariaSnapshot(), /heading.*Engineered for/);
    console.log('Keyboard skip, division switch, demonstration switch and heading semantics passed');
    const loaded = () => p.evaluate(() => performance.getEntriesByType('resource').map(r => r.name));
    assert.ok(!(await loaded()).some(url => /CommandPalette-|CapabilityStatementModal-|SeoChecklistModal-/.test(url)));
    await next.focus();
    await p.keyboard.press('Control+k');
    const palette = p.getByRole('dialog', { name: 'Magnetic command palette' });
    await palette.locator('input:focus').waitFor();
    await p.keyboard.press('Shift+Tab');
    assert.ok(await palette.evaluate(el => el.contains(document.activeElement)));
    await p.keyboard.press('Escape');
    await palette.waitFor({state:'hidden'});
    assert.ok(await next.evaluate(el=>el===document.activeElement));
    console.log('Deferred buyer dialogs, command shortcut, Tab wrap and focus restoration passed');
    const footer = p.locator('footer');
    await footer.getByRole('button', { name: 'Paper', exact: true }).click();
    await p.waitForSelector('html[data-theme=civic-paper]');
    await footer.getByRole('button', { name: 'Obsidian', exact: true }).click();
    await p.waitForSelector('html[data-theme=obsidian]');
    for (const selector of ['.cover-copy h1', '.division-index strong']) {
      const style = await p.locator(selector).first().evaluate(el => {
        const css = getComputedStyle(el);
        return [css.transitionProperty, css.color];
      });
      assert.deepEqual(style, ['none', 'rgb(255, 255, 255)']);
    }
    console.log('Reduced-motion theme change keeps light text on the dark cover without delayed inheritance');
    const sheet = p.getByRole('button',{name:'Preview Spec Sheet'});
    await sheet.focus();
    await p.keyboard.press('Enter');
    const dialog = p.getByRole('dialog',{name:/FYTER Architectural/});
    await dialog.locator(':focus').waitFor();
    for(const key of ['Shift+Tab','Tab','Tab']){
      await p.keyboard.press(key);
      assert.ok(await dialog.evaluate(el=>el.contains(document.activeElement)));
    }
    await p.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    assert.ok(await sheet.evaluate(el=>document.activeElement===el));
    await p.locator('.tech-extras summary').click();
    await p.locator('.tech-extras .space-y-7').waitFor();
    console.log('On-demand studio and spec sheet focus, wrap, escape and restoration passed');
    for (const [tier, goal, service] of [
      ['Essential', 'Launch a site', 'website-design'],
      ['Growth', 'Get more inquiries', 'website-design'],
      ['Advanced', 'Connect systems', 'automation'],
      ['Enterprise', 'Coordinate locations', 'multi-location'],
    ]) {
      await goto('/pricing');
      await p.getByRole('button', { name: goal, exact: true }).press('Space');
      const match = p.locator('article[data-match=true]');
      assert.equal(await match.locator('h2').innerText(), tier);
      await match.getByRole('link', { name: 'Request pricing for ' + tier }).press('Enter');
      await p.locator('#field-service').waitFor();
      await p.waitForFunction(
        (t) => document.querySelector('main form')?.innerText.includes('Selected package ' + t),
        tier,
      );
      assert.equal(await p.locator('#field-service').inputValue(), service);
      assert.equal(
        await p.locator('input[name=division]:checked').inputValue(),
        tier === 'Enterprise' ? 'enterprise' : 'commercial',
      );
      await p.getByRole('button', { name: 'Clear option' }).click();
      assert.doesNotMatch(await p.locator('main').innerText(), /Selected package/);
    }
    console.log('Four proposal paths, service selection and package clearing passed');
    await goto('/government');
    await p.getByRole('link', { name: /Watch a staff handoff/ }).press('Enter');
    await p.locator('#evidence:focus').waitFor();
    for (const label of ['Routing', 'Publishing', 'Documents', 'Recovery']) {
      await p.locator('#evidence').getByRole('button', { name: label }).press('Enter');
      await p.locator('.evidence-frame img:visible').evaluate((i) => i.decode());
    }
    await p.locator('video track').evaluate((t) => (t.track.mode = 'hidden'));
    await p.waitForFunction(() => document.querySelector('video track').track.cues?.length === 15);
    await p.locator('#evidence summary').press('Enter');
    await p.getByText(/45–61 seconds/).waitFor();
    console.log('Jump focus, four checks, 15 caption cues and transcript passed');
    // Deterministic synthetic pending state. The built HTTP process is tested in check-restart.
    let sends = 0;
    const id = 'fyter_00000000-0000-4000-8000-000000000000';
    let finish;
    const pending = new Promise((r) => (finish = r));
    await p.route(base + '/api/inquiries**', async (route) => {
      if (route.request().method() === 'GET') return route.fulfill({ json: { configured: true, ready:true } });
      sends++;
      await pending;
      return route.fulfill({
        status: 201,
        json: { requestId: id, status: 'accepted', capture: 'first-party', crmSyncStatus: 'unconfirmed' },
      });
    });
    await goto('/contact');
    const send = p.getByRole('button', { name: 'Send inquiry', exact: true });
    await send.press('Enter');
    const summary = p.locator('[aria-labelledby=error-summary-heading]');
    await p.locator('[aria-labelledby=error-summary-heading]:focus').waitFor();
    await p.keyboard.press('Tab');
    const ref = await summary.locator('a:focus').getAttribute('href');
    await p.keyboard.press('Enter');
    await p.locator(ref + ':focus').waitFor();
    assert.ok(
      await p
        .locator(ref)
        .evaluate((x) => document.getElementById(x.getAttribute('aria-describedby'))?.textContent),
    );
    for (const [key, value] of Object.entries({
      name: 'Practice Person',
      email: 'test@example.org',
      message: 'Synthetic website review',
    }))
      await p.locator('#field-' + key).fill(value);
    await send.click();
    await p.locator('form button[type=submit]:disabled').waitFor();
    finish();
    await p.locator('[data-inquiry-outcome]:focus').waitFor();
    await p.getByText(id).waitFor();
    await p.reload();
    await p.getByText(id).waitFor();
    assert.match(await p.locator('main').innerText(), /notification and CRM delivery are unconfirmed/);
    assert.doesNotMatch(await p.evaluate(() => JSON.stringify(history.state)), /example.org|Practice Person/);
    assert.equal(sends, 1);
    assert.deepEqual(errors, []);
    console.log(
      'Mobile error focus, accessible description, in-flight lock, receipt and reload without resubmission passed',
    );
  } finally {
    await b.close();
  }
})();
