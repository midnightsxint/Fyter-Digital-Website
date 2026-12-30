import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe,
  Layers,
  LayoutGrid,
  Monitor,
  Package,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { COMPANY } from '../../config/company';
import { Link } from '../../lib/router';

type OneHouseView =
  | 'oversight'
  | 'locations'
  | 'displays'
  | 'inventory'
  | 'revenue'
  | 'listings'
  | 'exceptions';

const SIDEBAR_ITEMS: readonly {
  id: OneHouseView;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: 'oversight', label: 'Owner Oversight', icon: LayoutGrid },
  { id: 'locations', label: 'Location Network', icon: Building2 },
  { id: 'displays', label: 'Display Management', icon: Monitor },
  { id: 'inventory', label: 'Inventory Concepts', icon: Package },
  { id: 'revenue', label: 'Revenue Concepts', icon: TrendingUp },
  { id: 'listings', label: 'Listings & Reputation', icon: Globe },
  { id: 'exceptions', label: 'Exceptions', icon: AlertTriangle },
] as const;

const SAMPLE_LOCATIONS = [
  {
    id: 'north',
    name: 'North · 01',
    city: 'Greenville North (Sample)',
    status: 'Review',
    screens: 3,
    task: 'Approve holiday hours and align website + map schedules.',
    owner: 'Area Manager',
  },
  {
    id: 'central',
    name: 'Central · 02',
    city: 'Downtown Core (Sample)',
    status: 'Exception',
    screens: 4,
    task: 'One lobby display shows an outdated menu version.',
    owner: 'Store Manager',
  },
  {
    id: 'south',
    name: 'South · 03',
    city: 'South Corridor (Sample)',
    status: 'Onboarding',
    screens: 2,
    task: 'Assign local account owners and verify call routing before launch.',
    owner: 'Launch Lead',
  },
] as const;

const ALL_24_MODULES = [
  {
    group: 'Owner oversight',
    items: [
      'Executive Command',
      'Store Network',
      'Live Operations',
      'ONE HOUSE Intelligence',
      'Reports & Forecasts',
      'Digital Twin',
    ],
  },
  {
    group: 'Site operations',
    items: [
      'POS & Revenue Intelligence',
      'Inventory Intelligence',
      'Digital Screen Command',
      'Launch Factory',
      'Manager Command',
      'Maintenance & Tasks',
    ],
  },
  {
    group: 'Customer experience',
    items: [
      'Local Growth Command',
      'Reputation Command',
      'Listings & Maps',
      'Customer Command',
      'Website & Domain Network',
      'ONE HOUSE Rewards',
    ],
  },
  {
    group: 'Organization',
    items: [
      'Media & Brand Vault',
      'Campaign Command',
      'Expansion Command',
      'Team Management',
      'Security Command',
      'System Settings & Integrations',
    ],
  },
] as const;

const VALUE_POINTS = [
  {
    icon: TrendingUp,
    title: 'Operate Smarter',
    detail: 'Shared visibility concepts across sites and staff roles.',
  },
  {
    icon: Users,
    title: 'Serve Better',
    detail: 'Aligned hours, pages and tools for customers and teams.',
  },
  {
    icon: ShieldCheck,
    title: 'Stay Consistent',
    detail: 'Accessibility, security practices and controlled editing.',
  },
  {
    icon: Layers,
    title: 'Scale with Confidence',
    detail: 'Start with a single-location pilot before expanding.',
  },
] as const;

