/**
 * Strict published-project allowlist.
 * Only approved entries live here. Never include drafts, unapproved client names,
 * private bids, or excluded assets anywhere in client code, metadata, or sitemaps.
 */

export type ProjectRelationship =
  | 'paid historical project'
  | 'partner contribution'
  | 'authorized preview'
  | 'original demonstration';

export interface ApprovedProject {
  slug: string;
  displayName: string;
  classification: string;
  division: 'Commercial' | 'Government';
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
    testimonial?: {quote: string; attribution: string; approvedOn: string};
  };
  verifiedOutcome: { statement: string; date: string } | null;
  approvedExternalLink: string | null;
}

export const PUBLISHED_PROJECTS: readonly ApprovedProject[] = [
  {
    slug: 'service-estimate',
    displayName: 'Request a repair estimate',
    classification: 'Commercial • FYTER demonstration',
    division: 'Commercial',
    industry: 'Home Services & Appliance Repair (Fictional)',
    relationship: 'original demonstration',
    permissionScope: 'Original internal demonstration using fictional business data; published publicly as a working example.',
    headline: 'From a broken appliance to a clear request.',
    summary:
      'A homeowner needs to explain a problem without knowing the model number. A repair team needs enough detail to route the job.',
    objective: 'Guide a visitor through selecting an appliance, describing the symptom and choosing a visit preference with clear review before finish.',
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
    tryPrompt: 'Try changing the appliance after you’ve chosen a problem. The form clears the obsolete answer.',
    demoPath: '/demo/service',
    demoCtaLabel: 'Open service estimate demo',
    casePath: '/work/service-estimate',
    desktopCaptureAlt: 'Interactive desktop excerpt showing appliance selection alongside the live request summary.',
    mobileCaptureAlt: 'Interactive mobile excerpt showing appliance selection stacked above the request summary.',
    verifiedOutcome: null,
    approvedExternalLink: null,
  },
  {
    slug: 'municipal-services',
    displayName: 'Find a council agenda',
    classification: 'Government • FYTER demonstration',
    division: 'Government',
    industry: 'Municipal Government (Fictional Town of Alder Crossing)',
    relationship: 'original demonstration',
    permissionScope: 'Original internal demonstration using invented Town of Alder Crossing records; no live public services.',
    headline: 'One route to a public meeting record.',
    summary:
      'Someone searching for a council meeting may know the subject but have no idea which office publishes minutes.',
    objective: 'Let residents find agendas, minutes, notices, departments and online service instructions from a single searchable interface.',
    challenge:
      'Municipal documents are frequently split across department folders and unsearchable PDFs. A resident looking for a sidewalk repair decision rarely knows whether to check Town Clerk or Public Works first.',
    fyterContribution:
      'Built the normalized local search dataset, department directory, linked agenda and minutes HTML records, print styles, archived exercise bulletin and safe online service guides.',
    implementation:
      'Desktop directory sits beside search results; mobile search sits directly above results. Every internal view works on refresh using allowlisted query parameters.',
    functionality: [
      'Case-insensitive search across titles, aliases, record bodies and departments',
      'Linked council notice, HTML agenda and HTML minutes with vote details',
      'Interactive permit preparation checklist, records request guide and street issue router',
      'Archived fictional flood bulletin clearly distinguishing expired exercises from active alerts',
    ],
    tryPrompt: 'Search for sidewalk, then open the meeting record and read the decision.',
    demoPath: '/demo/municipal',
    demoCtaLabel: 'Open municipal demonstration',
    casePath: '/work/municipal-services',
    desktopCaptureAlt: 'Interactive desktop excerpt showing department directory beside municipal search results.',
    mobileCaptureAlt: 'Interactive mobile excerpt showing municipal search bar above matching meeting records.',
    verifiedOutcome: null,
    approvedExternalLink: null,
  },
] as const;

export function getPublishedProject(slug: string): ApprovedProject | undefined {
  return PUBLISHED_PROJECTS.find((p) => p.slug === slug);
}
