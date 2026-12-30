import { COMPANY } from '../config/company';

export type RouteId =
  | 'home'
  | 'commercial'
  | 'government'
  | 'procurement'
  | 'enterprise'
  | 'services'
  | 'service-website-design'
  | 'service-local-search'
  | 'service-automation'
  | 'service-hosting'
  | 'service-accessibility'
  | 'service-municipal-websites'
  | 'service-multi-location'
  | 'work'
  | 'work-flagship'
  | 'work-one-house'
  | 'work-service-estimate'
  | 'work-municipal-services'
  | 'demo-service'
  | 'demo-municipal'
  | 'process'
  | 'about'
  | 'pricing'
  | 'proposal'
  | 'contact'
  | 'audit'
  | 'accessibility'
  | 'privacy'
  | 'terms';

export interface RouteMeta {
  id: RouteId;
  path: string;
  navLabel: string;
  title: string;
  description: string;
  indexable: boolean;
  includeInSitemap: boolean;
  isDemo?: boolean;
  breadcrumb: { label: string; path: string }[];
  ogTitle?: string;
}

/**
 * Single typed registry for navigation, internal links, route metadata,
 * static prerendering, and sitemap generation.
 */
export const ROUTES: readonly RouteMeta[] = [
  {
    id: 'home',
    path: '/',
    navLabel: 'Home',
    title: 'Website Design in Greenville, SC | FYTER Digital',
    ogTitle: 'FYTER Digital | Websites for Businesses and Communities',
    description:
      'FYTER Digital designs and manages websites for businesses, municipalities and multi-location teams in Greenville, SC, the Upstate and across the U.S.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [{ label: 'Home', path: '/' }],
  },
  {
    id: 'commercial',
    path: '/commercial',
    navLabel: 'Commercial',
    title: 'Small Business & Commercial Website Design | FYTER Digital',
    description:
      'Help customers find your business, request an estimate and reach the right team. Explore commercial web design for Greenville, the Upstate and beyond.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Commercial', path: '/commercial' },
    ],
  },
  {
    id: 'government',
    path: '/government',
    navLabel: 'Government',
    title: 'Municipal & Government Websites | FYTER Digital',
    description:
      'Modern municipal websites, CMS workflows, resident service paths and accessibility planning for towns, cities, counties and public agencies.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Government', path: '/government' },
    ],
  },
  {
    id: 'procurement',
    path: '/government/procurement',
    navLabel: 'Procurement',
    title: 'Procurement & Qualifications | FYTER Digital',
    description:
      'Printable overview of FYTER Digital LLC implementation steps, scope questions, project controls and solicitation contact details.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Government', path: '/government' },
      { label: 'Procurement', path: '/government/procurement' },
    ],
  },
  {
    id: 'enterprise',
    path: '/enterprise',
    navLabel: 'Enterprise',
    title: 'Enterprise Websites for Multiple Locations | FYTER Digital',
    description:
      'Explore ONE HOUSE, FYTER Digital’s concept architecture for coordinating shared standards, local details and owner review across locations.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Enterprise', path: '/enterprise' },
    ],
  },
  {
    id: 'services',
    path: '/services',
    navLabel: 'Services Overview',
    title: 'Web Design, Hosting & Local Search Services | FYTER Digital',
    description:
      'Choose website design, local search, inquiry automation, hosting, accessibility, municipal websites or multi-location systems.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Services', path: '/services' },
    ],
  },
  {
    id: 'service-website-design',
    path: '/services/website-design',
    navLabel: 'Website design & redesign',
    title: 'Website Design & Redesign in Greenville, SC | FYTER Digital',
    description:
      'Build a new website around your services or modernize an existing site with clear service-area pages, mobile prototypes and redirect maps.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Services', path: '/services' },
      { label: 'Website design & redesign', path: '/services/website-design' },
    ],
  },
  {
    id: 'service-local-search',
    path: '/services/local-search',
    navLabel: 'Local search & listings',
    title: 'Local Search, Listings & QR/NFC | FYTER Digital',
    description:
      'Keep hours, contact details and directions consistent across search pages, Google Business Profile, Apple Business Connect and QR/NFC destinations.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Services', path: '/services' },
      { label: 'Local search & listings', path: '/services/local-search' },
    ],
  },
  {
    id: 'service-automation',
    path: '/services/automation',
    navLabel: 'Inquiry routing & automation',
    title: 'Inquiry Routing & Follow-Up Automation | FYTER Digital',
    description:
      'Map every form or booking request to a named owner with documented CRM fields, notifications, duplicate handling and failure escalation.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Services', path: '/services' },
      { label: 'Inquiry routing & automation', path: '/services/automation' },
    ],
  },
  {
    id: 'service-hosting',
    path: '/services/hosting',
    navLabel: 'Hosting & maintenance',
    title: 'Hosting, Maintenance & Recovery | FYTER Digital',
    description:
      'Define publishing permissions, staging, TLS, monitoring, patch cycles, backups, verified restores and rollback plans.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Services', path: '/services' },
      { label: 'Hosting & maintenance', path: '/services/hosting' },
    ],
  },
  {
    id: 'service-accessibility',
    path: '/services/accessibility',
    navLabel: 'Accessibility',
    title: 'Accessibility for Pages & Documents | FYTER Digital',
    description:
      'Structured HTML, document and PDF review, keyboard testing, contrast verification and editorial coaching around real user tasks.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Services', path: '/services' },
      { label: 'Accessibility', path: '/services/accessibility' },
    ],
  },
  {
    id: 'service-municipal-websites',
    path: '/services/municipal-websites',
    navLabel: 'Municipal CMS & migration',
    title: 'Municipal CMS, Migration & Resident Services | FYTER Digital',
    description:
      'Plan legacy municipal site migrations with task-based navigation, permissioned CMS roles, archive redirects and staff training.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Services', path: '/services' },
      { label: 'Municipal CMS & migration', path: '/services/municipal-websites' },
    ],
  },
  {
    id: 'service-multi-location',
    path: '/services/multi-location',
    navLabel: 'Multi-location systems',
    title: 'Multi-Location Website Systems | FYTER Digital',
    description:
      'Set shared fields and local editing boundaries for multi-branch businesses, including location pages, listings and pilot acceptance tests.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Services', path: '/services' },
      { label: 'Multi-location systems', path: '/services/multi-location' },
    ],
  },
  {
    id: 'work',
    path: '/work',
    navLabel: 'Our Work',
    title: 'Website Portfolio & Interactive Demos | FYTER Digital',
    description:
      'Try a service estimate, explore the fictional town of Alder Crossing, and see how FYTER built its own website and the ONE HOUSE concept.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Our Work', path: '/work' },
    ],
  },
  {
    id: 'work-flagship',
    path: '/work/fyter-digital',
    navLabel: 'FYTER Digital flagship',
    title: 'FYTER Digital Flagship | Website Engineering Case Study',
    description: 'Explore FYTER’s own website engineering, mobile navigation, accessible forms, secure first-party intake and release testing.',
    indexable: true, includeInSitemap: true,
    breadcrumb: [{label:'Home',path:'/'},{label:'Our Work',path:'/work'},{label:'FYTER Digital',path:'/work/fyter-digital'}],
  },
  {
    id: 'work-one-house',
    path: '/work/one-house',
    navLabel: 'ONE HOUSE',
    title: 'ONE HOUSE | Multi-Location Operations Concept by FYTER Digital',
    description: 'Try a fictional three-location review workflow and explore FYTER’s proposed 24-module architecture for distributed operations.',
    indexable: true, includeInSitemap: true,
    breadcrumb: [{label:'Home',path:'/'},{label:'Our Work',path:'/work'},{label:'ONE HOUSE',path:'/work/one-house'}],
  },
  {
    id: 'work-service-estimate',
    path: '/work/service-estimate',
    navLabel: 'Service estimate demo',
    title: 'Case Overview: Service Estimate Demonstration | FYTER Digital',
    description:
      'Original commercial FYTER demonstration showing conditional appliance repair selection, summary review and invalid-state clearing.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Our Work', path: '/work' },
      { label: 'Service estimate', path: '/work/service-estimate' },
    ],
  },
  {
    id: 'work-municipal-services',
    path: '/work/municipal-services',
    navLabel: 'Municipal services demo',
    title: 'Alder Crossing | Municipal CMS Demonstration | FYTER Digital',
    description:
      'Review the fictional Alder Crossing pilot, resident search, protected publishing, document alternatives, migration and recovery evidence.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Our Work', path: '/work' },
      { label: 'Municipal services', path: '/work/municipal-services' },
    ],
  },
  {
    id: 'demo-service',
    path: '/demo/service',
    navLabel: 'Service Website Demonstration',
    title: 'FYTER Digital — Service Website Demonstration',
    description: 'Fictional appliance repair estimate walkthrough. No request will be sent.',
    indexable: false,
    includeInSitemap: false,
    isDemo: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Our Work', path: '/work' },
      { label: 'Service Demonstration', path: '/demo/service' },
    ],
  },
  {
    id: 'demo-municipal',
    path: '/demo/municipal',
    navLabel: 'Municipal Website Demonstration',
    title: 'FYTER Digital — Municipal Website Demonstration',
    description: 'Fictional Town of Alder Crossing website demonstration. Sample records only; no live alerts or public services.',
    indexable: false,
    includeInSitemap: false,
    isDemo: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Our Work', path: '/work' },
      { label: 'Municipal Demonstration', path: '/demo/municipal' },
    ],
  },
  {
    id: 'process',
    path: '/process',
    navLabel: 'Process',
    title: 'How We Work & Handoff Process | FYTER Digital',
    description:
      'See what changes hands at each stage from defining scope and testing prototypes to verification, DNS launch and account transfer.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Process', path: '/process' },
    ],
  },
  {
    id: 'about',
    path: '/about',
    navLabel: 'About',
    title: 'About FYTER Digital | Greenville, South Carolina',
    description:
      'Meet Michael Bardsley and Stefan Dann, the co-founders of FYTER Digital in Greenville, South Carolina, and learn how they approach website projects.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'About', path: '/about' },
    ],
  },
  {
    id: 'pricing',
    path: '/pricing',
    navLabel: 'Commercial pricing',
    title: 'Website Pricing & Commercial Packages | FYTER Digital',
    description:
      'Compare Essential, Growth, Advanced and Enterprise commercial website scopes. Written proposals confirm work, ownership and costs.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Commercial pricing', path: '/pricing' },
    ],
  },
  {
    id: 'proposal',
    path: '/proposal',
    navLabel: 'Request a Proposal',
    title: 'Request a Proposal | FYTER Digital',
    description:
      'Tell FYTER Digital what your business, municipal agency or multi-location organization needs the website to accomplish.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Request a Proposal', path: '/proposal' },
    ],
  },
  {
    id: 'contact',
    path: '/contact',
    navLabel: 'Contact',
    title: 'Contact FYTER Digital | Greenville, SC',
    description:
      'Start a project inquiry, consultation request, procurement question or capability statement request with FYTER Digital LLC.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Contact', path: '/contact' },
    ],
  },
  {
    id: 'audit',
    path: '/audit',
    navLabel: 'Request a website review',
    title: 'Request a Website Review | FYTER Digital',
    description:
      'Request a manual review of your public website covering mobile usability, page speed, search basics, accessibility barriers and contact paths.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Website Audit', path: '/audit' },
    ],
  },
  {
    id: 'accessibility',
    path: '/accessibility',
    navLabel: 'Accessibility',
    title: 'Accessibility Statement | FYTER Digital',
    description:
      'FYTER Digital’s WCAG 2.2 Level AA engineering objective and direct feedback contact for reporting any accessibility barrier.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Accessibility', path: '/accessibility' },
    ],
  },
  {
    id: 'privacy',
    path: '/privacy',
    navLabel: 'Privacy',
    title: 'Privacy Policy | FYTER Digital LLC',
    description:
      'How FYTER Digital LLC handles contact form fields, technical logs, retention criteria, demonstrations and privacy requests.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Privacy', path: '/privacy' },
    ],
  },
  {
    id: 'terms',
    path: '/terms',
    navLabel: 'Terms of Service',
    title: 'Terms of Service | FYTER Digital LLC',
    description:
      'Website terms governing access, interactive demonstrations, intellectual property, downloadable guides and inquiry submissions for FYTER Digital LLC.',
    indexable: true,
    includeInSitemap: true,
    breadcrumb: [
      { label: 'Home', path: '/' },
      { label: 'Terms of Service', path: '/terms' },
    ],
  },
] as const;

