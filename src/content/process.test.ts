import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MIGRATION_SAMPLE_ROWS,
  OWNERSHIP_RESPONSIBILITY_MATRIX,
  PROCUREMENT_STEPS,
} from './process';

test('PROCUREMENT_STEPS keeps all 13 stages in exact numerical order with acceptance metadata', () => {
  assert.equal(PROCUREMENT_STEPS.length, 13);
  PROCUREMENT_STEPS.forEach((step, idx) => {
    assert.equal(step.number, idx + 1);
    assert.ok(step.phase.trim().length > 0);
    assert.ok(step.stage.trim().length > 0);
    assert.ok(step.output.trim().length > 0);
    assert.ok(step.acceptedBy.trim().length > 0);
    assert.ok(step.blocker.trim().length > 0);
  });
});

test('MIGRATION_SAMPLE_ROWS includes the required /old/council-agenda sample row', () => {
  const row = MIGRATION_SAMPLE_ROWS.find((r) => r.sourcePath === '/old/council-agenda');
  assert.ok(row);
  assert.equal(row.owner, 'Clerk');
  assert.equal(row.decision, 'retain and rewrite');
  assert.equal(row.destination, 'Dated meeting record');
  assert.match(row.accessibilityAction, /HTML alternative/i);
  assert.equal(row.status, 'pending');
});

test('OWNERSHIP_RESPONSIBILITY_MATRIX covers all 7 required responsibility areas', () => {
  const areas = OWNERSHIP_RESPONSIBILITY_MATRIX.map((r) => r.area);
  assert.equal(areas.length, 7);
  for (const needle of ['Legacy export', 'Documents', 'External portals', 'Forms', 'Site search', 'Hosting', 'Exit']) {
    assert.ok(
      areas.some((a) => a.includes(needle)),
      `Expected matrix to include ${needle}`,
    );
  }
  for (const row of OWNERSHIP_RESPONSIBILITY_MATRIX) {
    assert.ok(row.agencySupplies.trim().length > 0);
    assert.ok(row.fyterScopes.trim().length > 0);
    assert.ok(row.evidenceBeforeAcceptance.trim().length > 0);
  }
});
