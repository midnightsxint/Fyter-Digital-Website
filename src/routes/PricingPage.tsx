import { useMemo, useState } from 'react';
import { ArrowRight, FileText, Printer } from 'lucide-react';
import {
  DarkPageHero,
  DarkSectionRule,
  FigureCaption,
  SectionRule,
} from '../components/EditorialPrimitives';
import { StandardsSeals } from '../components/StandardsSeals';
import { COMPANY } from '../config/company';
import { SITE_MEDIA } from '../config/media';
import {
  COMMERCIAL_TIERS,
  COST_CATEGORIES,
  PRICE_DRIVERS,
  getCommercialTier,
  type CommercialTierSlug,
} from '../config/pricing';
import { findRoute } from '../config/routes';
import {
  SERVICE_LABELS,
  buildProposalHref,
  getPricingPreset,
} from '../lib/proposalPreset';
import { Link, useRouter } from '../lib/router';
import { ALLOWED_SERVICE_SLUGS, type ServiceSlugOption } from '../shared/inquirySchema';
import { useSensory } from '../sensory/SensoryEngine';

function isAllowedServiceParam(raw: string | null): raw is ServiceSlugOption {
  return Boolean(raw && (ALLOWED_SERVICE_SLUGS as readonly string[]).includes(raw));
}

