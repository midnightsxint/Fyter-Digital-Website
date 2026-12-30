import React, { useId, useState } from 'react';
import { ArrowLeft, FileText, RotateCcw, Terminal } from 'lucide-react';
import {
  APPLIANCE_OPTIONS,
  PROBLEMS_BY_APPLIANCE,
  VISIT_WINDOWS,
  getApplianceLabel,
  getVisitWindowLabel,
  selectAppliance,
  type ApplianceType,
  type VisitWindow,
} from '../content/serviceDemo';
import { buildProposalHref } from '../lib/proposalPreset';
import { Link, useRouter } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';

type Step = 1 | 2 | 3 | 4 | 5;

interface MutationEntry {
  id: number;
  time: string;
  event: string;
  detail: string;
  pruned?: boolean;
}

export default function ServiceDemoPage() {
  const { serviceDraft, setServiceDraft } = useRouter();
  const {
    playClick,
    playToggle,
    playStepChime,
    playResetSweep,
    triggerHaptic,
    setDossierOpen,
  } = useSensory();
  const [step, setStep] = useState<Step>(() => {
    if (serviceDraft.appliance && serviceDraft.problem && serviceDraft.visitWindow) return 4;
    if (serviceDraft.appliance && serviceDraft.problem) return 3;
    if (serviceDraft.appliance) return 2;
    return 1;
  });
  const [stepError, setStepError] = useState<string>('');
  const [announcement, setAnnouncement] = useState<string>('Step 1 of 4: Choose an appliance.');
  const [showTelemetry, setShowTelemetry] = useState(false);
  const [mutationLog, setMutationLog] = useState<MutationEntry[]>([
    {
      id: 1,
      time: 'init',
      event: 'STATE_READY',
      detail: 'Local draft initialized — zero data transmitted.',
    },
  ]);

  const recordMutation = (event: string, detail: string, pruned = false) => {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    setMutationLog((prev) => [{ id: Date.now() + prev.length, time, event, detail, pruned }, ...prev].slice(0, 7));
  };

  const applianceGroupId = useId();
  const problemGroupId = useId();
  const visitGroupId = useId();

  const goToStep = (next: Step, message: string) => {
    setStepError('');
    setStep(next);
    setAnnouncement(message);
  };

  const handleAppliancePick = (appliance: ApplianceType) => {
    const updated = selectAppliance(serviceDraft, appliance);
    const clearedOldProblem = Boolean(serviceDraft.problem && !updated.problem);
    setServiceDraft(updated);
    setStepError('');
    if (clearedOldProblem) {
      playResetSweep();
      triggerHaptic('resetClear');
      recordMutation(
        'PRUNE_OBSOLETE',
        `Switched to ${getApplianceLabel(appliance)}; cleared stale symptom "${serviceDraft.problem}".`,
        true,
      );
      setAnnouncement(`Changed appliance to ${getApplianceLabel(appliance)}. Previous problem selection was cleared.`);
    } else {
      playClick(-0.25);
      triggerHaptic('select');
      recordMutation('SET_APPLIANCE', `appliance = "${appliance}"`);
    }
  };

  const handleNext = () => {
    if (step === 1) {
      if (!serviceDraft.appliance) {
        setStepError('Select an appliance before continuing.');
        return;
      }
      playStepChime(2, -0.25);
      triggerHaptic('stepComplete');
      recordMutation('STEP_ADVANCE', 'Transitioned 1 → 2 (Symptom filter loaded)');
      goToStep(2, `Step 2 of 4: Choose what is happening with your ${getApplianceLabel(serviceDraft.appliance).toLowerCase()}.`);
      return;
    }
    if (step === 2) {
      if (!serviceDraft.problem) {
        setStepError('Select a problem description before continuing.');
        return;
      }
      playStepChime(3, -0.25);
      triggerHaptic('stepComplete');
      recordMutation('STEP_ADVANCE', 'Transitioned 2 → 3 (Visit preference)');
      goToStep(3, 'Step 3 of 4: Choose a preferred visit window.');
      return;
    }
    if (step === 3) {
      if (!serviceDraft.visitWindow) {
        setStepError('Select a preferred visit window before continuing.');
        return;
      }
      playStepChime(4, -0.25);
      triggerHaptic('stepComplete');
      recordMutation('STEP_ADVANCE', 'Transitioned 3 → 4 (Pre-flight review)');
      goToStep(4, 'Step 4 of 4: Review your sample request.');
      return;
    }
    if (step === 4) {
      playStepChime(5, -0.25);
      triggerHaptic('stepComplete');
      recordMutation('DEMO_COMPLETE', 'Dry-run complete — no CRM webhook fired.');
      goToStep(5, 'Example complete. Nothing was booked or sent.');
    }
  };

  const handleStartOver = () => {
    playResetSweep();
    triggerHaptic('resetClear');
    setServiceDraft({ appliance: null, problem: null, visitWindow: null });
    recordMutation('RESET_DRAFT', 'Cleared appliance, problem, and visitWindow locally.', true);
    goToStep(1, 'Started over. Step 1 of 4: Choose an appliance.');
  };

  const problems = serviceDraft.appliance ? PROBLEMS_BY_APPLIANCE[serviceDraft.appliance] : [];

  return (
    <div className="client-preview-surface min-h-screen bg-[var(--service-canvas)] text-[var(--text)]">
      {/* Persistent fictional disclosure strip */}
      <div className="bg-[var(--ink)] text-white border-b border-[var(--ink-border)]">
        <div className="container-fyter py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold">FYTER Digital — Service Website Demonstration</span>
            <span className="text-[#CBD7E6]">Fictional repair service. No request will be sent.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/" className="text-[#D6E1F0] hover:text-white underline underline-offset-2">
              Home
            </Link>
            <Link to="/work/service-estimate" className="text-[#D6E1F0] hover:text-white underline underline-offset-2">
              Exit to FYTER
            </Link>
            <Link to={buildProposalHref({ division: 'commercial', service: 'website-design' })} className="font-semibold text-[var(--ink-blue)] hover:text-white underline underline-offset-2">
              Request a Website Proposal
            </Link>
          </div>
        </div>
      </div>

      <main id="main-content" tabIndex={-1} className="container-fyter pt-8 pb-24 md:pt-12 md:pb-28">
        <div className="max-w-5xl mx-auto">
          {/* Header with original decorative cobalt appliance line SVG */}
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 border-b border-[var(--service-border)] pb-6">
            <div className="space-y-2">
              <p className="figure-label text-[var(--service-cobalt)]">
                Sample repair desk · {step <= 4 ? `Step ${step} of 4` : 'Complete'}
              </p>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--ink)]">
                Request a repair estimate
              </h1>
              <p className="text-sm text-[#4A463E]">
                No personal details, payment info or phone numbers are requested in this example.
              </p>
            </div>

            {/* Decorative cobalt appliance line illustration */}
            <svg
              aria-hidden="true"
              width="124"
              height="84"
              viewBox="0 0 124 84"
              fill="none"
              className="shrink-0 hidden sm:block"
            >
              <rect x="4" y="10" width="52" height="68" rx="5" stroke="#1648B8" strokeWidth="2" />
              <line x1="4" y1="24" x2="56" y2="24" stroke="#1648B8" strokeWidth="1.5" />
              <circle cx="15" cy="17" r="2.2" fill="#1648B8" />
              <circle cx="24" cy="17" r="2.2" fill="#1648B8" />
              <rect x="38" y="15" width="11" height="4" rx="1" stroke="#1648B8" strokeWidth="1.2" />
              <circle cx="30" cy="49" r="15" stroke="#1648B8" strokeWidth="2" />
              <circle cx="30" cy="49" r="10" stroke="#1648B8" strokeWidth="1.2" strokeDasharray="3 3" />
              <rect x="68" y="4" width="48" height="74" rx="5" stroke="#071426" strokeWidth="2" />
              <line x1="68" y1="32" x2="116" y2="32" stroke="#071426" strokeWidth="1.5" />
              <line x1="76" y1="14" x2="76" y2="24" stroke="#1648B8" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="76" y1="40" x2="76" y2="56" stroke="#1648B8" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M90 15h14M90 21h9" stroke="#1648B8" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>

          <div className="sr-only" aria-live="polite">
            {announcement}
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Interactive step panel */}
            <div className="lg:col-span-8 rounded-lg border border-[var(--service-border)] bg-white p-5 sm:p-8 space-y-6">
              {step === 1 && (
                <fieldset className="space-y-4">
                  <legend className="text-xl font-bold text-[var(--ink)]">What needs attention?</legend>
                  <div className="space-y-3">
                    {APPLIANCE_OPTIONS.map((option) => {
                      const checked = serviceDraft.appliance === option.value;
                      return (
                        <label
                          key={option.value}
                          className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-md border px-4 py-3 transition-colors ${
                            checked
                              ? 'border-2 border-[var(--service-cobalt)] bg-[#EEF3FC]'
                              : 'border-[var(--control-border)] bg-white hover:bg-[var(--service-canvas)]'
                          }`}
                        >
                          <input
                            type="radio"
                            name={applianceGroupId}
                            value={option.value}
                            checked={checked}
                            onChange={() => handleAppliancePick(option.value)}
                            className="h-4 w-4 accent-[var(--service-cobalt)] shrink-0"
                          />
                          <span>
                            <span className="block font-semibold text-[var(--ink)]">{option.label}</span>
                            <span className="block text-xs text-[var(--secondary)]">{option.detail}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {step === 2 && serviceDraft.appliance && (
                <fieldset className="space-y-4">
                  <legend className="text-xl font-bold text-[var(--ink)]">What’s happening?</legend>
                  <p className="text-sm text-[var(--secondary)]">
                    Showing symptom choices for: <strong className="text-[var(--ink)]">{getApplianceLabel(serviceDraft.appliance)}</strong>
                  </p>
                  <div className="space-y-3">
                    {problems.map((issue) => {
                      const checked = serviceDraft.problem === issue;
                      return (
                        <label
                          key={issue}
                          className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-md border px-4 py-3 transition-colors ${
                            checked
                              ? 'border-2 border-[var(--service-cobalt)] bg-[#EEF3FC]'
                              : 'border-[var(--control-border)] bg-white hover:bg-[var(--service-canvas)]'
                          }`}
                        >
                          <input
                            type="radio"
                            name={problemGroupId}
                            value={issue}
                            checked={checked}
                            onChange={() => {
                              playClick(-0.25);
                              triggerHaptic('select');
                              setServiceDraft((prev) => ({ ...prev, problem: issue }));
                              recordMutation('SET_PROBLEM', `problem = "${issue}"`);
                              setStepError('');
                            }}
                            className="h-4 w-4 accent-[var(--service-cobalt)] shrink-0"
                          />
                          <span className="font-semibold text-[var(--ink)]">{issue}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {step === 3 && (
                <fieldset className="space-y-4">
                  <legend className="text-xl font-bold text-[var(--ink)]">When would you prefer a visit?</legend>
                  <p className="text-sm text-[var(--secondary)]">
                    Preference only — this example does not check live schedules or confirm an appointment.
                  </p>
                  <div className="space-y-3">
                    {VISIT_WINDOWS.map((win) => {
                      const checked = serviceDraft.visitWindow === win.value;
                      return (
                        <label
                          key={win.value}
                          className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-md border px-4 py-3 transition-colors ${
                            checked
                              ? 'border-2 border-[var(--service-cobalt)] bg-[#EEF3FC]'
                              : 'border-[var(--control-border)] bg-white hover:bg-[var(--service-canvas)]'
                          }`}
                        >
                          <input
                            type="radio"
                            name={visitGroupId}
                            value={win.value}
                            checked={checked}
                            onChange={() => {
                              playClick(-0.25);
                              triggerHaptic('select');
                              setServiceDraft((prev) => ({ ...prev, visitWindow: win.value as VisitWindow }));
                              recordMutation('SET_VISIT', `visitWindow = "${win.value}"`);
                              setStepError('');
                            }}
                            className="h-4 w-4 accent-[var(--service-cobalt)] shrink-0"
                          />
                          <span>
                            <span className="block font-semibold text-[var(--ink)]">{win.label}</span>
                            <span className="block text-xs text-[var(--secondary)]">{win.detail}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <h2 className="text-xl font-bold text-[var(--ink)]">Review your sample request</h2>
                  <dl className="divide-y divide-[var(--service-border)] border-t border-b border-[var(--service-border)]">
                    <div className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <dt className="text-xs text-[var(--secondary)]">Appliance</dt>
                        <dd className="font-semibold text-[var(--ink)]">{getApplianceLabel(serviceDraft.appliance)}</dd>
                      </div>
                      <button
                        type="button"
                        onClick={() => goToStep(1, 'Editing appliance. Step 1 of 4.')}
                        className="text-sm font-semibold text-[var(--service-cobalt)] underline cursor-pointer min-h-[40px] px-2"
                      >
                        Edit appliance
                      </button>
                    </div>
                    <div className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <dt className="text-xs text-[var(--secondary)]">What’s happening</dt>
                        <dd className="font-semibold text-[var(--ink)]">{serviceDraft.problem ?? 'Not selected'}</dd>
                      </div>
                      <button
                        type="button"
                        onClick={() => goToStep(2, 'Editing problem. Step 2 of 4.')}
                        className="text-sm font-semibold text-[var(--service-cobalt)] underline cursor-pointer min-h-[40px] px-2"
                      >
                        Edit problem
                      </button>
                    </div>
                    <div className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <dt className="text-xs text-[var(--secondary)]">Preferred visit</dt>
                        <dd className="font-semibold text-[var(--ink)]">{getVisitWindowLabel(serviceDraft.visitWindow)}</dd>
                      </div>
                      <button
                        type="button"
                        onClick={() => goToStep(3, 'Editing visit window. Step 3 of 4.')}
                        className="text-sm font-semibold text-[var(--service-cobalt)] underline cursor-pointer min-h-[40px] px-2"
                      >
                        Edit visit
                      </button>
                    </div>
                  </dl>
                  <p className="text-sm text-[#4A463E]">
                    Completing this walkthrough demonstrates the confirmation state locally. Nothing is booked or
                    transmitted.
                  </p>
                </div>
              )}

              {step === 5 && (
                <div role="status" className="space-y-4">
                  <h2 className="text-2xl font-bold text-[var(--ink)]">Example complete. Nothing was booked or sent.</h2>
                  <p className="text-[var(--secondary)]">
                    In a live business website, this step confirms receipt only after your intake system or CRM relay
                    returns a verified acceptance ID.
                  </p>
                  <dl className="rounded-md border border-[var(--service-border)] bg-[var(--service-canvas)] p-4 text-sm space-y-1.5">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#59544B]">Appliance</dt>
                      <dd className="font-semibold text-[var(--ink)]">{getApplianceLabel(serviceDraft.appliance)}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#59544B]">Problem</dt>
                      <dd className="font-semibold text-[var(--ink)]">{serviceDraft.problem}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#59544B]">Preferred visit</dt>
                      <dd className="font-semibold text-[var(--ink)]">{getVisitWindowLabel(serviceDraft.visitWindow)}</dd>
                    </div>
                  </dl>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button type="button" onClick={handleStartOver} className="btn-secondary gap-1.5">
                      <RotateCcw size={15} aria-hidden="true" />
                      <span>Start over</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playClick(0);
                        setDossierOpen(true);
                      }}
                      className="btn-secondary gap-1.5"
                    >
                      <FileText size={15} aria-hidden="true" />
                      <span>Preview Spec Sheet</span>
                    </button>
                    <Link to={buildProposalHref({ division: 'commercial', service: 'website-design' })} className="btn-primary">
                      Request a Website Proposal
                    </Link>
                  </div>
                </div>
              )}

              {stepError && (
                <p role="alert" className="text-sm font-semibold text-[#B42318]">
                  {stepError}
                </p>
              )}

              {step <= 4 && (
                <div className="pt-4 border-t border-[var(--service-border)] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={() => goToStep((step - 1) as Step, `Returned to step ${step - 1} of 4.`)}
                        className="btn-secondary gap-1.5"
                      >
                        <ArrowLeft size={15} aria-hidden="true" />
                        <span>Back</span>
                      </button>
                    )}
                    <button type="button" onClick={handleStartOver} className="btn-secondary gap-1.5">
                      <RotateCcw size={15} aria-hidden="true" />
                      <span>Start over</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[var(--service-cobalt)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#103893] transition-colors cursor-pointer"
                  >
                    {step === 4 ? 'Finish example' : 'Next step'}
                  </button>
                </div>
              )}
            </div>

            {/* Live summary column (stacks below choices on mobile) */}
            <aside className="lg:col-span-4 rounded-lg border border-[var(--service-border)] bg-white p-5 space-y-4">
              <p className="figure-label text-[var(--service-cobalt)]">Current selection</p>
              <dl className="space-y-3 text-sm divide-y divide-[#EAE4D9]">
                <div className="pt-1">
                  <dt className="text-[#59544B]">Appliance</dt>
                  <dd className="font-semibold text-[var(--ink)]">{getApplianceLabel(serviceDraft.appliance)}</dd>
                </div>
                <div className="pt-3">
                  <dt className="text-[#59544B]">Problem</dt>
                  <dd className="font-semibold text-[var(--ink)]">{serviceDraft.problem ?? 'Not selected'}</dd>
                </div>
                <div className="pt-3">
                  <dt className="text-[#59544B]">Visit preference</dt>
                  <dd className="font-semibold text-[var(--ink)]">{getVisitWindowLabel(serviceDraft.visitWindow)}</dd>
                </div>
              </dl>
              <p className="text-xs text-[#59544B] pt-2 border-t border-[#EAE4D9]">
                Try changing the appliance after choosing a problem. The obsolete answer clears automatically.
              </p>
              <div className="pt-3 border-t border-[#EAE4D9] flex flex-col gap-2">
                <button
                  type="button"
                  aria-expanded={showTelemetry}
                  onClick={() => {
                    playToggle(-0.25);
                    triggerHaptic('select');
                    setShowTelemetry((prev) => !prev);
                  }}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-md border border-[var(--service-cobalt)] bg-[#EEF3FC] px-3 text-xs font-mono font-semibold text-[var(--service-cobalt)] hover:bg-[#dfe9fa] cursor-pointer transition-colors"
                >
                  <Terminal size={14} aria-hidden="true" />
                  <span>{showTelemetry ? 'Hide Under the Hood' : 'Under the Hood (Telemetry)'}</span>
                </button>
                {step >= 4 && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick(0);
                      setDossierOpen(true);
                    }}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-md border border-[var(--service-border)] bg-[var(--service-canvas)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer transition-colors"
                  >
                    <FileText size={14} aria-hidden="true" />
                    <span>Preview Spec Sheet</span>
                  </button>
                )}
              </div>
            </aside>
          </div>

          {/* Toggleable split-screen Under the Hood telemetry drawer */}
          {showTelemetry && (
            <section
              aria-label="Under the Hood telemetry simulator"
              className="mt-8 rounded-lg border border-[#1e3556] bg-[#040d1a] p-5 sm:p-6 text-[#d6e4f7] shadow-2xl space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1e3556] pb-3">
                <div className="flex items-center gap-2">
                  <Terminal size={16} aria-hidden="true" className="text-[#60a5fa]" />
                  <h2 className="text-sm font-mono font-semibold uppercase tracking-[0.06em] text-white">
                    Under the Hood · Live Intake State
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-[#9ec5ff]">
                  Simulated locally — nothing transmitted
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                <div className="space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-[#9ec5ff]">
                    1. Live JSON Payload
                  </p>
                  <pre className="overflow-x-auto rounded-md border border-[#1e3556] bg-[#020711] p-3 text-xs font-mono leading-relaxed">
                    <span className="text-[#94a3b8]">{'{'}</span>{'\n'}
                    {'  '}<span className="text-[#7dd3fc]">&quot;step&quot;</span><span className="text-[#94a3b8]">: </span><span className="text-[#fbbf24]">{step}</span><span className="text-[#94a3b8]">,</span>{'\n'}
                    {'  '}<span className="text-[#7dd3fc]">&quot;appliance&quot;</span><span className="text-[#94a3b8]">: </span>{serviceDraft.appliance ? <span className="text-[#6ee7b7]">&quot;{serviceDraft.appliance}&quot;</span> : <span className="text-[#64748b]">null</span>}<span className="text-[#94a3b8]">,</span>{'\n'}
                    {'  '}<span className="text-[#7dd3fc]">&quot;problem&quot;</span><span className="text-[#94a3b8]">: </span>{serviceDraft.problem ? <span className="text-[#6ee7b7]">&quot;{serviceDraft.problem}&quot;</span> : <span className="text-[#64748b]">null</span>}<span className="text-[#94a3b8]">,</span>{'\n'}
                    {'  '}<span className="text-[#7dd3fc]">&quot;visitWindow&quot;</span><span className="text-[#94a3b8]">: </span>{serviceDraft.visitWindow ? <span className="text-[#6ee7b7]">&quot;{serviceDraft.visitWindow}&quot;</span> : <span className="text-[#64748b]">null</span>}<span className="text-[#94a3b8]">,</span>{'\n'}
                    {'  '}<span className="text-[#7dd3fc]">&quot;routeTarget&quot;</span><span className="text-[#94a3b8]">: </span><span className="text-[#6ee7b7]">&quot;{serviceDraft.appliance ? `dispatch.${serviceDraft.appliance}` : 'dispatch.unassigned'}&quot;</span>{'\n'}
                    <span className="text-[#94a3b8]">{'}'}</span>
                  </pre>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-[#9ec5ff]">
                    2. State Mutation &amp; Pruning Log
                  </p>
                  <ul className="space-y-1.5 rounded-md border border-[#1e3556] bg-[#020711] p-3 text-xs font-mono max-h-48 overflow-y-auto">
                    {mutationLog.map((entry) => (
                      <li key={entry.id} className="leading-snug">
                        <span className={entry.pruned ? 'text-[#fbbf24]' : 'text-[#60a5fa]'}>
                          [{entry.time}] {entry.event}:
                        </span>{' '}
                        <span className="text-[#d6e4f7]">{entry.detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-[#9ec5ff]">
                    3. Simulated CRM / SMS &amp; Email Preview
                  </p>
                  <div className="rounded-md border border-[#1e3556] bg-[#020711] p-3 text-xs space-y-2">
                    <p className="font-mono text-[#7dd3fc]">
                      POST /webhooks/crm-relay <span className="text-[#94a3b8]">(dry-run)</span>
                    </p>
                    <div className="rounded border border-[#1e3556] bg-[#071426] p-2.5 text-[#e2ecf8] space-y-1">
                      <p className="font-semibold text-white">Sample Confirmation SMS</p>
                      <p className="text-[#cbd7e8] leading-relaxed">
                        {serviceDraft.appliance
                          ? `Request logged (sample): ${getApplianceLabel(serviceDraft.appliance)}${
                              serviceDraft.problem ? ` — ${serviceDraft.problem}` : ''
                            }. Preferred window: ${getVisitWindowLabel(serviceDraft.visitWindow)}.`
                          : 'Pick an appliance to preview automated confirmation copy.'}
                      </p>
                    </div>
                    <div className="rounded border border-[#1e3556] bg-[#071426] p-2.5 text-[#e2ecf8] space-y-1">
                      <p className="font-semibold text-white">Sample Confirmation Email</p>
                      <p className="text-[11px] font-mono text-[#8fb4df]">
                        Subject: [Sample] Repair estimate draft — {getApplianceLabel(serviceDraft.appliance)}
                      </p>
                      <p className="text-[#cbd7e8] leading-relaxed">
                        {serviceDraft.appliance
                          ? `No appointment is booked. Dispatch queue: ${serviceDraft.appliance.toUpperCase()} desk (${getVisitWindowLabel(serviceDraft.visitWindow)}).`
                          : 'Complete selections to preview structured email receipt.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
