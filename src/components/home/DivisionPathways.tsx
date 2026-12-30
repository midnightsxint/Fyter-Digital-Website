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
    copy: 'Websites, estimate requests, and local visibility fundamentals built to turn searches into qualified jobs.',
    cta: 'Explore commercial',
    to: '/commercial',
    media: SITE_MEDIA.p18WorkshopLaptop,
  },
  {
    id: 'government',
    name: 'Government',
    icon: Landmark,
    copy: 'Searchable town records, readable HTML agendas, and staff publishing workflows built toward WCAG 2.2 AA.',
    cta: 'Explore government',
    to: '/government',
    media: SITE_MEDIA.p05GovServiceDesk,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    icon: Layers,
    copy: 'Shared templates, branch-level hours, and owner oversight workflows designed for multi-location teams.',
    cta: 'Explore enterprise',
    to: '/enterprise',
    media: SITE_MEDIA.p99BriefingRoom,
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
      aria-label="FYTER Digital positioning, divisions and quick system links"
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

      {/* Company positioning intro + open three-division visual showcase */}
      <div className="container-fyter py-10 sm:py-14 lg:py-18 space-y-10">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 space-y-2.5">
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--primary-text)]">
              Greenville, SC · Engineered digital infrastructure
            </p>
            <h2 className="text-[clamp(1.85rem,3.1vw,2.6rem)] font-bold tracking-[-0.035em] leading-[1.09] text-[var(--text)] [text-wrap:balance]">
              Three divisions. One disciplined standard.
            </h2>
          </div>
          <p className="lg:col-span-5 text-[15.5px] leading-[1.6] text-[var(--secondary)]">
            Every website, civic portal, and multi-location system is scoped directly with the founders—structured for clear ownership, accessibility, and practical day-to-day maintenance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-7 lg:gap-9">
          {DIVISIONS.map(({ id, name, icon: Icon, copy, cta, to, media }) => (
            <article key={id} className="flex flex-col gap-4 group">
              <Link
                to={to}
                tabIndex={-1}
                aria-hidden="true"
                className="block shrink-0 aspect-[16/10] w-full overflow-hidden rounded-xl bg-[var(--wash)]"
              >
                <img
                  src={media.src}
                  srcSet={'srcSet' in media ? media.srcSet : undefined}
                  sizes="(max-width: 767px) 100vw, (max-width: 1023px) 33vw, 400px"
                  width={media.width}
                  height={media.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${'objectPosition' in media && media.objectPosition ? media.objectPosition : 'object-center'}`}
                />
              </Link>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <Icon
                      size={20}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className="shrink-0 text-[var(--primary-text)]"
                    />
                    <h3 className="text-[21px] lg:text-[23px] font-bold tracking-[-0.03em] leading-tight text-[var(--text)]">
                      {name}
                    </h3>
                  </div>
                  <p className="text-[14.5px] sm:text-[15px] leading-[1.58] text-[var(--secondary)]">
                    {copy}
                  </p>
                </div>
                <Link
                  to={to}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-[14.5px] font-bold text-[var(--primary-text)] hover:underline underline-offset-4 w-fit"
                >
                  <span>{cta}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <p className="text-[11.5px] text-[var(--secondary)]">
          Illustrative workspace, service-desk, and branding visuals. Not client locations or endorsements.
        </p>

        {/* Quiet inline navigation strip — preserves all 4 direct task links + all 7 services link */}
        <div
          id="try-the-work"
          className="pt-6 border-t border-[var(--hairline)] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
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

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px]">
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
