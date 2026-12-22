/**
 * Build-safe client feature flags.
 * Never store secrets or server credentials here.
 */
export const PUBLIC_FLAGS = {
  /**
   * Optional analytics remain disabled by default.
   * Update Privacy disclosures if an approved provider is ever enabled.
   */
  analyticsEnabled: false,
  analyticsProvider: null as string | null,
  /**
   * Preview builds are always non-indexable unless server env explicitly enables indexing
   * with an approved production HTTPS origin.
   */
  isProductionIndexingEnabled: false,
} as const;
