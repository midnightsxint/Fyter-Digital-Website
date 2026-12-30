import React, { useMemo, useState } from 'react';
import { ArrowRight, Filter, X } from 'lucide-react';
import { DarkPageHero, DarkSectionRule, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import {
  SERVICE_DETAILS,
  type ServiceAudience,
  type ServiceNeed,
  type ServiceScopeStatus,
} from '../content/services';
import {
  ALLOWED_AUDIENCES,
  ALLOWED_NEEDS,
  ALLOWED_STATUSES,
  EMPTY_SERVICE_FILTERS,
  buildServiceFilterSearch,
  countActiveServiceFilters,
  filterServices,
  parseServiceFilters,
  type ServiceFilterState,
} from '../lib/serviceFilters';
import { Link, useRouter } from '../lib/router';

function toggleValue<T extends string>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function ServicesPage() {
  const meta = findRoute('/services');
  const { location, navigate } = useRouter();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filters = useMemo(() => parseServiceFilters(location.search), [location.search]);
  const activeCount = countActiveServiceFilters(filters);
  const results = useMemo(() => filterServices(filters, SERVICE_DETAILS), [filters]);

  const updateFilters = (next: ServiceFilterState) => {
    const qs = buildServiceFilterSearch(next);
    navigate(`/services${qs}`, { preserveScroll: true, focusMain: false });
  };

  const toggleAudience = (id: ServiceAudience) =>
    updateFilters({ ...filters, audiences: toggleValue(filters.audiences, id) });

  const toggleNeed = (id: ServiceNeed) =>
    updateFilters({ ...filters, needs: toggleValue(filters.needs, id) });

  const toggleStatus = (id: ServiceScopeStatus) =>
    updateFilters({ ...filters, statuses: toggleValue(filters.statuses, id) });

  const clearAll = () => updateFilters(EMPTY_SERVICE_FILTERS);

  const audienceLabel = (id: ServiceAudience) =>
    ALLOWED_AUDIENCES.find((a) => a.id === id)?.label ?? id;
  const needLabel = (id: ServiceNeed) =>
    ALLOWED_NEEDS.find((n) => n.id === id)?.label ?? id;
  const statusLabel = (id: ServiceScopeStatus) =>
    ALLOWED_STATUSES.find((s) => s.id === id)?.label ?? id;

  const activeChips: { key: string; label: string; remove: () => void }[] = [
    ...filters.audiences.map((id) => ({
      key: `aud-${id}`,
      label: `Audience: ${audienceLabel(id)}`,
      remove: () => toggleAudience(id),
    })),
    ...filters.needs.map((id) => ({
      key: `need-${id}`,
      label: `Goal: ${needLabel(id)}`,
      remove: () => toggleNeed(id),
    })),
    ...filters.statuses.map((id) => ({
      key: `status-${id}`,
      label: `Scope: ${statusLabel(id)}`,
      remove: () => toggleStatus(id),
    })),
  ];

  const countMessage =
    results.length === 0
      ? 'No services match all of those choices.'
      : `Showing ${results.length} of ${SERVICE_DETAILS.length} ${results.length === 1 ? 'service' : 'services'}.`;

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Services"
        label="Seven scoped capabilities"
        title="What do you need your website to do?"
        description="Choose a goal to see what we can build, what you’ll need and how to try an example."
        media={SITE_MEDIA.processBlueprint}
        compact
        actions={
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-[#b7cde8] mr-1">Start by role:</span>
            <Link to="/commercial" className="btn-ghost-dark text-sm py-2 px-3 min-h-[40px]">
              Commercial
            </Link>
            <Link to="/government" className="btn-ghost-dark text-sm py-2 px-3 min-h-[40px]">
              Government
            </Link>
            <Link to="/enterprise" className="btn-ghost-dark text-sm py-2 px-3 min-h-[40px]">
              Enterprise
            </Link>
          </div>
        }
      />

      <SectionRule className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-6">
          {/* Mobile filter toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 md:hidden">
            <button
              type="button"
              aria-expanded={mobileFiltersOpen}
              aria-controls="service-filter-panel"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="btn-secondary gap-2"
            >
              <Filter size={16} aria-hidden="true" />
              <span>Filters ({activeCount})</span>
            </button>
          </div>

          {/* Filter controls — visible by default on desktop, disclosed on mobile */}
          <div
            id="service-filter-panel"
            className={`${mobileFiltersOpen ? 'block' : 'hidden'} md:block rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] p-5 sm:p-6 space-y-5`}
          >
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <fieldset className="lg:col-span-4 space-y-2.5">
                <legend className="figure-label block">Audience</legend>
                <div className="flex flex-wrap gap-2">
                  {ALLOWED_AUDIENCES.map((aud) => {
                    const selected = filters.audiences.includes(aud.id);
                    return (
                      <button
                        key={aud.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleAudience(aud.id)}
                        className={`min-h-[40px] rounded-md border px-3 text-sm font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                            : 'border-[var(--control-border)] bg-[var(--input-surface)] text-[var(--text)] hover:border-[var(--theme-accent)]'
                        }`}
                      >
                        {aud.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="lg:col-span-8 space-y-2.5">
                <legend className="figure-label block">Goal</legend>
                <div className="flex flex-wrap gap-2">
                  {ALLOWED_NEEDS.map((need) => {
                    const selected = filters.needs.includes(need.id);
                    return (
                      <button
                        key={need.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleNeed(need.id)}
                        className={`min-h-[40px] rounded-md border px-3 text-sm font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                            : 'border-[var(--control-border)] bg-[var(--input-surface)] text-[var(--text)] hover:border-[var(--theme-accent)]'
                        }`}
                      >
                        {need.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            <details className="border-t border-[var(--hairline)] pt-4">
              <summary className="cursor-pointer text-sm font-semibold text-[var(--primary-text)] min-h-[36px] inline-flex items-center">
                Optional: filter by scope status
              </summary>
              <fieldset className="mt-3 space-y-2">
                <legend className="sr-only">Scope status</legend>
                <div className="flex flex-wrap gap-2">
                  {ALLOWED_STATUSES.map((st) => {
                    const selected = filters.statuses.includes(st.id);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleStatus(st.id)}
                        className={`min-h-[40px] rounded-md border px-3 text-sm font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                            : 'border-[var(--control-border)] bg-[var(--input-surface)] text-[var(--text)] hover:border-[var(--theme-accent)]'
                        }`}
                      >
                        {st.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </details>
          </div>

          {/* Active filter summary & live result count */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-4">
            <p role="status" aria-live="polite" className="text-sm font-semibold text-[var(--text)]">
              {countMessage}
            </p>
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.remove}
                    aria-label={`Remove filter ${chip.label}`}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[var(--control-border)] bg-[var(--wash)] px-2.5 text-xs font-medium text-[var(--text)] hover:border-[var(--theme-accent)] cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <X size={13} aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex min-h-[34px] items-center px-2 text-xs font-semibold text-[var(--primary-text)] underline underline-offset-4 hover:text-[var(--text)] cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Service results list or clear empty state */}
          {results.length === 0 ? (
            <div className="rounded-xl border border-[var(--hairline)] bg-[var(--wash)] p-8 text-center space-y-4">
              <p className="text-lg font-semibold text-[var(--text)]">
                No services match all of those choices. Clear a filter or tell us what you need.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button type="button" onClick={clearAll} className="btn-primary">
                  Clear all filters
                </button>
                <Link to="/contact" className="btn-secondary">
                  Tell us what you need
                </Link>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
              {results.map((service) => (
                <li key={service.slug} className="py-7">
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
                    <div className="lg:col-span-3 space-y-1.5">
                      <FigureCaption figure={`Service ${service.figureNumber}`} label={service.group} />
                      <p className="text-xs font-mono uppercase tracking-[0.05em] text-[var(--secondary)]">
                        {service.scopeStatus}
                      </p>
                      <p className="text-xs text-[var(--secondary)]">
                        {service.audience.map(audienceLabel).join(' · ')}
                      </p>
                    </div>
                    <div className="lg:col-span-6 space-y-2">
                      <h2 className="text-xl md:text-2xl font-bold text-[var(--text)]">
                        <Link
                          to={service.path}
                          className="hover:text-[var(--primary-text)] underline-offset-4 hover:underline"
                        >
                          {service.shortTitle}
                        </Link>
                      </h2>
                      <p className="text-base font-medium text-[var(--text)]">{service.heading}</p>
                      <p className="text-sm leading-relaxed text-[var(--secondary)] prose-measure">
                        {service.shortExplanation}
                      </p>
                      <p className="text-xs text-[var(--secondary)] pt-1">
                        Key scope: {service.features.join(' · ')}
                      </p>
                    </div>
                    <div className="lg:col-span-3 flex flex-col gap-2 lg:items-end">
                      <Link to={service.path} className="btn-primary w-full lg:w-auto justify-center gap-2 text-sm">
                        <span>Read scope</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                      {service.relatedDemo && (
                        <Link
                          to={service.relatedDemo.path}
                          className="inline-link text-xs font-semibold py-1"
                        >
                          {service.relatedDemo.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </SectionRule>

      <DarkSectionRule className="bg-[var(--ink)]">
        <div className="container-fyter flex flex-wrap items-center justify-between gap-5">
          <div>
            <h2 className="text-2xl font-bold text-white">Not sure which service applies?</h2>
            <p className="text-[#c4d5eb] mt-1">
              Share your website and one task visitors struggle to complete.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/proposal" className="btn-on-dark">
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
