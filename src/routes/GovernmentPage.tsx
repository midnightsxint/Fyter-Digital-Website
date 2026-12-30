import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Maximize2, X } from 'lucide-react';
import { FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { COMPANY } from '../config/company';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { buildProposalHref } from '../lib/proposalPreset';
import { Link } from '../lib/router';

interface FullscreenShot {
  src: string;
  title: string;
  alt: string;
  caption: string;
}

const ROLE_JOBS = [
  {
    role: 'Clerk',
    task: 'Draft, review and publish meeting notices or agendas with HTML alternatives.',
    linkLabel: 'Try staff publishing',
    to: '/demo/municipal?view=publishing',
  },
  {
    role: 'Town manager or city administrator',
    task: 'Review all 13 implementation stages, decision owners and launch gates.',
    linkLabel: 'Review implementation stages',
    to: '/government/procurement#implementation',
  },
  {
    role: 'IT director',
    task: 'Inspect role controls, hosting boundaries, recovery limits and exit portability.',
    linkLabel: 'Review project controls',
    to: '/government/procurement#project-controls',
  },
  {
    role: 'Communications',
    task: 'Inspect an archived exercise bulletin with expiry rules and plain-language wording.',
    linkLabel: 'View exercise bulletin',
    to: '/demo/municipal?record=bulletin-2026-10-01-flood',
  },
  {
    role: 'Elected official',
    task: 'Find upcoming meetings, agendas and past records from a phone or laptop.',
    linkLabel: 'Browse meeting records',
    to: '/demo/municipal?view=meetings',
  },
  {
    role: 'Public Works',
    task: 'See how residents find sidewalk and street notices plus separate pilot routing evidence.',
    linkLabel: 'Search sidewalk notices',
    to: '/demo/municipal?q=sidewalk',
    secondaryLabel: 'Pilot routing evidence',
    secondaryTo: '/government/procurement#evidence',
  },
  {
    role: 'Planning, parks or public safety',
    task: 'Check how resident service guides explain steps, owners and non-digital phone options.',
    linkLabel: 'Inspect service guides',
    to: '/demo/municipal?view=services',
  },
] as const;

const PILOT_SHOTS: readonly FullscreenShot[] = [
  {
    src: '/alder-resident.jpg',
    title: 'Resident portal',
    alt: 'Desktop screenshot of the fictional Town of Alder Crossing resident portal showing searchable public notices and council agendas',
    caption: 'Annotation: Residents search published records by keyword or collection and open agendas in HTML.',
  },
  {
    src: '/alder-workspace.jpg',
    title: 'Staff workspace',
    alt: 'Desktop screenshot of the fictional Town of Alder Crossing staff publishing desk showing a revised notice awaiting review',
    caption: 'Annotation: Private author revisions stay separated from live copy until a separate reviewer approves.',
  },
] as const;

export function GovernmentPage() {
  const meta = findRoute('/government');
  const [modalShot, setModalShot] = useState<FullscreenShot | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastTriggerKeyRef = useRef<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const modalTitleId = useId();

  useEffect(() => {
    if (!modalShot) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModalShot(null);
        const key = lastTriggerKeyRef.current;
        if (key) {
          window.requestAnimationFrame(() => triggerRefs.current[key]?.focus());
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalShot]);

  const openShot = (shot: FullscreenShot) => {
    lastTriggerKeyRef.current = shot.src;
    setModalShot(shot);
  };

  const closeShot = () => {
    setModalShot(null);
    const key = lastTriggerKeyRef.current;
    if (key) {
      window.requestAnimationFrame(() => triggerRefs.current[key]?.focus());
    }
  };

  return (
    <div className="bg-[var(--paper)] text-[var(--text)]">
      {/* 1. Bright civic editorial hero with P05 */}
      <section className="border-b border-[var(--hairline)] bg-[var(--paper)]">
        <div className="container-fyter py-8 sm:py-12 lg:py-14 space-y-6">
          {meta?.breadcrumb && meta.breadcrumb.length > 0 && (
            <nav aria-label="Breadcrumb" className="text-xs font-medium text-[var(--secondary)]">
              <ol className="flex flex-wrap items-center gap-2">
                {meta.breadcrumb.map((crumb, idx) => (
                  <li key={crumb.path} className="inline-flex items-center gap-2">
                    {idx > 0 && <span aria-hidden="true">/</span>}
                    {idx === meta.breadcrumb.length - 1 ? (
                      <span aria-current="page" className="text-[var(--text)] font-semibold">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link to={crumb.path} className="hover:underline underline-offset-2">
                        {crumb.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="lg:col-span-6 space-y-4">
              <p className="figure-label text-[var(--primary-text)]">
                Government · Municipalities, counties &amp; public agencies
              </p>
              <h1 className="page-display font-bold text-[var(--text)]">
                A town website residents can use and staff can keep current.
              </h1>
              <p className="text-base sm:text-[1.08rem] leading-[1.6] text-[var(--secondary)] max-w-[54ch]">
                Find a meeting agenda, publish a notice or see how a department could handle a request. Try it with
                the fictional Town of Alder Crossing.
              </p>
              <div className="hero-actions flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <Link to="/demo/municipal" className="btn-primary gap-2 justify-center">
                  <span>Try the resident demo</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link to="/government/procurement" className="btn-secondary justify-center">
                  Review procurement information
                </Link>
              </div>
              <p className="text-xs text-[var(--secondary)]">
                Evaluating an RFP?{' '}
                <Link
                  to={buildProposalHref({ division: 'government', service: 'municipal-websites' })}
                  className="inline-link font-semibold"
                >
                  Open the government proposal form
                </Link>
                .
              </p>
            </div>

            <div className="lg:col-span-6">
              <figure className="overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
                <img
                  src={SITE_MEDIA.p05GovServiceDesk.src}
                  srcSet={SITE_MEDIA.p05GovServiceDesk.srcSet}
                  sizes={SITE_MEDIA.p05GovServiceDesk.sizes}
                  width={SITE_MEDIA.p05GovServiceDesk.width}
                  height={SITE_MEDIA.p05GovServiceDesk.height}
                  alt={SITE_MEDIA.p05GovServiceDesk.alt}
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-[16/9] w-full object-cover object-top"
                />
                <figcaption className="px-4 py-2 text-[11px] text-[var(--secondary)] bg-[var(--card-surface-alt)] border-t border-[var(--hairline)]">
                  {SITE_MEDIA.p05GovServiceDesk.note}
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Concise task links immediately after hero */}
          <nav
            aria-label="Common government website tasks"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--hairline)] pt-4 text-sm font-semibold"
          >
            <Link to="/demo/municipal?view=meetings" className="inline-link inline-flex items-center gap-1 min-h-[36px]">
              <span>Find an agenda</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link
              to="/demo/municipal?view=publishing"
              className="inline-link inline-flex items-center gap-1 min-h-[36px]"
            >
              <span>Publish a notice</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link to="/government/procurement" className="inline-link inline-flex items-center gap-1 min-h-[36px]">
              <span>Evaluate the project</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </section>

      {/* 4-item civic value strip */}
      <section
        aria-label="Key government website priorities"
        className="border-b border-[var(--hairline)] bg-[var(--card-surface)] text-[var(--text)]"
      >
        <div className="container-fyter py-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Improve resident access', 'Searchable records & HTML agendas', '#resident-tasks'],
            ['Streamline staff publishing', 'Draft, review & approval roles', '#staff-publishing'],
            ['Accessibility focus', 'WCAG 2.2 AA engineering target', '#accessibility'],
            ['Built for local government', 'Small & midsize municipal scope', '#agency-fit'],
          ].map(([heading, desc, href]) => (
            <a
              key={heading}
              href={href}
              className="group flex flex-col gap-0.5 rounded-lg border border-transparent p-2 -m-2 transition-colors hover:border-[var(--hairline)] hover:bg-[var(--wash)]"
            >
              <span className="text-sm font-bold text-[var(--text)] group-hover:text-[var(--primary-text)] inline-flex items-center gap-1">
                {heading}
                <ArrowRight size={13} aria-hidden="true" className="opacity-70" />
              </span>
              <span className="text-xs text-[var(--secondary)] leading-snug">{desc}</span>
            </a>
          ))}
        </div>
      </section>

      {/* 2. Local pilot & staggered previews — #local-pilot */}
      <SectionRule id="local-pilot" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-3">
              <FigureCaption figure="Pilot" label="Alder Crossing · Fictional municipality" />
              <h2 className="section-heading">Who can change a public notice?</h2>
              <p className="text-[var(--secondary)] leading-relaxed">
                In a separate local engineering pilot, a Public Works author changed a street closure notice.
                Residents could still find the original while a reviewer checked the update, and a separate account
                released the approved version.
              </p>
            </div>
            <Link
              to="/demo/municipal?view=publishing"
              className="inline-link font-semibold text-sm whitespace-nowrap inline-flex items-center gap-1.5"
            >
              <span>Try staff publishing</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {/* Staggered desktop preview spreads with mobile "View full screen" trigger */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:items-start">
            {PILOT_SHOTS.map((shot, idx) => (
              <figure
                key={shot.src}
                className={`overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] ${
                  idx === 1 ? 'md:mt-10' : ''
                }`}
              >
                <a href={shot.src} className="block">
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    width={1440}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full object-cover object-top"
                  />
                </a>
                <figcaption className="p-4 space-y-2 border-t border-[var(--hairline)] text-sm">
                  <p className="font-semibold text-[var(--text)]">
                    {shot.title} · <span className="font-normal text-[var(--secondary)]">Fictional Alder Crossing</span>
                  </p>
                  <p className="text-[var(--secondary)] leading-relaxed">{shot.caption}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      ref={(el) => {
                        triggerRefs.current[shot.src] = el;
                      }}
                      type="button"
                      onClick={() => openShot(shot)}
                      className="md:hidden inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[var(--hairline)] bg-[var(--card-surface-alt)] px-3 text-xs font-semibold text-[var(--text)] cursor-pointer"
                    >
                      <Maximize2 size={14} aria-hidden="true" />
                      <span>View full screen</span>
                    </button>
                    <a href={shot.src} className="hidden md:inline-flex text-xs font-semibold inline-link">
                      Open full image
                    </a>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Explicit separation of evidence types */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 border-y border-[var(--hairline)] py-6 text-sm">
            <div className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--primary-text)]">
                1. Browser simulation
              </p>
              <p className="text-[var(--secondary)] leading-relaxed">
                The interactive demos on this site store temporary changes in your browser session with fictional data.
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--primary-text)]">
                2. Local pilot evidence
              </p>
              <p className="text-[var(--secondary)] leading-relaxed">
                The screenshots and training clip document a separate local engineering exercise. No client deployment
                or public award is claimed.
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--primary-text)]">
                3. Agreement-scoped delivery
              </p>
              <p className="text-[var(--secondary)] leading-relaxed">
                Production hosting, SSO/MFA, vendor integrations, remediation and acceptance tests are confirmed in
                your written scope.
              </p>
            </div>
          </div>

          {/* Distinct editorial photo pairings P06 (resident outcomes) & P07 (staff publishing) */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <figure className="overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
              <img
                src={SITE_MEDIA.p06GovResidentPhone.src}
                srcSet={SITE_MEDIA.p06GovResidentPhone.srcSet}
                sizes={SITE_MEDIA.p06GovResidentPhone.sizes}
                width={SITE_MEDIA.p06GovResidentPhone.width}
                height={SITE_MEDIA.p06GovResidentPhone.height}
                alt={SITE_MEDIA.p06GovResidentPhone.alt}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover object-top"
              />
              <figcaption className="p-4 border-t border-[var(--hairline)] text-sm space-y-1">
                <p className="font-bold text-[var(--text)]">Resident outcomes on a phone</p>
                <p className="text-[var(--secondary)]">
                  Clear headings, readable HTML agendas and direct service steps help residents finish a task without
                  digging through nested department menus.
                </p>
                <p className="text-[11px] text-[var(--secondary)]">{SITE_MEDIA.p06GovResidentPhone.note}</p>
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
              <img
                src={SITE_MEDIA.p07GovStaffWorkstation.src}
                srcSet={SITE_MEDIA.p07GovStaffWorkstation.srcSet}
                sizes={SITE_MEDIA.p07GovStaffWorkstation.sizes}
                width={SITE_MEDIA.p07GovStaffWorkstation.width}
                height={SITE_MEDIA.p07GovStaffWorkstation.height}
                alt={SITE_MEDIA.p07GovStaffWorkstation.alt}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover object-top"
              />
              <figcaption className="p-4 border-t border-[var(--hairline)] text-sm space-y-1">
                <p className="font-bold text-[var(--text)]">Routine staff publishing</p>
                <p className="text-[var(--secondary)]">
                  Draft, review, publish and expiry steps match the way clerks and department editors actually update
                  notices day to day.
                </p>
                <p className="text-[11px] text-[var(--secondary)]">{SITE_MEDIA.p07GovStaffWorkstation.note}</p>
              </figcaption>
            </figure>
          </div>
        </div>
      </SectionRule>

      {/* 3. Agency fit — #agency-fit (open light editorial, no dark blockquote) */}
      <SectionRule id="agency-fit" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            <FigureCaption figure="01" label="Agency fit" />
            <h2 className="section-heading">Built first for small and midsize municipalities.</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              A town with a small clerk office needs plain editing roles and direct phone support. Before selecting a
              CMS, we agree on who owns every page, document and approval.
            </p>
          </div>
          <div className="lg:col-span-7 overflow-x-auto rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-[var(--primary-soft)] text-[var(--text)] border-b border-[var(--hairline)]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Factor</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Small / midsize town</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Counties, districts &amp; larger agencies</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                <tr>
                  <th scope="row" className="px-4 py-3 font-semibold text-[var(--text)] align-top">
                    Department ownership
                  </th>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    One or two editors covering most notices and agendas.
                  </td>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    Separate approval chains across utilities, planning, parks and public safety.
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-semibold text-[var(--text)] align-top">
                    Service geography
                  </th>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    Municipal limits with direct town-hall or phone fallback.
                  </td>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    Multi-office jurisdictions, service districts or regional partner links.
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-semibold text-[var(--text)] align-top">
                    Document volume
                  </th>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    Targeted council packets, budgets and priority forms.
                  </td>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    Larger multi-year archives requiring phased triage and retention rules.
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-semibold text-[var(--text)] align-top">
                    Vendors &amp; portals
                  </th>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    Hosted utility or permit portals linked clearly with contact help.
                  </td>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    Additional vendor APIs, GIS layers, SSO/MFA and formal procurement reviews.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </SectionRule>

      {/* 4. Seven-role job list — #resident-tasks */}
      <SectionRule id="resident-tasks" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div className="max-w-3xl space-y-2">
            <FigureCaption figure="02" label="Role-based evaluation paths" />
            <h2 className="section-heading">Find the job your role needs to check.</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Every member of a municipal evaluation team cares about a different task. Go directly to the relevant
              screen or control below.
            </p>
          </div>

          <ul className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)] bg-[var(--card-surface)] rounded-xl overflow-hidden px-4 sm:px-6">
            {ROLE_JOBS.map((item) => (
              <li
                key={item.role}
                className="py-4 grid grid-cols-1 gap-2 md:grid-cols-12 md:items-center md:gap-4"
              >
                <span className="md:col-span-3 font-bold text-[var(--text)] text-sm sm:text-base">{item.role}</span>
                <span className="md:col-span-6 text-sm text-[var(--secondary)] leading-relaxed">{item.task}</span>
                <span className="md:col-span-3 flex flex-wrap md:justify-end gap-x-4 gap-y-1 text-sm font-semibold">
                  <Link to={item.to} className="inline-link inline-flex items-center gap-1 min-h-[36px]">
                    <span>{item.linkLabel}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  {'secondaryTo' in item && item.secondaryTo && (
                    <Link
                      to={item.secondaryTo}
                      className="inline-link inline-flex items-center gap-1 text-xs font-semibold min-h-[32px]"
                    >
                      <span>{item.secondaryLabel}</span>
                    </Link>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </SectionRule>

      {/* 5. Staff publishing scope & external systems — #staff-publishing */}
      <SectionRule id="staff-publishing" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3">
              <FigureCaption figure="03" label="Website publishing scope" />
              <h2 className="section-heading">What is in website scope—and what stays separate.</h2>
              <p className="text-[var(--secondary)] leading-relaxed">
                Department owners help pick the publishing workflow before build. Urgent information on this site is
                strictly scoped to website notice publishing—not emergency dispatch, live SMS alerts, official
                submission or guaranteed delivery.
              </p>
              <Link
                to="/contact?division=government&intent=consultation"
                className="inline-link inline-flex items-center gap-1.5 font-semibold text-sm pt-1"
              >
                <span>Discuss a municipal project</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <figure className="mt-4 overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
                <img
                  src={SITE_MEDIA.p09GovMeetingRoom.src}
                  srcSet={SITE_MEDIA.p09GovMeetingRoom.srcSet}
                  sizes={SITE_MEDIA.p09GovMeetingRoom.sizes}
                  width={SITE_MEDIA.p09GovMeetingRoom.width}
                  height={SITE_MEDIA.p09GovMeetingRoom.height}
                  alt={SITE_MEDIA.p09GovMeetingRoom.alt}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/10] w-full object-cover object-center"
                />
                <figcaption className="px-4 py-2.5 text-[11px] text-[var(--secondary)] bg-[var(--card-surface-alt)] border-t border-[var(--hairline)]">
                  Meeting materials &amp; staff training · {SITE_MEDIA.p09GovMeetingRoom.note}
                </figcaption>
              </figure>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <h3 className="text-base font-bold text-[var(--text)] mb-3">
                  Core website publishing capabilities
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[var(--secondary)] border-t border-[var(--hairline)] pt-4">
                  <li><strong className="text-[var(--text)]">CMS permissions:</strong> Author, reviewer and publisher roles.</li>
                  <li><strong className="text-[var(--text)]">Publish &amp; expiry:</strong> Scheduled start/end dates and revision notes.</li>
                  <li><strong className="text-[var(--text)]">Search:</strong> Task-oriented lookup across pages and approved records.</li>
                  <li><strong className="text-[var(--text)]">Department pages:</strong> Contacts, hours and service steps.</li>
                  <li><strong className="text-[var(--text)]">Agendas &amp; HTML:</strong> Readable web copy paired with document links.</li>
                  <li><strong className="text-[var(--text)]">Jobs &amp; calendars:</strong> Included when supported by your selected CMS.</li>
                  <li><strong className="text-[var(--text)]">Accessible forms:</strong> Clear labels, errors and phone/counter fallback.</li>
                  <li><strong className="text-[var(--text)]">Request ownership:</strong> Named department inbox and receipt wording.</li>
                  <li><strong className="text-[var(--text)]">Migration:</strong> Inventory, redirect map and count reconciliation.</li>
                  <li><strong className="text-[var(--text)]">Staff training:</strong> Hands-on exercises with plain-language guides.</li>
                </ul>
              </div>

              <div className="rounded-xl border border-[var(--hairline)] bg-[var(--wash)] p-5 space-y-2">
                <h3 className="text-sm font-bold text-[var(--text)]">
                  External systems &amp; separately scoped future topics
                </h3>
                <p className="text-xs sm:text-sm text-[var(--secondary)] leading-relaxed">
                  These capabilities are <strong className="text-[var(--text)]">not</strong> bundled inside a standard
                  municipal website build and require separate vendor platforms, licensing, security review or RFP scope:
                </p>
                <p className="text-xs sm:text-sm text-[var(--text)] leading-relaxed">
                  311 ticketing systems · Formal public records processing · Permitting portals · Municipal code
                  hosting · Recreation registration · Utility/tax payments · Billing · Statutory archive retention ·
                  Asset management · AI agents.
                </p>
              </div>
            </div>
          </div>
        </div>
      </SectionRule>

      {/* 6. Open accessibility evaluation index — #accessibility (pairs P08; replaces 6-card grid & dark wall) */}
      <SectionRule id="accessibility" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-3">
              <FigureCaption figure="04" label="Regulatory baseline & honest credentials" />
              <h2 className="section-heading">Clear standards. Honest credentials.</h2>
              <p className="text-[var(--secondary)] leading-relaxed">
                For covered state and local government web content and mobile apps, the DOJ ADA Title II web rule
                generally specifies <strong className="text-[var(--text)]">WCAG 2.1 Level AA</strong>, with phased
                deadlines based on population size. Confirm your agency’s deadline directly on ADA.gov. FYTER uses{' '}
                <strong className="text-[var(--text)]">WCAG 2.2 Level AA</strong> as our internal engineering target.
              </p>
              <div className="flex flex-wrap gap-5 pt-1 text-sm font-semibold">
                <a
                  href="https://www.ada.gov/resources/web-rule-first-steps/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-link"
                >
                  Official ADA.gov web rule guidance
                </a>
                <Link to="/services/accessibility" className="inline-link">
                  Accessibility services
                </Link>
                <Link to="/accessibility" className="inline-link">
                  Site accessibility statement
                </Link>
              </div>
            </div>

            <figure className="lg:col-span-5 overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
              <img
                src={SITE_MEDIA.p08GovAccessibilityLaptop.src}
                srcSet={SITE_MEDIA.p08GovAccessibilityLaptop.srcSet}
                sizes={SITE_MEDIA.p08GovAccessibilityLaptop.sizes}
                width={SITE_MEDIA.p08GovAccessibilityLaptop.width}
                height={SITE_MEDIA.p08GovAccessibilityLaptop.height}
                alt={SITE_MEDIA.p08GovAccessibilityLaptop.alt}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover object-center"
              />
              <figcaption className="px-4 py-2 text-[11px] text-[var(--secondary)] bg-[var(--card-surface-alt)] border-t border-[var(--hairline)]">
                {SITE_MEDIA.p08GovAccessibilityLaptop.note}
              </figcaption>
            </figure>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-[var(--primary-soft)] text-[var(--text)] border-b border-[var(--hairline)]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Area</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Standard / boundary</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Provided today vs. RFP-scoped</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                <tr>
                  <th scope="row" className="px-4 py-3 font-semibold text-[var(--text)] align-top">
                    ADA Title II baseline
                  </th>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    WCAG 2.1 AA (legal baseline for covered agencies; confirm dates on ADA.gov).
                  </td>
                  <td className="px-4 py-3 text-[var(--text)] align-top">
                    Template &amp; workflow engineering built in; legal determination stays with the agency.
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-semibold text-[var(--text)] align-top">
                    FYTER engineering target
                  </th>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    WCAG 2.2 AA (internal target, including focus visibility and target sizes).
                  </td>
                  <td className="px-4 py-3 text-[var(--text)] align-top">
                    Applied during build with keyboard checks and pre-publish editor checklists.
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-semibold text-[var(--text)] align-top">
                    VPAT / ACR audits
                  </th>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    Independent third-party conformance reports.
                  </td>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    Not self-issued as independent. Scoped with qualified auditors inside an RFP when required.
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-semibold text-[var(--text)] align-top">
                    Cloud &amp; security certs
                  </th>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    SOC 2 Type II / ISO 27001 / StateRAMP hosting certifications.
                  </td>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    Supplied by your chosen cloud host—FYTER does not hold those certifications directly.
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-semibold text-[var(--text)] align-top">
                    Company identity &amp; exit
                  </th>
                  <td className="px-4 py-3 text-[var(--secondary)] align-top">
                    {COMPANY.legalName}, Greenville, SC · Co-founders {COMPANY.founder}.
                  </td>
                  <td className="px-4 py-3 text-[var(--text)] align-top">
                    Built today: portable exports, clear ownership terms and direct engineering contact.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-xs text-[var(--secondary)] leading-relaxed">
            Disclaimer: Informational only—not legal advice, a SOC 2/FedRAMP/StateRAMP certification, or a formal
            compliance guarantee. Exact scope, third-party certifications and shared responsibilities are documented
            in each written municipal proposal.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link to="/government/procurement" className="btn-primary">
              Review procurement information
            </Link>
            <Link to="/demo/municipal" className="btn-secondary">
              Try the resident demo
            </Link>
            <Link
              to={buildProposalHref({ division: 'government', service: 'municipal-websites' })}
              className="btn-secondary"
            >
              Request a government proposal
            </Link>
          </div>
        </div>
      </SectionRule>

      {/* Accessible mobile fullscreen preview dialog returning focus to triggering button */}
      {modalShot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={modalTitleId}
          className="fixed inset-0 z-[90] flex flex-col bg-[#071426]/95 p-4 text-white no-print"
        >
          <div className="flex items-center justify-between gap-3 pb-3">
            <h2 id={modalTitleId} className="text-base font-bold text-white">
              {modalShot.title} · Alder Crossing
            </h2>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeShot}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-md border border-white/40 bg-white/10 px-3 text-sm font-semibold text-white cursor-pointer"
            >
              <X size={18} aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>
          <div className="flex-1 overflow-auto flex items-center justify-center">
            <img
              src={modalShot.src}
              alt={modalShot.alt}
              className="max-h-full w-auto max-w-full rounded border border-white/25"
            />
          </div>
          <p className="pt-3 text-xs text-[#cbd5e1]">{modalShot.caption}</p>
        </div>
      )}
    </div>
  );
}
