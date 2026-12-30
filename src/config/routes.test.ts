import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPANY } from './company';
import { FOOTER_GROUPS, HEADER_NAV, NOT_FOUND_META, ROUTES, buildJsonLd, findRoute, fragmentTargetId, getSitemapRoutes } from './routes';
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

test('header and footer cover available buyer destinations and omit withheld /resources', () => {
  const headerPaths = new Set<string>([
    ...HEADER_NAV.solutions.items.map((i) => i.path),
    HEADER_NAV.services.overview.path,
    ...HEADER_NAV.services.groups.flatMap((g) => g.items.map((i) => i.path)),
    ...HEADER_NAV.services.footerLinks.map((i) => i.path),
    ...HEADER_NAV.work.items.map((i) => i.path),
    ...HEADER_NAV.process.items.map((i) => i.path),
  ]);
  const footerPaths = new Set<string>(FOOTER_GROUPS.flatMap((g) => g.links.map((l) => l.path)));

  for (const service of SERVICE_DETAILS) {
    assert.ok(headerPaths.has(service.path), `Header missing service ${service.path}`);
    assert.ok(footerPaths.has(service.path), `Footer missing service ${service.path}`);
  }

  for (const required of [
    '/commercial',
    '/government',
    '/enterprise',
    '/enterprise#owner-preview',
    '/work',
    '/demo/service',
    '/demo/municipal',
    '/process',
    '/process#ownership',
    '/process#support',
    '/pricing',
    '/government/procurement',
    '/audit',
    '/about',
    '/contact',
    '/proposal',
    '/accessibility',
    '/privacy',
    '/terms',
  ]) {
    assert.ok(footerPaths.has(required), `Footer missing ${required}`);
  }

  assert.equal([...headerPaths].some((p) => p.startsWith('/resources')), false);
  assert.equal([...footerPaths].some((p) => p.startsWith('/resources')), false);
  assert.equal(ROUTES.some((r) => r.path.startsWith('/resources')), false);
});

test('structured data follows canonical website, service and breadcrumb relationships', () => {
  const origin = COMPANY.productionOrigin;
  const publicRoutes = getSitemapRoutes();
  assert.equal(new Set(publicRoutes.map((r) => r.description)).size, publicRoutes.length);
  assert.equal(new Set(publicRoutes.map((r) => r.title)).size, publicRoutes.length);
  for (const route of publicRoutes) {
    const graph = buildJsonLd(route, origin + '/') as Record<string, unknown>[];
    const org = graph.find((entry) => entry['@type'] === 'Organization')!;
    assert.equal(org.logo, origin + COMPANY.logo.src);
    assert.equal(org.url, origin + '/');
    assert.equal('address' in org, false);
    assert.equal('aggregateRating' in org, false);

    const url = origin + route.path;
    const page = graph.find((entry) => entry['@id'] === url + '#webpage')!;
    assert.equal(page.url, url);
    assert.equal(page.name, route.title);
    assert.equal(page.description, route.description);
    assert.deepEqual(page.publisher, { '@id': org['@id'] });

    if (route.path === '/') {
      const site = graph.find((entry) => entry['@type'] === 'WebSite')!;
      assert.equal(site.name, COMPANY.brandName);
      assert.equal(site.url, url);
      assert.deepEqual(page.isPartOf, { '@id': site['@id'] });
      assert.equal('breadcrumb' in page, false);
    } else {
      assert.equal(route.breadcrumb.at(-1)?.path, route.path);
      assert.deepEqual(page.breadcrumb, {
        '@type': 'BreadcrumbList',
        itemListElement: route.breadcrumb.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.label,
          item: origin + findRoute(crumb.path)!.path,
        })),
      });
    }

    const service = graph.find((entry) => entry['@type'] === 'Service');
    if (route.path.startsWith('/services/')) {
      assert.equal(service?.url, url);
      assert.deepEqual(service?.provider, page.publisher);
      assert.deepEqual(page.mainEntity, { '@id': service?.['@id'] });
    } else {
      assert.equal(service, undefined);
    }
  }
});

test('demos and error pages do not advertise structured data', () => {
  for (const route of [...ROUTES.filter((item) => item.isDemo), NOT_FOUND_META]) {
    assert.deepEqual(buildJsonLd(route, COMPANY.productionOrigin), []);
  }
});

test('valid section links decode once and damaged fragments are ignored', () => {
  assert.equal(fragmentTargetId('#owner-preview'), 'owner-preview');
  assert.equal(fragmentTargetId('#FAQ%20%231'), 'FAQ #1');
  assert.equal(fragmentTargetId('#%2531'), '%31');
  assert.equal(fragmentTargetId('#%E0%A4%A'), '');
  assert.equal(fragmentTargetId('#%'), '');
});
