/**
 * Strict published-project allowlist.
 * Only approved entries live here. Never include drafts, unapproved client names,
 * private bids, or excluded assets anywhere in client code, metadata, or sitemaps.
 */

export type ProjectRelationship =
  | 'paid historical project'
  | 'partner contribution'
  | 'authorized preview'
  | 'original demonstration'
  | 'internal engineering'
  | 'concept';

export interface ApprovedProject {
  slug: string;
  displayName: string;
  classification: string;
  division: 'Commercial' | 'Government' | 'Enterprise' | 'FYTER';
  images: [string, string][];
  observed: string;
  boundary: string;
  next: [string, string];
  industry: string;
  relationship: ProjectRelationship;
  permissionScope: string;
  headline: string;
  summary: string;
  objective: string;
  challenge: string;
  fyterContribution: string;
  implementation: string;
  functionality: string[];
  tryPrompt: string;
  demoPath: string;
  demoCtaLabel: string;
  casePath: string;
  desktopCaptureAlt: string;
  mobileCaptureAlt: string;
  publication?: {
    status: 'active' | 'historical' | 'pilot' | 'internal';
    scope: string;
    services: string[];
    captures: { src: string; alt: string; width: number; height: number; date: string }[];
    testimonial?: { quote: string; attribution: string; approvedOn: string };
  };
  verifiedOutcome: { statement: string; date: string } | null;
  approvedExternalLink: string | null;
}

