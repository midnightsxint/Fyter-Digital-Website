/**
 * Centralized commercial pricing tier metadata.
 * No dollar amounts are published until separately supplied and approved.
 */
import type { Division, ServiceSlugOption } from '../shared/inquirySchema';

export type CommercialTierSlug = 'essential' | 'growth' | 'advanced' | 'enterprise';
export type PricingGoalId = 'launch' | 'inquiries' | 'systems' | 'locations';

export interface PricingTier {
  slug: CommercialTierSlug;
  goalId: PricingGoalId;
  goalLabel: string;
  name: string;
  tagline: string;
  goodFitWhen: string;
  scopeSummary: string;
  deliverables: string[];
  customerInput: string;
  dependencies: string;
  separateOptions: string[];
  example: {
    label: string;
    path: string;
  };
  defaultDivision: Exclude<Division, 'government'>;
  defaultService: Exclude<ServiceSlugOption, 'general-scope'>;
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
    goalId: 'launch',
    goalLabel: 'Launch a site',
    name: 'Essential',
    tagline: 'Establish a clear mobile presence.',
    goodFitWhen:
      'Good fit when you need a dependable, phone-friendly site covering core services, hours and contact details.',
    scopeSummary: 'Which services and areas should customers find first?',
    deliverables: [
      'Responsive service and contact pages',
      'Navigation and search titles',
      'Accessible inquiry errors',
      'Launch checks and editing guide',
    ],
    customerInput: 'Services, coverage area, photos and contact',
    dependencies: 'Confirm domain registrar access and who approves final text before launch.',
    separateOptions: [
      'Ongoing hosting, backups and update plans',
      'Additional service or location pages beyond initial outline',
      'Photography, video or digital signage scoped separately',
    ],
    example: {
      label: 'Preview service site design',
      path: '/services/website-design',
    },
    defaultDivision: 'commercial',
    defaultService: 'website-design',
    amount: null,
    currency: 'USD',
    cadence: null,
    priceVisible: false,
    priceLabel: 'Request pricing',
  },
  {
    slug: 'growth',
    goalId: 'inquiries',
    goalLabel: 'Get more inquiries',
    name: 'Growth',
    tagline: 'Turn local searches into routed requests.',
    goodFitWhen:
      'Good fit when you want dedicated service or area pages and clear inquiry ownership for one team or owner.',
    scopeSummary: 'Where should new requests go, and who follows up?',
    deliverables: [
      'Service and location pages',
      'Search descriptions and internal links',
      'Quote routing',
      'Editing practice',
    ],
    customerInput: 'Request owner and content approver',
    dependencies: 'Assign the inbox or owner handling incoming requests and verify listing access if included.',
    separateOptions: [
      'Listing reconciliation and QR/NFC review materials',
      'Optional ongoing maintenance and content updates',
      'CRM connectors or multi-step conditional quote workflows',
    ],
    example: {
      label: 'Try the service estimate demo',
      path: '/demo/service',
    },
    defaultDivision: 'commercial',
    defaultService: 'website-design',
    amount: null,
    currency: 'USD',
    cadence: null,
    priceVisible: false,
    priceLabel: 'Request pricing',
  },
  {
    slug: 'advanced',
    goalId: 'systems',
    goalLabel: 'Connect systems',
    name: 'Advanced',
    tagline: 'Connect multi-step requests to approved tools.',
    goodFitWhen:
      'Good fit when you are migrating content or connecting conditional forms to an authorized calendar or CRM.',
    scopeSummary: 'Which existing systems and content need to move?',
    deliverables: [
      'Inventory and redirects',
      'Conditional forms',
      'An approved business-tool connection',
      'Recovery checks',
    ],
    customerInput: 'Vendor access, permission and fee confirmation',
    dependencies: 'Third-party API credentials, license fees and vendor permissions must be confirmed in writing.',
    separateOptions: [
      'External CRM, booking or middleware subscription fees',
      'Additional integrations beyond the agreed connection',
      'Ongoing monitoring, patching and restore testing',
    ],
    example: {
      label: 'Read the estimate flow case study',
      path: '/work/service-estimate',
    },
    defaultDivision: 'commercial',
    defaultService: 'automation',
    amount: null,
    currency: 'USD',
    cadence: null,
    priceVisible: false,
    priceLabel: 'Request pricing',
  },
  {
    slug: 'enterprise',
    goalId: 'locations',
    goalLabel: 'Coordinate locations',
    name: 'Enterprise',
    tagline: 'Coordinate standards across branches.',
    goodFitWhen:
      'Good fit when multiple locations share brand rules while local managers update approved branch details.',
    scopeSummary: 'What should local managers control across your locations?',
    deliverables: [
      'Shared design',
      'Local roles',
      'Integration and export plan',
      'Pilot and training',
    ],
    customerInput: 'Pilot location and access and support owners',
    dependencies: 'Select one pilot branch and confirm security, access and support owners before rollout.',
    separateOptions: [
      'Per-location rollout waves beyond the pilot',
      'Separate signage hardware, player software and licenses',
      'Custom SLA, uptime monitoring or external system fees',
    ],
    example: {
      label: 'Inspect the ONE HOUSE owner preview',
      path: '/enterprise#owner-preview',
    },
    defaultDivision: 'enterprise',
    defaultService: 'multi-location',
    amount: null,
    currency: 'USD',
    cadence: null,
    priceVisible: false,
    priceLabel: 'Request pricing',
  },
] as const;

export const COST_CATEGORIES = [
  {
    id: 'one-time',
    title: 'One-time build work',
    detail: 'Discovery, page structure, responsive templates, forms, content setup, redirect mapping, testing and launch handoff defined in your written proposal.',
  },
  {
    id: 'ongoing',
    title: 'Optional ongoing maintenance',
    detail: 'Separately quoted hosting, software updates, backups, periodic restore checks, accessibility reviews and requested content edits.',
  },
  {
    id: 'external',
    title: 'External and third-party costs',
    detail: 'Domain registration, email accounts, CRM or booking licenses, paid stock media, photography, video production, signage hardware and player software billed by their respective providers.',
  },
] as const;

export const PRICE_DRIVERS = [
  'Content volume and number of unique page layouts',
  'Number of locations or service areas needing individual pages',
  'Existing documents, PDFs and migration/redirect work',
  'Integrations with calendars, CRM or external systems',
  'Staff training, approval roles and handoff workshops',
  'Ongoing support scope, backups and restore testing cadence',
] as const;

export function getCommercialTier(slug: string | null | undefined): PricingTier | undefined {
  if (!slug) return undefined;
  return COMMERCIAL_TIERS.find((tier) => tier.slug === slug);
}

export function getCommercialTierByGoal(goalId: string | null | undefined): PricingTier | undefined {
  if (!goalId) return undefined;
  return COMMERCIAL_TIERS.find((tier) => tier.goalId === goalId);
}
