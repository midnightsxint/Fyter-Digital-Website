import assert from 'node:assert/strict';
import test from 'node:test';
import {
  UNVEIL_HARD_CAP_MS,
  UNVEIL_MIN_DURATION_MS,
  computeReadinessTarget,
  getUnveilStageLabel,
  resolveUnveilMode,
  stepUnveilProgress,
} from './unveilProgress';

test('resolveUnveilMode selects replay-auto, mobile-auto, and desktop-gate correctly', () => {
  assert.equal(resolveUnveilMode(true, 1440, false), 'replay-auto');
  assert.equal(resolveUnveilMode(true, 390, true), 'replay-auto');
  assert.equal(resolveUnveilMode(false, 390, true), 'mobile-auto');
  assert.equal(resolveUnveilMode(false, 767, false), 'mobile-auto');
  assert.equal(resolveUnveilMode(false, 1024, true), 'mobile-auto');
  assert.equal(resolveUnveilMode(false, 768, false), 'desktop-gate');
  assert.equal(resolveUnveilMode(false, 1440, false), 'desktop-gate');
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
  // Safety cap guarantees slow external assets never trap visitors
  assert.equal(
    computeReadinessTarget(
      { domReady: true, fontsReady: false, heroImagesReady: false, windowLoaded: false },
      UNVEIL_HARD_CAP_MS,
    ),
    100,
  );
});

test('stepUnveilProgress is strictly monotonic and respects the 2.8s cinematic floor', () => {
  // Even if real page is 100% loaded at 100ms, progress must stay paced below 100
  const early = stepUnveilProgress(0, 100, 100, UNVEIL_MIN_DURATION_MS);
  assert.ok(early > 0 && early < 20, `expected paced early progress, got ${early}`);

  // Progress never moves backwards even if target drops unexpectedly
  const held = stepUnveilProgress(55, 25, 1000, UNVEIL_MIN_DURATION_MS);
  assert.equal(held, 55);

  // Reaches 100% cleanly once target is 100 and minimum duration has elapsed
  let p = 0;
  for (let t = 0; t <= UNVEIL_MIN_DURATION_MS + 200; t += 16) {
    const next = stepUnveilProgress(p, 100, t, UNVEIL_MIN_DURATION_MS);
    assert.ok(next >= p, `expected monotonic step from ${p} to ${next} at ${t}ms`);
    p = next;
  }
  assert.equal(p, 100);
});

test('getUnveilStageLabel returns plain human stage labels', () => {
  assert.equal(getUnveilStageLabel(10, false), 'Preparing interface');
  assert.equal(getUnveilStageLabel(50, false), 'Loading fonts');
  assert.equal(getUnveilStageLabel(82, false), 'Decoding visuals');
  assert.equal(getUnveilStageLabel(100, false), 'Ready');
  assert.equal(getUnveilStageLabel(60, true), 'Ready');
});
