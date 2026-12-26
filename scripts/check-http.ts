import assert from 'node:assert/strict';
import { ROUTES } from '../src/config/routes';
import { COMPANY } from '../src/config/company';
import { COMMERCIAL_TIERS } from '../src/config/pricing';
const base = 'http://127.0.0.1:3001';
const titles = new Set(),
  descriptions = new Set();
for (const route of ROUTES) {
  const r = await fetch(base + route.path);
  assert.equal(r.status, 200, route.path);
  assert.match(r.headers.get('x-robots-tag') ?? '', /noindex/);
  assert.match(r.headers.get('content-security-policy') ?? '', /script-src 'self'/);
  assert.match(r.headers.get('content-security-policy') ?? '', /frame-ancestors 'self'$/);
  const body = await r.text();
  assert.doesNotMatch(body, /Most selected|\$999|\$1,500|\$2,000|seven days|FYTER_INTAKE_AUTH_TOKEN/);
  if (route.path === '/pricing') {
    for (const tier of COMMERCIAL_TIERS) {
      assert.equal(body.split(tier.scopeSummary).length, 2, tier.slug + ' planning question');
      assert.ok(body.includes('>' + tier.name + '</h2>'));
    }
  }
  titles.add(body.match(/<title>(.+?)<\/title>/)?.[1]);
  descriptions.add(body.match(/name="description" content="(.+?)"/)?.[1]);
  assert.ok(body.includes('content="' + COMPANY.productionOrigin + '/og-fyter-digital.png"'));
  assert.equal(
    body.includes('rel="canonical" href="' + COMPANY.productionOrigin + route.path + '"'),
    route.indexable,
  );
  assert.match(body, /name="robots" content="noindex/);
  assert.ok(!body.includes('@gmail.com'));
  if (!route.isDemo) {
    assert.match(body, /<h1/);
    assert.ok(body.includes(COMPANY.phoneHref));
    assert.ok(body.includes('mailto:' + COMPANY.email));
    const schema = body.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/g);
    const org = JSON.parse([...schema][0][1]);
    assert.equal(org.email, COMPANY.email);
    assert.equal(org.telephone, COMPANY.phoneHref.slice(4));
  }
}
assert.equal(titles.size, 29);
assert.equal(descriptions.size, 29);
assert.ok(!titles.has(undefined) && !descriptions.has(undefined));
for (const path of ['/server.js', '/build-info.json', '/missing-test-path', '/api/missing','/api/inquiries','/api/inquiries/fyter_private','/api/inquiries/export','/local.sqlite','/server/ledger.ts','/work/unlisted', '/sitemap.xml']) {
  const r = await fetch(base + path);
  assert.equal(r.status, 404, path);
  if (path === '/missing-test-path') assert.match(await r.text(), /couldn.t find that page/i);
}
const pdf = await fetch(base + COMPANY.capabilityPdfUrl);
assert.equal(pdf.headers.get('content-type'), 'application/pdf');
assert.equal(pdf.headers.get('x-content-type-options'), 'nosniff');
assert.ok(pdf.headers.get('content-security-policy'));
assert.match(await (await fetch(base + '/robots.txt')).text(), /Disallow: \/\s*$/);
assert.deepEqual(await (await fetch(base + '/api/inquiries/status')).json(), { configured: false });
const post = async (body: string) =>
  fetch(base + '/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base },
    body,
  });
assert.equal((await post('{')).status, 400);
assert.equal((await post(JSON.stringify({ x: 'a'.repeat(35000) }))).status, 413);
assert.equal((await post('{}')).status, 403);
console.log('29 routes, unique metadata, schema, identity, 404s, static headers, indexing and API guards passed');

const home = await (await fetch(base)).text();
const bundle = home.match(/src="(\/assets\/index-[\w-]+\.js)"/)?.[1];
const stylesheet = home.match(/href="(\/assets\/index-[\w-]+\.css)"/)?.[1];
assert.ok(bundle && stylesheet);
for (const path of ['/', '/government/procurement', bundle, stylesheet]) {
  const compressed = await fetch(base + path, { headers: { 'accept-encoding': 'gzip' } });
  const identity = await fetch(base + path, { headers: { 'accept-encoding': 'identity' } });
  assert.equal(compressed.headers.get('content-encoding'), 'gzip');
  assert.equal(identity.headers.get('content-encoding'), null);
  assert.match(compressed.headers.get('vary') ?? '', /Accept-Encoding/i);
  assert.equal(compressed.headers.get('content-type')?.split(';')[0], identity.headers.get('content-type')?.split(';')[0]);
  const raw=await identity.arrayBuffer();
  assert.deepEqual(await compressed.arrayBuffer(),raw);
  const br=await fetch(base+path,{headers:{'accept-encoding':'br'}});
  assert.equal(br.headers.get('content-encoding'),'br');
  assert.deepEqual(await br.arrayBuffer(),raw);
}
assert.equal((await fetch(base + '/api/inquiries/status')).headers.get('content-encoding'), null);
console.log('Brotli, gzip, identity equivalence and API separation passed');