export const NOT_FOUND_META: RouteMeta = {
  id: 'home',
  path: '/404',
  navLabel: 'Not Found',
  title: 'Page Not Found | FYTER Digital',
  description: 'We couldn’t find that page.',
  indexable: false,
  includeInSitemap: false,
  breadcrumb: [{ label: 'Home', path: '/' }],
};

export function normalizePathname(pathname: string): string {
  const clean = pathname.split('?')[0].split('#')[0] || '/';
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean;
}

/** Ignore broken URL fragments without interrupting page navigation or focus management. */
export function fragmentTargetId(hash: string): string {
  if (!hash.startsWith('#')) return '';
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return '';
  }
}

export function findRoute(pathname: string): RouteMeta | null {
  const normalized = normalizePathname(pathname);
  return ROUTES.find((route) => route.path === normalized) ?? null;
}

export function getSitemapRoutes(): RouteMeta[] {
  return ROUTES.filter((route) => route.includeInSitemap && route.indexable);
}

/**
 * Header navigation groups — Phase 6R corporate architecture preserving every route.
 */
export const HEADER_NAV = {
  solutions: {
    label: 'Solutions',
    overview: { label: 'Services Overview', path: '/services' },
    audit: { label: 'Get a Website Audit', path: '/audit' },
    groups: [
      {
        heading: 'Websites & growth',
        items: [
          { label: 'Website design & redesign', path: '/services/website-design' },
          { label: 'Local search & listings', path: '/services/local-search' },
          { label: 'Inquiry routing & automation', path: '/services/automation' },
        ],
      },
      {
        heading: 'Public sector & quality',
        items: [
          { label: 'Municipal CMS & migration', path: '/services/municipal-websites' },
          { label: 'Accessibility', path: '/services/accessibility' },
        ],
      },
      {
        heading: 'Operations & scale',
        items: [
          { label: 'Hosting & maintenance', path: '/services/hosting' },
          { label: 'Multi-location systems', path: '/services/multi-location' },
        ],
      },
    ],
    items: [
      { label: 'Commercial', description: 'Local businesses, trades, retail and regional teams', path: '/commercial' },
      { label: 'Government', description: 'Municipalities, counties and public agencies', path: '/government' },
      { label: 'Procurement & Qualifications', description: '13-step implementation and printable overview', path: '/government/procurement' },
      { label: 'Enterprise', description: 'Multi-location standards and local workflows', path: '/enterprise' },
      { label: 'Get a Website Audit', description: 'Request a manual review of your public website', path: '/audit' },
    ],
  },
  services: {
    label: 'Services',
    overview: { label: 'Services Overview', path: '/services' },
    groups: [
      {
        heading: 'Creating a site',
        items: [
          { label: 'Website design & redesign', path: '/services/website-design' },
          { label: 'Local search & listings', path: '/services/local-search' },
        ],
      },
      {
        heading: 'Running & hardening',
        items: [
          { label: 'Inquiry routing & automation', path: '/services/automation' },
          { label: 'Hosting & maintenance', path: '/services/hosting' },
          { label: 'Accessibility', path: '/services/accessibility' },
        ],
      },
      {
        heading: 'Public & multi-location',
        items: [
          { label: 'Municipal CMS & migration', path: '/services/municipal-websites' },
          { label: 'Multi-location systems', path: '/services/multi-location' },
        ],
      },
    ],
    footerLinks: [
      { label: 'Process', path: '/process' },
      { label: 'Commercial pricing', path: '/pricing' },
    ],
  },
  work: {
    label: 'Work',
    items: [
      { label: 'Our Work', description: 'Case studies, internal work and fictional examples', path: '/work' },
      { label: 'Service estimate demo', description: 'Interactive fictional appliance repair request flow', path: '/demo/service' },
      { label: 'Municipal resident demo', description: 'Explore the fictional Town of Alder Crossing', path: '/demo/municipal' },
      { label: 'Municipal staff publishing', description: 'Simulated draft, review and release workflow', path: '/demo/municipal?view=publishing' },
      { label: 'ONE HOUSE owner preview', description: 'Multi-location concept and 24 proposed modules', path: '/enterprise#owner-preview' },
      { label: 'FYTER Digital flagship', description: 'How this website itself was built and tested', path: '/work/fyter-digital' },
    ],
  },
  resources: {
    label: 'Resources',
    items: [
      { label: 'Commercial pricing', description: 'Essential, Growth, Advanced and Enterprise options', path: '/pricing' },
      { label: 'Procurement & Qualifications', description: '13-step municipal sequence and evaluation guide', path: '/government/procurement' },
      { label: 'Delivery process', description: 'Six stages from written scope to launch handoff', path: '/process' },
      { label: 'Account & content ownership', description: 'Domains, source code, exports and access roles', path: '/process#ownership' },
      { label: 'Maintenance & support', description: 'Optional patching, restore checks and offboarding', path: '/process#support' },
      { label: 'Accessibility statement', description: 'Keyboard, contrast and public-sector testing scope', path: '/accessibility' },
      { label: 'Get a Website Audit', description: 'Request a manual review of your public site', path: '/audit' },
      { label: 'Contact FYTER Digital', description: 'Inquiries, solicitation questions and direct phone', path: '/contact' },
    ],
  },
  process: {
    label: 'Process',
    items: [
      { label: 'Delivery process', description: 'Six stages from written scope to launch handoff', path: '/process' },
      { label: 'Account & content ownership', description: 'Domains, source code, exports and access roles', path: '/process#ownership' },
      { label: 'Maintenance & support', description: 'Optional patching, restore checks and offboarding', path: '/process#support' },
      { label: 'Procurement & Qualifications', description: '13-step municipal sequence and evaluation guide', path: '/government/procurement' },
      { label: 'Accessibility statement', description: 'Keyboard, contrast and public-sector testing scope', path: '/accessibility' },
    ],
  },
} as const;

