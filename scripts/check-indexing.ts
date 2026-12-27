import { chromium } from 'playwright';
import { strict as assert } from 'node:assert';
import { once } from 'node:events';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { cpSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { COMPANY } from '../src/config/company';
import { ROUTES, getSitemapRoutes } from '../src/config/routes';

// Build and serve a disposable isolated copy on loopback. Never mutate the staging artifact.
const cwd = mkdtempSync(join(tmpdir(), 'fyter-indexing-'));
const listener = createServer().listen(0, '127.0.0.1');
await once(listener, 'listening');
const address = listener.address();
assert.ok(address && typeof address !== 'string');
listener.close();
await once(listener, 'close');
const origin = COMPANY.productionOrigin;
const env = {
  PATH: process.env.PATH,
  HOME: process.env.HOME,
  TMPDIR: tmpdir(),
  NODE_ENV: 'production',
  FYTER_RELEASE_MODE: 'information',
  FYTER_CONTACTS_VERIFIED: 'true',
  FYTER_RELEASE_APPROVED: 'true',
  FYTER_BUILD_REVISION: '1'.repeat(40),
  FYTER_EXPECT_REVISION: '1'.repeat(40),
  FYTER_TRUST_PROXY: '1',
  FYTER_INDEXING_APPROVED: 'true',
  FYTER_ALLOW_INDEXING: 'true',
  FYTER_PUBLIC_ORIGIN: origin,
  FYTER_LOOPBACK: 'true',
  FYTER_INTAKE_ENABLED: 'false',
  PORT: String(address.port),
};
const get = (path: string) =>
  fetch('http://127.0.0.1:' + env.PORT + path, { signal: AbortSignal.timeout(15000) });
try {
  for (const path of [
    'src',
    'scripts',
    'public',
    'server',
    'server.ts',
    'index.html',
    'package.json',
    'vite.config.ts',
    'tsconfig.json',
  ])
    cpSync(path, join(cwd, path), { recursive: true });
  symlinkSync(resolve('node_modules'), join(cwd, 'node_modules'), 'dir');
  execFileSync('npm', ['run', 'build'], { cwd, env, stdio: 'inherit' });
  const mismatch = spawnSync(process.execPath, ['dist/server.js'], {
    cwd,
    env: { ...env, FYTER_ALLOW_INDEXING: 'false' },
    timeout: 15000,
  });
  assert.equal(mismatch.status, 1);
  assert.match(mismatch.stderr.toString(), /Indexing configuration changed/);
  const child = spawn(process.execPath, ['dist/server.js'], {
    cwd,
    env,
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  try {
    await once(child.stdout, 'data', { signal: AbortSignal.timeout(15000) });
    const robots = await (await get('/robots.txt')).text();
    assert.ok(robots.includes('Sitemap: ' + origin + '/sitemap.xml'));
    assert.match(robots, /Disallow: \/demo\//);
    const xml = await (await get('/sitemap.xml')).text();
    const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    assert.deepEqual(
      urls,
      getSitemapRoutes().map((route) => origin + route.path),
    );
    for (const route of ROUTES) {
      const response = await get(route.path);
      assert.equal(response.status, 200);
      assert.equal(response.headers.has('x-robots-tag'), !route.indexable);
      const html = await response.text();
      assert.ok(
        html.includes(
          'name="robots" content="' +
            (route.indexable ? 'index, follow' : 'noindex, nofollow, noarchive') +
            '"',
        ),
      );
      assert.equal(html.split('rel="canonical"').length - 1, Number(route.indexable));
      if (route.indexable) {
        assert.ok(html.includes('rel="canonical" href="' + origin + route.path + '"'));
        assert.ok(html.includes('property="og:url" content="' + origin + route.path + '"'));
      }
    }
    const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
    try {
      const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      for (const path of ['/proposal', '/contact', '/audit']) {
        await phone.goto('http://127.0.0.1:' + env.PORT + path);
        await phone.getByText(/Online intake is closed/).waitFor();
        assert.equal(await phone.locator('main form').count(), 0);
        assert.ok(await phone.locator('main a[href^="mailto:"]').count());
        assert.ok(await phone.locator('main a[href^="tel:"]').count());
      }
    } finally {
      await browser.close();
    }
    const status = await get('/api/inquiries/status');
    assert.match(status.headers.get('x-robots-tag') ?? '', /noindex/);
    assert.deepEqual(await status.json(), { configured: false, directOnly: true });
    assert.equal(
      (await fetch('http://127.0.0.1:' + env.PORT + '/api/inquiries', { method: 'POST' })).status,
      503,
    );
    console.log(
      'Isolated production metadata passed for',
      ROUTES.length,
      'pages and',
      urls.length,
      'sitemap entries. Mismatched runtime refused.',
    );
  } finally {
    if (child.exitCode === null) {
      child.kill();
      await once(child, 'close');
    }
  }
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
