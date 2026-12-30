import { rememberInterface } from '../lib/preferences';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_THEME_MODE,
  HAPTIC_PATTERNS,
  getGreenvilleHour,
  getSkyProfile,
  resolveInitialTheme,
  type HapticKind,
  type SkyProfile,
  type ThemeMode,
} from './sensoryCore';

interface SensoryContextValue {
  audioEnabled: boolean;
  setAudioEnabled: (next: boolean) => void;
  toggleAudio: () => void;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  skyProfile: SkyProfile;
  specView: boolean;
  setSpecView: (next: boolean) => void;
  toggleSpecView: () => void;
  tabXRay: boolean;
  setTabXRay: (next: boolean) => void;
  rainEnabled: boolean;
  setRainEnabled: (next: boolean) => void;
  commandOpen: boolean;
  setCommandOpen: (next: boolean) => void;
  dossierOpen: boolean;
  setDossierOpen: (next: boolean) => void;
  controlsOpen: boolean;
  setControlsOpen: (next: boolean) => void;
  reducedMotion: boolean;
  // Tactile feedback methods (safe no-ops when muted or reduced-motion active)
  triggerHaptic: (kind: HapticKind) => void;
  playClick: (pan?: number) => void;
  playToggle: (pan?: number) => void;
  playStepChime: (step: number, pan?: number) => void;
  playResetSweep: () => void;
  playKeyTick: (pan?: number) => void;
  playMicroTick: (pan?: number) => void;
  playSonarPing: () => void;
  playPaperFeed: () => void;
  playFailoverHum: () => void;
  playHoldPulse: (progress: number) => void;
  primeAudio: () => void;
  playGateUnlockSwoosh: () => void;
}

const DEFAULT_SKY = getSkyProfile(18);

const SensoryContext = createContext<SensoryContextValue | null>(null);

interface AudioGraph {
  ctx: AudioContext;
  masterGain: GainNode;
  noiseBuffer: AudioBuffer;
}

function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const length = ctx.sampleRate * 1;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    // Short filtered noise source used exclusively for the one-shot paper-feed cue
    data[i] = (last + 0.04 * white) / 1.04;
    last = data[i];
    data[i] *= 2.4;
  }
  return buffer;
}

function initAudioGraph(): AudioGraph | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.0001;
  masterGain.connect(ctx.destination);

  // Zero continuous oscillators, drones, or background noise loops.
  const noiseBuffer = createNoiseBuffer(ctx);

  return {
    ctx,
    masterGain,
    noiseBuffer,
  };
}

