import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { COMPANY } from '../config/company';
import {
  UNVEIL_HARD_CAP_MS,
  UNVEIL_MIN_DURATION_MS,
  UNVEIL_READY_HOLD_MS,
  UNVEIL_SPLIT_DURATION_MS,
  computeReadinessTarget,
  getUnveilStageLabel,
  resolveUnveilMode,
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

const MATRIX_GLYPHS = '01FYTER0123456789ABCDEF<>/{}[]';

interface MatrixCanvasProps {
  side: 'left' | 'right';
  active: boolean;
}

/**
 * High-DPI HTML5 canvas rendering vivid, cascading sapphire matrix glitch code.
 * Uses white-cyan leading glyphs, glowing cobalt trails, and a smart radial mask
 * that pours richly across the screen while keeping the centered brand logo razor sharp.
 */
function SapphireMatrixCanvas({ side, active }: MatrixCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let fontSize = 14;
    let lineHeight = 18;
    let rafId = 0;
    let lastTs = 0;
    let frameCount = 0;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let drops: number[] = [];
    let lastRow: number[] = [];
    let speeds: number[] = [];
    let brightCols: boolean[] = [];

    const pickGlyph = () => MATRIX_GLYPHS.charAt(Math.floor(Math.random() * MATRIX_GLYPHS.length));

    const drawCell = (col: number, row: number, ch: string, fill: string, clearFirst = false) => {
      if (row < 0 || row >= rows + 1) return;
      const x = col * fontSize;
      const y = row * lineHeight;
      if (clearFirst) {
        ctx.clearRect(x, y, fontSize, lineHeight);
      }
      ctx.fillStyle = fill;
      ctx.fillText(ch, x, y);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      fontSize = window.innerWidth < 640 ? 12 : 14;
      lineHeight = Math.round(fontSize * 1.28);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      cols = Math.max(1, Math.ceil(width / fontSize));
      rows = Math.max(10, Math.ceil(height / lineHeight));
      drops = Array.from({ length: cols }, (_, i) => ((i * 7 + (i % 5) * 3) % (rows + 8)) - 6);
      lastRow = drops.map((d) => Math.floor(d) - 1);
      speeds = Array.from({ length: cols }, (_, i) => 0.16 + ((i * 37) % 10) * 0.032);
      brightCols = Array.from({ length: cols }, (_, i) => i % 3 === 0 || i % 7 === 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const renderFrame = (ts: number, isPriming = false) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(48, Math.max(8, ts - lastTs)) / 16.67;
      lastTs = ts;
      frameCount += 1;

      if (isPriming || frameCount % 2 === 0) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = isPriming ? 'rgba(0, 0, 0, 0.075)' : 'rgba(0, 0, 0, 0.06)';
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'source-over';
      }

      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
      ctx.textBaseline = 'top';

      for (let i = 0; i < cols; i += 1) {
        drops[i] += speeds[i] * dt;
        const currRow = Math.floor(drops[i]);

        if (currRow !== lastRow[i]) {
          if (lastRow[i] >= 0 && lastRow[i] <= rows) {
            const trailColor = brightCols[i] ? '#00c8ff' : '#1d6bff';
            drawCell(i, lastRow[i], pickGlyph(), trailColor, true);
          }

          if (currRow >= 0 && currRow <= rows) {
            const headColor = brightCols[i] ? '#e6fbff' : '#60d5ff';
            drawCell(i, currRow, pickGlyph(), headColor, true);
          }

          lastRow[i] = currRow;
        } else if (!isPriming && currRow > 2 && Math.random() < 0.045) {
          const glitchRow = currRow - (1 + Math.floor(Math.random() * 6));
          if (glitchRow >= 0 && glitchRow <= rows) {
            const glitchColor = Math.random() < 0.35 ? '#7ce8ff' : '#0088ff';
            drawCell(i, glitchRow, pickGlyph(), glitchColor, true);
          }
        }

        if (currRow * lineHeight > height + lineHeight * 6 && Math.random() > 0.92) {
          drops[i] = -Math.floor(Math.random() * 8) - 1;
          lastRow[i] = Math.floor(drops[i]) - 1;
        }
      }
    };

    const tick = (ts: number) => {
      renderFrame(ts, false);
      rafId = window.requestAnimationFrame(tick);
    };

    for (let step = 0; step < 90; step += 1) {
      renderFrame(step * 18 + 16, true);
    }
    lastTs = 0;
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [active]);

  const maskStyle: React.CSSProperties =
    side === 'left'
      ? {
          opacity: 0.85,
          maskImage:
            'radial-gradient(ellipse 72% 48% at 100% 56%, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.52) 50%, #000 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 72% 48% at 100% 56%, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.52) 50%, #000 100%)',
        }
      : {
          opacity: 0.85,
          maskImage:
            'radial-gradient(ellipse 72% 48% at 0% 56%, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.52) 50%, #000 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 72% 48% at 0% 56%, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.52) 50%, #000 100%)',
        };

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={maskStyle}
    />
  );
}

