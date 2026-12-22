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
    scopeSummary: 'Core service and contact pages, mobile layout, inquiry form and search foundations.',
    deliverables: [
      'Core service and contact pages structured around customer questions',
      'Responsive mobile and desktop layout with keyboard-accessible navigation',
      'Validated inquiry form with clear routing destination',
      'Search foundations: titles, descriptions, headings and internal links',
    ],
    dependencies: 'Approved business copy, logo files, service area list, domain registrar access by invitation and authorized photos.',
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
    scopeSummary: 'Expanded service pages, landing pages, lead routing and scoped booking or CRM connection.',
    deliverables: [
      'Expanded individual service and service-area pages',
      'Campaign or referral landing pages with clear conversion paths',
      'Structured lead routing to the responsible person or shared inbox',
      'Scoped booking request or CRM integration following vendor access review',
    ],
    dependencies: 'All Essential inputs plus CRM or booking platform access, provider licensing approval and lead ownership rules.',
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
    scopeSummary: 'Custom content structure, conditional forms, migration and selected integrations following discovery.',
    deliverables: [
      'Custom content collections and editorial templates',
      'Conditional multi-step inquiry or intake forms',
      'Content migration planning and URL redirect mapping from an existing site',
      'Selected third-party integrations documented with failure fallbacks',
    ],
    dependencies: 'Discovery review of legacy exports, third-party API permissions, data retention rules and acceptance criteria.',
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
    scopeSummary: 'Shared templates, location records, access roles and a phased rollout proposal.',
    deliverables: [
      'Shared brand and page templates governed from one standard',
      'Structured location records for hours, services, signage and contact details',
      'Role-based editing boundaries between central owners and branch managers',
      'Pilot-first rollout plan starting with one location before expansion',
    ],
    dependencies: 'Location roster, listing ownership verification, brand governance rules and branch manager review process.',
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