export function OneHouseShowcase() {
  const [activeView, setActiveView] = useState<OneHouseView>('oversight');
  const [selectedLocId, setSelectedLocId] = useState<string>('central');
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);
  const [modulesOpen, setModulesOpen] = useState(false);

  const selectedLoc = SAMPLE_LOCATIONS.find((l) => l.id === selectedLocId) ?? SAMPLE_LOCATIONS[0];
  const toggleReview = (id: string) =>
    setReviewedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));

  return (
    <section
      id="one-house"
      aria-labelledby="one-house-heading"
      className="overflow-x-clip bg-[var(--paper)] border-b border-[var(--hairline)] py-12 sm:py-16 lg:py-24"
    >
      <div className="container-fyter space-y-10 lg:space-y-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Left editorial headline & actions */}
          <div className="lg:col-span-4 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--primary-text)]">
              Interactive concept · Fictional sample data
            </p>
            <h2
              id="one-house-heading"
              className="text-[clamp(2rem,3.4vw,2.75rem)] font-extrabold tracking-[-0.03em] leading-[1.08] text-[var(--text)]"
            >
              <span className="block">Your Business.</span>
              <span className="block text-[var(--primary-text)]">All in One House.</span>
            </h2>
            <p className="text-[15px] leading-[1.6] text-[var(--secondary)]">
              Explore how locations, operations, customer experiences and digital systems could work together through
              one connected management platform.
            </p>
            <p className="text-xs text-[var(--secondary)]">
              Not live customer software. Sample records below are fictional and reset on reload.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/enterprise#owner-preview"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#0755e9] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0544be]"
              >
                <span>Explore ONE HOUSE</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <button
                type="button"
                aria-expanded={modulesOpen}
                onClick={() => setModulesOpen((prev) => !prev)}
                className="fy-clean-btn inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] px-4 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[#0755e9] hover:text-[#0755e9] cursor-pointer"
              >
                <LayoutGrid size={15} aria-hidden="true" />
                <span>View All 24 Modules</span>
              </button>
            </div>
          </div>

          {/* Center-Right: Realistic laptop frame hosting actual interactive ONE HOUSE interface */}
          <div className="lg:col-span-8">
            <div className="mx-auto max-w-[780px]">
              {/* Laptop screen lid */}
              <div className="rounded-t-[18px] border-[7px] sm:border-[10px] border-[#0e192c] bg-[#0b1628] shadow-[0_28px_64px_-24px_rgba(7,27,58,0.45)] overflow-hidden">
                {/* Tiny camera notch */}
                <div className="flex justify-center py-1 bg-[#0b1628]" aria-hidden="true">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#243b5c]" />
                </div>

                {/* Rendered interactive ONE HOUSE app viewport */}
                <div className="grid grid-cols-1 md:grid-cols-12 bg-[#f6f9fe] text-[#071b3a] min-h-[340px]">
                  {/* Dark navy platform sidebar */}
                  <div className="md:col-span-4 bg-[#071b3a] text-white p-3.5 sm:p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/12">
                        <img
                          src={COMPANY.logo.src}
                          alt="FYTER Digital"
                          width={96}
                          height={32}
                          className="h-6 w-auto object-contain"
                          style={{ mixBlendMode: 'lighten' }}
                        />
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9ec5ff]">
                          Concept
                        </span>
                      </div>
                      <nav
                        aria-label="ONE HOUSE concept modules"
                        className="flex md:flex-col gap-1 overflow-x-auto no-scrollbar pb-1 md:pb-0"
                      >
                        {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => {
                          const active = activeView === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setActiveView(id)}
                              className={`fy-clean-btn inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium whitespace-nowrap md:w-full transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#0755e9] text-white font-semibold'
                                  : 'text-[#c9dcf6] hover:bg-white/10 hover:text-white'
                              }`}
                            >
                              <Icon size={13} aria-hidden="true" className="shrink-0" />
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </nav>
                    </div>
                    <p className="hidden md:block text-[10px] leading-snug text-[#9eb6d4] border-t border-white/10 pt-2.5">
                      Simulated UI · No live connections to stores, displays or POS systems.
                    </p>
                  </div>

                  {/* Interactive main content pane */}
                  <div className="md:col-span-8 p-4 sm:p-5 flex flex-col justify-between gap-4 bg-white">
                    <div className="space-y-3" aria-live="polite">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dce6f5] pb-2.5">
                        <div>
                          <h3 className="text-sm sm:text-base font-extrabold text-[#071b3a]">
                            {SIDEBAR_ITEMS.find((i) => i.id === activeView)?.label}
                          </h3>
                          <p className="text-[11px] text-[#3b4e6b]">Fictional 3-location sample workspace</p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#0755e9]">
                          {reviewedIds.length} of {SAMPLE_LOCATIONS.length} reviewed
                        </span>
                      </div>

                      {activeView === 'oversight' && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-3 gap-2.5">
                            <div className="rounded-lg bg-[#f6f9fe] border border-[#dce6f5] p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3b4e6b]">
                                Sample Sites
                              </p>
                              <p className="mt-1 text-xl font-extrabold text-[#071b3a] tabular-nums">3</p>
                            </div>
                            <div className="rounded-lg bg-[#f6f9fe] border border-[#dce6f5] p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3b4e6b]">
                                Sample Screens
                              </p>
                              <p className="mt-1 text-xl font-extrabold text-[#071b3a] tabular-nums">9</p>
                            </div>
                            <div className="rounded-lg bg-[#edf4ff] border border-[#bdd4fb] p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#0755e9]">
                                Flagged Item
                              </p>
                              <p className="mt-1 text-xl font-extrabold text-[#0755e9] tabular-nums">1</p>
                            </div>
                          </div>
                          <div className="divide-y divide-[#e6edf7] rounded-lg border border-[#dce6f5]">
                            {SAMPLE_LOCATIONS.map((loc) => {
                              const done = reviewedIds.includes(loc.id);
                              return (
                                <button
                                  key={loc.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedLocId(loc.id);
                                    setActiveView('locations');
                                  }}
                                  className="fy-clean-btn flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-[#f6f9fe] cursor-pointer"
                                >
                                  <div>
                                    <span className="block text-xs font-bold text-[#071b3a]">{loc.name}</span>
                                    <span className="block text-[11px] text-[#3b4e6b]">{loc.task}</span>
                                  </div>
                                  <span
                                    className={`shrink-0 text-[11px] font-semibold ${
                                      done ? 'text-[#1b5e43]' : 'text-[#0755e9]'
                                    }`}
                                  >
                                    {done ? 'Reviewed' : loc.status}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {activeView === 'locations' && (
                        <div className="space-y-3">
                          <div className="flex flex-wrap gap-1.5">
                            {SAMPLE_LOCATIONS.map((loc) => (
                              <button
                                key={loc.id}
                                type="button"
                                aria-pressed={selectedLocId === loc.id}
                                onClick={() => setSelectedLocId(loc.id)}
                                className={`fy-clean-btn rounded-md border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                                  selectedLocId === loc.id
                                    ? 'border-[#0755e9] bg-[#0755e9] text-white'
                                    : 'border-[#dce6f5] bg-[#f6f9fe] text-[#071b3a]'
                                }`}
                              >
                                {loc.name}
                              </button>
                            ))}
                          </div>
                          <div className="rounded-lg border border-[#dce6f5] bg-[#f6f9fe] p-3.5 space-y-2">
                            <p className="text-xs font-semibold text-[#0755e9]">
                              {selectedLoc.city} · {selectedLoc.screens} sample displays
                            </p>
                            <p className="text-sm font-bold text-[#071b3a]">{selectedLoc.task}</p>
                            <p className="text-xs text-[#3b4e6b]">Assigned role: {selectedLoc.owner}</p>
                            <button
                              type="button"
                              onClick={() => toggleReview(selectedLoc.id)}
                              className="fy-clean-btn inline-flex items-center gap-1.5 rounded-md bg-[#0755e9] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0544be] cursor-pointer"
                            >
                              <CheckCircle2 size={13} aria-hidden="true" />
                              <span>{reviewedIds.includes(selectedLoc.id) ? 'Undo review' : 'Mark reviewed'}</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {activeView === 'displays' && (
                        <div className="space-y-2.5">
                          <p className="text-xs text-[#3b4e6b]">
                            Concept queue tracking screen versions and player check-ins (no live hardware connected).
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div className="rounded-lg border border-[#dce6f5] bg-[#f6f9fe] p-3">
                              <p className="text-xs font-bold text-[#071b3a]">North · Lobby Displays (3)</p>
                              <p className="text-[11px] text-[#1b5e43] mt-1 font-medium">Concept status: Matched</p>
                            </div>
                            <div className="rounded-lg border border-[#bdd4fb] bg-[#edf4ff] p-3">
                              <p className="text-xs font-bold text-[#071b3a]">Central · Menu Board (4)</p>
                              <p className="text-[11px] text-[#0755e9] mt-1 font-medium">Concept flag: Old menu</p>
                            </div>
                            <div className="rounded-lg border border-[#dce6f5] bg-[#f6f9fe] p-3 sm:col-span-2">
                              <p className="text-xs font-bold text-[#071b3a]">South · Onboarding (2)</p>
                              <p className="text-[11px] text-[#3b4e6b] mt-1">Awaiting hardware &amp; vendor scoping</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeView === 'inventory' && (
                        <div className="rounded-lg border border-[#dce6f5] bg-[#f6f9fe] p-3.5 space-y-2">
                          <p className="text-xs font-bold text-[#071b3a] flex items-center gap-1.5">
                            <Activity size={14} className="text-[#0755e9]" aria-hidden="true" />
                            <span>Inventory Intelligence (Concept Scope)</span>
                          </p>
                          <p className="text-xs leading-relaxed text-[#3b4e6b]">
                            Proposed workflow for comparing branch stock notes and flagging items that require store
                            manager confirmation. Requires separate POS/inventory vendor feasibility review before any
                            live integration.
                          </p>
                        </div>
                      )}

                      {activeView === 'revenue' && (
                        <div className="rounded-lg border border-[#dce6f5] bg-[#f6f9fe] p-3.5 space-y-2">
                          <p className="text-xs font-bold text-[#071b3a] flex items-center gap-1.5">
                            <TrendingUp size={14} className="text-[#0755e9]" aria-hidden="true" />
                            <span>POS &amp; Revenue Intelligence (Concept Scope)</span>
                          </p>
                          <p className="text-xs leading-relaxed text-[#3b4e6b]">
                            No fictional revenue figures are shown here. Real dashboards require authorized POS exports
                            and documented reporting definitions approved by the business owner.
                          </p>
                        </div>
                      )}

                      {activeView === 'listings' && (
                        <div className="divide-y divide-[#dce6f5] rounded-lg border border-[#dce6f5] text-xs">
                          <div className="p-3 flex justify-between gap-2">
                            <span className="font-semibold text-[#071b3a]">Locked brand templates</span>
                            <span className="text-[#3b4e6b]">Central team</span>
                          </div>
                          <div className="p-3 flex justify-between gap-2">
                            <span className="font-semibold text-[#071b3a]">Holiday hours &amp; phone</span>
                            <span className="text-[#0755e9] font-medium">Local review</span>
                          </div>
                          <div className="p-3 flex justify-between gap-2">
                            <span className="font-semibold text-[#071b3a]">Google &amp; Apple listings</span>
                            <span className="text-[#3b4e6b]">Vendor verification</span>
                          </div>
                        </div>
                      )}

                      {activeView === 'exceptions' && (
                        <div className="rounded-lg border border-[#bdd4fb] bg-[#edf4ff] p-3.5 space-y-2">
                          <p className="text-xs font-bold text-[#071b3a]">Central · 02 — Outdated menu display</p>
                          <p className="text-xs text-[#3b4e6b]">
                            Illustrative exception routed to Store Manager to verify the player connection and confirm the
                            approved menu version before publishing.
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleReview('central')}
                            className="fy-clean-btn rounded-md bg-[#0755e9] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                          >
                            {reviewedIds.includes('central') ? 'Reopen sample exception' : 'Mark exception reviewed'}
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e6edf7] text-[11px] text-[#3b4e6b]">
                      <span>Pilot scope starts with one location</span>
                      <Link
                        to="/enterprise#owner-preview"
                        className="font-semibold text-[#0755e9] hover:underline underline-offset-2"
                      >
                        Full prototype →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Realistic aluminum laptop base */}
              <div aria-hidden="true" className="relative mx-0 lg:mx-[-2.5%]">
                <div className="h-3 sm:h-4 rounded-b-[14px] bg-gradient-to-b from-[#d8e1ee] via-[#b9c6d8] to-[#8ea0b8] shadow-[0_14px_26px_-12px_rgba(7,27,58,0.35)]">
                  <div className="mx-auto h-1 w-20 sm:w-28 rounded-b-md bg-[#7c8ea8]/60" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 concise horizontal platform pillars */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-6 border-t border-[var(--hairline)]">
          {VALUE_POINTS.map(({ icon: Icon, title, detail }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--primary-soft)] text-[var(--primary-text)]">
                <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-[var(--text)]">{title}</h3>
                <p className="mt-0.5 text-xs sm:text-sm text-[var(--secondary)] leading-snug">{detail}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Collapsible 24 proposed modules overview */}
        {modulesOpen && (
          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--wash)] p-5 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[var(--text)]">
                  24 Proposed ONE HOUSE Modules (Concept Architecture)
                </h3>
                <p className="text-xs sm:text-sm text-[var(--secondary)]">
                  These modules illustrate a proposed multi-location roadmap—they are not sold as pre-built software.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModulesOpen(false)}
                className="fy-clean-btn text-xs font-semibold text-[var(--primary-text)] hover:underline cursor-pointer"
              >
                Close list
              </button>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 pt-2">
              {ALL_24_MODULES.map(({ group, items }) => (
                <div key={group}>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--primary-text)] mb-2">
                    {group}
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[var(--text)]">
                    {items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