export function PricingPage() {
  const meta = findRoute('/pricing');
  const { location, navigate } = useRouter();
  const { setDossierOpen, playClick } = useSensory();

  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const initialTier = getCommercialTier(params.get('tier'))?.slug ?? '';
  const explicitServiceParam = params.get('service');
  const explicitService: ServiceSlugOption | null = isAllowedServiceParam(explicitServiceParam)
    ? explicitServiceParam
    : null;

  const [selectedSlug, setSelectedSlug] = useState<CommercialTierSlug | ''>(initialTier);
  const [keepExplicitService, setKeepExplicitService] = useState<boolean>(Boolean(explicitService));

  // Sync local selection if URL query changes (e.g. Back/Forward navigation)
  const urlTierSlug = getCommercialTier(params.get('tier'))?.slug ?? '';
  const activeTier = useMemo(
    () => getCommercialTier(selectedSlug || urlTierSlug),
    [selectedSlug, urlTierSlug],
  );

  const selectGoal = (slug: CommercialTierSlug | '') => {
    setSelectedSlug(slug);
    const next = new URLSearchParams();
    if (slug) next.set('tier', slug);
    if (explicitService) next.set('service', explicitService);
    const qs = next.toString();
    navigate(qs ? `/pricing?${qs}` : '/pricing', {
      replace: false,
      preserveScroll: true,
      focusMain: false,
    });
  };

  const resolveHrefForTier = (tierSlug: CommercialTierSlug) => {
    const preset = getPricingPreset(tierSlug);
    const compatibleCustomService =
      explicitService &&
      explicitService !== 'general-scope' &&
      explicitService !== 'municipal-websites' &&
      keepExplicitService;
    return buildProposalHref({
      division: preset.division,
      tier: preset.tier,
      service: compatibleCustomService ? explicitService : preset.service,
    });
  };

  const printScope = () => {
    window.print();
  };

  return (
    <div className="bg-[var(--obsidian)]">
      <div className={activeTier ? 'no-print' : undefined}>
        <DarkPageHero
          breadcrumbs={meta?.breadcrumb ?? []}
          figure="Commercial pricing"
          label="Written proposals"
          title="Compare what each website project includes."
          description="Start with the job you need done. We’ll confirm the deliverables, costs and timing in a written proposal."
          media={SITE_MEDIA.commercialShowcase}
          compact
        />
      </div>

      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-8">
          <div className={activeTier ? 'space-y-4 no-print' : 'space-y-4'}>
            <h2 className="section-heading">What needs to change?</h2>
            <div
              role="group"
              aria-label="Highlight a package by project goal"
              className="scope-goals no-print"
            >
              <button
                type="button"
                aria-pressed={!activeTier}
                onClick={() => selectGoal('')}
              >
                Show all
              </button>
              {COMMERCIAL_TIERS.map((tier) => (
                <button
                  type="button"
                  key={tier.slug}
                  aria-pressed={activeTier?.slug === tier.slug}
                  onClick={() => selectGoal(tier.slug)}
                >
                  {tier.goalLabel}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm sm:text-base text-[var(--secondary)] max-w-3xl" role="status">
                {activeTier ? (
                  <>
                    Suggested starting fit: <strong className="text-[var(--text)]">{activeTier.name}</strong> ({activeTier.goalLabel}).{' '}
                  </>
                ) : null}
                Scope examples can be adjusted for your project. Higher packages do not automatically include every item from an earlier option — your written proposal defines deliverables, fees and timing.
              </p>

              {activeTier && (
                <button
                  type="button"
                  onClick={printScope}
                  className="btn-secondary gap-2 text-sm no-print cursor-pointer"
                >
                  <Printer size={16} aria-hidden="true" />
                  <span>Print this scope</span>
                </button>
              )}
            </div>

            {/* If visitor arrived with a specific service that differs from default, preserve & let them confirm */}
            {explicitService && activeTier && explicitService !== activeTier.defaultService && (
              <div className="rounded-lg border border-[var(--control-border)] bg-[var(--card-surface)] p-4 flex flex-wrap items-center justify-between gap-3 text-sm no-print">
                <p className="text-[var(--text)]">
                  You selected <strong>{SERVICE_LABELS[explicitService]}</strong>. The default for {activeTier.name} is{' '}
                  <strong>{SERVICE_LABELS[activeTier.defaultService]}</strong>.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={keepExplicitService}
                    onClick={() => setKeepExplicitService(true)}
                    className={`min-h-[38px] rounded-md border px-3 font-medium cursor-pointer ${
                      keepExplicitService
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                        : 'border-[var(--control-border)] bg-[var(--input-surface)] text-[var(--text)]'
                    }`}
                  >
                    Keep {SERVICE_LABELS[explicitService]}
                  </button>
                  <button
                    type="button"
                    aria-pressed={!keepExplicitService}
                    onClick={() => setKeepExplicitService(false)}
                    className={`min-h-[38px] rounded-md border px-3 font-medium cursor-pointer ${
                      !keepExplicitService
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                        : 'border-[var(--control-border)] bg-[var(--input-surface)] text-[var(--text)]'
                    }`}
                  >
                    Use {SERVICE_LABELS[activeTier.defaultService]}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Selected package summary cards (all 4 always remain available) */}
          <div className={`package-grid ${activeTier ? 'has-print-selection' : ''}`}>
            {[...COMMERCIAL_TIERS]
              .sort((a, b) => Number(b.slug === activeTier?.slug) - Number(a.slug === activeTier?.slug))
              .map((tier) => {
                const isSuggested = activeTier?.slug === tier.slug;
                return (
                  <article key={tier.slug} data-match={isSuggested}>
                    <p className="proof-kicker">
                      {tier.goalLabel} / {isSuggested ? 'Suggested fit' : 'Scope'}
                    </p>
                    <h3>{tier.name}</h3>
                    <p className="package-lead">{tier.tagline}</p>
                    <p className="text-xs sm:text-sm text-[var(--text)] font-medium mt-3 leading-relaxed">
                      {tier.goodFitWhen}
                    </p>
                    <ul>
                      {tier.deliverables.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <div className="package-question space-y-2.5">
                      <div>
                        <strong className="block text-[var(--text)]">You provide:</strong>
                        <p className="!mt-0.5">{tier.customerInput}</p>
                      </div>
                      <div>
                        <strong className="block text-[var(--text)]">Key dependency:</strong>
                        <p className="!mt-0.5">{tier.dependencies}</p>
                      </div>
                      <Link
                        to={tier.example.path}
                        className="inline-link inline-flex items-center gap-1 text-sm font-semibold pt-1"
                      >
                        <span>{tier.example.label}</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                    <Link
                      to={resolveHrefForTier(tier.slug)}
                      aria-label={`Request pricing for ${tier.name}`}
                      className="btn-primary mt-4"
                    >
                      {tier.priceVisible && tier.amount !== null
                        ? `From ${tier.amount.toLocaleString('en-US')}`
                        : tier.priceLabel}
                    </Link>
                  </article>
                );
              })}
          </div>

          {/* Dedicated ungated printable scope sheet for the selected package (1 readable page on print) */}
          {activeTier && (
            <section
              id="printable-scope"
              aria-label={`Printable scope summary for ${activeTier.name}`}
              className="pricing-print-scope rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] p-6 sm:p-8 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--hairline)] pb-4">
                <div>
                  <p className="figure-label mb-1">Selected scope summary · Not a contract</p>
                  <h3 className="text-2xl font-bold text-[var(--text)]">{activeTier.name} — {activeTier.goalLabel}</h3>
                  <p className="text-sm text-[var(--secondary)] mt-1">{activeTier.goodFitWhen}</p>
                </div>
                <button
                  type="button"
                  onClick={printScope}
                  className="btn-secondary gap-2 text-sm no-print cursor-pointer"
                >
                  <Printer size={16} aria-hidden="true" />
                  <span>Print this scope</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 text-sm">
                <div className="space-y-2">
                  <h4 className="font-bold text-[var(--text)]">Deliverables to confirm in proposal</h4>
                  <ul className="list-disc pl-5 space-y-1 text-[var(--secondary)]">
                    {activeTier.deliverables.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-[var(--text)]">Separate options &amp; exclusions</h4>
                  <ul className="list-disc pl-5 space-y-1 text-[var(--secondary)]">
                    {activeTier.separateOptions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-bold text-[var(--text)]">Buyer inputs &amp; approval dependencies</h4>
                  <p className="text-[var(--secondary)]">
                    <strong className="text-[var(--text)]">You provide:</strong> {activeTier.customerInput}.
                  </p>
                  <p className="text-[var(--secondary)]">{activeTier.dependencies}</p>
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-bold text-[var(--text)]">One-time vs. recurring cost drivers</h4>
                  <p className="text-[var(--secondary)]">
                    Build work is quoted separately from optional maintenance (hosting, backups, updates) and third-party provider fees (domains, CRM, licenses, media or signage).
                  </p>
                  <p className="text-[var(--secondary)]">
                    Request a written proposal at{' '}
                    <span className="font-mono text-xs text-[var(--text)]">
                      {COMPANY.productionOrigin}{resolveHrefForTier(activeTier.slug)}
                    </span>
                    . No unapproved fees, personal data or implied contract are included here.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Semantic comparison table by question on wide screens; labeled rows on phones */}
          <div className="space-y-4 pt-4 no-print">
            <h3 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
              Compare by question
            </h3>
            <p className="text-sm text-[var(--secondary)] max-w-3xl">
              Review the same scope categories side by side. Each package stands on its own and can be adjusted in your written proposal.
            </p>

            {/* Wide screen semantic table */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[var(--hairline)] bg-[var(--wash)]">
                    <th scope="col" className="p-4 font-bold text-[var(--text)] w-[18%]">
                      Question
                    </th>
                    {COMMERCIAL_TIERS.map((tier) => (
                      <th
                        key={tier.slug}
                        scope="col"
                        className={`p-4 font-bold text-[var(--text)] ${
                          activeTier?.slug === tier.slug ? 'bg-[var(--primary-soft)]' : ''
                        }`}
                      >
                        {tier.name}
                        <span className="block text-xs font-normal text-[var(--secondary)] mt-0.5">
                          {tier.goalLabel}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  <tr>
                    <th scope="row" className="p-4 align-top font-semibold text-[var(--text)]">
                      Good fit when
                    </th>
                    {COMMERCIAL_TIERS.map((tier) => (
                      <td key={tier.slug} className="p-4 align-top text-[var(--secondary)]">
                        {tier.goodFitWhen}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className="p-4 align-top font-semibold text-[var(--text)]">
                      Deliverables to compare
                    </th>
                    {COMMERCIAL_TIERS.map((tier) => (
                      <td key={tier.slug} className="p-4 align-top text-[var(--secondary)]">
                        <ul className="list-disc pl-4 space-y-1">
                          {tier.deliverables.map((d) => (
                            <li key={d}>{d}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className="p-4 align-top font-semibold text-[var(--text)]">
                      You provide
                    </th>
                    {COMMERCIAL_TIERS.map((tier) => (
                      <td key={tier.slug} className="p-4 align-top text-[var(--secondary)]">
                        {tier.customerInput}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className="p-4 align-top font-semibold text-[var(--text)]">
                      Key dependency
                    </th>
                    {COMMERCIAL_TIERS.map((tier) => (
                      <td key={tier.slug} className="p-4 align-top text-[var(--secondary)]">
                        {tier.dependencies}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className="p-4 align-top font-semibold text-[var(--text)]">
                      Default proposal scope
                    </th>
                    {COMMERCIAL_TIERS.map((tier) => (
                      <td key={tier.slug} className="p-4 align-top text-[var(--text)]">
                        <span className="block font-medium">
                          {tier.defaultDivision} / {tier.defaultService}
                        </span>
                        <Link
                          to={resolveHrefForTier(tier.slug)}
                          aria-label={`Request pricing for ${tier.name} from comparison table`}
                          className="inline-link inline-block mt-1.5 font-semibold"
                        >
                          {tier.priceLabel}
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Phone labeled rows — zero horizontal swiping */}
            <div className="space-y-4 md:hidden">
              {COMMERCIAL_TIERS.map((tier) => (
                <div
                  key={tier.slug}
                  className={`rounded-xl border p-5 space-y-3 bg-[var(--card-surface)] ${
                    activeTier?.slug === tier.slug
                      ? 'border-2 border-[var(--theme-accent)]'
                      : 'border-[var(--hairline)]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="text-lg font-bold text-[var(--text)]">{tier.name}</h4>
                    <span className="text-xs text-[var(--secondary)]">{tier.goalLabel}</span>
                  </div>
                  <dl className="space-y-2.5 text-sm">
                    <div>
                      <dt className="font-semibold text-[var(--text)]">Good fit when</dt>
                      <dd className="text-[var(--secondary)]">{tier.goodFitWhen}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[var(--text)]">Deliverables</dt>
                      <dd className="text-[var(--secondary)]">
                        <ul className="list-disc pl-4 space-y-1 mt-1">
                          {tier.deliverables.map((d) => (
                            <li key={d}>{d}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[var(--text)]">You provide</dt>
                      <dd className="text-[var(--secondary)]">{tier.customerInput}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[var(--text)]">Default scope</dt>
                      <dd className="text-[var(--secondary)]">
                        {tier.defaultDivision} / {tier.defaultService}
                      </dd>
                    </div>
                  </dl>
                  <Link
                    to={resolveHrefForTier(tier.slug)}
                    aria-label={`Request pricing for ${tier.name} from mobile comparison`}
                    className="btn-primary w-full justify-center text-sm"
                  >
                    {tier.priceLabel}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionRule>

      {/* Cost structure, price drivers, optional care & government procurement */}
      <DarkSectionRule className="bg-[var(--ink)] no-print">
        <div className="container-fyter space-y-12">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {COST_CATEGORIES.map((cat) => (
              <div key={cat.id} className="surface-dark rounded-xl p-6 space-y-2">
                <h2 className="text-lg font-bold text-white">{cat.title}</h2>
                <p className="text-sm text-[#cad9ec] leading-relaxed">{cat.detail}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6 space-y-4">
              <FigureCaption figure="Scope factors" label="What changes cost" tone="dark" />
              <h2 className="section-heading text-white">What drives the proposal price.</h2>
              <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-sm text-[#d5e3f5]">
                {PRICE_DRIVERS.map((driver) => (
                  <li
                    key={driver}
                    className="rounded-lg border border-[var(--ink-border)] bg-[var(--ink-surface)]/70 px-4 py-3"
                  >
                    {driver}
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    playClick(0);
                    setDossierOpen(true);
                  }}
                  className="btn-ghost-dark gap-2 text-sm cursor-pointer"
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
                Government projects go directly to evaluation and scoped procurement — never through commercial packages or tiers.
              </p>
              <Link
                to="/government/procurement"
                className="inline-link-dark inline-block pt-1 text-sm font-semibold"
              >
                Go to Procurement &amp; Qualifications
              </Link>
            </div>
          </div>

          <div className="pt-8 border-t border-[var(--ink-border)]">
            <StandardsSeals
              tone="dark"
              kicker="Included in every build"
              heading="Transparent standards before you sign."
            />
          </div>
        </div>
      </DarkSectionRule>
    </div>
  );
}
