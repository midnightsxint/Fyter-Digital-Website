import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import {
  HERO_SLIDES,
  HERO_SLIDE_INTERVAL_MS,
  shouldAutoAdvanceHero,
  wrapSlideIndex,
} from '../../lib/heroSlides';
import { Link } from '../../lib/router';

export function HomeHero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const canAutoAdvance = shouldAutoAdvanceHero({
    isPlaying,
    isHovered,
    isFocusedWithin,
    prefersReducedMotion,
    totalSlides: HERO_SLIDES.length,
  });

  useEffect(() => {
    if (!canAutoAdvance) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => wrapSlideIndex(prev + 1, HERO_SLIDES.length));
    }, HERO_SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [canAutoAdvance]);

  const selectSlide = useCallback((nextIndex: number, announce = true) => {
    const wrapped = wrapSlideIndex(nextIndex, HERO_SLIDES.length);
    setActiveIndex(wrapped);
    if (announce) {
      const target = HERO_SLIDES[wrapped];
      setAnnouncement(`Slide ${wrapped + 1} of ${HERO_SLIDES.length}: ${target.overline}`);
    }
  }, []);

  const handleControlsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectSlide(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectSlide(activeIndex - 1);
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) > 48) {
      selectSlide(deltaX < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  const activeSlide = HERO_SLIDES[activeIndex];
  const progressActive = canAutoAdvance && !prefersReducedMotion;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="FYTER Digital featured divisions slideshow"
      aria-labelledby="home-hero-heading"
      className="fy-sys-hero fy-hero-carousel border-b border-[var(--hairline)]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onFocus={() => setIsFocusedWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusedWithin(false);
        }
      }}
    >
      {/* Background photo deck with crisp diagonal accent edge on desktop */}
      <div className="fy-hero-media-deck" aria-hidden="true">
        <div className="fy-hero-slash" />
        <div className="fy-hero-media-clip">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            const srcSet = 'srcSet' in slide.media ? slide.media.srcSet : undefined;
            const sizes = '(max-width: 900px) 100vw, 960px';
            return (
              <div
                key={slide.id}
                className={`fy-hero-slide-photo ${isActive ? 'is-active' : ''} ${
                  isActive && progressActive ? 'is-moving' : ''
                }`}
              >
                <img
                  src={slide.media.src}
                  srcSet={srcSet}
                  sizes={sizes}
                  width={slide.media.width}
                  height={slide.media.height}
                  alt=""
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  fetchPriority={idx === 0 ? 'high' : undefined}
                  referrerPolicy="no-referrer"
                  className={slide.mediaPosition}
                />
              </div>
            );
          })}
        </div>
        {activeSlide.media.note && (
          <p className="fy-hero-photo-note hidden lg:block">{activeSlide.media.note}</p>
        )}
      </div>

      {/* Stacked content stage — reserves exact height for zero layout shift */}
      <div className="container-fyter relative z-10 pt-10 pb-6 sm:pt-14 sm:pb-8 lg:pt-[76px] lg:pb-10">
        <div className="grid max-w-[560px]">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            const HeadingTag = idx === 0 ? 'h1' : 'h2';
            const linkTabIndex = isActive ? undefined : -1;

            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${HERO_SLIDES.length}: ${slide.shortLabel}`}
                aria-hidden={!isActive}
                className={`col-start-1 row-start-1 fy-hero-copy ${isActive ? 'is-active' : ''}`}
              >
                <p className="fy-sys-over">{slide.overline}</p>
                <HeadingTag
                  id={idx === 0 ? 'home-hero-heading' : undefined}
                  className="fy-hero-title mt-4 sm:mt-5 text-[clamp(2rem,3.1vw,2.95rem)] font-bold tracking-[-0.044em] leading-[1.07]"
                >
                  {slide.headlineTop}
                  <br />
                  <span className="fy-hero-accent">{slide.headlineAccent}</span>
                </HeadingTag>
                <p className="fy-hero-desc mt-4 sm:mt-5 text-[15.5px] sm:text-[18px] lg:text-[19px] leading-[1.56] max-w-[490px]">
                  {slide.description}
                </p>
                <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-4 sm:gap-6">
                  {slide.primaryCta.isHash ? (
                    <a
                      href={slide.primaryCta.href}
                      tabIndex={linkTabIndex}
                      className="fy-hero-btn-primary inline-flex min-h-[48px] items-center gap-2 rounded-lg px-5 text-[15px] font-bold transition-colors"
                    >
                      <span>{slide.primaryCta.label}</span>
                      <ArrowRight size={17} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      to={slide.primaryCta.href}
                      tabIndex={linkTabIndex}
                      className="fy-hero-btn-primary inline-flex min-h-[48px] items-center gap-2 rounded-lg px-5 text-[15px] font-bold transition-colors"
                    >
                      <span>{slide.primaryCta.label}</span>
                      <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                  )}
                  {slide.secondaryCta.isHash ? (
                    <a
                      href={slide.secondaryCta.href}
                      tabIndex={linkTabIndex}
                      className="fy-hero-btn-secondary inline-flex min-h-[44px] items-center gap-2 text-[15px] font-bold hover:underline underline-offset-4"
                    >
                      <span>{slide.secondaryCta.label}</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      to={slide.secondaryCta.href}
                      tabIndex={linkTabIndex}
                      className="fy-hero-btn-secondary inline-flex min-h-[44px] items-center gap-2 text-[15px] font-bold hover:underline underline-offset-4"
                    >
                      <span>{slide.secondaryCta.label}</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Slideshow navigation bar */}
        <div
          className="mt-8 sm:mt-10 pt-4 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-3 max-w-[560px]"
          onKeyDown={handleControlsKeyDown}
        >
          <div className="flex items-center gap-1.5 sm:gap-4" role="tablist" aria-label="Choose a hero slide">
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show slide ${idx + 1}: ${slide.shortLabel}`}
                  onClick={() => selectSlide(idx)}
                  className={`fy-hero-tab ${isActive ? 'is-active' : ''}`}
                >
                  <span className="font-mono text-[11px] opacity-80">0{idx + 1}</span>
                  <span className="hidden sm:inline text-[12.5px] font-semibold">{slide.shortLabel}</span>
                  <span className="fy-hero-tab-track" aria-hidden="true">
                    <span
                      key={isActive ? `${slide.id}-${progressActive ? 'run' : 'idle'}` : `${slide.id}-off`}
                      className={`fy-hero-tab-fill ${isActive ? 'is-active' : ''} ${
                        isActive && progressActive ? 'is-running' : ''
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Slideshow controls">
            <button
              type="button"
              onClick={() => selectSlide(activeIndex - 1)}
              aria-label="Previous slide"
              className="fy-hero-ctrl"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-pressed={!isPlaying}
              aria-label={isPlaying && !prefersReducedMotion ? 'Pause slideshow' : 'Play slideshow'}
              className="fy-hero-ctrl"
            >
              {isPlaying && !prefersReducedMotion ? (
                <Pause size={15} aria-hidden="true" />
              ) : (
                <Play size={15} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => selectSlide(activeIndex + 1)}
              aria-label="Next slide"
              className="fy-hero-ctrl"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {announcement}
        </p>
      </div>

      {/* Mobile photo note sits right below the stacked photo */}
      {activeSlide.media.note && (
        <p className="lg:hidden order-3 px-4 py-2 text-[11px] text-[var(--secondary)] bg-[var(--wash)] border-t border-[var(--hairline)]">
          {activeSlide.media.note}
        </p>
      )}
    </section>
  );
}
