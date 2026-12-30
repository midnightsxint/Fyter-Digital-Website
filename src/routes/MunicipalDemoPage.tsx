import React, { useEffect, useId, useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, GitBranch, Printer, Search, ShieldCheck, X } from 'lucide-react';
import {
  MUNICIPAL_DEPARTMENTS,
  MUNICIPAL_RECORDS,
  STREET_ISSUE_CATEGORIES,
  getDepartmentBySlug,
  getMunicipalRecordById,
  isAllowedMunicipalView,
  searchMunicipalRecords,
  type MunicipalView,
} from '../content/municipalDemo';
import { PublishingDesk } from '../components/PublishingDesk';
import { initialItems,publicRecords } from '../content/publishing';
import { Link, useRouter } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';
import { computeDemoFingerprint } from '../sensory/sensoryCore';

export default function MunicipalDemoPage() {
  const { location, navigate, municipalSearchDraft, setMunicipalSearchDraft } = useRouter();
  const { playKeyTick, playClick, playToggle, triggerHaptic } = useSensory();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);

  const rawView = params.get('view');
  const activeView: MunicipalView = isAllowedMunicipalView(rawView) ? rawView : 'directory';
  const activeDeptSlug = params.get('dept');
  const activeRecordId = params.get('record');
  const urlQuery = params.get('q');

  const [queryInput, setQueryInput] = useState<string>(() => urlQuery ?? municipalSearchDraft ?? '');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [streetCategory, setStreetCategory] = useState<string>(STREET_ISSUE_CATEGORIES[0].id);
  const [custodyStage, setCustodyStage] = useState<0 | 1 | 2 | 3>(3);
  const [copiedHash, setCopiedHash] = useState(false);

  const searchInputId = useId();
  const streetSelectId = useId();

  useEffect(() => {
    if (urlQuery !== null) {
      setQueryInput(urlQuery);
      setMunicipalSearchDraft(urlQuery);
    }
  }, [urlQuery, setMunicipalSearchDraft]);

  const activeDepartment = getDepartmentBySlug(activeDeptSlug);
  const [items,setItems]=useState(initialItems);
  const records=useMemo(()=>publicRecords(items),[items]);
  const activeRecord = records.find(r=>r.id===activeRecordId);

  const filteredRecords = useMemo(() => {
    const base = searchMunicipalRecords(queryInput, activeDeptSlug, records);
    if (activeView === 'calendar') return base.filter(r=>r.type==='event');
    if (activeView === 'news') return base.filter(r=>r.type==='news');
    if (activeView === 'meetings' && !queryInput.trim()) {
      return base.filter((r) => r.type === 'agenda' || r.type === 'minutes' || r.id === 'notice-2026-10-08-council');
    }
    if (activeView === 'notices' && !queryInput.trim()) {
      return base.filter((r) => r.type === 'notice' || r.type === 'event' || r.type === 'bulletin');
    }
    if (activeView === 'services' && !queryInput.trim()) {
      return base.filter((r) => r.type === 'service');
    }
    return base;
  }, [queryInput, activeDeptSlug, activeView,records]);

  const updateDemoParams = (next: { view?: MunicipalView; q?: string; dept?: string | null; record?: string | null }) => {
    const nextParams = new URLSearchParams();
    if (next.view && next.view !== 'directory') nextParams.set('view', next.view);
    // Accept shared fixture links, but never put an editor's or visitor's free text in a URL.
    if (next.q && ['sidewalk','water','permit'].includes(next.q.trim())) nextParams.set('q', next.q.trim());
    if (!next.q) { setQueryInput(''); setMunicipalSearchDraft(''); }
    if (next.dept) nextParams.set('dept', next.dept);
    if (next.record) nextParams.set('record', next.record);
    const qs = nextParams.toString();
    navigate(qs ? `/demo/municipal?${qs}` : '/demo/municipal', { preserveScroll: false });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMunicipalSearchDraft(queryInput);
    updateDemoParams({ view: 'directory', q: queryInput, dept: activeDeptSlug, record: null });
  };

  const handleClearSearch = () => {
    setQueryInput('');
    setMunicipalSearchDraft('');
    updateDemoParams({ view: 'directory', q: '', dept: null, record: null });
  };

  const selectedStreetInfo =
    STREET_ISSUE_CATEGORIES.find((c) => c.id === streetCategory) ?? STREET_ISSUE_CATEGORIES[0];

  const custodyTargetId = activeRecord?.id ?? 'meeting-2026-10-08-agenda';
  const custodyTargetTitle = activeRecord?.title ?? 'Oct 8 Council Agenda — Sidewalk Repair Phase 2';
  const demoFingerprint = useMemo(
    () => computeDemoFingerprint(`${custodyTargetId}:${custodyTargetTitle}`),
    [custodyTargetId, custodyTargetTitle],
  );
  const showCustodyGraph = activeRecord ? !activeRecord.id.startsWith('sample-') : queryInput.toLowerCase().includes('sidewalk');

  const custodyStages = [
    {
      label: '1. Department Draft',
      role: 'Public Works / Staff Author',
      timestamp: 'Sample draft · Oct 1, 08:15 EDT',
      note: 'Plain-language HTML draft created without trapping public text inside scanned PDFs.',
    },
    {
      label: '2. Clerk Review',
      role: 'Sample accessibility review',
      timestamp: 'Sample review · Oct 1, 14:40 EDT',
      note: 'Heading hierarchy, print CSS, alt text, and plain-language summary reviewed before release.',
    },
    {
      label: '3. Live Public Record',
      role: 'Published HTML Record',
      timestamp: 'Sample publish · Oct 2, 09:00 EDT',
      note: 'Linked directly across notices, agendas, minutes, and plain-language resident search.',
    },
    {
      label: '4. Permanent URL Hash',
      role: 'Demo Integrity Fingerprint',
      timestamp: 'Deterministic local hash',
      note: `Stable URL /demo/municipal?record=${custodyTargetId} with demo fingerprint ${demoFingerprint.slice(0, 16)}…`,
    },
  ] as const;

  const handleCopyFingerprint = async () => {
    playClick(0.25);
    triggerHaptic('select');
    try {
      await navigator.clipboard?.writeText(demoFingerprint);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 1800);
  };

  const renderCustodyGraph = () => (
    <section
      aria-label="Chain-of-Custody Publishing Graph (demonstration)"
      className="rounded-lg border border-[var(--municipal-border)] bg-[var(--municipal-soft)] p-5 space-y-4 no-print"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch size={16} aria-hidden="true" className="text-[var(--municipal-accent)]" />
          <h2 className="text-sm font-bold text-[var(--ink)]">
            Chain-of-Custody Publishing Graph
          </h2>
        </div>
        <span className="text-[11px] font-mono text-[#2E5443]">
          Demo fingerprint — not legal notarization
        </span>
      </div>

      <div className="relative">
        <svg
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute left-[12%] right-[12%] top-1/2 -translate-y-1/2 h-2 w-[76%] z-0"
          viewBox="0 0 400 8"
          preserveAspectRatio="none"
        >
          <line
            x1="0"
            y1="4"
            x2="400"
            y2="4"
            stroke="#1b5e43"
            strokeWidth="2"
            strokeDasharray="6 6"
            className="spec-route-line"
          />
        </svg>
        <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {custodyStages.map((stage, idx) => {
            const active = custodyStage === idx;
            return (
              <button
                key={stage.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  playToggle(0.25);
                  triggerHaptic('select');
                  setCustodyStage(idx as 0 | 1 | 2 | 3);
                }}
                className={`rounded-md border p-3 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-2 border-[var(--municipal-accent)] bg-white shadow-sm'
                    : 'border-[var(--municipal-border)] bg-white hover:bg-[#F7FBF9]'
                }`}
              >
                <span className="block text-xs font-mono font-semibold text-[var(--municipal-accent)]">
                  {stage.label}
                </span>
                <span className="block mt-1 text-xs font-semibold text-[var(--ink)]">
                  {stage.role}
                </span>
                <span className="block mt-1 text-[11px] text-[var(--secondary)]">
                  {stage.timestamp}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-md border border-[var(--municipal-border)] bg-white p-3.5 text-xs space-y-2">
        <p className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
          <ShieldCheck size={14} aria-hidden="true" className="text-[var(--municipal-accent)]" />
          <span>{custodyStages[custodyStage].label}: {custodyStages[custodyStage].role}</span>
        </p>
        <p className="text-[var(--secondary)] leading-relaxed">
          {custodyStages[custodyStage].note}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E3ECE7]">
          <code className="font-mono text-[11px] text-[var(--ink)] break-all">
            {demoFingerprint.slice(0, 32)}…
          </code>
          <button
            type="button"
            onClick={handleCopyFingerprint}
            className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 rounded border border-[var(--municipal-border)] bg-[var(--municipal-soft)] px-3 text-xs font-semibold text-[var(--municipal-accent)] hover:bg-[#dfeede] cursor-pointer"
          >
            {copiedHash ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
            <span>{copiedHash ? 'Copied fingerprint' : 'Copy demo fingerprint'}</span>
          </button>
        </div>
      </div>
    </section>
  );

  return (
    <div className="client-preview-surface min-h-screen bg-[var(--paper)] text-[var(--text)]">
      {/* Persistent fictional town disclosure bar */}
      <div className="bg-[var(--ink)] text-white border-b border-[var(--ink-border)] no-print">
        <div className="container-fyter py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold">FYTER Digital — Municipal Website Demonstration</span>
            <span className="text-[#CBD7E6]">Fictional town • Sample records only • No live alerts or public services.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/" className="text-[#D6E1F0] hover:text-white underline underline-offset-2">
              Home
            </Link>
            <Link to="/work/municipal-services" className="text-[#D6E1F0] hover:text-white underline underline-offset-2">
              Exit to FYTER
            </Link>
            <Link to="/government/procurement" className="font-semibold text-[var(--ink-blue)] hover:text-white underline underline-offset-2">
              Procurement &amp; Qualifications
            </Link>
          </div>
        </div>
      </div>

      {/* Town of Alder Crossing Masthead (evergreen + simple river & bridge line art) */}
      <header className="border-b border-[var(--municipal-border)] bg-[var(--municipal-soft)]">
        <div className="container-fyter py-5 flex flex-col gap-4">
          <button
            type="button"
            onClick={() => updateDemoParams({ view: 'directory', q: '', dept: null, record: null })}
            className="flex items-center gap-3.5 text-left cursor-pointer"
          >
            {/* Original minimal river & bridge line mark (no official seal) */}
            <svg
              aria-hidden="true"
              width="52"
              height="38"
              viewBox="0 0 52 38"
              fill="none"
              className="shrink-0"
            >
              <path d="M4 22h44" stroke="#1B5E43" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M10 22c4-10 28-10 32 0" stroke="#1B5E43" strokeWidth="1.8" />
              <line x1="18" y1="15.5" x2="18" y2="22" stroke="#1B5E43" strokeWidth="1.2" />
              <line x1="26" y1="14" x2="26" y2="22" stroke="#1B5E43" strokeWidth="1.2" />
              <line x1="34" y1="15.5" x2="34" y2="22" stroke="#1B5E43" strokeWidth="1.2" />
              <path d="M5 29c5-3 9 3 14 0s9 3 14 0 9 3 14 0" stroke="#1B5E43" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M8 34c4-2 8 2 12 0s8 2 12 0 8 2 12 0" stroke="#4D806B" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            <div>
              <span className="block text-xl font-bold tracking-tight text-[var(--ink)]">Town of Alder Crossing</span>
              <span className="block text-xs text-[#2E5443]">Sample municipal website · Fictional records</span>
            </div>
          </button>

          <nav aria-label="Sample municipal sections" className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto -mx-4 px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:flex-wrap sm:overflow-visible no-print">
            {(
              [
                { view: 'directory', label: 'All records' },
                { view: 'departments', label: 'Departments & staff' },
                { view: 'news', label: 'News' },
                { view: 'calendar', label: 'Calendar' },
                { view: 'meetings', label: 'Meetings' },
                { view: 'notices', label: 'Events & notices' },
                { view: 'services', label: 'Online services' },
                { view: 'publishing', label: 'Staff publishing' },
              ] as const
            ).map((tab) => {
              const isCurrent = activeView === tab.view && !activeRecord && !activeDepartment;
              return (
                <button
                  key={tab.view}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => updateDemoParams({ view: tab.view, dept: null, record: null })}
                  className={`min-h-[44px] whitespace-nowrap shrink-0 rounded-md border px-3.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                    isCurrent
                      ? 'border-[var(--municipal-accent)] bg-[var(--municipal-accent)] text-white'
                      : 'border-[var(--municipal-border)] bg-white text-[var(--text)] hover:border-[var(--municipal-accent)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="container-fyter pt-6 pb-24 [overflow-wrap:anywhere]">
        {activeView === 'publishing' && !activeRecord ? <PublishingDesk items={items} onChange={setItems} onRead={(record)=>updateDemoParams({record})}/> : <>
        {/* Archived fictional bulletin notice bar (not an active warning) */}
        <div className="mb-8 rounded-md border border-[var(--municipal-border)] bg-[var(--wash)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm no-print">
          <span>
            <strong className="text-[var(--text)]">Sample flood bulletin • Archived exercise.</strong>{' '}
            <span className="text-[var(--secondary)]">Issued Oct 1, 9 am · Expired noon local time. Fictional drill only.</span>
          </span>
          <button
            type="button"
            onClick={() => updateDemoParams({ record: 'bulletin-2026-10-01-flood', q: queryInput })}
            className="inline-flex min-h-[44px] items-center font-semibold text-[var(--municipal-accent)] underline underline-offset-2 cursor-pointer"
          >
            Read archived record
          </button>
        </div>

        {/* Record detail view */}
        {activeRecord ? (
          <article className="max-w-3xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 no-print">
              <button
                type="button"
                onClick={() => updateDemoParams({ view: activeView, q: queryInput, dept: activeDeptSlug, record: null })}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--municipal-accent)] underline underline-offset-2 cursor-pointer"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Back to results</span>
              </button>
              <button
                type="button"
                onClick={() => typeof window !== 'undefined' && window.print()}
                className="btn-secondary text-sm gap-1.5"
              >
                <Printer size={15} aria-hidden="true" />
                <span>Print record</span>
              </button>
            </div>

            <div className="space-y-2 border-b border-[var(--hairline)] pb-5">
              <p className="figure-label text-[var(--municipal-accent)]">
                {activeRecord.typeLabel} · {activeRecord.departmentName}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">{activeRecord.title}</h1>
              {activeRecord.historicalNote && (
                <p className="text-sm font-medium text-[var(--secondary)]">{activeRecord.historicalNote}</p>
              )}
            </div>

            {activeRecord.metadata && activeRecord.metadata.length > 0 && (
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 rounded-md border border-[var(--municipal-border)] bg-[var(--municipal-soft)] p-4 text-sm">
                {activeRecord.metadata.map((m) => (
                  <div key={m.label}>
                    <dt className="text-xs text-[#2E5443]">{m.label}</dt>
                    <dd className="font-semibold text-[var(--ink)] mt-0.5">{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="space-y-3 text-[var(--text)] leading-relaxed prose-measure">
              {activeRecord.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Interactive permit preparation checklist */}
            {activeRecord.id === 'service-permit' && activeRecord.checklist && (
              <fieldset className="rounded-lg border border-[var(--municipal-border)] bg-[var(--municipal-soft)] p-5 space-y-3">
                <legend className="text-base font-bold text-[var(--ink)] px-1">
                  Sample preparation checklist (local only)
                </legend>
                <p className="text-xs text-[#2E5443]">
                  Check items as you practice. Nothing is saved or transmitted.
                </p>
                <ul className="space-y-2.5">
                  {activeRecord.checklist.map((item) => (
                    <li key={item}>
                      <label className="flex items-start gap-2.5 cursor-pointer text-sm text-[var(--ink)]">
                        <input
                          type="checkbox"
                          checked={Boolean(checkedItems[item])}
                          onChange={(e) => setCheckedItems((p) => ({ ...p, [item]: e.target.checked }))}
                          className="mt-1 h-4 w-4 accent-[var(--municipal-accent)] shrink-0"
                        />
                        <span>{item}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
            )}

            {/* Interactive street issue category router */}
            {activeRecord.id === 'service-street-issue' && (
              <div className="rounded-lg border border-[var(--municipal-border)] bg-[var(--municipal-soft)] p-5 space-y-4">
                <div>
                  <label htmlFor={streetSelectId} className="block text-sm font-bold text-[var(--ink)] mb-1.5">
                    Choose a sample issue category
                  </label>
                  <select
                    id={streetSelectId}
                    value={streetCategory}
                    onChange={(e) => setStreetCategory(e.target.value)}
                    className="form-control bg-white"
                  >
                    {STREET_ISSUE_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="rounded-md bg-white border border-[var(--municipal-border)] p-4 text-sm space-y-1">
                  <p className="text-xs text-[var(--municipal-accent)] font-semibold">Responsible office</p>
                  <p className="font-bold text-[var(--ink)]">{selectedStreetInfo.office}</p>
                  <p className="text-[var(--secondary)]">{selectedStreetInfo.note}</p>
                </div>
              </div>
            )}

              {activeRecord.id.startsWith('sample-')&&<button type="button" className="inline-link min-h-11" onClick={()=>updateDemoParams({view:'publishing'})}>Open staff publishing</button>}
            {showCustodyGraph && renderCustodyGraph()}

            {activeRecord.linkedRecordIds && activeRecord.linkedRecordIds.length > 0 && (
              <div className="pt-6 border-t border-[var(--hairline)] space-y-3 no-print">
                <h2 className="text-lg font-bold text-[var(--ink)]">Linked records</h2>
                <ul className="space-y-2">
                  {activeRecord.linkedRecordIds.map((linkedId) => {
                    const linked = getMunicipalRecordById(linkedId);
                    if (!linked) return null;
                    return (
                      <li key={linked.id}>
                        <button
                          type="button"
                          onClick={() => updateDemoParams({ record: linked.id, q: queryInput })}
                          className="text-sm font-semibold text-[var(--municipal-accent)] underline underline-offset-2 cursor-pointer text-left min-h-11"
                        >
                          {linked.title} ({linked.typeLabel})
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="pt-6 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-4 no-print">
              <button
                type="button"
                onClick={() => updateDemoParams({ view: 'directory', q: queryInput, dept: activeDeptSlug, record: null })}
                className="btn-secondary text-sm"
              >
                Return to directory
              </button>
              <Link to="/government/procurement" className="inline-link text-sm font-semibold">
                FYTER Digital procurement overview
              </Link>
            </div>
          </article>
        ) : activeView === 'departments' && !activeDepartment ? (
          <div className="space-y-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">Departments (fictional)</h1>
            <section className="grid gap-4 sm:grid-cols-3" aria-label="Fictional staff directory">
              {['Avery Lin · Town clerk','Ellis Brooks · Works coordinator','Casey Bell · Planning officer'].map((name,i)=>
                <div key={name} className="border-l-4 border-[#24583f] bg-[var(--municipal-soft)] p-4">
                  <h2 className="font-bold">{name}</h2>
                  <p className="text-sm mt-2">{MUNICIPAL_DEPARTMENTS[i].sampleDesk}</p>
                  <p className="text-sm">{MUNICIPAL_DEPARTMENTS[i].sampleHours}</p>
                </div>)}
            </section>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {MUNICIPAL_DEPARTMENTS.map((dept) => (
                <article key={dept.id} className="rounded-lg border border-[var(--municipal-border)] bg-white p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-[var(--ink)]">{dept.name}</h2>
                    <p className="text-sm text-[var(--secondary)]">{dept.summary}</p>
                    <p className="text-xs text-[#2E5443]">{dept.sampleHours}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateDemoParams({ view: 'departments', dept: dept.slug, record: null })}
                    className="btn-secondary text-sm w-full"
                  >
                    View {dept.name}
                  </button>
                </article>
              ))}
            </div>
          </div>
        ) : activeDepartment && !queryInput.trim() && activeView === 'departments' ? (
          <div className="max-w-3xl space-y-6">
            <button
              type="button"
              onClick={() => updateDemoParams({ view: 'departments', dept: null, record: null })}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--municipal-accent)] underline cursor-pointer"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>All departments</span>
            </button>
            <div className="space-y-2 border-b border-[var(--hairline)] pb-5">
              <p className="figure-label text-[var(--municipal-accent)]">Sample department</p>
              <h1 className="text-3xl font-bold text-[var(--ink)]">{activeDepartment.name}</h1>
              <p className="text-[var(--secondary)]">{activeDepartment.summary}</p>
              <p className="text-sm text-[#2E5443]">
                {activeDepartment.sampleHours} · {activeDepartment.sampleDesk}
              </p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--ink)] mb-2">Responsibilities</h2>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--text)]">
                {activeDepartment.responsibilities.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--ink)] mb-3">Related sample records</h2>
              <ul className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
                {activeDepartment.relatedRecordIds.map((id) => {
                  const rec = getMunicipalRecordById(id);
                  if (!rec) return null;
                  return (
                    <li key={rec.id} className="py-3">
                      <button
                        type="button"
                        onClick={() => updateDemoParams({ record: rec.id, dept: activeDepartment.slug })}
                        className="text-left w-full cursor-pointer group"
                      >
                        <span className="font-semibold text-[var(--ink)] group-hover:text-[var(--municipal-accent)] underline-offset-2 group-hover:underline">
                          {rec.title}
                        </span>
                        <span className="block text-xs text-[var(--secondary)]">{rec.summary}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ) : (
          /* Primary searchable directory view */
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Search & results column (appears above directory on mobile) */}
            <div className="lg:col-span-8 space-y-6 order-1 lg:order-2">
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                  {activeView==='calendar'?'Community calendar':activeView==='news'?'Town news':activeView==='meetings'?'Agendas and minutes':activeView==='notices'?'Events and notices':activeView==='services'?'Resident services':'Find a service or public record'}
                </h1>
                <p className="text-sm text-[var(--secondary)]">
                  Search all records with a sample term like ‘sidewalk’, ‘permit’ or ‘water’. Use fictional details only.
                </p>
              </div>

              <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <label htmlFor={searchInputId} className="sr-only">
                    Search sample municipal records
                  </label>
                  <Search
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--secondary)]"
                  />
                  <input
                    id={searchInputId}
                    type="search"
                    value={queryInput}
                    onChange={(e) => {
                      playKeyTick(0.25);
                      setQueryInput(e.target.value);
                      setMunicipalSearchDraft(e.target.value);
                    }}
                    placeholder="Try 'sidewalk', 'permit' or 'water'"
                    className="form-control pl-10 pr-10"
                  />
                  {queryInput && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={handleClearSearch}
                      className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded hover:bg-[var(--wash)] cursor-pointer"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center rounded-md bg-[var(--municipal-accent)] px-5 text-sm font-semibold text-white hover:bg-[var(--municipal-accent-hover)] cursor-pointer"
                  >
                    Search
                  </button>
                  {queryInput && (
                    <button type="button" onClick={handleClearSearch} className="btn-secondary w-full sm:w-auto justify-center text-sm">
                      Clear
                    </button>
                  )}
                </div>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm border-b border-[var(--hairline)] pb-2">
                <span aria-live="polite" className="text-[var(--secondary)] tabular-nums">
                  {filteredRecords.length} {filteredRecords.length === 1 ? 'record' : 'records'}
                  {activeDeptSlug ? ` in ${activeDepartment?.name ?? activeDeptSlug}` : ''}
                </span>
                <div className="flex flex-wrap items-center gap-1 text-xs">
                  {(['sidewalk', 'permit', 'water'] as const).map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQueryInput(term);
                        setMunicipalSearchDraft(term);
                        updateDemoParams({ view: 'directory', q: term, dept: null, record: null });
                      }}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 font-semibold text-[var(--municipal-accent)] underline underline-offset-2 cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              {filteredRecords.length === 0 ? (
                <div className="rounded-lg border border-[var(--hairline)] bg-[var(--wash)] p-6 space-y-3">
                  <p className="font-semibold text-[var(--text)]">
                    No matching records. Try a shorter term or browse departments.
                  </p>
                  <button type="button" onClick={handleClearSearch} className="btn-secondary text-sm">
                    Browse all sample records
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
                  {filteredRecords.map((record) => (
                    <li key={record.id} className="py-4">
                      <button
                        type="button"
                        onClick={() => {
                          playClick(0.25);
                          triggerHaptic('select');
                          updateDemoParams({ view:activeView, record: record.id, q: queryInput, dept: activeDeptSlug });
                        }}
                        className="w-full text-left group cursor-pointer space-y-1"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-lg font-bold text-[var(--ink)] group-hover:text-[var(--municipal-accent)] underline-offset-2 group-hover:underline">
                            {record.title}
                          </span>
                          <span className="text-xs font-medium text-[var(--municipal-accent)]">
                            {record.typeLabel} · {record.departmentName}
                          </span>
                        </div>
                        <p className="text-sm text-[var(--secondary)]">{record.summary}</p>
                        {record.dateLabel && (
                          <p className="text-xs text-[var(--secondary)]">
                            {record.dateLabel}
                            {record.historicalNote ? ` · ${record.historicalNote}` : ''}
                          </p>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}


            {showCustodyGraph && renderCustodyGraph()}
            </div>

            {/* Desktop sidebar directory */}
            <aside className="lg:col-span-4 space-y-5 order-2 lg:order-1">
              <div className="rounded-lg border border-[var(--municipal-border)] bg-[var(--municipal-soft)] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[var(--ink)]">Browse by department</h2>
                  {activeDeptSlug && (
                    <button
                      type="button"
                      onClick={() => updateDemoParams({ view: 'directory', q: queryInput, dept: null, record: null })}
                      className="text-xs font-semibold text-[var(--municipal-accent)] underline cursor-pointer"
                    >
                      Show all
                    </button>
                  )}
                </div>
                <ul className="space-y-1.5">
                  {MUNICIPAL_DEPARTMENTS.map((dept) => {
                    const active = activeDeptSlug === dept.slug;
                    return (
                      <li key={dept.id}>
                        <button
                          type="button"
                          onClick={() =>
                            updateDemoParams({
                              view: 'directory',
                              q: queryInput,
                              dept: active ? null : dept.slug,
                              record: null,
                            })
                          }
                          className={`w-full rounded-md px-3 py-2 text-left text-sm cursor-pointer transition-colors ${
                            active
                              ? 'bg-[var(--municipal-accent)] text-white font-semibold'
                              : 'bg-white text-[var(--ink)] hover:bg-[#DFECE5]'
                          }`}
                        >
                          <span className="block font-semibold">{dept.name}</span>
                          <span className={`block text-xs mt-0.5 ${active ? 'text-[#DCECE4]' : 'text-[var(--secondary)]'}`}>
                            {dept.summary}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="rounded-lg border border-[var(--hairline)] bg-[var(--paper)] p-5 space-y-2 text-xs text-[var(--secondary)]">
                <p className="font-semibold text-[var(--ink)]">Online service guides</p>
                <ul className="space-y-1.5">
                  {MUNICIPAL_RECORDS.filter((r) => r.type === 'service').map((svc) => (
                    <li key={svc.id}>
                      <button
                        type="button"
                        onClick={() => updateDemoParams({ record: svc.id, q: queryInput })}
                        className="text-[var(--municipal-accent)] underline underline-offset-2 cursor-pointer text-left min-h-11"
                      >
                        {svc.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-sm space-y-2">
                <h2 className="font-bold">External public services</h2>
                <p>These links leave the fictional town.</p>
                <div className="flex flex-col items-start gap-1">
                  <a href="https://www.weather.gov/" rel="noreferrer" className="inline-link py-1">National Weather Service</a>
                  <a href="https://www.usa.gov/benefits" rel="noreferrer" className="inline-link py-1">Federal benefits directory</a>
                </div>
              </div>
              <div className="text-xs text-[var(--secondary)] space-y-1 pt-2 border-t border-[var(--hairline)]">
                <p>Evaluating a municipal website redesign?</p>
                <Link to="/government/procurement" className="inline-link font-semibold">
                  Read FYTER Digital procurement overview
                </Link>
              </div>
            </aside>
          </div>
        )}
        </>}
      </main>
    </div>
  );
}
