import type { ServiceSlugOption } from '../shared/inquirySchema';

export type ServiceGroup = 'Business' | 'Public sector' | 'Shared infrastructure';
export type ServiceAudience = 'commercial' | 'government' | 'enterprise';
export type ServiceNeed =
  | 'find-and-request'
  | 'local-visibility'
  | 'routing-and-ops'
  | 'public-publishing'
  | 'accessibility-and-docs'
  | 'hosting-and-recovery'
  | 'multi-location';
export type ServiceScopeStatus =
  | 'Included in base scope'
  | 'Scoped by agreement'
  | 'Concept architecture';

export interface ServiceDetail {
  slug: Exclude<ServiceSlugOption, 'general-scope'>;
  path: string;
  group: ServiceGroup;
  figureNumber: string;
  shortTitle: string;
  heading: string;
  intro: string;
  audience: readonly ServiceAudience[];
  buyerNeed: readonly ServiceNeed[];
  features: readonly string[];
  scopeStatus: ServiceScopeStatus;
  outcome: string;
  shortExplanation: string;
  example: {
    title: string;
    label: string;
    columns: readonly [string, string];
    rows: readonly { item: string; before: string; after: string }[];
    note: string;
  };
  scenarioTitle: string;
  scenarioBody: string;
  deliverables: readonly string[];
  options: readonly string[];
  exclusions: readonly string[];
  clientInputs: readonly string[];
  implementationSteps: readonly { step: string; title: string; detail: string }[];
  ownerAfterLaunch: string;
  integrationNotes: string;
  support: string;
  scopeBoundary: string;
  evidenceLinks: readonly {
    label: string;
    path: string;
    kind: 'demo' | 'case' | 'artifact' | 'process';
  }[];
  guideIds: readonly string[];
  relatedSlugs: readonly Exclude<ServiceSlugOption, 'general-scope'>[];
  faq: readonly { question: string; answer: string }[];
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
    shortTitle: 'Website design & modernization',
    heading: 'Help people find the right service and take the next step.',
    intro: 'Build a new site around your services or reorganize pages customers already use.',
    audience: ['commercial', 'enterprise'],
    buyerNeed: ['find-and-request'],
    features: ['Service page architecture', 'Mobile-first templates', 'Redirect planning'],
    scopeStatus: 'Included in base scope',
    outcome: 'Visitors quickly confirm whether you serve their area and can send a complete inquiry from a phone.',
    shortExplanation:
      'Replaces buried menus and vague galleries with clear service pages, readable layouts and direct estimate or contact paths.',
    example: {
      title: 'Illustrative navigation cleanup',
      label: 'Example comparison · Fictional trade site',
      columns: ['Previous menu problem', 'New task-based map'],
      rows: [
        {
          item: 'Top menu',
          before: 'Home · Gallery · Info · About Us · More',
          after: 'Services · Service Area · Request an Estimate · Contact',
        },
        {
          item: 'Finding a repair',
          before: 'Single photo gallery with no appliance labels',
          after: 'Dedicated pages for Washer, Dryer and Refrigerator repairs',
        },
        {
          item: 'Next step on mobile',
          before: 'Buried mailto link in footer',
          after: 'Direct request button beside each service scope',
        },
        {
          item: 'Replaced URLs',
          before: 'Old bookmarks hit 404 errors',
          after: 'Planned 301 redirect map for preserved links',
        },
      ],
      note: 'Illustrative text example showing how information architecture simplifies the customer path.',
    },
    scenarioTitle: 'Worked scenario: replacing a generic contractor gallery',
    scenarioBody:
      'A regional contractor in the Upstate comes in with a single photo gallery page and a buried contact link. Customers on a phone cannot tell whether the team serves their neighborhood or handles their specific repair. We reorganize the site into distinct service and service-area pages, pair approved job photos with clear captions and permission records, and place estimate request links directly beside the scope information a homeowner needs to decide.',
    deliverables: [
      'Discovery notes confirming primary customer tasks, service areas and conversion goals',
      'Page map and navigation outline organized around services people search for',
      'Responsive mobile and desktop templates for core services and contact paths',
      'Content decision register marking pages to keep, rewrite, merge or retire',
      'URL redirect plan preserving existing bookmarks and links for replaced pages',
      'Editing instructions and documented handoff notes for your team',
      'Launch checks covering forms, keyboard access, contrast and mobile layout',
    ],
    options: [
      'Full copywriting and editorial interviews scoped separately',
      'Authorized photography or original visual assets',
      'Large multi-hundred-page content migrations',
      'Custom web applications, portals or calculators',
    ],
    exclusions: [
      'Unlicensed stock media or competitor photography',
      'Unverified third-party claims, ratings or testimonials',
      'Custom ERP or point-of-sale replacements unless scoped separately',
    ],
    clientInputs: [
      'Current website URL and registrar / DNS owner contact',
      'Named approver responsible for final wording and service claims',
      'Authorized logo files, brand details and permission-cleared photos',
      'List of priority services and actual geographic service areas',
    ],
    implementationSteps: [
      {
        step: '01',
        title: 'Map tasks & content',
        detail: 'Audit the current menu, list every service you offer and confirm who approves copy and owns the domain.',
      },
      {
        step: '02',
        title: 'Prototype & build templates',
        detail: 'Review a working mobile and desktop path before finishing service pages, contact forms and redirects.',
      },
      {
        step: '03',
        title: 'Verify & hand off',
        detail: 'Run device, keyboard, link and receipt checks, then transfer editing access and written instructions.',
      },
    ],
    ownerAfterLaunch:
      'Your organization retains the domain, approved copy, media exports and agreed template files. Ongoing care is optional and separate.',
    integrationNotes:
      'Form delivery, scheduling links and analytics tags are configured only after confirming provider access and privacy choices.',
    support:
      'Post-launch edits can be handled by your staff using the editing guide or scoped under an optional maintenance agreement.',
    scopeBoundary:
      'Before production begins, the proposal confirms who writes and approves final copy, who supplies photography rights and which existing pages survive migration versus retire. Stock photography licensing and full copywriting are scoped separately when needed.',
    evidenceLinks: [
      { label: 'Try the service estimate demo', path: '/demo/service', kind: 'demo' },
      { label: 'See how FYTER built this site', path: '/work/fyter-digital', kind: 'case' },
      { label: 'Compare commercial options', path: '/pricing', kind: 'artifact' },
    ],
    guideIds: [],
    relatedSlugs: ['local-search', 'automation'],
    faq: [
      {
        question: 'Can you use the domain we already own?',
        answer:
          'Usually, if your organization can access the registrar. We’ll check who controls the account and plan the change before launch.',
      },
      {
        question: 'Do we have to write all the copy ourselves?',
        answer:
          'We provide the page outline and plain-language structure in base scope. Full copywriting and subject-matter interviews can be quoted separately.',
      },
      {
        question: 'Can we start by reviewing our current website?',
        answer:
          'Yes. Request a manual audit with your current URL and the main customer task you want to improve.',
      },
    ],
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
      label: 'Request a website review',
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
    heading: 'Make your hours, services and locations agree.',
    intro: 'Customers should see accurate hours, addresses, phone numbers and directions wherever they search.',
    audience: ['commercial', 'enterprise'],
    buyerNeed: ['local-visibility'],
    features: ['Listing reconciliation', 'Structured business facts', 'Neutral review links'],
    scopeStatus: 'Included in base scope',
    outcome: 'Consistent business information across your website, search profiles, map pins and printed QR links.',
    shortExplanation:
      'Aligns location pages, structured facts and external profile guidance so customers never hit outdated addresses or closed hours.',
    example: {
      title: 'Fictional listing discrepancy check',
      label: 'Example checklist · Fictional relocated branch',
      columns: ['Website location page', 'External directory listing'],
      rows: [
        {
          item: 'Street address',
          before: '142 Oak Creek Rd (new office)',
          after: '88 Mill St (stale listing — update required)',
        },
        {
          item: 'Saturday hours',
          before: 'Closed Saturdays',
          after: 'Open 9:00 AM–1:00 PM (conflict flagged)',
        },
        {
          item: 'Primary phone',
          before: '(555) 014-2210 direct line',
          after: '(555) 014-2299 disconnected fax line',
        },
        {
          item: 'QR sign target',
          before: 'Stable branded page you control',
          after: 'Direct temporary link printed on decals',
        },
      ],
      note: 'Fictional example illustrating a reconciliation checklist before submitting updates to external providers.',
    },
    scenarioTitle: 'Worked scenario: a business moving premises',
    scenarioBody:
      'When a shop or office moves across town, outdated addresses linger across search profiles, old footers, printed decals and map pins. We audit the landing pages customers reach first, align on-page structured data and internal links with the verified address, guide updates inside Google Business Profile and Apple Business Connect, and point any QR or NFC signs to a stable destination URL you control so physical materials stay accurate.',
    deliverables: [
      'Reconciliation checklist comparing published name, address or service area, phone, hours and categories',
      'Location and service landing page audit with clear internal link improvements',
      'Structured data markup generated strictly from verified, published business facts',
      'Access and update checklist for Google Business Profile and Apple Business Connect',
      'Map destination verification and stable URL rules for printed materials',
      'Neutral review invitation link setup with normal URL fallback (no review gating)',
    ],
    options: [
      'Branded QR and NFC signage destination pages scoped by location',
      'Multi-branch listing audit across regional directories',
      'Approved local analytics event setup after privacy review',
    ],
    exclusions: [
      'Guaranteed search rankings, traffic volume or map-pack placement',
      'Guaranteed provider approval timing for Google or Apple verification',
      'Invented service areas, virtual offices or selective review gating',
    ],
    clientInputs: [
      'Verified legal/display name, phone, hours and physical address or service area',
      'Owner or manager access to Google Business Profile and Apple Business Connect',
      'Photos of current signage or QR materials if updating destinations',
    ],
    implementationSteps: [
      {
        step: '01',
        title: 'Inventory mismatches',
        detail: 'Compare your website pages, maps and primary profiles against your approved source-of-truth facts.',
      },
      {
        step: '02',
        title: 'Align pages & markup',
        detail: 'Update location pages, internal links, map URLs and structured facts so every page agrees.',
      },
      {
        step: '03',
        title: 'Verify & submit updates',
        detail: 'Document profile access, apply approved edits and track pending vendor verifications honestly.',
      },
    ],
    ownerAfterLaunch:
      'Your organization remains the primary owner of Google Business Profile, Apple Business Connect and all destination URLs.',
    integrationNotes:
      'External profile edits rely on provider verification steps, postcards, phone checks or video review outside FYTER Digital’s control.',
    support:
      'Optional periodic accuracy checks can be scheduled ahead of holiday hours, moves or seasonal service changes.',
    scopeBoundary:
      'External directory approvals, search engine rankings, map pin placements and customer review sentiment remain outside scope guarantees. Third-party listing changes depend on provider access, verification rules and approval timelines.',
    evidenceLinks: [
      { label: 'Request a website audit', path: '/audit', kind: 'artifact' },
      { label: 'Preview multi-location concept', path: '/enterprise#owner-preview', kind: 'demo' },
      { label: 'Review inquiry routing', path: '/services/automation', kind: 'process' },
    ],
    guideIds: [],
    relatedSlugs: ['website-design', 'automation'],
    faq: [
      {
        question: 'Can you guarantee a #1 local search ranking?',
        answer:
          'No. We fix factual consistency, page clarity, structured data and access hygiene—search ranking and directory approval remain controlled by each provider.',
      },
      {
        question: 'How long does Google or Apple verification take?',
        answer:
          'Timing depends entirely on each provider’s verification method and review queue. We prepare accurate records and guide your team through the process.',
      },
      {
        question: 'Do QR and NFC review links still work without a phone camera scan?',
        answer:
          'Yes. We pair every QR or NFC destination with a plain, readable web URL so customers can always reach the page directly.',
      },
    ],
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
      label: 'Request a website review',
      path: '/audit',
    },
  },
  {
    slug: 'automation',
    path: '/services/automation',
    group: 'Business',
    figureNumber: '03',
    shortTitle: 'Inquiry routing & automation',
    heading: 'Give every request a clear next stop.',
    intro: 'Trace each form or estimate request from selection to validated delivery and named team follow-up.',
    audience: ['commercial', 'enterprise'],
    buyerNeed: ['routing-and-ops', 'find-and-request'],
    features: ['Field-to-CRM mapping', 'Duplicate protection', 'Failure escalation'],
    scopeStatus: 'Scoped by agreement',
    outcome: 'Every valid customer inquiry arrives at an accountable owner with a clear receipt and fallback path if delivery fails.',
    shortExplanation:
      'Separates estimate intake, appointment requests and confirmed bookings while defining exact field maps, privacy choices and failure handling.',
    example: {
      title: 'Request routing path & field map',
      label: 'Customer-side example · Back-office steps illustrative',
      columns: ['Stage', 'What is checked or sent'],
      rows: [
        {
          item: '01 · Service selection',
          before: 'Live browser step (demo)',
          after: 'Appliance + matching symptom + visit preference',
        },
        {
          item: '02 · Validated request',
          before: 'Schema & origin check',
          after: 'Required contact fields, duplicate key & honeypot',
        },
        {
          item: '03 · Accountable owner',
          before: 'Illustrative routing matrix',
          after: 'Commercial desk, branch inbox or approved CRM',
        },
        {
          item: '04 · Receipt or exception',
          before: 'Explicit outcome state',
          after: 'Reference receipt on accept; fallback alert on failure',
        },
      ],
      note: 'The estimate flow runs client-side as a demonstration. Back-office CRM sync, scheduling and notifications are illustrative until wired and tested with your provider.',
    },
    scenarioTitle: 'Worked scenario: tracing a repair inquiry',
    scenarioBody:
      'A homeowner submits a repair request on Friday evening and hears nothing because the notification went to an unmonitored inbox. We map every field collected on the website to the destination customer relationship management (CRM) record, tag the source page, define who receives the notification, handle duplicate submissions, document what happens if a webhook or email relay fails, and verify a real test receipt at the receiving end before launch.',
    deliverables: [
      'Field-by-field mapping matrix between website forms and inbox or CRM records',
      'Destination matrix assigning accountable owners per division, service or branch',
      'Explicit separation between estimate intake, appointment requests, confirmed bookings and sales',
      'Privacy notice hooks, duplicate-submission protection and rate-limit rules',
      'Failure escalation path defining fallback storage and manual review on outage',
      'Isolated synthetic test plan verifying accept, duplicate, validation and failure states',
    ],
    options: [
      'CRM webhook or API integration after vendor permission review',
      'Scheduling handoff or booking-request notifications',
      'Approved SMS or email follow-up reminders requiring consent rules',
    ],
    exclusions: [
      'Unpermitted scraping or undocumented third-party APIs',
      'Cold outreach spam or non-consented SMS messaging',
      'Vendor subscription fees or enterprise CRM licensing',
    ],
    clientInputs: [
      'Named inbox or CRM owner who monitors incoming requests',
      'Vendor API docs, sandbox credentials and rate limits for any connected system',
      'Approved privacy wording and retention expectations',
    ],
    implementationSteps: [
      {
        step: '01',
        title: 'Map fields & owners',
        detail: 'List every question asked, its destination field and the person responsible for replying.',
      },
      {
        step: '02',
        title: 'Configure safeguards',
        detail: 'Add validation, duplicate handling, clear privacy wording and an unconfirmed-delivery retry path.',
      },
      {
        step: '03',
        title: 'Run synthetic tests',
        detail: 'Verify clean delivery, validation errors, duplicates and fallback behavior before turning intake live.',
      },
    ],
    ownerAfterLaunch:
      'Your team owns the receiving inbox, CRM records and configured webhook keys; FYTER provides the documented field map and test checklist.',
    integrationNotes:
      'CRM, scheduling, notifications and review follow-up require explicit vendor permission, sandbox access and end-to-end delivery testing before launch.',
    support:
      'Delivery checks and credential rotation can be included in an optional ongoing maintenance plan.',
    scopeBoundary:
      'Third-party software permissions, platform subscriptions, API rate limits and messaging consent requirements must be confirmed with each vendor before implementation. Coordinating routing across multiple branches is scoped through our Enterprise approach.',
    evidenceLinks: [
      { label: 'Try the service estimate demo', path: '/demo/service', kind: 'demo' },
      { label: 'Review how this site handles inquiries', path: '/work/fyter-digital', kind: 'case' },
      { label: 'See multi-location routing', path: '/services/multi-location', kind: 'process' },
    ],
    guideIds: [],
    relatedSlugs: ['multi-location', 'website-design'],
    faq: [
      {
        question: 'Will this connect to our CRM?',
        answer:
          'We’ll check what your provider allows, map the fields and agree how to handle a failed delivery before we include the connection.',
      },
      {
        question: 'Is an estimate request the same as a confirmed booking?',
        answer:
          'No. We clearly separate intake requests from confirmed appointments so customers never assume a slot is booked before your team confirms it.',
      },
      {
        question: 'What happens if an email relay or webhook goes down?',
        answer:
          'We define an unconfirmed-delivery state that preserves the buyer’s draft and retry reference rather than falsely claiming the message arrived.',
      },
    ],
    nextService: {
      label: 'Multi-location systems',
      path: '/services/multi-location',
      reason: 'Extend consistent routing rules and local review when operating more than one branch.',
    },
    primaryAction: {
      label: 'Request an Automation Proposal',
      path: '/proposal?division=commercial&service=automation&tier=growth',
    },
    secondaryAction: {
      label: 'Request a website review',
      path: '/audit',
    },
    relatedDemo: {
      label: 'Try the service estimate demo',
      path: '/demo/service',
    },
  },
  {
    slug: 'municipal-websites',
    path: '/services/municipal-websites',
    group: 'Public sector',
    figureNumber: '04',
    shortTitle: 'Municipal CMS & migration',
    heading: 'Help residents find answers and staff publish with confidence.',
    intro: 'Plan the move from a legacy site with clear department roles, accessible records and preserved bookmarks.',
    audience: ['government'],
    buyerNeed: ['public-publishing', 'accessibility-and-docs'],
    features: ['Department roles & review', 'Legacy URL redirects', 'Accessible HTML records'],
    scopeStatus: 'Scoped by agreement',
    outcome: 'Residents locate agendas, permits and notices quickly while clerks publish through review, approval and release roles.',
    shortExplanation:
      'Pairs task-based resident navigation and role-based staff publishing with careful migration mapping so old public bookmarks keep working.',
    example: {
      title: 'Agenda URL migration trace',
      label: 'Fictional example · Town of Alder Crossing',
      columns: ['Legacy record & owner', 'Accessible replacement & signoff'],
      rows: [
        {
          item: 'Old URL',
          before: '/docs/2024/oct_8_council_scan.pdf',
          after: '301 redirect → /meetings/2024-10-08-council-agenda',
        },
        {
          item: 'Readable format',
          before: 'Unsearchable scanned packet only',
          after: 'Structured HTML agenda + tagged PDF attachment',
        },
        {
          item: 'Department owner',
          before: 'Unassigned shared folder',
          after: 'Town Clerk author → Reviewer → Publisher',
        },
        {
          item: 'Signoff check',
          before: 'Published directly to live site',
          after: 'HTML alternative & link check verified before release',
        },
      ],
      note: 'Fictional municipal record trace demonstrating how legacy bookmarks survive a CMS migration with named ownership.',
    },
    scenarioTitle: 'Worked scenario: preserving an agenda archive with old bookmarks',
    scenarioBody:
      'Residents and local reporters often bookmark deep links to meeting agendas, permit packets and water notices. Moving to a new content management system without an inventory breaks those links. We catalog existing pages and files with department owners, decide what to retain, rewrite, archive or retire, build redirect rules for high-use records, and pair resident-friendly HTML views with editorial roles your staff can actually sustain.',
    deliverables: [
      'Task-based public navigation centered on what residents need to do',
      'CMS evaluation notes matching staff capacity, approval roles and export freedom',
      'Department ownership matrix with author, reviewer and publisher roles',
      'Legacy content inventory, migration reconciliation and document triage plan',
      'Redirect map protecting bookmarked agendas, ordinances, minutes and forms',
      'Clear boundaries identifying external portals for payments, GIS, code or permits',
      'Hands-on staff editor training, plain-language guides and optional support scope',
    ],
    options: [
      'PDF remediation batches for high-priority historical packets',
      'Dedicated archive strategy separating current notices from historical records',
      'Vendor coordination for GIS, utility billing or citizen-request portals',
    ],
    exclusions: [
      'Legal retention schedules or public-records compliance rulings',
      'Payments, tax records or permitting software hosted by separate vendors',
      'Automated virus scanning of arbitrary public uploads without scoped tooling',
    ],
    clientInputs: [
      'Existing site export or content inventory with department contacts',
      'Designated clerk or communications lead for publishing approval',
      'List of third-party vendor portals linked from the municipal site',
    ],
    implementationSteps: [
      {
        step: '01',
        title: 'Inventory & triage',
        detail: 'Catalog pages, documents and bookmarks with department owners before picking what moves forward.',
      },
      {
        step: '02',
        title: 'Configure roles & migrate',
        detail: 'Set up draft/review/publish workflows, move priority HTML content and map legacy redirects.',
      },
      {
        step: '03',
        title: 'Train staff & verify',
        detail: 'Test real clerk tasks with your team, verify links and document ownership before launch.',
      },
    ],
    ownerAfterLaunch:
      'The agency owns its domain, content exports, document archive and staff publishing accounts, with documented exit procedures.',
    integrationNotes:
      'Payment, GIS, municipal code, records request and employment systems remain linked clearly or integrated only where vendor terms allow.',
    support:
      'Training, release review and optional ongoing maintenance are scoped transparently in your written agreement or solicitation response.',
    scopeBoundary:
      'Record retention schedules, archival authority and public-records compliance decisions remain with the agency’s designated owners. Third-party payment, GIS, code and employment portals depend on vendor licensing and authorization.',
    evidenceLinks: [
      { label: 'Explore resident meeting view', path: '/demo/municipal?view=meetings', kind: 'demo' },
      { label: 'Try staff publishing simulation', path: '/demo/municipal?view=publishing', kind: 'demo' },
      { label: 'Agency evaluation & procurement', path: '/government/procurement', kind: 'artifact' },
    ],
    guideIds: [],
    relatedSlugs: ['accessibility', 'hosting'],
    faq: [
      {
        question: 'Can we publish our own updates?',
        answer:
          'We’ll define which people can edit, review and publish, then test those roles with your staff.',
      },
      {
        question: 'Do you respond to formal RFPs and municipal solicitations?',
        answer:
          'Yes. Share the public notice, deadline and permitted contact rules through our Procurement & Qualifications page.',
      },
      {
        question: 'Will residents keep working links to old agendas and ordinances?',
        answer:
          'Yes for inventoried URLs. We build and test redirect maps for high-use bookmarks before launch.',
      },
    ],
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
    heading: 'Find the barriers that keep people from finishing a task.',
    intro: 'Inspect real templates, forms, keyboard paths and public documents—not just an automated scan score.',
    audience: ['government', 'commercial', 'enterprise'],
    buyerNeed: ['accessibility-and-docs'],
    features: ['Keyboard & AT testing', 'HTML + PDF triage', 'Editor coaching'],
    scopeStatus: 'Included in base scope',
    outcome: 'Visitors using keyboards, zoom or screen readers can read essential notices and complete forms without dead ends.',
    shortExplanation:
      'Pairs labeled form controls, helpful errors and structured HTML alternatives with practical PDF review and staff training.',
    example: {
      title: 'Labeled form field & accessible notice',
      label: 'Sample remediation patterns',
      columns: ['Barrier pattern', 'Accessible fix'],
      rows: [
        {
          item: 'Form input label',
          before: 'Placeholder-only “Phone” with generic “Error” text',
          after: 'Persistent <label>, required cue and field-specific recovery message',
        },
        {
          item: 'Meeting agenda',
          before: 'Image-only scanned PDF with no heading structure',
          after: 'Readable HTML agenda summary paired with tagged PDF packet',
        },
        {
          item: 'Keyboard path',
          before: 'Unlabeled icon button; invisible focus outline',
          after: 'Clear accessible name and high-contrast two-tone focus ring',
        },
        {
          item: 'Assistance path',
          before: 'No way to report an inaccessible file',
          after: 'Plain-language request channel naming contact and response workflow',
        },
      ],
      note: 'Representative technical patterns only; not a legal compliance opinion or automatic conformance certificate.',
    },
    scenarioTitle: 'Worked scenario: making a council packet usable on every device',
    scenarioBody:
      'A multi-page scanned council packet slows down mobile readers and blocks screen-reader navigation. Rather than relying only on an automated scan score, we recommend structured HTML pages for core notices and agendas where appropriate, inspect existing PDFs for headings, tags, reading order, table headers and descriptive link names, and test core resident or customer tasks by keyboard, zoom and assistive technology.',
    deliverables: [
      'Representative page, form and downloadable document inventory',
      'Keyboard, visible focus, contrast, 200% zoom and mobile reflow checks',
      'Assistive-technology spot checks paired with automated scan findings',
      'Prioritized remediation log separating site templates, new files and legacy backlogs',
      'Structured HTML alternatives for core notices and agendas where suitable',
      'Retest notes after fixes plus practical editor training for ongoing publishing',
      'Clear assistance-request instructions for visitors encountering barriers',
    ],
    options: [
      'Remediation of prioritized legacy PDF archives',
      'Independent third-party VPAT / conformance audit coordination when required by RFP',
      'Quarterly re-checks following major content or template updates',
    ],
    exclusions: [
      'Legal opinions, regulatory determinations or guaranteed compliance certificates',
      'Uncontrolled third-party payment, GIS or records portals outside our code access',
      '“One-line overlay widgets” claiming automatic accessibility compliance',
    ],
    clientInputs: [
      'Representative URLs and highest-traffic PDF files or forms',
      'List of external vendor portals embedded or linked from the site',
      'Contact person designated to respond to visitor assistance requests',
    ],
    implementationSteps: [
      {
        step: '01',
        title: 'Inventory & test tasks',
        detail: 'Check templates, forms and priority documents by keyboard, zoom, contrast and assistive tech.',
      },
      {
        step: '02',
        title: 'Fix & label clearly',
        detail: 'Remediate template barriers, move key notices into HTML and clarify vendor portal boundaries.',
      },
      {
        step: '03',
        title: 'Retest & coach editors',
        detail: 'Verify fixes against the original issue log and train staff to keep new content accessible.',
      },
    ],
    ownerAfterLaunch:
      'Your team owns the remediation log, editor checklist and accessible templates; external portals remain owned by their respective vendors.',
    integrationNotes:
      'Embedded third-party forms, maps and portals are documented separately so your agency knows which barriers require vendor tickets.',
    support:
      'Ongoing document checks and template regression tests can be added to a periodic maintenance agreement.',
    scopeBoundary:
      'We separate legacy document backlogs from newly published content and third-party vendor services. FYTER Digital does not issue legal opinions or compliance certifications. For covered public entities, the ADA Title II rule generally specifies WCAG 2.1 Level AA; our engineering objective for this site is WCAG 2.2 Level AA.',
    evidenceLinks: [
      { label: 'Read our Accessibility Statement', path: '/accessibility', kind: 'artifact' },
      { label: 'Explore Government Services', path: '/government', kind: 'process' },
      { label: 'Review HTML agenda example', path: '/demo/municipal?view=meetings', kind: 'demo' },
    ],
    guideIds: [],
    relatedSlugs: ['municipal-websites', 'hosting'],
    faq: [
      {
        question: 'Does an automated scanner guarantee accessibility compliance?',
        answer:
          'No. Automated tools catch only a subset of issues. We pair them with manual keyboard, zoom, reading-order and form-error testing.',
      },
      {
        question: 'Do we have to remediate every old PDF at once?',
        answer:
          'We separate high-use active notices from historical archives so your team can prioritize core resident tasks and document any backlog honestly.',
      },
      {
        question: 'Who is responsible for third-party payment or GIS portals?',
        answer:
          'Your external vendor controls code inside those portals. We identify the boundary clearly and help document questions to send to the vendor.',
      },
    ],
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
    heading: 'Know who fixes a problem and how your site comes back.',
    intro: 'Clarify account ownership, patch cadence, monitoring and tested recovery before something breaks.',
    audience: ['commercial', 'government', 'enterprise'],
    buyerNeed: ['hosting-and-recovery'],
    features: ['Responsibility matrix', 'Tested backup restores', 'Clean exit exports'],
    scopeStatus: 'Scoped by agreement',
    outcome: 'Clear operational ownership with documented rollback steps and verified recovery rather than guesswork.',
    shortExplanation:
      'Separates staging from live releases, defines who owns every account and records backup restore checks and offboarding exports.',
    example: {
      title: 'Sample responsibility table & restore drill',
      label: 'Illustrative operational matrix',
      columns: ['Your organization', 'FYTER Digital (when under care)'],
      rows: [
        {
          item: 'Domain & DNS registrar',
          before: 'Primary owner & renewal payer',
          after: 'Delegated technical access when needed',
        },
        {
          item: 'Hosting & TLS certificates',
          before: 'Account visibility & billing choice',
          after: 'Setup, renewal monitoring & security headers',
        },
        {
          item: 'Content & approvals',
          before: 'Authors, reviewers & policy owners',
          after: 'Template updates & release checks',
        },
        {
          item: 'Patches & backups',
          before: 'Incident contact & restore signoff',
          after: 'Scheduled updates, backup checks & rollback notes',
        },
        {
          item: 'Sample restore exercise',
          before: 'Owner confirms isolated test copy',
          after: 'Validation checklist + rollback criteria documented',
        },
      ],
      note: 'No uptime percentage or recovery-time guarantee is implied without a written service agreement naming your specific host and plan.',
    },
    scenarioTitle: 'Worked scenario: recovering cleanly from a failed release',
    scenarioBody:
      'A routine plug-in or layout update breaks a live inquiry form during business hours. Without a staging environment and tested backup, the team loses both time and leads while troubleshooting in public. We separate preview from production, maintain TLS and scheduled updates, document rollback steps before publishing, and verify backup restores on a schedule so recovery is proven rather than assumed.',
    deliverables: [
      'Sample responsibility matrix covering domain, hosting, certificates, content and incidents',
      'Separated preview/staging and production deployment environments',
      'HTTPS/TLS, security header baseline and uptime monitoring configuration',
      'Scheduled patch cycle covering platform, runtime and dependency updates',
      'Automated backups paired with documented isolated restore verification checks',
      'Rollback checklist and incident contact tree',
      'Clean content export and offboarding transition notes',
    ],
    options: [
      'Recurring monthly or annual care plans quoted separately from build scope',
      'Municipal accessibility regression spot checks after updates',
      'Dedicated host-vendor coordination for agency cloud accounts',
    ],
    exclusions: [
      'Unwritten uptime guarantees or unagreed 24/7 response commitments',
      'Third-party registrar, cloud-host or SaaS license fees paid directly by the client',
      'Recovery of accounts where the organization lacks registrar or host ownership',
    ],
    clientInputs: [
      'Named technical and billing contacts for hosting and domain renewals',
      'Preferred maintenance window and escalation contact',
      'Existing cloud or registrar access details (via delegated invites)',
    ],
    implementationSteps: [
      {
        step: '01',
        title: 'Document ownership & access',
        detail: 'List every domain, host, certificate, third-party fee and renewal date in a single shared register.',
      },
      {
        step: '02',
        title: 'Separate preview & live',
        detail: 'Configure staging review, monitoring, patch workflow and rollback steps before routine updates.',
      },
      {
        step: '03',
        title: 'Verify restore & exit',
        detail: 'Test restoring a backup into an isolated copy and confirm clean export steps if care ever ends.',
      },
    ],
    ownerAfterLaunch:
      'Your organization retains domain, DNS and content ownership regardless of whether you choose ongoing FYTER care or transition in-house.',
    integrationNotes:
      'Availability, TLS, backups and recovery speeds depend on your selected hosting provider and agreed monitoring tools.',
    support:
      'Ongoing care is optional and quoted separately. Response expectations, patch windows and offboarding terms are confirmed in writing.',
    scopeBoundary:
      'Specific uptime targets, recovery objectives, response windows, renewal terms and hosting account ownership are defined individually in each written service agreement. Ongoing maintenance is optional and separated from initial build costs.',
    evidenceLinks: [
      { label: 'Review ownership rules', path: '/process#ownership', kind: 'process' },
      { label: 'Review support & offboarding', path: '/process#support', kind: 'process' },
      { label: 'Compare commercial options', path: '/pricing', kind: 'artifact' },
    ],
    guideIds: [],
    relatedSlugs: ['website-design', 'municipal-websites'],
    faq: [
      {
        question: 'Can we keep our domain?',
        answer:
          'Usually, if your organization can access the registrar. We’ll check who controls the account and plan the change before launch.',
      },
      {
        question: 'Do you guarantee 99.99% uptime?',
        answer:
          'Not on a marketing page. Any uptime or recovery commitment depends on your chosen host and is stated only inside a written service agreement.',
      },
      {
        question: 'What happens if we leave your maintenance plan?',
        answer:
          'We remove our delegated access, deliver current exports and hand over written operational notes so your next team can run the site cleanly.',
      },
    ],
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
    heading: 'Keep the brand consistent and the local details accurate.',
    intro: 'Define what stays locked centrally, what each branch can update and who checks exceptions.',
    audience: ['enterprise', 'commercial'],
    buyerNeed: ['multi-location', 'local-visibility'],
    features: ['Locked brand templates', 'Branch pilot rollout', 'Exception review'],
    scopeStatus: 'Concept architecture',
    outcome: 'Every location publishes consistent brand presentation while updating local hours, contacts and alerts safely.',
    shortExplanation:
      'Structures a one-location pilot separating central standards from branch-editable fields and pending external listings.',
    example: {
      title: 'Shared template field permissions',
      label: 'ONE HOUSE concept example · Fictional branch',
      columns: ['Field type', 'Example permission rule'],
      rows: [
        {
          item: 'Locked brand fields',
          before: 'Central team only',
          after: 'Approved logo, color tokens, core page layout & legal footer',
        },
        {
          item: 'Editable local fields',
          before: 'Branch manager (with review)',
          after: 'Holiday hours, local phone notice & branch contact details',
        },
        {
          item: 'Pending external listing',
          before: 'Tracked exception',
          after: 'Outdated map pin or directory listing awaiting vendor sync',
        },
        {
          item: 'Rollout gate',
          before: 'One-location pilot first',
          after: 'Verified acceptance checks before expanding to other stores',
        },
      ],
      note: 'ONE HOUSE is presented as an interactive concept architecture—the 24 proposed modules are not sold as delivered off-the-shelf software.',
    },
    scenarioTitle: 'Worked scenario: opening a second branch',
    scenarioBody:
      'When an organization opens a second location, brand rules often collide with urgent local updates like holiday hours or phone forwarding. We establish a structured location record separating central standards (brand templates, approved media, domain rules) from local fields (branch hours, contact routing, local listings and in-store signage checklists), then prove the handoff with a single-branch pilot before expanding across sites.',
    deliverables: [
      'Location inventory defining central standards vs. editable branch fields',
      'Shared local landing page template ready to adapt per branch',
      'Role matrix assigning brand approvers, regional reviewers and store managers',
      'Exception register tracking mismatched hours, outdated listings or signage updates',
      'Call and inquiry routing rules mapped cleanly per location',
      'One-location pilot plan and rollout acceptance criteria',
      'Export and handoff format so location records remain portable',
    ],
    options: [
      'CRM or lead-routing integration across branches after vendor check',
      'In-store QR/NFC destination links tied to each branch record',
      'Digital signage or hardware player review scoped as separate dependencies',
    ],
    exclusions: [
      'The 24 ONE HOUSE concept modules as pre-built delivered software',
      'Digital signage screens, media players or physical hardware installation',
      'POS, loyalty or live inventory feeds unless separately scoped and verified',
    ],
    clientInputs: [
      'Current location list with hours, phone numbers and branch owners',
      'Brand standards guide and approval hierarchy',
      'Details on any external listing, CRM or signage vendors in use',
    ],
    implementationSteps: [
      {
        step: '01',
        title: 'Define fields & roles',
        detail: 'Separate locked brand standards from local branch details and list every approval role.',
      },
      {
        step: '02',
        title: 'Prove one-location pilot',
        detail: 'Launch and test one branch end to end—hours changes, routing, listings and exception checks.',
      },
      {
        step: '03',
        title: 'Roll out with checks',
        detail: 'Expand branch by branch only after pilot acceptance criteria and owner training pass.',
      },
    ],
    ownerAfterLaunch:
      'Your organization owns the location data structure, central templates, domain rules and exportable branch records.',
    integrationNotes:
      'Maps, CRM, signage players, POS tools and third-party hardware are treated as scoped dependencies requiring separate vendor confirmation.',
    support:
      'Pilot support and multi-location governance reviews are quoted individually by branch count and workflow complexity.',
    scopeBoundary:
      'External vendor dependencies, franchise approvals, loyalty tools, inventory feeds and point-of-sale connections require separate feasibility and data reviews before committing to integration scope. ONE HOUSE is presented as a concept architecture, not a live customer platform.',
    evidenceLinks: [
      { label: 'Preview ONE HOUSE owner desk', path: '/enterprise#owner-preview', kind: 'demo' },
      { label: 'Read ONE HOUSE concept case', path: '/work/one-house', kind: 'case' },
      { label: 'Review local search & listings', path: '/services/local-search', kind: 'process' },
    ],
    guideIds: [],
    relatedSlugs: ['local-search', 'automation'],
    faq: [
      {
        question: 'Are the 24 ONE HOUSE modules included as finished software?',
        answer:
          'No. ONE HOUSE is a concept architecture showing how standards, roles and local details fit together. Real engagements start with a focused pilot.',
      },
      {
        question: 'Can store managers change holiday hours without breaking brand layouts?',
        answer:
          'Yes—by design. We separate editable local fields from locked brand templates and agree on any required review before publishing.',
      },
      {
        question: 'Will this connect directly to our digital signage or POS system?',
        answer:
          'Only after a separate technical review confirms what your signage player or POS vendor supports and exposes.',
      },
    ],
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
      label: 'Request a website review',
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