export const PUBLISHED_PROJECTS: readonly ApprovedProject[] = [
  {
    slug: 'service-estimate',
    displayName: 'Commercial service estimate',
    images: [
      ['estimate', 'An appliance selection beside the live request summary'],
      ['summary', 'Review of a washer problem and weekday visit preference'],
    ],
    observed:
      'The review shows the appliance, current problem and visit preference. Returning to change the appliance removes an incompatible symptom.',
    boundary:
      'A fictional repair business. No job is booked, no price is calculated and no customer data is sent.',
    next: ['/proposal?division=commercial&service=automation&tier=growth', 'Plan my inquiry flow'],
    classification: 'Commercial • FYTER demonstration',
    division: 'Commercial',
    industry: 'Home Services & Appliance Repair (Fictional)',
    relationship: 'original demonstration',
    permissionScope:
      'Original internal demonstration using fictional business data; published publicly as a working example.',
    headline: 'From a broken appliance to a clear request.',
    summary:
      'A homeowner needs to explain a problem without knowing the model number. A repair team needs enough detail to route the job.',
    objective:
      'Guide a visitor through selecting an appliance, describing the symptom and choosing a visit preference with clear review before finish.',
    challenge:
      'Generic contact forms force customers to write paragraphs on a phone, while repair teams receive incomplete notes. Changing an earlier selection can also leave mismatched answers behind.',
    fyterContribution:
      'Designed and built the conditional step flow, accessible native radio groups, stale-answer clearing logic, live summary layout and no-network completion notice.',
    implementation:
      'Desktop summary sits alongside the choices; on narrow mobile screens the summary follows the selection cleanly using CSS container queries without scaling text.',
    functionality: [
      'Conditional problem options mapped to Washer, Dryer or Refrigerator',
      'Automatic reset of obsolete problem choices whenever the appliance changes',
      'Review step with Edit links returning directly to the relevant step',
      'Start over, Back and accessible progress announcements without sending any data',
    ],
    tryPrompt:
      'Try changing the appliance after you’ve chosen a problem. The form clears the obsolete answer.',
    demoPath: '/demo/service',
    demoCtaLabel: 'Open service estimate demo',
    casePath: '/work/service-estimate',
    desktopCaptureAlt:
      'Interactive desktop excerpt showing appliance selection alongside the live request summary.',
    mobileCaptureAlt:
      'Interactive mobile excerpt showing appliance selection stacked above the request summary.',
    verifiedOutcome: null,
    approvedExternalLink: null,
  },
  {
    slug: 'municipal-services',
    displayName: 'Alder Crossing',
    images: [
      ['resident', 'The fictional town portal with resident search and directory'],
      ['staff', 'Authenticated staff desk with notice revisions'],
      ['review', 'A clerk’s submitted agenda with its HTML alternative in review'],
      ['document', 'Released agenda with accessible text and an approved PDF download'],
    ],
    observed:
      'The private pilot preserved the last public version during review. A local transfer of 2,400 synthetic records matched all four exported tables after reimport. A separate encrypted backup exercise restored staff permissions and publishing history.',
    boundary:
      'Fictional municipality. The public simulation resets on reload. The separate pilot used local accounts, small text files and two controlled PDFs. No agency deployment, general upload scanner or production recovery guarantee.',
    next: ['/government/procurement#evidence', 'Review procurement evidence'],
    classification: 'Government • FYTER demonstration',
    division: 'Government',
    industry: 'Municipal Government (Fictional Town of Alder Crossing)',
    relationship: 'original demonstration',
    permissionScope:
      'Original internal demonstration using invented Town of Alder Crossing records; no live public services.',
    headline: 'From the clerk’s desk to the public record.',
    summary:
      'A municipal website and publishing pilot for a fictional town. Find an agenda, follow a staff decision and inspect what survives a transfer.',
    objective:
      'Let residents find agendas, minutes, notices, departments and online service instructions from a single searchable interface.',
    challenge:
      'Municipal documents are frequently split across department folders and unsearchable PDFs. A resident looking for a sidewalk repair decision rarely knows whether to check Town Clerk or Public Works first.',
    fyterContribution:
      'Paired a public directory simulation with a separate SQLite pilot. Authenticated department authors save private revisions, reviewers check accuracy and publishers release the approved version. Residents see only the public copy.',
    implementation:
      'Desktop directory sits beside search results; mobile search sits directly above results. Every internal view works on refresh using allowlisted query parameters.',
    functionality: [
      'Department-only queues for synthetic resident requests, with assignment and resolution history',
      'Versioned document alternatives, approval history, rollback to draft and checked export',
      'Case-insensitive search across titles, aliases, record bodies and departments',
      'Linked council notice, HTML agenda and HTML minutes with vote details',
      'Interactive permit preparation checklist, records request guide and street issue router',
      'Archived fictional flood bulletin clearly distinguishing expired exercises from active alerts',
    ],
    tryPrompt: 'Search for sidewalk, then open the meeting record and read the decision.',
    demoPath: '/demo/municipal',
    demoCtaLabel: 'Open municipal demonstration',
    casePath: '/work/municipal-services',
    desktopCaptureAlt:
      'Interactive desktop excerpt showing department directory beside municipal search results.',
    mobileCaptureAlt:
      'Interactive mobile excerpt showing municipal search bar above matching meeting records.',
    verifiedOutcome: null,
    approvedExternalLink: null,
  },
  {
    slug: 'one-house',
    displayName: 'ONE HOUSE',
    division: 'Enterprise',
    classification: 'Enterprise · Interactive concept',
    industry: 'Multi-location operations',
    relationship: 'concept',
    permissionScope: 'FYTER-owned interface, fictional locations and records.',
    headline: 'Three locations. One decision at a time.',
    summary:
      'An owner needs to see which store needs attention, what changed and who is responsible for the next step.',
    objective: 'Keep brand standards consistent while giving a store manager enough context to act.',
    challenge:
      'A stale display and an unfinished opening checklist need different people and different answers. A regional summary can hide both.',
    fyterContribution:
      'Designed a location selector, an owner review queue and an interactive map of how a shared change reaches each location.',
    implementation:
      'The concept separates organization standards, location settings and role-specific actions. A future service would enforce these permissions and changes on the server.',
    functionality: [
      'Switch locations with the arrow keys',
      'Inspect an old menu on the Central display',
      'Mark an item reviewed, undo the choice and compare the three stores',
      'Explore 24 proposed modules and a sample change to holiday hours',
    ],
    images: [
      ['locations', 'Central location showing an old menu and a store manager action'],
      ['reviewed', 'Owner review count after marking the menu item reviewed'],
    ],
    observed:
      'Marking a location reviewed advances the visible count. Changing stores reveals the next task and retains prior choices during the exercise.',
    boundary:
      'All three stores are fictional. The preview runs in the browser. The 24 modules describe a proposed architecture. There are no connected stores or live updates.',
    next: ['/proposal?division=enterprise&service=multi-location&tier=enterprise', 'Scope a location pilot'],
    tryPrompt: 'Choose Central, review the menu issue, then move to South.',
    demoPath: '/enterprise#owner-preview',
    demoCtaLabel: 'Try the owner desk',
    casePath: '/work/one-house',
    desktopCaptureAlt: 'Three-location workspace',
    mobileCaptureAlt: 'Store review on a phone',
    verifiedOutcome: null,
    approvedExternalLink: null,
  },
  {
    slug: 'fyter-digital',
    displayName: 'FYTER Digital',
    division: 'FYTER',
    classification: 'Internal engineering project',
    industry: 'Website engineering',
    relationship: 'internal engineering',
    permissionScope: 'Our own public interface and repeatable engineering tests.',
    headline: 'How we engineered this website.',
    summary:
      'One public site connects three divisions. A local business owner, procurement officer and operations lead each need a different path to the right conversation.',
    objective:
      'Make the work easy to inspect on a phone and keep inquiry handling independent of any one provider.',
    challenge:
      'A request may be interrupted after storage. Retrying it must preserve the original reference and avoid creating a second inquiry.',
    fyterContribution:
      'Built pre-rendered routes, responsive navigation, local media, keyboard-friendly dialogs and validated inquiry forms with a private server ledger.',
    implementation:
      'Build checks cover metadata, links, layout, accessibility and performance. Server checks cover origin, schema, request limits, duplicate handling, restricted operator review and recovery.',
    functionality: [
      'Compare service packages and carry a selection into a proposal',
      'Use keyboard navigation and switch between dark and paper themes',
      'Review a draft locally when sending is disabled',
      'Store a request independently on an approved private host or use a verified relay',
    ],
    images: [
      ['flagship', 'FYTER Digital homepage and navigation'],
      ['compare', 'Commercial packages and proposal options'],
    ],
    observed:
      'In an isolated test, all five inquiry destinations retained the same reference after reopening storage. Duplicate submissions created no extra records. Keyboard checks covered the menu and dialog return path.',
    boundary:
      'This is our internal project. Synthetic tests establish behavior under test conditions. Live intake, third-party delivery and independent accessibility acceptance require separate verification.',
    next: ['/audit', 'Request a website review'],
    tryPrompt: 'Compare the options and follow one into a preselected proposal.',
    demoPath: '/pricing',
    demoCtaLabel: 'Try the scope comparison',
    casePath: '/work/fyter-digital',
    desktopCaptureAlt: 'Desktop navigation',
    mobileCaptureAlt: 'Mobile navigation',
    verifiedOutcome: null,
    approvedExternalLink: null,
  },
] as const;

export function getPublishedProject(slug: string): ApprovedProject | undefined {
  return PUBLISHED_PROJECTS.find((p) => p.slug === slug);
}