interface FyterUnveilProps {
  onPhaseChange?: (phase: UnveilPhase) => void;
}

export function triggerFyterUnveilReplay() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(REPLAY_UNVEIL_EVENT));
}

function detectCurrentMode(isReplay: boolean): UnveilMode {
  if (typeof window === 'undefined') return 'desktop-gate';
  const isCoarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return resolveUnveilMode(isReplay, window.innerWidth, isCoarsePointer);
}

export function FyterUnveil({ onPhaseChange }: FyterUnveilProps) {
  const [phase, setPhase] = useState<UnveilPhase>('idle');
  const [mode, setMode] = useState<UnveilMode>('desktop-gate');
  const [percent, setPercent] = useState(0);
  const [runId, setRunId] = useState(0);
  const timersRef = useRef<number[]>([]);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const enterBtnRef = useRef<HTMLButtonElement | null>(null);
  const modeRef = useRef<UnveilMode>('desktop-gate');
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
        }, UNVEIL_SPLIT_DURATION_MS + 60),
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

      // Never mount third-party media on initial cold page load; only pre-warm on explicit Replay gesture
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

  // Real page-readiness progress loop (2.8s minimum cinematic floor, 6.5s slow-network safety cap)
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

    // Real webfont readiness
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

    // Real above-the-fold hero image decode readiness (runs after initial render paints)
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
    const heroCheckTimer = window.setTimeout(checkHeroImages, 80);

    const frame = (now: number) => {
      if (cancelled) return;
      const elapsedMs = now - startTime;
      const target = computeReadinessTarget(milestones, elapsedMs, UNVEIL_HARD_CAP_MS);
      currentProgress = stepUnveilProgress(currentProgress, target, elapsedMs, UNVEIL_MIN_DURATION_MS);

      // Drive bar via GPU transform directly for silky 60fps updates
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

  // Brief laser-seam lock beat at 100%, then auto-split (mobile/replay) or arm desktop click-to-enter
  useEffect(() => {
    if (phase !== 'ready' || typeof window === 'undefined') return;
    const id = window.setTimeout(() => {
      const activeMode = modeRef.current;
      if (activeMode === 'mobile-auto') {
        unlockAndSplit(false);
      } else if (activeMode === 'replay-auto') {
        unlockAndSplit(true);
      } else {
        updatePhase('armed');
      }
    }, UNVEIL_READY_HOLD_MS);
    return () => window.clearTimeout(id);
  }, [phase, unlockAndSplit, updatePhase]);

  // Never force the loading intro on normal first visits — open immediately.
  // Visitors can still launch it intentionally via the discreet "Replay Intro" control.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    updatePhase('done');
    return clearTimers;
  }, [clearTimers, updatePhase]);

  // Footer "Replay Intro" trigger (user click gesture — safe to auto-play audio on completion)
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

  // Instant silent skip via Escape key so keyboard users are never trapped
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

  // Focus Enter button when desktop gate arms for smooth keyboard navigation
  useEffect(() => {
    if (phase === 'armed') {
      enterBtnRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  if (phase === 'idle' || phase === 'done') return null;

  const isLoading = phase === 'loading';
  const isReady = phase === 'ready';
  const isArmed = phase === 'armed';
  const isSplitting = phase === 'split';
  const isLaser = isReady || isArmed || isSplitting;
  const stageLabel = getUnveilStageLabel(percent, isReady || isArmed);

  return (
    <div
      key={runId}
      data-unveil-phase={phase}
      data-unveil-mode={mode}
      role={isSplitting ? undefined : 'dialog'}
      aria-modal={isSplitting ? undefined : true}
      aria-label={isSplitting ? undefined : isArmed ? 'Enter FYTER Digital' : 'Loading FYTER Digital'}
      aria-hidden={isSplitting ? true : undefined}
      onClick={() => {
        if (isArmed) {
          unlockAndSplit(true);
        }
      }}
      className={`no-print fixed inset-0 z-[120] overflow-hidden select-none ${
        isSplitting
          ? 'pointer-events-none'
          : isArmed
            ? 'pointer-events-auto cursor-pointer'
            : 'pointer-events-auto'
      }`}
    >
      {/* Left Architectural Vault Door */}
      <div
        className="fixed inset-y-0 left-0 w-[50vw] overflow-hidden"
        style={{
          background: 'radial-gradient(ellipse 115% 95% at 100% 50%, #061126 0%, #020611 72%)',
          borderRight: '1px solid rgba(0, 162, 255, 0.35)',
          transform: isSplitting ? 'translate3d(-100%, 0, 0)' : 'translate3d(0, 0, 0)',
          transition: `transform ${UNVEIL_SPLIT_DURATION_MS}ms cubic-bezier(0.83, 0, 0.17, 1)`,
          willChange: 'transform',
        }}
      >
        <SapphireMatrixCanvas side="left" active />
      </div>

      {/* Right Architectural Vault Door */}
      <div
        className="fixed inset-y-0 right-0 w-[50vw] overflow-hidden"
        style={{
          background: 'radial-gradient(ellipse 115% 95% at 0% 50%, #061126 0%, #020611 72%)',
          borderLeft: '1px solid rgba(0, 162, 255, 0.35)',
          transform: isSplitting ? 'translate3d(100%, 0, 0)' : 'translate3d(0, 0, 0)',
          transition: `transform ${UNVEIL_SPLIT_DURATION_MS}ms cubic-bezier(0.83, 0, 0.17, 1)`,
          willChange: 'transform',
        }}
      >
        <SapphireMatrixCanvas side="right" active />
      </div>

      {/* Vertical Laser Seam Shooting Outward from Center once readiness hits 100% */}
      <div
        className="pointer-events-none fixed left-1/2 top-0 z-10 h-screen w-[2px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(0, 210, 255, 0.32) 0%, #00d2ff 24%, #ffffff 34%, rgba(0, 210, 255, 0.06) 40%, rgba(0, 210, 255, 0.06) 64%, #ffffff 70%, #00d2ff 78%, rgba(0, 210, 255, 0.32) 100%)',
          boxShadow: '0 0 18px 2px rgba(0, 180, 255, 0.85), 0 0 44px 6px rgba(0, 110, 255, 0.5)',
          maskImage:
            'linear-gradient(180deg, #000 0%, #000 28%, rgba(0,0,0,0.06) 36%, rgba(0,0,0,0.06) 76%, #000 84%, #000 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, #000 0%, #000 28%, rgba(0,0,0,0.06) 36%, rgba(0,0,0,0.06) 76%, #000 84%, #000 100%)',
          transformOrigin: 'center center',
          transform: isLaser ? 'translateX(-50%) scaleY(1)' : 'translateX(-50%) scaleY(0)',
          opacity: isSplitting ? 0 : isLaser ? 1 : 0,
          transition: isSplitting
            ? 'opacity 360ms ease-out'
            : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease',
        }}
      />

      {/* Centered Sapphire Ambient Aura */}
      <div
        className="pointer-events-none fixed left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 h-[280px] w-[560px] max-w-[94vw] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse 56% 46% at 50% 50%, rgba(2, 6, 17, 0.78) 0%, rgba(0, 110, 255, 0.24) 44%, transparent 78%)',
          opacity: isSplitting ? 0 : 1,
          transition: 'opacity 420ms ease-out',
        }}
      />

      {/* Centered Brand Logo */}
      <div
        className={`pointer-events-none fixed left-1/2 top-1/2 z-30 w-[calc(100%-3rem)] max-w-[400px] sm:max-w-[480px] aspect-[3/1] ${
          isLoading ? 'unveil-logo-enter' : ''
        }`}
        style={{
          mixBlendMode: 'screen',
          transform: isSplitting ? 'translate(-50%, -56%) scale(1.06)' : 'translate(-50%, -56%) scale(1)',
          opacity: isSplitting ? 0 : 1,
          transition: isSplitting
            ? 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease-out'
            : 'none',
        }}
      >
        <img
          src={COMPANY.logo.src}
          alt=""
          width={COMPANY.logo.width}
          height={COMPANY.logo.height}
          decoding="sync"
          className="block h-full w-full object-contain"
          style={{
            filter: 'brightness(0.92) contrast(1.42) saturate(1.18)',
            maskImage: 'radial-gradient(ellipse 84% 76% at 50% 50%, #000 58%, transparent 96%)',
            WebkitMaskImage: 'radial-gradient(ellipse 84% 76% at 50% 50%, #000 58%, transparent 96%)',
          }}
        />

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="unveil-logo-shimmer absolute -inset-y-6 w-[38%]" />
        </div>

        {/* Optical 4-Point Flare on Top-Right Star of the "F" Crescent */}
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: '36.65%', top: '32.18%' }}
        >
          <div className="unveil-star-flare relative h-14 w-14">
            <span
              className="absolute left-1/2 top-1/2 h-[2px] w-14 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, #67e8f9 35%, #ffffff 50%, #67e8f9 65%, transparent 100%)',
              }}
            />
            <span
              className="absolute left-1/2 top-1/2 h-14 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background:
                  'linear-gradient(180deg, transparent 0%, #67e8f9 35%, #ffffff 50%, #67e8f9 65%, transparent 100%)',
              }}
            />
            <span
              className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background: 'radial-gradient(circle, #ffffff 0%, #38bdf8 48%, transparent 78%)',
                boxShadow: '0 0 18px 6px rgba(0, 210, 255, 0.78)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Real-Readiness Progress Rail & Tabular 0% → 100% Counter */}
      <div
        className="pointer-events-none fixed left-1/2 top-1/2 z-30 mt-[96px] sm:mt-[112px] w-[min(320px,calc(100vw-3rem))] space-y-2.5"
        style={{
          transform: isSplitting ? 'translate(-50%, -50%) scale(1.04)' : 'translate(-50%, -50%) scale(1)',
          opacity: isSplitting ? 0 : 1,
          transition: isSplitting
            ? 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease-out'
            : 'opacity 220ms ease',
        }}
      >
        <div
          role="progressbar"
          aria-label="Loading FYTER Digital"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-[3px] w-full overflow-hidden rounded-full bg-[#132847]"
        >
          <div
            ref={barFillRef}
            className="h-full w-full origin-left rounded-full"
            style={{
              transform: `scaleX(${(percent / 100).toFixed(4)})`,
              background: 'linear-gradient(90deg, #1d6bff 0%, #38bdf8 62%, #e6fbff 100%)',
              boxShadow: '0 0 16px rgba(56, 189, 248, 0.85)',
              willChange: 'transform',
            }}
          />
        </div>
        <div className="flex items-center justify-between gap-4 font-mono text-xs text-[#cde4ff]">
          <span>{stageLabel}</span>
          <span className="tabular-nums font-semibold text-[#f4f8ff]">{percent}%</span>
        </div>
      </div>

      {/* Always-accessible Skip button during loading/ready (never traps impatient visitors) */}
      {(isLoading || isReady) && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            unlockAndSplit(false);
          }}
          className="fixed bottom-[max(1.75rem,env(safe-area-inset-bottom))] left-1/2 z-40 inline-flex min-h-[44px] min-w-[84px] -translate-x-1/2 items-center justify-center rounded-md border border-[#38bdf8]/45 bg-[#020611]/88 px-5 text-sm font-medium text-[#d6e8ff] transition-colors hover:border-[#bae6fd] hover:bg-[#091c38] hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7dd3fc]"
        >
          Skip
        </button>
      )}

      {/* Desktop First-Load Audio Gate (armed once progress reaches 100%) */}
      {isArmed && (
        <div className="fixed left-1/2 top-1/2 z-40 mt-[156px] sm:mt-[174px] flex -translate-x-1/2 flex-col items-center gap-3">
          <button
            ref={enterBtnRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              unlockAndSplit(true);
            }}
            className="unveil-enter-btn touch-manipulation inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-full border border-[#38bdf8] bg-[#05152b] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-[0_0_28px_-4px_rgba(0,180,255,0.72)] transition-colors hover:border-[#bae6fd] hover:bg-[#0b2750] hover:shadow-[0_0_36px_-2px_rgba(0,210,255,0.88)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7dd3fc]"
          >
            <Volume2 size={14} aria-hidden="true" className="text-[#38bdf8]" />
            <span>Click to Enter · Sound On</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              unlockAndSplit(false);
            }}
            className="min-h-[40px] rounded-md bg-[#020611]/90 px-4 text-xs font-medium text-[#a9cef2] underline-offset-4 hover:text-white hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7dd3fc]"
          >
            Enter silently
          </button>
        </div>
      )}
    </div>
  );
}
