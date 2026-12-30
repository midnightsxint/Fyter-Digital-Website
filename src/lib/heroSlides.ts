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
    id: 'overview',
    shortLabel: 'Overview',
    overline: 'Digital infrastructure',
    headlineTop: 'Engineered for Business.',
    headlineAccent: 'Built for Communities.',
    description:
      'We build websites and software that help businesses take requests, towns publish updates and owners manage multiple locations.',
    primaryCta: { label: 'Explore solutions', href: '#audiences', isHash: true },
    secondaryCta: { label: 'See our systems', href: '#try-the-work', isHash: true },
    media: SITE_MEDIA.bridgeHero,
    mediaPosition: 'object-[50%_63%]',
  },
  {
    id: 'commercial',
    shortLabel: 'Commercial',
    overline: 'FYTER Commercial',
    headlineTop: 'Websites That Turn',
    headlineAccent: 'Searches Into Quotes.',
    description:
      'Clear service pages, mobile-first estimate flows and local visibility fundamentals built for independent shops and service trades.',
    primaryCta: { label: 'Explore commercial', href: '/commercial' },
    secondaryCta: { label: 'Try estimate demo', href: '/demo/service' },
    media: SITE_MEDIA.p18WorkshopLaptop,
    mediaPosition: 'object-[58%_50%]',
  },
  {
    id: 'government',
    shortLabel: 'Government',
    overline: 'FYTER Government',
    headlineTop: 'Civic Portals Residents',
    headlineAccent: 'Can Actually Use.',
    description:
      'Searchable public notices, readable HTML agendas and staff approval workflows engineered toward WCAG 2.2 Level AA.',
    primaryCta: { label: 'Explore government', href: '/government' },
    secondaryCta: { label: 'Try Alder Crossing', href: '/demo/municipal' },
    media: SITE_MEDIA.p05GovServiceDesk,
    mediaPosition: 'object-[50%_20%]',
  },
  {
    id: 'enterprise',
    shortLabel: 'Enterprise',
    overline: 'FYTER Enterprise · ONE HOUSE',
    headlineTop: 'One Standard Across',
    headlineAccent: 'Every Location.',
    description:
      'Shared templates, branch-level hours and listings, and owner review workflows designed for multi-site operations.',
    primaryCta: { label: 'Explore enterprise', href: '/enterprise' },
    secondaryCta: { label: 'See ONE HOUSE concept', href: '/enterprise#owner-preview' },
    media: SITE_MEDIA.p15WarehouseOps,
    mediaPosition: 'object-[50%_38%]',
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
