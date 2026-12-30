import {
  ArrowRight,
  Eye,
  FileText,
  KeyRound,
  Layers,
  LifeBuoy,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { triggerCapabilityStatement } from '../BuyerDialogs';
import { COMPANY } from '../../config/company';
import { SITE_MEDIA } from '../../config/media';
import { Link } from '../../lib/router';

const INFRASTRUCTURE_SCENES = [
  {
    title: 'Front-desk intake',
    detail: 'Structured request forms and clearer next steps at service counters.',
    media: SITE_MEDIA.p05GovServiceDesk,
  },
  {
    title: 'Mobile tasks & QR links',
    detail: 'Stable destination pages for hours, updates and local directions.',
    media: SITE_MEDIA.p06GovResidentPhone,
  },
  {
    title: 'Floor & branch tablets',
    detail: 'Shared operating views for staff managing multi-location checks.',
    media: SITE_MEDIA.p04EnterpriseTablet,
  },
  {
    title: 'Staff publishing desks',
    detail: 'Role-scoped editing workflows for notices, agendas and schedules.',
    media: SITE_MEDIA.p07GovStaffWorkstation,
  },
  {
    title: 'Accessible everyday use',
    detail: 'Keyboard, zoom and screen-reader paths designed from the start.',
    media: SITE_MEDIA.p08GovAccessibilityLaptop,
  },
] as const;

const TRUST_ITEMS = [
  {
    icon: Users,
    title: 'Founder-led delivery',
    detail: 'Direct work with Michael Bardsley & Stefan Dann.',
  },
  {
    icon: Eye,
    title: 'Accessibility focused',
    detail: 'Keyboard, zoom and WCAG 2.2 AA engineering objective.',
  },
  {
    icon: KeyRound,
    title: 'Ownership & portability',
    detail: 'You keep domains, content exports and account access.',
  },
  {
    icon: ShieldCheck,
    title: 'Security practices',
    detail: 'HTTPS/TLS, headers, validation and staged releases.',
  },
  {
    icon: LifeBuoy,
    title: 'Ongoing support',
    detail: 'Optional maintenance plans separated from build scope.',
  },
] as const;

export function InfrastructureAndClosing() {
  return (
    <>
      {/* Real-world digital infrastructure connected to everyday operations */}
      <section
        id="infrastructure"
        aria-labelledby="infrastructure-heading"
        className="bg-[var(--wash)] border-b border-[var(--hairline)] py-12 sm:py-16 lg:py-20"
      >
        <div className="container-fyter space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--primary-text)]">
                Everyday operations
              </p>
              <h2
                id="infrastructure-heading"
                className="text-[clamp(1.75rem,2.8vw,2.3rem)] font-extrabold tracking-[-0.03em] leading-[1.12] text-[var(--text)]"
              >
                Digital infrastructure built for real counters, phones and teams.
              </h2>
              <p className="text-[15px] leading-[1.6] text-[var(--secondary)]">
                Websites work best when they connect cleanly to the devices and workflows people rely on every day.
              </p>
            </div>
            <p className="text-xs text-[var(--secondary)] max-w-[36ch]">
              Illustrative scenes. Physical signage, menu boards and in-store TV hardware are scoped separately from web
              builds.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {INFRASTRUCTURE_SCENES.map(({ title, detail, media }) => (
              <figure
                key={title}
                className="flex flex-col overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--card-surface)]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#071b3a]">
                  <img
                    src={media.src}
                    srcSet={media.srcSet}
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 260px"
                    alt={media.alt}
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <figcaption className="flex-1 p-4 space-y-1">
                  <h3 className="text-sm font-bold text-[var(--text)]">{title}</h3>
                  <p className="text-xs leading-[1.5] text-[var(--secondary)]">{detail}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Clean 5-item trust & company identity strip echoing the original mockup */}
      <section
        id="trust"
        aria-label="How FYTER Digital works"
        className="bg-[var(--paper)] border-b border-[var(--hairline)] py-8 sm:py-10"
      >
        <div className="container-fyter space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0 lg:divide-x lg:divide-[var(--hairline)]">
            {TRUST_ITEMS.map(({ icon: Icon, title, detail }) => (
              <div key={title} className="flex items-start gap-3 lg:px-5 lg:first:pl-0 lg:last:pr-0">
                <Icon
                  size={20}
                  strokeWidth={1.85}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[var(--primary-text)]"
                />
                <div className="space-y-0.5">
                  <h3 className="text-[13.5px] font-bold text-[var(--text)] leading-snug">{title}</h3>
                  <p className="text-xs text-[var(--secondary)] leading-snug">{detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[var(--hairline)] text-xs sm:text-[13px]">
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
                  <span>Capability Statement</span>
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

      {/* Bold deep navy-to-blue final conversion banner echoing the mockup */}
      <section aria-labelledby="closing-banner-heading" className="bg-[var(--paper)] py-10 sm:py-14">
        <div className="container-fyter">
          <div
            className="fy-closing-band on-dark relative overflow-hidden rounded-2xl px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14 text-white shadow-[0_24px_60px_-28px_rgba(7,27,58,0.55)]"
            style={{
              background: 'linear-gradient(115deg, #071b3a 0%, #073899 58%, #0755e9 100%)',
            }}
          >
            {/* Subtle FYTER emblem watermark on far right */}
            <img
              src="/assets/aistudio/fyter-emblem-closing.webp"
              alt=""
              aria-hidden="true"
              decoding="async"
              className="pointer-events-none select-none absolute -right-10 sm:right-2 -bottom-10 sm:-bottom-8 h-48 sm:h-60 w-auto opacity-[0.18]"
              style={{ mixBlendMode: 'lighten' }}
            />

            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl space-y-2.5">
                <h2
                  id="closing-banner-heading"
                  className="text-[clamp(1.8rem,3vw,2.45rem)] font-extrabold tracking-[-0.03em] leading-[1.1] text-white"
                >
                  Let&rsquo;s Build What&rsquo;s Next.
                </h2>
                <p className="text-[15.5px] sm:text-base leading-[1.55] text-[#dce9ff]">
                  Tell us what your business, community or organization needs to accomplish.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0">
                <Link
                  to="/proposal"
                  className="fy-clean-btn inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-white px-6 text-[15px] font-bold text-[#071b3a] transition-colors hover:bg-[#edf4ff]"
                >
                  <span>Request a Proposal</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link
                  to="/audit"
                  className="fy-clean-btn inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/55 bg-white/10 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <span>Get a Website Audit</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
