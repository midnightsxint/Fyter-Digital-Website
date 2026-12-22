import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DarkPageHero, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { getServiceBySlug } from '../content/services';
import { Link } from '../lib/router';
import { NotFoundPage } from './NotFoundPage';

export function ServiceDetailPage({ slug }: { slug: string }) {
  const service = getServiceBySlug(slug);
  if (!service) return <NotFoundPage />;
  const meta = findRoute(service.path);

  const heroMedia =
    service.group === 'Public sector'
      ? SITE_MEDIA.municipalCivic
      : service.slug === 'multi-location'
        ? SITE_MEDIA.enterpriseNetwork
        : service.group === 'Shared infrastructure'
          ? SITE_MEDIA.processBlueprint
          : SITE_MEDIA.engineeringDesk;

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure={`Service ${service.figureNumber}`}
        label={service.group}
        title={service.heading}
        description={service.intro}
        media={heroMedia}
        actions={
          <>
            <Link to={service.primaryAction.path} className="btn-on-dark">
              {service.primaryAction.label}
            </Link>
            <Link to={service.secondaryAction.path} className="btn-ghost-dark">
              {service.secondaryAction.label}
            </Link>
          </>
        }
      />

      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            <FigureCaption figure="Scenario" label="Worked example" />
            <h2 className="section-heading">{service.scenarioTitle}</h2>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <p className="text-[1.0625rem] leading-[1.65] text-[var(--text)] prose-measure">{service.scenarioBody}</p>
            {service.relatedDemo && (
              <Link to={service.relatedDemo.path} className="inline-link inline-flex items-center gap-1.5 text-sm font-semibold">
                <span>{service.relatedDemo.label}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </SectionRule>

      <SectionRule className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <FigureCaption figure="Deliverables" label="What is scoped" />
            <h2 className="section-heading">Concrete deliverables.</h2>
            <ul className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
              {service.deliverables.map((item, idx) => (
                <li key={item} className="py-3.5 flex items-baseline gap-4">
                  <span className="figure-label shrink-0 tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="text-[var(--text)]">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="on-dark surface-dark rounded-xl p-6 space-y-3">
              <p className="figure-label-dark">Scope boundary</p>
              <h2 className="text-xl font-bold text-white">What we confirm before starting</h2>
              <p className="text-sm leading-relaxed text-[#cad9ec]">{service.scopeBoundary}</p>
            </div>

            <div className="rounded-xl border border-[var(--hairline)] bg-[var(--wash)] p-6 space-y-2">
              <p className="figure-label">Next relevant service</p>
              <h3 className="text-lg font-bold text-[var(--text)]">{service.nextService.label}</h3>
              <p className="text-sm text-[var(--secondary)]">{service.nextService.reason}</p>
              <Link to={service.nextService.path} className="inline-link inline-flex items-center gap-1.5 pt-2 text-sm font-semibold">
                <span>Read {service.nextService.label}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </SectionRule>
    </div>
  );
}
