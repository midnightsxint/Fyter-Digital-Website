import assert from 'node:assert/strict';
import { ROUTES } from '../src/config/routes';
import { COMPANY } from '../src/config/company';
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
assert.equal(titles.size, 27);
assert.equal(descriptions.size, 27);
assert.ok(!titles.has(undefined) && !descriptions.has(undefined));
for (const path of ['/server.js', '/build-info.json', '/missing-test-path', '/api/missing', '/sitemap.xml']) {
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
console.log('27 routes, unique metadata, schema, identity, 404s, static headers, indexing and API guards passed');
