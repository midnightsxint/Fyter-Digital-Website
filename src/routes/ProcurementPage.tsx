import { EvidenceCenter } from '../components/EvidenceCenter';
import { DirectContact } from '../components/DirectContact';
import React from 'react';
import { Download, Printer } from 'lucide-react';
import { triggerCapabilityStatement } from '../components/CapabilityStatementModal';
import { DarkPageHero, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { COMPANY } from '../config/company';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { PROCUREMENT_SCOPE_QUESTIONS, PROCUREMENT_STEPS } from '../content/process';
import { Link } from '../lib/router';

export function ProcurementPage() {
  const meta = findRoute('/government/procurement');

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="bg-[var(--paper)]">
      {/* Screen-only dark obsidian hero; print renders clean black-on-white below */}
      <div className="no-print">
        <DarkPageHero
          breadcrumbs={meta?.breadcrumb ?? []}
          figure="Procurement"
          label="Agency evaluation guide"
          title="Municipal website evaluation."
          description={`${COMPANY.legalName} scopes redesign, migration, staff publishing, hosting and support around your agency’s requirements. Explore our fictional municipal pilot and local test results.`}
          media={SITE_MEDIA.municipalCivic}
          actions={
            <>
              {COMPANY.capabilityPdfUrl ? (
                <a
                  href={COMPANY.capabilityPdfUrl}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    triggerCapabilityStatement();
                  }}
                  className="btn-on-dark gap-2 cursor-pointer"
                >
                  <Download size={16} aria-hidden="true" />
                  <span>Capability statement · HTML &amp; PDF</span>
                </a>
              ) : (
                <Link to="/contact?division=government&intent=capability" className="btn-on-dark">
                  Request a Capability Statement
                </Link>
              )}
              <Link to="/contact?division=government&intent=procurement" className="btn-ghost-dark">
                Request a presentation
              </Link>
              <nav className="agency-jumps" aria-label="Evaluation shortcuts">
                <Link to="/government/procurement#evidence">Pilot evidence</Link>
                <Link to="/government/procurement#implementation">Implementation</Link>
                <Link to="/proposal?division=government&service=municipal-websites">RFP inquiry</Link>
              </nav>
              <button type="button" onClick={handlePrint} className="inline-link-dark gap-2 inline-flex items-center min-h-11">
                <Printer size={16} aria-hidden="true" />
                <span>Print this overview</span>
              </button>
            </>
          }
          footnote={
            <div className="text-sm text-[#c4d5eb] space-y-1 pt-2 border-t border-[var(--ink-border)] max-w-2xl">
              <p>
                Please use your agency’s authorized communication channel and share only public solicitation
                material.
              </p>
              <p>
                Direct contact: <DirectContact className="inline-link-dark font-medium" />
              </p>
              <p className="text-xs text-[#a5bedd]">
                No past public awards are claimed here. References are provided only with explicit clearance
                and confirmed scope.
              </p>
            </div>
          }
          aside={
            <aside className="surface-dark rounded-xl p-5">
              <p className="figure-label-dark mb-3">On this page</p>
              <nav aria-label="Procurement page contents">
                <ol className="space-y-2.5 text-sm">
                  {[
                    ['#evidence', 'Pilot screens and staff training'],
                    ['#implementation', 'Migration and acceptance'],
                    ['#scope-questions', 'Scope and accessibility'],
                    ['#ownership', 'Ownership, export and support'],
                    ['#project-controls', 'Security and project controls'],
                    ['#related-links', 'Demonstrations and proposals'],
                  ].map(([href, label], i) => (
                    <li key={href}>
                      <a href={href} className="inline-link-dark">
                        {i + 1}. {label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
          }
        />
      </div>

      {/* Print-only clean black-on-white header */}
      <div className="hidden print:block container-fyter pt-4 pb-6 border-b border-black">
        <p className="text-xs font-mono uppercase">
          {COMPANY.legalName} · {COMPANY.locationFull}
        </p>
        <h1 className="text-2xl font-bold mt-1">Procurement &amp; Qualifications Overview</h1>
        <p className="text-sm mt-2">
          Founded by {COMPANY.founder}. Phone {COMPANY.phone}. No past public awards are claimed here.
        </p>
      </div>

      <EvidenceCenter />
      <SectionRule id="implementation" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div>
            <FigureCaption figure="01" label="Methodology" className="mb-2" />
            <h2 className="section-heading">Implementation and acceptance.</h2>
          </div>

          <p className="max-w-[64ch]">
            Start with a department inventory. Agree on redirects, document priorities and success criteria
            before migration. Rehearse training, recovery and cutover before agency signoff.
          </p>
          <details>
            <summary className="case-link cursor-pointer">View all 13 implementation steps ↓</summary>
            <ol className="divide-y divide-[var(--hairline)] border border-[var(--hairline)] bg-[var(--paper)] rounded-xl overflow-hidden">
              {PROCUREMENT_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 px-5 py-4 print-break-inside-avoid items-baseline"
                >
                  <span className="figure-label sm:col-span-1 tabular-nums">
                    {String(step.number).padStart(2, '0')}
                  </span>
                  <span className="font-semibold text-[var(--text)] sm:col-span-4">{step.stage}</span>
                  <span className="text-sm text-[var(--secondary)] sm:col-span-7">{step.output}</span>
                </li>
              ))}
            </ol>
          </details>
        </div>
      </SectionRule>

      {/* Scope questions HTML table */}
      <SectionRule id="scope-questions" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div className="max-w-2xl space-y-2">
            <FigureCaption figure="02" label="Discovery items" />
            <h2 className="section-heading">Scope questions we resolve together.</h2>
            <p className="text-sm text-[var(--secondary)]">Define these items in the written agreement.</p>
          </div>

          <details>
            <summary className="case-link cursor-pointer">Review the scope checklist ↓</summary>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b-2 border-[var(--text)]">
                    <th scope="col" className="py-3 pr-6 text-sm font-semibold text-[var(--text)] w-2/5">
                      Scope question
                    </th>
                    <th scope="col" className="py-3 text-sm font-semibold text-[var(--text)]">
                      How it is resolved in scope
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {PROCUREMENT_SCOPE_QUESTIONS.map((row) => (
                    <tr key={row.topic} className="print-break-inside-avoid">
                      <th
                        scope="row"
                        className="py-4 pr-6 text-sm font-semibold text-[var(--text)] align-top"
                      >
                        {row.topic}
                      </th>
                      <td className="py-4 text-sm text-[var(--secondary)] align-top">{row.resolution}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      </SectionRule>

      <SectionRule className="bg-[var(--paper)]">
        <div className="container-fyter grid gap-10 md:grid-cols-2">
          <div className="space-y-4 print-break-inside-avoid">
            <FigureCaption figure="Plan" label="Illustrative schedule" />
            <h2 className="section-heading">What staff would review.</h2>
            <p>
              For a small migration, the agency and project lead could use these checkpoints. Document volume,
              approvals and integrations determine the actual schedule.
            </p>
            <ol className="divide-y divide-[var(--hairline)]">
              {[
                ['Weeks 1–2', 'Inventory pages and documents, identify owners and agree on resident tasks.'],
                ['Weeks 3–4', 'Approve navigation, CMS roles, prototype templates and redirect map.'],
                [
                  'Weeks 5–7',
                  'Migrate approved content and test search, keyboard access, forms and priority PDFs.',
                ],
                [
                  'Week 8',
                  'Train editors, rehearse restore and rollback, then obtain agency acceptance before launch.',
                ],
              ].map(([week, detail]) => (
                <li key={week} className="grid grid-cols-[6rem_1fr] gap-3 py-3 text-sm">
                  <strong>{week}</strong>
                  {detail}
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-4">
            <FigureCaption figure="Scope" label="Demonstration and options" />
            <h2 className="section-heading">What you can verify today.</h2>
            <p>
              In the fictional town directory, search for “sidewalk” and follow the notice to the agenda and
              meeting minutes. Review the resident path before specifying your own document library.
            </p>
            <Link className="inline-link" to="/demo/municipal?q=sidewalk">
              Try the records search
            </Link>
            <p>
              Use the staff simulation to draft a sample notice, switch to the clerk role and publish it to
              the resident directory. Edits stay in this browser session.
            </p>
            <Link className="inline-link" to="/demo/municipal?view=publishing">
              Try the staff publishing desk
            </Link>
            <p>
              Emergency alerts, translated content, live calendars, payments, service requests and GIS
              connections would require agency approval, vendor access and separate testing.
            </p>
            <p>
              The ADA Title II web rule generally specifies WCAG 2.1 AA for covered state and local government
              content. Confirm applicability, deadlines and exceptions with your accessibility lead. FYTER
              uses WCAG 2.2 AA as its internal engineering target. Include keyboard, assistive technology and
              document remediation checks in acceptance.
            </p>
            <a href="https://www.ada.gov/notices/2024/03/08/web-rule/" className="inline-link">
              U.S. Department of Justice guidance on the web rule
            </a>
          </div>
        </div>
      </SectionRule>

      <SectionRule id="ownership" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <FigureCaption figure="Handoff" label="Procurement evidence" />
          <h2 className="section-heading">Who keeps the keys?</h2>
          <dl className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
            {[
              [
                'Working examples',
                'Our public demonstrations use fictional records. They show how a proposed workflow could work. Request permission-cleared references separately if your solicitation requires them.',
              ],
              [
                'Content and account ownership',
                'Identify the agency as the proposed owner of its content, domain access and administrative accounts. Require a sample export of pages, original files, metadata and redirects. List third-party license and transfer restrictions separately.',
              ],
              [
                'Testing and handoff',
                'Request a migration reconciliation report, accessibility findings and retest log, restore results, role-specific training exercise and signed user acceptance checklist.',
              ],
              [
                'Post-launch service',
                'Define the hosting provider, patch and backup responsibilities, support channels, response windows, renewal price and exit assistance in writing. Service levels depend on the agreed scope.',
              ],
            ].map(([label, detail]) => (
              <div key={label} className="grid gap-2 py-5 md:grid-cols-[1fr_2fr] print-break-inside-avoid">
                <dt className="text-lg font-bold">{label}</dt>
                <dd className="text-[var(--secondary)] leading-relaxed">{detail}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-5 font-semibold no-print">
            <Link className="inline-link py-2" to="/work/municipal-services">
              Review the fictional municipal case
            </Link>
            <Link className="inline-link py-2" to="/contact?division=government&intent=consultation">
              Request project discovery
            </Link>
          </div>
        </div>
      </SectionRule>

      {/* Project controls & Technical approach */}
      <SectionRule id="project-controls" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="space-y-3 print-break-inside-avoid">
            <FigureCaption figure="03" label="Governance" />
            <h2 className="text-2xl font-bold text-[var(--text)]">Project controls.</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Agree on a project lead, review dates, acceptance criteria and a change log. We separate
              implementation costs from recurring services and third-party fees.
            </p>
          </div>

          <div className="space-y-3 print-break-inside-avoid">
            <FigureCaption figure="04" label="Engineering" />
            <h2 className="text-2xl font-bold text-[var(--text)]">Technical approach.</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Choose the CMS after reviewing staff needs, export options and existing systems. Separate
              preview from production, assign the least access required and test recovery before relying on
              backups.
            </p>
          </div>
        </div>
      </SectionRule>

      <SectionRule
        id="related-links"
        className="no-print bg-[var(--obsidian)] on-dark border-t border-[var(--ink-border)]"
      >
        <div className="container-fyter flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap gap-3">
            <Link to="/proposal?division=government&service=municipal-websites" className="btn-on-dark">
              Request a Municipal Proposal
            </Link>
            <Link to="/demo/municipal" className="btn-ghost-dark">
              Open Municipal Demonstration
            </Link>
          </div>
          <div className="flex flex-wrap gap-5 text-sm">
            <Link to="/services/accessibility" className="inline-link-dark font-medium">
              Accessibility approach
            </Link>
            <Link to="/services/municipal-websites" className="inline-link-dark font-medium">
              Municipal services
            </Link>
            <Link to="/process" className="inline-link-dark font-medium">
              Handoff process
            </Link>
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
