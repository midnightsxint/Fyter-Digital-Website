import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Command,
  Compass,
  FileText,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { useDialog } from '../lib/useDialog';
import { useRouter } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';

interface CommandItem {
  id: string;
  label: string;
  group: string;
  shortcut?: string;
  icon: React.ReactNode;
  run: () => void;
}

/**
 * Frosted-glass Cmd/Ctrl + K Magnetic Command Palette
 * with weighted spring transition, arrow-key scrubbing, and micro-tick foley.
 */
export function CommandPalette() {
  const { navigate } = useRouter();
  const {
    commandOpen,
    setCommandOpen,
    toggleAudio,
    audioEnabled,
    toggleSpecView,
    specView,
    setThemeMode,
    themeMode,
    setTabXRay,
    tabXRay,
    setDossierOpen,
    playMicroTick,
    playClick,
    triggerHaptic,
  } = useSensory();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dialog = useDialog(commandOpen);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = useMemo<CommandItem[]>(
    () => [
      {
        id: 'demo-service',
        label: 'Open Appliance Repair Estimate Demo',
        group: 'Demonstrations',
        icon: <Compass size={16} aria-hidden="true" />,
        run: () => navigate('/demo/service'),
      },
      {
        id: 'demo-municipal',
        label: 'Open Alder Crossing Municipal Portal',
        group: 'Demonstrations',
        icon: <Compass size={16} aria-hidden="true" />,
        run: () => navigate('/demo/municipal?q=sidewalk'),
      },
      {
        id: 'failover-jump',
        label: 'Simulate Infrastructure Failover Stress-Test',
        group: 'Proof Tools',
        icon: <Zap size={16} aria-hidden="true" />,
        run: () => {
          navigate('/');
          setTimeout(() => document.getElementById('failover-stress-test')?.scrollIntoView({ behavior: 'smooth' }), 90);
        },
      },
      {
        id: 'teardown-jump',
        label: 'Run First-Impression Site Teardown',
        group: 'Proof Tools',
        icon: <Sparkles size={16} aria-hidden="true" />,
        run: () => {
          navigate('/');
          setTimeout(() => document.getElementById('site-teardown-tool')?.scrollIntoView({ behavior: 'smooth' }), 90);
        },
      },
      {
        id: 'open-dossier',
        label: 'Open Architectural Spec Sheet & Dossier',
        group: 'Proof Tools',
        icon: <FileText size={16} aria-hidden="true" />,
        run: () => setDossierOpen(true),
      },
      {
        id: 'toggle-spec',
        label: specView ? 'Exit Spec View (Blueprint Grid)' : 'Toggle Spec View (Blueprint Grid)',
        group: 'Studio Engine',
        shortcut: 'Shift+B',
        icon: <Layers size={16} aria-hidden="true" />,
        run: () => toggleSpecView(),
      },
      {
        id: 'toggle-xray',
        label: tabXRay ? 'Disable Tab-Order Focus X-Ray' : 'Enable Tab-Order Focus X-Ray',
        group: 'Studio Engine',
        icon: <ShieldCheck size={16} aria-hidden="true" />,
        run: () => setTabXRay(!tabXRay),
      },
      {
        id: 'toggle-audio',
        label: audioEnabled ? 'Mute UI Click Sounds' : 'Enable UI Click Sounds (Zero Hum)',
        group: 'Studio Engine',
        icon: audioEnabled ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />,
        run: () => toggleAudio(),
      },
      {
        id: 'theme-obsidian',
        label: 'Appearance: Obsidian Blue Hour',
        group: 'Appearance',
        icon: <Sun size={16} aria-hidden="true" />,
        run: () => setThemeMode('obsidian'),
      },
      {
        id: 'theme-twilight',
        label: 'Appearance: Greenville · Reedy River (Liberty Bridge)',
        group: 'Appearance',
        icon: <Sun size={16} aria-hidden="true" />,
        run: () => setThemeMode('greenville-twilight'),
      },
      {
        id: 'theme-blueridge',
        label: 'Appearance: Blue Ridge Mountains',
        group: 'Appearance',
        icon: <Sun size={16} aria-hidden="true" />,
        run: () => setThemeMode('blue-ridge'),
      },
      {
        id: 'theme-retrohouse',
        label: 'Appearance: 90s Deep House (Analog Amber)',
        group: 'Appearance',
        icon: <Sun size={16} aria-hidden="true" />,
        run: () => setThemeMode('retro-house'),
      },
      {
        id: 'theme-civic',
        label: themeMode === 'civic-paper' ? 'Exit Civic Paper Mode' : 'Appearance: Civic Paper / High-Contrast',
        group: 'Appearance',
        icon: <Sun size={16} aria-hidden="true" />,
        run: () => setThemeMode(themeMode === 'civic-paper' ? 'obsidian' : 'civic-paper'),
      },
      {
        id: 'nav-audit',
        label: 'Request a website review',
        group: 'Actions',
        icon: <FileText size={16} aria-hidden="true" />,
        run: () => navigate('/audit'),
      },
      {
        id: 'nav-proposal',
        label: 'Request a Proposal',
        group: 'Actions',
        icon: <FileText size={16} aria-hidden="true" />,
        run: () => navigate('/proposal'),
      },
      {
        id: 'nav-accessibility',
        label: 'Inspect Accessibility Statement',
        group: 'Actions',
        icon: <ShieldCheck size={16} aria-hidden="true" />,
        run: () => navigate('/accessibility'),
      },
    ],
    [navigate, setDossierOpen, specView, toggleSpecView, tabXRay, setTabXRay, audioEnabled, toggleAudio, setThemeMode, themeMode],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => `${c.label} ${c.group}`.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandOpen]);

  useEffect(() => {
    if (!commandOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setCommandOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => {
          const next = (prev + 1) % Math.max(1, filtered.length);
          playMicroTick(0);
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => {
          const next = (prev - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length);
          playMicroTick(0);
          return next;
        });
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        playClick(0);
        triggerHaptic('select');
        const chosen = filtered[selectedIndex];
        setCommandOpen(false);
        chosen.run();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commandOpen, filtered, selectedIndex, setCommandOpen, playMicroTick, playClick, triggerHaptic]);

  if (!commandOpen) return null;

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label="Magnetic command palette"
      className="no-print fixed inset-0 z-[70] flex items-start justify-center bg-[#030a14]/72 backdrop-blur-sm pt-[12vh] px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setCommandOpen(false);
      }}
    >
      <div className="w-full max-w-xl flex flex-col max-h-[82dvh] overflow-hidden rounded-2xl border border-[#2c5286] bg-[#071426]/96 text-white shadow-[0_32px_80px_-20px_rgba(0,0,0,0.9)]">
        <div className="flex items-center gap-3 border-b border-[var(--ink-border)] px-4 py-3.5">
          <Search size={18} aria-hidden="true" className="text-[#60a5fa] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
              playMicroTick(0);
            }}
            placeholder="Jump to demo, toggle Spec View, run diagnostic…"
            aria-label="Search commands"
            className="flex-1 bg-transparent text-sm text-white placeholder-[#8da9cd] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            aria-label="Close command palette"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#b8cde6] hover:bg-[#102542] hover:text-white cursor-pointer"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <ul className="flex-1 min-h-0 overflow-y-auto overscroll-contain py-2 divide-y divide-[#132946]/60" role="listbox">
          {filtered.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-[#9eb6d4]">No matching commands.</li>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <li key={item.id} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => {
                      playClick(0);
                      triggerHaptic('select');
                      setCommandOpen(false);
                      item.run();
                    }}
                    className={`relative flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                      active ? 'bg-[#102a52] text-white' : 'text-[#cad9ec] hover:bg-[#0d213d]'
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1 bottom-1 w-[3px] rounded-r bg-[#60a5fa]"
                      />
                    )}
                    <span className="flex items-center gap-3 min-w-0">
                      <span className={active ? 'text-[#60a5fa]' : 'text-[#7b99bd]'}>{item.icon}</span>
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0 text-[11px] font-mono text-[#8fb4df]">
                      {item.shortcut && (
                        <kbd className="rounded border border-[#2c5286] px-1.5 py-0.5 text-[10px]">
                          {item.shortcut}
                        </kbd>
                      )}
                      <span className="hidden sm:inline">{item.group}</span>
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-[var(--ink-border)] bg-[#040d1a] px-4 py-2 text-[11px] font-mono text-[#8fb4df]">
          <span className="flex items-center gap-1.5">
            <Command size={12} aria-hidden="true" /> Use arrows + Enter to launch
          </span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
