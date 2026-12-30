import { SITE_MEDIA, type MediaAsset } from '../config/media';
import type { Division } from '../shared/inquirySchema';
import { buildProposalHref } from './proposalPreset';

export interface HeroSlide {
  readonly id: Division;
  readonly shortLabel: string;
  readonly headlineTop: string;
  readonly headlineAccent: string;
  readonly description: string;
  readonly primaryCta: { readonly label: string; readonly href: string };
  readonly secondaryCta: { readonly label: string; readonly href: string };
  readonly media: MediaAsset;
  readonly mediaPosition: string;
}

function proposal(division: Division) {
  return { label: 'Request a proposal', href: buildProposalHref({ division }) };
}

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 'commercial',
    shortLabel: 'Commercial',
    headlineTop: 'Websites that turn',
    headlineAccent: 'searches into leads.',
    description:
      'We build websites that help local customers find your services, compare options and request an estimate from their phone.',
    primaryCta: proposal('commercial'),
    secondaryCta: { label: 'View services', href: '/commercial' },
    media: SITE_MEDIA.commercialShowcase,
    mediaPosition: 'object-[50%_46%]',
  },
  {
    id: 'government',
    shortLabel: 'Government',
    headlineTop: 'City websites',
    headlineAccent: 'built for residents.',
    description:
      'Give residents one place to find services, read public notices and check meeting agendas. Staff can review updates before publishing.',
    primaryCta: proposal('government'),
    secondaryCta: { label: 'Try the demo', href: '/demo/municipal' },
    media: SITE_MEDIA.municipalCivic,
    mediaPosition: 'object-[50%_45%]',
  },
  {
    id: 'enterprise',
    shortLabel: 'Enterprise',
    headlineTop: 'One website for',
    headlineAccent: 'every location.',
    description:
      'Keep your brand consistent across locations while local teams update their own hours, services and contact details.',
    primaryCta: proposal('enterprise'),
    secondaryCta: { label: 'View concept', href: '/enterprise#owner-preview' },
    media: SITE_MEDIA.enterpriseNetwork,
    mediaPosition: 'object-[50%_50%]',
  },
];

export function wrapSlideIndex(next: number, total: number): number {
  if (total <= 0) return 0;
  return ((next % total) + total) % total;
}
