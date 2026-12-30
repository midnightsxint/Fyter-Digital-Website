import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ChevronDown,
  ExternalLink,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  SOUNDTRACK_TRACKS,
  buildYouTubeEmbedUrl,
  getNextTrackIndex,
} from '../config/soundtrack';
import { useSensory } from '../sensory/SensoryEngine';

/**
 * Event dispatched when the FYTER vault gates unlock so soundtrack playback
 * starts synchronously inside the visitor's click gesture.
 */
export const START_SOUNDTRACK_EVENT = 'fyter:start-soundtrack';
export const PREWARM_SOUNDTRACK_EVENT = 'fyter:prewarm-soundtrack';
export const CANCEL_SOUNDTRACK_EVENT = 'fyter:cancel-soundtrack';

let prewarmRequested = false;

export function armSoundtrackPrewarm() {
  if (typeof window === 'undefined') return;
  prewarmRequested = true;
  window.dispatchEvent(new CustomEvent(PREWARM_SOUNDTRACK_EVENT));
}

export function cancelSoundtrackPrewarm() {
  if (typeof window === 'undefined') return;
  prewarmRequested = false;
  window.dispatchEvent(new CustomEvent(CANCEL_SOUNDTRACK_EVENT));
}

export function triggerSoundtrackStart(options: { openPanel?: boolean } = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(START_SOUNDTRACK_EVENT, { detail: options }));
}

const YOUTUBE_ORIGIN = 'https://www.youtube-nocookie.com';

/**
 * Persistent obsidian-and-blue site soundtrack dock.
 *
 * Mobile & Desktop Autoplay Architecture:
 * - Pre-warms the hidden youtube-nocookie iframe muted (autoplay=0) while the
 *   opening vault gate is visible, so the player JS is already initialized when
 *   the visitor clicks/taps "Click to Enter · Sound On".
 * - Passes window.location.origin so YouTube accepts cross-origin postMessage
 *   commands (unMute, setVolume, playVideo) synchronously inside the tap gesture.
 * - Never auto-opens the drawer; playback runs silently in the minimized dock
 *   with live equalizer bars on both mobile and desktop.
 * - Tracks real YouTube playerState via postMessage; if a strict mobile browser
 *   still suppresses the first IPC command, silently retries on the next tap.
 * - Unmounts completely on "Enter silently" or Stop.
 */
