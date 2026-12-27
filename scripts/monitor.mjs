// Read-only health probe for a host scheduler. Never submit a customer lead.
import { get } from 'node:https';
import { strict as assert } from 'node:assert';
const local = process.argv.includes('--local');
const base = local ? 'http://127.0.0.1:3001' : process.env.FYTER_PUBLIC_ORIGIN;
const intake = process.env.FYTER_INTAKE_ENABLED === 'true';
const indexed = process.env.FYTER_ALLOW_INDEXING === 'true';

async function monitor() {
  if (!local) {
    assert.ok(base && new URL(base).protocol === 'https:' && new URL(base).origin === base);
    await new Promise((resolve, reject) => {
      get(base, { signal: AbortSignal.timeout(10000) }, (res) => {
        const expiry = Date.parse(res.socket.getPeerCertificate().valid_to);
        res.resume();
        if (!(expiry > Date.now() + 14 * 86400000)) reject(Error('certificate'));
        else resolve();
      }).on('error', reject);
    });
  }
  for (const path of [
    '/',
    '/contact',
    '/proposal',
    '/audit',
    '/api/inquiries/status',
    '/robots.txt',
    '/sitemap.xml',
  ]) {
    const r = await fetch(base + path, { redirect: 'error', signal: AbortSignal.timeout(10000) });
    const sitemap = path === '/sitemap.xml';
    assert.equal(r.status, sitemap && !indexed ? 404 : 200);
    if (path === '/api/inquiries/status') assert.deepEqual(await r.json(),intake?{configured:true, ready:true}:process.env.FYTER_RELEASE_MODE==='information'?{configured:false,directOnly:true}:{configured:false});
    else if (path === '/robots.txt')
      assert.ok((await r.text()).includes(indexed ? 'Sitemap: ' + base + '/sitemap.xml' : 'Disallow: /'));
    else if (sitemap) {
      if (indexed) assert.ok((await r.text()).includes('<loc>' + base + '/</loc>'));
    } else {
      assert.match(await r.text(), /<h1/);
      assert.equal(r.headers.has('x-robots-tag'), !indexed);
    }
  }
}
try {
  await monitor();
  console.log('FYTER site checks passed');
} catch {
  console.error(JSON.stringify({ event: 'fyter.monitor.failed' }));
  process.exitCode = 1;
}
