import React, { useEffect, useRef, useState } from 'react';
import {
  computeCaliperMetrics,
  computeContrastRatio,
  getContrastGrade,
  parseRgbColor,
  type CaliperMetrics,
} from './sensoryCore';
import { useSensory } from './SensoryEngine';

/**
 * Engraved Upstate SC / Blue Ridge topographic elevation contour lines
 * with gentle scroll parallax + subtle procedural SVG noise grain.
 */
export function TopographicAtmosphere() {
  const { themeMode, reducedMotion } = useSensory();
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion || themeMode === 'civic-paper') return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        setParallaxY(Math.round(window.scrollY * -0.04));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion, themeMode]);

  if (themeMode === 'civic-paper') return null;

  return (
    <>
      {/* Subtle procedural film/anodized-metal grain */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 z-10 opacity-[0.028]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
          backgroundRepeat: 'repeat',
          backgroundSize: '180px 180px',
        }}
      />

      {/* Ultra-faint Greenville County / Blue Ridge contour lines */}
      <div
        aria-hidden="true"
        className={`no-print pointer-events-none fixed inset-0 z-0 overflow-hidden ${
          themeMode === 'blue-ridge' ? 'opacity-[0.075]' : 'opacity-[0.048]'
        }`}
      >
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="h-[115%] w-full will-change-transform"
          style={{
            transform: reducedMotion ? undefined : `translate3d(0, ${parallaxY % 90}px, 0)`,
          }}
        >
          <g
            fill="none"
            stroke={
              themeMode === 'greenville-twilight'
                ? '#22d3ee'
                : themeMode === 'blue-ridge'
                  ? '#bae6fd'
                  : '#60a5fa'
            }
            strokeWidth="1"
          >
            <path d="M-80 180 C 180 120, 320 260, 560 210 S 940 90, 1220 170 S 1480 260, 1560 210" />
            <path d="M-80 230 C 160 165, 340 310, 590 250 S 950 140, 1240 215 S 1490 305, 1560 260" />
            <path d="M-80 285 C 190 220, 360 365, 620 305 S 960 190, 1255 268 S 1480 360, 1560 318" />
            <path d="M-80 350 C 210 295, 390 420, 650 370 S 990 255, 1280 328 S 1495 425, 1560 385" />
            <path d="M-80 560 C 220 490, 420 630, 710 580 S 1060 470, 1320 545 S 1500 620, 1560 580" />
            <path d="M-80 625 C 240 555, 450 695, 740 640 S 1080 535, 1340 605 S 1510 680, 1560 645" />
            <path d="M-80 695 C 250 620, 470 760, 770 705 S 1095 600, 1365 675 S 1510 750, 1560 720" />
            <path d="M-80 765 C 280 695, 500 820, 800 770 S 1120 675, 1385 745 S 1520 810, 1560 790" />
            <ellipse cx="1140" cy="240" rx="190" ry="68" strokeDasharray="4 6" />
            <ellipse cx="1140" cy="240" rx="125" ry="42" />
            <ellipse cx="260" cy="640" rx="220" ry="74" strokeDasharray="3 7" />
            <ellipse cx="260" cy="640" rx="130" ry="40" />
          </g>
        </svg>
      </div>
    </>
  );
}

/**
 * Optional ultra-faint refractive rain streaks toggled via Studio Controls.
 */
