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
          title="Municipal procurement & qualifications."
          description={`${COMPANY.legalName} is a ${COMPANY.locationFull} website engineering firm founded by ${COMPANY.founder}. We scope municipal redesign, migration, staff publishing tools, hosting and ongoing support around the agency’s requirements.`}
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
                  <span>Read capability statement · HTML &amp; PDF</span>
                </a>
              ) : (
                <Link to="/contact?division=government&intent=capability" className="btn-on-dark">
                  Request a Capability Statement
                </Link>
              )}
              <Link to="/contact?division=government&intent=procurement" className="btn-ghost-dark">
                Ask about an RFP
              </Link>
              <button type="button" onClick={handlePrint} className="btn-ghost-dark gap-2">
                <Printer size={16} aria-hidden="true" />
                <span>Print this overview</span>
              </button>
            </>
          }
          footnote={
            <div className="text-sm text-[#c4d5eb] space-y-1 pt-2 border-t border-[var(--ink-border)] max-w-2xl">
              <p>
                Please use your agency’s authorized communication channel and share only public solicitation material.
              </p>
              <p>
                Direct contact:{' '}
                <DirectContact className="inline-link-dark font-medium" />
              </p>
              <p className="text-xs text-[#a5bedd]">
                No past public awards are claimed here. References are provided only with explicit clearance and
                confirmed scope.
              </p>
            </div>
          }
          aside={
            <aside className="surface-dark rounded-xl p-5">
              <p className="figure-label-dark mb-3">On this page</p>
              <nav aria-label="Procurement page contents">
                <ol className="space-y-2.5 text-sm">
                  <li>
                    <a href="#implementation" className="inline-link-dark">
                      1. Implementation and acceptance (13 steps)
                    </a>
                  </li>
                  <li>
                    <a href="#scope-questions" className="inline-link-dark">
                      2. Scope questions we resolve together
                    </a>
                  </li>
                  <li>
                    <a href="#project-controls" className="inline-link-dark">
                      3. Project controls &amp; technical approach
                    </a>
                  </li>
                  <li>
                    <a href="#related-links" className="inline-link-dark">
                      4. Demonstration &amp; proposal links
                    </a>
                  </li>
                  <li><a href="#evidence" className="inline-link-dark">5. Pilot results and data ownership</a></li>
                </ol>
              </nav>
            </aside>
          }
        />
      </div>

      {/* Print-only clean black-on-white header */}
      <div className="hidden print:block container-fyter pt-4 pb-6 border-b border-black">
        <p className="text-xs font-mono uppercase">{COMPANY.legalName} · {COMPANY.locationFull}</p>
        <h1 className="text-2xl font-bold mt-1">Procurement &amp; Qualifications Overview</h1>
        <p className="text-sm mt-2">
          Founded by {COMPANY.founder}. Phone {COMPANY.phone}. No past public awards are claimed here.
        </p>
      </div>

      {/* 13-step implementation sequence */}
      <SectionRule id="implementation" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div>
            <FigureCaption figure="01" label="Methodology" className="mb-2" />
            <h2 className="section-heading">Implementation and acceptance.</h2>
          </div>

          <ol className="divide-y divide-[var(--hairline)] border border-[var(--hairline)] bg-[var(--paper)] rounded-xl overflow-hidden">
            {PROCUREMENT_STEPS.map((step) => (
              <li
                key={step.number}
                className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 px-5 py-4 print-break-inside-avoid items-baseline"
              >
                <span className="figure-label sm:col-span-1 tabular-nums">{String(step.number).padStart(2, '0')}</span>
                <span className="font-semibold text-[var(--text)] sm:col-span-4">{step.stage}</span>
                <span className="text-sm text-[var(--secondary)] sm:col-span-7">{step.output}</span>
              </li>
            ))}
          </ol>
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
                    <th scope="row" className="py-4 pr-6 text-sm font-semibold text-[var(--text)] align-top">
                      {row.topic}
                    </th>
                    <td className="py-4 text-sm text-[var(--secondary)] align-top">{row.resolution}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </SectionRule>

      <SectionRule className="bg-[var(--paper)]">
        <div className="container-fyter grid gap-10 md:grid-cols-2">
          <div className="space-y-4 print-break-inside-avoid">
            <FigureCaption figure="Plan" label="Illustrative schedule" />
            <h2 className="section-heading">What staff would review.</h2>
            <p>For a small migration, the agency and project lead could use these checkpoints. Document volume, approvals and integrations determine the actual schedule.</p>
            <ol className="divide-y divide-[var(--hairline)]">
              {[
                ['Weeks 1–2','Inventory pages and documents, identify owners and agree on resident tasks.'],
                ['Weeks 3–4','Approve navigation, CMS roles, prototype templates and redirect map.'],
                ['Weeks 5–7','Migrate approved content and test search, keyboard access, forms and priority PDFs.'],
                ['Week 8','Train editors, rehearse restore and rollback, then obtain agency acceptance before launch.'],
              ].map(([week,detail])=><li key={week} className="grid grid-cols-[6rem_1fr] gap-3 py-3 text-sm"><strong>{week}</strong>{detail}</li>)}
            </ol>
          </div>
          <div className="space-y-4">
            <FigureCaption figure="Scope" label="Demonstration and options" />
            <h2 className="section-heading">What you can verify today.</h2>
            <p>In the fictional town directory, search for “sidewalk” and follow the notice to the agenda and meeting minutes. Review the resident path before specifying your own document library.</p>
            <Link className="inline-link" to="/demo/municipal?q=sidewalk">Try the records search</Link>
            <p>Use the staff simulation to draft a sample notice, switch to the clerk role and publish it to the resident directory. Edits stay in this browser session.</p>
            <Link className="inline-link" to="/demo/municipal?view=publishing">Try the staff publishing desk</Link>
            <p>Emergency alerts, translated content, live calendars, payments, service requests and GIS connections would require agency approval, vendor access and separate testing.</p>
            <p>The ADA Title II web rule generally specifies WCAG 2.1 AA for covered state and local government content. Confirm applicability, deadlines and exceptions with your accessibility lead. FYTER uses WCAG 2.2 AA as its internal engineering target. Include keyboard, assistive technology and document remediation checks in acceptance.</p>
            <a href="https://www.ada.gov/notices/2024/03/08/web-rule/" className="inline-link">U.S. Department of Justice guidance on the web rule</a>
          </div>
        </div>
      </SectionRule>

      <SectionRule id="evidence" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <FigureCaption figure="Review" label="Procurement evidence" />
          <h2 className="section-heading">What to request before award.</h2>
          <div className="grid gap-8 md:grid-cols-[1fr_15rem] items-center">
            <div className="space-y-5 leading-relaxed">
              <h3 className="text-2xl font-semibold">An exercise your evaluation team can repeat</h3>
              <p className="prose-measure">Alder Crossing is a fictional town. The following checks ran in a
                separate local pilot. Use them to decide what your agency wants to witness before acceptance.</p>
              <ol className="space-y-5">
                {[
                  ['Route a request', 'Select a path light at the bridge. Public Works can assign and resolve the sample request. The clerk cannot see it. No personal information is needed.'],
                  ['Review an agenda', 'A clerk uploads a controlled training PDF. Check the HTML alternative, confirm the file is private, then approve and publish from separate accounts. General uploads need a scanning service and document review.'],
                  ['Take a copy', 'We checked every internal link and old address in local tests of 240 and 2,400 records. All four exported tables matched after reimport. A separate restore preserved staff permissions and publishing history.'],
                ].map(([heading, detail], i) => (
                  <li key={heading} className="grid grid-cols-[2rem_1fr] gap-3">
                    <span className="figure-label pt-1" aria-hidden="true">0{i+1}</span>
                    <div><h4 className="text-lg font-semibold">{heading}</h4><p className="text-[var(--secondary)]">{detail}</p></div>
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                <Link to="/government#local-pilot" className="inline-link inline-block py-3 font-semibold">See the resident and staff screens</Link>
                <Link to="/contact?division=government&intent=procurement" className="inline-link inline-block py-3 font-semibold">Request a guided demonstration</Link>
              </div>
            </div>
            <figure className="mx-auto max-w-[15rem] space-y-3">
              <img src="/alder-request.jpg" alt="Fictional path lighting request with Bridge selected as the location" loading="lazy" width="390" height="844" className="w-full h-auto rounded-2xl border border-[var(--hairline)] shadow-lg" />
              <figcaption className="text-sm text-[var(--secondary)]">Resident practice form on a phone. Requests stay on the test computer.</figcaption>
            </figure>
          </div>
          <dl className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
            {[
              ['Working examples', 'Our public demonstrations use fictional records. They show how a proposed workflow could work. Request permission-cleared references separately if your solicitation requires them.'],
              ['Content and account ownership', 'Identify the agency as the proposed owner of its content, domain access and administrative accounts. Require a sample export of pages, original files, metadata and redirects. List third-party license and transfer restrictions separately.'],
              ['Testing and handoff', 'Request a migration reconciliation report, accessibility findings and retest log, restore results, role-specific training exercise and signed user acceptance checklist.'],
              ['Post-launch service', 'Define the hosting provider, patch and backup responsibilities, support channels, response windows, renewal price and exit assistance in writing. Service levels depend on the agreed scope.'],
            ].map(([label, detail]) => (
              <div key={label} className="grid gap-2 py-5 md:grid-cols-[1fr_2fr] print-break-inside-avoid">
                <dt className="text-lg font-bold">{label}</dt>
                <dd className="text-[var(--secondary)] leading-relaxed">{detail}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-5 font-semibold no-print">
            <Link className="inline-link py-2" to="/work/municipal-services">Review the fictional municipal case</Link>
            <Link className="inline-link py-2" to="/contact?division=government&intent=consultation">Request project discovery</Link>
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
              Agree on a project lead, review dates, acceptance criteria and a change log. We separate implementation
              costs from recurring services and third-party fees.
            </p>
          </div>

          <div className="space-y-3 print-break-inside-avoid">
            <FigureCaption figure="04" label="Engineering" />
            <h2 className="text-2xl font-bold text-[var(--text)]">Technical approach.</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Choose the CMS after reviewing staff needs, export options and existing systems. Separate preview from
              production, assign the least access required and test recovery before relying on backups.
            </p>
          </div>
        </div>
      </SectionRule>

      <SectionRule id="related-links" className="no-print bg-[var(--obsidian)] on-dark border-t border-[var(--ink-border)]">
        <div className="container-fyter flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap gap-3">
            <Link to="/proposal?division=government" className="btn-on-dark">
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
