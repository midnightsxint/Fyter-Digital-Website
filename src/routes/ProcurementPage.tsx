import React from 'react';
import { Download, Printer } from 'lucide-react';
import { triggerCapabilityStatement } from '../components/BuyerDialogs';
import { DirectContact } from '../components/DirectContact';
import { FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { EvidenceCenter } from '../components/EvidenceCenter';
import { COMPANY } from '../config/company';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import {
  MIGRATION_SAMPLE_ROWS,
  OWNERSHIP_RESPONSIBILITY_MATRIX,
  PROCUREMENT_STEPS,
} from '../content/process';
import { buildProposalHref } from '../lib/proposalPreset';
import { Link } from '../lib/router';

const IMPLEMENTATION_PHASES = [
  'Discovery & inventory',
  'Design & build',
  'Migration & review',
  'Launch & support',
] as const;

export function ProcurementPage() {
  const meta = findRoute('/government/procurement');

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="bg-[var(--paper)] text-[var(--text)]">
      {/* Light document/evidence hero with P09 (screen) */}
      <section className="no-print border-b border-[var(--hairline)] bg-[var(--paper)]">
        <div className="container-fyter py-8 sm:py-12 space-y-6">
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
            <div className="lg:col-span-7 space-y-4">
              <p className="figure-label text-[var(--primary-text)]">
                Procurement · Agency evaluation guide
              </p>
              <h1 className="page-display font-bold text-[var(--text)]">
                Evaluate a municipal website project.
              </h1>
              <p className="text-base sm:text-[1.08rem] leading-[1.6] text-[var(--secondary)] max-w-[58ch]">
                Review how we would move your content, test resident tasks and hand publishing back to your staff.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {COMPANY.capabilityPdfUrl ? (
                  <a
                    href={COMPANY.capabilityPdfUrl}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      triggerCapabilityStatement();
                    }}
                    className="btn-primary gap-2 cursor-pointer"
                  >
                    <Download size={16} aria-hidden="true" />
                    <span>Capability statement · HTML &amp; PDF</span>
                  </a>
                ) : (
                  <Link to="/contact?division=government&intent=capability" className="btn-primary">
                    Request a Capability Statement
                  </Link>
                )}
                <Link to="/contact?division=government&intent=procurement" className="btn-secondary">
                  Request a presentation
                </Link>
                <Link
                  to={buildProposalHref({ division: 'government', service: 'municipal-websites' })}
                  className="btn-secondary"
                >
                  RFP inquiry
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-link inline-flex items-center gap-1.5 font-semibold min-h-[40px] cursor-pointer"
                >
                  <Printer size={15} aria-hidden="true" />
                  <span>Print this overview.</span>
                </button>
                {COMPANY.capabilityPdfUrl && (
                  <a
                    href={COMPANY.capabilityPdfUrl}
                    download
                    className="inline-link font-semibold min-h-[40px] inline-flex items-center"
                  >
                    Direct PDF download
                  </a>
                )}
              </div>

              <p className="rounded-md border border-[var(--hairline)] bg-[var(--wash)] px-3.5 py-2.5 text-xs text-[var(--secondary)] leading-relaxed max-w-2xl">
                Please use your agency’s authorized communication channel and share only public solicitation material.
                Direct contact: <DirectContact className="inline-link font-semibold" />
              </p>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <figure className="overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
                <img
                  src={SITE_MEDIA.p09GovMeetingRoom.src}
                  srcSet={SITE_MEDIA.p09GovMeetingRoom.srcSet}
                  sizes={SITE_MEDIA.p09GovMeetingRoom.sizes}
                  width={SITE_MEDIA.p09GovMeetingRoom.width}
                  height={SITE_MEDIA.p09GovMeetingRoom.height}
                  alt={SITE_MEDIA.p09GovMeetingRoom.alt}
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-[3/2] w-full object-cover object-center"
                />
                <figcaption className="px-4 py-2 text-[11px] text-[var(--secondary)] bg-[var(--card-surface-alt)] border-t border-[var(--hairline)]">
                  {SITE_MEDIA.p09GovMeetingRoom.note}
                </figcaption>
              </figure>

              <nav aria-label="Procurement page contents" className="rounded-xl border border-[var(--hairline)] bg-[var(--wash)] p-4">
                <p className="figure-label text-[var(--primary-text)] mb-2">Jump to section</p>
                <ol className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:text-sm">
                  <li><a href="#evidence" className="inline-link">1. Evidence center</a></li>
                  <li><a href="#implementation" className="inline-link">2. All 13 stages</a></li>
                  <li><a href="#scope-questions" className="inline-link">3. Migration sample</a></li>
                  <li><a href="#ownership" className="inline-link">4. Responsibility matrix</a></li>
                  <li><a href="#project-controls" className="inline-link">5. Security &amp; controls</a></li>
                  <li><a href="#related-links" className="inline-link">6. Related links</a></li>
                </ol>
              </nav>
            </div>
          </div>
        </div>
      </section>

      {/* Print-only crisp black-on-white header */}
      <div className="hidden print:block container-fyter pt-2 pb-4 border-b-2 border-black space-y-1">
        <p className="text-[10pt] font-mono uppercase">
          {COMPANY.legalName} · {COMPANY.locationFull} · PDF Revision Dec 25, 2026
        </p>
        <h1 className="text-xl font-bold">Evaluate a municipal website project</h1>
        <p className="text-[10pt]">
          Co-founders: {COMPANY.founder} · Phone: {COMPANY.phone} · Email: {COMPANY.email} · URL:{' '}
          {COMPANY.productionOrigin}/government/procurement
        </p>
      </div>

      {/* (1) Qualifications summary matching Statement.tsx & PDF metadata */}
      <section className="border-b border-[var(--hairline)] bg-[var(--wash)] py-8 sm:py-10">
        <div className="container-fyter grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-2">
            <FigureCaption figure="Qualifications" label="Identity & parity" />
            <h2 className="text-2xl font-bold text-[var(--text)]">{COMPANY.legalName}</h2>
            <p className="text-sm text-[var(--secondary)] leading-relaxed">
              {COMPANY.serviceArea}. Co-founded by {COMPANY.founder}. Direct contact:{' '}
              <a href={COMPANY.phoneHref} className="inline-link font-medium">{COMPANY.phone}</a> ·{' '}
              <a href={`mailto:${COMPANY.email}`} className="inline-link font-medium">{COMPANY.email}</a>.
            </p>
            <p className="text-xs text-[var(--secondary)]">
              HTML capability viewer and downloadable PDF share the same six section outline (PDF created Dec 25,
              2026). No past public awards are claimed on this page.
            </p>
          </div>
          <dl className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-lg border border-[var(--hairline)] bg-[var(--card-surface)] p-4">
              <dt className="font-bold text-[var(--text)]">Internal work</dt>
              <dd className="text-[var(--secondary)] mt-1">
                FYTER’s own website architecture, keyboard checks and documented build practices.
              </dd>
            </div>
            <div className="rounded-lg border border-[var(--hairline)] bg-[var(--card-surface)] p-4">
              <dt className="font-bold text-[var(--text)]">Fictional examples</dt>
              <dd className="text-[var(--secondary)] mt-1">
                Town of Alder Crossing demos and local pilot records used strictly for workflow evaluation.
              </dd>
            </div>
            <div className="rounded-lg border border-[var(--hairline)] bg-[var(--card-surface)] p-4">
              <dt className="font-bold text-[var(--text)]">Scoped delivery</dt>
              <dd className="text-[var(--secondary)] mt-1">
                Hosting, SSO/MFA, vendor APIs, remediation audits and SLAs confirmed per written agreement.
              </dd>
            </div>
            <div className="rounded-lg border border-[var(--hairline)] bg-[var(--card-surface)] p-4">
              <dt className="font-bold text-[var(--text)]">Independently confirmed references</dt>
              <dd className="text-[var(--secondary)] mt-1">
                Provided only with explicit clearance and confirmed scope when required by your solicitation.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* (2) Evidence Center */}
      <EvidenceCenter />

      {/* (3) Implementation — ALL 13 stages visibly rendered by default */}
      <SectionRule id="implementation" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div className="max-w-3xl space-y-2">
            <FigureCaption figure="01" label="Methodology · Visible by default" />
            <h2 className="section-heading">Implementation and acceptance (stages 1–13).</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Stages remain in exact order 1 through 13, grouped into four phases for readability. Every step lists its
              output, who accepts it, and what blocks advancement.
            </p>
          </div>

          <div className="space-y-8">
            {IMPLEMENTATION_PHASES.map((phase) => {
              const phaseSteps = PROCUREMENT_STEPS.filter((s) => s.phase === phase);
              return (
                <div key={phase} className="space-y-3">
                  <h3 className="text-lg font-bold text-[var(--text)] border-b border-[var(--hairline)] pb-1.5">
                    {phase}
                  </h3>
                  <div role="region" tabIndex={0} aria-label={phase} className="overflow-x-auto rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="bg-[var(--primary-soft)] text-[var(--text)] border-b border-[var(--hairline)]">
                        <tr>
                          <th scope="col" className="px-3.5 py-2.5 font-semibold w-12">#</th>
                          <th scope="col" className="px-3.5 py-2.5 font-semibold w-44">Stage</th>
                          <th scope="col" className="px-3.5 py-2.5 font-semibold">Output</th>
                          <th scope="col" className="px-3.5 py-2.5 font-semibold w-48">Accepted by</th>
                          <th scope="col" className="px-3.5 py-2.5 font-semibold w-56">Blocks advancement</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--hairline)]">
                        {phaseSteps.map((step) => (
                          <tr key={step.number} className="print-break-inside-avoid">
                            <td className="px-3.5 py-3 font-mono text-xs tabular-nums text-[var(--primary-text)] align-top">
                              {String(step.number).padStart(2, '0')}
                            </td>
                            <th scope="row" className="px-3.5 py-3 font-semibold text-[var(--text)] align-top">
                              {step.stage}
                            </th>
                            <td className="px-3.5 py-3 text-[var(--secondary)] align-top">{step.output}</td>
                            <td className="px-3.5 py-3 text-[var(--text)] align-top">{step.acceptedBy}</td>
                            <td className="px-3.5 py-3 text-[var(--secondary)] align-top">{step.blocker}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </SectionRule>

      {/* (4) Illustrative Migration Example Table — #scope-questions */}
      <SectionRule id="scope-questions" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div className="max-w-3xl space-y-2">
            <FigureCaption figure="02" label="Illustrative migration ledger" />
            <h2 className="section-heading">How content migration decisions are tracked.</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Every legacy page and document receives an explicit owner, disposition and acceptance test. No silent
              deletion and no blanket accessibility claim is permitted.
            </p>
          </div>

          <div role="region" tabIndex={0} aria-label="Content migration decisions" className="overflow-x-auto rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-[var(--primary-soft)] text-[var(--text)] border-b border-[var(--hairline)]">
                <tr>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Source path (text)</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Owner</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Decision</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Destination</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Accessibility action</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Redirect test</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Acceptance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                {MIGRATION_SAMPLE_ROWS.map((row) => (
                  <tr key={row.sourcePath} className="print-break-inside-avoid">
                    <td className="px-3.5 py-3 font-mono text-xs text-[var(--text)] align-top break-all">
                      {row.sourcePath}
                    </td>
                    <td className="px-3.5 py-3 text-[var(--text)] align-top">{row.owner}</td>
                    <td className="px-3.5 py-3 text-[var(--secondary)] align-top">{row.decision}</td>
                    <td className="px-3.5 py-3 text-[var(--secondary)] align-top">{row.destination}</td>
                    <td className="px-3.5 py-3 text-[var(--secondary)] align-top">{row.accessibilityAction}</td>
                    <td className="px-3.5 py-3 text-[var(--secondary)] align-top">{row.redirectTest}</td>
                    <td className="px-3.5 py-3 font-mono text-xs uppercase text-[var(--primary-text)] align-top">
                      {row.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-sm text-[var(--secondary)]">
            <div className="rounded-lg border border-[var(--hairline)] bg-[var(--wash)] p-4 space-y-1.5">
              <p className="font-bold text-[var(--text)]">Reconciliation totals tracked before launch</p>
              <p>
                Source count vs. imported count, missing files, duplicate records, broken internal links and
                unresolved owner exceptions.
              </p>
            </div>
            <div className="rounded-lg border border-[var(--hairline)] bg-[var(--wash)] p-4 space-y-1.5">
              <p className="font-bold text-[var(--text)]">Required migration gates</p>
              <p>
                Pilot import sample, agency approval of disposition sheet, final delta sync before cutover, rollback
                decision owner and portable export test.
              </p>
            </div>
          </div>

          <p className="text-xs text-[var(--secondary)] leading-relaxed">
            DOJ ADA Title II web rule generally specifies WCAG 2.1 AA for covered state and local government content;
            confirm deadlines on{' '}
            <a href="https://www.ada.gov/resources/web-rule-first-steps/" className="inline-link font-medium">
              ADA.gov
            </a>
            . FYTER uses WCAG 2.2 AA as an internal engineering target.
          </p>
        </div>
      </SectionRule>

      {/* (5) Responsibility matrix — #ownership */}
      <SectionRule id="ownership" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div className="max-w-3xl space-y-2">
            <FigureCaption figure="03" label="Shared responsibility" />
            <h2 className="section-heading">Agency supplies / FYTER scopes / Evidence before acceptance.</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Clear boundaries prevent surprises between legacy exports, vendor portals, security reviews and exit
              assistance.
            </p>
          </div>

          <div role="region" tabIndex={0} aria-label="Shared responsibilities" className="overflow-x-auto rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-[var(--primary-soft)] text-[var(--text)] border-b border-[var(--hairline)]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold w-44">Area</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Agency supplies</th>
                  <th scope="col" className="px-4 py-3 font-semibold">FYTER scopes</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Evidence before acceptance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                {OWNERSHIP_RESPONSIBILITY_MATRIX.map((row) => (
                  <tr key={row.area} className="print-break-inside-avoid">
                    <th scope="row" className="px-4 py-3 font-semibold text-[var(--text)] align-top">
                      {row.area}
                    </th>
                    <td className="px-4 py-3 text-[var(--secondary)] align-top">{row.agencySupplies}</td>
                    <td className="px-4 py-3 text-[var(--secondary)] align-top">{row.fyterScopes}</td>
                    <td className="px-4 py-3 text-[var(--text)] align-top">{row.evidenceBeforeAcceptance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </SectionRule>

      {/* (5b) Controls & transition — #project-controls */}
      <SectionRule id="project-controls" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div className="max-w-3xl space-y-2">
            <FigureCaption figure="04" label="Controls & transition" />
            <h2 className="section-heading">Governance, continuity and offboarding.</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Public evaluation summary only—privileged configuration details and private runbooks are exchanged
              strictly inside an active project under authorized agency channels.
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3 border-t border-[var(--hairline)] pt-6 text-sm">
            {[
              ['Named decision roles', 'Project sponsor, clerk, department approvers, IT reviewer and final signoff authority agreed in writing.'],
              ['Least privilege', 'Editor, reviewer and publisher access scoped per department with separate accounts—no shared passwords.'],
              ['Staff training', 'Hands-on exercises for posting agendas, updating notices and escalating issues before launch.'],
              ['Change approvals', 'Written scope change log separating build tasks, recurring services and third-party vendor fees.'],
              ['Monitoring ownership', 'Agreed owner for uptime alerts, certificate renewals, dependency patches and broken-link checks.'],
              ['Retention & records', 'Agency defines statutory retention policies; website CMS is not substituted for a records archive.'],
              ['Recovery objectives to agree', 'Target recovery point (RPO) and recovery time (RTO) agreed jointly with the selected cloud host.'],
              ['Restore witness', 'Scheduled isolated restore test witnessed by agency IT prior to relying on backups.'],
              ['Support & escalation', 'Support hours, severity definitions, response targets and direct escalation contacts documented in scope.'],
              ['Domain & account transfer', 'Registrar, DNS zone, cloud hosting and code repository owned by or transferred to the agency.'],
              ['Data formats', 'Documented portable export of pages, metadata, original files and redirect maps.'],
              ['Vendor licensing & termination', 'Third-party licenses listed separately with clear notice windows and exit assistance terms.'],
            ].map(([title, desc]) => (
              <div key={title} className="space-y-1 print-break-inside-avoid">
                <dt className="font-bold text-[var(--text)]">{title}</dt>
                <dd className="text-[var(--secondary)] leading-relaxed">{desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </SectionRule>

      {/* (6) Light bottom CTA & related links */}
      <SectionRule
        id="related-links"
        className="no-print bg-[var(--primary-soft)] text-[var(--text)] border-t border-[var(--hairline)]"
      >
        <div className="container-fyter flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <p className="figure-label text-[var(--primary-text)]">Next step · Municipal evaluation</p>
            <h2 className="text-2xl font-bold text-[var(--text)]">Ready to share a public solicitation or question?</h2>
            <p className="text-sm text-[var(--secondary)]">
              Direct contact: {COMPANY.founder} · <a href={COMPANY.phoneHref} className="inline-link font-medium">{COMPANY.phone}</a> ·{' '}
              <a href={`mailto:${COMPANY.email}`} className="inline-link font-medium">{COMPANY.email}</a>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to={buildProposalHref({ division: 'government', service: 'municipal-websites' })} className="btn-primary">
              Request a Municipal Proposal
            </Link>
            <Link to="/demo/municipal" className="btn-secondary">
              Open Municipal Demonstration
            </Link>
            <Link to="/services/accessibility" className="inline-link text-sm font-semibold">
              Accessibility approach
            </Link>
            <Link to="/process" className="inline-link text-sm font-semibold">
              Handoff process
            </Link>
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
