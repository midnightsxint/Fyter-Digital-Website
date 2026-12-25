import { COMPANY } from '../config/company';
import React, { useState } from 'react';
import { ListChecks } from 'lucide-react';
import { DarkPageHero, DarkSectionRule, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { triggerSeoChecklist } from '../components/SeoChecklistModal';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { Link } from '../lib/router';

const JOB_CATEGORIES = [
  {
    id: 'trades',
    title: 'Home services and trades',
    body: 'For HVAC, plumbing, electrical, roofing, contracting, landscaping, pressure washing and cleaning, connect each service to its service area, project photos and quote request.',
    taskExample: 'A homeowner on a phone checks whether you serve their town, looks at real work photos and starts a quote request in one step.',
  },
  {
    id: 'automotive',
    title: 'Automotive, detailing and repair',
    body: 'Let customers choose a service, explain the issue and request an appointment. Show the difference between a request and a confirmed booking.',
    taskExample: 'A driver picks a service category, describes the symptom and receives an honest confirmation that staff will follow up to confirm the slot.',
  },
  {
    id: 'hospitality',
    title: 'Retail, restaurants and hospitality',
    body: 'Keep menus, hours, directions, photos and reservation links within reach.',
    taskExample: 'A visitor checks today’s hours and parking directions in seconds without pinching a PDF menu.',
  },
  {
    id: 'professional',
    title: 'Professional services and regional teams',
    body: 'Explain the engagement, answer common questions and route inquiries by office or practice.',
    taskExample: 'A prospective client chooses the right office or practice area so the inquiry reaches the partner handling that work.',
  },
] as const;

export function CommercialPage() {
  const meta = findRoute('/commercial');
  const [selectedJobId, setSelectedJobId] = useState<(typeof JOB_CATEGORIES)[number]['id']>('trades');
  const activeJob = JOB_CATEGORIES.find((j) => j.id === selectedJobId) ?? JOB_CATEGORIES[0];

  const fit = {trades:'Growth',automotive:'Advanced',hospitality:'Essential',professional:'Growth'}[activeJob.id];
  const [share, setShare] = useState('');
  const copyDemo = async () => {
    const url = new URL('/demo/service', window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setShare('Demo link copied.');
    } catch { setShare(url); }
  };

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Commercial"
        label="Greenville, Upstate & nationwide by scope"
        title="Make it easy to choose your business."
        description="A customer comparing options on a phone needs three answers. Can you handle the job? Do you serve their area? How do they reach you?"
        media={SITE_MEDIA.commercialShowcase}
        footnote={<div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          <button type="button" onClick={copyDemo} className="inline-link-dark min-h-[44px] cursor-pointer">Copy estimate demo link</button>
          <Link to="/audit" className="inline-link-dark inline-flex items-center min-h-[44px]">Request a website audit</Link>
          <span role="status" className="break-all">{share}</span>
        </div>}
        actions={
          <>
            <Link to="/proposal?division=commercial" className="btn-on-dark">
              Request a Website Proposal
            </Link>
            <Link to="/demo/service" className="btn-ghost-dark">
              Try the estimate demo
            </Link>
            <a href={COMPANY.phoneHref} className="inline-link-dark py-3">Call {COMPANY.phone}</a>
          </>
        }
      />

      <DarkSectionRule id="start-with-the-job" className="bg-[var(--ink)]">
        <div className="container-fyter space-y-8">
          <div>
            <FigureCaption figure="01" label="Industries" tone="dark" className="mb-3" />
            <h2 className="section-heading text-white">Start with the job.</h2>
          </div>

          {/* Industry example selector */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 flex flex-col gap-2.5" role="group" aria-label="Commercial business categories">
              {JOB_CATEGORIES.map((job) => {
                const isSelected = job.id === selectedJobId;
                return (
                  <button
                    key={job.id}
                    type="button"
                    id={`tab-${job.id}`}
                    aria-pressed={isSelected}
                    aria-controls="industry-example"
                    onClick={() => setSelectedJobId(job.id)}
                    className={`min-h-[52px] w-full rounded-lg border px-4 py-3.5 text-left text-base font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#5ea0ff] bg-[#155eef] text-white shadow-[0_10px_24px_-12px_rgba(21,94,239,0.75)]'
                        : 'border-[var(--ink-border)] bg-[var(--ink-surface)]/80 text-[#d4e2f4] hover:border-[#3b659e] hover:text-white'
                    }`}
                  >
                    {job.title}
                  </button>
                );
              })}
            </div>

            <div
              role="region" aria-live="polite"
              id="industry-example"
              aria-labelledby={`tab-${activeJob.id}`}
              className="lg:col-span-7 surface-dark rounded-xl p-6 md:p-9 space-y-5"
            >
              <p className="figure-label-dark">Selected industry focus</p>
              <h3 className="text-2xl md:text-[1.75rem] font-bold text-white">{activeJob.title}</h3>
              <p className="text-[1.0625rem] leading-[1.65] text-[#d5e3f5] prose-measure">{activeJob.body}</p>
              <div className="pt-5 border-t border-[var(--ink-border)]">
                <p className="figure-label-dark mb-1.5">Example customer path</p>
                <p className="text-sm text-[#c4d5eb] leading-relaxed prose-measure">{activeJob.taskExample}</p>
                <Link className="inline-link-dark inline-flex items-center min-h-[44px] mt-2" to="/contact?intent=consultation&division=commercial">Discuss your customer’s next step</Link>
                <div className="flex gap-5 flex-wrap">
                  <Link className="btn-on-dark" to={`/proposal?division=commercial&tier=${fit.toLowerCase()}&service=${fit==='Advanced'?'automation':'website-design'}`}>Scope a {fit} website</Link>
                  <Link className="inline-link-dark self-center" to="/work/service-estimate">See a sample quote request</Link>
                </div>
              </div>
            </div>
          </div>

          {/* All category copy stays readable without JS interaction too */}
          <div className="sr-only">
            {JOB_CATEGORIES.map((j) => (
              <div key={j.id}>
                <h3>{j.title}</h3>
                <p>{j.body}</p>
              </div>
            ))}
          </div>
        </div>
      </DarkSectionRule>

      <SectionRule id="search-to-followup" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3">
              <FigureCaption figure="02" label="Connected workflow" />
              <h2 className="section-heading">From search to follow-up.</h2>
            </div>
            <div className="lg:col-span-7 space-y-4 text-[var(--secondary)] prose-measure">
              <p className="text-[var(--text)] text-[1.0625rem] leading-[1.6]">
                We can align service pages with local listings, add approved photography or video, and connect forms to
                calendars or a customer relationship management system. We check where inquiries land and who owns the
                next step.
              </p>
              <p>
                Listings, booking calendars, integrations and tracking depend on provider access and a verified
                integration before going live.
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2 lg:grid-cols-3 border-t border-[var(--hairline)] pt-8">
            {[
              {
                title: 'Google Business Profile & Apple Business Connect',
                desc: 'Keep hours, phone details and primary website links aligned with your verified profiles.',
                to: '/services/local-search',
              },
              {
                title: 'Review links, QR and NFC',
                desc: 'Send neutral review invitations and route printed QR/NFC items through stable URLs you control.',
                to: '/services/local-search',
              },
              {
                title: 'Landing pages & local SEO',
                desc: 'Build dedicated pages for each service and Upstate or regional area you serve.',
                to: '/services/website-design',
              },
              {
                title: 'Analytics & routing verification',
                desc: 'Confirm permitted measurement and verify test inquiries reach the assigned inbox or CRM.',
                to: '/services/automation',
              },
              {
                title: 'Hosting & maintenance',
                desc: 'Keep updates, backups and restores predictable after launch.',
                to: '/services/hosting',
              },
              {
                title: 'Multi-location coordination',
                desc: 'Manage shared templates and branch-level details without losing brand consistency.',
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

          <div className="flex flex-wrap gap-3 pt-4">
            <Link to="/pricing" className="btn-primary">
              Compare Commercial Options
            </Link>
            <Link to="/audit" className="btn-secondary">
              Get a Free Website Audit
            </Link>
            <button type="button" onClick={triggerSeoChecklist} className="btn-secondary gap-2 cursor-pointer">
              <ListChecks size={16} aria-hidden="true" />
              <span>View &amp; Download Local SEO Checklist</span>
            </button>
          </div>
        </div>
      </SectionRule>
      <SectionRule className="bg-[var(--paper)]">
        <div className="container-fyter grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-4">
            <FigureCaption figure="03" label="Before you commit" />
            <h2 className="section-heading">Who owns what after launch?</h2>
            <p className="text-[var(--secondary)]">Bring your current site and one example of an inquiry you want to receive. We can start there.</p>
            <Link className="btn-primary" to="/contact?division=commercial&intent=consultation">Request a consultation</Link>
          </div>
          <div className="lg:col-span-3">
            {[
              ['Can I keep my domain?', 'Yes, if you control it. We review the registrar, DNS and email settings with you before changing hosting. Your team should keep administrator access.'],
              ['What will I receive?', 'The proposal identifies pages, forms, integrations, training and handoff files. We specify ownership, export options and third-party licenses in writing.'],
              ['Do I need a maintenance plan?', 'We can scope hosting, updates, backups and restore tests separately. If you already have a provider, we agree on responsibilities before launch.'],
              ['What happens after I inquire?', 'We review the job, service area and who should receive requests. After confirming scope, we can prepare a proposal with costs and acceptance checks.'],
            ].map(([question,answer])=><details key={question} className="border-b border-[var(--hairline)]">
              <summary className="cursor-pointer py-5 text-lg font-semibold">{question}</summary>
              <p className="pb-6 text-[var(--secondary)] leading-relaxed">{answer}</p>
            </details>)}
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
