import React from 'react';
import { COMPANY } from '../config/company';

const scope = [
  [
    'Public information',
    'Design service guides, notices and meeting archives for towns, counties and public agencies. Reconcile pages, files and redirects against a department-approved inventory.',
  ],
  [
    'Local publishing pilot',
    'In a fictional town, separate staff accounts reviewed and published a sample agenda with an HTML alternative. Local tests transferred 2,400 records and restored history and permissions. Agency integrations require separate testing.',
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
    'Prototype resident tasks, train authors and reviewers, and obtain agency acceptance before cutover. Document domain control, content export, third-party licenses and renewal terms.',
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
        Founder and project contact: {COMPANY.founder} ·{' '}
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
