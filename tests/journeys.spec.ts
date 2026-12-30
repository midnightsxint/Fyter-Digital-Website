import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

test('visitors can choose a division and start a matching proposal by keyboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-unveil-phase]')).toHaveCount(0);
  await page.getByRole('tab', { name: 'Commercial', exact: true }).press('ArrowRight');
  const tab = page.getByRole('tab', { name: 'Government', exact: true });
  await expect(tab).toBeFocused();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tabpanel', { name: 'Government' }).getByRole('link', { name: /proposal/i }).click();
  await expect(page.locator('input[name=division][value=government]')).toBeChecked();
  await expect(page.locator('#field-service')).toHaveValue('municipal-websites');
});

test('pricing honors direct links and history when choosing a goal', async ({ page }) => {
  await page.goto('/pricing?tier=growth&service=hosting');
  const growth = page.getByRole('button', { name: 'Get more inquiries' });
  await expect(growth).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.package-grid a[aria-label="Request pricing for Growth"]')).toHaveAttribute('href', /service=hosting/);
  await page.getByRole('button', { name: 'Connect systems' }).click();
  await expect(growth).toHaveAttribute('aria-pressed', 'false');
  await page.goBack();
  await expect(growth).toHaveAttribute('aria-pressed', 'true');
});

for (const path of ['/contact', '/proposal', '/audit']) {
  test(path + ' provides direct contact and accessible draft validation', async ({ page }) => {
    const posts: string[] = [];
    page.on('request', req => { if (req.method() === 'POST') posts.push(req.url()); });
    await page.goto(path);
    await expect(page.locator('main a[href^="tel:"]').first()).toBeVisible();
    await expect(page.locator('main a[href^="mailto:"]').first()).toBeVisible();
    await page.getByRole('button', { name: 'Review draft locally' }).click();
    const summary = page.getByRole('alert', { name: /Please check/ });
    await expect(summary).toBeFocused();
    await summary.getByRole('link').first().click();
    await expect(page.locator('[aria-invalid=true]:focus')).toHaveCount(1);
    if (path === '/proposal') {
      await page.locator('#field-business').fill('Example Inc');
      await page.locator('input[name=division][value=government]').click();
      await expect(page.getByRole('alertdialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('#field-business')).toHaveValue('Example Inc');
      await page.locator('input[name=division][value=government]').click();
      await page.getByRole('button', { name: 'Switch and clear fields' }).click();
      await page.locator('#field-organization').fill('Example Town');
      await page.locator('#field-scope').fill('Publish meeting agendas');
    } else if (path === '/audit') {
      await page.locator('#field-publicUrl').fill('https://example.com');
    } else {
      await page.locator('#field-message').fill('Sample details');
    }
    await page.locator('#field-name').fill('Test Account');
    await page.locator('#field-email').fill('test@example.com');
    await page.getByRole('button', { name: 'Review draft locally' }).click();
    await expect(page.getByText('Local draft summary (nothing was sent)')).toBeVisible();
    expect(posts).toEqual([]);

    await page.route('**/api/inquiries/status', route =>
      route.fulfill({ json: { configured: false, directOnly: true } }));
    await page.reload();
    await expect(page.getByText(/Online requests are closed/)).toBeVisible();
    await expect(page.locator('form[data-inquiry]')).toHaveCount(0);
  });
}

test('review mode keeps indexing and live intake off and returns genuine 404s', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
  expect((await request.get('/sitemap.xml')).status()).toBe(404);
  expect((await request.get('/missing-page')).status()).toBe(404);
  expect(await (await request.get('/api/inquiries/status')).json()).toMatchObject({ configured: false });
});

test('ready intake shows a receipt only after a confirmed response', async ({ page }) => {
  await page.route('**/api/inquiries/status', route =>
    route.fulfill({ json: { configured: true, ready: true } }));
  const attempts: string[] = [];
  await page.route('**/api/inquiries', route => {
    attempts.push(route.request().postDataJSON().idempotencyKey);
    return route.fulfill({ json: attempts.length === 1 ? {} : {
      status: 'accepted', requestId: 'fyter_example_1234', crmSyncStatus: 'queued',
    } });
  });
  await page.goto('/contact');
  await page.locator('#field-name').fill('Sample visitor');
  await page.locator('#field-email').fill('sample@example.com');
  await page.locator('#field-message').fill('Example project question');
  const send = page.getByRole('button', { name: 'Send inquiry' });
  await send.click();
  await expect(page.getByText(/couldn’t confirm receipt/)).toBeVisible();
  await send.click();
  await expect(page.getByText('Request received for processing.')).toBeVisible();
  await expect(page.getByText('fyter_example_1234')).toBeVisible();
  expect(attempts).toHaveLength(2);
  expect(attempts[0]).toBeTruthy();
  expect(attempts[1]).toBe(attempts[0]);
});

test('the mobile menu returns focus and releases the page on resize', async ({ page }) => {
  await page.goto('/');
  const menu = page.getByRole('button', { name: /menu/i }).first();
  await menu.click();
  await expect(page.locator('main')).toHaveAttribute('inert', '');
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await menu.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('main')).not.toHaveAttribute('inert', '');
  await page.getByRole('tab', { name: 'Enterprise', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('every location');
});
