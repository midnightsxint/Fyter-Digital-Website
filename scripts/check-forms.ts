import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { createInquiryHandler } from '../server/handler';
import type { IntakeEnvelope } from '../src/shared/inquirySchema';

const origin = 'http://127.0.0.1:3001';
const emitted: IntakeEnvelope[] = [];
let fail = false;
const handler = createInquiryHandler({
  env: {
    FYTER_INTAKE_ENABLED: 'true',
    FYTER_INTAKE_HOST: 'fixture.example',
    FYTER_INTAKE_MODE: 'webhook',
    FYTER_INTAKE_ENDPOINT_URL: 'https://fixture.example/intake',
    FYTER_ROUTE_GENERAL: 'general',
    FYTER_ROUTE_COMMERCIAL: 'commercial',
    FYTER_ROUTE_GOVERNMENT: 'government',
    FYTER_ROUTE_ENTERPRISE: 'enterprise',
    FYTER_ROUTE_AUDIT: 'audit',
  },
  fetchImpl: async (_, init) => {
    emitted.push(JSON.parse(String(init?.body)));
    return new Response('fixture', { status: fail ? 503 : 200 });
  },
});
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(15000);
  const issues: string[] = [];
  page.on('pageerror', (e) => issues.push(e.message));
  await page.route(origin + '/api/inquiries**', async (route) => {
    const req = route.request();
    const r =
      req.method() === 'GET'
        ? handler.handleStatus()
        : await handler.handlePost({
            method: req.method(),
            path: '/api/inquiries',
            headers: { ...req.headers(), host: new URL(req.url()).host },
            body: req.postDataJSON(),
          });
    if (r.status >= 400) console.log('fixture response', r.status, r.body.error);
    await route.fulfill({ status: r.status, json: r.body });
  });
  for (const [path, expected] of [
    ['/contact', 'general'],
    ['/contact?intent=procurement', 'government'],
    ['/proposal?division=government', 'government'],
    ['/proposal?division=enterprise', 'enterprise'],
    ['/proposal', 'commercial'],
    ['/audit', 'audit'],
    ['/audit?failure=1', 'audit'],
  ]) {
    fail = path.includes('failure');
    await page.goto(origin + path + (path.includes('?') ? '&' : '?') + 'utm_campaign=work');
    const button = page
      .locator('form button[type=submit]')
      .filter({ hasNotText: /Review draft/ })
      .first();
    await button.click();
    await page.locator('#error-summary-heading').waitFor();
    if (path === '/proposal?division=government')
      await page.locator('details.proposal-extras summary').click();
    for (const [key, value] of Object.entries({
      name: 'Sample Person',
      email: 'sample@example.org',
      organization: 'Example Town',
      business: 'Test Business',
      message: 'Example message for testing',
      scope: 'Review sample project scope',
      rfpReference: 'SYNTHETIC-10',
      deadline: '2027-05-01',
      deadlineTime: '13:00',
      deadlineTimezone: 'America/New_York',
      objectives: 'Review project objectives',
      publicUrl: 'https://example.org',
    })) {
      const field = page.locator('#field-' + key);
      if (await field.count()) await field.fill(value);
    }
    const count = emitted.length;
    await button.click();
    await page
      .getByText(fail ? /Delivery is unconfirmed/ : /Request accepted for processing/)
      .first()
      .waitFor();
    assert.equal(emitted.length, count + 1);
    const row = emitted.at(-1)!;
    assert.equal(row.routingTarget, expected);
    if (path === '/proposal?division=government') {
      const packet = JSON.stringify(row);
      for (const field of ['SYNTHETIC-10', '2027-05-01', '13:00', 'America/New_York'])
        assert.ok(packet.includes(field));
    }
    assert.equal(row.campaignCode, 'work');
    assert.equal(row.sourceRoute, path.split('?')[0]);
    assert.equal(row.crmMappingHint.marketingOptIn, false);
    assert.ok((await page.locator('body').innerText()).includes(row.requestId));
    if (fail) {
      const response = page.waitForResponse((r) => r.url().endsWith('/api/inquiries') && r.status() === 409);
      await page.reload();
      await button.waitFor();
      await page.locator('#field-name').fill('Sample Person');
      await page.locator('#field-email').fill('sample@example.org');
      await page.locator('#field-organization').fill('Example Town');
      await page.locator('#field-publicUrl').fill('https://example.org');
      await button.click();
      await response;
      await page.getByText(new RegExp(row.requestId)).first().waitFor();
      assert.equal(emitted.length, count + 1);
    }
    console.log(path, expected, fail ? 'review and retry blocked' : 'accepted');
  }
  assert.deepEqual(issues, []);
} finally {
  await browser.close();
}
