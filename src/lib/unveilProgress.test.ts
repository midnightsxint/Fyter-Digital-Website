import assert from 'node:assert/strict';
import test from 'node:test';
import {
  UNVEIL_HARD_CAP_MS,
  UNVEIL_MIN_DURATION_MS,
  computeReadinessTarget,
  getUnveilStageLabel,
  resolveUnveilMode,
  shouldShowFirstVisitUnveil,
  stepUnveilProgress,
} from './unveilProgress';

test('resolveUnveilMode selects replay-auto, mobile-auto, and desktop-auto cleanly', () => {
  assert.equal(resolveUnveilMode(true, 1440, false), 'replay-auto');
  assert.equal(resolveUnveilMode(true, 390, true), 'replay-auto');
  assert.equal(resolveUnveilMode(false, 390, true), 'mobile-auto');
  assert.equal(resolveUnveilMode(false, 767, false), 'mobile-auto');
  assert.equal(resolveUnveilMode(false, 1024, true), 'mobile-auto');
  assert.equal(resolveUnveilMode(false, 768, false), 'desktop-auto');
  assert.equal(resolveUnveilMode(false, 1440, false), 'desktop-auto');
});

test('shouldShowFirstVisitUnveil runs once per session on root path only', () => {
  assert.equal(shouldShowFirstVisitUnveil('/', false), true);
  assert.equal(shouldShowFirstVisitUnveil('', false), true);
  assert.equal(shouldShowFirstVisitUnveil('/', true), false);
  assert.equal(shouldShowFirstVisitUnveil('/demo/municipal', false), false);
  assert.equal(shouldShowFirstVisitUnveil('/proposal', false), false);
  assert.equal(shouldShowFirstVisitUnveil('/government/procurement', false), false);
});

test('computeReadinessTarget sums real milestones accurately and caps safely on slow networks', () => {
  assert.equal(
    computeReadinessTarget(
      { domReady: false, fontsReady: false, heroImagesReady: false, windowLoaded: false },
      0,
    ),
    0,
  );
  assert.equal(
    computeReadinessTarget(
      { domReady: true, fontsReady: false, heroImagesReady: false, windowLoaded: false },
      100,
    ),
    25,
  );
  assert.equal(
    computeReadinessTarget(
      { domReady: true, fontsReady: true, heroImagesReady: false, windowLoaded: false },
      100,
    ),
    50,
  );
  assert.equal(
    computeReadinessTarget(
      { domReady: true, fontsReady: true, heroImagesReady: true, windowLoaded: false },
      100,
    ),
    80,
  );
  assert.equal(
    computeReadinessTarget(
      { domReady: true, fontsReady: true, heroImagesReady: true, windowLoaded: true },
      100,
    ),
    100,
  );
  assert.equal(
    computeReadinessTarget(
      { domReady: true, fontsReady: false, heroImagesReady: false, windowLoaded: false },
      UNVEIL_HARD_CAP_MS,
    ),
    100,
  );
});

test('stepUnveilProgress is strictly monotonic and respects the brisk architectural floor', () => {
  const early = stepUnveilProgress(0, 100, 80, UNVEIL_MIN_DURATION_MS);
  assert.ok(early > 0 && early < 25, `expected paced early progress, got ${early}`);

  const held = stepUnveilProgress(55, 25, 400, UNVEIL_MIN_DURATION_MS);
  assert.equal(held, 55);

  let p = 0;
  for (let t = 0; t <= UNVEIL_MIN_DURATION_MS + 180; t += 16) {
    const next = stepUnveilProgress(p, 100, t, UNVEIL_MIN_DURATION_MS);
    assert.ok(next >= p, `expected monotonic step from ${p} to ${next} at ${t}ms`);
    p = next;
  }
  assert.equal(p, 100);
});

test('getUnveilStageLabel returns plain human stage labels', () => {
  assert.equal(getUnveilStageLabel(10, false), 'Opening FYTER Digital');
  assert.equal(getUnveilStageLabel(45, false), 'Loading assets');
  assert.equal(getUnveilStageLabel(80, false), 'Preparing showcase');
  assert.equal(getUnveilStageLabel(100, false), 'Ready');
  assert.equal(getUnveilStageLabel(60, true), 'Ready');
});
