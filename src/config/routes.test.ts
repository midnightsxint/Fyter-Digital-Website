import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTES, buildJsonLd, findRoute, getSitemapRoutes } from './routes';
import { PUBLISHED_PROJECTS } from '../content/projects';
import { SERVICE_DETAILS } from '../content/services';

test('all 7 service detail pages and both project case routes exist in route registry', () => {
  for (const service of SERVICE_DETAILS) {
    const found = findRoute(service.path);
    assert.ok(found, `Missing route for ${service.path}`);
    assert.equal(found.indexable, true);
  }
  for (const project of PUBLISHED_PROJECTS) {
    const found = findRoute(project.casePath);
    assert.ok(found, `Missing case route for ${project.casePath}`);
  }
});

test('demo routes are excluded from sitemap and marked non-indexable', () => {
  const sitemapPaths = getSitemapRoutes().map((r) => r.path);
  assert.equal(sitemapPaths.includes('/demo/service'), false);
  assert.equal(sitemapPaths.includes('/demo/municipal'), false);
  assert.equal(findRoute('/demo/service')?.indexable, false);
  assert.equal(findRoute('/demo/municipal')?.indexable, false);
  assert.equal(findRoute('/unknown-slug'), null);
});

test('route paths are unique and JSON-LD contains only public organization facts', () => {
  const paths = new Set(ROUTES.map((r) => r.path));
  assert.equal(paths.size, ROUTES.length);

  const serviceRoute = findRoute('/services/website-design')!;
  const graph = buildJsonLd(serviceRoute, null) as Record<string, unknown>[];
  assert.equal(graph.length, 2);
  assert.equal(graph[0]['@type'], 'Organization');
  assert.equal(graph[1]['@type'], 'Service');
  assert.equal(graph[0].telephone, '+18642548706');
  assert.equal('address' in graph[0], false);
});
