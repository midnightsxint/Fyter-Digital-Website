import { useState } from 'react';
import { ArrowRight, ListChecks } from 'lucide-react';
import { triggerSeoChecklist } from '../components/BuyerDialogs';
import {
  DarkPageHero,
  DarkSectionRule,
  FigureCaption,
  SectionRule,
} from '../components/EditorialPrimitives';
import { COMPANY } from '../config/company';
import { SITE_MEDIA } from '../config/media';
import { getCommercialTier, type CommercialTierSlug } from '../config/pricing';
import { findRoute } from '../config/routes';
import { buildProposalHref, getPricingPreset } from '../lib/proposalPreset';
import { Link } from '../lib/router';

interface IndustryExample {
  id: 'trades' | 'automotive' | 'hospitality' | 'professional';
  title: string;
  phoneTask: string;
  showBuyer: string;
  body: string;
  fitSlug: Exclude<CommercialTierSlug, 'enterprise'>;
  examplePath: string;
  exampleLabel: string;
  media: {
    src: string;
    alt: string;
    note?: string;
  };
}

const JOB_CATEGORIES: readonly IndustryExample[] = [
  {
    id: 'trades',
    title: 'Home services and skilled trades',
    phoneTask: 'Check service area and request a quote',
    showBuyer: 'Service page, job type, request owner',
    body: 'For HVAC, plumbing, electrical, roofing, contracting, landscaping, pressure washing and cleaning, connect each service to its coverage area, approved job photos and a mobile quote request routed to the person handling follow-up.',
    fitSlug: 'growth',
    examplePath: '/demo/service',
    exampleLabel: 'Try the service estimate demo',
    media: SITE_MEDIA.p13RepairTechnician,
  },
  {
    id: 'automotive',
    title: 'Automotive, detailing and repair',
    phoneTask: 'Describe a symptom and request a visit',
    showBuyer: 'Conditional fields, staff confirmation and recovery path',
    body: 'Let drivers choose a service category, explain the symptom and request a visit window — clearly distinguishing an inquiry request from a confirmed bay or booking slot.',
    fitSlug: 'advanced',
    examplePath: '/work/service-estimate',
    exampleLabel: 'See the sample estimate flow',
    media: SITE_MEDIA.p13RepairTechnician,
  },
  {
    id: 'hospitality',
    title: 'Retail, hospitality and independent shops',
    phoneTask: 'Confirm hours, menu and directions',
    showBuyer: 'Accessible mobile page with editable details',
    body: 'Keep current hours, HTML menus, parking directions, photos and booking links readable on a phone without pinching a PDF or chasing outdated listings.',
    fitSlug: 'essential',
    examplePath: '/services/website-design',
    exampleLabel: 'Inspect mobile page deliverables',
    media: SITE_MEDIA.p12CafeMenuCounter,
  },
  {
    id: 'professional',
    title: 'Professional services and regional businesses',
    phoneTask: 'Choose practice or office',
    showBuyer: 'Relevant landing page and routing responsibility',
    body: 'Clarify each engagement, answer frequent buyer questions and direct inquiries to the specific office or partner handling that work.',
    fitSlug: 'growth',
    examplePath: '/services/automation',
    exampleLabel: 'See inquiry routing options',
    media: SITE_MEDIA.p14OwnerLaptop,
  },
] as const;