export function SensoryProvider({ children }: { children: React.ReactNode }) {
  // Audio ALWAYS starts muted by default per strict WCAG accessibility guidelines
  const [audioEnabled, setAudioEnabledState] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>(DEFAULT_THEME_MODE);
  const [specView, setSpecView] = useState(false);
  const [tabXRay, setTabXRay] = useState(false);
  const [rainEnabled, setRainEnabled] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  // The sky label is only rendered inside the closed studio. Avoid a second tree-wide update on mount.
  const [skyProfile] = useState<SkyProfile>(() =>
    typeof window === 'undefined' ? DEFAULT_SKY : getSkyProfile(getGreenvilleHour()),
  );

  const audioRef = useRef<AudioGraph | null>(null);
  const audioEnabledRef = useRef(false);
  audioEnabledRef.current = audioEnabled;
  const reducedMotionRef = useRef(false);
  reducedMotionRef.current = reducedMotion;
  const themeModeRef = useRef<ThemeMode>(themeMode);
  themeModeRef.current = themeMode;

  const [themeHydrated, setThemeHydrated] = useState(false);

  // Detect prefers-reduced-motion, restore saved appearance mode & sync Greenville sky temperature
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const remember = rememberInterface();
      const savedTheme = remember ? window.localStorage.getItem('fyter-theme-mode') : null;
      const resolved = resolveInitialTheme(savedTheme, remember);
      setThemeMode(resolved);
    } catch {
      setThemeMode(DEFAULT_THEME_MODE);
    } finally {
      setThemeHydrated(true);
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener?.('change', syncMotion);
    return () => mq.removeEventListener?.('change', syncMotion);
  }, []);

  // Apply root data attributes, theme-color meta & sky temperature variables
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!themeHydrated) return;
    const root = document.documentElement;
    root.dataset.theme = themeMode;
    root.classList.toggle('dark', themeMode !== 'civic-paper');
    root.dataset.sky = skyProfile.phase;
    root.dataset.specView = specView ? 'true' : 'false';
    root.dataset.rain = rainEnabled && themeMode !== 'civic-paper' && !reducedMotion ? 'true' : 'false';
    root.style.setProperty('--sky-glow', skyProfile.ambientGlow);
    root.style.setProperty('--sky-accent', skyProfile.accentTint);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', themeMode === 'civic-paper' ? '#ffffff' : '#071B3A');
    }
  }, [themeMode, themeHydrated, skyProfile, specView, rainEnabled, reducedMotion]);

  // Persist chosen appearance mode cleanly (only after hydration so saved dark themes are never overwritten on mount)
  useEffect(() => {
    if (typeof window === 'undefined' || !themeHydrated) return;
    try {
      if (rememberInterface()) window.localStorage.setItem('fyter-theme-mode', themeMode);
    } catch {
      // Ignore storage access errors
    }
  }, [themeMode, themeHydrated]);

  // Ensure AudioContext resumes/fades cleanly strictly on user toggle (zero background hum)
  const setAudioEnabled = useCallback((next: boolean) => {
    setAudioEnabledState(next);
    if (typeof window === 'undefined') return;
    if (next) {
      if (!audioRef.current) {
        audioRef.current = initAudioGraph();
      }
      const graph = audioRef.current;
      if (graph) {
        if (graph.ctx.state === 'suspended') {
          void graph.ctx.resume();
        }
        const now = graph.ctx.currentTime;
        graph.masterGain.gain.cancelScheduledValues(now);
        graph.masterGain.gain.setTargetAtTime(0.65, now, 0.08);
      }
    } else if (audioRef.current) {
      const graph = audioRef.current;
      const now = graph.ctx.currentTime;
      graph.masterGain.gain.cancelScheduledValues(now);
      graph.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
    }
  }, []);

  const toggleAudio = useCallback(() => {
    setAudioEnabled(!audioEnabledRef.current);
  }, [setAudioEnabled]);

  const toggleSpecView = useCallback(() => {
    setSpecView((prev) => !prev);
  }, []);

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        void audioRef.current.ctx.close().catch(() => undefined);
        audioRef.current = null;
      }
    };
  }, []);

  // Global keyboard shortcuts: Shift+B (Spec View) & Cmd/Ctrl+K (Command Palette)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isEditable = tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(target?.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }

      if (!isEditable && event.shiftKey && !event.metaKey && !event.ctrlKey && !event.altKey && event.key.toLowerCase() === 'b') {
        event.preventDefault();
        setSpecView((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // GPU-accelerated Sapphire Edge-Light Cursor Shader (--mouse-x, --mouse-y)
  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion || themeMode === 'civic-paper') return;
    let raf = 0;
    let lastEvent: PointerEvent | null = null;

    const flush = () => {
      raf = 0;
      const ev = lastEvent;
      if (!ev) return;
      document.documentElement.style.setProperty('--cursor-x', `${ev.clientX}px`);
      document.documentElement.style.setProperty('--cursor-y', `${ev.clientY}px`);
      const target = (ev.target as HTMLElement | null)?.closest('.surface-dark, .glass-edge') as HTMLElement | null;
      if (target) {
        const rect = target.getBoundingClientRect();
        target.style.setProperty('--mouse-x', `${ev.clientX - rect.left}px`);
        target.style.setProperty('--mouse-y', `${ev.clientY - rect.top}px`);
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      lastEvent = ev;
      if (!raf) raf = window.requestAnimationFrame(flush);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [reducedMotion, themeMode]);

  const triggerHaptic = useCallback((kind: HapticKind) => {
    if (typeof navigator === 'undefined' || reducedMotionRef.current || themeModeRef.current === 'civic-paper') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(HAPTIC_PATTERNS[kind]);
      } catch {
        // Ignore browsers blocking vibrate before interaction
      }
    }
  }, []);

  const connectPanner = useCallback((graph: AudioGraph, pan: number) => {
    if (typeof graph.ctx.createStereoPanner === 'function') {
      const panner = graph.ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      panner.connect(graph.masterGain);
      return panner;
    }
    return graph.masterGain;
  }, []);

  const playTone = useCallback(
    (opts: { freq: number; endFreq?: number; duration: number; type?: OscillatorType; gain: number; pan?: number }) => {
      const graph = audioRef.current;
      if (!graph || !audioEnabledRef.current) return;
      if (graph.ctx.state === 'suspended') void graph.ctx.resume();

      const now = graph.ctx.currentTime;
      const osc = graph.ctx.createOscillator();
      const env = graph.ctx.createGain();
      osc.type = opts.type ?? 'sine';
      osc.frequency.setValueAtTime(opts.freq, now);
      if (opts.endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), now + opts.duration);
      }

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(opts.gain, now + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

      const dest = connectPanner(graph, opts.pan ?? 0);
      osc.connect(env);
      env.connect(dest);
      osc.start(now);
      osc.stop(now + opts.duration + 0.02);
    },
    [connectPanner],
  );

  const playClick = useCallback(
    (pan = 0) => {
      playTone({ freq: 240, endFreq: 95, duration: 0.055, type: 'triangle', gain: 0.14, pan });
    },
    [playTone],
  );

  const playToggle = useCallback(
    (pan = 0) => {
      playTone({ freq: 180, endFreq: 310, duration: 0.07, type: 'sine', gain: 0.12, pan });
    },
    [playTone],
  );

  const playStepChime = useCallback(
    (step: number, pan = -0.25) => {
      const scale = [392, 440, 523.25, 659.25, 783.99];
      const freq = scale[Math.min(scale.length - 1, Math.max(0, step - 1))];
      playTone({ freq, duration: 0.16, type: 'sine', gain: 0.1, pan });
      setTimeout(() => {
        playTone({ freq: freq * 1.25, duration: 0.18, type: 'sine', gain: 0.07, pan });
      }, 55);
    },
    [playTone],
  );

  const playResetSweep = useCallback(() => {
    playTone({ freq: 480, endFreq: 130, duration: 0.19, type: 'triangle', gain: 0.11, pan: -0.25 });
  }, [playTone]);

  const playKeyTick = useCallback(
    (pan = 0.25) => {
      playTone({ freq: 165 + Math.random() * 45, endFreq: 75, duration: 0.032, type: 'triangle', gain: 0.08, pan });
    },
    [playTone],
  );

  const playMicroTick = useCallback(
    (pan = 0) => {
      playTone({ freq: 620, endFreq: 340, duration: 0.022, type: 'sine', gain: 0.055, pan });
    },
    [playTone],
  );

  const playSonarPing = useCallback(() => {
    playTone({ freq: 980, endFreq: 660, duration: 0.28, type: 'sine', gain: 0.09, pan: 0 });
  }, [playTone]);

  const playPaperFeed = useCallback(() => {
    const graph = audioRef.current;
    if (!graph || !audioEnabledRef.current) return;
    if (graph.ctx.state === 'suspended') void graph.ctx.resume();
    const now = graph.ctx.currentTime;
    const src = graph.ctx.createBufferSource();
    src.buffer = graph.noiseBuffer;

    const filter = graph.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + 0.28);
    filter.Q.value = 1.4;

    const env = graph.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.18, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    src.connect(filter);
    filter.connect(env);
    env.connect(graph.masterGain);
    src.start(now);
    src.stop(now + 0.36);
  }, []);

  const playFailoverHum = useCallback(() => {
    // Clean short confirmation chime (zero low-frequency hum or sawtooth buzz)
    playTone({ freq: 392, endFreq: 440, duration: 0.12, type: 'sine', gain: 0.07, pan: 0 });
    setTimeout(() => {
      playTone({ freq: 523.25, endFreq: 659.25, duration: 0.18, type: 'sine', gain: 0.075, pan: 0 });
    }, 180);
  }, [playTone]);

  const playHoldPulse = useCallback(
    (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      playTone({ freq: 220 + clamped * 440, duration: 0.045, type: 'sine', gain: 0.05, pan: 0 });
    },
    [playTone],
  );

  // Unlock Web Audio hardware output synchronously inside a user tap/click (critical for iOS Safari).
  const unlockHardwareOutput = useCallback((ctx: AudioContext) => {
    if (ctx.state !== 'running') {
      void ctx.resume();
    }
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Safe no-op on restricted audio contexts
    }
  }, []);

  // Warm/resume AudioContext synchronously inside a user gesture without producing sound or enabling UI clicks.
  const primeAudio = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (!audioRef.current) {
      audioRef.current = initAudioGraph();
    }
    const graph = audioRef.current;
    if (graph) {
      unlockHardwareOutput(graph.ctx);
    }
  }, [unlockHardwareOutput]);

  // One-shot cinematic technology unlock + stereo vault-door swoosh (zero continuous hum/drone).
  // Uses a dedicated one-shot gain bus so it plays cleanly on gate click even when UI click foley is muted.
  const playGateUnlockSwoosh = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (!audioRef.current) {
      audioRef.current = initAudioGraph();
    }
    const graph = audioRef.current;
    if (!graph) return;
    const { ctx, noiseBuffer } = graph;
    unlockHardwareOutput(ctx);

    // Small lead time prevents mobile audio hardware from clipping the opening bolt-release transient
    const now = ctx.currentTime + 0.015;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.92, now);
    bus.connect(ctx.destination);

    // 1. Magnetic vault bolt release transient (crisp one-shot thud, not a drone)
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(118, now);
    thump.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    thumpGain.gain.setValueAtTime(0.0001, now);
    thumpGain.gain.linearRampToValueAtTime(0.24, now + 0.01);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    thump.connect(thumpGain);
    thumpGain.connect(bus);
    thump.start(now);
    thump.stop(now + 0.19);

    // 2. High-tech dual lock-release chirp
    const chirp = (freq: number, endFreq: number, delay: number, dur: number, vol: number, type: OscillatorType) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + delay + dur);
      env.gain.setValueAtTime(0.0001, now + delay);
      env.gain.linearRampToValueAtTime(vol, now + delay + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      osc.connect(env);
      env.connect(bus);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };
    chirp(740, 1280, 0, 0.085, 0.085, 'sine');
    chirp(1480, 2240, 0.032, 0.08, 0.055, 'triangle');

    // 3. Stereo-panned glass vault swoosh (left & right doors gliding outward)
    const createDoorSwoosh = (panStart: number, panEnd: number) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.6, now + 0.02);
      filter.frequency.setValueAtTime(300, now + 0.02);
      filter.frequency.exponentialRampToValueAtTime(2450, now + 0.34);
      filter.frequency.exponentialRampToValueAtTime(520, now + 0.92);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now + 0.02);
      env.gain.linearRampToValueAtTime(0.28, now + 0.24);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.96);

      src.connect(filter);
      filter.connect(env);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(panStart, now + 0.02);
        panner.pan.linearRampToValueAtTime(panEnd, now + 0.92);
        env.connect(panner);
        panner.connect(bus);
      } else {
        env.connect(bus);
      }

      src.start(now + 0.02);
      src.stop(now + 1.0);
    };
    createDoorSwoosh(-0.22, -0.88);
    createDoorSwoosh(0.22, 0.88);

    // 4. Subtle tonal sapphire glide accompanying the air swoosh
    chirp(220, 660, 0.05, 0.42, 0.045, 'sine');
    chirp(660, 330, 0.42, 0.46, 0.032, 'sine');

    // 5. Crisp crystalline "Online" confirmation fifth handing off into the soundtrack
    chirp(523.25, 523.25, 0.44, 0.48, 0.048, 'sine');
    chirp(783.99, 783.99, 0.49, 0.48, 0.038, 'sine');
  }, []);

  const value = useMemo<SensoryContextValue>(
    () => ({
      audioEnabled,
      setAudioEnabled,
      toggleAudio,
      themeMode,
      setThemeMode,
      skyProfile,
      specView,
      setSpecView,
      toggleSpecView,
      tabXRay,
      setTabXRay,
      rainEnabled,
      setRainEnabled,
      commandOpen,
      setCommandOpen,
      dossierOpen,
      setDossierOpen,
      controlsOpen,
      setControlsOpen,
      reducedMotion,
      triggerHaptic,
      playClick,
      playToggle,
      playStepChime,
      playResetSweep,
      playKeyTick,
      playMicroTick,
      playSonarPing,
      playPaperFeed,
      playFailoverHum,
      playHoldPulse,
      primeAudio,
      playGateUnlockSwoosh,
    }),
    [
      audioEnabled,
      setAudioEnabled,
      toggleAudio,
      themeMode,
      skyProfile,
      specView,
      toggleSpecView,
      tabXRay,
      rainEnabled,
      commandOpen,
      dossierOpen,
      controlsOpen,
      reducedMotion,
      triggerHaptic,
      playClick,
      playToggle,
      playStepChime,
      playResetSweep,
      playKeyTick,
      playMicroTick,
      playSonarPing,
      playPaperFeed,
      playFailoverHum,
      playHoldPulse,
      primeAudio,
      playGateUnlockSwoosh,
    ],
  );

  return <SensoryContext.Provider value={value}>{children}</SensoryContext.Provider>;
}

export function useSensory(): SensoryContextValue {
  const ctx = useContext(SensoryContext);
  if (!ctx) {
    throw new Error('useSensory must be used within SensoryProvider');
  }
  return ctx;
}
