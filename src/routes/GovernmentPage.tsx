import React from 'react';
import { DarkPageHero, DarkSectionRule, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { Link } from '../lib/router';

export function GovernmentPage() {
  const meta = findRoute('/government');

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Government"
        label="Municipalities, counties & public agencies"
        title="Municipal websites for the people who use them."
        description="Bring services, meeting records and notices within reach of residents. Give department staff a clear path from first draft to public record."
        media={SITE_MEDIA.municipalCivic}
        maxWidthClass="max-w-4xl"
        footnote={<div className="flex flex-wrap gap-x-6"><Link className="inline-link-dark font-semibold" to="/government/procurement#evidence">Watch a staff handoff · 61 sec</Link><a href="#local-pilot" className="inline-link-dark inline-flex py-3 text-sm font-semibold">See the pilot screens</a></div>}
        actions={
          <>
            <Link to="/demo/municipal" className="btn-on-dark">
              Open Municipal Demonstration
            </Link>
            <Link to="/government/procurement" className="btn-ghost-dark">
              Procurement &amp; Qualifications
            </Link>
            <Link to="/proposal?division=government" className="btn-ghost-dark">
              Request a Municipal Proposal
            </Link>
          </>
        }
      />

      <SectionRule id="local-pilot" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-7">
          <FigureCaption figure="Pilot" label="Alder Crossing · fictional municipality" />
          <h2 className="section-heading">Who can change a public notice?</h2>
          <p className="prose-measure leading-relaxed">
            In a separate local pilot, a Public Works author changed a street closure notice. Residents could still
            find the original while a reviewer checked the update. A publisher released the new version.
            Restoring an earlier revision created a private draft and left the public notice in place.
          </p>
          <div className="grid gap-8 md:grid-cols-2">
            {[
              ['/alder-resident.jpg', 'Resident portal', 'Search published records by keyword and collection. Open the council agenda in HTML or download the plain text file.'],
              ['/alder-workspace.jpg', 'Staff workspace', 'A department author can see the revised notice awaiting review. Server permissions keep approval and publication with separate accounts.'],
            ].map(([src, title, caption]) => (
              <figure key={src} className="space-y-4">
                <a href={src} className="block">
                  <img src={src} alt={`Open the full ${title.toLowerCase()} screenshot from the local pilot`}
                    width="1440" height="900" loading="lazy" className="rounded-lg h-auto w-full border border-[var(--hairline)]" />
                </a>
                <figcaption><strong>{title}. </strong>{caption}</figcaption>
              </figure>
            ))}
          </div>
          <div className="grid gap-5 border-y border-[var(--hairline)] py-7 sm:grid-cols-3">
            {[
              ['2,400', 'Fictional records imported in the larger of two local tests.'],
              ['600', 'Document records, including repeated samples of a controlled PDF.'],
              ['4 of 4', 'Exported data tables matched after a clean reimport.'],
            ].map(([value, label]) => (
              <div key={value} className="space-y-2">
                <strong className="block text-4xl tracking-tight">{value}</strong>
                <p className="max-w-[32ch] text-[var(--secondary)]">{label}</p>
              </div>
            ))}
          </div>
          <p className="prose-measure leading-relaxed">The interactive demonstration on this site uses temporary browser data.
            The screenshots show a separate engineering exercise with persistent records. No municipal deployment or client outcome is claimed.</p>
          <Link to="/government/procurement#evidence" className="inline-link inline-flex py-3 font-semibold">Review the migration and recovery evidence</Link>
        </div>
      </SectionRule>

      <DarkSectionRule id="agency-fit" className="bg-[var(--ink)]">
        <div className="container-fyter grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            <FigureCaption figure="01" label="Governance first" tone="dark" />
            <h2 className="section-heading text-white">For towns, cities, counties and public agencies.</h2>
          </div>
          <div className="lg:col-span-7 space-y-4 prose-measure">
            <p className="text-[1.0625rem] leading-[1.65] text-[#e2ecfa]">
              A small town may have one editor covering every department. A city may need separate approval chains for
              utilities, planning and public safety. We define who can change what before selecting a content management
              system.
            </p>
            <p className="text-[#c4d5eb] leading-relaxed">
              This approach applies to municipal governments, county offices, special districts, public utilities and
              economic development organizations.
            </p>
          </div>
        </div>
      </DarkSectionRule>

      <SectionRule id="resident-tasks" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-12">
          <FigureCaption figure="02" label="Four core public-site responsibilities" />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <article className="border-t-2 border-[var(--ink)] pt-6 space-y-3">
              <p className="figure-label">Task 01</p>
              <h2 className="text-2xl font-bold text-[var(--text)]">Find the right service.</h2>
              <p className="text-[var(--secondary)] leading-relaxed">
                Organize around resident verbs. Search departments and staff, browse news, calendars, notices and
                accessible agendas, minutes and document libraries. Plan multilingual review and mobile access.
              </p>
              <Link to="/demo/municipal?view=meetings" className="inline-link inline-block text-sm font-semibold">
                Inspect sample meeting records
              </Link>
            </article>

            <article className="border-t-2 border-[var(--ink)] pt-6 space-y-3">
              <p className="figure-label">Task 02</p>
              <h2 className="text-2xl font-bold text-[var(--text)]">Complete a request.</h2>
              <p className="text-[var(--secondary)] leading-relaxed">
                A permit guide should tell residents what to prepare, where to apply and whom to call if a form fails.
                We identify the official record system and scope payment, GIS and service request connections with
                your vendors. Each connection needs an accessible alternative.
              </p>
              <Link to="/demo/municipal?view=services" className="inline-link inline-block text-sm font-semibold">
                Inspect sample service guides
              </Link>
            </article>

            <article className="border-t-2 border-[var(--ink)] pt-6 space-y-3">
              <p className="figure-label">Task 03</p>
              <h2 className="text-2xl font-bold text-[var(--text)]">Publish urgent information.</h2>
              <p className="text-[var(--secondary)] leading-relaxed">
                Decide who can issue an alert, when it expires and what residents see if the source stops updating.
                A website banner is one channel. Email and SMS alerts need separate providers, approvals and tests.
                The example below is a fictional exercise.
              </p>
              <Link to="/demo/municipal?record=bulletin-2026-10-01-flood" className="inline-link inline-block text-sm font-semibold">
                View archived exercise bulletin example
              </Link>
            </article>

            <article className="border-t-2 border-[var(--ink)] pt-6 space-y-3">
              <p className="figure-label">Task 04</p>
              <h2 className="text-2xl font-bold text-[var(--text)]">Keep information current.</h2>
              <p className="text-[var(--secondary)] leading-relaxed">
                A department author prepares a change. A reviewer checks the date, links, document alternatives
                and public wording before release. A revision log helps staff trace a correction.
              </p>
              <Link to="/services/municipal-websites" className="inline-link inline-block text-sm font-semibold">
                Read municipal CMS &amp; migration scope
              </Link>
              <Link className="inline-link block py-2 font-semibold" to="/demo/municipal?view=publishing">Try the staff publishing desk</Link>
            </article>
          </div>
        </div>
      </SectionRule>

      <SectionRule id="staff-publishing" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <FigureCaption figure="03" label="From migration to daily operations" />
            <h2 className="section-heading">What changes for your staff?</h2>
            <p className="text-[var(--secondary)]">The people responsible for each department help choose the CMS.
              We use their routine tasks to define acceptance and training.</p>
            <Link to="/contact?division=government&intent=consultation" className="inline-link inline-block py-3 font-semibold">
              Discuss a municipal project
            </Link>
          </div>
          <div className="lg:col-span-7 divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
            {[
              ['Move existing pages and documents', 'We inventory URLs, files and forms with department owners. Staff mark each item for migration, revision, retention or removal. Before launch, we compare counts, test redirects and confirm that residents can still find priority records.'],
              ['Set up publishing permissions', 'An editor should be able to update a service page without changing another department’s content. We map author, reviewer and publisher permissions and agree on how to handle absences and urgent approvals.'],
              ['Train editors with real tasks', 'Practice posting an agenda, adding a calendar date and correcting a notice in a private training site. Each role repeats a task independently. Agree on job aids, refresher sessions and an escalation contact.'],
              ['Plan hosting, support and exit', 'The proposal identifies the host, update owner, recovery tests and incident contacts. Define support hours, document maintenance, recurring fees and the process for returning records, media and account control to the agency.'],
            ].map(([title, detail]) => (
              <details key={title}>
                <summary className="cursor-pointer py-5 text-lg font-semibold">{title}</summary>
                <p className="pb-6 text-[var(--secondary)] leading-relaxed">{detail}</p>
              </details>
            ))}
          </div>
        </div>
      </SectionRule>

      <DarkSectionRule id="accessibility" className="bg-[var(--obsidian)]">
        <div className="container-fyter grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            <FigureCaption figure="04" label="Regulatory context & engineering practice" tone="dark" />
            <h2 className="section-heading text-white">Accessibility is part of the publishing process.</h2>
          </div>
          <div className="lg:col-span-7 space-y-4 prose-measure">
            <p className="text-[1.0625rem] leading-[1.65] text-[#e2ecfa]">
              For covered state and local government web content and mobile apps, the ADA Title II rule generally
              specifies WCAG 2.1 Level AA. We plan for accessible templates, documents, forms and third-party services,
              then combine automated checks with manual testing. Applicability, exceptions and timing depend on the
              public entity and content.
            </p>
            <p className="text-sm text-[#c4d5eb] leading-relaxed">
              Note: This FYTER Digital website uses WCAG 2.2 Level AA as its internal engineering objective, distinct
              from the regulatory standard applicable to public entities. This page is not legal advice or a compliance
              certification.
            </p>
            <div className="flex flex-wrap gap-5 pt-2 text-sm">
              <a
                href="https://www.ada.gov/resources/web-rule-first-steps/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link-dark font-semibold"
              >
                Official ADA.gov web rule guidance
              </a>
              <Link to="/services/accessibility" className="inline-link-dark font-semibold">
                Accessibility services
              </Link>
              <Link to="/accessibility" className="inline-link-dark font-semibold">
                Site accessibility statement
              </Link>
            </div>
          </div>
        </div>
      </DarkSectionRule>
    </div>
  );
}
