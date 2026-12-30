import React, { useCallback, useEffect, useRef, useState } from 'react';
import { COMPANY } from '../config/company';
import {
  UNVEIL_HARD_CAP_MS,
  UNVEIL_MIN_DURATION_MS,
  UNVEIL_READY_HOLD_MS,
  UNVEIL_SPLIT_DURATION_MS,
  computeReadinessTarget,
  getUnveilStageLabel,
  resolveUnveilMode,
  shouldShowFirstVisitUnveil,
  stepUnveilProgress,
  type UnveilMilestones,
  type UnveilMode,
} from '../lib/unveilProgress';
import { useSensory } from '../sensory/SensoryEngine';
import {
  armSoundtrackPrewarm,
  cancelSoundtrackPrewarm,
  triggerSoundtrackStart,
} from './SoundtrackPlayer';

export const UNVEIL_STORAGE_KEY = 'fyter_unveiled';
export const REPLAY_UNVEIL_EVENT = 'fyter:replay-intro';

export type UnveilPhase = 'idle' | 'loading' | 'ready' | 'armed' | 'split' | 'done';

interface FyterUnveilProps {
  onPhaseChange?: (phase: UnveilPhase) => void;
}

export function triggerFyterUnveilReplay() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(REPLAY_UNVEIL_EVENT));
}

function detectCurrentMode(isReplay: boolean): UnveilMode {
  if (typeof window === 'undefined') return 'desktop-auto';
  const isCoarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return resolveUnveilMode(isReplay, window.innerWidth, isCoarsePointer);
}

/**
 * Refined architectural split-panel entrance doors.
 * Runs once per session on `/` with brisk real-readiness pacing (~1.05s) and
 * smooth auto-open split (0.65s), always honoring Skip, Escape, and reduced motion.
 */
