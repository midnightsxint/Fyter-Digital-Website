import React, { useState } from 'react';
import { MunicipalSearchPreviewWidget, ServiceEstimatePreviewWidget } from './DemoWidgets';
import { useSensory } from '../sensory/SensoryEngine';

/**
 * Framed interactive example shown in the obsidian Home hero.
 * Switches between Business and Community on deliberate click only.
 */
export function HeroInteractiveExample() {
  const [mode, setMode] = useState<'business' | 'community'>('business');
  const { playToggle, triggerHaptic } = useSensory();

  return (
    <div className="rounded-xl border border-[#2c4e7c] bg-[var(--paper)] text-[var(--text)] overflow-hidden shadow-[0_28px_70px_-24px_rgba(0,0,0,0.82),0_0_0_1px_rgba(102,163,255,0.18)]">
      {/* Electric-blue top registration hairline */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#155eef] via-[#66a3ff] to-[#155eef]"
      />

      {/* Slim caption rail with deliberate Business / Community toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] bg-[#f4f7fc] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[var(--primary)]" aria-hidden="true" />
          <span className="figure-label text-[var(--text)]">Interactive example</span>
        </div>

        <div
          role="group"
          aria-label="Choose interactive example path"
          className="inline-flex rounded-md border border-[var(--control-border)] bg-[var(--paper)] p-0.5"
        >
          <button
            type="button"
            aria-pressed={mode === 'business'}
            onClick={() => {
              setMode('business');
              playToggle(-0.25);
              triggerHaptic('select');
            }}
            className={`min-h-[36px] rounded px-3 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'business'
                ? 'bg-[var(--obsidian)] text-white'
                : 'text-[var(--text)] hover:bg-[var(--wash)]'
            }`}
          >
            Business
          </button>
          <button
            type="button"
            aria-pressed={mode === 'community'}
            onClick={() => {
              setMode('community');
              playToggle(0.25);
              triggerHaptic('select');
            }}
            className={`min-h-[36px] rounded px-3 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'community'
                ? 'bg-[var(--municipal-accent)] text-white'
                : 'text-[var(--text)] hover:bg-[var(--wash)]'
            }`}
          >
            Community
          </button>
        </div>
      </div>

      {/* Live HTML/CSS interactive body */}
      <div className="p-4 sm:p-6">
        {mode === 'business' ? (
          <div>
            <p className="text-xs font-medium text-[var(--secondary)] mb-3">
              Fictional appliance repair estimate — step 1 of 4
            </p>
            <ServiceEstimatePreviewWidget compact />
          </div>
        ) : (
          <div>
            <p className="text-xs font-medium text-[var(--secondary)] mb-3">
              Fictional Town of Alder Crossing directory search
            </p>
            <MunicipalSearchPreviewWidget maxResults={3} />
          </div>
        )}
      </div>
    </div>
  );
}
