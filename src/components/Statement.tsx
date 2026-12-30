import React from 'react';
import { COMPANY } from '../config/company';

const scope = [
  [
    'Public information',
    'Design service guides, notices and meeting archives for towns, counties and public agencies. Reconcile pages, files and redirects against a department-approved inventory.',
  ],
  [
    'Local publishing pilot',
    'In fictional Alder Crossing, separate staff accounts reviewed and released a sample PDF with an HTML alternative. After reimport of 2,400 synthetic records, four table checksums matched. An encrypted local restore preserved permissions and history.',
  ],
  [
    'Accessibility review',
    'Plan for WCAG 2.1 AA where Title II applies and any additional contract terms. Check keyboard, screen reader, reflow and document access. Record barriers and retest fixes. Our internal target is WCAG 2.2 AA.',
  ],
  [
    'Security and continuity',
    'Agree on least privilege, multifactor access, hosting, support hours, incident contacts and update ownership. Require a timed restore test and rollback rehearsal before launch.',
  ],
  [
    'Implementation and handoff',
    'Prototype resident tasks, train authors and reviewers, and obtain agency acceptance before cutover. Specify agency domain control, transferable files, staff access, support hours and exit terms.',
  ],
];
export function Statement({ logo = COMPANY.logo.src as string }: { logo?: string }) {
  return (
    <article className="statement">
      <div className="statement-top">
        <img src={logo} alt={COMPANY.logo.alt} width="180" height="60" />
        <p>PUBLIC SECTOR &nbsp; / &nbsp; QUALIFICATIONS</p>
      </div>
      <h2>Municipal Capability Statement</h2>
      <p>
        {COMPANY.legalName} · {COMPANY.locationFull} · Nationwide by scope
      </p>
      <p>
        Co-Founders and project contact · {COMPANY.founder} ·{' '}
        <a href={COMPANY.productionOrigin}>{new URL(COMPANY.productionOrigin).hostname}</a>
      </p>
      {scope.map(([title, detail]) => (
        <section key={title}>
          <h3>{title}</h3>
          <p>{detail}</p>
        </section>
      ))}
      <section>
        <h3>Procurement contact</h3>
        <p>
          <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>{' '}
          {COMPANY.email && <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>}
        </p>
        <p>
          Use the designated agency portal for restricted materials. This overview describes proposed capabilities.
          No public awards, certifications or registrations are claimed.
        </p>
      </section>
    </article>
  );
}
