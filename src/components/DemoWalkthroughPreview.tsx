import React, { useEffect, useState } from 'react';
import { Check, Pause, Play, Search } from 'lucide-react';
import { useSensory } from '../sensory/SensoryEngine';

/**
 * Lightweight, zero-buffering animated UI walkthrough previews for the
 * Commercial and Municipal demonstration cards on the homepage.
 * Respects prefers-reduced-motion and provides an explicit Play/Pause control.
 */
export function DemoWalkthroughPreview({ variant }: { variant: 'commercial' | 'municipal' }) {
  const { reducedMotion } = useSensory();
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useState(0);

  const totalSteps = variant === 'commercial' ? 4 : 3;
  const shouldAnimate = !reducedMotion && !paused;

  useEffect(() => {
    if (!shouldAnimate) return;
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % totalSteps);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [shouldAnimate, totalSteps]);

  if (variant === 'commercial') {
    const steps = [
      { label: '1 · Appliance', value: 'Washer', detail: 'Select equipment category' },
      { label: '2 · Issue list', value: 'Not draining', detail: 'Conditional options updated' },
      { label: '3 · Window', value: 'Tue · 9am–12pm', detail: 'Preferred arrival selected' },
      { label: '4 · Review', value: 'Ready to send', detail: 'Validated before submission' },
    ];
    const current = steps[step];
    return (
      <div className="client-preview-surface mt-4 rounded-lg border border-[var(--service-border)] bg-white overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-[#E6E1D6] bg-[#FAF8F4] px-3.5 py-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-[#C9C2B3]" />
            <span className="h-2 w-2 rounded-full bg-[#C9C2B3]" />
            <span className="h-2 w-2 rounded-full bg-[#C9C2B3]" />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.05em] text-[#5C5649]">
            Walkthrough · Step {step + 1} of 4
          </span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused || reducedMotion ? 'Play walkthrough preview' : 'Pause walkthrough preview'}
            className="inline-flex h-6 w-6 items-center justify-center rounded text-[#4A463E] hover:bg-[#ECE7DD] cursor-pointer"
          >
            {paused || reducedMotion ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
          </button>
        </div>
        <div className="p-3.5 space-y-3">
          <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
            {steps.map((s, idx) => (
              <div
                key={s.label}
                className={`h-1.5 rounded-full transition-colors duration-300 ${
                  idx <= step ? 'bg-[var(--primary)]' : 'bg-[#E6E1D6]'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 rounded-md border border-[#E6E1D6] bg-[#FCFBF8] px-3.5 py-2.5 text-sm">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.04em] text-[#5C5649]">{current.label}</p>
              <p className="font-semibold text-[var(--text)] truncate">{current.value}</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded bg-[#EDF3FF] px-2 py-1 text-[11px] font-medium text-[var(--primary)] whitespace-nowrap shrink-0">
              <Check size={12} aria-hidden="true" />
              {step === 3 ? 'Verified' : 'Next'}
            </span>
          </div>
          <p className="text-xs text-[#5C5649]">{current.detail}</p>
        </div>
      </div>
    );
  }

  const query = step === 0 ? 'side' : 'sidewalk';
  return (
    <div className="client-preview-surface mt-4 rounded-lg border border-[var(--municipal-border)] bg-white overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--municipal-border)] bg-[#F2F7F6] px-3.5 py-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--municipal-accent)]">
          Public record search preview
        </span>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused || reducedMotion ? 'Play search preview' : 'Pause search preview'}
          className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--municipal-accent)] hover:bg-[#E1ECE9] cursor-pointer"
        >
          {paused || reducedMotion ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
        </button>
      </div>
      <div className="p-3.5 space-y-2.5">
        <div className="flex items-center gap-2 rounded-md border border-[var(--municipal-border)] bg-[#FAFDFC] px-3 py-1.5 text-xs text-[var(--text)]">
          <Search size={13} className="shrink-0 text-[var(--municipal-accent)]" aria-hidden="true" />
          <span className="font-mono">{query}</span>
          {shouldAnimate && (
            <span className="inline-block h-3.5 w-[1.5px] bg-[var(--municipal-accent)] animate-pulse" aria-hidden="true" />
          )}
        </div>
        <div
          className={`rounded-md border px-3 py-2 text-xs transition-all duration-300 ${
            step >= 1
              ? 'border-[var(--municipal-accent)]/40 bg-[#F4F9F8]'
              : 'border-[var(--municipal-border)] bg-white'
          }`}
        >
          <p className="font-semibold text-[var(--text)]">October 8, 2026 · Council Room</p>
          <p className="text-[var(--secondary)] mt-0.5 leading-snug">
            Elm Street sidewalk repairs — {step === 2 ? 'HTML agenda & minutes linked' : 'matching notice found'}.
          </p>
        </div>
      </div>
    </div>
  );
}
