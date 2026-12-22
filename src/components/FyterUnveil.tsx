import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { COMPANY } from '../config/company';
import { useSensory } from '../sensory/SensoryEngine';
import {
  armSoundtrackPrewarm,
  cancelSoundtrackPrewarm,
  triggerSoundtrackStart,
} from './SoundtrackPlayer';

export const UNVEIL_STORAGE_KEY = 'fyter_unveiled';
export const REPLAY_UNVEIL_EVENT = 'fyter:replay-intro';

export type UnveilPhase = 'idle' | 'enter' | 'laser' | 'armed' | 'split' | 'done';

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

      // Gentle frame decay leaves crisp, legible multi-character sapphire tails without vertical smearing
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

        // Stamp crisp discrete glyphs only when a drop crosses into a new grid row
        if (currRow !== lastRow[i]) {
          // Cool previous head down into luminous cyan/cobalt trail glyph
          if (lastRow[i] >= 0 && lastRow[i] <= rows) {
            const trailColor = brightCols[i] ? '#00c8ff' : '#1d6bff';
            drawCell(i, lastRow[i], pickGlyph(), trailColor, true);
          }

          // Bright white-cyan leading glyph
          if (currRow >= 0 && currRow <= rows) {
            const headColor = brightCols[i] ? '#e6fbff' : '#60d5ff';
            drawCell(i, currRow, pickGlyph(), headColor, true);
          }

          lastRow[i] = currRow;
        } else if (!isPriming && currRow > 2 && Math.random() < 0.045) {
          // Subtle live glitch glyph swap inside active falling trail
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

    // Prime 90 discrete steps synchronously so rich, razor-sharp columns fill the viewport on frame 1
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

  // Vivid across edges, top, and bottom; softly eased behind the center logo, telemetry, and CTA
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

export function FyterUnveil({ onPhaseChange }: FyterUnveilProps) {
  const [phase, setPhase] = useState<UnveilPhase>('idle');
  const [runId, setRunId] = useState(0);
  const timersRef = useRef<number[]>([]);
  const enterBtnRef = useRef<HTMLButtonElement | null>(null);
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

  // Trigger vault-door split with synchronized tech unlock swoosh + soundtrack start.
  // Called synchronously inside user click/keypress so browsers allow Web Audio & unmuted YouTube autoplay.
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

      // 1150ms after split begins: unmount overlay cleanly from DOM
      timersRef.current.push(
        window.setTimeout(() => {
          updatePhase('done');
        }, 1150),
      );
    },
    [clearTimers, markSessionSeen, updatePhase],
  );

  const startSequence = useCallback(
    (mode: 'first-load' | 'replay') => {
      clearTimers();
      if (typeof window === 'undefined') return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        if (mode === 'first-load') markSessionSeen();
        if (mode === 'replay') {
          audioRef.current.playGateUnlockSwoosh();
          triggerSoundtrackStart({ openPanel: false });
        }
        updatePhase('done');
        return;
      }

      if (mode === 'first-load') {
        markSessionSeen();
      }

      // Pre-warm the hidden YouTube iframe muted while the doors are closed so mobile
      // tap-to-enter can trigger unmuted playback synchronously inside the user gesture.
      armSoundtrackPrewarm();

      setRunId((n) => n + 1);
      updatePhase('enter');

      // 550ms: Vertical laser seam ignites + telemetry switches online
      timersRef.current.push(
        window.setTimeout(() => {
          updatePhase('laser');
        }, 550),
      );

      if (mode === 'replay') {
        // Replay Intro was triggered by a real click gesture, so auto-split at 1150ms with swoosh + soundtrack
        timersRef.current.push(
          window.setTimeout(() => {
            unlockAndSplit(true);
          }, 1150),
        );
      } else {
        // First load pauses briefly once online so the visitor's click unlocks audio & unmuted soundtrack cleanly
        timersRef.current.push(
          window.setTimeout(() => {
            updatePhase('armed');
          }, 820),
        );
      }
    },
    [clearTimers, markSessionSeen, unlockAndSplit, updatePhase],
  );

  // Initial once-per-session playback check (client-only so SSR remains immediately accessible)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let alreadyPlayed = false;
    try {
      alreadyPlayed = window.sessionStorage.getItem(UNVEIL_STORAGE_KEY) === '1';
    } catch {
      alreadyPlayed = false;
    }

    if (alreadyPlayed) {
      updatePhase('done');
    } else {
      startSequence('first-load');
    }

    return clearTimers;
  }, [clearTimers, startSequence, updatePhase]);

  // Listen for footer "Replay Intro" trigger (user click gesture)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onReplay = () => {
      // Prime Web Audio + pre-warm soundtrack inside the click gesture so Safari/Chrome permit playback when the doors split
      audioRef.current.primeAudio();
      armSoundtrackPrewarm();
      startSequence('replay');
    };
    window.addEventListener(REPLAY_UNVEIL_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_UNVEIL_EVENT, onReplay);
  }, [startSequence]);

  // Allow instant silent skip via Escape key so keyboard users are never trapped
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

  const isLaser = phase === 'laser' || phase === 'armed' || phase === 'split';
  const isArmed = phase === 'armed';
  const isSplitting = phase === 'split';

  return (
    <div
      key={runId}
      role={isSplitting ? undefined : 'dialog'}
      aria-modal={isSplitting ? undefined : true}
      aria-label={isSplitting ? undefined : 'Enter FYTER Digital'}
      aria-hidden={isSplitting ? true : undefined}
      onClick={() => {
        if (!isSplitting) {
          unlockAndSplit(true);
        }
      }}
      className={`no-print fixed inset-0 z-[120] overflow-hidden select-none ${
        isSplitting ? 'pointer-events-none' : 'pointer-events-auto cursor-pointer'
      }`}
    >
      {/* Left Architectural Vault Door */}
      <div
        className="fixed inset-y-0 left-0 w-[50vw] overflow-hidden"
        style={{
          background: 'radial-gradient(ellipse 115% 95% at 100% 50%, #061126 0%, #020611 72%)',
          borderRight: '1px solid rgba(0, 162, 255, 0.35)',
          transform: isSplitting ? 'translate3d(-100%, 0, 0)' : 'translate3d(0, 0, 0)',
          transition: 'transform 1.1s cubic-bezier(0.83, 0, 0.17, 1)',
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
          transition: 'transform 1.1s cubic-bezier(0.83, 0, 0.17, 1)',
          willChange: 'transform',
        }}
      >
        <SapphireMatrixCanvas side="right" active />
      </div>

      {/* Vertical Laser Seam Shooting Outward from Center (550ms) */}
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

      {/* Centered Sapphire Ambient Aura + soft readability pool (zero stacking trap on screen blend) */}
      <div
        className="pointer-events-none fixed left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 h-[260px] w-[560px] max-w-[94vw] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse 56% 46% at 50% 50%, rgba(2, 6, 17, 0.72) 0%, rgba(0, 110, 255, 0.24) 42%, transparent 78%)',
          opacity: isSplitting ? 0 : 1,
          transition: 'opacity 420ms ease-out',
        }}
      />

      {/* Centered Brand Logo (screen-blended directly onto vault doors — zero isolating parent!) */}
      <div
        className={`pointer-events-none fixed left-1/2 top-1/2 z-30 w-[calc(100%-3rem)] max-w-[400px] sm:max-w-[480px] aspect-[3/1] ${
          phase === 'enter' ? 'unveil-logo-enter' : ''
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
            // Crushes deep-navy RGB background (#010f24) to pure black so screen blend renders 100% invisibly
            filter: 'brightness(0.92) contrast(1.42) saturate(1.18)',
            maskImage: 'radial-gradient(ellipse 84% 76% at 50% 50%, #000 58%, transparent 96%)',
            WebkitMaskImage: 'radial-gradient(ellipse 84% 76% at 50% 50%, #000 58%, transparent 96%)',
          }}
        />

        {/* Sleek Diagonal Light Shimmer Across Logo */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="unveil-logo-shimmer absolute -inset-y-6 w-[38%]" />
        </div>

        {/* Optical 4-Point Flare Centered on the Top-Right Star of the "F" Crescent (36.65%, 32.18%) */}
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

      {/* Crisp Monospaced Telemetry Readout */}
      <div
        className="pointer-events-none fixed left-1/2 top-1/2 z-30 mt-[92px] sm:mt-[106px] inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-[#020611]/75 px-3.5 py-1 font-mono text-[11px] sm:text-xs uppercase tracking-[0.2em]"
        style={{
          color: isLaser ? '#bae6fd' : '#7dd3fc',
          textShadow: '0 0 14px rgba(0, 180, 255, 0.45)',
          transform: isSplitting ? 'translate(-50%, -50%) scale(1.04)' : 'translate(-50%, -50%) scale(1)',
          opacity: isSplitting ? 0 : 1,
          transition: isSplitting
            ? 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease-out, color 220ms ease'
            : 'color 220ms ease',
        }}
      >
        <span
          className="inline-block h-2 w-2 rounded-full unveil-telemetry-dot"
          style={{
            backgroundColor: isLaser ? '#38bdf8' : '#00d2ff',
            boxShadow: isLaser
              ? '0 0 10px 2px rgba(56, 189, 248, 0.95)'
              : '0 0 8px 1px rgba(0, 210, 255, 0.75)',
          }}
        />
        <span>{isLaser ? 'INFRASTRUCTURE ONLINE // 16MS' : 'GREENVILLE NODE // CALIBRATING'}</span>
      </div>

      {/* Synchronized Click-to-Enter Audio Gate Trigger (ensures 100% browser autoplay for swoosh + soundtrack) */}
      {isArmed && (
        <div className="fixed left-1/2 top-1/2 z-40 mt-[152px] sm:mt-[168px] flex -translate-x-1/2 flex-col items-center gap-3">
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
            className="rounded-full bg-[#020611]/90 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#9ec5ef] underline-offset-4 hover:text-white hover:underline cursor-pointer"
          >
            Enter silently
          </button>
        </div>
      )}
    </div>
  );
}
