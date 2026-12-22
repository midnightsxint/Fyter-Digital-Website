/**
 * Centralized commercial pricing tier metadata.
 * No dollar amounts are published until separately supplied and approved.
 */
export type CommercialTierSlug = 'essential' | 'growth' | 'advanced' | 'enterprise';

export interface PricingTier {
  slug: CommercialTierSlug;
  name: string;
  tagline: string;
  scopeSummary: string;
  deliverables: string[];
  dependencies: string;
  // Centralized pricing slots — null until approved for publication.
  amount: number | null;
  currency: 'USD';
  cadence: 'one-time' | 'monthly' | null;
  priceVisible: boolean;
  priceLabel: string;
}

export const COMMERCIAL_TIERS: readonly PricingTier[] = [
  {
    slug: 'essential',
    name: 'Essential',
    tagline: 'Establish a professional presence.',
    scopeSummary: 'Which services and areas should customers find first?',
    deliverables: [],
    dependencies: '',
    amount: null,
    currency: 'USD',
    cadence: null,
    priceVisible: false,
    priceLabel: 'Request pricing',
  },
  {
    slug: 'growth',
    name: 'Growth',
    tagline: 'Connect customer interest to your team.',
    scopeSummary: 'Where should new requests go, and who follows up?',
    deliverables: [],
    dependencies: '',
    amount: null,
    currency: 'USD',
    cadence: null,
    priceVisible: false,
    priceLabel: 'Request pricing',
  },
  {
    slug: 'advanced',
    name: 'Advanced',
    tagline: 'Support a more complex workflow.',
    scopeSummary: 'Which existing systems and content need to move?',
    deliverables: [],
    dependencies: '',
    amount: null,
    currency: 'USD',
    cadence: null,
    priceVisible: false,
    priceLabel: 'Request pricing',
  },
  {
    slug: 'enterprise',
    name: 'Enterprise',
    tagline: 'Coordinate multiple locations.',
    scopeSummary: 'What should local managers control across your locations?',
    deliverables: [],
    dependencies: '',
    amount: null,
    currency: 'USD',
    cadence: null,
    priceVisible: false,
    priceLabel: 'Request pricing',
  },
] as const;

export function getCommercialTier(slug: string | null | undefined): PricingTier | undefined {
  if (!slug) return undefined;
  return COMMERCIAL_TIERS.find((tier) => tier.slug === slug);
}
