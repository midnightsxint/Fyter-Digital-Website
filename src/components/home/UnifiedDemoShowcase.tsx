import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  Landmark,
  Wrench,
} from 'lucide-react';
import { Link } from '../../lib/router';

const DEMO_TASKS = [
  {
    id: 'resident',
    label: 'Municipal resident services',
    shortLabel: 'Resident Services',
    icon: Landmark,
    badge: 'Fictional Town of Alder Crossing · Resident demo',
    urlLabel: 'aldercrossing.example / residents',
    image: '/work/resident.webp',
    alt: 'Town of Alder Crossing resident portal preview showing quick links for public notices, meeting agendas and department tasks',
    title: 'Help residents find notices, permits and agendas fast.',
    outcome:
      'Residents locate structured HTML agendas, service alerts and department pages from a phone without digging through scanned PDF folders.',
    demoPath: '/demo/municipal',
    demoLabel: 'Open municipal demo',
    casePath: '/work/municipal-services',
    caseLabel: 'Read municipal case study',
  },
  {
    id: 'staff',
    label: 'Municipal staff publishing',
    shortLabel: 'Staff Publishing',
    icon: ClipboardCheck,
    badge: 'Fictional Town of Alder Crossing · Role simulation',
    urlLabel: 'aldercrossing.example / staff-review',
    image: '/work/staff.webp',
    alt: 'Staff publishing queue preview separating draft revisions, reviewer signoff and published public notices',
    title: 'Keep drafts, approvals and live public notices separated.',
    outcome:
      'Clerks prepare edits in draft, route revisions to a designated reviewer and release accessible HTML notices with a clear audit trail.',
    demoPath: '/demo/municipal?view=publishing',
    demoLabel: 'Open publishing simulation',
    casePath: '/work/municipal-services',
    caseLabel: 'Read municipal case study',
  },
  {
    id: 'owner',
    label: 'Enterprise owner review',
    shortLabel: 'Owner Review',
    icon: Building2,
    badge: 'ONE HOUSE concept · Fictional 3-location preview',
    urlLabel: 'onehouse.concept / locations',
    image: '/work/locations.webp',
    alt: 'Multi-location owner preview showing branch status, hours review items and an outdated display alert',
    title: 'Spot hours mismatches and outdated displays across branches.',
    outcome:
      'Central standards stay locked while regional owners inspect branch exceptions, review holiday schedules and verify pilot readiness.',
    demoPath: '/enterprise#owner-preview',
    demoLabel: 'Open owner preview',
    casePath: '/work/one-house',
    caseLabel: 'Read ONE HOUSE case study',
  },
  {
    id: 'service',
    label: 'Commercial service request',
    shortLabel: 'Service Request',
    icon: Wrench,
    badge: 'Fictional appliance repair flow · Browser demo',
    urlLabel: 'service.example / estimate',
    image: '/work/estimate.webp',
    alt: 'Commercial service request interface showing appliance selection, symptom notes and preferred visit window summary',
    title: 'Guide customers from symptom selection to a complete request.',
    outcome:
      'Mobile visitors confirm service coverage, choose matching issue details and send a structured intake summary before calling.',
    demoPath: '/demo/service',
    demoLabel: 'Open estimate demo',
    casePath: '/work/service-estimate',
    caseLabel: 'Read commercial case study',
  },
] as const;

