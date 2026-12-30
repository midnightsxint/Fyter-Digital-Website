import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_SLIDES, shouldAutoAdvanceHero, wrapSlideIndex } from './heroSlides';

test('HERO_SLIDES defines 3 flagship division slides with complete copy and media', () => {
  assert.equal(HERO_SLIDES.length, 3);
  const ids = new Set(HERO_SLIDES.map((s) => s.id));
  assert.equal(ids.size, 3);

  for (const slide of HERO_SLIDES) {
    assert.ok(slide.headlineTop.length > 0);
    assert.ok(slide.headlineAccent.length > 0);
    assert.ok(slide.description.length > 0);
    assert.ok(slide.primaryCta.href.length > 0);
    assert.ok(slide.secondaryCta.href.length > 0);
    assert.ok(slide.media.src.startsWith('/assets/') || slide.media.src.startsWith('/src/assets/'));
  }
});

test('wrapSlideIndex wraps cleanly in both directions', () => {
  assert.equal(wrapSlideIndex(0, 3), 0);
  assert.equal(wrapSlideIndex(2, 3), 2);
  assert.equal(wrapSlideIndex(3, 3), 0);
  assert.equal(wrapSlideIndex(-1, 3), 2);
  assert.equal(wrapSlideIndex(-4, 3), 2);
  assert.equal(wrapSlideIndex(2, 0), 0);
});

test('shouldAutoAdvanceHero pauses for reduced motion, hover, focus, or manual pause', () => {
  assert.equal(
    shouldAutoAdvanceHero({
      isPlaying: true,
      isHovered: false,
      isFocusedWithin: false,
      prefersReducedMotion: false,
      totalSlides: 4,
    }),
    true,
  );
  assert.equal(
    shouldAutoAdvanceHero({
      isPlaying: true,
      isHovered: false,
      isFocusedWithin: false,
      prefersReducedMotion: true,
      totalSlides: 4,
    }),
    false,
  );
  assert.equal(
    shouldAutoAdvanceHero({
      isPlaying: true,
      isHovered: true,
      isFocusedWithin: false,
      prefersReducedMotion: false,
      totalSlides: 4,
    }),
    false,
  );
  assert.equal(
    shouldAutoAdvanceHero({
      isPlaying: true,
      isHovered: false,
      isFocusedWithin: true,
      prefersReducedMotion: false,
      totalSlides: 4,
    }),
    false,
  );
  assert.equal(
    shouldAutoAdvanceHero({
      isPlaying: false,
      isHovered: false,
      isFocusedWithin: false,
      prefersReducedMotion: false,
      totalSlides: 4,
    }),
    false,
  );
});
