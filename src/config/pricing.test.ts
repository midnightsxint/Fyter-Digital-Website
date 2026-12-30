import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMMERCIAL_TIERS,
  COST_CATEGORIES,
  PRICE_DRIVERS,
  getCommercialTier,
  getCommercialTierByGoal,
} from './pricing';
import { findRoute } from './routes';
import { getPricingPreset } from '../lib/proposalPreset';

test('COMMERCIAL_TIERS keeps prices hidden, unapproved, and free of dollar signs or discounts', () => {
  assert.equal(COMMERCIAL_TIERS.length, 4);
  const expectedSlugs = ['essential', 'growth', 'advanced', 'enterprise'];
  assert.deepEqual(
    COMMERCIAL_TIERS.map((t) => t.slug),
    expectedSlugs,
  );

  for (const tier of COMMERCIAL_TIERS) {
    assert.equal(tier.amount, null, `${tier.slug} amount must remain null`);
    assert.equal(tier.cadence, null, `${tier.slug} cadence must remain null`);
    assert.equal(tier.priceVisible, false, `${tier.slug} priceVisible must remain false`);
    assert.equal(tier.priceLabel, 'Request pricing');

    const serialized = JSON.stringify(tier);
    assert.equal(/\$\d/.test(serialized), false, `${tier.slug} must not contain dollar values`);
    assert.equal(/discount|popular|save \d|checkout|free audit/i.test(serialized), false, `${tier.slug} must not contain unapproved offers`);
  }
});

test('getCommercialTier and getCommercialTierByGoal resolve explicitly by slug and align with proposal presets', () => {
  assert.equal(getCommercialTier('growth')?.name, 'Growth');
  assert.equal(getCommercialTier('unknown'), undefined);
  assert.equal(getCommercialTierByGoal('systems')?.slug, 'advanced');
  assert.equal(getCommercialTierByGoal('invalid'), undefined);

  for (const tier of COMMERCIAL_TIERS) {
    const preset = getPricingPreset(tier.slug);
    assert.equal(tier.defaultDivision, preset.division, `${tier.slug} division mismatch`);
    assert.equal(tier.defaultService, preset.service, `${tier.slug} service mismatch`);
    assert.equal(preset.tier, tier.slug);
    assert.ok(tier.goodFitWhen.startsWith('Good fit when'));
    assert.ok(tier.deliverables.length >= 4);
    assert.ok(tier.customerInput.trim().length > 5);
    assert.ok(tier.separateOptions.length >= 2);
    const baseRoute = tier.example.path.split(/[?#]/)[0];
    assert.ok(findRoute(baseRoute), `${tier.slug} example route must exist: ${baseRoute}`);
    assert.equal(baseRoute.startsWith('/resources'), false);
  }
});

test('cost categories and price drivers distinguish one-time, ongoing, and external costs', () => {
  assert.deepEqual(
    COST_CATEGORIES.map((c) => c.id),
    ['one-time', 'ongoing', 'external'],
  );
  assert.ok(PRICE_DRIVERS.length >= 6);
});
