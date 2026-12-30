import { useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { SITE_MEDIA } from '../../config/media';
import { Link } from '../../lib/router';
import { SCENE_CAPTURES, type SceneCaptureId } from './ProductSceneModal';

const ALL_24_MODULES = [
  {
    group: 'Owner oversight',
    items: [
      'Executive Command',
      'Store Network',
      'Live Operations',
      'ONE HOUSE Intelligence',
      'Reports & Forecasts',
      'Digital Twin',
    ],
  },
  {
    group: 'Site operations',
    items: [
      'POS & Revenue Intelligence',
      'Inventory Intelligence',
      'Digital Screen Command',
      'Launch Factory',
      'Manager Command',
      'Maintenance & Tasks',
    ],
  },
  {
    group: 'Customer experience',
    items: [
      'Local Growth Command',
      'Reputation Command',
      'Listings & Maps',
      'Customer Command',
      'Website & Domain Network',
      'ONE HOUSE Rewards',
    ],
  },
  {
    group: 'Organization',
    items: [
      'Media & Brand Vault',
      'Campaign Command',
      'Expansion Command',
      'Team Management',
      'Security Command',
      'System Settings & Integrations',
    ],
  },
] as const;

interface OneHouseSceneProps {
  onOpenModal: (id: SceneCaptureId, trigger: HTMLElement | null) => void;
}

export function OneHouseScene({ onOpenModal }: OneHouseSceneProps) {
  const [state, setState] = useState<'locations' | 'reviewed'>('locations');
  const enlargeBtnRef = useRef<HTMLButtonElement>(null);
  const activeCapture = SCENE_CAPTURES[state];

  return (
    <section
      id="owner"
      aria-labelledby="owner-heading"
      className="fy-sys-band fy-sys-owner"
    >
      <div className="container-fyter relative z-10 py-12 sm:py-16 lg:py-[104px] pointer-events-none">
        <article className="pointer-events-auto relative z-20 lg:w-[40%] space-y-4">
          <p className="fy-sys-over">ONE HOUSE · Interactive concept</p>
          <h2
            id="owner-heading"
            className="text-[clamp(2rem,3.6vw,3.5rem)] font-bold tracking-[-0.045em] leading-[1.06] text-white"
          >
            One view across
            <br />
            <span className="text-[#80cdff]">every location.</span>
          </h2>
          <p className="text-[16px] sm:text-[18px] leading-[1.55] text-[#dceafe] max-w-[420px]">
            One of Central&rsquo;s four displays shows the wrong menu. See who owns the fix and what the store manager
            needs to check.
          </p>

          <div className="fy-sys-controls pt-2" role="group" aria-label="ONE HOUSE sample screen state">
            <button
              type="button"
              aria-pressed={state === 'locations'}
              onClick={() => setState('locations')}
            >
              Flagged
            </button>
            <button
              type="button"
              aria-pressed={state === 'reviewed'}
              onClick={() => setState('reviewed')}
            >
              Reviewed
            </button>
          </div>

          <p className="text-xs leading-relaxed text-[#b7d3f5] max-w-[420px]" aria-live="polite">
            {activeCapture.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1">
            <button
              ref={enlargeBtnRef}
              type="button"
              onClick={() => onOpenModal(state, enlargeBtnRef.current)}
              className="fy-clean-btn inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-bold text-white hover:underline underline-offset-4 cursor-pointer"
            >
              <span>See the owner dashboard</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
            <Link
              to="/enterprise#owner-preview"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#80cdff] hover:text-white hover:underline underline-offset-4"
            >
              Open owner preview →
            </Link>
          </div>

          <details className="pt-2 text-xs text-[#cfe4ff] max-w-[420px] group">
            <summary className="inline-flex min-h-[40px] cursor-pointer list-none items-center gap-1.5 font-semibold text-[#b7d3f5] hover:text-white">
              <span>View 24 proposed modules</span>
              <ChevronDown size={14} className="transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="mt-3 rounded-lg border border-white/15 bg-[#071c3d]/95 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ALL_24_MODULES.map(({ group, items }) => (
                <div key={group}>
                  <p className="font-bold text-[#80cdff] mb-1.5">{group}</p>
                  <ul className="space-y-1 text-[#dceafe]">
                    {items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </article>
      </div>

      {/* Exact cafe.webp laptop scene + screen coordinate overlay */}
      <div
        className="fy-sys-scene"
        aria-hidden="true"
        onClick={() => onOpenModal(state, enlargeBtnRef.current)}
      >
        <div
          className="fy-sys-world-cafe"
          style={{
            backgroundImage: `url('${SITE_MEDIA.cafeScene.src}')`,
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
