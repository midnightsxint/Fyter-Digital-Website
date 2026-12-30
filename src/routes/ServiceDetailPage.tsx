import React from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { DarkPageHero, DarkSectionRule, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { getServiceBySlug } from '../content/services';
import {
  getDivisionFromSearch,
  resolveEvidenceLinks,
  resolveRelatedServices,
  resolveServiceProposalHref,
} from '../lib/serviceFilters';
import { Link, useRouter } from '../lib/router';
import { NotFoundPage } from './NotFoundPage';

export function ServiceDetailPage({ slug }: { slug: string }) {
  const { location } = useRouter();
  const service = getServiceBySlug(slug);
  if (!service) return <NotFoundPage />;
  const meta = findRoute(service.path);

  const explicitDivision = getDivisionFromSearch(location.search);
  const proposalHref = resolveServiceProposalHref(service, explicitDivision);
  const evidenceLinks = resolveEvidenceLinks(service);
  const relatedServices = resolveRelatedServices(service);
  const nextRelated = relatedServices[0] ?? null;

  const SERVICE_HERO_MEDIA = {
    'website-design': SITE_MEDIA.p18WorkshopLaptop,
    'local-search': SITE_MEDIA.p19StorefrontExterior,
    automation: SITE_MEDIA.p20SupportTeam,
    'municipal-websites': SITE_MEDIA.p07GovStaffWorkstation,
    accessibility: SITE_MEDIA.p08GovAccessibilityLaptop,
    hosting: SITE_MEDIA.engineeringDesk,
    'multi-location': SITE_MEDIA.p04EnterpriseTablet,
  } as const;

  const heroMedia = SERVICE_HERO_MEDIA[service.slug];

  const primaryHref =
    service.primaryAction.path.startsWith('/proposal') && explicitDivision
      ? proposalHref
      : service.primaryAction.path;

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure={`Service ${service.figureNumber}`}
        label={`${service.group} · ${service.scopeStatus}`}
        title={service.heading}
        description={
          <>
            <span className="block">{service.intro}</span>
            <span className="block mt-3 text-base text-[#b9cde8]">{service.outcome}</span>
          </>
        }
        media={heroMedia}
        actions={
          <>
            <Link to={primaryHref} className="btn-on-dark">
              {service.primaryAction.label}
            </Link>
            <Link to={service.secondaryAction.path} className="btn-ghost-dark">
              {service.secondaryAction.label}
            </Link>
          </>
        }
      />

      {/* Annotated task example / artifact */}
      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6 space-y-2.5">
              <FigureCaption figure="Example" label={service.example.label} />
              <h2 className="section-heading text-[var(--text)]">{service.example.title}</h2>
            </div>
            <div className="lg:col-span-6">
              <p className="text-sm leading-relaxed text-[var(--secondary)]">{service.scenarioBody}</p>
            </div>
          </div>

          <div role="region" tabIndex={0} aria-label={service.example.title} className="overflow-x-auto rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--hairline)] bg-[var(--paper)]">
                  <th scope="col" className="py-3.5 px-4 font-semibold text-[var(--text)] w-1/4">
                    Item
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-semibold text-[var(--text)] w-[37.5%]">
                    {service.example.columns[0]}
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-semibold text-[var(--text)] w-[37.5%]">
                    {service.example.columns[1]}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                {service.example.rows.map((row) => (
                  <tr key={row.item}>
                    <th scope="row" className="py-3.5 px-4 font-semibold text-[var(--text)] align-top">
                      {row.item}
                    </th>
                    <td className="py-3.5 px-4 text-[var(--secondary)] align-top">{row.before}</td>
                    <td className="py-3.5 px-4 text-[var(--text)] align-top">{row.after}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[var(--secondary)]">{service.example.note}</p>
        </div>
      </SectionRule>

      {/* Three-step implementation rhythm */}
      <SectionRule className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          <div className="max-w-2xl space-y-2">
            <FigureCaption figure="Sequence" label="How it works" />
            <h2 className="section-heading text-[var(--text)]">The work in three steps.</h2>
          </div>
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {service.implementationSteps.map((s) => (
              <li
                key={s.step}
                className="rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] p-5 space-y-2"
              >
                <span className="figure-label block">Step {s.step}</span>
                <h3 className="text-lg font-bold text-[var(--text)]">{s.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--secondary)]">{s.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </SectionRule>

      {/* Base deliverables, options, exclusions, client inputs & ownership */}
      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <FigureCaption figure="Deliverables" label="Base scope" />
              <h2 className="section-heading text-[var(--text)]">What is included in scope.</h2>
              <ul className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
                {service.deliverables.map((item, idx) => (
                  <li key={item} className="py-3.5 flex items-baseline gap-4">
                    <span className="figure-label shrink-0 tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="text-[var(--text)]">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] p-5 space-y-3">
                <h3 className="text-base font-bold text-[var(--text)]">Optional add-ons</h3>
                <ul className="space-y-2 text-sm text-[var(--secondary)]">
                  {service.options.map((opt) => (
                    <li key={opt} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[var(--primary-text)] font-bold">+</span>
                      <span>{opt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] p-5 space-y-3">
                <h3 className="text-base font-bold text-[var(--text)]">Out of base scope</h3>
                <ul className="space-y-2 text-sm text-[var(--secondary)]">
                  {service.exclusions.map((exc) => (
                    <li key={exc} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[var(--secondary)] font-bold">—</span>
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] p-6 space-y-3">
              <p className="figure-label">What you supply</p>
              <h3 className="text-lg font-bold text-[var(--text)]">Inputs we need before starting</h3>
              <ul className="space-y-2 text-sm text-[var(--secondary)]">
                {service.clientInputs.map((input) => (
                  <li key={input} className="flex items-start gap-2">
                    <span aria-hidden="true" className="text-[var(--primary-text)] font-bold">·</span>
                    <span>{input}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="on-dark surface-dark rounded-xl p-6 space-y-4">
              <p className="figure-label-dark">Ownership &amp; support</p>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="font-semibold text-white">After launch</dt>
                  <dd className="text-[#cad9ec] mt-0.5">{service.ownerAfterLaunch}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-white">Integrations &amp; dependencies</dt>
                  <dd className="text-[#cad9ec] mt-0.5">{service.integrationNotes}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-white">Ongoing support</dt>
                  <dd className="text-[#cad9ec] mt-0.5">{service.support}</dd>
                </div>
              </dl>
              <p className="text-xs text-[#9eb6d4] border-t border-white/15 pt-3">{service.scopeBoundary}</p>
            </div>

            {evidenceLinks.length > 0 && (
              <div className="rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] p-6 space-y-3">
                <p className="figure-label">Examples &amp; references</p>
                <ul className="space-y-2">
                  {evidenceLinks.map((link) => (
                    <li key={link.path}>
                      <Link
                        to={link.path}
                        className="inline-link inline-flex items-center gap-1.5 text-sm font-semibold"
                      >
                        <span>{link.label}</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </SectionRule>

      {/* Three answered questions + next related service */}
      <SectionRule className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <FigureCaption figure="FAQ" label="Common questions" />
            <h2 className="section-heading text-[var(--text)]">Questions about this scope.</h2>
            <div className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
              {service.faq.map((item) => (
                <details key={item.question} className="group py-4">
                  <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold text-[var(--text)] hover:text-[var(--primary-text)]">
                    <span>{item.question}</span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 text-[var(--primary-text)] transition-transform duration-150 group-open:rotate-180"
                    />
                  </summary>
                  <p className="pt-2.5 pr-6 text-sm leading-relaxed text-[var(--secondary)]">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-5">
            {nextRelated && (
              <div className="rounded-xl border border-[var(--hairline)] bg-[var(--wash)] p-6 space-y-2.5">
                <p className="figure-label">Related service</p>
                <h3 className="text-lg font-bold text-[var(--text)]">{nextRelated.shortTitle}</h3>
                <p className="text-sm text-[var(--secondary)]">{service.nextService.reason}</p>
                <Link
                  to={nextRelated.path}
                  className="inline-link inline-flex items-center gap-1.5 pt-1 text-sm font-semibold"
                >
                  <span>Read {nextRelated.shortTitle}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            )}
            <div className="rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] p-6 space-y-2">
              <p className="figure-label">Explore more</p>
              <div className="flex flex-col gap-2 pt-1">
                <Link to="/services" className="inline-link text-sm font-semibold">
                  All seven services
                </Link>
                <Link to="/process#ownership" className="inline-link text-sm font-semibold">
                  Account &amp; content ownership
                </Link>
                <Link to="/pricing" className="inline-link text-sm font-semibold">
                  Compare commercial options
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </SectionRule>

      {/* Closing proposal invitation */}
      <DarkSectionRule className="bg-[var(--ink)]">
        <div className="container-fyter flex flex-wrap items-center justify-between gap-5">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl font-bold text-white">Ready to scope {service.shortTitle.toLowerCase()}?</h2>
            <p className="text-sm text-[#c4d5eb]">
              Open an editable proposal preset with this service selected—nothing is sent until you submit.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to={proposalHref} className="btn-on-dark">
              Request a proposal
            </Link>
            <Link to="/audit" className="btn-ghost-dark">
              Review my current site
            </Link>
          </div>
        </div>
      </DarkSectionRule>
    </div>
  );
}
