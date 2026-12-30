import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SITE_MEDIA } from '../../config/media';
import { Link } from '../../lib/router';
import { SCENE_CAPTURES, type SceneCaptureId } from './ProductSceneModal';

interface BusinessSceneProps {
  onOpenModal: (id: SceneCaptureId, trigger: HTMLElement | null) => void;
}

export function BusinessScene({ onOpenModal }: BusinessSceneProps) {
  const [state, setState] = useState<'estimate' | 'summary'>('estimate');
  const enlargeBtnRef = useRef<HTMLButtonElement>(null);
  const activeCapture = SCENE_CAPTURES[state];
  const photo = SITE_MEDIA.p99DesktopLaptop;

  return (
    <section
      id="business"
      aria-labelledby="business-heading"
      className="relative overflow-hidden border-b border-[var(--hairline)] bg-[var(--paper)] text-[var(--text)]"
    >
      {/* Desktop full-bleed background photograph — clean, unboxed FYTER desk laptop */}
      <div className="hidden lg:block pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src={photo.src}
          width={photo.width}
          height={photo.height}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[74%_50%]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, var(--paper) 0%, color-mix(in srgb, var(--paper) 94%, transparent) 30%, color-mix(in srgb, var(--paper) 55%, transparent) 46%, transparent 62%)',
          }}
        />
      </div>

      <div className="container-fyter relative z-10 py-12 sm:py-16 lg:py-24">
        <article className="lg:w-[43%] space-y-4">
          <p className="fy-sys-over">Commercial · FYTER Digital</p>
          <h2
            id="business-heading"
            className="text-[clamp(2rem,3.6vw,3.5rem)] font-bold tracking-[-0.045em] leading-[1.06] text-[var(--text)] [text-wrap:balance]"
          >
            Start the job with
            <br />
            <span className="text-[var(--primary-text)]">the right details.</span>
          </h2>
          <p className="text-[16px] sm:text-[18px] leading-[1.58] text-[var(--secondary)] max-w-[440px]">
            A customer picks the service, describes the issue, and selects a preferred visit window. Clear mobile intake
            built to eliminate missed phone details.
          </p>

          <div className="fy-sys-controls pt-2" role="group" aria-label="Commercial sample request screen state">
            <button
              type="button"
              aria-pressed={state === 'estimate'}
              onClick={() => setState('estimate')}
            >
              Customer view
            </button>
            <button
              type="button"
              aria-pressed={state === 'summary'}
              onClick={() => setState('summary')}
            >
              Request summary
            </button>
          </div>

          <p className="text-xs leading-relaxed text-[var(--secondary)] max-w-[420px]" aria-live="polite">
            {activeCapture.description}
          </p>

          <div className="pt-1">
            <button
              ref={enlargeBtnRef}
              type="button"
              onClick={() => onOpenModal(state, enlargeBtnRef.current)}
              className="fy-clean-btn inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-bold text-[var(--primary-text)] hover:underline underline-offset-4 cursor-pointer"
            >
              <span>See the request flow</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-[13.5px] font-semibold">
            <Link to="/demo/service" className="text-[var(--text)] hover:text-[var(--primary-text)] hover:underline underline-offset-4">
              Try interactive demo →
            </Link>
            <Link
              to="/work/service-estimate"
              className="text-[var(--text)] hover:text-[var(--primary-text)] hover:underline underline-offset-4"
            >
              Case study →
            </Link>
            <Link
              to="/proposal?division=commercial&service=automation&tier=growth"
              className="text-[var(--primary-text)] hover:underline underline-offset-4"
            >
              Scope automation →
            </Link>
          </div>
        </article>
      </div>

      {/* Mobile & tablet edge-to-edge full uncropped photograph — zero clipping, zero empty gaps */}
      <button
        type="button"
        onClick={() => onOpenModal(state, enlargeBtnRef.current)}
        aria-label="Inspect the commercial sample request screen"
        className="lg:hidden block w-full overflow-hidden bg-[#e8e4df] cursor-zoom-in p-0 border-0"
      >
        <img
          src={photo.src}
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="block w-full aspect-[3/2] object-cover object-center"
        />
      </button>
    </section>
  );
}
