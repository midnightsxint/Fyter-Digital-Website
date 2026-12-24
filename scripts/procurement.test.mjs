import test from 'node:test';
import assert from 'node:assert/strict';
import { gate, estimate } from './procurement.mjs';
import { readFileSync } from 'node:fs';
const x = JSON.parse(readFileSync('docs/intelligence/templates/planning.json', 'utf8'));
test('TCO prices recurring costs for the last year, adds options separately and rejects invalid inputs', () => {
  const base = x.scenarios[0],
    p = estimate(base);
  assert.equal(p.terms[0].baseTCO, p.setup + 3 * p.terms[0].annualFixed);
  assert.ok(p.terms[1].annualFixed >= p.terms[0].annualFixed);
  assert.ok(estimate({ ...base, pdfPages: base.pdfPages + 100 }).setup > p.setup);
  assert.equal(estimate({ ...base, optionalAnnual: 999 }).terms[1].baseTCO, p.terms[1].baseTCO);
  assert.throws(() => estimate({ ...base, targetMargin: 1 }));
  assert.throws(() => estimate({ ...base, documents: -1 }));
});
test('no eligibility bypass on missing evidence, addenda, disqualification or closing date', () => {
  for (const item of x.opportunities) assert.equal(gate(item).decision, 'REMEDIATE OR NO BID');
  const bid = {
    ...x.opportunities[0],
    source: 'synthetic',
    due: '2027-01-03T10:00:00-05:00',
    zone: 'America/New_York',
    addendaChecked: true,
    criteriaConfirmed: true,
    capacityApproved: true,
    costApproved: true,
    requirements: [{ id: 'R1', mandatory: true, result: 'met', evidence: 'EV-1' }],
  };
  assert.equal(gate(bid, 0).decision, 'HUMAN REVIEW ONLY');
  assert.equal(gate({ ...bid, addendaChecked: false }, 0).decision, 'REMEDIATE OR NO BID');
  assert.equal(gate(bid, Date.parse(bid.due)).decision, 'NO BID');
  bid.requirements[0].evidence = null;
  assert.equal(gate(bid, 0).decision, 'REMEDIATE OR NO BID');
  bid.requirements[0].result = 'ineligible';
  assert.equal(gate(bid, 0).decision, 'NO BID');
});

import { capacity, decide, opportunities, report } from './qualification.mjs';
test('private budget sensitivity, cost growth and no implicit market rate', () => {
  const results = report(0);
  for (const row of results.costs) {
    assert.equal(Number((row.loadedCost + row.grossProfit).toFixed(2)), 25000);
    assert.ok(row.floorAtTarget >= Math.floor(row.loadedCost / 0.65));
  }
  assert.ok(results.costs[0].grossProfit > results.costs[1].grossProfit);
  assert.ok(results.costs[2].grossProfit < 0);
  assert.throws(() => capacity({ ...results.inputs[0], monthlySupportHours: -1 }));
});
test('completeness, official weights, preference and unverified deadlines remain gated', () => {
  const [dn, ox] = opportunities;
  assert.equal(dn.requirements.length, 17);
  assert.equal(ox.requirements[0].weight, 'Pass/fail');
  assert.deepEqual(
    ox.requirements.slice(1).map((x) => x.weight),
    [15, 15, 10, 15, 10, 10, 20, 5],
  );
  assert.equal(ox.requirements.at(-1).status, 'Unclaimed');
  assert.equal(decide(dn, Date.parse('2026-12-28')).decision, 'NO BID');
  assert.equal(decide(ox, Date.parse('2027-01-06T18:59:59Z')).decision, 'REMEDIATE OR NO BID');
  assert.equal(decide(ox, Date.parse('2027-01-06T19:00:00Z')).decision, 'NO BID');
});