export const FOOTER_GROUPS = [
  {
    heading: 'Solutions',
    links: [
      { label: 'Commercial', path: '/commercial' },
      { label: 'Government', path: '/government' },
      { label: 'Enterprise', path: '/enterprise' },
      { label: 'Services Overview', path: '/services' },
      { label: 'Website design & redesign', path: '/services/website-design' },
      { label: 'Local search & listings', path: '/services/local-search' },
      { label: 'Inquiry routing & automation', path: '/services/automation' },
      { label: 'Municipal CMS & migration', path: '/services/municipal-websites' },
      { label: 'Accessibility', path: '/services/accessibility' },
      { label: 'Hosting & maintenance', path: '/services/hosting' },
      { label: 'Multi-location systems', path: '/services/multi-location' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About FYTER Digital', path: '/about' },
      { label: 'Our Work', path: '/work' },
      { label: 'FYTER Digital flagship', path: '/work/fyter-digital' },
      { label: 'ONE HOUSE concept', path: '/work/one-house' },
      { label: 'ONE HOUSE preview', path: '/enterprise#owner-preview' },
      { label: 'Service estimate demo', path: '/demo/service' },
      { label: 'Municipal demonstration', path: '/demo/municipal' },
      { label: 'Delivery process', path: '/process' },
      { label: 'Contact', path: '/contact' },
      { label: 'Request a Proposal', path: '/proposal' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Commercial pricing', path: '/pricing' },
      { label: 'Procurement & Qualifications', path: '/government/procurement' },
      { label: 'Get a Website Audit', path: '/audit' },
      { label: 'Account ownership', path: '/process#ownership' },
      { label: 'Maintenance & support', path: '/process#support' },
      { label: 'Accessibility Statement', path: '/accessibility' },
      { label: 'Privacy Policy', path: '/privacy' },
      { label: 'Terms of Service', path: '/terms' },
    ],
  },
] as const;

export function buildJsonLd(route: RouteMeta, productionOrigin: string | null): object[] {
  if (!route.indexable) return [];
  const baseUrl = productionOrigin ? productionOrigin.replace(/\/$/, '') : undefined;

  const org: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: COMPANY.legalName,
    alternateName: COMPANY.brandName,
    location: { '@type': 'City', name: COMPANY.locationFull },
    telephone: COMPANY.phoneHref.slice(4),
    ...(COMPANY.email ? { email: COMPANY.email } : {}),
    founder: COMPANY.coFounders.map((person) => ({
      '@type': 'Person',
      name: person.name,
    })),
    areaServed: [
      { '@type': 'City', name: 'Greenville', containedInPlace: { '@type': 'State', name: 'South Carolina' } },
      { '@type': 'City', name: 'Spartanburg', containedInPlace: { '@type': 'State', name: 'South Carolina' } },
      { '@type': 'City', name: 'Greer', containedInPlace: { '@type': 'State', name: 'South Carolina' } },
      { '@type': 'City', name: 'Mauldin', containedInPlace: { '@type': 'State', name: 'South Carolina' } },
      { '@type': 'City', name: 'Simpsonville', containedInPlace: { '@type': 'State', name: 'South Carolina' } },
      { '@type': 'City', name: 'Anderson', containedInPlace: { '@type': 'State', name: 'South Carolina' } },
      { '@type': 'Country', name: 'United States' },
    ],
  };
  const graph: object[] = [org];
  const service = route.path.startsWith('/services/');
  const publisher = baseUrl
    ? { '@id': `${baseUrl}/#organization` }
    : { '@type': 'Organization', name: COMPANY.legalName };

  if (service) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: route.navLabel,
      description: route.description,
      provider: publisher,
      areaServed: COMPANY.serviceArea,
      ...(baseUrl && { '@id': `${baseUrl}${route.path}#service`, url: baseUrl + route.path }),
    });
  }

  // Without an absolute site origin, do not publish relative entity or breadcrumb URLs.
  if (!baseUrl) return graph;
  org['@id'] = publisher['@id'];
  org.url = baseUrl + '/';
  org.logo = baseUrl + COMPANY.logo.src;

  const site = { '@id': `${baseUrl}/#website` };
  const url = baseUrl + route.path;
  if (route.id === 'home') {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      ...site,
      url,
      name: COMPANY.brandName,
      publisher,
    });
  }

  const pageTypes: Partial<Record<RouteId, string>> = {
    about: 'AboutPage',
    contact: 'ContactPage',
    services: 'CollectionPage',
    work: 'CollectionPage',
  };
  const page: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': pageTypes[route.id] ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: route.title,
    description: route.description,
    isPartOf: site,
    publisher,
    inLanguage: 'en-US',
  };
  if (service) page.mainEntity = { '@id': `${url}#service` };
  if (route.id === 'about' || route.id === 'contact') page.about = publisher;
  if (route.breadcrumb.length > 1) {
    page.breadcrumb = {
      '@type': 'BreadcrumbList',
      itemListElement: route.breadcrumb.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.label,
        item: baseUrl + crumb.path,
      })),
    };
  }

  graph.push(page);
  return graph;
}
