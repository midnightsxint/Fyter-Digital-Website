import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');

function rgb(hex: string): number[] {
  return (hex.replace('#', '').match(/../g) ?? []).map((part) => parseInt(part, 16));
}

function luminance(channels: number[]): number {
  const linear = channels.map((value) => {
    const x = value / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function contrast(foreground: number[], background: number[]): number {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

test('primary button palette meets 4.5:1 against white across theme tokens', () => {
  const tokens = [...css.matchAll(/--primary(?:-hover)?:\s*(#[0-9a-f]{6})\s*;/gi)];
  assert.ok(tokens.length >= 12, 'expected all primary and hover token definitions');
  for (const [, value] of tokens) {
    const ratio = contrast(rgb('#ffffff'), rgb(value));
    assert.ok(ratio >= 4.5, `${value}: ${ratio.toFixed(2)}:1 against white`);
  }
});

for (const [theme, text] of [
  ['greenville-twilight', '#ffffff'],
  ['blue-ridge', '#ffffff'],
  ['retro-house', '#fffdf8'],
] as const) {
  test(`${theme} primary CTA gradients retain readable text in resting and hover states`, () => {
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, selector, body]) =>
      selector.includes(`html[data-theme="${theme}"] .btn-primary`) &&
      /background:\s*linear-gradient\(/.test(body),
    );
    assert.equal(rules.length, 2, 'expected exactly one resting and one hover gradient');
    for (const [, selector, body] of rules) {
      const gradient = body.match(/background:\s*linear-gradient\([^;]+;/)?.[0] ?? '';
      const stops = [...gradient.matchAll(/#[0-9a-f]{6}/gi)].map(([hex]) => rgb(hex));
      assert.equal(stops.length, 2);
      // For this static guard, sample the sRGB line between both color stops.
      // Browser contrast and focus/forced-colors acceptance are separate release tests.
      for (let sample = 0; sample <= 100; sample++) {
        const t = sample / 100;
        const color = stops[0].map((value, index) => value + (stops[1][index] - value) * t);
        const ratio = contrast(rgb(text), color);
        assert.ok(ratio >= 4.5, `${theme} ${selector.includes(':hover') ? 'hover' : 'rest'} at ${sample}%: ${ratio.toFixed(2)}:1`);
      }
    }
  });
}
