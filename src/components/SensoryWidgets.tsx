import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Printer,
  Scan,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { useDialog } from '../lib/useDialog';
import { SITE_MEDIA } from '../config/media';
import { COMPANY } from '../config/company';
import { getApplianceLabel, getVisitWindowLabel } from '../content/serviceDemo';
import { Link, useRouter } from '../lib/router';
import { computeIllustrativeTeardown, type TeardownResult } from '../sensory/sensoryCore';
import { useSensory } from '../sensory/SensoryEngine';

/**
 * Draggable circular refractive glass inspection loupe with subtle chromatic aberration rim.
 * Falls back cleanly to a standard image frame in Civic Paper mode or reduced motion.
 */
export function GlassLoupeFrame({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  children,
}: {
  src: string;
  alt: string;
  aspectClass?: string;
  children?: React.ReactNode;
}) {
  const { reducedMotion, themeMode, playMicroTick } = useSensory();
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 }); // percentage
  const lastTickRef = useRef(0);

  const loupeEnabled = !reducedMotion && themeMode !== 'civic-paper';

  const updatePos = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setPos({ x, y });
    const now = Date.now();
    if (now - lastTickRef.current > 180) {
      lastTickRef.current = now;
      playMicroTick(0);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`media-frame ${aspectClass} rounded-xl select-none ${loupeEnabled ? 'cursor-crosshair' : ''}`}
      onPointerEnter={(e) => {
        if (loupeEnabled && e.pointerType === 'mouse') setActive(true);
      }}
      onPointerLeave={() => setActive(false)}
      onPointerMove={(e) => {
        if (loupeEnabled && (active || e.buttons === 1)) {
          updatePos(e.clientX, e.clientY);
        }
      }}
      onPointerDown={(e) => {
        if (!loupeEnabled) return;
        try {
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        } catch {
          // Ignore if unsupported
        }
        setActive(true);
        updatePos(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        try {
          (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
        } catch {
          // Ignore
        }
        if (e.pointerType !== 'mouse') setActive(false);
      }}
    >
      <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030a14]/55 via-transparent to-transparent"
      />
      {children}

      {loupeEnabled && !active && (
        <span
          aria-hidden="true"
          className="no-print pointer-events-none absolute bottom-3 right-3 rounded-full border border-[#60a5fa]/40 bg-[#030a14]/82 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#bae6fd] backdrop-blur-sm"
        >
          Drag Loupe
        </span>
      )}

      {loupeEnabled && active && (
        <div
          aria-hidden="true"
          className="loupe-lens pointer-events-none absolute h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: `${pos.x}%`,
            top: `${pos.y}%`,
            backgroundImage: `url(${src})`,
            backgroundSize: '215% auto',
            backgroundPosition: `${pos.x}% ${pos.y}%`,
          }}
        />
      )}
    </div>
  );
}

/**
 * Living "Blue Hour & Espresso" micro-scene ambient layers for workspace & municipal frames.
 */
export function LivingAtmosphereOverlay({ scene }: { scene: 'espresso' | 'twilight-water' }) {
  const { reducedMotion, themeMode } = useSensory();
  if (reducedMotion || themeMode === 'civic-paper') return null;

  if (scene === 'espresso') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Faint rising steam curls */}
        <span className="steam-curl" style={{ left: '68%', bottom: '28%', animationDelay: '0s' }} />
        <span className="steam-curl" style={{ left: '70.5%', bottom: '26%', animationDelay: '1.2s' }} />
        {/* Soft dust motes drifting through warm desk lamp beam */}
        <span className="dust-mote" style={{ left: '42%', top: '34%', animationDelay: '0.2s' }} />
        <span className="dust-mote" style={{ left: '54%', top: '48%', animationDelay: '1.8s' }} />
        <span className="dust-mote" style={{ left: '36%', top: '58%', animationDelay: '2.9s' }} />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="water-ripple absolute inset-x-0 bottom-0 h-[34%]" />
    </div>
  );
}

/**
 * Weighted press-and-hold sapphire confirmation button (also activates cleanly on normal click).
 */
