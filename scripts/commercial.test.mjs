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
  costAsOf: '2028-01-08',
};
test('synthetic qualification to management and renewal with one accountable identity and separate money measures', () => {
  const report = (data) => reconcile(data, { start: '2027-01-01', end: '2028-01-08', asOf: '2028-01-08' });
  const result = report([row]),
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
  assert.throws(() => report([row, row]));
  assert.throws(() => report([{ ...row, events: row.events.filter((e) => e.stage !== 'qa') }]));
  assert.throws(() => report([{ ...row, scope: sample }]));
  assert.throws(() => report([{ ...row, contract: null }]));
  assert.throws(() => report([{ ...row, payments: row.payments.concat(row.payments) }]));
});

const period = { start: '2027-01-01', end: '2027-03-31', asOf: '2027-01-07' };
test('as-of reporting excludes unexecuted signatures, payments and future stages', () => {
  const [r] = reconcile([row], period).results;
  assert.deepEqual([r.signedCents, r.collectedCents, r.annualCommittedCents], [0, 0, 0]);
  assert.equal(r.mapping['MONEY PIPELINE'].Stage, 'proposal');
  assert.equal(r.actualCostCents, null);
});
const reportAt = (adjustments, asOf, start = '2027-01-01', end = '2028-12-31') =>
  reconcile(
    [
      {
        ...row,
        contract: { ...row.contract, optionalRenewalCents: 246000 },
        adjustments,
      },
    ],
    { start, end, asOf },
  ).results[0];
const amend = {
  kind: 'amend',
  date: '2027-02-02',
  id: 'MOD-1',
  approval: 'DOC-1',
  deltaCents: 50000,
  annualCommittedCents: 240000,
};
const credit = { kind: 'credit', date: '2027-02-05', id: 'CRD-1', approval: 'DOC-2', cents: 20000 };
const refund = {
  kind: 'refund',
  date: '2027-02-05',
  id: 'REF-1',
  approval: 'DOC-3',
  paymentId: 'TX-DEMO',
  cents: 20000,
};
const cancel = { kind: 'cancel', date: '2027-04-02', id: 'END-1', approval: 'DOC-4', retainedCents: 267500 };
test('inclusive period flows reconcile to net balances, approved adjustments and cash reversals stay separate', () => {
  const changes = [amend, credit, refund, cancel];
  const jan = reportAt(changes, '2027-03-01', '2027-01-01', '2027-01-31');
  const feb = reportAt(changes, '2027-02-05', '2027-02-01');
  const apr = reportAt(changes, '2027-04-02', '2027-04-01');
  assert.deepEqual([jan.signedCents, jan.collectedCents, jan.optionalRenewalCents], [521100, 287500, 246000]);
  assert.deepEqual(
    [feb.proposals, feb.signedCents, feb.collectedCents, feb.refundedCents],
    [0, 30000, -20000, 20000],
  );
  assert.equal(feb.contractBalanceCents, jan.signedCents + feb.signedCents);
  assert.equal(feb.cashBalanceCents, jan.collectedCents + feb.collectedCents);
  assert.equal(feb.mapping['MONEY PIPELINE']['Collected $'], 2675);
  assert.equal(feb.annualCommittedCents, 240000);
  assert.deepEqual(
    [apr.eligibleByTargetCents, apr.annualCommittedCents, apr.optionalRenewalCents, apr.collectedCents],
    [267500, 0, 0, 0],
  );
  assert.equal(apr.contractId, row.contract.id);
  assert.equal(apr.mapping['MONEY PIPELINE'].Stage, 'cancelled');
  assert.equal(reportAt(changes, '2027-01-09').collectedCents, 0);
  assert.equal(reportAt([credit], '2027-03-01').collectedCents, 287500);
  assert.equal(reportAt([refund], '2027-03-01').signedCents, 521100);
});
test('only an approved renewal for the next term adds a commitment, no optional income or duplicate terms', () => {
  const renew = {
    kind: 'renew',
    date: '2028-01-08',
    id: 'EXT-1',
    approval: 'DOC-5',
    term: row.contract.renewal,
    renewal: '2029-01-08',
    notice: '2028-11-08',
    cents: 246000,
    annualCommittedCents: 246000,
  };
  const unconfirmed = reportAt([], '2028-01-09');
  assert.equal(unconfirmed.contractBalanceCents, 521100);
  assert.equal(unconfirmed.annualCommittedCents, 0);
  const extended = reportAt([renew], '2028-01-08', '2028-01-01');
  assert.deepEqual(
    [
      extended.signedCents,
      extended.contractBalanceCents,
      extended.eligibleByTargetCents,
      extended.annualCommittedCents,
      extended.optionalRenewalCents,
    ],
    [246000, 767100, 521100, 246000, 0],
  );
  assert.throws(() => reportAt([renew, { ...renew, id: 'EXT-2', approval: 'DOC-6' }], '2028-02-01'));
});
test('invalid reporting windows, duplicate money, unmatched adjustments and approval gaps fail closed', () => {
  assert.throws(() => reconcile([row]));
  assert.throws(() => reconcile([row], { ...period, start: '2027-04-01' }));
  assert.throws(() => reconcile([{ ...row, synthetic: false }], { ...period, asOf: '2999-01-01' }));
  for (const changes of [
    [amend, { ...credit, approval: amend.approval }],
    [{ ...credit, approval: null }],
    [refund, refund],
    [{ ...refund, id: 'TX-DEMO' }],
    [{ ...refund, paymentId: 'WRONG' }],
    [refund, { ...refund, id: 'REF-2', approval: 'DOC-5', cents: 280000 }],
    [cancel, { ...amend, date: '2027-05-01' }],
    [{ ...cancel, retainedCents: 555555 }],
  ])
    assert.throws(() => reportAt(changes, '2028-02-01'));
});
