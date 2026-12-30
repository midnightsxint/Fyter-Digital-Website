import { measure } from '../../lib/measurement';
import { useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES, wrapSlideIndex } from '../../lib/heroSlides';
import { Link } from '../../lib/router';

export function HomeHero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const activeSlide = HERO_SLIDES[activeIndex];

  function selectSlide(next: number, focusTab = false) {
    const index = wrapSlideIndex(next, HERO_SLIDES.length);
    const slide = HERO_SLIDES[index];
    if (index !== activeIndex) measure('division_selected', slide.id);
    setActiveIndex(index);
    if (focusTab) tabs.current[index]?.focus();
    // Swipes and the photo controls change content without focusing the selected tab.
    setAnnouncement(focusTab ? '' : `${slide.shortLabel}. ${slide.headlineTop} ${slide.headlineAccent}`);
  }

  function handleTabKey(event: KeyboardEvent<HTMLDivElement>) {
    let index: number;
    switch (event.key) {
      case 'ArrowRight': index = activeIndex + 1; break;
      case 'ArrowLeft': index = activeIndex - 1; break;
      case 'Home': index = 0; break;
      case 'End': index = HERO_SLIDES.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectSlide(index, true);
  }

  function handleTouchEnd(event: TouchEvent<HTMLElement>) {
    const start = touchStart.current;
    const end = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !end) return;
    const dx = end.clientX - start.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(end.clientY - start.y) * 1.5) {
      selectSlide(activeIndex + (dx < 0 ? 1 : -1));
    }
  }

  return (
    <section
      aria-label="FYTER Digital divisions"
      className="fy-sys-hero fy-hero-carousel border-b border-[var(--hairline)]"
      onTouchStart={({ touches }) => {
        touchStart.current = touches.length === 1
          ? { x: touches[0].clientX, y: touches[0].clientY }
          : null;
      }}
      onTouchCancel={() => { touchStart.current = null; }}
      onTouchEnd={handleTouchEnd}
    >
      <div className="container-fyter py-6 sm:py-10 min-[901px]:py-14">
        <div className="max-w-[600px] min-[901px]:max-w-[43%]">
          <div
            role="tablist"
            aria-label="Choose a division"
            className="flex justify-between gap-2 sm:gap-3"
            onKeyDown={handleTabKey}
          >
            {HERO_SLIDES.map((slide, index) => {
              const selected = index === activeIndex;
              return (
                <button
                  key={slide.id}
                  id={`hero-tab-${slide.id}`}
                  ref={(tab) => { tabs.current[index] = tab; }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`hero-panel-${slide.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectSlide(index, true)}
                  className={`fy-hero-tab min-h-11! flex-auto justify-center px-0! text-[clamp(0.75rem,3.45vw,0.9375rem)] font-semibold ${selected ? 'is-active' : ''}`}
                >
                  <span aria-hidden="true" className="hidden min-[450px]:inline font-mono text-xs font-normal">0{index + 1}</span>
                  {slide.shortLabel}
                  <span className="fy-hero-tab-track" aria-hidden="true">
                    {selected && <span className="fy-hero-tab-fill is-active" />}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Stacking the panels keeps the image and the next section stable between selections. */}
          <div className="mt-7 grid sm:mt-10">
            {HERO_SLIDES.map((slide, index) => {
              const selected = index === activeIndex;
              const Heading = selected ? 'h1' : 'span';
              return (
                <div
                  key={slide.id}
                  role="tabpanel"
                  id={`hero-panel-${slide.id}`}
                  aria-labelledby={`hero-tab-${slide.id}`}
                  inert={!selected}
                  tabIndex={selected ? 0 : -1}
                  className={`col-start-1 row-start-1 ${selected ? '' : 'invisible'}`}
                >
                  <Heading className="fy-hero-title block text-[clamp(1.75rem,8.9vw,3.25rem)] min-[901px]:text-[clamp(2.2rem,3.8vw,3.25rem)] font-bold tracking-[-0.045em] leading-[1.07]">
                    {slide.headlineTop}{' '}
                    <span className="fy-hero-accent block">{slide.headlineAccent}</span>
                  </Heading>
                  <p className="fy-hero-desc mt-4 sm:mt-6 text-base sm:text-lg leading-[1.55] max-w-[480px] text-pretty">
                    {slide.description}
                  </p>
                  <div className="mt-5 sm:mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-6">
                    <Link
                      to={slide.primaryCta.href}
                      onClick={() => measure('proposal_click', slide.id)}
                      className="fy-hero-btn-primary inline-flex min-h-12 items-center gap-2 rounded-lg px-3 sm:px-5 text-sm sm:text-[15px] font-bold transition-colors"
                    >
                      {slide.primaryCta.label}
                      <ArrowRight size={17} aria-hidden="true" className="max-[370px]:hidden" />
                    </Link>
                    <Link
                      to={slide.secondaryCta.href}
                      className="fy-hero-btn-secondary inline-flex min-h-11 items-center gap-1.5 text-sm sm:text-[15px] font-bold hover:underline underline-offset-4"
                    >
                      {slide.secondaryCta.label}
                      <ArrowRight size={16} aria-hidden="true" className="max-[370px]:hidden" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <p className="sr-only" role="status">{announcement}</p>
      </div>

      <div className="fy-hero-media-deck">
        <div className="fy-hero-slash" />
        <div className="fy-hero-media-clip">
          <div className="fy-hero-slide-photo is-active">
            <img
              src={activeSlide.media.src}
              srcSet={activeSlide.media.srcSet}
              sizes={activeSlide.media.sizes}
              width={activeSlide.media.width}
              height={activeSlide.media.height}
              alt=""
              fetchPriority="high"
              decoding="async"
              className={activeSlide.mediaPosition}
            />
          </div>
        </div>
        <div className="pointer-events-auto absolute z-10 right-4 bottom-4 sm:right-8 sm:bottom-8 flex gap-2">
          <button
            type="button"
            onClick={() => selectSlide(activeIndex - 1)}
            aria-label="Previous division"
            className="fy-hero-ctrl size-11! shadow-md"
          >
            <ChevronLeft size={19} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => selectSlide(activeIndex + 1)}
            aria-label="Next division"
            className="fy-hero-ctrl size-11! shadow-md"
          >
            <ChevronRight size={19} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
