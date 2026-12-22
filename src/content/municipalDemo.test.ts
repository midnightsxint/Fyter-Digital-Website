import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MUNICIPAL_RECORDS,
  isAllowedMunicipalView,
  normalizeQuery,
  searchMunicipalRecords,
} from './municipalDemo';
import {
  INITIAL_SERVICE_DEMO_STATE,
  PROBLEMS_BY_APPLIANCE,
  selectAppliance,
} from './serviceDemo';

test('normalizeQuery strips punctuation and collapses whitespace', () => {
  assert.equal(normalizeQuery('  Sidewalk!!  Elm-St. '), 'sidewalk elm st');
});

test('searching "sidewalk" returns October 8 council notice, agenda, and minutes', () => {
  const results = searchMunicipalRecords('sidewalk');
  const ids = results.map((r) => r.id);
  assert.equal(ids.includes('meeting-2026-10-08-agenda'), true);
  assert.equal(ids.includes('meeting-2026-10-08-minutes'), true);
  assert.equal(ids.includes('notice-2026-10-08-council'), true);
});

test('searching "permit" and "water" return matching fixtures, unknown returns empty array', () => {
  assert.equal(searchMunicipalRecords('PERMIT').some((r) => r.id === 'service-permit'), true);
  assert.equal(searchMunicipalRecords('water').some((r) => r.id === 'notice-2026-10-16-water'), true);
  assert.equal(searchMunicipalRecords('zzzz_no_record_here').length, 0);
  assert.equal(searchMunicipalRecords('').length, MUNICIPAL_RECORDS.length);
});

test('isAllowedMunicipalView accepts allowlisted views only', () => {
  assert.equal(isAllowedMunicipalView('meetings'), true);
  assert.equal(isAllowedMunicipalView('admin'), false);
  assert.equal(isAllowedMunicipalView(null), false);
});

test('service demo clears obsolete problem selection when appliance changes', () => {
  const step1 = selectAppliance(INITIAL_SERVICE_DEMO_STATE, 'washer');
  const step2 = { ...step1, problem: PROBLEMS_BY_APPLIANCE.washer[0] };
  assert.equal(step2.problem, "Won't drain");

  const sameAppliance = selectAppliance(step2, 'washer');
  assert.equal(sameAppliance.problem, "Won't drain");

  const changedAppliance = selectAppliance(step2, 'dryer');
  assert.equal(changedAppliance.appliance, 'dryer');
  assert.equal(changedAppliance.problem, null);
});
