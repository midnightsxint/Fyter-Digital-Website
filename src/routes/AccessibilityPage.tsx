import React from 'react';
import { DarkPageHero, SectionRule } from '../components/EditorialPrimitives';
import { COMPANY } from '../config/company';
import { findRoute } from '../config/routes';
import { Link } from '../lib/router';

export function AccessibilityPage() {
  const meta = findRoute('/accessibility');

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Statement"
        label="WCAG 2.2 Level AA target"
        title="Accessibility at FYTER Digital."
        description={
          <>
            We aim to meet WCAG 2.2 Level AA on this website. If a page or form is difficult to use, email{' '}
            <a href={`mailto:${COMPANY.email}`} className="inline-link-dark font-semibold">
              {COMPANY.email}
            </a>{' '}
            with the page, the task and your preferred format. You may include the device or assistive technology you
            used. Please omit sensitive information.
          </>
        }
        compact
        actions={
          <a href={`mailto:${COMPANY.email}`} className="btn-on-dark">
            Email {COMPANY.email}
          </a>
        }
      />

      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-[var(--text)]">Engineering practices used here</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-[var(--secondary)] leading-relaxed">
              <li>Semantic landmarks, logical heading order and a visible skip link to main content.</li>
              <li>Native HTML buttons, links, disclosures, tables and labeled form controls.</li>
              <li>Keyboard-accessible menus that close on Escape and return focus to their trigger.</li>
              <li>High-contrast two-tone focus indicators and 44px minimum target heights where feasible.</li>
              <li>Support for reduced-motion preferences and CSS container-query layout previews.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-bold text-[var(--text)]">Scope and review note</h2>
            <p className="text-sm text-[var(--secondary)] leading-relaxed">
              Automated checks and targeted browser inspections are part of our engineering workflow, but this statement
              is not a legal compliance certification. Independent manual screen-reader verification across all
              assistive-technology combinations remains recommended prior to formal public launch.
            </p>
            <p className="text-sm text-[var(--secondary)]">
              Last formal third-party accessibility review date:{' '}
              <span className="font-medium text-[var(--text)]">
                {COMPANY.accessibilityLastReviewDate ?? 'Not yet recorded'}
              </span>
            </p>
            <Link to="/services/accessibility" className="inline-link inline-block text-sm font-semibold">
              Read how we approach accessibility for client sites
            </Link>
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
