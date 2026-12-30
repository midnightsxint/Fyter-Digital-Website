import React from 'react';
import { ChevronDown } from 'lucide-react';
import { DarkPageHero, DarkSectionRule, SectionRule } from '../components/EditorialPrimitives';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { PROCESS_STAGES } from '../content/process';
import { Link } from '../lib/router';

export function ProcessPage() {
  const meta = findRoute('/process');

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Process"
        label="Six delivery stages"
        title="See what changes hands at each stage."
        description="You should know what we need from you, what we’ll deliver and when you can review it."
        media={SITE_MEDIA.processBlueprint}
        compact
      />

      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                num: '01',
                title: 'Consultation & Strategy',
                stages: 'Stages 01–02',
                detail: 'Agree on goals, written scope, essentials and delegated account access.',
              },
              {
                num: '02',
                title: 'System Setup',
                stages: 'Stages 03–04',
                detail: 'Review the prototype, build templates and connect verified forms or CRM routing.',
              },
              {
                num: '03',
                title: 'Launch & Scale',
                stages: 'Stages 05–06',
                detail: 'Verify keyboard, device and receipt checks before transferring control and support.',
              },
            ].map((phase) => (
              <li
                key={phase.num}
                className="rounded-xl border border-[var(--hairline)] bg-[var(--paper)] p-5 space-y-1.5 shadow-[0_8px_24px_-18px_rgba(3,10,20,0.18)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="figure-label text-[var(--primary-text)]">{phase.num}</span>
                  <span className="figure-label">{phase.stages}</span>
                </div>
                <p className="text-base font-bold text-[var(--text)]">{phase.title}</p>
                <p className="text-sm text-[var(--secondary)] leading-relaxed">{phase.detail}</p>
              </li>
            ))}
          </ol>

          <ol className="divide-y divide-[var(--hairline)] border border-[var(--hairline)] bg-[var(--paper)] rounded-xl overflow-hidden shadow-[0_14px_34px_-24px_rgba(3,10,20,0.22)]">
            {PROCESS_STAGES.map((stage) => (
              <li key={stage.number} className="p-6 md:p-8">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
                  <div className="lg:col-span-4 space-y-1">
                    <span className="figure-label block">
                      Stage {stage.number} · {stage.shortName}
                    </span>
                    <h2 className="text-2xl font-bold text-[var(--text)]">{stage.title}</h2>
                  </div>
                  <div className="lg:col-span-8 space-y-4">
                    <p className="text-[1.0625rem] leading-[1.6] text-[var(--text)] prose-measure">{stage.summary}</p>
                    <details className="group border-t border-[var(--hairline)] pt-3">
                      <summary className="flex min-h-[40px] cursor-pointer list-none items-center justify-between text-sm font-semibold text-[var(--primary-text)]">
                        <span>Stage checklist: inputs, output &amp; signoff</span>
                        <ChevronDown
                          size={16}
                          aria-hidden="true"
                          className="transition-transform duration-150 group-open:rotate-180"
                        />
                      </summary>
                      <dl className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3 text-sm">
                        <div>
                          <dt className="font-semibold text-[var(--text)] mb-1">What we need</dt>
                          <dd className="text-[var(--secondary)]">{stage.clientNeeds}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[var(--text)] mb-1">What we deliver</dt>
                          <dd className="text-[var(--secondary)]">{stage.deliverable}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[var(--text)] mb-1">Review gate</dt>
                          <dd className="text-[var(--secondary)]">{stage.reviewGate}</dd>
                        </div>
                      </dl>
                    </details>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </SectionRule>

      <SectionRule id="ownership" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div className="max-w-3xl space-y-2">
            <span className="figure-label block">Ownership</span>
            <h2 className="section-heading text-[var(--text)]">What stays yours from day one.</h2>
            <p className="text-[1.0625rem] leading-[1.6] text-[var(--secondary)]">
              Accounts, content and deliverables are structured so your organization retains control at launch and if
              you ever change vendors.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                title: 'Domains & DNS records',
                body: 'Your registrar and DNS zone remain in your organization’s account. We work through delegated access where supported.',
              },
              {
                title: 'Source code & exports',
                body: 'Custom site templates, written copy, photography and structured data exports are handed over in documented formats agreed in scope.',
              },
              {
                title: 'Invited vs. accepted access',
                body: 'Sending an invite is tracked separately from accepted administrative control. Launch handoff closes only after your team confirms access.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] p-5 space-y-2"
              >
                <h3 className="text-base font-bold text-[var(--text)]">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--secondary)]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </SectionRule>

      <SectionRule id="support" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div className="max-w-3xl space-y-2">
            <span className="figure-label block">Support</span>
            <h2 className="section-heading text-[var(--text)]">Optional ongoing care and clean offboarding.</h2>
            <p className="text-[1.0625rem] leading-[1.6] text-[var(--secondary)]">
              Ongoing hosting and maintenance are quoted separately from the initial build. Response expectations,
              coverage hours and pricing are confirmed in writing before any retainer begins.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                title: 'Patches & dependency review',
                body: 'Scheduled platform updates, security header checks and form-delivery verification are documented per release cycle.',
              },
              {
                title: 'Backups & restore checks',
                body: 'Recovery procedures distinguish between storing a backup and testing a restore into an isolated environment.',
              },
              {
                title: 'Offboarding & transition',
                body: 'If ongoing care ends, we remove our delegated access, deliver current exports and provide written handover notes.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] p-5 space-y-2"
              >
                <h3 className="text-base font-bold text-[var(--text)]">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--secondary)]">{item.body}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link to="/services/hosting" className="btn-secondary">
              Hosting &amp; maintenance scope
            </Link>
            <Link to="/pricing" className="btn-secondary">
              Commercial pricing
            </Link>
          </div>
        </div>
      </SectionRule>

      <DarkSectionRule className="bg-[var(--ink)]">
        <div className="container-fyter flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#cad9ec] max-w-xl">
            Evaluating a public-sector solicitation? Review the full 13-step municipal sequence.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/government/procurement" className="btn-ghost-dark">
              Municipal methodology
            </Link>
            <Link to="/proposal" className="btn-on-dark">
              Request a Proposal
            </Link>
          </div>
        </div>
      </DarkSectionRule>
    </div>
  );
}
