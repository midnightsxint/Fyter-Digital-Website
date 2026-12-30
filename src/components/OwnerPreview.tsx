import React, { useState } from 'react';
import { FigureCaption, SectionRule } from './EditorialPrimitives';

const modules = [
  [
    'Owner oversight',
    'Executive Command',
    'Store Network',
    'Live Operations',
    'ONE HOUSE Intelligence',
    'Reports & Forecasts',
    'Digital Twin',
  ],
  [
    'Site operations',
    'POS & Revenue Intelligence',
    'Inventory Intelligence',
    'Digital Screen Command',
    'Launch Factory',
    'Manager Command',
    'Maintenance & Tasks',
  ],
  [
    'Customer experience',
    'Local Growth Command',
    'Reputation Command',
    'Listings & Maps',
    'Customer Command',
    'Website & Domain Network',
    'ONE HOUSE Rewards',
  ],
  [
    'Organization',
    'Media & Brand Vault',
    'Campaign Command',
    'Expansion Command',
    'Team Management',
    'Security Command',
    'System Settings & Integrations',
  ],
];
const locations = [
  {
    name: 'North · 01',
    note: 'Holiday hours need approval',
    screens: 3,
    task: 'Approve the local schedule, then compare published hours on the website and maps.',
    owner: 'Area manager',
    state: 'Review',
  },
  {
    name: 'Central · 02',
    note: 'One display has an old menu',
    screens: 4,
    task: 'Check the player connection and confirm the approved menu version on each display.',
    owner: 'Store manager',
    state: 'Exception',
  },
  {
    name: 'South · 03',
    note: 'Opening checklist in progress',
    screens: 2,
    task: 'Assign account owners, test inquiry routing and verify the address before publishing the opening date.',
    owner: 'Launch lead',
    state: 'Onboarding',
  },
];

export function OwnerPreview() {
  const [selection, setSelection] = useState(0);
  const [moduleGroup, setModuleGroup] = useState<string>('All 24');
  const site = locations[selection];
  const [reviewed, setReviewed] = useState<number[]>([]);
  const visibleGroups =
    moduleGroup === 'All 24' ? modules : modules.filter(([group]) => group === moduleGroup);

  return (
    <SectionRule className="bg-[var(--wash)]">
      <div className="container-fyter space-y-8">
        <FigureCaption figure="02" label="Owner dashboard · simulated data" />
        <h2 className="section-heading">Which location needs a decision?</h2>
        <p className="text-[var(--secondary)] max-w-2xl">
          Choose a sample store to see the responsible role and the next check. This prototype has no connection to
          stores, displays or customer records.
        </p>
        <div className="branded-panel grid md:grid-cols-5">
          <div
            role="group"
            aria-label="Sample locations"
            className="md:col-span-2 md:self-start divide-y divide-[var(--hairline)] border-b md:border-b-0 md:border-r border-[var(--hairline)]"
          >
            {locations.map((row, i) => (
              <button
                key={row.name}
                type="button"
                aria-pressed={i === selection}
                aria-controls="owner-decision"
                onKeyDown={(event) => {
                  const step = ['ArrowDown', 'ArrowRight'].includes(event.key)
                    ? 1
                    : ['ArrowUp', 'ArrowLeft'].includes(event.key)
                      ? -1
                      : 0;
                  if (!step) return;
                  event.preventDefault();
                  const next = (i + step + locations.length) % locations.length;
                  setSelection(next);
                  event.currentTarget.parentElement?.querySelectorAll('button')[next].focus();
                }}
                onClick={() => setSelection(i)}
                className="flex items-center justify-between gap-4 text-left w-full p-5 text-[var(--text)] transition-colors hover:bg-[var(--card-surface-alt)] aria-pressed:bg-[var(--primary-soft)] aria-pressed:text-[var(--text)] focus-visible:outline-offset-[-4px] cursor-pointer"
              >
                <span className="font-semibold">{row.name}</span>
                <span className="text-xs font-mono uppercase tracking-[0.05em] text-[var(--primary-text)]">
                  {reviewed.includes(i) ? 'Reviewed' : row.state}
                </span>
              </button>
            ))}
          </div>
          <div
            id="owner-decision"
            aria-live="polite"
            aria-atomic="true"
            className="md:col-span-3 min-w-0 p-5 md:p-9 space-y-3 bg-[var(--card-surface)]"
          >
            <p className="figure-label">
              {site.name} · {site.screens} displays
            </p>
            <h3 className="text-2xl font-bold">{site.note}</h3>
            <p>{site.task}</p>
            <p className="text-sm font-semibold">Assigned to {site.owner.toLowerCase()}</p>
            <button
              type="button"
              className="btn-primary"
              aria-pressed={reviewed.includes(selection)}
              onClick={() =>
                setReviewed((current) =>
                  current.includes(selection) ? current.filter((i) => i !== selection) : [...current, selection],
                )
              }
            >
              {reviewed.includes(selection) ? 'Undo review' : 'Mark reviewed'}
            </button>
            <p className="text-sm text-[var(--secondary)]">
              {reviewed.length} of {locations.length} reviewed · Simulation resets on leaving this page.
            </p>
          </div>
        </div>

        {/* Categorized interactive explorer for all 24 proposed ONE HOUSE modules */}
        <div className="border-t border-[var(--hairline)] pt-8 space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-1.5">
              <p className="figure-label">Proposed architecture · Not live software</p>
              <h3 className="text-2xl font-bold text-[var(--text)]">The 24 ONE HOUSE modules</h3>
            </div>
            <div role="group" aria-label="Filter ONE HOUSE module categories" className="flex flex-wrap gap-2">
              {['All 24', ...modules.map(([group]) => group)].map((label) => {
                const active = moduleGroup === label;
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setModuleGroup(label)}
                    className={`min-h-[38px] rounded-md px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--primary)] text-white'
                        : 'bg-[var(--card-surface)] text-[var(--text)] hover:bg-[var(--primary-soft)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`grid gap-8 ${
              visibleGroups.length === 1 ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {visibleGroups.map(([group, ...items]) => (
              <div key={group} className="border-t border-[var(--hairline)] pt-4 space-y-2.5">
                <h4 className="font-bold text-[var(--text)]">{group}</h4>
                <ul className="text-sm space-y-2 text-[var(--secondary)]">
                  {items.map((item) => (
                    <li key={item} className="leading-snug">{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <p className="prose-measure text-sm text-[var(--secondary)]">
          An illustrative rollout could cover up to 50 locations and 150 screens. Capacity would need testing. The
          operator retains ownership of accounts and data, delegates permissions by role and reviews exceptions
          before expanding.
        </p>
      </div>
    </SectionRule>
  );
}
