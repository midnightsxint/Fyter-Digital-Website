const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:3001';
const out = 'docs/evidence/' + (process.argv[2] || 'after');
const routes = fs
  .readdirSync('dist', { recursive: true })
  .filter((p) => p.endsWith('index.html'))
  .map((p) => '/' + p.replace(/\/?index.html$/, ''));
assert.equal(routes.length, 29);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await page.addInitScript({ path: require.resolve('axe-core/axe.min.js') });
    const errors = [],
      urls = new Set(),
      axe = {},
      overflow = [],
      modals = {},
      titles = new Set();
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 140)));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push([r.status(), r.url()]);
    });
    page.setDefaultTimeout(15000);
    for (const path of routes) {
      const result = await page.goto(base + path);
      assert.equal(result.status(), 200);
      await page.locator('h1').first().waitFor({ state: 'attached' });
      await page.waitForSelector('html[data-theme]');
      await page.waitForTimeout(240);
      titles.add(await page.title());
      for (const href of await page
        .locator('a[href],img[src],link[rel=icon],video source[src],video track[src]')
        .evaluateAll((ns) => ns.map((n) => n.href || n.src)))
        if (href.startsWith(base + '/')) urls.add(href.split('#')[0]);

      await page.evaluate(() =>
        Promise.all(
          [...document.images].map((i) => {
            i.loading = 'eager';
            return i.decode().catch(() => {});
          }),
        ),
      );
      for (const img of await page
        .locator('img')
        .evaluateAll((ns) => ns.filter((n) => !n.naturalWidth).map((n) => n.src)))
        errors.push(img);
      {
        for (const mode of ['obsidian', 'civic-paper']) {
          if (mode === 'civic-paper') {
            if (path.startsWith('/demo/')) {
              await page.evaluate(() => localStorage.setItem('fyter-theme-mode', 'civic-paper'));
              await page.reload();
              await page.waitForSelector('h1');
            } else await page.locator('footer').getByRole('button', { name: 'Paper', exact: true }).click();
            await page.waitForSelector('html[data-theme=civic-paper]');
            await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
            if (path === '/') await page.screenshot({ path: out + '-paper.jpg', quality: 85 });
          }
          axe[mode + path] = await page.evaluate(async () =>
            (
              await window.axe.run(document, {
                runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
              })
            ).violations.map((v) => [
              v.id,
              v.impact,
              v.nodes.length,
              v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
            ]),
          );
        }
        if (path.startsWith('/demo/')) {
          await page.evaluate(() => localStorage.setItem('fyter-theme-mode', 'obsidian'));
          await page.reload();
          await page.waitForSelector('h1');
        } else await page.locator('footer').getByRole('button', { name: 'Obsidian', exact: true }).click();
        await page.waitForSelector('html[data-theme=obsidian]');
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      }
      for (const width of [1440, 390, 320, 844, 1024, 1280, 1680]) {
        await page.setViewportSize({ width, height: width === 844 ? 390 : 900 });
        await page.waitForTimeout(70);
        const extra = await page.evaluate(() =>
          Math.max(
            document.documentElement.scrollWidth - innerWidth,
            ...Array.from(document.querySelectorAll('header.masthead button,header.masthead a')).map(
              (el) => el.getBoundingClientRect().right - innerWidth,
            ),
          ),
        );
        if (extra > 1) overflow.push([path, width, extra]);
        if (
          [
            '/',
            '/commercial',
            '/government',
            '/government/procurement',
            '/enterprise',
            '/work',
            '/proposal',
            '/contact',
            '/audit',
          ].includes(path) &&
          [1440, 390].includes(width)
        )
          await page.screenshot({
            path: out + '-' + (path.slice(1).replace('/', '-') || 'home') + '-' + width + '.jpg',
            quality: 85,
          });
      }
      await page.setViewportSize({ width: 1440, height: 900 });
    }
    for (const url of urls) {
      const r = await fetch(url);
      if (!r.ok) errors.push([r.status, url]);
      await r.body?.cancel();
    }
    await page.goto(base + '/');
    await page.waitForTimeout(500);
    for (const key of ['cookie-preferences', 'capability-statement', 'seo-checklist']) {
      await page.locator('a[href]').first().focus();
      await page.evaluate((key) => window.dispatchEvent(new CustomEvent('fyter:open-' + key)), key);
      const dialog = page.getByRole('dialog').first();
      await dialog.waitFor();
      await page.waitForTimeout(150);
      const inside = () => dialog.evaluate((el) => el.contains(document.activeElement));
      const focus = await inside();
      await page.keyboard.press('Shift+Tab');
      const trapped = await inside();
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      modals[key] = {
        focus,
        trapped,
        returned: await page
          .locator('a[href]')
          .first()
          .evaluate((el) => el === document.activeElement),
      };
    }
    const report = {
      widths: [1440, 390, 320, 844, 1024, 1280, 1680],
      routes: routes.length,
      titles: titles.size,
      linksAndImages: urls.size,
      errors: [...new Set(errors)],
      overflow,
      axe,
      modals,
    };
    fs.writeFileSync(out + '-site.json', JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report).slice(0, 1600));
    if (!out.endsWith('before')) {
      assert.deepEqual(errors, []);
      assert.deepEqual(overflow, []);
      assert.equal(titles.size, routes.length);
      for (const m of Object.values(modals)) assert.ok(Object.values(m).every(Boolean));
      assert.ok(Object.values(axe).every((v) => v.length === 0));
    }
  } finally {
    await browser.close();
  }
})();
