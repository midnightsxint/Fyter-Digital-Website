import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContactHref,
  buildProposalHref,
  describeProposalSelection,
  getPricingPreset,
  hasPresetConflict,
  parseProposalPreset,
} from './proposalPreset';

test('pricing presets match approved defaults with no tier for government', () => {
  assert.deepEqual(getPricingPreset('essential'), {
    division: 'commercial',
    service: 'website-design',
    tier: 'essential',
  });
  assert.deepEqual(getPricingPreset('growth'), {
    division: 'commercial',
    service: 'website-design',
    tier: 'growth',
  });
  assert.deepEqual(getPricingPreset('advanced'), {
    division: 'commercial',
    service: 'automation',
    tier: 'advanced',
  });
  assert.deepEqual(getPricingPreset('enterprise'), {
    division: 'enterprise',
    service: 'multi-location',
    tier: 'enterprise',
  });
});

test('explicit valid buyer service overrides package defaults (e.g. Growth automation)', () => {
  const estimatePreset = parseProposalPreset(
    new URLSearchParams('division=commercial&service=automation&tier=growth'),
  );
  assert.deepEqual(estimatePreset, {
    division: 'commercial',
    service: 'automation',
    tier: 'growth',
  });
  assert.equal(
    buildProposalHref(estimatePreset),
    '/proposal?division=commercial&service=automation&tier=growth',
  );
});

test('government never receives a commercial tier even on conflicting presets', () => {
  const params = new URLSearchParams('division=government&tier=growth&service=municipal-websites');
  assert.equal(hasPresetConflict(params), true);
  assert.deepEqual(parseProposalPreset(params), {
    division: 'government',
    service: 'municipal-websites',
  });
  assert.equal(
    buildProposalHref({ division: 'government', tier: 'growth' }),
    '/proposal?division=government&service=municipal-websites',
  );
  const desc = describeProposalSelection({
    division: 'government',
    service: 'municipal-websites',
    tier: 'growth',
  });
  assert.equal(desc.tierLabel, null);
  assert.equal(desc.divisionLabel, 'Government');
});

test('government defaults to municipal-websites while honoring deliberate valid services', () => {
  assert.deepEqual(parseProposalPreset(new URLSearchParams('division=government')), {
    division: 'government',
    service: 'municipal-websites',
  });
  assert.deepEqual(
    parseProposalPreset(new URLSearchParams('division=government&service=accessibility')),
    {
      division: 'government',
      service: 'accessibility',
    },
  );
});

test('malformed preset values fail safely without injecting unknown params', () => {
  const parsed = parseProposalPreset(
    new URLSearchParams('division=unknown&service=hacked&tier=platinum&email=leak@example.com'),
  );
  assert.deepEqual(parsed, {
    division: 'commercial',
    service: 'general-scope',
  });
  assert.equal(
    buildProposalHref({ division: 'unknown', service: 'hacked', tier: 'platinum' }),
    '/proposal?division=commercial&service=general-scope',
  );
  assert.equal(
    buildContactHref({ intent: 'procurement', division: 'government' }),
    '/contact?intent=procurement&division=government',
  );
});