export function SoundtrackPlayer() {
  const { themeMode } = useSensory();
  const [isPrewarmed, setIsPrewarmed] = useState(false);
  const [hasActivated, setHasActivated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [embedNonce, setEmbedNonce] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const themeMatchedIndex = themeMode === 'retro-house'
    ? SOUNDTRACK_TRACKS.findIndex((t) => t.id === 'denz1000-deep-house-90s')
    : -1;

  // Store initial iframe options per mount so toggling mute/play never reloads the iframe
  const [iframeInit, setIframeInit] = useState<{ autoplay: boolean; muted: boolean }>({
    autoplay: false,
    muted: true,
  });

  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const panelWrapperRef = useRef<HTMLDivElement>(null);
  const iframeReadyRef = useRef(false);
  const pendingPlayRef = useRef(false);
  const verifiedPlayingRef = useRef(false);
  const retryTimersRef = useRef<number[]>([]);

  const activeTrack = SOUNDTRACK_TRACKS[trackIndex] ?? SOUNDTRACK_TRACKS[0];
  const iframeMounted = isPrewarmed || hasActivated;

  const clientOrigin =
    typeof window !== 'undefined' && /^https?:\/\//.test(window.location.origin)
      ? window.location.origin
      : undefined;

  // Built once per track/session mount — never rebuilt on mute toggle
  const embedUrl = iframeMounted
    ? buildYouTubeEmbedUrl(activeTrack.youtubeId, {
        autoplay: iframeInit.autoplay,
        loop: true,
        muted: iframeInit.muted,
        origin: clientOrigin,
      })
    : null;

  const clearRetryTimers = () => {
    for (const id of retryTimersRef.current) {
      window.clearTimeout(id);
    }
    retryTimersRef.current = [];
  };

  const sendPlayerCommand = (func: 'playVideo' | 'pauseVideo' | 'mute' | 'unMute' | 'setVolume', args: unknown[] = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(JSON.stringify({ event: 'command', func, args }), YOUTUBE_ORIGIN);
    } catch {
      // Ignore cross-origin edge cases
    }
  };

  const sendListeningHandshake = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(
        JSON.stringify({ event: 'listening', id: 'fyter-soundtrack', channel: 'widget' }),
        YOUTUBE_ORIGIN,
      );
    } catch {
      // Ignore cross-origin edge cases
    }
  };

  const fireUnmutedPlayCommands = () => {
    sendListeningHandshake();
    sendPlayerCommand('unMute');
    sendPlayerCommand('setVolume', [100]);
    sendPlayerCommand('playVideo');
  };

  const schedulePlayRetries = () => {
    clearRetryTimers();
    for (const delay of [140, 420, 900, 1600]) {
      retryTimersRef.current.push(
        window.setTimeout(() => {
          if (pendingPlayRef.current && !verifiedPlayingRef.current && stateRef.current.isPlaying && !stateRef.current.isMuted) {
            fireUnmutedPlayCommands();
          }
        }, delay),
      );
    }
  };

  // Sync inert attribute on minimized active player so keyboard/AT users never tab into hidden iframe controls
  useEffect(() => {
    const el = panelWrapperRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (!el) return;
    el.inert = !isOpen;
  }, [iframeMounted, isOpen]);

  const stateRef = useRef({ isPrewarmed, hasActivated, isPlaying, isMuted, activeTrack, iframeInit });
  stateRef.current = { isPrewarmed, hasActivated, isPlaying, isMuted, activeTrack, iframeInit };

  // Clean up retry timers on unmount
  useEffect(() => clearRetryTimers, []);

  // Listen for YouTube player readiness & playback state messages
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== YOUTUBE_ORIGIN) return;
      if (!event.data || typeof event.data !== 'string') return;
      let payload: { event?: string; info?: number | { playerState?: number } };
      try {
        payload = JSON.parse(event.data);
      } catch {
        return;
      }

      if (payload.event === 'onReady' || payload.event === 'initialDelivery') {
        iframeReadyRef.current = true;
        if (pendingPlayRef.current && !stateRef.current.isMuted) {
          fireUnmutedPlayCommands();
        }
      }

      const playerState =
        payload.event === 'onStateChange' && typeof payload.info === 'number'
          ? payload.info
          : payload.event === 'infoDelivery' && payload.info && typeof payload.info === 'object'
            ? payload.info.playerState
            : undefined;

      if (playerState === 1) {
        // Playing confirmed by YouTube
        verifiedPlayingRef.current = true;
        pendingPlayRef.current = false;
        clearRetryTimers();
        setIsPlaying(true);
      } else if (playerState === 2 && !pendingPlayRef.current) {
        verifiedPlayingRef.current = false;
      } else if ((playerState === -1 || playerState === 5) && pendingPlayRef.current && !stateRef.current.isMuted) {
        // Unstarted / cued while play is requested — push command again
        fireUnmutedPlayCommands();
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Silent one-shot retry on next real user gesture if a strict mobile browser kept the song blocked
  useEffect(() => {
    if (!hasActivated || !isPlaying || isMuted) return;
    const onNextGesture = () => {
      if (pendingPlayRef.current && !verifiedPlayingRef.current) {
        fireUnmutedPlayCommands();
      }
    };
    document.addEventListener('touchend', onNextGesture, { passive: true });
    document.addEventListener('click', onNextGesture, { passive: true });
    return () => {
      document.removeEventListener('touchend', onNextGesture);
      document.removeEventListener('click', onNextGesture);
    };
  }, [hasActivated, isPlaying, isMuted]);

  // Listen for vault-gate prewarm, cancel, and start events
  useEffect(() => {
    const onPrewarm = () => {
      const cur = stateRef.current;
      if (cur.hasActivated || cur.isPrewarmed) return;
      iframeReadyRef.current = false;
      pendingPlayRef.current = false;
      verifiedPlayingRef.current = false;
      setIframeInit({ autoplay: false, muted: true });
      setIsPrewarmed(true);
    };

    const onCancel = () => {
      clearRetryTimers();
      pendingPlayRef.current = false;
      verifiedPlayingRef.current = false;
      iframeReadyRef.current = false;
      if (!stateRef.current.hasActivated) {
        setIsPrewarmed(false);
      }
    };

    const onStartSoundtrack = (event: Event) => {
      const detail = (event as CustomEvent<{ openPanel?: boolean }>).detail;
      const shouldOpen = detail?.openPanel === true;
      const cur = stateRef.current;

      pendingPlayRef.current = true;
      verifiedPlayingRef.current = false;

      if (!cur.hasActivated) {
        setHasActivated(true);
        setIsPlaying(true);
        setIsMuted(false);
        if (shouldOpen) setIsOpen(true);

        if (cur.isPrewarmed && iframeRef.current?.contentWindow) {
          // Hot path: iframe is ALREADY in the DOM — trigger unmuted playback synchronously in this tap gesture!
          fireUnmutedPlayCommands();
          schedulePlayRetries();
        } else {
          // Fallback: mount immediately with autoplay=1 unmuted inside the user gesture
          iframeReadyRef.current = false;
          setIframeInit({ autoplay: true, muted: false });
          setIsPrewarmed(true);
          schedulePlayRetries();
        }

        setAnnouncement(`Now playing ${cur.activeTrack.title} by ${cur.activeTrack.artist}.`);
        return;
      }

      if (cur.isMuted) {
        setIsMuted(false);
      }
      setIsPlaying(true);
      fireUnmutedPlayCommands();
      schedulePlayRetries();
      if (shouldOpen) setIsOpen(true);
      setAnnouncement(`Now playing ${cur.activeTrack.title}.`);
    };

    window.addEventListener(PREWARM_SOUNDTRACK_EVENT, onPrewarm);
    window.addEventListener(CANCEL_SOUNDTRACK_EVENT, onCancel);
    window.addEventListener(START_SOUNDTRACK_EVENT, onStartSoundtrack);

    // Pick up prewarm dispatched before SoundtrackPlayer finished mounting (e.g. from FyterUnveil)
    if (prewarmRequested) {
      onPrewarm();
    }

    return () => {
      window.removeEventListener(PREWARM_SOUNDTRACK_EVENT, onPrewarm);
      window.removeEventListener(CANCEL_SOUNDTRACK_EVENT, onCancel);
      window.removeEventListener(START_SOUNDTRACK_EVENT, onStartSoundtrack);
    };
  }, []);

  const handleIframeLoad = () => {
    sendListeningHandshake();
    if (pendingPlayRef.current && stateRef.current.isPlaying && !stateRef.current.isMuted) {
      fireUnmutedPlayCommands();
      schedulePlayRetries();
    }
  };

  // Close/minimize drawer on Escape and return focus to toggle trigger
  useEffect(() => {
    if (!isOpen) return;
    panelWrapperRef.current?.querySelector<HTMLButtonElement>('button')?.focus({preventScroll:true});
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const handleToggleOpen = () => {
    if (!hasActivated) {
      pendingPlayRef.current = true;
      verifiedPlayingRef.current = false;
      setHasActivated(true);
      setIsPlaying(true);
      setIsMuted(false);
      setIsOpen(true);
      if (isPrewarmed && iframeRef.current?.contentWindow) {
        fireUnmutedPlayCommands();
      } else {
        setIframeInit({ autoplay: true, muted: false });
        setIsPrewarmed(true);
      }
      schedulePlayRetries();
      setAnnouncement(`Playing ${activeTrack.title} by ${activeTrack.artist}.`);
      return;
    }
    setIsOpen((prev) => !prev);
  };

  const handleSelectTrack = (index: number) => {
    pendingPlayRef.current = true;
    verifiedPlayingRef.current = false;
    iframeReadyRef.current = false;
    setTrackIndex(index);
    setEmbedNonce((n) => n + 1);
    setIframeInit({ autoplay: true, muted: isMuted });
    setHasActivated(true);
    setIsPrewarmed(true);
    setIsPlaying(true);
    schedulePlayRetries();
    const chosen = SOUNDTRACK_TRACKS[index];
    if (chosen) {
      setAnnouncement(`Now playing ${chosen.title} by ${chosen.artist}.`);
    }
  };

  const handleStep = (delta: 1 | -1) => {
    const next = getNextTrackIndex(trackIndex, SOUNDTRACK_TRACKS.length, delta);
    handleSelectTrack(next);
  };

  const handlePlayPause = () => {
    if (!hasActivated) {
      handleToggleOpen();
      return;
    }
    if (isPlaying) {
      pendingPlayRef.current = false;
      verifiedPlayingRef.current = false;
      clearRetryTimers();
      sendPlayerCommand('pauseVideo');
      setIsPlaying(false);
      setAnnouncement(`Paused ${activeTrack.title}.`);
    } else {
      pendingPlayRef.current = true;
      setIsPlaying(true);
      if (isMuted) {
        setIsMuted(false);
      }
      fireUnmutedPlayCommands();
      schedulePlayRetries();
      setAnnouncement(`Resumed ${activeTrack.title}.`);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (hasActivated) {
      sendPlayerCommand(nextMuted ? 'mute' : 'unMute');
      if (!nextMuted && isPlaying) {
        sendPlayerCommand('setVolume', [100]);
      }
    }
    setAnnouncement(nextMuted ? 'Soundtrack muted.' : 'Soundtrack unmuted.');
  };

  const handleStopAndClose = () => {
    clearRetryTimers();
    prewarmRequested = false;
    pendingPlayRef.current = false;
    verifiedPlayingRef.current = false;
    iframeReadyRef.current = false;
    setHasActivated(false);
    setIsPrewarmed(false);
    setIsPlaying(false);
    setIsOpen(false);
    setAnnouncement('Soundtrack stopped.');
    triggerRef.current?.focus();
  };

  return (
    <aside
      aria-label="Site soundtrack player"
      className="no-print on-dark pointer-events-auto relative flex flex-col items-end gap-2.5"
    >
      {/* Screen-reader live region for playback state changes */}
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {/* Expandable / persistent player panel (kept genuinely rendered at opacity 0.01 when minimized so mobile WebKit keeps media alive without opening the menu) */}
      {iframeMounted && (
        <div
          ref={panelWrapperRef}
          id={panelId}
          aria-hidden={!isOpen}
          className={
            isOpen
              ? 'fixed bottom-[76px] right-3 max-h-[calc(100dvh-6rem)] overflow-y-auto w-[340px] max-w-[calc(100vw-1.5rem)] rounded-xl border border-[#2c5286] bg-[#040d1a]/96 backdrop-blur-xl text-white shadow-[0_24px_60px_-18px_rgba(0,0,0,0.88),0_0_0_1px_rgba(102,163,255,0.18)]'
              : 'pointer-events-none fixed bottom-0 right-0 z-[-1] h-[200px] w-[200px] overflow-hidden opacity-[0.001]'
          }
        >
          {/* Electric-blue registration hairline */}
          <div
            aria-hidden="true"
            className={isOpen ? 'h-[2px] w-full bg-gradient-to-r from-[#155eef] via-[#66a3ff] to-[#155eef]' : 'hidden'}
          />

          {/* Header bar */}
          <div className={isOpen ? 'flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--ink-border)]' : 'hidden'}>
            <div className="min-w-0">
              <p className="figure-label-dark leading-none">Site soundtrack</p>
              <p className="text-sm font-bold text-white truncate mt-1">{activeTrack.title}</p>
              <p className="text-xs text-[#b5cae6] truncate">{activeTrack.artist}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Minimize soundtrack player (keeps playing)"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#c6d6eb] hover:text-white hover:bg-[#102542] cursor-pointer"
              >
                <ChevronDown size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleStopAndClose}
                aria-label="Stop and close soundtrack player"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#c6d6eb] hover:text-white hover:bg-[#3a1f28] cursor-pointer"
              >
                <Square size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Privacy-enhanced YouTube embed (visible when expanded; kept 200x200 behind page when minimized for mobile autoplay) */}
          <div className={isOpen ? 'bg-black aspect-video w-full border-b border-[var(--ink-border)]' : 'h-[200px] w-[200px] bg-transparent'}>
            {embedUrl && (
              <iframe
                id="fyter-soundtrack"
                key={`${activeTrack.youtubeId}-${embedNonce}`}
                ref={iframeRef}
                src={embedUrl}
                onLoad={handleIframeLoad}
                title={`${activeTrack.title} by ${activeTrack.artist} — YouTube soundtrack`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                className="h-full w-full border-0"
              />
            )}
          </div>

          {/* Transport controls */}
          <div className={isOpen ? 'flex items-center justify-between gap-2 px-4 py-2.5 bg-[#061326] border-b border-[var(--ink-border)]' : 'hidden'}>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous track"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#d4e2f4] hover:text-white hover:bg-[#122b4e] cursor-pointer"
              >
                <SkipBack size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handlePlayPause}
                aria-label={isPlaying ? 'Pause track' : 'Play track'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[var(--primary)] text-white hover:bg-[#1e6af7] cursor-pointer"
              >
                {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next track"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#d4e2f4] hover:text-white hover:bg-[#122b4e] cursor-pointer"
              >
                <SkipForward size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Unmute soundtrack' : 'Mute soundtrack'}
                aria-pressed={isMuted}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#d4e2f4] hover:text-white hover:bg-[#122b4e] cursor-pointer"
              >
                {isMuted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
              </button>
              <a
                href={activeTrack.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${activeTrack.title} on YouTube`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#c6d6eb] hover:text-white hover:bg-[#122b4e]"
              >
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Theme-matched soundtrack cue (non-autoplaying) */}
          {isOpen && themeMatchedIndex >= 0 && trackIndex !== themeMatchedIndex && (
            <button
              type="button"
              onClick={() => handleSelectTrack(themeMatchedIndex)}
              className="w-full px-4 py-2 text-left text-[11px] font-medium bg-[#2a1c08] text-[#fcd384] border-b border-[#5c3d10] hover:bg-[#3a260a] flex items-center justify-between gap-2 cursor-pointer"
            >
              <span>Theme match: <strong>Deep House + 90s Combo</strong></span>
              <span className="font-mono uppercase tracking-[0.05em]">Play →</span>
            </button>
          )}

          {/* Playlist track selector */}
          <ul className={isOpen ? 'divide-y divide-[var(--ink-border)] max-h-40 overflow-y-auto' : 'hidden'} aria-label="Soundtrack playlist">
            {SOUNDTRACK_TRACKS.map((track, idx) => {
              const selected = idx === trackIndex;
              const isThemeMatch = idx === themeMatchedIndex;
              return (
                <li key={track.id}>
                  <button
                    type="button"
                    aria-current={selected ? 'true' : undefined}
                    onClick={() => handleSelectTrack(idx)}
                    className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#0e2647] text-white'
                        : 'text-[#cad9ec] hover:bg-[#0b1f3b] hover:text-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold truncate">{track.title}</span>
                      <span className="block text-[11px] text-[#9eb6d4] truncate">
                        {track.artist}{isThemeMatch ? ' · Theme match' : ''}
                      </span>
                    </div>
                    <span className={`font-mono text-[10px] shrink-0 ${isThemeMatch ? 'text-[#fcd384]' : 'text-[#82b5ff]'}`}>
                      {selected && isPlaying ? 'NOW' : String(idx + 1).padStart(2, '0')}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className={isOpen ? 'px-4 py-2 text-[10px] text-[#9eb6d4] bg-[#030a14] border-t border-[var(--ink-border)]' : 'hidden'}>
            Streams from YouTube (privacy-enhanced mode) only when played.
          </p>
        </div>
      )}

      {/* Compact floating obsidian control button */}
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggleOpen}
        aria-expanded={isOpen}
        aria-controls={hasActivated ? panelId : undefined}
        aria-label={
          hasActivated
            ? isOpen
              ? 'Collapse soundtrack player'
              : `Open soundtrack player — ${activeTrack.title}`
            : 'Play FYTER Digital soundtrack'
        }
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2.5 rounded-full border border-[#345d96] bg-[#040d1a]/92 backdrop-blur-md px-3 sm:px-4 py-2 text-sm font-semibold text-white shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85),0_0_0_1px_rgba(102,163,255,0.2)] transition-all hover:border-[#66a3ff] hover:bg-[#091c36] cursor-pointer"
      >
        {hasActivated && isPlaying && !isMuted ? (
          <span className="eq-bars" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        ) : (
          <Music2 size={16} aria-hidden="true" className="text-[#66a3ff] shrink-0" />
        )}
        <span className="inline max-w-[108px] sm:max-w-[160px] truncate text-xs sm:text-sm">
          {hasActivated ? activeTrack.title : 'Soundtrack'}
        </span>
      </button>
    </aside>
  );
}