export function RainOverlay() {
  const { rainEnabled, themeMode, reducedMotion } = useSensory();
  if (!rainEnabled || themeMode === 'civic-paper' || reducedMotion) return null;

  const drops = Array.from({ length: 18 }, (_, i) => ({
    left: `${(i * 5.7 + 2) % 98}%`,
    delay: `${(i * 0.37) % 3}s`,
    duration: `${1.5 + (i % 5) * 0.32}s`,
    height: `${52 + (i % 4) * 24}px`,
  }));

  return (
    <div aria-hidden="true" className="no-print pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {drops.map((d, i) => (
        <span
          key={i}
          className="rain-streak"
          style={{
            left: d.left,
            height: d.height,
            animationDelay: d.delay,
            animationDuration: d.duration,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Interactive Blueprint / X-Ray Spec View overlay (Shift + B):
 * - Architectural drafting grid
 * - Live element bounding box + ARIA role badge on hover
 * - Click-and-drag Precision Pixel & Alignment Caliper with 8px micro-ticks
 */
export function SpecViewOverlay() {
  const { specView, setSpecView, playMicroTick, triggerHaptic } = useSensory();
  const [hoverInfo, setHoverInfo] = useState<{
    rect: DOMRect;
    label: string;
    role: string;
  } | null>(null);
  const [caliper, setCaliper] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    metrics: CaliperMetrics;
  } | null>(null);
  const draggingRef = useRef(false);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const lastBucketRef = useRef(-1);

  useEffect(() => {
    if (!specView || typeof window === 'undefined') {
      setHoverInfo(null);
      setCaliper(null);
      return;
    }

    const onMove = (e: PointerEvent) => {
      if (draggingRef.current && startRef.current) {
        const metrics = computeCaliperMetrics(startRef.current.x, startRef.current.y, e.clientX, e.clientY);
        if (metrics.tickBucket !== lastBucketRef.current) {
          lastBucketRef.current = metrics.tickBucket;
          playMicroTick(0);
        }
        setCaliper({
          x1: startRef.current.x,
          y1: startRef.current.y,
          x2: e.clientX,
          y2: e.clientY,
          metrics,
        });
        return;
      }

      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      if (!el || el.closest('[data-spec-chrome="true"]')) {
        setHoverInfo(null);
        return;
      }
      const target = el.closest('section, article, nav, header, footer, a, button, fieldset, aside') as HTMLElement | null;
      if (!target) {
        setHoverInfo(null);
        return;
      }
      const rect = target.getBoundingClientRect();
      const role = target.getAttribute('role') || target.tagName.toLowerCase();
      const label =
        target.getAttribute('aria-label') ||
        target.id ||
        `${Math.round(rect.width)}×${Math.round(rect.height)}px`;
      setHoverInfo({ rect, label, role });
    };

    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, select, textarea, [data-spec-chrome="true"]')) return;
      draggingRef.current = true;
      startRef.current = { x: e.clientX, y: e.clientY };
      lastBucketRef.current = 0;
      triggerHaptic('tick');
    };

    const onUp = () => {
      draggingRef.current = false;
      startRef.current = null;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [specView, playMicroTick, triggerHaptic]);

  if (!specView) return null;

  return (
    <div className="no-print pointer-events-none fixed inset-0 z-30" aria-hidden="true">
      {/* Translucent architectural drafting grid */}
      <div className="spec-grid-overlay absolute inset-0" />

      {/* Top status strip */}
      <div
        data-spec-chrome="true"
        className="pointer-events-auto fixed top-[78px] left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-full border border-[#38bdf8]/60 bg-[#030a14]/92 backdrop-blur-md px-4 py-1.5 text-[11px] font-mono uppercase tracking-[0.08em] text-[#bae6fd] shadow-lg"
      >
        <span className="h-2 w-2 rounded-full bg-[#38bdf8]" />
        <span>Spec View Active · Drag to measure</span>
        <button
          type="button"
          onClick={() => setSpecView(false)}
          className="ml-1 rounded px-2 py-0.5 border border-[#38bdf8]/50 text-white hover:bg-[#155eef] cursor-pointer"
        >
          Exit (Shift+B)
        </button>
      </div>

      {/* Live hovered bounding box & ARIA role pill */}
      {hoverInfo && !caliper && (
        <div
          className="fixed border border-dashed border-[#38bdf8]/85 bg-[#38bdf8]/6 transition-all duration-75"
          style={{
            left: hoverInfo.rect.left,
            top: hoverInfo.rect.top,
            width: hoverInfo.rect.width,
            height: hoverInfo.rect.height,
          }}
        >
          <span className="absolute -top-5 left-0 whitespace-nowrap rounded-sm bg-[#030a14]/95 border border-[#38bdf8]/70 px-1.5 py-0.5 font-mono text-[10px] text-[#e0f2fe]">
            {hoverInfo.role} · {Math.round(hoverInfo.rect.width)}×{Math.round(hoverInfo.rect.height)}
            {hoverInfo.label !== `${Math.round(hoverInfo.rect.width)}×${Math.round(hoverInfo.rect.height)}px`
              ? ` · ${hoverInfo.label.slice(0, 26)}`
              : ''}
          </span>
        </div>
      )}

      {/* Precision Pixel & Alignment Caliper SVG */}
      {caliper && caliper.metrics.distance > 4 && (
        <svg className="fixed inset-0 h-full w-full">
          <line
            x1={caliper.x1}
            y1={caliper.y1}
            x2={caliper.x2}
            y2={caliper.y2}
            stroke="#38bdf8"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <circle cx={caliper.x1} cy={caliper.y1} r="4" fill="#38bdf8" />
          <circle cx={caliper.x2} cy={caliper.y2} r="4" fill="#ffffff" stroke="#38bdf8" strokeWidth="1.5" />
          <rect
            x={(caliper.x1 + caliper.x2) / 2 - 58}
            y={(caliper.y1 + caliper.y2) / 2 - 26}
            width="116"
            height="22"
            rx="4"
            fill="#030a14"
            stroke="#38bdf8"
          />
          <text
            x={(caliper.x1 + caliper.x2) / 2}
            y={(caliper.y1 + caliper.y2) / 2 - 11}
            textAnchor="middle"
            fill="#e0f2fe"
            fontSize="10"
            fontFamily="ui-monospace, monospace"
          >
            {caliper.metrics.distance}px (Δ{caliper.metrics.dx},{caliper.metrics.dy})
          </text>
        </svg>
      )}
    </div>
  );
}

/**
 * Keyboard Focus & Tab-Order Laser X-Ray visualizer:
 * Shows glowing sapphire connecting line between focus stops + live ARIA telemetry pill.
 */
function resolveEffectiveBg(el: HTMLElement): string {
  let node: HTMLElement | null = el;
  while (node) {
    const parsed = parseRgbColor(window.getComputedStyle(node).backgroundColor);
    if (parsed && parsed.a > 0.25) return window.getComputedStyle(node).backgroundColor;
    node = node.parentElement;
  }
  return document.documentElement.dataset.theme === 'civic-paper' ? 'rgb(248, 247, 244)' : 'rgb(3, 10, 20)';
}

export function TabOrderXRay() {
  const { tabXRay, reducedMotion } = useSensory();
  const [laser, setLaser] = useState<{ x1: number; y1: number; x2: number; y2: number; key: number } | null>(null);
  const [focusMeta, setFocusMeta] = useState<{
    role: string;
    label: string;
    tabStop: number;
    contrast: string;
  } | null>(null);
  const lastCenterRef = useRef<{ x: number; y: number } | null>(null);
  const countRef = useRef(0);

  useEffect(() => {
    if (!tabXRay || typeof window === 'undefined') {
      setLaser(null);
      setFocusMeta(null);
      lastCenterRef.current = null;
      countRef.current = 0;
      return;
    }

    const onFocusIn = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el || typeof el.getBoundingClientRect !== 'function') return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      countRef.current += 1;

      if (lastCenterRef.current && !reducedMotion) {
        setLaser({
          x1: lastCenterRef.current.x,
          y1: lastCenterRef.current.y,
          x2: cx,
          y2: cy,
          key: countRef.current,
        });
      }
      lastCenterRef.current = { x: cx, y: cy };

      const role = el.getAttribute('role') || el.tagName.toLowerCase();
      const rawLabel = el.getAttribute('aria-label') || el.innerText || el.getAttribute('placeholder') || el.id || 'Interactive element';
      const fg = parseRgbColor(window.getComputedStyle(el).color);
      const bg = parseRgbColor(resolveEffectiveBg(el));
      const ratio = fg && bg ? computeContrastRatio(fg, bg) : null;
      const contrast = ratio !== null ? `${ratio.toFixed(1)}:1 · ${getContrastGrade(ratio)}` : 'n/a';
      setFocusMeta({
        role,
        label: rawLabel.replace(/\s+/g, ' ').trim().slice(0, 48),
        tabStop: countRef.current,
        contrast,
      });
    };

    document.addEventListener('focusin', onFocusIn);
    return () => document.removeEventListener('focusin', onFocusIn);
  }, [tabXRay, reducedMotion]);

  if (!tabXRay) return null;

  return (
    <div className="no-print pointer-events-none fixed inset-0 z-40" aria-hidden="true">
      {laser && (
        <svg className="fixed inset-0 h-full w-full">
          <line
            key={laser.key}
            x1={laser.x1}
            y1={laser.y1}
            x2={laser.x2}
            y2={laser.y2}
            stroke="#60a5fa"
            strokeWidth="2"
            strokeDasharray="6 4"
            opacity="0.85"
          />
          <circle cx={laser.x2} cy={laser.y2} r="5" fill="#60a5fa" />
        </svg>
      )}
      <div className="fixed bottom-4 left-4 max-w-[calc(100vw-8rem)] rounded-lg border border-[#3b82f6]/70 bg-[#030a14]/94 px-3.5 py-2 text-xs text-white shadow-xl backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#60a5fa]">
          <span>Focus X-Ray · Tab to inspect</span>
          {focusMeta && <span className="text-emerald-300">{focusMeta.contrast}</span>}
        </div>
        <p className="font-semibold truncate mt-0.5">
          {focusMeta ? `#${focusMeta.tabStop} [${focusMeta.role}] ${focusMeta.label}` : 'Press Tab to trace focus path'}
        </p>
      </div>
    </div>
  );
}