export function HoldToCommitButton({
  children,
  onCommit,
  className = 'btn-on-dark',
}: {
  children: React.ReactNode;
  onCommit: () => void;
  className?: string;
}) {
  const { playHoldPulse, triggerHaptic, playClick } = useSensory();
  const [holding, setHolding] = useState(false);
  const timerRef = useRef<number | null>(null);
  const pulseIntervalRef = useRef<number | null>(null);
  const committedByHoldRef = useRef(false);

  const cancel = () => {
    setHolding(false);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (pulseIntervalRef.current) {
      window.clearInterval(pulseIntervalRef.current);
      pulseIntervalRef.current = null;
    }
  };

  useEffect(() => cancel, []);

  return (
    <button
      type="button"
      onPointerDown={() => {
        committedByHoldRef.current = false;
        setHolding(true);
        let step = 0;
        playHoldPulse(0.15);
        pulseIntervalRef.current = window.setInterval(() => {
          step += 1;
          playHoldPulse(Math.min(1, 0.2 + step * 0.18));
        }, 110);
        timerRef.current = window.setTimeout(() => {
          committedByHoldRef.current = true;
          cancel();
          playClick(0);
          triggerHaptic('stepComplete');
          onCommit();
        }, 560);
      }}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onClick={() => {
        if (committedByHoldRef.current) {
          committedByHoldRef.current = false;
          return;
        }
        cancel();
        onCommit();
      }}
      className={`relative overflow-hidden ${holding ? 'ring-2 ring-[#38bdf8] ring-offset-2 ring-offset-[#030a14]' : ''} ${className}`}
    >
      {holding && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#60a5fa]/40 origin-left animate-[holdFill_560ms_linear_forwards]"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

/**
 * Subtle organic optical node pulse indicator with simulated latency readout.
 */
export function LiveNodePulse() {
  const { reducedMotion, themeMode } = useSensory();
  const [latencyMs, setLatencyMs] = useState(16);

  useEffect(() => {
    if (reducedMotion || themeMode === 'civic-paper') return;
    const id = window.setInterval(() => {
      setLatencyMs(14 + Math.floor(Math.random() * 8));
    }, 3400);
    return () => window.clearInterval(id);
  }, [reducedMotion, themeMode]);

  return (
    <div
      className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-[#1e3556] bg-[#061224]/90 px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.06em] text-[#b9d4f7]"
      aria-label="Simulated infrastructure node status"
    >
      <span className="inline-block h-2 w-2 rounded-full bg-[#38bdf8] optical-pulse" aria-hidden="true" />
      <span>Greenville node</span>
      <span className="text-[#60a5fa] tabular-nums">{latencyMs}ms</span>
      <span className="text-[#7fa0c8] normal-case tracking-normal">(simulated)</span>
    </div>
  );
}

/**
 * Section 08: Interactive "Chaos & Resilience" Failover Stress-Test (clearly labeled illustrative simulation).
 */
export function FailoverStressTest() {
  const { playFailoverHum, triggerHaptic } = useSensory();
  const [phase, setPhase] = useState<'idle' | 'spike' | 'recovered'>('idle');
  const [recoveryMs, setRecoveryMs] = useState<number | null>(null);

  const runSimulation = () => {
    if (phase === 'spike') return;
    setPhase('spike');
    setRecoveryMs(null);
    playFailoverHum();
    triggerHaptic('failover');
    window.setTimeout(() => {
      setRecoveryMs(342);
      setPhase('recovered');
      triggerHaptic('stepComplete');
    }, 340);
  };

  const borderClass =
    phase === 'spike'
      ? 'border-amber-400/90 shadow-[0_0_28px_-6px_rgba(251,191,36,0.45)]'
      : phase === 'recovered'
        ? 'border-emerald-400/75 shadow-[0_0_28px_-8px_rgba(52,211,153,0.35)]'
        : 'border-[var(--ink-border)]';

  return (
    <div
      id="failover-stress-test"
      className={`surface-dark rounded-xl p-5 sm:p-6 transition-all duration-200 border ${borderClass}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                phase === 'spike'
                  ? 'bg-amber-400 animate-ping'
                  : phase === 'recovered'
                    ? 'bg-emerald-400'
                    : 'bg-[#60a5fa] optical-pulse'
              }`}
              aria-hidden="true"
            />
            <span className="figure-label-dark">
              {phase === 'spike'
                ? 'Traffic spike detected · Rerouting…'
                : phase === 'recovered'
                  ? `Edge recovered · ${recoveryMs}ms · Zero loss (simulated)`
                  : 'Greenville Node · Illustrative simulation'}
            </span>
          </div>
          <p className="text-sm text-[#cad9ec] max-w-xl">
            Trigger a simulated server spike to preview automatic fallback queuing and recovery behavior.
          </p>
        </div>

        <HoldToCommitButton onCommit={runSimulation} className="btn-ghost-dark shrink-0 text-sm">
          {phase === 'spike' ? <Activity size={16} aria-hidden="true" /> : <Zap size={16} aria-hidden="true" />}
          <span>{phase === 'spike' ? 'Rerouting…' : 'Simulate Failover'}</span>
        </HoldToCommitButton>
      </div>

      {phase !== 'idle' && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 pt-3 border-t border-[var(--ink-border)] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono"
        >
          <div className="flex items-center justify-between sm:block">
            <span className="text-[#9eb6d4] block">Primary route</span>
            <span className={phase === 'spike' ? 'text-amber-300' : 'text-emerald-300'}>
              {phase === 'spike' ? 'Degraded' : 'Healthy'}
            </span>
          </div>
          <div className="flex items-center justify-between sm:block">
            <span className="text-[#9eb6d4] block">Inquiry queue</span>
            <span className="text-white">Buffered locally (0 dropped)</span>
          </div>
          <div className="flex items-center justify-between sm:block">
            <span className="text-[#9eb6d4] block">Recovery</span>
            <span className="text-[#82b5ff]">{recoveryMs ? `${recoveryMs}ms (simulated)` : 'In progress…'}</span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Section 12: Interactive "First-Impression Site Teardown" simulator
 * (honestly labeled as illustrative pattern checklist — performs zero live crawling).
 */
export function SiteTeardownSimulator() {
  const { playSonarPing, playClick, triggerHaptic } = useSensory();
  const [urlInput, setUrlInput] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<TeardownResult | null>(null);
  const [error, setError] = useState('');
  const inputId = useId();

  const samples = [
    { label: 'HVAC / Trade', value: 'greenvillehvac.example' },
    { label: 'Municipality', value: 'aldercrossing.gov.example' },
    { label: 'Appliance Repair', value: 'upstaterepair.example' },
  ];

  const runScan = (candidate: string) => {
    const parsed = computeIllustrativeTeardown(candidate);
    if (!parsed) {
      setError('Enter a valid domain such as example.com or townname.gov.');
      setResult(null);
      return;
    }
    setError('');
    setScanning(true);
    setResult(null);
    playSonarPing();
    triggerHaptic('select');
    window.setTimeout(() => {
      setScanning(false);
      setResult(parsed);
      triggerHaptic('stepComplete');
    }, 680);
  };

  return (
    <div id="site-teardown-tool" className="surface-dark rounded-2xl p-6 md:p-8 border-[#2b4d7c] space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="figure-label-dark mb-1">Interactive preview · No live crawl</p>
          <h3 className="text-xl font-bold text-white">First-Impression Site Teardown</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {samples.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => {
                setUrlInput(s.value);
                playClick(0);
                runScan(s.value);
              }}
              className="rounded border border-[#2c5286] bg-[#091b34] px-2.5 py-1 text-xs font-medium text-[#b9d4f7] hover:border-[#60a5fa] hover:text-white cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runScan(urlInput);
        }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <label htmlFor={inputId} className="sr-only">
          Website domain for illustrative teardown
        </label>
        <input
          id={inputId}
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Enter a business or municipal domain (e.g. yoursite.com)"
          className="flex-1 min-h-[44px] rounded-md border border-[#335c91] bg-[#040e1c] px-3.5 text-sm text-white placeholder-[#7fa0c8] focus:border-[#60a5fa]"
        />
        <button type="submit" disabled={scanning} className="btn-on-dark shrink-0 gap-2">
          <Scan size={16} aria-hidden="true" />
          <span>{scanning ? 'Scanning…' : 'Run Diagnostic'}</span>
        </button>
      </form>

      {error && (
        <p role="alert" className="text-xs font-semibold text-amber-300">
          {error}
        </p>
      )}

      {scanning && (
        <div
          role="status"
          aria-live="polite"
          className="relative overflow-hidden rounded-lg border border-[#38bdf8]/50 bg-[#040d1a] h-28 flex items-center justify-center"
        >
          <span aria-hidden="true" className="teardown-scanline" />
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#bae6fd]">
            Generating illustrative checklist…
          </p>
        </div>
      )}

      {result && !scanning && (
        <div className="space-y-4 pt-2 border-t border-[var(--ink-border)]" role="status" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-white">
              {result.domain}{' '}
              <span className="ml-2 font-mono text-[11px] uppercase text-[#60a5fa]">{result.profileType} pattern</span>
            </p>
            <p className="text-[11px] text-[#9eb6d4]">{result.disclaimer}</p>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {result.checks.map((item) => (
              <li
                key={item.category}
                className="rounded-lg border border-[#1e3556] bg-[#061224] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{item.category}</span>
                  <span
                    className={`font-mono text-[10px] uppercase ${
                      item.priority === 'High' ? 'text-amber-300' : 'text-[#82b5ff]'
                    }`}
                  >
                    {item.priority}
                  </span>
                </div>
                <p className="text-xs text-[#cad9ec] leading-relaxed">{item.finding}</p>
                <p className="text-xs text-[#82b5ff] leading-relaxed">→ {item.recommendation}</p>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Link to="/audit" className="btn-on-dark text-sm">
              Request Real Human Audit
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Heavyweight vellum-styled "Architectural Scope & Handoff Dossier" modal
 * with receipt slide-in and acoustic paper-feed sound.
 */
export function ArchitecturalDossierModal() {
  const { dossierOpen, setDossierOpen, playPaperFeed, triggerHaptic } = useSensory();
  const { serviceDraft, municipalSearchDraft } = useRouter();
  const dialogRef = useDialog(dossierOpen);

  useEffect(() => {
    if (dossierOpen) {
      playPaperFeed();
      triggerHaptic('stepComplete');
    }
  }, [dossierOpen, playPaperFeed, triggerHaptic]);

  useEffect(() => {
    if (!dossierOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDossierOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dossierOpen, setDossierOpen]);

  if (!dossierOpen) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="FYTER Architectural Spec Sheet"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#030a14]/78 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setDossierOpen(false);
      }}
    >
      <div className="client-preview-surface vellum-paper dossier-receipt relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-sm border-2 border-[#c8c0b0] bg-[#faf8f4] text-[#101b2b] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.85)] p-6 sm:p-10 space-y-6">
        <div
          aria-hidden="true"
          className="embossed-stamp pointer-events-none hidden sm:flex absolute right-24 top-6 h-[76px] w-[76px] rotate-[-10deg] flex-col items-center justify-center rounded-full border-2 border-[#1648b8]/35 text-[#1648b8]/60 font-mono uppercase tracking-[0.06em]"
        >
          <span className="text-[7px] leading-tight">FYTER Digital</span>
          <span className="text-[9px] font-bold leading-tight">Spec Sheet</span>
          <span className="text-[6.5px] leading-tight">Sample Draft</span>
        </div>

        <div className="relative z-10 flex items-start justify-between gap-4 border-b-2 border-[#101b2b] pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#485b74]">
              FYTER Digital LLC · Drafting Sheet (Sample)
            </p>
            <h2 className="text-2xl font-bold tracking-tight mt-1">Architectural Scope &amp; Handoff Dossier</h2>
          </div>
          <button
            type="button"
            onClick={() => setDossierOpen(false)}
            aria-label="Close spec sheet"
            className="no-print relative z-20 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#687b94] bg-[#faf8f4] text-[#101b2b] hover:bg-[#eae5da] cursor-pointer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-b border-[#d6cfc0] pb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#59544B]">Origin</p>
            <p className="font-semibold">{COMPANY.locationFull}</p>
            <p className="text-xs text-[#485b74]">Nationwide availability by scope</p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#59544B]">Direct phone</p>
            <p className="font-semibold">{COMPANY.phone}</p>
            <p className="text-xs text-[#485b74]">Sample dossier — no pricing committed</p>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#155eef] font-semibold">
            Active Demonstration Snapshot
          </p>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded border border-[#d6cfc0] bg-white p-4">
            <div>
              <dt className="text-xs text-[#59544B]">Commercial Demo Appliance</dt>
              <dd className="font-semibold">{getApplianceLabel(serviceDraft.appliance)}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#59544B]">Selected Issue</dt>
              <dd className="font-semibold">{serviceDraft.problem ?? 'None selected'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#59544B]">Visit Window Preference</dt>
              <dd className="font-semibold">{getVisitWindowLabel(serviceDraft.visitWindow)}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#59544B]">Municipal Search Query</dt>
              <dd className="font-semibold">{municipalSearchDraft || 'None entered'}</dd>
            </div>
          </dl>
        </div>

        <ul className="space-y-2 text-sm text-[#334155]">
          {[
            'Written scope separating initial build, optional recurring services and third-party fees.',
            'Account ownership ledger distinguishing invited access from accepted ownership.',
            'Keyboard, mobile viewport and end-to-end form receipt verification before launch.',
            'Documented rollback notes and plain-language editor handoff guides.',
          ].map((line) => (
            <li key={line} className="flex items-start gap-2.5">
              <CheckCircle2 size={16} aria-hidden="true" className="mt-0.5 text-[#1b5e43] shrink-0" />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#d6cfc0]">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#59544B]">
            <ShieldCheck size={14} aria-hidden="true" className="text-[#1b5e43]" />
            Print-ready vellum template
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => typeof window !== 'undefined' && window.print()}
              className="btn-secondary gap-1.5 text-sm"
            >
              <Printer size={15} aria-hidden="true" />
              <span>Print Sheet</span>
            </button>
            <Link
              to="/proposal"
              onClick={() => setDossierOpen(false)}
              className="btn-primary text-sm"
            >
              Request Real Proposal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StudioExamples(){
  return (
            <div className="space-y-7 pb-10">
              <LiveNodePulse />
              <FailoverStressTest />
              <SiteTeardownSimulator />
              <GlassLoupeFrame
                src={SITE_MEDIA.enterpriseNetwork.src}
                alt={SITE_MEDIA.enterpriseNetwork.alt}
                aspectClass="aspect-[16/5]"
              />
            </div>
  );
}
