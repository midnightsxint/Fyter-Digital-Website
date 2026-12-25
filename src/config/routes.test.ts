import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTES, buildJsonLd, findRoute, getSitemapRoutes } from './routes';
import { PUBLISHED_PROJECTS } from '../content/projects';
import { SERVICE_DETAILS } from '../content/services';

test('all 7 service detail pages and all four project case routes exist in route registry', () => {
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

test('portfolio requires a publication scope and keeps fictional projects separate from client results', () => {
  for (const project of PUBLISHED_PROJECTS) {
    assert.ok(project.permissionScope.trim());
    assert.ok(project.objective.trim() && project.fyterContribution.trim());
    if (project.relationship === 'original demonstration') {
      assert.equal(project.verifiedOutcome, null);
      assert.equal(project.approvedExternalLink, null);
      assert.equal(findRoute(project.demoPath)?.isDemo, true);
    }
    if (project.verifiedOutcome) {
      assert.match(project.verifiedOutcome.date, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(project.verifiedOutcome.statement.trim());
    }
    if (project.approvedExternalLink) assert.equal(new URL(project.approvedExternalLink).protocol, 'https:');
  }
});
