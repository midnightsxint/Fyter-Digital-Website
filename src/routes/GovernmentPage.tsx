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
        title="Modern Government Websites. Built Around the Communities They Serve."
        description="Help residents find public information and complete everyday tasks. Give staff a clear way to publish updates, review documents and manage access."
        media={SITE_MEDIA.municipalCivic}
        maxWidthClass="max-w-4xl"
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
                Map permits, public records, applications, service requests, online forms, fee payments and routing.
                Identify the system of record, staff owner, receipt and accessible fallback. Scope GIS or ArcGIS maps
                with text alternatives. Distinguish ordinary links, embeds and API work. Explain that licenses, vendor
                interfaces and agency authorization determine feasibility.
              </p>
              <Link to="/demo/municipal?view=services" className="inline-link inline-block text-sm font-semibold">
                Inspect sample service guides
              </Link>
            </article>

            <article className="border-t-2 border-[var(--ink)] pt-6 space-y-3">
              <p className="figure-label">Task 03</p>
              <h2 className="text-2xl font-bold text-[var(--text)]">Publish urgent information.</h2>
              <p className="text-[var(--secondary)] leading-relaxed">
                Scope weather and flood sources, official alert authority, verification, approval, issue and expiry
                timestamps, update history, fallback when feeds are stale and separate opt-in email or SMS delivery.
                Require agency review, test procedures and channel providers. Describe a website as one communication
                channel. No promise of warning delivery. No real alert service is active in this demonstration.
              </p>
              <Link to="/demo/municipal?record=bulletin-2026-10-01-flood" className="inline-link inline-block text-sm font-semibold">
                View archived exercise bulletin example
              </Link>
            </article>

            <article className="border-t-2 border-[var(--ink)] pt-6 space-y-3">
              <p className="figure-label">Task 04</p>
              <h2 className="text-2xl font-bold text-[var(--text)]">Keep information current.</h2>
              <p className="text-[var(--secondary)] leading-relaxed">
                Explain permissioned editing, draft and approval stages, archival decisions, redirects, document
                remediation, training, analytics, hosting, security updates, backups and restore exercises. Intelligent
                search or translation assistance requires a separately evaluated source set, human oversight and
                fallback.
              </p>
              <Link to="/services/municipal-websites" className="inline-link inline-block text-sm font-semibold">
                Read municipal CMS &amp; migration scope
              </Link>
            </article>
          </div>
        </div>
      </SectionRule>

      <DarkSectionRule id="accessibility" className="bg-[var(--obsidian)]">
        <div className="container-fyter grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            <FigureCaption figure="03" label="Regulatory context & engineering practice" tone="dark" />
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
