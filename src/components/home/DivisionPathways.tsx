import { ArrowRight, Landmark, Layers, Store } from 'lucide-react';
import { Link } from '../../lib/router';

const DIVISIONS = [
  {
    id: 'commercial',
    name: 'Commercial',
    icon: Store,
    copy: 'Help customers find your services and request a quote.',
    cta: 'Explore commercial',
    to: '/commercial',
  },
  {
    id: 'government',
    name: 'Government',
    icon: Landmark,
    copy: 'Make town records easy to find and notices easy to publish.',
    cta: 'Explore government',
    to: '/government',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    icon: Layers,
    copy: 'Keep hours, listings and digital displays consistent across locations.',
    cta: 'Explore enterprise',
    to: '/enterprise',
  },
] as const;

const DIRECT_TASKS = [
  { label: 'Request a quote', to: '/demo/service' },
  { label: 'Find an agenda', to: '/demo/municipal?view=meetings' },
  { label: 'Review a notice', to: '/demo/municipal?view=publishing' },
  { label: 'Check a location', to: '/enterprise#owner-preview' },
] as const;

export function DivisionPathways() {
  return (
    <section
      id="audiences"
      aria-label="FYTER Digital divisions and quick system links"
      className="bg-[var(--paper)] border-b border-[var(--hairline)]"
    >
      {/* Open horizontal row divided by fine vertical lines — no boxes, no repeated photos */}
      <div className="container-fyter py-6 md:py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 md:divide-x divide-y md:divide-y-0 divide-[var(--hairline)]">
          {DIVISIONS.map(({ id, name, icon: Icon, copy, cta, to }) => (
            <div
              key={id}
              className="py-6 first:pt-2 last:pb-2 md:py-0 md:first:pt-0 md:last:pb-0 md:px-8 lg:px-10 md:first:pl-0 md:last:pr-0 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3">
                  <Icon
                    size={28}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="shrink-0 text-[var(--primary-text)]"
                  />
                  <h2 className="text-[22px] lg:text-[25px] font-bold tracking-[-0.03em] text-[var(--text)]">
                    {name}
                  </h2>
                </div>
                <p className="mt-3 text-[15px] leading-[1.55] text-[var(--secondary)] max-w-[310px]">
                  {copy}
                </p>
              </div>
              <Link
                to={to}
                className="mt-4 inline-flex min-h-[40px] items-center gap-2 text-[14.5px] font-bold text-[var(--primary-text)] hover:underline underline-offset-4 w-fit"
              >
                <span>{cta}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>

        {/* Quiet inline navigation strip — preserves all 4 direct task links + all 7 services link */}
        <div
          id="try-the-work"
          className="mt-8 md:mt-11 pt-5 border-t border-[var(--hairline)] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--secondary)]">
              Try a workflow
            </span>
            {DIRECT_TASKS.map((task) => (
              <Link
                key={task.to}
                to={task.to}
                className="inline-flex min-h-[36px] items-center gap-1 text-[14px] font-bold text-[var(--primary-text)] hover:underline underline-offset-4"
              >
                <span>{task.label}</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13.5px]">
            <a href="#owner" className="font-semibold text-[var(--text)] hover:text-[var(--primary-text)] hover:underline underline-offset-4">
              Owner scene
            </a>
            <a href="#town" className="font-semibold text-[var(--text)] hover:text-[var(--primary-text)] hover:underline underline-offset-4">
              Town scene
            </a>
            <a href="#business" className="font-semibold text-[var(--text)] hover:text-[var(--primary-text)] hover:underline underline-offset-4">
              Request scene
            </a>
            <Link
              to="/services"
              className="font-semibold text-[var(--primary-text)] hover:underline underline-offset-4"
            >
              All 7 services →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
