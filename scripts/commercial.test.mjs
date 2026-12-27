import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { quote, stages, reconcile, tiers } from './commercial.mjs';
const sample = JSON.parse(readFileSync('docs/intelligence/templates/commercial.json', 'utf8'));
const scope = { ...sample, scopeApproval: 'TEST-SCOPE', priceApproval: 'TEST-PRICE' };
test('pricing scenarios require adequate scope, approvals and separate recurring costs', () => {
  for (const tier of Object.keys(tiers)) {
    const draft = quote({ ...sample, tier });
    assert.equal(draft.proposalDraft, null);
    assert.ok(draft.request.includes('tier=' + tier));
  }
  const x = quote(scope);
  assert.equal(x.internalHours, 30.5);
  assert.equal(x.direct, 1625);
  assert.equal(x.annualCost, 1320);
  assert.equal(x.proposedSetup, 2875);
  assert.equal(x.proposedAnnual, 2336);
  assert.ok(x.startingPriceRisk);
  assert.equal(x.custom, false);
  assert.ok(quote({ ...scope, pages: 9 }).custom);
  assert.throws(() => quote({ ...scope, documents: 10 }));
  assert.throws(() => quote({ ...scope, targetMargin: 1 }));
  assert.doesNotMatch(JSON.stringify(x.proposalDraft), /laborRate|direct|margin|supplierCost/i);
});
const row = {
  synthetic: true,
  requestId: 'fyter_synthetic',
  scope,
  events: stages.map((stage, i) => ({
    stage,
    date: i === 15 ? '2028-01-08' : '2027-01-' + String(i + 1).padStart(2, '0'),
    proof: 'TEST-' + i,
    owner: 'tester',
  })),
  nextTouch: '2028-01-09',
  contract: {
    id: 'CTR-SYNTHETIC',
    signedCents: 521100,
    annualCommittedCents: 233600,
    renewal: '2028-01-08',
    notice: '2027-11-08',
    supportHoursRemaining: 0,
  },
  payments: [{ id: 'TX-DEMO', cents: 287500, date: '2027-01-10' }],
  actualCostCents: 300000,
  costEvidence: 'TEST-COST',
};
test('synthetic qualification to management and renewal with one accountable identity and separate money measures', () => {
  const result = reconcile([row]),
    r = result.results[0];
  assert.equal(result.remainingTargetCents, null);
  assert.equal(r.mapping['MONEY PIPELINE'].Stage, 'renewal');
  assert.equal(r.mapping['LIVE LEAD INBOX']['Dedupe Key'], row.requestId);
  assert.deepEqual([r.qualified, r.demonstrations, r.proposals, r.opportunities], [1, 1, 1, 1]);
  assert.deepEqual(
    [r.signedCents, r.collectedCents, r.annualCommittedCents, r.actualCostCents],
    [521100, 287500, 233600, 300000],
  );
  assert.equal(r.contractMarginPercent, 42.43);
  assert.throws(() => reconcile([row, row]));
  assert.throws(() => reconcile([{ ...row, events: row.events.filter((e) => e.stage !== 'qa') }]));
  assert.throws(() => reconcile([{ ...row, scope: sample }]));
  assert.throws(() => reconcile([{ ...row, contract: null }]));
  assert.throws(() => reconcile([{ ...row, payments: row.payments.concat(row.payments) }]));
});
