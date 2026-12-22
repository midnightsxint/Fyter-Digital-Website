import React from 'react';
import { DarkPageHero, SectionRule } from '../components/EditorialPrimitives';
import { COMPANY } from '../config/company';
import { findRoute } from '../config/routes';
import { Link } from '../lib/router';

export function TermsPage() {
  const meta = findRoute('/terms');

  return (
    <div className="bg-[var(--paper)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Legal"
        label="Terms of Service"
        title="Website Terms of Service."
        description={`Governing access to and use of the ${COMPANY.legalName} website, interactive demonstrations, downloadable checklists and inquiry forms.`}
        compact
      />

      <SectionRule className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter max-w-3xl space-y-8 text-[var(--text)]">
          <div className="space-y-3 border-b border-[var(--hairline)] pb-6">
            <h2 className="text-xl font-bold">1. Acceptance and scope</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              By accessing this website, you agree to these Terms of Service and our{' '}
              <Link to="/privacy" className="inline-link font-medium">
                Privacy Policy
              </Link>
              . These terms govern general browsing of this site only. Client engineering engagements, municipal
              contracts, pricing, timelines and intellectual property transfer are governed exclusively by a separate
              written agreement signed by both parties.
            </p>
          </div>

          <div className="space-y-3 border-b border-[var(--hairline)] pb-6">
            <h2 className="text-xl font-bold">2. Interactive demonstrations and sample content</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              The Commercial Service Estimate demonstration and the Municipal Services demonstration (including the
              fictional Town of Alder Crossing) are provided strictly to illustrate interface design, accessibility and
              workflow architecture. Entries submitted inside those demonstrations are processed locally for preview
              purposes and do not transmit real service orders, public-records filings or official municipal notices.
            </p>
          </div>

          <div className="space-y-3 border-b border-[var(--hairline)] pb-6">
            <h2 className="text-xl font-bold">3. Intellectual property</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Unless otherwise noted, all original text, visual layouts, interface code, downloadable guides and the{' '}
              {COMPANY.brandName} logo appearing on this website are the property of {COMPANY.legalName} and may not be
              republished or resold for commercial use without prior written permission. Downloadable checklists and
              capability statements may be saved and shared internally to evaluate {COMPANY.legalName}.
            </p>
          </div>

          <div className="space-y-3 border-b border-[var(--hairline)] pb-6">
            <h2 className="text-xl font-bold">4. Proposals, inquiries and public solicitations</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Submitting an inquiry, website audit request or proposal request does not create a client relationship or
              bind either party to pricing or delivery terms. For government procurement, please share only public
              solicitation documents and route confidential submissions through your agency’s authorized portal.
            </p>
          </div>

          <div className="space-y-3 border-b border-[var(--hairline)] pb-6">
            <h2 className="text-xl font-bold">5. Availability and external links</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              This website is provided “as is” without warranties of uninterrupted availability. Optional external
              resources, including embedded audio playback or third-party references, remain subject to their
              respective providers’ terms and privacy practices.
            </p>
          </div>

          <div className="space-y-3 border-b border-[var(--hairline)] pb-6">
            <h2 className="text-xl font-bold">6. Governing law</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              These terms are governed by the laws of the State of South Carolina, without regard to conflict-of-law
              principles.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-bold">7. Questions</h2>
            <p className="text-[var(--secondary)] leading-relaxed">
              Questions regarding these terms may be sent directly to{' '}
              <a href={`mailto:${COMPANY.email}`} className="inline-link font-medium">
                {COMPANY.email}
              </a>
              .
            </p>
            <p className="text-xs font-mono uppercase tracking-[0.05em] text-[var(--secondary)] pt-2">
              {COMPANY.legalName} · {COMPANY.locationFull}
            </p>
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
