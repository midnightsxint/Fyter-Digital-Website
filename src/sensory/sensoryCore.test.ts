import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_THEME_MODE,
  HAPTIC_PATTERNS,
  THEME_MODES,
  computeCaliperMetrics,
  computeContrastRatio,
  computeDemoFingerprint,
  computeIllustrativeTeardown,
  getContrastGrade,
  getSkyProfile,
  isThemeMode,
  parseRgbColor,
  resolveInitialTheme,
} from './sensoryCore';

test('getSkyProfile maps all 24 hours cleanly to lighting phases', () => {
  assert.equal(getSkyProfile(7).phase, 'morning');
  assert.equal(getSkyProfile(13).phase, 'daylight');
  assert.equal(getSkyProfile(18).phase, 'blue-hour');
  assert.equal(getSkyProfile(23).phase, 'night');
  assert.equal(getSkyProfile(2).phase, 'night');
  assert.equal(getSkyProfile(25).phase, 'night'); // wraps cleanly
});

test('computeCaliperMetrics calculates distance and 8px tick bucket', () => {
  const m = computeCaliperMetrics(10, 20, 42, 44);
  assert.equal(m.dx, 32);
  assert.equal(m.dy, 24);
  assert.equal(m.distance, 40);
  assert.equal(m.tickBucket, 5);
});

test('computeDemoFingerprint is deterministic 64-hex string', () => {
  const a = computeDemoFingerprint('meeting-2026-10-08-agenda');
  const b = computeDemoFingerprint('meeting-2026-10-08-agenda');
  const c = computeDemoFingerprint('meeting-2026-10-08-minutes');
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.match(a, /^[0-9a-f]{64}$/);
});

test('computeIllustrativeTeardown classifies municipal vs commercial domains and rejects junk', () => {
  assert.equal(computeIllustrativeTeardown(''), null);
  assert.equal(computeIllustrativeTeardown('not-a-domain'), null);

  const muni = computeIllustrativeTeardown('https://www.aldercrossing.gov/agendas');
  assert.ok(muni);
  assert.equal(muni.profileType, 'Municipal');
  assert.equal(muni.domain, 'www.aldercrossing.gov');
  assert.equal(muni.checks.length, 4);

  const biz = computeIllustrativeTeardown('greenvillehvac.example');
  assert.ok(biz);
  assert.equal(biz.profileType, 'Commercial');
  assert.match(biz.disclaimer, /no live site crawl/i);
});

test('HAPTIC_PATTERNS expose required distinct tactile durations', () => {
  assert.deepEqual(HAPTIC_PATTERNS.select, [10]);
  assert.deepEqual(HAPTIC_PATTERNS.stepComplete, [15, 30, 15]);
  assert.deepEqual(HAPTIC_PATTERNS.resetClear, [10, 20, 10, 20, 10]);
});

test('parseRgbColor, computeContrastRatio and getContrastGrade calculate WCAG luminance accurately', () => {
  assert.deepEqual(parseRgbColor('rgb(15, 23, 42)'), { r: 15, g: 23, b: 42, a: 1 });
  assert.deepEqual(parseRgbColor('rgba(255, 255, 255, 0.5)'), { r: 255, g: 255, b: 255, a: 0.5 });
  assert.equal(parseRgbColor('transparent'), null);

  const bw = computeContrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 });
  assert.equal(bw, 21);
  assert.equal(getContrastGrade(bw), 'AAA');

  const inkOnAlabaster = computeContrastRatio({ r: 15, g: 23, b: 42 }, { r: 248, g: 247, b: 244 });
  assert.ok(inkOnAlabaster > 16);
  assert.equal(getContrastGrade(inkOnAlabaster), 'AAA');

  assert.equal(getContrastGrade(5.1), 'AA');
  assert.equal(getContrastGrade(3.2), 'AA Large');
  assert.equal(getContrastGrade(2.1), 'Low');
});

test('THEME_MODES includes Obsidian, Greenville Reedy River, Blue Ridge, 90s Deep House, and Civic Paper', () => {
  assert.equal(THEME_MODES.length, 5);
  assert.deepEqual(
    THEME_MODES.map((m) => m.id),
    ['obsidian', 'greenville-twilight', 'blue-ridge', 'retro-house', 'civic-paper'],
  );
  assert.equal(isThemeMode('blue-ridge'), true);
  assert.equal(isThemeMode('greenville-twilight'), true);
  assert.equal(isThemeMode('retro-house'), true);
  assert.equal(isThemeMode('invalid-theme'), false);
  assert.equal(isThemeMode(null), false);
});

test('DEFAULT_THEME_MODE is civic-paper and resolveInitialTheme honors valid saved prefs safely', () => {
  assert.equal(DEFAULT_THEME_MODE, 'civic-paper');
  assert.equal(resolveInitialTheme(null, true), 'civic-paper');
  assert.equal(resolveInitialTheme(undefined, true), 'civic-paper');
  assert.equal(resolveInitialTheme('bogus-theme', true), 'civic-paper');
  assert.equal(resolveInitialTheme('obsidian', true), 'obsidian');
  assert.equal(resolveInitialTheme('blue-ridge', true), 'blue-ridge');
  assert.equal(resolveInitialTheme('civic-paper', true), 'civic-paper');
  assert.equal(resolveInitialTheme('obsidian', false), 'civic-paper');
});
