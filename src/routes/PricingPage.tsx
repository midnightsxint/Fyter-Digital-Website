import React from 'react';
import { FileText } from 'lucide-react';
import { DarkPageHero, DarkSectionRule, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { SITE_MEDIA } from '../config/media';
import { COMMERCIAL_TIERS } from '../config/pricing';
import { findRoute } from '../config/routes';
import { Link } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';

export function PricingPage() {
  const meta = findRoute('/pricing');
  const { setDossierOpen, playClick } = useSensory();

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Commercial pricing"
        label="Written proposals"
        title="Compare commercial website options."
        description="Choose the closest fit. We’ll confirm the work and costs in a written proposal."
        media={SITE_MEDIA.commercialShowcase}
        compact
      />

      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div className="divide-y divide-[var(--hairline)] border border-[var(--hairline)] bg-[var(--paper)] rounded-xl overflow-hidden shadow-[0_14px_34px_-24px_rgba(3,10,20,0.22)]">
            {COMMERCIAL_TIERS.map((tier, idx) => {
              const proposalLink =
                tier.slug === 'enterprise'
                  ? `/proposal?division=enterprise&tier=${tier.slug}`
                  : `/proposal?division=commercial&tier=${tier.slug}`;
              return (
                <article
                  key={tier.slug}
                  className="p-6 md:p-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start transition-colors hover:bg-[#f7faff]"
                >
                  <div className="lg:col-span-4 space-y-2">
                    <span className="figure-label">Option 0{idx + 1}</span>
                    <h2 className="text-2xl font-bold text-[var(--text)]">{tier.name}</h2>
                    <p className="text-base font-medium text-[var(--text)]">{tier.tagline}</p>
                    <p className="text-sm text-[var(--secondary)] leading-relaxed">{tier.scopeSummary}</p>
                  </div>

                  <div className="lg:col-span-5 space-y-3">
                    <p className="figure-label">Planning question</p>
                    <p>{tier.scopeSummary}</p>
                    {tier.deliverables.length > 0 && <>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--text)]">
                      {tier.deliverables.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <p className="text-xs text-[var(--secondary)] pt-2">
                      {tier.dependencies}
                    </p></>}
                  </div>

                  <div className="lg:col-span-3 flex flex-col lg:items-end justify-between gap-4">
                    <div className="lg:text-right">
                      <p className="figure-label">Estimate</p>
                      <p className="text-lg font-bold text-[var(--text)] mt-0.5">
                        {tier.priceVisible && tier.amount !== null
                          ? `$${tier.amount.toLocaleString()}`
                          : tier.priceLabel}
                      </p>
                    </div>
                    <Link to={proposalLink} className="btn-primary w-full lg:w-auto text-sm">
                      Request pricing
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </SectionRule>

      <DarkSectionRule className="bg-[var(--ink)]">
        <div className="container-fyter grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-3">
            <FigureCaption figure="Optional" label="Ongoing support" tone="dark" />
            <h2 className="section-heading text-white">Website care is optional.</h2>
            <p className="text-[#cad9ec] leading-relaxed prose-measure">
              We separate the initial build from hosting, maintenance, content changes and vendor fees. Your proposal
              spells out ownership and renewal terms.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  playClick(0);
                  setDossierOpen(true);
                }}
                className="btn-ghost-dark gap-2 text-sm"
              >
                <FileText size={15} aria-hidden="true" />
                <span>Preview Spec Sheet</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 surface-dark rounded-xl p-6 md:p-7 space-y-3">
            <p className="figure-label-dark">Public agencies</p>
            <h3 className="text-xl font-bold text-white">Evaluating a municipal solicitation?</h3>
            <p className="text-sm text-[#cad9ec] leading-relaxed">
              Public-sector projects are scoped directly around the agency’s requirements, procurement rules and
              acceptance milestones — never through commercial packages.
            </p>
            <Link to="/government/procurement" className="inline-link-dark inline-block pt-1 text-sm font-semibold">
              Go to Procurement &amp; Qualifications
            </Link>
          </div>
        </div>
      </DarkSectionRule>
    </div>
  );
}
