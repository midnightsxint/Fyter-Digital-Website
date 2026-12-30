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

  return (
    <section
      id="business"
      aria-labelledby="business-heading"
      className="fy-sys-band fy-sys-business border-b border-[var(--hairline)]"
    >
      <div className="container-fyter relative z-10 py-12 sm:py-16 lg:py-[104px] pointer-events-none">
        <article className="pointer-events-auto relative z-20 lg:w-[40%] space-y-4">
          <p className="fy-sys-over">Commercial · Sample request</p>
          <h2
            id="business-heading"
            className="text-[clamp(2rem,3.6vw,3.5rem)] font-bold tracking-[-0.045em] leading-[1.06] text-[var(--text)]"
          >
            Start the job with
            <br />
            <span className="text-[var(--primary-text)]">the right details.</span>
          </h2>
          <p className="text-[16px] sm:text-[18px] leading-[1.55] text-[var(--secondary)] max-w-[420px]">
            A customer picks the appliance, describes the problem and chooses a preferred visit window. See what the
            repair team would receive.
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

      {/* Exact desk.webp laptop scene + screen coordinate overlay */}
      <div
        className="fy-sys-scene"
        aria-hidden="true"
        onClick={() => onOpenModal(state, enlargeBtnRef.current)}
      >
        <div
          className="fy-sys-world-desk"
          style={{
            backgroundImage: `url('${SITE_MEDIA.deskScene.src}')`,
            backgroundPosition: 'center',
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <img
            src={activeCapture.src}
            alt=""
            loading="eager"
            decoding="sync"
            className="fy-sys-screen-overlay"
          />
        </div>
      </div>
    </section>
  );
}