export function FyterUnveil({ onPhaseChange }: FyterUnveilProps) {
  const [phase, setPhase] = useState<UnveilPhase>('idle');
  const [mode, setMode] = useState<UnveilMode>('desktop-auto');
  const [percent, setPercent] = useState(0);
  const [runId, setRunId] = useState(0);
  const timersRef = useRef<number[]>([]);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<UnveilMode>('desktop-auto');
  const hasAutoEvaluatedRef = useRef(false);
  const { primeAudio, playGateUnlockSwoosh } = useSensory();
  const audioRef = useRef({ primeAudio, playGateUnlockSwoosh });
  audioRef.current = { primeAudio, playGateUnlockSwoosh };

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const updatePhase = useCallback(
    (next: UnveilPhase) => {
      setPhase(next);
      onPhaseChange?.(next);
    },
    [onPhaseChange],
  );

  const markSessionSeen = useCallback(() => {
    try {
      window.sessionStorage.setItem(UNVEIL_STORAGE_KEY, '1');
    } catch {
      // Ignore restricted storage contexts
    }
  }, []);

  const hasSeenSession = useCallback(() => {
    try {
      return window.sessionStorage.getItem(UNVEIL_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }, []);

  const unlockAndSplit = useCallback(
    (withSound: boolean) => {
      clearTimers();
      markSessionSeen();

      if (withSound) {
        audioRef.current.playGateUnlockSwoosh();
        triggerSoundtrackStart({ openPanel: false });
      } else {
        cancelSoundtrackPrewarm();
      }

      updatePhase('split');

      timersRef.current.push(
        window.setTimeout(() => {
          updatePhase('done');
        }, UNVEIL_SPLIT_DURATION_MS + 40),
      );
    },
    [clearTimers, markSessionSeen, updatePhase],
  );

  const startSequence = useCallback(
    (isReplay: boolean) => {
      clearTimers();
      if (typeof window === 'undefined') return;

      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        if (!isReplay) markSessionSeen();
        if (isReplay) {
          audioRef.current.playGateUnlockSwoosh();
          triggerSoundtrackStart({ openPanel: false });
        }
        updatePhase('done');
        return;
      }

      const lockedMode = detectCurrentMode(isReplay);
      modeRef.current = lockedMode;
      setMode(lockedMode);
      setPercent(0);
      if (barFillRef.current) {
        barFillRef.current.style.transform = 'scaleX(0)';
      }

      if (!isReplay) {
        markSessionSeen();
      }

      // Never autoplay media on cold page visits; only pre-warm on explicit Replay gesture
      if (lockedMode === 'replay-auto') {
        armSoundtrackPrewarm();
      } else {
        cancelSoundtrackPrewarm();
      }

      setRunId((n) => n + 1);
      updatePhase('loading');
    },
    [clearTimers, markSessionSeen, updatePhase],
  );

  // Real page-readiness progress loop (1.05s brisk architectural floor, 2.2s slow-network hard cap)
  useEffect(() => {
    if (phase !== 'loading' || typeof window === 'undefined') return;

    let cancelled = false;
    let rafId = 0;
    let currentProgress = 0;
    let lastShownPercent = 0;
    const startTime = performance.now();

    const milestones: UnveilMilestones = {
      domReady: document.readyState !== 'loading',
      fontsReady: false,
      heroImagesReady: false,
      windowLoaded: document.readyState === 'complete',
    };

    const onDomReady = () => {
      milestones.domReady = true;
    };
    const onWindowLoad = () => {
      milestones.domReady = true;
      milestones.windowLoaded = true;
    };

    if (!milestones.domReady) {
      document.addEventListener('DOMContentLoaded', onDomReady, { once: true });
    }
    if (!milestones.windowLoaded) {
      window.addEventListener('load', onWindowLoad, { once: true });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) milestones.fontsReady = true;
        })
        .catch(() => {
          if (!cancelled) milestones.fontsReady = true;
        });
    } else {
      milestones.fontsReady = true;
    }

    const checkHeroImages = () => {
      const candidates = Array.from(document.querySelectorAll<HTMLImageElement>('main img')).filter((img) => {
        const rect = img.getBoundingClientRect();
        const isAboveFold = rect.height > 0 && rect.top < window.innerHeight * 1.15;
        return img.loading !== 'lazy' || isAboveFold;
      });
      if (candidates.length === 0) {
        milestones.heroImagesReady = true;
        return;
      }
      Promise.all(
        candidates.map((img) => {
          if (img.complete) {
            return img.decode ? img.decode().catch(() => undefined) : Promise.resolve();
          }
          return new Promise<void>((resolve) => {
            const done = () => resolve();
            img.addEventListener('load', done, { once: true });
            img.addEventListener('error', done, { once: true });
          });
        }),
      ).then(() => {
        if (!cancelled) milestones.heroImagesReady = true;
      });
    };
    const heroCheckTimer = window.setTimeout(checkHeroImages, 60);

    const frame = (now: number) => {
      if (cancelled) return;
      const elapsedMs = now - startTime;
      const target = computeReadinessTarget(milestones, elapsedMs, UNVEIL_HARD_CAP_MS);
      currentProgress = stepUnveilProgress(currentProgress, target, elapsedMs, UNVEIL_MIN_DURATION_MS);

      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${(currentProgress / 100).toFixed(4)})`;
      }

      const rounded = Math.round(currentProgress);
      if (rounded !== lastShownPercent) {
        lastShownPercent = rounded;
        setPercent(rounded);
      }

      if (currentProgress >= 100) {
        setPercent(100);
        if (barFillRef.current) {
          barFillRef.current.style.transform = 'scaleX(1)';
        }
        updatePhase('ready');
        return;
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(heroCheckTimer);
      document.removeEventListener('DOMContentLoaded', onDomReady);
      window.removeEventListener('load', onWindowLoad);
    };
  }, [phase, runId, updatePhase]);

  // Brief center-seam lock beat at 100%, then smooth auto-open split (no forced audio click gate)
  useEffect(() => {
    if (phase !== 'ready' || typeof window === 'undefined') return;
    const id = window.setTimeout(() => {
      unlockAndSplit(modeRef.current === 'replay-auto');
    }, UNVEIL_READY_HOLD_MS);
    return () => window.clearTimeout(id);
  }, [phase, unlockAndSplit]);

  // Run once per session on `/` ONLY — skip automatically on return visits, deep links, or reduced motion
  useEffect(() => {
    if (typeof window === 'undefined' || hasAutoEvaluatedRef.current) return;
    hasAutoEvaluatedRef.current = true;
    if (shouldShowFirstVisitUnveil(window.location.pathname, hasSeenSession())) {
      startSequence(false);
    } else {
      updatePhase('done');
    }
    return clearTimers;
  }, [clearTimers, hasSeenSession, startSequence, updatePhase]);

  // Discreet "Replay Intro" trigger (user click gesture — safe to play optional audio cue)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onReplay = () => {
      audioRef.current.primeAudio();
      armSoundtrackPrewarm();
      startSequence(true);
    };
    window.addEventListener(REPLAY_UNVEIL_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_UNVEIL_EVENT, onReplay);
  }, [startSequence]);

  // Instant silent skip via Escape key so keyboard users are never delayed
  useEffect(() => {
    if (phase === 'idle' || phase === 'done' || phase === 'split') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        unlockAndSplit(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, unlockAndSplit]);

  if (phase === 'idle' || phase === 'done') return null;

  const isLoading = phase === 'loading';
  const isReady = phase === 'ready';
  const isSplitting = phase === 'split';
  const stageLabel = getUnveilStageLabel(percent, isReady);

  return (
    <div
      key={runId}
      data-unveil-phase={phase}
      data-unveil-mode={mode}
      role={isSplitting ? undefined : 'dialog'}
      aria-modal={isSplitting ? undefined : true}
      aria-label={isSplitting ? undefined : 'Opening FYTER Digital'}
      aria-hidden={isSplitting ? true : undefined}
      className={`no-print fixed inset-0 z-[120] overflow-hidden select-none ${
        isSplitting ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Left Architectural Matte Vault Panel */}
      <div
        className="fixed inset-y-0 left-0 w-[50vw] overflow-hidden"
        style={{
          background:
            'linear-gradient(105deg, #020b1c 0%, #04152e 78%, #071e42 100%)',
          borderRight: '1px solid rgba(158, 197, 255, 0.22)',
          transform: isSplitting ? 'translate3d(-100%, 0, 0)' : 'translate3d(0, 0, 0)',
          transition: `transform ${UNVEIL_SPLIT_DURATION_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`,
          willChange: 'transform',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(158,197,255,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(158,197,255,0.055) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
            maskImage: 'radial-gradient(ellipse 90% 85% at 100% 50%, #000 15%, rgba(0,0,0,0.35) 75%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 90% 85% at 100% 50%, #000 15%, rgba(0,0,0,0.35) 75%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-[#9ec5ff]/45 to-transparent"
        />
      </div>

      {/* Right Architectural Matte Vault Panel */}
      <div
        className="fixed inset-y-0 right-0 w-[50vw] overflow-hidden"
        style={{
          background:
            'linear-gradient(255deg, #020b1c 0%, #04152e 78%, #071e42 100%)',
          borderLeft: '1px solid rgba(158, 197, 255, 0.22)',
          transform: isSplitting ? 'translate3d(100%, 0, 0)' : 'translate3d(0, 0, 0)',
          transition: `transform ${UNVEIL_SPLIT_DURATION_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`,
          willChange: 'transform',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(158,197,255,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(158,197,255,0.055) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
            maskImage: 'radial-gradient(ellipse 90% 85% at 0% 50%, #000 15%, rgba(0,0,0,0.35) 75%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 90% 85% at 0% 50%, #000 15%, rgba(0,0,0,0.35) 75%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-[#9ec5ff]/45 to-transparent"
        />
      </div>

      {/* Precision Cobalt-to-White Vertical Center Seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-0 z-10 h-screen w-[2px]"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(20,100,245,0.5) 18%, #60a5fa 32%, transparent 40%, transparent 62%, #60a5fa 70%, rgba(20,100,245,0.5) 84%, transparent 100%)',
          boxShadow: '0 0 18px 1px rgba(20, 100, 245, 0.55)',
          transformOrigin: 'center center',
          transform: isReady || isSplitting ? 'translateX(-50%) scaleY(1)' : 'translateX(-50%) scaleY(0.2)',
          opacity: isSplitting ? 0 : isReady ? 1 : 0.45,
          transition: isSplitting
            ? 'opacity 260ms ease-out'
            : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
        }}
      />

      {/* Calm Radial Ambient Framing Behind Wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 h-[240px] w-[520px] max-w-[92vw] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse 60% 52% at 50% 50%, #020b1c 0%, rgba(20, 100, 245, 0.14) 55%, transparent 80%)',
          opacity: isSplitting ? 0 : 1,
          transition: 'opacity 260ms ease-out',
        }}
      />

      {/* Crisp Centered Brand Wordmark */}
      <div
        className={`pointer-events-none fixed left-1/2 top-1/2 z-30 w-[calc(100%-3rem)] max-w-[360px] sm:max-w-[430px] aspect-[3/1] ${
          isLoading ? 'unveil-logo-enter' : ''
        }`}
        style={{
          transform: isSplitting ? 'translate(-50%, -56%) scale(1.03)' : 'translate(-50%, -56%) scale(1)',
          opacity: isSplitting ? 0 : 1,
          transition: isSplitting
            ? 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease-out'
            : 'none',
        }}
      >
        <img
          src="/assets/aistudio/fyter-logo_0eddfecc.webp"
          alt={COMPANY.logo.alt}
          width={COMPANY.logo.width}
          height={COMPANY.logo.height}
          decoding="sync"
          className="block h-full w-full object-contain"
          style={{ mixBlendMode: 'lighten' }}
        />
      </div>

      {/* Brisk Architectural Readiness Rail & Tabular Counter */}
      <div
        className="pointer-events-none fixed left-1/2 top-1/2 z-30 mt-[88px] sm:mt-[100px] w-[min(300px,calc(100vw-3rem))] space-y-2"
        style={{
          transform: isSplitting ? 'translate(-50%, -50%) scale(1.02)' : 'translate(-50%, -50%) scale(1)',
          opacity: isSplitting ? 0 : 1,
          transition: isSplitting
            ? 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out'
            : 'opacity 180ms ease',
        }}
      >
        <div
          role="progressbar"
          aria-label="Opening FYTER Digital"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-[2px] w-full overflow-hidden bg-white/15"
        >
          <div
            ref={barFillRef}
            className="h-full w-full origin-left"
            style={{
              transform: `scaleX(${(percent / 100).toFixed(4)})`,
              background: 'linear-gradient(90deg, #1464f5 0%, #60a5fa 68%, #e6f2ff 100%)',
              willChange: 'transform',
            }}
          />
        </div>
        <div className="flex items-center justify-between gap-4 font-mono text-[11px] tracking-[0.04em] text-[#b9d4f5]">
          <span>{stageLabel}</span>
          <span className="tabular-nums font-semibold text-white">{percent}%</span>
        </div>
      </div>

      {/* Always-accessible high-contrast Skip control */}
      {(isLoading || isReady) && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            unlockAndSplit(false);
          }}
          className="fixed bottom-[max(1.75rem,env(safe-area-inset-bottom))] left-1/2 z-40 inline-flex min-h-[44px] min-w-[92px] -translate-x-1/2 items-center justify-center rounded-md border border-[#60a5fa]/45 bg-[#020b1c]/90 px-5 text-sm font-medium text-[#dceafe] transition-colors hover:border-white/75 hover:bg-[#0b2347] hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9ec5ff]"
        >
          Skip intro
        </button>
      )}
    </div>
  );
}
