/**
 * Curated ambient soundtrack playlist supplied by FYTER Digital.
 * Uses privacy-enhanced youtube-nocookie.com embeds loaded ONLY after
 * explicit visitor interaction (no autoplay on initial page load).
 */
export interface SoundtrackTrack {
  readonly id: string;
  readonly youtubeId: string;
  readonly title: string;
  readonly artist: string;
  readonly sourceUrl: string;
}

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

/**
 * Deduplicated playlist preserving the user's supplied order.
 * Note: Video coT-TN5U1V8 was supplied twice; included once here for clean cycling.
 */
export const SOUNDTRACK_TRACKS: readonly SoundtrackTrack[] = [
  {
    id: 'still-love-you-slowed',
    youtubeId: 'coT-TN5U1V8',
    title: 'still love you (Slowed)',
    artist: 'GLM-RST',
    sourceUrl: 'https://youtu.be/coT-TN5U1V8',
  },
  {
    id: 'hector-ct-clothouse',
    youtubeId: 'HjNY9WkcQpg',
    title: 'Hector CT Clothouse',
    artist: 'Hector CT',
    sourceUrl: 'https://youtu.be/HjNY9WkcQpg',
  },
  {
    id: 'denz1000-deep-house-90s',
    youtubeId: 'ib-mMmULPUo',
    title: 'Deep House + 90s Combo',
    artist: 'Denz1000',
    sourceUrl: 'https://youtu.be/ib-mMmULPUo',
  },
] as const;

export function isValidYouTubeId(value: string): boolean {
  return YOUTUBE_ID_PATTERN.test(value);
}

/**
 * Builds a privacy-enhanced YouTube embed URL restricted to youtube-nocookie.com.
 * Returns null if the supplied ID fails strict allowlist validation.
 */
export function buildYouTubeEmbedUrl(
  youtubeId: string,
  options: { autoplay?: boolean; loop?: boolean; muted?: boolean; origin?: string } = {},
): string | null {
  if (!isValidYouTubeId(youtubeId)) return null;
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    enablejsapi: '1',
    autoplay: options.autoplay ? '1' : '0',
    mute: options.muted ? '1' : '0',
  });
  if (options.origin) {
    params.set('origin', options.origin);
    params.set('widget_referrer', options.origin);
  }
  if (options.loop) {
    params.set('loop', '1');
    params.set('playlist', youtubeId);
  }
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?${params.toString()}`;
}

export function getNextTrackIndex(currentIndex: number, total: number, delta: 1 | -1): number {
  if (total <= 0) return 0;
  const safeCurrent = ((currentIndex % total) + total) % total;
  return (safeCurrent + delta + total) % total;
}
