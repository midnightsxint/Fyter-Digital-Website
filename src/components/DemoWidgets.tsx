import React, { useId, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  APPLIANCE_OPTIONS,
  PROBLEMS_BY_APPLIANCE,
  getApplianceLabel,
  getVisitWindowLabel,
  selectAppliance,
  type ApplianceType,
} from '../content/serviceDemo';
import {
  MUNICIPAL_DEPARTMENTS,
  searchMunicipalRecords,
  type MunicipalRecord,
} from '../content/municipalDemo';
import { Link, useRouter } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';

/**
 * Shared compact Service Estimate interactive widget.
 * Reused in Home hero and /work/service-estimate preview frame.
 * Preserves selections in Router context when opening /demo/service.
 */
export function ServiceEstimatePreviewWidget({
  showContainerSplit = false,
  compact = false,
}: {
  showContainerSplit?: boolean;
  compact?: boolean;
}) {
  const { serviceDraft, setServiceDraft } = useRouter();
  const { playClick, playResetSweep, triggerHaptic } = useSensory();
  const groupName = useId();
  const problemGroupName = useId();

  const handleApplianceChange = (next: ApplianceType) => {
    const updated = selectAppliance(serviceDraft, next);
    if (serviceDraft.problem && !updated.problem) {
      playResetSweep();
      triggerHaptic('resetClear');
    } else {
      playClick(-0.25);
      triggerHaptic('select');
    }
    setServiceDraft(updated);
  };

  const problems = serviceDraft.appliance ? PROBLEMS_BY_APPLIANCE[serviceDraft.appliance] : [];

  const innerContent = (
    <div className="space-y-4">
      <fieldset>
        <legend className="text-sm font-semibold text-[var(--text)] mb-2">What needs attention?</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {APPLIANCE_OPTIONS.map((option) => {
            const checked = serviceDraft.appliance === option.value;
            return (
              <label
                key={option.value}
                className={`flex min-h-[44px] items-center gap-2.5 rounded-md border px-3 py-2 text-sm font-medium cursor-pointer transition-colors ${
                  checked
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--text)]'
                    : 'border-[var(--control-border)] bg-[var(--paper)] text-[var(--text)] hover:bg-[var(--wash)]'
                }`}
              >
                <input
                  type="radio"
                  name={groupName}
                  value={option.value}
                  checked={checked}
                  onChange={() => handleApplianceChange(option.value)}
                  className="h-4 w-4 accent-[var(--primary)] shrink-0"
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {serviceDraft.appliance && (
        <fieldset>
          <legend className="text-sm font-semibold text-[var(--text)] mb-2">
            What’s happening with your {getApplianceLabel(serviceDraft.appliance).toLowerCase()}?
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {problems.map((issue) => {
              const checked = serviceDraft.problem === issue;
              return (
                <label
                  key={issue}
                  className={`flex min-h-[44px] items-center gap-2.5 rounded-md border px-3 py-2 text-sm cursor-pointer transition-colors ${
                    checked
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)] font-semibold text-[var(--text)]'
                      : 'border-[var(--control-border)] bg-[var(--paper)] text-[var(--text)] hover:bg-[var(--wash)]'
                  }`}
                >
                  <input
                    type="radio"
                    name={problemGroupName}
                    value={issue}
                    checked={checked}
                    onChange={() => {
                      playClick(-0.25);
                      triggerHaptic('select');
                      setServiceDraft((prev) => ({ ...prev, problem: issue }));
                    }}
                    className="h-4 w-4 accent-[var(--primary)] shrink-0"
                  />
                  <span>{issue}</span>
                </label>
              );
            })}
          </div>
          {!compact && (
            <p className="mt-2 text-xs text-[var(--secondary)]">
              Changing the appliance above automatically clears any obsolete problem answer.
            </p>
          )}
        </fieldset>
      )}
    </div>
  );

  const summaryPanel = (
    <div className="client-preview-surface rounded-md border border-[var(--service-border)] bg-[var(--service-canvas)] p-4">
      <p className="figure-label mb-2 text-[#4A463E]">Request summary (sample)</p>
      <dl className="space-y-1.5 text-sm">
        <div className="flex justify-between gap-3 border-b border-[#E6E1D6] pb-1.5">
          <dt className="text-[#59544B]">Appliance</dt>
          <dd className="font-semibold text-[var(--text)]">{getApplianceLabel(serviceDraft.appliance)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-b border-[#E6E1D6] pb-1.5">
          <dt className="text-[#59544B]">Problem</dt>
          <dd className="font-semibold text-[var(--text)]">{serviceDraft.problem ?? 'Not selected'}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[#59544B]">Visit</dt>
          <dd className="font-semibold text-[var(--text)]">{getVisitWindowLabel(serviceDraft.visitWindow)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-[#59544B]">Fictional repair service. No request will be sent.</p>
    </div>
  );

  return (
    <div className="space-y-4">
      {showContainerSplit ? (
        <div className="preview-split">
          {innerContent}
          {summaryPanel}
        </div>
      ) : (
        <>
          {innerContent}
          {!compact && summaryPanel}
        </>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--hairline)]">
        <span className="text-xs text-[var(--secondary)]" aria-live="polite">
          {serviceDraft.appliance
            ? serviceDraft.problem
              ? `Selected: ${getApplianceLabel(serviceDraft.appliance)} — ${serviceDraft.problem}`
              : `Selected: ${getApplianceLabel(serviceDraft.appliance)} — choose a problem`
            : 'Choose an appliance to see matching options.'}
        </span>
        <Link
          to="/demo/service"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--primary-text)] underline underline-offset-4 hover:text-[var(--text)]"
        >
          <span>Open full demonstration</span>
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

/**
 * Shared compact Municipal Directory search widget.
 * Reused in Home hero and /work/municipal-services preview frame.
 * Preserves search query when opening /demo/municipal.
 */
export function MunicipalSearchPreviewWidget({
  showContainerSplit = false,
  maxResults = 3,
}: {
  showContainerSplit?: boolean;
  maxResults?: number;
}) {
  const { municipalSearchDraft, setMunicipalSearchDraft, navigate } = useRouter();
  const { playKeyTick, playClick, triggerHaptic } = useSensory();
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const inputId = useId();

  const matches = searchMunicipalRecords(municipalSearchDraft, selectedDept);
  const visible = matches.slice(0, maxResults);

  const openRecord = (record: MunicipalRecord) => {
    const params = new URLSearchParams();
    params.set('record', record.id);
    if (municipalSearchDraft.trim()) {
      params.set('q', municipalSearchDraft.trim());
    }
    navigate(`/demo/municipal?${params.toString()}`);
  };

  const fullDemoUrl = municipalSearchDraft.trim()
    ? `/demo/municipal?q=${encodeURIComponent(municipalSearchDraft.trim())}`
    : '/demo/municipal';

  const searchAndResults = (
    <div className="space-y-3">
      <div>
        <label htmlFor={inputId} className="block text-sm font-semibold text-[var(--text)] mb-1.5">
          Find a service or public record
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1 min-w-0">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--secondary)]"
            />
            <input
              id={inputId}
              type="search"
              value={municipalSearchDraft}
              onChange={(e) => {
                playKeyTick(0.25);
                setMunicipalSearchDraft(e.target.value);
              }}
              placeholder="Try sidewalk, permit or water"
              className="form-control pl-9 pr-9 text-sm"
            />
            {municipalSearchDraft && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setMunicipalSearchDraft('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded text-[var(--secondary)] hover:bg-[var(--wash)] hover:text-[var(--text)] cursor-pointer"
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>
          <Link to={fullDemoUrl} className="btn-primary text-sm px-3 shrink-0">
            Search
          </Link>
        </div>
        <p className="mt-1.5 text-xs text-[var(--secondary)]" aria-live="polite">
          {matches.length} {matches.length === 1 ? 'sample record' : 'sample records'} · Fictional Town of Alder Crossing
        </p>
      </div>

      {visible.length > 0 ? (
        <ul className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
          {visible.map((record) => (
            <li key={record.id}>
              <button
                type="button"
                onClick={() => openRecord(record)}
                className="w-full py-2.5 px-1 text-left hover:bg-[var(--wash)] transition-colors cursor-pointer group"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--text)] group-hover:text-[var(--primary-text)]">
                    {record.title}
                  </span>
                  <span className="text-xs font-medium text-[var(--primary-text)] shrink-0">{record.typeLabel}</span>
                </div>
                <span className="block text-xs text-[var(--secondary)] mt-0.5 line-clamp-1">{record.summary}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-md border border-[var(--hairline)] bg-[var(--wash)] p-3 text-sm text-[var(--secondary)]">
          No matching records. Try a shorter term or browse departments.
        </div>
      )}
    </div>
  );

  const directoryPanel = (
    <div className="client-preview-surface rounded-md border border-[var(--municipal-border)] bg-[var(--municipal-soft)] p-3.5">
      <div className="flex items-center justify-between mb-2">
        <p className="figure-label text-[var(--municipal-accent)]">Departments</p>
        {selectedDept && (
          <button
            type="button"
            onClick={() => setSelectedDept(null)}
            className="text-xs font-medium text-[var(--municipal-accent)] underline cursor-pointer"
          >
            All
          </button>
        )}
      </div>
      <ul className="space-y-1">
        {MUNICIPAL_DEPARTMENTS.map((dept) => {
          const active = selectedDept === dept.slug;
          return (
            <li key={dept.id}>
              <button
                type="button"
                onClick={() => setSelectedDept(active ? null : dept.slug)}
                className={`w-full rounded px-2.5 py-1.5 text-left text-sm cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--municipal-accent)] text-white font-semibold'
                    : 'text-[var(--text)] hover:bg-white'
                }`}
              >
                {dept.name}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div className="space-y-3">
      {showContainerSplit ? (
        <div className="preview-split preview-split-dir">
          {directoryPanel}
          {searchAndResults}
        </div>
      ) : (
        searchAndResults
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => {
            playClick(0.25);
            triggerHaptic('select');
            setMunicipalSearchDraft('sidewalk');
          }}
          className="text-xs font-medium text-[var(--primary-text)] underline underline-offset-2 cursor-pointer min-h-[36px] min-w-[40px] hover:text-[var(--text)]"
        >
          Try “sidewalk”
        </button>
        <Link
          to={fullDemoUrl}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--primary-text)] underline underline-offset-4 hover:text-[var(--text)]"
        >
          <span>Open full demonstration</span>
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
