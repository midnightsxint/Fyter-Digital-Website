import test from 'node:test';
import assert from 'node:assert/strict';
import { SERVICE_DETAILS, getServiceBySlug } from '../content/services';
import { getPublishedProject } from '../content/projects';
import {
  buildServiceFilterSearch,
  countActiveServiceFilters,
  filterServices,
  parseServiceFilters,
  resolveEvidenceLinks,
  resolveRelatedServices,
  resolveServiceProposalHref,
} from './serviceFilters';

test('filterServices uses OR within facets and AND across facets', () => {
  const all = filterServices({ audiences: [], needs: [], statuses: [] });
  assert.equal(all.length, 7);

  // OR within audience
  const govOrEnt = filterServices({
    audiences: ['government', 'enterprise'],
    needs: [],
    statuses: [],
  });
  assert.ok(govOrEnt.some((s) => s.slug === 'municipal-websites'));
  assert.ok(govOrEnt.some((s) => s.slug === 'multi-location'));

  // AND across facets
  const govAndDocs = filterServices({
    audiences: ['government'],
    needs: ['accessibility-and-docs'],
    statuses: [],
  });
  assert.deepEqual(
    govAndDocs.map((s) => s.slug),
    ['municipal-websites', 'accessibility'],
  );

  const commercialRouting = filterServices({
    audiences: ['commercial'],
    needs: ['routing-and-ops'],
    statuses: [],
  });
  assert.deepEqual(
    commercialRouting.map((s) => s.slug),
    ['automation'],
  );

  // Empty combination returns zero services cleanly
  const impossible = filterServices({
    audiences: ['government'],
    needs: ['multi-location'],
    statuses: ['Included in base scope'],
  });
  assert.equal(impossible.length, 0);
});

test('parseServiceFilters strips unknown parameters and round-trips allowlisted filters', () => {
  const parsed = parseServiceFilters(
    '?audience=government,invalid&need=public-publishing&status=Concept%20architecture&evil=1',
  );
  assert.deepEqual(parsed, {
    audiences: ['government'],
    needs: ['public-publishing'],
    statuses: ['Concept architecture'],
  });
  assert.equal(countActiveServiceFilters(parsed), 3);

  const rebuilt = buildServiceFilterSearch(parsed);
  assert.equal(rebuilt.includes('evil='), false);
  assert.deepEqual(parseServiceFilters(rebuilt), parsed);
});

test('all 7 services have complete Pass 04 content and safe resolved links', () => {
  const expectedSlugs = [
    'website-design',
    'local-search',
    'automation',
    'hosting',
    'accessibility',
    'municipal-websites',
    'multi-location',
  ];
  assert.deepEqual(
    SERVICE_DETAILS.map((s) => s.slug).sort(),
    [...expectedSlugs].sort(),
  );

  for (const service of SERVICE_DETAILS) {
    assert.ok(service.deliverables.length >= 5, `${service.slug} deliverables`);
    assert.ok(service.options.length >= 2, `${service.slug} options`);
    assert.ok(service.exclusions.length >= 2, `${service.slug} exclusions`);
    assert.ok(service.clientInputs.length >= 2, `${service.slug} clientInputs`);
    assert.equal(service.implementationSteps.length, 3, `${service.slug} 3 steps`);
    assert.equal(service.faq.length, 3, `${service.slug} 3 FAQs`);
    assert.ok(service.ownerAfterLaunch.trim().length > 10);
    assert.ok(service.integrationNotes.trim().length > 10);
    assert.ok(service.support.trim().length > 10);
    assert.ok(resolveRelatedServices(service).length >= 1);
    assert.ok(resolveEvidenceLinks(service).length >= 1);
    assert.equal(
      resolveEvidenceLinks(service).some((l) => l.path.startsWith('/resources')),
      false,
    );
  }
});

test('resolveServiceProposalHref preserves explicit division and omits tier on government', () => {
  const design = getServiceBySlug('website-design')!;
  assert.equal(
    resolveServiceProposalHref(design),
    '/proposal?division=commercial&service=website-design',
  );
  assert.equal(
    resolveServiceProposalHref(design, 'government'),
    '/proposal?division=government&service=website-design',
  );
  assert.equal(resolveServiceProposalHref(design, 'government').includes('tier='), false);

  const muni = getServiceBySlug('municipal-websites')!;
  assert.equal(
    resolveServiceProposalHref(muni),
    '/proposal?division=government&service=municipal-websites',
  );
});

test('getPublishedProject resolves core showcase demos by slug regardless of array order', () => {
  assert.equal(getPublishedProject('service-estimate')?.demoPath, '/demo/service');
  assert.equal(getPublishedProject('municipal-services')?.demoPath, '/demo/municipal');
  assert.equal(getPublishedProject('one-house')?.demoPath, '/enterprise#owner-preview');
  assert.equal(getPublishedProject('fyter-digital')?.casePath, '/work/fyter-digital');
  assert.equal(getPublishedProject('missing-slug'), undefined);
});
