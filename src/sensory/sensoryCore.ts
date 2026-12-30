/**
 * Pure, framework-free core utilities for the FYTER Digital 5-Sense Studio Engine.
 * Fully SSR-safe and unit-tested with node:test.
 */

export type ThemeMode = 'obsidian' | 'greenville-twilight' | 'blue-ridge' | 'retro-house' | 'civic-paper';
export type SkyPhase = 'morning' | 'daylight' | 'blue-hour' | 'night';
export type HapticKind = 'select' | 'stepComplete' | 'resetClear' | 'failover' | 'tick';

export interface ThemeMeta {
  readonly id: ThemeMode;
  readonly label: string;
  readonly shortLabel: string;
  readonly detail: string;
  readonly swatch: string;
  readonly imageSrc?: string;
}

export const THEME_MODES: readonly ThemeMeta[] = [
  {
    id: 'obsidian',
    label: 'Obsidian Blue Hour',
    shortLabel: 'Obsidian',
    detail: 'Deep architectural slate & cobalt',
    swatch: 'linear-gradient(135deg, #030a14 0%, #0b2447 55%, #155eef 100%)',
  },
  {
    id: 'greenville-twilight',
    label: 'Greenville · Reedy River',
    shortLabel: 'Reedy River',
    detail: 'Liberty Bridge sunset & river teal',
    swatch: 'linear-gradient(135deg, #1b1130 0%, #8b3b6b 45%, #0e7490 100%)',
    imageSrc: '/assets/aistudio/IMG_0546_dfe563b6.webp',
  },
  {
    id: 'blue-ridge',
    label: 'Blue Ridge Mountains',
    shortLabel: 'Blue Ridge',
    detail: 'Misty alpine ridges & golden light',
    swatch: 'linear-gradient(135deg, #0b1b26 0%, #2c5b7c 55%, #c59b2d 100%)',
    imageSrc: '/assets/aistudio/IMG_0547_b3b22804.webp',
  },
  {
    id: 'retro-house',
    label: '90s Deep House',
    shortLabel: 'Deep House',
    detail: 'Analog amber glow & late-night indigo',
    swatch: 'linear-gradient(135deg, #0c0918 0%, #2a1845 44%, #0d9488 76%, #e8a849 100%)',
    imageSrc: '/src/assets/images/deep_house_studio_1798477726282.webp',
  },
  {
    id: 'civic-paper',
    label: 'Crisp Light (Default)',
    shortLabel: 'Light',
    detail: 'White canvas, deep navy & FYTER blue',
    swatch: 'linear-gradient(135deg, #FFFFFF 0%, #EDF4FF 55%, #0755E9 100%)',
  },
] as const;

export const DEFAULT_THEME_MODE: ThemeMode = 'civic-paper';

export function isThemeMode(value: unknown): value is ThemeMode {
  return (
    value === 'obsidian' ||
    value === 'greenville-twilight' ||
    value === 'blue-ridge' ||
    value === 'retro-house' ||
    value === 'civic-paper'
  );
}

/**
 * Resolves the initial appearance mode from persisted storage, respecting
 * interface-preference consent and safely defaulting to light Civic Paper.
 */
export function resolveInitialTheme(saved: unknown, rememberPrefs: boolean): ThemeMode {
  if (!rememberPrefs) return DEFAULT_THEME_MODE;
  return isThemeMode(saved) ? saved : DEFAULT_THEME_MODE;
}

export interface SkyProfile {
  phase: SkyPhase;
  label: string;
  ambientGlow: string;
  accentTint: string;
  temperatureNote: string;
}

export const HAPTIC_PATTERNS: Record<HapticKind, number[]> = {
  select: [10],
  tick: [6],
  stepComplete: [15, 30, 15],
  resetClear: [10, 20, 10, 20, 10],
  failover: [22, 40, 22],
};

/**
 * Maps a local 24-hour clock hour (0-23) to a subtle architectural sky lighting profile.
 */
