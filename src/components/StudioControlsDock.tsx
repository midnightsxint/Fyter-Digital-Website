import React, { useEffect, useId, useRef } from 'react';
import {
  CloudRain,
  Command,
  FileText,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useSensory } from '../sensory/SensoryEngine';
import { THEME_MODES } from '../sensory/sensoryCore';

/**
 * Studio controls sit below the footer on smaller screens
 * beside the existing YouTube Soundtrack trigger — zero overlap at 320px.
 */
export function StudioControlsDock() {
  const {
    audioEnabled,
    toggleAudio,
    themeMode,
    setThemeMode,
    skyProfile,
    specView,
    toggleSpecView,
    tabXRay,
    setTabXRay,
    rainEnabled,
    setRainEnabled,
    setCommandOpen,
    setDossierOpen,
    controlsOpen,
    setControlsOpen,
    playToggle,
    playClick,
    triggerHaptic,
  } = useSensory();

  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!controlsOpen) return;
    document.getElementById(panelId)?.querySelector<HTMLButtonElement>('button')?.focus({preventScroll:true});
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setControlsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [controlsOpen, setControlsOpen, panelId]);

  const modes = THEME_MODES;

  return (
    <aside
      aria-label="Studio controls"
      data-spec-chrome="true"
      className="no-print on-dark pointer-events-auto relative flex flex-col items-end gap-2.5"
    >
      {controlsOpen && (
        <div
          id={panelId}
          className="fixed bottom-[76px] right-3 flex flex-col w-[min(310px,calc(100vw-1.5rem))] max-h-[calc(100dvh-6rem)] rounded-2xl border border-[#2c5286] bg-[#040d1a]/96 backdrop-blur-xl text-white shadow-[0_24px_60px_-18px_rgba(0,0,0,0.9)] overflow-hidden"
        >
          <div className="shrink-0 flex items-center justify-between px-4 py-3 border-b border-[var(--ink-border)]">
            <div>
              <p className="figure-label-dark leading-none">5-Sense Engine</p>
              <p className="text-sm font-bold text-white mt-1">Studio Controls</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setControlsOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="Close studio controls"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[#b8cde6] hover:bg-[#102542] hover:text-white cursor-pointer"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-4">
            {/* Tactile UI click sounds toggle (muted by default, zero humming noise) */}
            <button
              type="button"
              aria-pressed={audioEnabled}
              onClick={() => {
                toggleAudio();
                triggerHaptic('select');
              }}
              className={`w-full flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                audioEnabled
                  ? 'border-[#60a5fa] bg-[#155eef]/28 text-white'
                  : 'border-[var(--ink-border)] bg-[#071426] text-[#d0e0f5] hover:border-[#3b659e]'
              }`}
            >
              <span className="flex items-center gap-2.5 text-left">
                {audioEnabled ? (
                  <Volume2 size={16} aria-hidden="true" className="text-[#60a5fa] shrink-0" />
                ) : (
                  <VolumeX size={16} aria-hidden="true" className="text-[#9eb6d4] shrink-0" />
                )}
                <span className="leading-tight">
                  <span className="block">UI Click Sounds</span>
                  <span className="block text-[10px] font-normal text-[#9eb6d4]">Zero background hum</span>
                </span>
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#9ec5ff]">
                {audioEnabled ? 'ON' : 'MUTED'}
              </span>
            </button>

            {/* Atmosphere / Theme Mode switcher with live visual swatches */}
            <fieldset className="space-y-1.5">
              <legend className="figure-label-dark mb-1">Appearance Mode</legend>
              {modes.map((m) => {
                const active = themeMode === m.id;
                const detail = m.id === 'obsidian' ? `${skyProfile.label} sky sync` : m.detail;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setThemeMode(m.id);
                      playToggle(m.id === 'civic-paper' ? 0.25 : -0.25);
                      triggerHaptic('select');
                    }}
                    className={`w-full flex items-center gap-3 rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#60a5fa] bg-[#102b54] text-white'
                        : 'border-[var(--ink-border)] bg-[#071426]/80 text-[#cad9ec] hover:border-[#3b659e]'
                    }`}
                  >
                    {m.imageSrc ? (
                      <img
                        src={m.imageSrc}
                        alt=""
                        aria-hidden="true"
                        className="h-9 w-12 shrink-0 rounded object-cover border border-white/20"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="h-9 w-12 shrink-0 rounded border border-white/20"
                        style={{ background: m.swatch }}
                      />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold truncate">{m.label}</span>
                      <span className="block text-[11px] text-[#9eb6d4] truncate">{detail}</span>
                    </span>
                  </button>
                );
              })}
            </fieldset>

            {/* Precision tools */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={specView}
                onClick={() => {
                  toggleSpecView();
                  playClick(0);
                  triggerHaptic('select');
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold cursor-pointer ${
                  specView
                    ? 'border-[#38bdf8] bg-[#0ea5e9]/25 text-white'
                    : 'border-[var(--ink-border)] bg-[#071426] text-[#cad9ec] hover:border-[#3b659e]'
                }`}
              >
                <Layers size={14} aria-hidden="true" />
                <span>Spec View</span>
              </button>

              <button
                type="button"
                aria-pressed={tabXRay}
                onClick={() => {
                  setTabXRay(!tabXRay);
                  playClick(0);
                  triggerHaptic('select');
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold cursor-pointer ${
                  tabXRay
                    ? 'border-[#60a5fa] bg-[#155eef]/25 text-white'
                    : 'border-[var(--ink-border)] bg-[#071426] text-[#cad9ec] hover:border-[#3b659e]'
                }`}
              >
                <ShieldCheck size={14} aria-hidden="true" />
                <span>Tab X-Ray</span>
              </button>

              <button
                type="button"
                aria-pressed={rainEnabled}
                onClick={() => {
                  setRainEnabled(!rainEnabled);
                  playClick(0);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold cursor-pointer ${
                  rainEnabled
                    ? 'border-[#60a5fa] bg-[#155eef]/25 text-white'
                    : 'border-[var(--ink-border)] bg-[#071426] text-[#cad9ec] hover:border-[#3b659e]'
                }`}
              >
                <CloudRain size={14} aria-hidden="true" />
                <span>Rain Glass</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setControlsOpen(false);
                  setDossierOpen(true);
                }}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--ink-border)] bg-[#071426] px-2.5 py-2 text-xs font-semibold text-[#cad9ec] hover:border-[#3b659e] cursor-pointer"
              >
                <FileText size={14} aria-hidden="true" />
                <span>Spec Sheet</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setControlsOpen(false);
                setCommandOpen(true);
              }}
              className="w-full flex items-center justify-between rounded-lg border border-[#2b4d7c] bg-[#0a1d38] px-3 py-2 text-xs font-semibold text-[#d2e4fa] hover:border-[#60a5fa] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Command size={14} aria-hidden="true" className="text-[#60a5fa]" />
                <span>Command Palette</span>
              </span>
              <kbd className="font-mono text-[10px] rounded border border-[#2c5286] px-1.5 py-0.5">⌘K</kbd>
            </button>
          </div>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        aria-expanded={controlsOpen}
        aria-controls={controlsOpen ? panelId : undefined}
        aria-label={controlsOpen ? 'Close Studio Controls' : 'Open Studio Controls (audio, theme, Spec View)'}
        onClick={() => {
          setControlsOpen(!controlsOpen);
          triggerHaptic('tick');
        }}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-[#345d96] bg-[#040d1a]/92 backdrop-blur-md px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85),0_0_0_1px_rgba(102,163,255,0.2)] transition-all hover:border-[#60a5fa] hover:bg-[#091c36] cursor-pointer"
      >
        <SlidersHorizontal size={15} aria-hidden="true" className="text-[#60a5fa] shrink-0" />
        <span className="inline">Studio</span>
      </button>
    </aside>
  );
}
