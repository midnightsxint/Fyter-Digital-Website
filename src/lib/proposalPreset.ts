import {
  ALLOWED_COMMERCIAL_TIERS,
  ALLOWED_CONTACT_INTENTS,
  ALLOWED_DIVISIONS,
  ALLOWED_SERVICE_SLUGS,
} from '../shared/inquiryOptions';
import type {
  ContactIntent,
  Division,
  ServiceSlugOption,
} from '../shared/inquirySchema';
import type { CommercialTierSlug } from '../config/pricing';

export interface ProposalPreset {
  division: Division;
  service: ServiceSlugOption;
  tier?: CommercialTierSlug;
}

export interface ProposalPresetInput {
  division?: string | null;
  service?: string | null;
  tier?: string | null;
}

export const DIVISION_LABELS: Record<Division, string> = {
  commercial: 'Business',
  government: 'Government',
  enterprise: 'Enterprise',
};

export const SERVICE_LABELS: Record<ServiceSlugOption, string> = {
  'general-scope': 'Full website project / not sure yet',
  'website-design': 'Website design & redesign',
  'local-search': 'Local search & listings',
  automation: 'Inquiry routing & automation',
  'municipal-websites': 'Municipal CMS & migration',
  accessibility: 'Accessibility',
  hosting: 'Hosting & maintenance',
  'multi-location': 'Multi-location systems',
};

function isAllowedDivision(value: string | null | undefined): value is Division {
  return Boolean(value && (ALLOWED_DIVISIONS as readonly string[]).includes(value));
}

function isAllowedService(value: string | null | undefined): value is ServiceSlugOption {
  return Boolean(value && (ALLOWED_SERVICE_SLUGS as readonly string[]).includes(value));
}

function isAllowedTier(value: string | null | undefined): value is CommercialTierSlug {
  return Boolean(value && (ALLOWED_COMMERCIAL_TIERS as readonly string[]).includes(value));
}

/**
 * Approved default service mapping when no explicit valid service is chosen.
 * Essential/Growth -> commercial + website-design
 * Advanced -> commercial + automation
 * Enterprise -> enterprise + multi-location
 * Government -> government + municipal-websites (never a commercial tier)
 */
export function defaultServiceFor(division: Division, tier?: CommercialTierSlug): ServiceSlugOption {
  if (division === 'government') return 'municipal-websites';
  if (division === 'enterprise') return 'multi-location';
  if (tier === 'advanced') return 'automation';
  if (tier === 'essential' || tier === 'growth') return 'website-design';
  return 'general-scope';
}

export function getPricingPreset(tier: CommercialTierSlug): ProposalPreset {
  if (tier === 'enterprise') {
    return { division: 'enterprise', service: 'multi-location', tier: 'enterprise' };
  }
  if (tier === 'advanced') {
    return { division: 'commercial', service: 'automation', tier: 'advanced' };
  }
  return { division: 'commercial', service: 'website-design', tier };
}

/**
 * Parses and sanitizes proposal query presets.
 * - Never assigns a commercial tier to government.
 * - Deliberate valid service selections take precedence over package defaults.
 * - Malformed or unknown values fall back safely without throwing.
 */
export function parseProposalPreset(input: URLSearchParams | ProposalPresetInput): ProposalPreset {
  const rawDivision = input instanceof URLSearchParams ? input.get('division') : input.division;
  const rawService = input instanceof URLSearchParams ? input.get('service') : input.service;
  const rawTier = input instanceof URLSearchParams ? input.get('tier') : input.tier;

  const division: Division = isAllowedDivision(rawDivision) ? rawDivision : 'commercial';
  const tier: CommercialTierSlug | undefined =
    division === 'government' ? undefined : isAllowedTier(rawTier) ? rawTier : undefined;
  const service: ServiceSlugOption = isAllowedService(rawService)
    ? rawService
    : defaultServiceFor(division, tier);

  return tier ? { division, service, tier } : { division, service };
}

/**
 * Single typed, allowlisted link builder for /proposal routes.
 * Drops invalid parameters and never attaches commercial tiers to government.
 */
export function buildProposalHref(input: ProposalPresetInput = {}): string {
  const preset = parseProposalPreset(input);
  const params = new URLSearchParams();
  if (input.division || preset.division !== 'commercial') {
    params.set('division', preset.division);
  }
  if (preset.service !== 'general-scope' || Boolean(input.service)) {
    params.set('service', preset.service);
  }
  if (preset.tier && preset.division !== 'government') {
    params.set('tier', preset.tier);
  }
  const qs = params.toString();
  return qs ? `/proposal?${qs}` : '/proposal';
}

export function buildContactHref(input: { intent?: ContactIntent; division?: Division } = {}): string {
  const params = new URLSearchParams();
  if (input.intent && (ALLOWED_CONTACT_INTENTS as readonly string[]).includes(input.intent)) {
    params.set('intent', input.intent);
  }
  if (input.division && (ALLOWED_DIVISIONS as readonly string[]).includes(input.division)) {
    params.set('division', input.division);
  }
  const qs = params.toString();
  return qs ? `/contact?${qs}` : '/contact';
}

export function hasPresetConflict(input: URLSearchParams | ProposalPresetInput): boolean {
  const rawDivision = input instanceof URLSearchParams ? input.get('division') : input.division;
  const rawTier = input instanceof URLSearchParams ? input.get('tier') : input.tier;
  return rawDivision === 'government' && Boolean(rawTier);
}

export function describeProposalSelection(preset: ProposalPreset): {
  divisionLabel: string;
  serviceLabel: string;
  tierLabel: string | null;
} {
  const tierNames: Record<CommercialTierSlug, string> = {
    essential: 'Essential',
    growth: 'Growth',
    advanced: 'Advanced',
    enterprise: 'Enterprise',
  };
  return {
    divisionLabel: DIVISION_LABELS[preset.division],
    serviceLabel: SERVICE_LABELS[preset.service],
    tierLabel: preset.division !== 'government' && preset.tier ? tierNames[preset.tier] : null,
  };
}
