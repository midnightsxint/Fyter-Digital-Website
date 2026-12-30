import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Check,
  Grid3X3,
  Music2,
  RotateCcw,
  SlidersHorizontal,
  SunMoon,
  X,
} from 'lucide-react';
import { useSensory } from '../sensory/SensoryEngine';
import { THEME_MODES } from '../sensory/sensoryCore';
import { triggerFyterUnveilReplay } from './FyterUnveil';
import { triggerSoundtrackDock } from '../App';

interface AppearanceToolsMenuProps {
  /** Render compact icon trigger for header, or quiet text link trigger for footer. */
  variant?: 'header-icon' | 'footer-link';
  align?: 'right' | 'left';
  direction?: 'down' | 'up';
}

/**
 * Discreet popover holding all 5 preserved appearance modes and optional
 * studio utilities (Studio Controls, Soundtrack, Spec View, Play intro with sound)
 * without cluttering the corporate navigation or footer.
 */
export function AppearanceToolsMenu({
  variant = 'header-icon',
  align = 'right',
  direction = 'down',
}: AppearanceToolsMenuProps) {
  const {
    themeMode,
    setThemeMode,
    specView,
    toggleSpecView,
    setControlsOpen,
    playToggle,
    triggerHaptic,
  } = useSensory();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    const onPointer = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointer);
    };
  }, [open]);

  const positionClass =
    direction === 'up'
      ? `bottom-full mb-2 ${align === 'right' ? 'right-0' : 'left-0'}`
      : `top-full mt-2 ${align === 'right' ? 'right-0' : 'left-0'}`;

  return (
    <div ref={wrapRef} className="relative">
      {variant === 'header-icon' ? (
        <button
          ref={btnRef}
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label="Appearance and optional tools"
          title="Appearance & optional tools"
          onClick={() => setOpen((prev) => !prev)}
          className="fy-clean-btn inline-flex h-10 w-10 items-center justify-center rounded-lg border border-transparent text-[var(--text)] transition-colors hover:bg-[var(--primary-soft)] hover:text-[var(--primary-text)] cursor-pointer"
        >
          <SunMoon size={19} strokeWidth={1.85} aria-hidden="true" />
        </button>
      ) : (
        <button
          ref={btnRef}
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((prev) => !prev)}
          className="fy-clean-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2 text-xs font-medium text-[var(--secondary)] underline-offset-4 hover:text-[var(--primary-text)] hover:underline cursor-pointer whitespace-nowrap"
        >
          <SlidersHorizontal size={13} aria-hidden="true" />
          <span>Appearance &amp; Tools</span>
        </button>
      )}

      {open && (
        <div
          id={menuId}
          role="dialog"
          aria-label="Appearance and optional tools"
          className={`absolute ${positionClass} z-50 w-[min(18.5rem,calc(100vw-2rem))] rounded-xl border border-[var(--hairline)] bg-[var(--paper)] p-3.5 text-[var(--text)] shadow-[0_20px_50px_-16px_rgba(7,27,58,0.22)]`}
        >
          <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[var(--hairline)] pb-2">
            <span className="text-xs font-semibold text-[var(--text)]">Appearance</span>
            <button
              type="button"
              aria-label="Close appearance menu"
              onClick={() => {
                setOpen(false);
                btnRef.current?.focus();
              }}
              className="fy-clean-btn inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--secondary)] hover:bg-[var(--primary-soft)] hover:text-[var(--text)] cursor-pointer"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-1" role="group" aria-label="Theme mode">
            {THEME_MODES.map((m) => {
              const active = themeMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setThemeMode(m.id);
                    playToggle(0);
                    triggerHaptic('select');
                    setOpen(false);
                  }}
                  className={`fy-clean-btn w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--primary-soft)] text-[var(--primary-text)] font-semibold'
                      : 'text-[var(--text)] hover:bg-[var(--wash)]'
                  }`}
                >
                  {m.imageSrc ? (
                    <img
                      src={m.imageSrc}
                      alt=""
                      aria-hidden="true"
                      width={34}
                      height={24}
                      loading="lazy"
                      decoding="async"
                      className="h-6 w-8 shrink-0 rounded object-cover border border-black/10"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="h-6 w-8 shrink-0 rounded border border-black/15"
                      style={{ background: m.swatch }}
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold truncate">{m.label}</span>
                    <span className="block text-[11px] font-normal text-[var(--secondary)] truncate">
                      {m.detail}
                    </span>
                  </span>
                  {active && <Check size={14} className="shrink-0 text-[var(--primary-text)]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-2.5 border-t border-[var(--hairline)] space-y-1">
            <p className="px-2 pb-1 text-[11px] font-medium text-[var(--secondary)]">Optional experiences</p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setControlsOpen(true);
                }}
                className="fy-clean-btn inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[var(--hairline)] px-2 text-xs font-medium text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary-text)] cursor-pointer"
              >
                <SlidersHorizontal size={13} aria-hidden="true" />
                <span>Studio</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  triggerSoundtrackDock();
                }}
                className="fy-clean-btn inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[var(--hairline)] px-2 text-xs font-medium text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary-text)] cursor-pointer"
              >
                <Music2 size={13} aria-hidden="true" />
                <span>Soundtrack</span>
              </button>
              <button
                type="button"
                aria-pressed={specView}
                onClick={() => {
                  toggleSpecView();
                  playToggle(0);
                  triggerHaptic('select');
                  setOpen(false);
                }}
                className={`fy-clean-btn inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-medium cursor-pointer ${
                  specView
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary-text)]'
                    : 'border-[var(--hairline)] text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary-text)]'
                }`}
              >
                <Grid3X3 size={13} aria-hidden="true" />
                <span>Spec View</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playToggle(0);
                  triggerHaptic('select');
                  setOpen(false);
                  triggerFyterUnveilReplay();
                }}
                className="fy-clean-btn inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[var(--hairline)] px-2 text-xs font-medium text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary-text)] cursor-pointer"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Play intro with sound</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
