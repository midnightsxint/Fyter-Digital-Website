import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MUNICIPAL_RECORDS,
  isAllowedMunicipalView,
  normalizeQuery,
  searchMunicipalRecords,
} from './municipalDemo';
import { INITIAL_SERVICE_DEMO_STATE, PROBLEMS_BY_APPLIANCE, selectAppliance } from './serviceDemo';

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
  assert.equal(
    searchMunicipalRecords('PERMIT').some((r) => r.id === 'service-permit'),
    true,
  );
  assert.equal(
    searchMunicipalRecords('water').some((r) => r.id === 'notice-2026-10-16-water'),
    true,
  );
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

import { initialItems, changeItem, publicRecords, roles, reviewProblem } from './publishing';

test('only reviewed revisions reach residents, with a new review required to restore', () => {
  const items = initialItems();
  for (const original of items) {
    const by = original.record.departmentSlug === 'planning' ? roles[1] : roles[0];
    const edited = { ...original.draft, title: 'Orchard trail meeting' };
    const save = { action: 'save' as const, copy: edited };
    assert.throws(() => changeItem(original, by === roles[0] ? roles[1] : roles[0], save));
    const draft = changeItem(original, by, save);
    assert.throws(() => changeItem(draft, roles[2], { action: 'publish' }));
    const pending = changeItem(draft, by, { action: 'submit' });
    assert.throws(() => changeItem(pending, by, save));
    assert.throws(() => changeItem(pending, by, { action: 'publish' }));
    assert.equal(changeItem(pending, roles[2], { action: 'return' }).state, 'Draft');
    const visible = (i: typeof original) => searchMunicipalRecords('orchard', null, publicRecords([i])).length;
    assert.equal(visible(pending), 0);
    const live = changeItem(pending, roles[2], { action: 'publish' });
    assert.equal(visible(live), 1);
    const restored = changeItem(live, by, { action: 'restore', version: 1 });
    assert.equal(visible(restored), 1);
    const again = changeItem(changeItem(restored, by, { action: 'submit' }), roles[2], { action: 'publish' });
    assert.equal(visible(again), 0);
    assert.equal(again.versions.length, 3);
    assert.equal(again.audit.length, 7);
  }
});
test('publication checks block empty, vague, malformed or inaccessible drafts', () => {
  const item = initialItems()[0];
  for (const invalid of [
    { title: 'Click here' },
    { date: '2026-02-30' },
    { body: ' ' },
    { body: '<img src=x> the missing details are here' },
  ]) {
    const copy = { ...item.draft, ...invalid };
    assert.ok(reviewProblem(copy));
    assert.throws(() =>
      changeItem(changeItem(item, roles[0], { action: 'save', copy }), roles[0], { action: 'submit' }),
    );
  }
});
