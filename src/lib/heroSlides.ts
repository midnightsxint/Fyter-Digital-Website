import { SITE_MEDIA, type MediaAsset } from '../config/media';

export interface HeroSlide {
  readonly id: string;
  readonly shortLabel: string;
  readonly overline: string;
  readonly headlineTop: string;
  readonly headlineAccent: string;
  readonly description: string;
  readonly primaryCta: { readonly label: string; readonly href: string; readonly isHash?: boolean };
  readonly secondaryCta: { readonly label: string; readonly href: string; readonly isHash?: boolean };
  readonly media: MediaAsset;
  readonly mediaPosition: string;
}

export const HERO_SLIDE_INTERVAL_MS = 6500;

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 'commercial',
    shortLabel: 'Commercial',
    overline: 'FYTER Commercial',
    headlineTop: 'Digital infrastructure that',
    headlineAccent: 'moves your business forward.',
    description:
      'Clear service pages, mobile-first estimate flows and local visibility fundamentals built to turn searches into qualified inquiries.',
    primaryCta: { label: 'Explore Commercial', href: '/commercial' },
    secondaryCta: { label: 'Request a Proposal', href: '/proposal?division=commercial' },
    media: SITE_MEDIA.commercialShowcase,
    mediaPosition: 'object-[50%_46%]',
  },
  {
    id: 'government',
    shortLabel: 'Government',
    overline: 'FYTER Government',
    headlineTop: 'Better digital experiences',
    headlineAccent: 'for stronger communities.',
    description:
      'Searchable public notices, readable HTML agendas and staff approval workflows engineered toward WCAG 2.2 Level AA.',
    primaryCta: { label: 'Explore Government', href: '/government' },
    secondaryCta: { label: 'View Municipal Demo', href: '/demo/municipal' },
    media: SITE_MEDIA.municipalCivic,
    mediaPosition: 'object-[50%_45%]',
  },
  {
    id: 'enterprise',
    shortLabel: 'Enterprise',
    overline: 'FYTER Enterprise · ONE HOUSE',
    headlineTop: 'One connected infrastructure.',
    headlineAccent: 'Every location.',
    description:
      'Shared templates, branch-level hours and listings, and owner review workflows designed for multi-site operations.',
    primaryCta: { label: 'Explore Enterprise', href: '/enterprise' },
    secondaryCta: { label: 'Discover ONE HOUSE', href: '/enterprise#owner-preview' },
    media: SITE_MEDIA.enterpriseNetwork,
    mediaPosition: 'object-[50%_50%]',
  },
] as const;

export function wrapSlideIndex(next: number, total: number): number {
  if (total <= 0) return 0;
  return ((next % total) + total) % total;
}

export function shouldAutoAdvanceHero(options: {
  isPlaying: boolean;
  isHovered: boolean;
  isFocusedWithin: boolean;
  prefersReducedMotion: boolean;
  totalSlides: number;
}): boolean {
  if (options.totalSlides <= 1) return false;
  if (options.prefersReducedMotion) return false;
  if (!options.isPlaying) return false;
  if (options.isHovered || options.isFocusedWithin) return false;
  return true;
}