export function CommercialPage() {
  const meta = findRoute('/commercial');
  const [selectedJobId, setSelectedJobId] = useState<IndustryExample['id']>('trades');
  const activeJob = JOB_CATEGORIES.find((j) => j.id === selectedJobId) ?? JOB_CATEGORIES[0];
  const recommendedTier = getCommercialTier(activeJob.fitSlug);
  const [share, setShare] = useState('');

  const copyDemo = async () => {
    const url = new URL('/demo/service', window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setShare('Demo link copied.');
    } catch {
      setShare(url);
    }
  };

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Commercial"
        label="Greenville, Upstate & nationwide by scope"
        title="Make it easy to choose your business."
        description="Show people what you do, where you work and how to request a quote from their phone."
        media={SITE_MEDIA.p10CommercialOwners}
        footnote={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
            <Link to={buildProposalHref({ division: 'commercial' })} className="inline-link-dark inline-flex items-center min-h-[44px]">
              Request a proposal
            </Link>
            <button
              type="button"
              onClick={copyDemo}
              className="inline-link-dark min-h-[44px] cursor-pointer"
            >
              Copy estimate demo link
            </button>
            <Link to="/audit" className="inline-link-dark inline-flex items-center min-h-[44px]">
              Request a website review
            </Link>
            <Link
              to="/contact?intent=consultation&division=commercial"
              className="inline-link-dark inline-flex items-center min-h-[44px]"
            >
              Contact our team
            </Link>
            <a href={COMPANY.phoneHref} className="inline-link-dark inline-flex items-center min-h-[44px]">
              Call {COMPANY.phone}
            </a>
            <span role="status" className="break-all text-[#d6e4f7]">
              {share}
            </span>
          </div>
        }
        actions={
          <>
            <Link to="/pricing" className="btn-on-dark">
              Compare packages
            </Link>
            <Link to="/demo/service" className="btn-ghost-dark">
              Try the estimate demo
            </Link>
          </>
        }
      />

      {/* Scannable 4-step process strip */}
      <section
        aria-label="Simple commercial build process"
        className="border-b border-[var(--hairline)] bg-[var(--paper)] text-[var(--text)]"
      >
        <div className="container-fyter py-6 md:py-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 flex-1">
            {[
              ['01', 'Consult', 'Goals, services & current site'],
              ['02', 'Plan', 'Pages, forms & written scope'],
              ['03', 'Build', 'Mobile-ready design & testing'],
              ['04', 'Launch', 'Routing checks & handoff'],
            ].map(([step, heading, desc]) => (
              <div key={step} className="space-y-0.5">
                <p className="text-[11px] font-mono font-bold tracking-[0.08em] text-[var(--primary-text)]">
                  {step}
                </p>
                <p className="text-sm font-bold text-[var(--text)]">{heading}</p>
                <p className="text-xs text-[var(--secondary)] leading-snug">{desc}</p>
              </div>
            ))}
          </div>
          <Link
            to="/process"
            className="inline-link inline-flex items-center gap-1.5 text-sm font-bold whitespace-nowrap shrink-0"
          >
            <span>See full 6-stage process</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 01 · Industry selector — editable starting fits, zero budget inference */}
      <DarkSectionRule id="start-with-the-job" className="bg-[var(--ink)]">
        <div className="container-fyter space-y-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2 max-w-2xl">
              <FigureCaption figure="01" label="Industries" tone="dark" />
              <h2 className="section-heading text-white">Start with the job.</h2>
              <p className="text-sm sm:text-base text-[#cad9ec] leading-relaxed">
                Select an example to inspect the phone task, key deliverable and suggested starting package. No budget is inferred from your selection.
              </p>
            </div>
            <p className="text-sm text-[#c4d5eb]">
              Operating multiple branches?{' '}
              <Link to="/enterprise" className="inline-link-dark font-semibold">
                Explore Enterprise
              </Link>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div
              className="lg:col-span-5 flex flex-col gap-2.5"
              role="group"
              aria-label="Commercial business categories"
            >
              {JOB_CATEGORIES.map((job) => {
                const isSelected = job.id === selectedJobId;
                const fitTier = getCommercialTier(job.fitSlug);
                return (
                  <button
                    key={job.id}
                    type="button"
                    id={`tab-${job.id}`}
                    aria-pressed={isSelected}
                    aria-controls="industry-example"
                    onClick={() => setSelectedJobId(job.id)}
                    className={`min-h-[60px] w-full rounded-lg border px-4 py-3 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#5ea0ff] bg-[#155eef] text-white shadow-[0_10px_24px_-12px_rgba(21,94,239,0.75)]'
                        : 'border-[var(--ink-border)] bg-[var(--ink-surface)]/80 text-[#d4e2f4] hover:border-[#3b659e] hover:text-white'
                    }`}
                  >
                    <span className="block text-base font-semibold">{job.title}</span>
                    {fitTier && (
                      <span className={`block text-xs mt-0.5 ${isSelected ? 'text-[#e0edff]' : 'text-[#9cb6d8]'}`}>
                        Starting fit: {fitTier.name}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div
              role="region"
              aria-live="polite"
              id="industry-example"
              aria-labelledby={`tab-${activeJob.id}`}
              className="lg:col-span-7 surface-dark rounded-xl p-6 md:p-9 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="figure-label-dark">Worked industry example</p>
                {recommendedTier && (
                  <span className="text-xs font-mono uppercase tracking-[0.06em] text-[#82b5ff]">
                    Suggested fit: {recommendedTier.name}
                  </span>
                )}
              </div>

              <div className="overflow-hidden rounded-lg border border-[var(--ink-border)] bg-[#071426]">
                <img
                  src={activeJob.media.src}
                  alt={activeJob.media.alt}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/9] w-full object-cover object-top"
                />
                {activeJob.media.note && (
                  <p className="px-3 py-1.5 text-[11px] text-[#b7d3f5] bg-[#04152e]/85">
                    {activeJob.media.note}
                  </p>
                )}
              </div>

              <h3 className="text-2xl md:text-[1.75rem] font-bold text-white">{activeJob.title}</h3>
              <p className="text-[1.0625rem] leading-[1.65] text-[#d5e3f5] prose-measure">{activeJob.body}</p>

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[var(--ink-border)] pt-5">
                <div>
                  <dt className="figure-label-dark mb-1">Phone task</dt>
                  <dd className="text-sm font-medium text-white leading-relaxed">{activeJob.phoneTask}</dd>
                </div>
                <div>
                  <dt className="figure-label-dark mb-1">Show the buyer</dt>
                  <dd className="text-sm font-medium text-white leading-relaxed">{activeJob.showBuyer}</dd>
                </div>
              </dl>

              {recommendedTier && (
                <p className="text-sm text-[#c4d5eb] leading-relaxed border-t border-[var(--ink-border)] pt-4">
                  <strong className="text-white">Why {recommendedTier.name}:</strong>{' '}
                  {recommendedTier.goodFitWhen} All package suggestions are editable starting points.
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                {recommendedTier && (
                  <Link
                    className="btn-on-dark"
                    to={buildProposalHref(getPricingPreset(recommendedTier.slug))}
                  >
                    Scope a {recommendedTier.name} website
                  </Link>
                )}
                {recommendedTier && (
                  <Link
                    className="inline-link-dark text-sm font-semibold inline-flex items-center gap-1 min-h-[40px]"
                    to={`/pricing?tier=${recommendedTier.slug}`}
                  >
                    <span>Compare {recommendedTier.name} deliverables</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                )}
                <Link
                  className="inline-link-dark text-sm inline-flex items-center min-h-[40px]"
                  to={activeJob.examplePath}
                >
                  {activeJob.exampleLabel}
                </Link>
              </div>
            </div>
          </div>

          <p className="text-sm text-[#cad9ec] max-w-3xl">
            <strong className="text-white">Owner-operated teams:</strong> Every commercial build can be set up for a single owner handling follow-up from one inbox — no extra department or staff portal required. For multiple locations or shared brand controls, review{' '}
            <Link to="/enterprise" className="inline-link-dark font-semibold">
              Enterprise multi-location systems
            </Link>
            .
          </p>

          {/* All category copy stays accessible without interaction */}
          <div className="sr-only">
            {JOB_CATEGORIES.map((j) => (
              <div key={j.id}>
                <h3>{j.title}</h3>
                <p>{j.phoneTask}</p>
                <p>{j.showBuyer}</p>
              </div>
            ))}
          </div>
        </div>
      </DarkSectionRule>

      {/* 02 · Search to follow-up */}
      <SectionRule id="search-to-followup" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3">
              <FigureCaption figure="02" label="Connected workflow" />
              <h2 className="section-heading">From search to follow-up.</h2>
            </div>
            <div className="lg:col-span-7 space-y-4 text-[var(--secondary)] prose-measure">
              <p className="text-[var(--text)] text-[1.0625rem] leading-[1.6]">
                We align service pages with local visibility and listings, build estimate forms and appointment requests, and route leads to an authorized inbox, calendar or CRM connection. Before launch we verify where inquiries land and who owns follow-up.
              </p>
              <p>
                Listings, booking calendars, CRM connections and measurement depend on provider access, account ownership and written scope confirmation before going live.
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2 lg:grid-cols-3 border-t border-[var(--hairline)] pt-8">
            {[
              {
                title: 'Listings & local visibility',
                desc: 'Keep hours, phone details, coverage area and primary website links consistent across your site and verified Google Business Profile or Apple Business Connect listings.',
                to: '/services/local-search',
              },
              {
                title: 'Estimate forms & appointment requests',
                desc: 'Guide buyers through clear questions from a phone and distinguish a submitted request from a confirmed appointment.',
                to: '/services/website-design',
              },
              {
                title: 'Lead handling & authorized CRM connections',
                desc: 'Verify routing into the assigned owner’s inbox or an authorized CRM tool with field mapping, duplicate protection and fallback alerts.',
                to: '/services/automation',
              },
              {
                title: 'Follow-up, review links, QR & NFC',
                desc: 'Share neutral review invitations and point printed QR or NFC pieces at stable URLs you control so destinations can be updated later.',
                to: '/services/local-search',
              },
              {
                title: 'Optional ongoing care',
                desc: 'Quote hosting, software updates, backups, periodic restore tests and routine edits separately from the initial build.',
                to: '/services/hosting',
              },
              {
                title: 'Multi-location coordination',
                desc: 'Use shared templates with branch-specific hours, service areas and review roles across multiple locations.',
                to: '/services/multi-location',
              },
            ].map((item) => (
              <li key={item.title} className="border-b border-[var(--hairline)] pb-5 space-y-2">
                <h3 className="text-base font-bold text-[var(--text)]">{item.title}</h3>
                <p className="text-sm text-[var(--secondary)] leading-relaxed">{item.desc}</p>
                <Link to={item.to} className="inline-link inline-block pt-1 text-sm font-semibold">
                  View service
                </Link>
              </li>
            ))}
          </ul>

          {/* Project 99 illustrative branding & local visibility mockups */}
          <div className="space-y-4 border-t border-[var(--hairline)] pt-8">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-lg font-bold text-[var(--text)]">
                  Branding, local visibility &amp; mobile touchpoints
                </h3>
                <p className="text-sm text-[var(--secondary)]">
                  Illustrative concept mockups showing how consistent identity connects sidewalk signage, storefront presence and mobile quote flows.
                </p>
              </div>
              <p className="text-[11px] font-medium text-[var(--secondary)] shrink-0">
                Branding mockups · Not client locations
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {[
                {
                  label: 'Street-level branding',
                  media: SITE_MEDIA.p99SidewalkBoard,
                },
                {
                  label: 'Storefront local visibility',
                  media: SITE_MEDIA.p99StorefrontSign,
                },
                {
                  label: 'Mobile quote & service access',
                  media: SITE_MEDIA.p99MobileDesk,
                },
              ].map(({ label, media }) => (
                <figure
                  key={media.src}
                  className="overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]"
                >
                  <img
                    src={media.src}
                    width={media.width}
                    height={media.height}
                    alt={media.alt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`aspect-[16/10] w-full object-cover ${media.objectPosition ?? 'object-center'}`}
                  />
                  <figcaption className="px-4 py-2.5 border-t border-[var(--hairline)] text-xs space-y-0.5">
                    <span className="block font-semibold text-[var(--text)]">{label}</span>
                    <span className="block text-[11px] text-[var(--secondary)]">{media.note}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          {/* Separate scoping honesty block for photography, video & signage */}
          <div className="rounded-xl border border-[var(--hairline)] bg-[var(--wash)] p-6 md:p-7 space-y-4">
            <h3 className="text-lg font-bold text-[var(--text)]">
              Separate scoping: photography, video and digital signage
            </h3>
            <p className="text-sm sm:text-[0.95rem] text-[var(--secondary)] leading-relaxed max-w-4xl">
              Photography, video production and digital signage are separate scoping conversations where local capability, scheduling and usage rights are confirmed before work is quoted. We do not imply on-staff production crews, an installed screen network or a bundled subscription.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 text-sm">
              {[
                ['Content production', 'Confirmed shoot scope, licensing, edits and approved delivery format.'],
                ['Screens & installation', 'Physical displays, mounting and site wiring quoted directly by qualified providers.'],
                ['Player software, licenses & support', 'Ongoing player apps, renewal fees and hardware support separated from website build fees.'],
              ].map(([heading, desc]) => (
                <div key={heading} className="rounded-lg border border-[var(--hairline)] bg-[var(--card-surface)] p-4">
                  <strong className="block text-[var(--text)] mb-1">{heading}</strong>
                  <span className="text-[var(--secondary)] leading-relaxed">{desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/pricing" className="btn-primary">
              Compare packages
            </Link>
            <Link to="/audit" className="btn-secondary">
              Request a website review
            </Link>
            <button type="button" onClick={triggerSeoChecklist} className="btn-secondary gap-2 cursor-pointer">
              <ListChecks size={16} aria-hidden="true" />
              <span>View &amp; Download Local SEO Checklist</span>
            </button>
          </div>
        </div>
      </SectionRule>

      {/* 03 · Responsibilities, optional care & closing proposal */}
      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-4">
            <FigureCaption figure="03" label="Before you commit" />
            <h2 className="section-heading">Who owns what after launch?</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Bring your current site and one example of an inquiry you want to receive. We confirm responsibilities, optional care and external costs before anything is built.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link className="btn-primary" to={buildProposalHref({ division: 'commercial' })}>
                Request a proposal
              </Link>
              <Link className="btn-secondary" to="/contact?division=commercial&intent=consultation">
                Request a consultation
              </Link>
            </div>
          </div>
          <div className="lg:col-span-3">
            {[
              [
                'Can I keep my domain?',
                'Yes, if you control it. We review the registrar, DNS and email settings with you before changing hosting so your team retains administrator access.',
              ],
              [
                'What will I receive?',
                'The written proposal identifies pages, forms, integrations, training and handoff files. Ownership, export options and third-party licenses are listed in writing.',
              ],
              [
                'Do I need a maintenance plan?',
                'No. Ongoing hosting, updates, backups and restore tests are quoted separately from the build. If you already have a provider, we agree on boundaries before launch.',
              ],
              [
                'What happens after I inquire?',
                'We review the job, service area and who handles follow-up. After confirming scope, we prepare a written proposal with deliverables, costs and acceptance checks.',
              ],
            ].map(([question, answer]) => (
              <details key={question} className="border-b border-[var(--hairline)]">
                <summary className="cursor-pointer py-5 text-lg font-semibold text-[var(--text)]">
                  {question}
                </summary>
                <p className="pb-6 text-[var(--secondary)] leading-relaxed">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
