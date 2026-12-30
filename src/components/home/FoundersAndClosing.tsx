import { ArrowRight, Mail, Phone } from 'lucide-react';
import { COMPANY } from '../../config/company';
import { SITE_MEDIA } from '../../config/media';
import { Link } from '../../lib/router';

export function AgencyProofBand() {
  const studio = SITE_MEDIA.foundersStrategyTable;

  return (
    <section
      id="founders-studio"
      aria-labelledby="founders-studio-heading"
      className="bg-[var(--wash)] border-b border-[var(--hairline)] py-14 sm:py-16 lg:py-24"
    >
      <div className="container-fyter space-y-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Greenville studio & founder accountability copy */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--primary-text)]">
                Leadership · {COMPANY.locationShort}
              </p>
              <h2
                id="founders-studio-heading"
                className="text-[clamp(1.85rem,3.1vw,2.75rem)] font-bold tracking-[-0.035em] leading-[1.09] text-[var(--text)] [text-wrap:balance]"
              >
                Direct work with the people who build it.
              </h2>
              <p className="text-[15.5px] sm:text-[16.5px] leading-[1.65] text-[var(--secondary)] max-w-[46ch]">
                No revolving account desk or hidden subcontractors. Every commercial website, municipal portal, and
                multi-location system is scoped, engineered, and handed off directly by {COMPANY.founder}.
              </p>
            </div>

            {/* Founder portrait slots — automatically swap to real <img> when COMPANY.coFounders[].portrait is set */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[var(--hairline)]">
              {COMPANY.coFounders.map((person) => (
                <div
                  key={person.initials}
                  className="flex items-center gap-3.5 pt-2"
                >
                  {person.portrait ? (
                    <img
                      src={person.portrait.src}
                      alt={person.portrait.alt}
                      width={56}
                      height={56}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 shrink-0 rounded-lg object-cover object-top"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#071b3a] font-mono text-sm font-semibold tracking-[0.04em] text-white"
                    >
                      {person.initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-bold text-[var(--text)]">{person.name}</p>
                    <p className="text-xs text-[var(--secondary)]">{person.role}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold">
              <Link
                to="/about"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-[var(--primary-text)] hover:underline underline-offset-4"
              >
                <span>Meet the founders &amp; story</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                to="/work"
                className="inline-flex min-h-[40px] items-center text-[var(--text)] hover:text-[var(--primary-text)] hover:underline underline-offset-4"
              >
                Inspect selected work →
              </Link>
            </div>
          </div>

          {/* Right: Editorial asymmetric studio visual frame ready for Greenville office photography */}
          <figure className="lg:col-span-7 flex flex-col overflow-hidden rounded-2xl bg-[var(--card-surface)] shadow-[0_20px_50px_-34px_rgba(7,27,58,0.3)]">
            <div
              className="relative flex-1 min-h-[260px] sm:min-h-[340px] overflow-hidden"
              style={{ backgroundColor: studio.fallbackBg }}
            >
              <img
                src={studio.src}
                alt={studio.alt}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <figcaption className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs text-[var(--secondary)] bg-[var(--card-surface)]">
              <span className="font-semibold text-[var(--text)]">
                {COMPANY.legalName} · {COMPANY.locationFull}
              </span>
              <span className="font-mono tracking-[0.03em]">
                Upstate SC · Nationwide by scope
              </span>
            </figcaption>
          </figure>
        </div>

        {/* Clean proof strip distinguishing interactive prototypes from future client launches */}
        <div className="grid grid-cols-1 gap-6 border-t border-[var(--hairline)] pt-8 md:grid-cols-3 md:gap-8">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--primary-text)]">
              01 · Municipal platform demo
            </p>
            <h3 className="text-base font-bold text-[var(--text)]">Alder Crossing (Interactive Demo)</h3>
            <p className="text-sm leading-relaxed text-[var(--secondary)]">
              Task-first resident portal, HTML meeting agendas, and role-scoped publishing workflows ready to test live.
            </p>
            <Link
              to="/demo/municipal"
              className="inline-flex min-h-[36px] items-center gap-1 text-sm font-semibold text-[var(--primary-text)] hover:underline underline-offset-4"
            >
              <span>Open municipal demo</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--primary-text)]">
              02 · Commercial intake demo
            </p>
            <h3 className="text-base font-bold text-[var(--text)]">Service Estimate Flow (Interactive Demo)</h3>
            <p className="text-sm leading-relaxed text-[var(--secondary)]">
              Guided conditional request intake capturing clean job details before the first dispatch phone call.
            </p>
            <Link
              to="/demo/service"
              className="inline-flex min-h-[36px] items-center gap-1 text-sm font-semibold text-[var(--primary-text)] hover:underline underline-offset-4"
            >
              <span>Open service demo</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--primary-text)]">
              03 · Production flagship
            </p>
            <h3 className="text-base font-bold text-[var(--text)]">FYTER Digital Engineering System</h3>
            <p className="text-sm leading-relaxed text-[var(--secondary)]">
              Prerendered static routes, strict security headers, five contrast-aware themes, and full WCAG focus craft.
            </p>
            <Link
              to="/work/fyter-digital"
              className="inline-flex min-h-[36px] items-center gap-1 text-sm font-semibold text-[var(--primary-text)] hover:underline underline-offset-4"
            >
              <span>Read technical notes</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ClosingConversionBand() {
  const closingVisual = SITE_MEDIA.p99GlassPartition;

  return (
    <section
      id="closing-cta"
      aria-labelledby="closing-banner-heading"
      className="bg-[var(--paper)] py-12 sm:py-16 lg:py-22"
    >
      <div className="container-fyter">
        <div
          className="fy-closing-band on-dark relative overflow-hidden rounded-2xl px-6 py-12 sm:px-10 sm:py-14 lg:px-14 lg:py-16 text-white shadow-[0_24px_60px_-28px_rgba(7,27,58,0.5)]"
          style={{
            background: '#020e22',
          }}
        >
          <img
            src={closingVisual.src}
            alt=""
            aria-hidden="true"
            decoding="async"
            loading="lazy"
            className="pointer-events-none select-none absolute inset-y-0 right-0 h-full w-full lg:w-[58%] object-cover object-[22%_42%] opacity-42"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(100deg, #020e22 0%, #06255c 46%, rgba(7, 56, 153, 0.72) 76%, rgba(2, 14, 34, 0.56) 100%)',
            }}
          />

          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#b9d8ff]">
                Commercial · Government · Enterprise
              </p>
              <h2
                id="closing-banner-heading"
                className="text-[clamp(1.85rem,3.1vw,2.6rem)] font-bold tracking-[-0.03em] leading-[1.08] text-white [text-wrap:balance]"
              >
                Let&rsquo;s build what&rsquo;s next.
              </h2>
              <p className="text-[15.5px] sm:text-base leading-[1.6] text-[#dce9ff]">
                Tell us what your business, municipality, or multi-location team needs to publish, streamline, or modernize.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm text-[#e5f0ff]">
                <a
                  href={COMPANY.phoneHref}
                  className="inline-flex min-h-[36px] items-center gap-2 font-medium hover:text-white hover:underline underline-offset-4"
                >
                  <Phone size={15} aria-hidden="true" />
                  <span className="tabular-nums">{COMPANY.phone}</span>
                </a>
                <a
                  href={`mailto:${COMPANY.email}`}
                  className="inline-flex min-h-[36px] items-center gap-2 font-medium hover:text-white hover:underline underline-offset-4"
                >
                  <Mail size={15} aria-hidden="true" />
                  <span>{COMPANY.email}</span>
                </a>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0">
              <Link
                to="/proposal"
                className="fy-clean-btn inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-white px-6 text-[15px] font-bold text-[#071b3a] transition-colors hover:bg-[#edf4ff] whitespace-nowrap"
              >
                <span>Request a Proposal</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                to="/audit"
                className="fy-clean-btn inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/50 bg-white/10 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
              >
                <span>Request a Website Review</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
