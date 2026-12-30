import { useRef } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  FileText,
  Layers,
} from 'lucide-react';
import { triggerCapabilityStatement } from '../BuyerDialogs';
import { COMPANY } from '../../config/company';
import { HOME_FAQS } from '../../content/faqs';
import { Link } from '../../lib/router';
import type { SceneCaptureId } from './ProductSceneModal';

const EXPLORE_ITEMS: readonly { id: SceneCaptureId; label: string }[] = [
  { id: 'summary', label: 'Review a repair request' },
  { id: 'document', label: 'Read a town agenda' },
  { id: 'review', label: 'Check a proposed revision' },
  { id: 'locations', label: 'Inspect a location issue' },
] as const;

interface ExploreScreensAndDiscoveryProps {
  onOpenModal: (id: SceneCaptureId, trigger: HTMLElement | null) => void;
}

export function ExploreScreensAndDiscovery({ onOpenModal }: ExploreScreensAndDiscoveryProps) {
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  return (
    <>
      {/* Exact #f5f9ff "Explore the screens." band from FYTER-Systems-1440 / 390 */}
      <section
        id="proof"
        aria-labelledby="explore-screens-heading"
        className="bg-[var(--wash)] border-b border-[var(--hairline)] py-12 sm:py-16 lg:py-[72px]"
      >
        <div className="container-fyter grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-5 space-y-3">
            <h2
              id="explore-screens-heading"
              className="text-[clamp(2rem,3.4vw,3.1rem)] font-bold tracking-[-0.045em] leading-[1.06] text-[var(--text)]"
            >
              Explore the screens.
            </h2>
            <p className="text-[16px] sm:text-[17px] leading-[1.55] text-[var(--secondary)] max-w-[360px]">
              See the details in these FYTER examples. All information shown is sample data.
            </p>
            <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
              <Link to="/work" className="text-[var(--primary-text)] hover:underline underline-offset-4">
                All projects →
              </Link>
              <Link to="/work/fyter-digital" className="text-[var(--text)] hover:text-[var(--primary-text)] hover:underline underline-offset-4">
                How this site works →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#cadae8] border-b border-[#cadae8] dark:divide-[var(--hairline)] dark:border-[var(--hairline)]">
            {EXPLORE_ITEMS.map((item) => (
              <button
                key={item.id}
                ref={(el) => {
                  btnRefs.current[item.id] = el;
                }}
                type="button"
                onClick={() => onOpenModal(item.id, btnRefs.current[item.id])}
                className="fy-clean-btn flex w-full min-h-[56px] items-center justify-between gap-4 py-4 text-left text-[17px] sm:text-[18px] font-bold text-[var(--primary-text)] hover:underline underline-offset-4 cursor-pointer"
              >
                <span>{item.label}</span>
                <ArrowUpRight size={19} aria-hidden="true" className="shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Process, ownership & trust strip */}
      <section
        id="process-and-ownership"
        aria-label="How FYTER Digital works"
        className="bg-[var(--paper)] border-b border-[var(--hairline)] py-6"
      >
        <div className="container-fyter space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link to="/process" className="font-semibold text-[var(--text)] hover:text-[var(--primary-text)]">
                Six-stage delivery process →
              </Link>
              <Link
                to="/government/procurement#evidence"
                className="font-semibold text-[var(--text)] hover:text-[var(--primary-text)]"
              >
                Procurement &amp; evidence center →
              </Link>
              <Link to="/accessibility" className="font-semibold text-[var(--text)] hover:text-[var(--primary-text)]">
                Accessibility statement →
              </Link>
              {COMPANY.capabilityPdfUrl && (
                <a
                  href={COMPANY.capabilityPdfUrl}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    triggerCapabilityStatement();
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[var(--primary-text)] hover:underline underline-offset-4 cursor-pointer"
                >
                  <FileText size={13} aria-hidden="true" />
                  <span>Capability Statement (PDF)</span>
                </a>
              )}
            </div>
            <span className="inline-flex items-center gap-1.5 text-[var(--secondary)]">
              <Layers size={13} aria-hidden="true" className="text-[var(--primary-text)]" />
              <span>{COMPANY.legalName} · {COMPANY.locationShort}</span>
            </span>
          </div>
        </div>
      </section>

      {/* Collapsible FAQ preserving every HOME_FAQS answer cleanly */}
      <section
        id="faq"
        aria-labelledby="home-faq-heading"
        className="bg-[var(--paper)] py-12 sm:py-16"
      >
        <div className="container-fyter grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-2">
            <h2
              id="home-faq-heading"
              className="text-[clamp(1.6rem,2.6vw,2.15rem)] font-bold tracking-[-0.03em] leading-[1.12] text-[var(--text)]"
            >
              Common questions
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--secondary)]">
              Straight answers on domain ownership, editing roles, scoping and trying our demos.
            </p>
            <div className="pt-1">
              <Link to="/contact" className="text-sm font-semibold text-[var(--primary-text)] hover:underline underline-offset-4">
                Ask us a question →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
            {HOME_FAQS.map((item) => (
              <details key={item.id} className="group">
                <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-left text-[15.5px] sm:text-base font-bold text-[var(--text)] hover:text-[var(--primary-text)]">
                  <span>{item.question}</span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-[var(--primary-text)] transition-transform duration-150 group-open:rotate-180"
                  />
                </summary>
                <div className="pb-5 pr-8 space-y-2 text-sm sm:text-[15px] leading-relaxed text-[var(--secondary)]">
                  <p>{item.answer}</p>
                  {item.link && (
                    <Link
                      to={item.link.path}
                      className="inline-block font-semibold text-[var(--primary-text)] hover:underline underline-offset-4"
                    >
                      {item.link.label} →
                    </Link>
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
