// Also used by navigation links, which should not load the validation library.
export const ALLOWED_SERVICE_SLUGS = [
  'website-design',
  'local-search',
  'automation',
  'hosting',
  'accessibility',
  'municipal-websites',
  'multi-location',
  'general-scope',
] as const;

export const ALLOWED_COMMERCIAL_TIERS = ['essential', 'growth', 'advanced', 'enterprise'] as const;

export const ALLOWED_CONTACT_INTENTS = ['inquiry', 'consultation', 'procurement', 'capability'] as const;

export const ALLOWED_DIVISIONS = ['commercial', 'government', 'enterprise'] as const;

export const ALLOWED_SOURCE_ROUTES = ['/proposal', '/contact', '/audit'] as const;
