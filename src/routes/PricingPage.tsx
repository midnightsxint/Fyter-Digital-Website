import React from 'react';
import { FileText } from 'lucide-react';
import { DarkPageHero, DarkSectionRule, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { SITE_MEDIA } from '../config/media';
import { COMMERCIAL_TIERS } from '../config/pricing';
import { findRoute } from '../config/routes';
import { Link } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';

export function PricingPage() {
  const [goal, setGoal] = React.useState('');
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
        <div className="container-fyter">
          <h2 className="section-heading">What needs to change?</h2>
          <div role="group" aria-label="Highlight a package by project goal" className="scope-goals">
            {[
              'Show all',
              'Launch a site',
              'Get more inquiries',
              'Connect systems',
              'Coordinate locations',
            ].map((label, i) => {
              const slug = COMMERCIAL_TIERS[i - 1]?.slug ?? '';
              return (
                <button type="button" key={label} aria-pressed={goal === slug} onClick={() => setGoal(slug)}>
                  {label}
                </button>
              );
            })}
          </div>
          <p className="mb-6 text-[var(--secondary)]" role="status">
            {goal ? `Start with ${COMMERCIAL_TIERS.find((t) => t.slug === goal)?.name}. ` : ''}These are
            examples of work to discuss. Your written proposal defines the deliverables, fees and timeline.
          </p>
          <div className="package-grid">
            {[...COMMERCIAL_TIERS]
              .sort((a, b) => Number(b.slug === goal) - Number(a.slug === goal))
              .map((tier) => {
                const idx = COMMERCIAL_TIERS.indexOf(tier);
                const division = tier.slug === 'enterprise' ? 'enterprise' : 'commercial';
                const service = ['website-design', 'website-design', 'automation', 'multi-location'][idx];
                return (
                  <article key={tier.slug} data-match={goal === tier.slug}>
                    <p className="proof-kicker">
                      0{idx + 1} / {goal === tier.slug ? 'Suggested fit' : 'Scope'}
                    </p>
                    <h2>{tier.name}</h2>
                    <p className="package-lead">{tier.tagline}</p>
                    <ul>
                      {tier.deliverables.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <div className="package-question">
                      <strong>{tier.scopeSummary}</strong>
                      <p>{tier.dependencies}</p>
                    </div>
                    <Link
                      to={`/proposal?division=${division}&tier=${tier.slug}&service=${service}`}
                      aria-label={`Request pricing for ${tier.name}`}
                      className="btn-primary"
                    >
                      {tier.priceVisible && tier.amount !== null
                        ? `From $${tier.amount.toLocaleString('en-US')}`
                        : tier.priceLabel}
                    </Link>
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
              Use your existing host or ask about managed hosting. We can quote backups, software updates,
              accessibility reviews, content changes and support separately. Compare the build fee with
              renewal dates, support hours and third-party fees in your proposal.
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
              Public-sector projects are scoped directly around the agency’s requirements, procurement rules
              and acceptance milestones — never through commercial packages.
            </p>
            <Link
              to="/government/procurement"
              className="inline-link-dark inline-block pt-1 text-sm font-semibold"
            >
              Go to Procurement &amp; Qualifications
            </Link>
          </div>
        </div>
      </DarkSectionRule>
    </div>
  );
}
