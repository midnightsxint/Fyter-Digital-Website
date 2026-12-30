export const UNVEIL_MIN_DURATION_MS = 2800;
export const UNVEIL_HARD_CAP_MS = 6500;
export const UNVEIL_READY_HOLD_MS = 280;
export const UNVEIL_SPLIT_DURATION_MS = 1100;

export type UnveilMode = 'mobile-auto' | 'desktop-gate' | 'replay-auto';

export interface UnveilMilestones {
  domReady: boolean;
  fontsReady: boolean;
  heroImagesReady: boolean;
  windowLoaded: boolean;
}

function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function easeOutCubic(t: number): number {
  const inv = 1 - t;
  return 1 - inv * inv * inv;
}

/**
 * Determines whether the opening vault sequence auto-opens or waits for a
 * click gesture to satisfy browser autoplay rules for audio.
 */
export function resolveUnveilMode(
  isReplay: boolean,
  viewportWidth: number,
  isCoarsePointer: boolean,
): UnveilMode {
  if (isReplay) return 'replay-auto';
  if (viewportWidth < 768 || isCoarsePointer) return 'mobile-auto';
  return 'desktop-gate';
}

/**
 * Computes raw 0..100 readiness target from real browser loading milestones.
 * Applies a safety completion ceiling at UNVEIL_HARD_CAP_MS so a stalled
 * external resource never traps a visitor behind closed vault doors.
 */
export function computeReadinessTarget(
  milestones: UnveilMilestones,
  elapsedMs: number,
  hardCapMs = UNVEIL_HARD_CAP_MS,
): number {
  if (elapsedMs >= hardCapMs) return 100;

  let score = 0;
  if (milestones.domReady) score += 25;
  if (milestones.fontsReady) score += 25;
  if (milestones.heroImagesReady) score += 30;
  if (milestones.windowLoaded) score += 20;

  // Keep subtle forward motion if an individual milestone lags on a slow link
  const floorProgress = Math.min(92, (clamp(elapsedMs, 0, hardCapMs) / hardCapMs) * 92);
  return Math.round(clamp(Math.max(score, floorProgress), 0, 100));
}

/**
 * Advances displayed loader progress smoothly and monotonically toward the
 * real readiness target while honoring the minimum cinematic pacing floor.
 */
export function stepUnveilProgress(
  current: number,
  target: number,
  elapsedMs: number,
  minDurationMs = UNVEIL_MIN_DURATION_MS,
): number {
  const normalizedTime = clamp(elapsedMs / minDurationMs, 0, 1);
  const pacedCeiling = easeOutCubic(normalizedTime) * 100;
  const clampedTarget = clamp(target, 0, 100);
  const effectiveTarget = Math.min(clampedTarget, pacedCeiling);

  // Move briskly when behind, softly as it approaches the ceiling
  const next = current + (effectiveTarget - current) * 0.16;

  // Guarantee strict monotonic progress (never step backwards)
  const monotonic = Math.max(current, next);

  // Snap cleanly to 100 once real load is complete AND minimum pacing has passed
  if (clampedTarget >= 100 && elapsedMs >= minDurationMs) {
    if (monotonic >= 99.4 || elapsedMs >= minDurationMs + 140) {
      return 100;
    }
  }

  return clamp(monotonic, 0, 100);
}

/**
 * Plain-language readiness label displayed below the progress rail.
 */
export function getUnveilStageLabel(progress: number, isReady: boolean): string {
  if (isReady || progress >= 100) return 'Ready';
  if (progress >= 75) return 'Decoding visuals';
  if (progress >= 45) return 'Loading fonts';
  return 'Preparing interface';
}
