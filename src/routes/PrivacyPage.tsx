import React from 'react';
import { DarkPageHero, SectionRule } from '../components/EditorialPrimitives';
import { COMPANY } from '../config/company';
import { PUBLIC_FLAGS } from '../config/flags';
import { findRoute } from '../config/routes';

export function PrivacyPage() {
  const meta = findRoute('/privacy');

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Privacy"
        label={COMPANY.legalName}
        title="How we handle your information."
        description={`${COMPANY.legalName} uses the details you send to review your request, respond and manage project discussions. Please leave out passwords, payment information and confidential records.`}
        compact
      />

      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter max-w-3xl space-y-8">
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--text)]">Information you choose to send</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Proposal, contact and audit forms ask only for the fields needed to understand your project—such as your
              name, organization, email address, website URL (if provided), requested service and project notes. No file
              uploads are accepted. When online delivery is unavailable in this environment, forms do not submit or
              store your entries on a server; you can email{' '}
              <a href={`mailto:${COMPANY.email}`} className="inline-link font-medium">
                {COMPANY.email}
              </a>{' '}
              directly instead.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--text)]">Demonstrations</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Our demonstrations use sample information. They do not submit service requests, store personal details or
              log search terms entered inside the Town of Alder Crossing directory.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--text)]">Technical logs &amp; recipients</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Standard hosting infrastructure may record brief request metadata (such as timestamp, route path and
              HTTP status code) to operate and protect the site. The application server does not log inquiry form
              bodies. If an external intake relay or CRM connector is configured for production, submissions are routed
              exclusively over authenticated HTTPS to that designated FYTER Digital intake destination.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--text)]">Analytics, cookies &amp; optional soundtrack</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              {PUBLIC_FLAGS.analyticsEnabled && PUBLIC_FLAGS.analyticsProvider
                ? `Approved analytics provider active: ${PUBLIC_FLAGS.analyticsProvider}.`
                : 'No optional analytics, advertising pixels or tracking cookies are enabled by default on this website.'}{' '}
              The optional soundtrack player uses YouTube’s privacy-enhanced embed mode (
              <code className="font-mono text-xs text-[var(--text)]">youtube-nocookie.com</code>) and loads only if you
              explicitly click to open and play a track.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--text)]">Retention &amp; requests</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Project inquiries are kept only as long as reasonably needed to respond, evaluate scope or manage an
              active agreement, subject to legal obligations and owner-confirmed retention schedules. To ask about
              access, correction or deletion of information you previously emailed or submitted, write to{' '}
              <a href={`mailto:${COMPANY.email}`} className="inline-link font-medium">
                {COMPANY.email}
              </a>
              .
            </p>
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
