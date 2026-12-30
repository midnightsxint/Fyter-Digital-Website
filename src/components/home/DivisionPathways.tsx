import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Landmark,
  Layers,
  ShieldCheck,
  Store,
  UserCheck,
  Workflow,
} from 'lucide-react';
import { SITE_MEDIA } from '../../config/media';
import { Link } from '../../lib/router';

const TRUST_PILLARS = [
  { icon: UserCheck, label: 'Founder-Led Delivery' },
  { icon: Workflow, label: '6-Stage Process' },
  { icon: ShieldCheck, label: 'Security Best Practices' },
  { icon: CheckCircle2, label: 'WCAG 2.2 AA Objective' },
  { icon: KeyRound, label: 'Full Client Ownership' },
] as const;

const DIVISIONS = [
  {
    id: 'commercial',
    name: 'Commercial',
    icon: Store,
    copy: 'Help customers find your services and request a quote.',
    cta: 'Explore commercial',
    to: '/commercial',
    media: SITE_MEDIA.p10CommercialOwners,
  },
  {
    id: 'government',
    name: 'Government',
    icon: Landmark,
    copy: 'Make town records easy to find and notices easy to publish.',
    cta: 'Explore government',
    to: '/government',
    media: SITE_MEDIA.p06GovResidentPhone,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    icon: Layers,
    copy: 'Keep hours, listings and digital displays consistent across locations.',
    cta: 'Explore enterprise',
    to: '/enterprise',
    media: SITE_MEDIA.p04EnterpriseTablet,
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
      {/* Crisp 5-item agency trust strip */}
      <div className="bg-[var(--wash)] border-b border-[var(--hairline)]">
        <div className="container-fyter py-4">
          <ul className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">
            {TRUST_PILLARS.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 text-[12.5px] sm:text-[13px] font-semibold text-[var(--text)]"
              >
                <Icon size={16} aria-hidden="true" className="shrink-0 text-[var(--primary-text)]" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Open horizontal row divided by fine hairlines: 16:9 desktop images, 88×76 mobile side thumbnails */}
      <div className="container-fyter py-6 md:py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 md:-mx-6 lg:-mx-8 md:divide-x divide-y md:divide-y-0 divide-[var(--hairline)]">
          {DIVISIONS.map(({ id, name, icon: Icon, copy, cta, to, media }) => (
            <article
              key={id}
              className="py-5 first:pt-2 last:pb-2 md:py-0 md:first:pt-0 md:last:pb-0 md:px-6 lg:px-8 flex flex-row md:flex-col items-start md:items-stretch gap-4 md:gap-5 justify-start"
            >
              {/* Mobile 88×76 side thumbnail */}
              <Link
                to={to}
                tabIndex={-1}
                aria-hidden="true"
                className="md:hidden shrink-0 w-[88px] h-[76px] overflow-hidden rounded-lg border border-[var(--hairline)] bg-[var(--wash)] block mt-0.5"
              >
                <img
                  src={media.src}
                  srcSet={'srcSet' in media ? media.srcSet : undefined}
                  sizes="88px"
                  width={media.width}
                  height={media.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover ${media.objectPosition ?? 'object-center'}`}
                />
              </Link>

              {/* Desktop 16:9 photo */}
              <Link
                to={to}
                tabIndex={-1}
                aria-hidden="true"
                className="hidden md:block shrink-0 aspect-[16/9] w-full overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--wash)] group"
              >
                <img
                  src={media.src}
                  srcSet={'srcSet' in media ? media.srcSet : undefined}
                  sizes="(max-width: 1023px) 33vw, 380px"
                  width={media.width}
                  height={media.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] ${media.objectPosition ?? 'object-center'}`}
                />
              </Link>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <Icon
                      size={22}
                      strokeWidth={1.7}
                      aria-hidden="true"
                      className="shrink-0 text-[var(--primary-text)] hidden md:block"
                    />
                    <h2 className="text-[19px] md:text-[22px] lg:text-[24px] font-bold tracking-[-0.03em] leading-tight text-[var(--text)]">
                      {name}
                    </h2>
                  </div>
                  <p className="mt-1.5 md:mt-2.5 text-[14px] md:text-[15px] leading-[1.52] text-[var(--secondary)] max-w-[310px]">
                    {copy}
                  </p>
                </div>
                <Link
                  to={to}
                  className="mt-2.5 md:mt-4 inline-flex min-h-[38px] items-center gap-1.5 text-[14px] md:text-[14.5px] font-bold text-[var(--primary-text)] hover:underline underline-offset-4 w-fit"
                >
                  <span>{cta}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-4 text-[11px] text-[var(--secondary)]">
          Illustrative business, resident, and operations photography. Not client endorsements.
        </p>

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
