import React from 'react';
import { COMPANY } from '../config/company';

const scope = [
  [
    'Public information',
    'Organize departments, services, public notices, agendas and minutes around the tasks residents need to complete. Map legacy URLs, inventories and records before migration.',
  ],
  [
    'Publishing and integrations',
    'Plan staff roles, review queues, calendars, emergency notices and accessible forms. Scope GIS, payments, language access and existing systems with the agency and its vendors.',
  ],
  [
    'Accessibility review',
    'Test keyboard paths, focus, screen-reader labels, contrast, zoom and priority documents. Report barriers and retest fixes against the agreed standard. FYTER’s internal target is WCAG 2.2 AA.',
  ],
  [
    'Security and continuity',
    'Define least-privilege access, update responsibilities, backup frequency and recovery tests. Select hosting and support terms with the agency before implementation.',
  ],
  [
    'Implementation and handoff',
    'Confirm requirements, prototype key tasks, migrate content and obtain acceptance before cutover. Deliver staff training, ownership records and a rollback plan.',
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