export function getSkyProfile(hour: number): SkyProfile {
  const normalized = ((Math.floor(hour) % 24) + 24) % 24;

  if (normalized >= 5 && normalized < 11) {
    return {
      phase: 'morning',
      label: 'Morning Blueprint',
      ambientGlow: 'rgba(56, 189, 248, 0.14)',
      accentTint: '#60a5fa',
      temperatureNote: 'Crisp cool drafting daylight tone',
    };
  }
  if (normalized >= 11 && normalized < 17) {
    return {
      phase: 'daylight',
      label: 'Daylight Slate',
      ambientGlow: 'rgba(37, 99, 235, 0.16)',
      accentTint: '#60a5fa',
      temperatureNote: 'Balanced cobalt and obsidian contrast',
    };
  }
  if (normalized >= 17 && normalized < 21) {
    return {
      phase: 'blue-hour',
      label: 'Blue Hour',
      ambientGlow: 'rgba(56, 130, 246, 0.22)',
      accentTint: '#7ab3ff',
      temperatureNote: 'Twilight sapphire with warm studio edge',
    };
  }
  return {
    phase: 'night',
    label: 'Deep Obsidian',
    ambientGlow: 'rgba(21, 94, 239, 0.18)',
    accentTint: '#60a5fa',
    temperatureNote: 'Quiet low-glare studio night mode',
  };
}

/**
 * Reads the current hour in Greenville, South Carolina (America/New_York) when available.
 */
export function getGreenvilleHour(now: Date = new Date()): number {
  try {
    const formatted = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hour12: false,
      timeZone: 'America/New_York',
    }).format(now);
    const parsed = Number.parseInt(formatted, 10);
    if (Number.isFinite(parsed)) return parsed % 24;
  } catch {
    // Fallback to local clock if timezone formatting unavailable
  }
  return now.getHours();
}

export interface CaliperMetrics {
  dx: number;
  dy: number;
  distance: number;
  tickBucket: number;
}

/**
 * Computes pixel distance metrics for the Spec View Drafting Caliper.
 * Emits a distinct tickBucket every 8px increment.
 */
export function computeCaliperMetrics(x1: number, y1: number, x2: number, y2: number): CaliperMetrics {
  const dx = Math.round(x2 - x1);
  const dy = Math.round(y2 - y1);
  const distance = Math.round(Math.hypot(dx, dy));
  return {
    dx,
    dy,
    distance,
    tickBucket: Math.floor(distance / 8),
  };
}

/**
 * Pure deterministic 64-char hex fingerprint (FNV-1a multi-lane) for demo chain-of-custody records.
 * Clearly labeled as a demonstration fingerprint — not a cryptographic notarization.
 */
export function computeDemoFingerprint(input: string): string {
  const seeds = [0x811c9dc5, 0x9e3779b1, 0x85ebca6b, 0xc2b2ae35, 0x27d4eb2f, 0x165667b1, 0xd3a2646c, 0xfd7046c5];
  return seeds
    .map((seed, lane) => {
      let hash = seed >>> 0;
      const salted = `${lane}:${input}`;
      for (let i = 0; i < salted.length; i += 1) {
        hash ^= salted.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193) >>> 0;
      }
      return hash.toString(16).padStart(8, '0');
    })
    .join('');
}

export interface TeardownOpportunity {
  category: 'Speed & Payload' | 'Mobile Task Flow' | 'WCAG Accessibility' | 'Inquiry & Trust';
  priority: 'High' | 'Medium';
  finding: string;
  recommendation: string;
}

export interface TeardownResult {
  domain: string;
  profileType: 'Commercial' | 'Municipal' | 'General';
  disclaimer: string;
  checks: TeardownOpportunity[];
}

/**
 * Generates an honest, deterministic illustrative first-impression diagnostic breakdown
 * without claiming to crawl or measure a live external server.
 */
