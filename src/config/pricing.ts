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
    deliverables: [
      'Responsive service and contact pages',
      'Navigation and page titles for search',
      'Accessible inquiry form and error messages',
      'Launch checks and editing guide',
    ],
    dependencies: 'Bring your service list, photos, coverage area and contact details.',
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
    deliverables: [
      'Service and location landing pages',
      'Search descriptions and internal links',
      'Quote requests routed by service',
      'Accessible templates and editing practice',
    ],
    dependencies: 'Identify the request owner and who will approve each page.',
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
    deliverables: [
      'Content inventory and redirect map',
      'Multi-step forms and conditional questions',
      'Connection to an approved business tool',
      'Keyboard, error and recovery tests',
    ],
    dependencies: 'Confirm data access, vendor permissions and any integration fees.',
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
    deliverables: [
      'Shared design for multiple locations',
      'Local content and approval roles',
      'Integration and data export plan',
      'Pilot rollout and team training',
    ],
    dependencies: 'Choose a pilot location and name the owners for access and support.',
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
