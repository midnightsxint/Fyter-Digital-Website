const { chromium } = require('playwright');
const { writeFileSync } = require('node:fs');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
  try {
    const samples = [];
    for (const width of [390, 1440]) {
      for (const route of [
        '/',
        '/commercial',
        '/government',
        '/enterprise',
        '/work',
        '/government/procurement',
        '/work/municipal-services',
        '/work/one-house',
        '/work/fyter-digital',
        '/work/service-estimate',
        '/pricing',
        '/proposal',
        '/contact',
        '/audit',
      ]) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        await page.addInitScript(() => {
          window.metrics = { lcp: 0, layoutShiftSum: 0 };
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) window.metrics.lcp = Math.round(e.startTime);
          }).observe({ type: 'largest-contentful-paint', buffered: true });
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) if (!e.hadRecentInput) window.metrics.layoutShiftSum += e.value;
          }).observe({ type: 'layout-shift', buffered: true });
        });
        await page.goto('http://127.0.0.1:3001' + route);
        await page.waitForSelector('html[data-theme]');
        await page.waitForTimeout(1200);
        const data = await page.evaluate(() => ({
          ...window.metrics,
          bytes: performance.getEntriesByType('resource').reduce((acc, e) => acc + e.transferSize, 0),
        }));
        assert.ok(data.lcp > 0);
        samples.push({ route, width, ...data });
        await page.close();
      }
    }
    console.table(samples);
    writeFileSync('docs/evidence/' + (process.argv[2] || 'route-lab') + '.json', JSON.stringify(samples, null, 2) + '\n');
  } finally {
    await browser.close();
  }
})();
