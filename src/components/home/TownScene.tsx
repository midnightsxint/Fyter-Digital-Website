import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SITE_MEDIA } from '../../config/media';
import { Link } from '../../lib/router';
import { SCENE_CAPTURES, type SceneCaptureId } from './ProductSceneModal';

type TownState = 'resident' | 'staff' | 'review' | 'document';

const TOWN_TABS: readonly { id: TownState; label: string }[] = [
  { id: 'resident', label: 'Resident' },
  { id: 'staff', label: 'Staff' },
  { id: 'review', label: 'Review' },
  { id: 'document', label: 'Agenda' },
] as const;

interface TownSceneProps {
  onOpenModal: (id: SceneCaptureId, trigger: HTMLElement | null) => void;
}

export function TownScene({ onOpenModal }: TownSceneProps) {
  const [state, setState] = useState<TownState>('resident');
  const enlargeBtnRef = useRef<HTMLButtonElement>(null);
  const activeCapture = SCENE_CAPTURES[state];

  return (
    <section
      id="town"
      aria-labelledby="town-heading"
      className="fy-sys-band fy-sys-town border-b border-[var(--hairline)]"
    >
      <div className="container-fyter py-12 sm:py-16 lg:py-[104px]">
        <div className="flex flex-col-reverse gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-[6%]">
          {/* Left: tilted tablet bezel + agenda paper inset shown only on Resident state */}
          <button
            type="button"
            className="lg:w-[55%] pb-6 lg:pb-0"
            aria-label={`Enlarge ${activeCapture.title}`}
            onClick={(event) => onOpenModal(state, event.currentTarget)}
          >
            <span className="fy-sys-monitor block">
              <img
                width={1200}
                height={750}
                src={activeCapture.src}
                alt={activeCapture.alt}
                loading="lazy"
                decoding="async"
                className="fy-sys-monitor-img"
              />
              {state === 'resident' && (
                <span className="fy-sys-paper-inset" aria-hidden="true">
                  <img
                    src={SITE_MEDIA.screenDocument.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </span>
              )}
            </span>
          </button>

          {/* Right: concise municipal narrative & controls */}
          <article className="lg:w-[39%] space-y-4">
            <p className="fy-sys-over">Alder Crossing · Fictional town</p>
            <h2
              id="town-heading"
              className="text-[clamp(2rem,3.6vw,3.5rem)] font-bold tracking-[-0.045em] leading-[1.06] text-[var(--text)]"
            >
              From the clerk&rsquo;s desk
              <br />
              <span className="text-[var(--primary-text)]">to the community.</span>
            </h2>
            <p className="text-[16px] sm:text-[18px] leading-[1.55] text-[var(--secondary)] max-w-[420px]">
              Follow a meeting agenda from staff review to the public record. Residents can read the agenda right on the
              town website.
            </p>

            <div className="fy-sys-controls pt-2" role="group" aria-label="Alder Crossing sample screen state">
              {TOWN_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={state === tab.id}
                  onClick={() => setState(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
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
                <span>View the full screen</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-[13.5px] font-semibold">
              <Link to="/demo/municipal" className="text-[var(--text)] hover:text-[var(--primary-text)] hover:underline underline-offset-4">
                Resident demo →
              </Link>
              <Link
                to="/demo/municipal?view=publishing"
                className="text-[var(--text)] hover:text-[var(--primary-text)] hover:underline underline-offset-4"
              >
                Staff publishing →
              </Link>
              <Link
                to="/government/procurement"
                className="text-[var(--text)] hover:text-[var(--primary-text)] hover:underline underline-offset-4"
              >
                Procurement →
              </Link>
              <Link
                to="/government"
                className="text-[var(--primary-text)] hover:underline underline-offset-4"
              >
                Government →
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
