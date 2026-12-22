import type { ServiceSlugOption } from '../shared/inquirySchema';

export type ServiceGroup = 'Business' | 'Public sector' | 'Shared infrastructure';

export interface ServiceDetail {
  slug: Exclude<ServiceSlugOption, 'general-scope'>;
  path: string;
  group: ServiceGroup;
  figureNumber: string;
  shortTitle: string;
  heading: string;
  intro: string;
  scenarioTitle: string;
  scenarioBody: string;
  deliverables: string[];
  scopeBoundary: string;
  nextService: {
    label: string;
    path: string;
    reason: string;
  };
  primaryAction: {
    label: string;
    path: string;
  };
  secondaryAction: {
    label: string;
    path: string;
  };
  relatedDemo?: {
    label: string;
    path: string;
  };
}

export const SERVICE_DETAILS: readonly ServiceDetail[] = [
  {
    slug: 'website-design',
    path: '/services/website-design',
    group: 'Business',
    figureNumber: '01',
    shortTitle: 'Website design & redesign',
    heading: 'Website design, redesign and modernization.',
    intro: 'Build a new site around your services or improve the paths customers already use.',
    scenarioTitle: 'Worked scenario: replacing a generic contractor gallery',
    scenarioBody:
      'A regional contractor in the Upstate comes in with a single photo gallery page and a buried contact link. Customers on a phone cannot tell whether the team serves their neighborhood or handles their specific repair. We reorganize the site into distinct service and service-area pages, pair approved job photos with clear captions and permission records, and place estimate request links directly beside the scope information a homeowner needs to decide.',
    deliverables: [
      'Discovery notes confirming primary customer tasks, service areas and conversion goals',
      'Plain-language copy structure and page outline organized around services',
      'Mobile-first and desktop prototypes reviewed before full template build',
      'Image sizing and optimization using only authorized photography or original artwork',
      'Focused landing pages for core services, seasonal offers or referral campaigns',
      'Editable content templates with documented update instructions for your team',
      'URL redirect map preserving existing bookmarks and search links during a redesign',
    ],
    scopeBoundary:
      'Before production begins, the proposal confirms who writes and approves final copy, who supplies photography rights and which existing pages survive migration versus retire. Stock photography licensing and full copywriting are scoped separately when needed.',
    nextService: {
      label: 'Local search & listings',
      path: '/services/local-search',
      reason: 'Align the new service pages with how customers find your business in local search.',
    },
    primaryAction: {
      label: 'Request a Website Proposal',
      path: '/proposal?division=commercial&service=website-design',
    },
    secondaryAction: {
      label: 'Get a Free Website Audit',
      path: '/audit',
    },
    relatedDemo: {
      label: 'Try the service estimate demo',
      path: '/demo/service',
    },
  },
  {
    slug: 'local-search',
    path: '/services/local-search',
    group: 'Business',
    figureNumber: '02',
    shortTitle: 'Local search & listings',
    heading: 'Make the right location easy to find.',
    intro: 'A customer should see consistent hours, contact details and directions wherever they start.',
    scenarioTitle: 'Worked scenario: a business moving premises',
    scenarioBody:
      'When a shop or office moves across town, outdated addresses linger across search profiles, old footers, printed decals and map pins. We audit the landing pages customers reach first, align on-page structured data and internal links with the verified address, guide updates inside Google Business Profile and Apple Business Connect, and point any QR or NFC signs to a stable destination URL you control so physical materials stay accurate.',
    deliverables: [
      'On-page SEO review of titles, headings, service descriptions and geographic relevance',
      'Internal link cleanup so service pages reinforce primary contact and location pages',
      'Structured data markup generated strictly from verified, published business facts',
      'Access and consistency check for Google Business Profile and Apple Business Connect',
      'Neutral review invitation links without gating or selective solicitation',
      'QR and NFC destination landing pages with clean redirect hygiene',
      'Landing page verification and approved analytics measurement plan',
    ],
    scopeBoundary:
      'External directory approvals, search engine rankings, map pin placements and customer review sentiment remain outside scope guarantees. Third-party listing changes depend on provider access, verification rules and approval timelines.',
    nextService: {
      label: 'Inquiry routing & automation',
      path: '/services/automation',
      reason: 'Make sure every call, click or form submission from search reaches the right person.',
    },
    primaryAction: {
      label: 'Request a Website Proposal',
      path: '/proposal?division=commercial&service=local-search',
    },
    secondaryAction: {
      label: 'Get a Free Website Audit',
      path: '/audit',
    },
  },
  {
    slug: 'automation',
    path: '/services/automation',
    group: 'Business',
    figureNumber: '03',
    shortTitle: 'Inquiry routing & automation',
    heading: 'Give each inquiry a next step.',
    intro: 'Map the journey from form or booking request to a named person on your team.',
    scenarioTitle: 'Worked scenario: tracing a repair inquiry',
    scenarioBody:
      'A homeowner submits a repair request on Friday evening and hears nothing because the notification went to an unmonitored inbox. We map every field collected on the website to the destination customer relationship management (CRM) record, tag the source page, define who receives the notification, handle duplicate submissions, document what happens if a webhook or email relay fails, and verify a real test receipt at the receiving end before launch.',
    deliverables: [
      'Field-by-field mapping between web forms and CRM or inbox records',
      'Source tracking and division routing rules tied to clear team owners',
      'Scheduling handoff distinguishing a booking request from a confirmed appointment',
      'Confirmation messaging and duplicate-submission protection',
      'Failure escalation path defining alerts and fallback email review when delivery fails',
      'End-to-end test receipt verification logged before go-live',
    ],
    scopeBoundary:
      'Third-party software permissions, platform subscriptions, API rate limits and messaging consent requirements must be confirmed with each vendor before implementation. Coordinating routing across multiple branches is scoped through our Enterprise approach.',
    nextService: {
      label: 'Multi-location systems',
      path: '/services/multi-location',
      reason: 'Extend consistent routing rules and local review when operating more than one branch.',
    },
    primaryAction: {
      label: 'Discuss an Enterprise Project',
      path: '/proposal?division=enterprise&service=automation',
    },
    secondaryAction: {
      label: 'Get a Free Website Audit',
      path: '/audit',
    },
  },
  {
    slug: 'municipal-websites',
    path: '/services/municipal-websites',
    group: 'Public sector',
    figureNumber: '04',
    shortTitle: 'Municipal CMS & migration',
    heading: 'Municipal CMS, migration and resident services.',
    intro: 'Plan the move from a legacy site without losing the documents residents depend on.',
    scenarioTitle: 'Worked scenario: preserving an agenda archive with old bookmarks',
    scenarioBody:
      'Residents and local reporters often bookmark deep links to meeting agendas, permit packets and water notices. Moving to a new content management system without an inventory breaks those links. We catalog existing pages and files with department owners, decide what to retain, rewrite, archive or retire, build redirect rules for high-use records, and pair resident-friendly HTML views with editorial roles your staff can actually sustain.',
    deliverables: [
      'Task-based public information architecture centered on resident verbs',
      'CMS selection notes matching staff size, approval chains and export freedom',
      'Content owner matrix and role-based publishing workflow',
      'Legacy export assessment, migration reconciliation and document remediation plan',
      'Redirect map protecting bookmarked agendas, ordinances and forms',
      'Search boundaries, resident portal links and scoped third-party integrations',
      'Hands-on staff editor training, written guides and post-launch support options',
    ],
    scopeBoundary:
      'Record retention schedules, archival authority and public-records compliance decisions remain with the agency’s designated owners. Third-party payment, GIS, code and employment portals depend on vendor licensing and authorization.',
    nextService: {
      label: 'Accessibility for pages & documents',
      path: '/services/accessibility',
      reason: 'Address templates, forms and legacy PDFs alongside your migration plan.',
    },
    primaryAction: {
      label: 'View Procurement & Qualifications',
      path: '/government/procurement',
    },
    secondaryAction: {
      label: 'Request a Municipal Proposal',
      path: '/proposal?division=government&service=municipal-websites',
    },
    relatedDemo: {
      label: 'Explore the municipal demonstration',
      path: '/demo/municipal',
    },
  },
  {
    slug: 'accessibility',
    path: '/services/accessibility',
    group: 'Public sector',
    figureNumber: '05',
    shortTitle: 'Accessibility',
    heading: 'Accessibility for pages and documents.',
    intro: 'Start with the tasks people rely on, then check the templates and files behind them.',
    scenarioTitle: 'Worked scenario: making a council packet usable on every device',
    scenarioBody:
      'A multi-page scanned council packet slows down mobile readers and blocks screen-reader navigation. Rather than relying only on an automated scan score, we recommend structured HTML pages for core notices and agendas where appropriate, inspect existing PDFs for headings, tags, reading order, table headers and descriptive link names, and test core resident or customer tasks by keyboard, zoom and assistive technology.',
    deliverables: [
      'Task-focused review of templates, navigation, forms and high-traffic documents',
      'Recommendations separating structured HTML publishing from downloadable files',
      'PDF assessment criteria covering headings, tag tree, reading order and tables',
      'Keyboard, visible focus, contrast, 200% zoom and mobile reflow testing',
      'Automated checks paired with manual verification and screen-reader spot checks',
      'Prioritized issue log, remediation tracking, retest notes and editorial coaching',
      'Plain-language accessibility feedback channel for visitors',
    ],
    scopeBoundary:
      'We separate legacy document backlogs from newly published content and third-party vendor services. FYTER Digital does not issue legal opinions or compliance certifications. For covered public entities, the ADA Title II rule generally specifies WCAG 2.1 Level AA; our engineering objective for this site is WCAG 2.2 Level AA.',
    nextService: {
      label: 'Hosting, maintenance & recovery',
      path: '/services/hosting',
      reason: 'Keep accessible templates intact through patches, content updates and releases.',
    },
    primaryAction: {
      label: 'Explore Government Services',
      path: '/government',
    },
    secondaryAction: {
      label: 'Read our Accessibility Statement',
      path: '/accessibility',
    },
  },
  {
    slug: 'hosting',
    path: '/services/hosting',
    group: 'Shared infrastructure',
    figureNumber: '06',
    shortTitle: 'Hosting & maintenance',
    heading: 'Hosting, maintenance and recovery.',
    intro: 'Define who can publish an update, who watches for failures and how to restore the site.',
    scenarioTitle: 'Worked scenario: recovering cleanly from a failed release',
    scenarioBody:
      'A routine plug-in or layout update breaks a live inquiry form during business hours. Without a staging environment and tested backup, the team loses both time and leads while troubleshooting in public. We separate preview from production, maintain TLS and scheduled updates, document rollback steps before publishing, and verify backup restores on a schedule so recovery is proven rather than assumed.',
    deliverables: [
      'Separated staging/preview and production deployment environments',
      'HTTPS/TLS configuration, security headers and uptime monitoring setup',
      'Agreed patch cycle for platform, dependency and runtime maintenance',
      'Automated backup schedule paired with periodic restore verification checks',
      'Documented rollback procedure and release checklist',
      'Plain-language maintenance summaries and municipal support coordination',
      'Clean content export and account transfer documentation for offboarding',
    ],
    scopeBoundary:
      'Specific uptime targets, recovery objectives, response windows, renewal terms and hosting account ownership are defined individually in each written service agreement. Ongoing maintenance is optional and separated from initial build costs.',
    nextService: {
      label: 'Website design & redesign',
      path: '/services/website-design',
      reason: 'Review whether underlying templates need structural cleanup before ongoing care.',
    },
    primaryAction: {
      label: 'Request a Proposal',
      path: '/proposal?service=hosting',
    },
    secondaryAction: {
      label: 'Compare Commercial Options',
      path: '/pricing',
    },
  },
  {
    slug: 'multi-location',
    path: '/services/multi-location',
    group: 'Shared infrastructure',
    figureNumber: '07',
    shortTitle: 'Multi-location systems',
    heading: 'Keep every location accurate.',
    intro: 'Set the fields every location shares and the details each manager can change.',
    scenarioTitle: 'Worked scenario: opening a second branch',
    scenarioBody:
      'When an organization opens a second location, brand rules often collide with urgent local updates like holiday hours or phone forwarding. We establish a structured location record separating central standards (brand templates, approved media, domain rules) from local fields (branch hours, contact routing, local listings and in-store signage checklists), then prove the handoff with a single-branch pilot before expanding across sites.',
    deliverables: [
      'Structured location record separating locked standards from editable branch fields',
      'Consistent local landing page template ready for each new branch',
      'Listing access register covering search profiles and map ownership',
      'Call and inquiry routing rules mapped to each local office',
      'In-store signage and QR/NFC update checklist tied to website destinations',
      'Neutral review ownership and exception review workflow',
      'Pilot acceptance test plan starting with one location',
    ],
    scopeBoundary:
      'External vendor dependencies, franchise approvals, loyalty tools, inventory feeds and point-of-sale connections require separate feasibility and data reviews before committing to integration scope. ONE HOUSE is presented as a concept architecture, not a live customer platform.',
    nextService: {
      label: 'Explore the ONE HOUSE concept',
      path: '/enterprise',
      reason: 'See how shared standards, local details and owner review connect in a concept architecture.',
    },
    primaryAction: {
      label: 'Discuss a Multi-Location Project',
      path: '/proposal?division=enterprise&service=multi-location',
    },
    secondaryAction: {
      label: 'Get a Free Website Audit',
      path: '/audit',
    },
  },
] as const;

export const SERVICE_GROUPS: readonly { group: ServiceGroup; summary: string }[] = [
  {
    group: 'Business',
    summary: 'Help local and regional customers understand the job, verify service area and reach your team.',
  },
  {
    group: 'Public sector',
    summary: 'Support resident self-service, structured migrations and accessible publishing workflows.',
  },
  {
    group: 'Shared infrastructure',
    summary: 'Protect updates, backups and consistency whether you operate one site or many locations.',
  },
] as const;

export function getServiceBySlug(slug: string): ServiceDetail | undefined {
  return SERVICE_DETAILS.find((s) => s.slug === slug);
}