export function computeIllustrativeTeardown(rawInput: string): TeardownResult | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const cleaned = trimmed
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .replace(/[^a-z0-9.-]/gi, '')
    .toLowerCase();

  if (!cleaned || !cleaned.includes('.') || cleaned.startsWith('.') || cleaned.endsWith('.')) {
    return null;
  }

  const isGov = cleaned.endsWith('.gov') || cleaned.includes('city') || cleaned.includes('town') || cleaned.includes('county') || cleaned.includes('municipal');
  const isTrade = /hvac|plumb|roof|repair|electric|clean|auto|service|detail/.test(cleaned);
  const profileType: TeardownResult['profileType'] = isGov ? 'Municipal' : isTrade ? 'Commercial' : 'General';

  if (profileType === 'Municipal') {
    return {
      domain: cleaned,
      profileType,
      disclaimer: 'Illustrative checklist based on common public-sector patterns — no live site crawl was performed.',
      checks: [
        {
          category: 'WCAG Accessibility',
          priority: 'High',
          finding: 'PDF-only meeting agendas and notices often block keyboard and screen-reader users.',
          recommendation: 'Publish plain-HTML meeting notices, agendas and minutes linked to permanent URLs.',
        },
        {
          category: 'Mobile Task Flow',
          priority: 'High',
          finding: 'Residents rarely know which department owns permits, sidewalks or water billing.',
          recommendation: 'Place task-based plain-language search at the top of the home view.',
        },
        {
          category: 'Speed & Payload',
          priority: 'Medium',
          finding: 'Oversized hero sliders and third-party widgets slow cellular connections during advisories.',
          recommendation: 'Serve lean static HTML with high-contrast notices and print-ready styles.',
        },
        {
          category: 'Inquiry & Trust',
          priority: 'Medium',
          finding: 'Unstructured contact links create lost public-records or maintenance requests.',
          recommendation: 'Route requests through clear clerk-reviewed forms with explicit receipt rules.',
        },
      ],
    };
  }

  return {
    domain: cleaned,
    profileType,
    disclaimer: 'Illustrative checklist based on common commercial site patterns — no live site crawl was performed.',
    checks: [
      {
        category: 'Mobile Task Flow',
        priority: 'High',
        finding: 'Phone visitors often have to dig through menus to confirm services, area and next step.',
        recommendation: 'Keep service area, primary task action and request flow visible above the fold.',
      },
      {
        category: 'Inquiry & Trust',
        priority: 'High',
        finding: 'Generic contact forms hide whether a message reached a real person or failed silently.',
        recommendation: 'Verify CRM/inbox delivery with failure fallback and honest confirmation wording.',
      },
      {
        category: 'Speed & Payload',
        priority: 'Medium',
        finding: 'Heavy sliders, unoptimized stock images and stacked chat scripts delay first interaction.',
        recommendation: 'Replace autoplaying carousels with fast interactive task previews and sized imagery.',
      },
      {
        category: 'WCAG Accessibility',
        priority: 'Medium',
        finding: 'Low-contrast muted buttons and missing focus rings hurt usability in bright sunlight.',
        recommendation: 'Enforce 44px minimum tap targets, high-contrast labels and visible keyboard focus.',
      },
    ],
  };
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

/**
 * Parses a CSS rgb()/rgba() string into numeric channels (0-255, alpha 0-1).
 */
export function parseRgbColor(input: string): RgbColor | null {
  const match = input.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!match) return null;
  return {
    r: Number(match[1]),
    g: Number(match[2]),
    b: Number(match[3]),
    a: match[4] !== undefined ? Number(match[4]) : 1,
  };
}

function channelToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

/**
 * Computes WCAG 2.x luminance contrast ratio (e.g. 21 for pure black vs white).
 */
export function computeContrastRatio(fg: Pick<RgbColor, 'r' | 'g' | 'b'>, bg: Pick<RgbColor, 'r' | 'g' | 'b'>): number {
  const lum = (c: Pick<RgbColor, 'r' | 'g' | 'b'>) =>
    0.2126 * channelToLinear(c.r) + 0.7152 * channelToLinear(c.g) + 0.0722 * channelToLinear(c.b);
  const l1 = lum(fg);
  const l2 = lum(bg);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return Math.round(ratio * 10) / 10;
}

/**
 * Formats a WCAG grade label for a computed contrast ratio.
 */
export function getContrastGrade(ratio: number): 'AAA' | 'AA' | 'AA Large' | 'Low' {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Low';
}