export function UnifiedDemoShowcase() {
  const [activeId, setActiveId] = useState<(typeof DEMO_TASKS)[number]['id']>('resident');
  const active = DEMO_TASKS.find((t) => t.id === activeId) ?? DEMO_TASKS[0];

  return (
    <section
      id="try-the-work"
      aria-labelledby="try-work-heading"
      className="bg-[var(--paper)] border-b border-[var(--hairline)] py-12 sm:py-16 lg:py-24"
    >
      <div className="container-fyter space-y-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--primary-text)]">
              Interactive previews · No account needed
            </p>
            <h2
              id="try-work-heading"
              className="text-[clamp(1.85rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] leading-[1.1] text-[var(--text)]"
            >
              See the task working before you request a quote.
            </h2>
            <p className="text-[15px] leading-[1.6] text-[var(--secondary)]">
              Switch between four working browser demonstrations below. All sample records are fictional or clearly
              labeled ONE HOUSE concepts.
            </p>
          </div>
          <Link
            to="/work"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary-text)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>Explore all work &amp; case studies</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {/* Single-stage 4-task switcher */}
        <div
          role="tablist"
          aria-label="Choose an interactive workflow preview"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
        >
          {DEMO_TASKS.map((task) => {
            const Icon = task.icon;
            const isSelected = task.id === active.id;
            return (
              <button
                key={task.id}
                type="button"
                role="tab"
                id={`demo-tab-${task.id}`}
                aria-selected={isSelected}
                aria-controls="demo-stage-panel"
                onClick={() => setActiveId(task.id)}
                className={`fy-clean-btn flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#0755e9] bg-[#0755e9] text-white shadow-[0_10px_24px_-14px_rgba(7,85,233,0.55)]'
                    : 'border-[var(--hairline)] bg-[var(--wash)] text-[var(--text)] hover:border-[#0755e9]/60 hover:bg-[var(--card-surface)]'
                }`}
              >
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    isSelected
                      ? 'bg-white/16 text-white'
                      : 'bg-[var(--primary-soft)] text-[var(--primary-text)]'
                  }`}
                >
                  <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span className="text-[13.5px] font-bold leading-tight">{task.label}</span>
              </button>
            );
          })}
        </div>

        {/* One large browser-framed preview stage */}
        <div
          role="tabpanel"
          id="demo-stage-panel"
          aria-labelledby={`demo-tab-${active.id}`}
          className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center rounded-2xl border border-[var(--hairline)] bg-[var(--wash)] p-4 sm:p-6 lg:p-8"
        >
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-[#c8d6eb] bg-white shadow-[0_24px_54px_-28px_rgba(7,27,58,0.34)]">
              {/* Browser top bar */}
              <div className="flex items-center justify-between gap-3 border-b border-[#dce6f5] bg-[#f2f6fc] px-3.5 py-2.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#cbd5e1]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#cbd5e1]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#cbd5e1]" />
                </div>
                <span className="truncate rounded-md bg-white border border-[#dce6f5] px-3 py-0.5 text-[11px] font-medium text-[#3b4e6b]">
                  {active.urlLabel}
                </span>
                <span className="hidden sm:inline text-[10px] font-semibold uppercase tracking-wider text-[#0755e9]">
                  Preview
                </span>
              </div>
              <Link
                to={active.demoPath}
                aria-label={`Launch ${active.label} interactive demo`}
                className="block bg-white"
              >
                <img
                  src={active.image}
                  width={1200}
                  height={750}
                  decoding="async"
                  alt={active.alt}
                  className="aspect-[16/10] w-full object-cover object-top"
                />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--primary-text)]">
              {active.badge}
            </p>
            <h3 className="text-2xl sm:text-[1.7rem] font-extrabold tracking-[-0.025em] leading-[1.16] text-[var(--text)]">
              {active.title}
            </h3>
            <p className="text-[15px] leading-[1.6] text-[var(--secondary)]">
              {active.outcome}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={active.demoPath}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#0755e9] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0544be]"
              >
                <span>{active.demoLabel}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                to={active.casePath}
                className="inline-flex min-h-[46px] items-center px-2 text-sm font-semibold text-[var(--text)] hover:text-[var(--primary-text)] underline underline-offset-4"
              >
                {active.caseLabel}
              </Link>
            </div>
            <p className="text-xs text-[var(--secondary)] pt-1">
              Runs locally in your browser. No live customer data is transmitted.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
