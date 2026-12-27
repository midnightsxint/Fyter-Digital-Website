/**
 * Shared local dataset and pure search engine for the fictional Town of Alder Crossing
 * municipal website demonstration. Used in Home hero, /work/municipal-services preview,
 * and /demo/municipal. No live alerts, payments, personal data or external calls.
 */

export type MunicipalRecordType = 'department' | 'agenda' | 'minutes' | 'notice' | 'event' | 'service' | 'bulletin' | 'news' | 'document';

export interface MunicipalDepartment {
  id: string;
  slug: 'town-clerk' | 'public-works' | 'planning';
  name: string;
  summary: string;
  sampleHours: string;
  sampleDesk: string;
  responsibilities: string[];
  relatedRecordIds: string[];
}

export interface MunicipalRecord {
  id: string;
  type: MunicipalRecordType;
  typeLabel: string;
  title: string;
  summary: string;
  body: string[];
  departmentSlug: MunicipalDepartment['slug'];
  departmentName: string;
  aliases: string[];
  dateLabel?: string;
  historicalNote?: string;
  location?: string;
  publisher?: string;
  status?: string;
  metadata?: { label: string; value: string }[];
  checklist?: string[];
  linkedRecordIds?: string[];
}

export const MUNICIPAL_DEPARTMENTS: readonly MunicipalDepartment[] = [
  {
    id: 'dept-town-clerk',
    slug: 'town-clerk',
    name: 'Town Clerk',
    summary: 'Owns council records, meeting agendas, approved minutes and public records requests.',
    sampleHours: 'Monday–Friday, 8:30 am – 4:30 pm (sample hours)',
    sampleDesk: 'Town Hall, Clerk Counter (fictional)',
    responsibilities: [
      'Publish council meeting notices, agendas and HTML minutes',
      'Coordinate public records requests and record retention',
      'Maintain the town meeting archive and public comment instructions',
    ],
    relatedRecordIds: ['meeting-2026-10-08-agenda', 'meeting-2026-10-08-minutes', 'notice-2026-10-08-council', 'service-records-request'],
  },
  {
    id: 'dept-public-works',
    slug: 'public-works',
    name: 'Public Works',
    summary: 'Owns water maintenance notices, street maintenance and neighborhood sidewalk reviews.',
    sampleHours: 'Monday–Friday, 7:30 am – 4:00 pm (sample hours)',
    sampleDesk: 'Maintenance Yard Desk (fictional)',
    responsibilities: [
      'Post scheduled water maintenance notices and shutoff windows',
      'Track street, curb and sidewalk repair assessments',
      'Route neighborhood drainage and streetlight issue reports',
    ],
    relatedRecordIds: ['notice-2026-10-16-water', 'service-street-issue', 'service-pay-bill', 'bulletin-2026-10-01-flood'],
  },
  {
    id: 'dept-planning',
    slug: 'planning',
    name: 'Planning',
    summary: 'Owns permit guidance, residential project checklists and park planning workshops.',
    sampleHours: 'Monday–Thursday, 8:30 am – 4:30 pm (sample hours)',
    sampleDesk: 'Community Services Room (fictional)',
    responsibilities: [
      'Explain residential and small-project permit preparation steps',
      'Host public workshops for parks and neighborhood corridor plans',
      'Answer general zoning and site-plan questions',
    ],
    relatedRecordIds: ['service-permit', 'event-2026-10-14-park'],
  },
] as const;

export const MUNICIPAL_RECORDS: readonly MunicipalRecord[] = [
  {
    id: 'meeting-2026-10-08-agenda',
    type: 'agenda',
    typeLabel: 'Council Agenda',
    title: 'Council Meeting Agenda — October 8, 2026',
    summary: 'Approval of prior minutes, Elm Street sidewalk repairs review and public comment period.',
    dateLabel: 'October 8, 2026 · 6:00 pm',
    historicalNote: 'Historical sample example (fictional record)',
    location: 'Council Room, Alder Crossing Town Hall (fictional)',
    publisher: 'Town Clerk',
    departmentSlug: 'town-clerk',
    departmentName: 'Town Clerk',
    aliases: ['council', 'agenda', 'sidewalk', 'elm street', 'meeting', 'repair', 'minutes'],
    status: 'Sample agenda published',
    metadata: [
      { label: 'Date & time', value: 'October 8, 2026, 6:00 pm' },
      { label: 'Location', value: 'Council Room (sample room)' },
      { label: 'Owner', value: 'Town Clerk' },
    ],
    body: [
      '1. Call to order and attendance confirmation.',
      '2. Approval of prior meeting minutes from the September sample session.',
      '3. Elm Street sidewalk repairs: review of damaged curb segments between Oak Avenue and River Bend Lane, and consideration of requesting a formal repair estimate.',
      '4. Public comment: residents may share brief observations on neighborhood topics (no live signup in this demonstration).',
      '5. Announcements and adjournment.',
    ],
    linkedRecordIds: ['meeting-2026-10-08-minutes', 'notice-2026-10-08-council'],
  },
  {
    id: 'meeting-2026-10-08-minutes',
    type: 'minutes',
    typeLabel: 'Council Minutes',
    title: 'Council Meeting Minutes — October 8, 2026',
    summary: 'Records a council vote to request a repair estimate for Elm Street sidewalk repairs. No work date set.',
    dateLabel: 'October 8, 2026 · 6:00 pm',
    historicalNote: 'Historical sample example (fictional record)',
    location: 'Council Room, Alder Crossing Town Hall (fictional)',
    publisher: 'Town Clerk',
    departmentSlug: 'town-clerk',
    departmentName: 'Town Clerk',
    aliases: ['council', 'minutes', 'vote', 'decision', 'sidewalk', 'elm street', 'estimate', 'meeting'],
    status: 'Sample approved minutes',
    metadata: [
      { label: 'Meeting date', value: 'October 8, 2026, 6:00 pm' },
      { label: 'Action recorded', value: 'Vote to request a repair estimate' },
      { label: 'Work schedule', value: 'No work date set' },
    ],
    body: [
      'Prior minutes: Council approved the prior sample minutes by voice vote without correction.',
      'Elm Street sidewalk repairs: Public Works summarized surface cracking along three residential blocks. Council voted unanimously to request a repair estimate from qualified contractors and bring the written estimate back to a future meeting. No construction or work date was set.',
      'Public comment: Two fictional resident comments requested advance notice before any temporary walkway detour.',
      'Next step: Public Works will prepare the estimate request package for review by the Town Clerk and Town Administrator.',
    ],
    linkedRecordIds: ['meeting-2026-10-08-agenda', 'notice-2026-10-08-council'],
  },
  {
    id: 'notice-2026-10-08-council',
    type: 'notice',
    typeLabel: 'Meeting Notice',
    title: 'Public Notice: October 8 Council Meeting (Elm Street sidewalk repairs)',
    summary: 'Advance notice of the October 8, 2026 6:00 pm Council Room session covering Elm Street sidewalk repairs.',
    dateLabel: 'October 8, 2026 · 6:00 pm',
    historicalNote: 'Historical sample example (fictional record)',
    location: 'Council Room (fictional)',
    publisher: 'Town Clerk',
    departmentSlug: 'town-clerk',
    departmentName: 'Town Clerk',
    aliases: ['notice', 'meeting', 'sidewalk', 'elm street', 'council', 'public comment'],
    status: 'Historical sample notice',
    metadata: [
      { label: 'Event date', value: 'October 8, 2026, 6:00 pm' },
      { label: 'Location', value: 'Council Room' },
      { label: 'Published by', value: 'Town Clerk' },
    ],
    body: [
      'The Town of Alder Crossing (fictional) scheduled a sample council session for October 8, 2026 at 6:00 pm in the Council Room.',
      'Topics include approval of prior minutes, Elm Street sidewalk repairs and an open public comment item. Accessible HTML versions of both the agenda and minutes are linked directly below.',
    ],
    linkedRecordIds: ['meeting-2026-10-08-agenda', 'meeting-2026-10-08-minutes'],
  },
  {
    id: 'event-2026-10-14-park',
    type: 'event',
    typeLabel: 'Public Event',
    title: 'Park Planning Workshop — October 14, 2026',
    summary: 'Community listening workshop at the sample library covering trail lighting, benches and restroom placement.',
    dateLabel: 'October 14, 2026 · 5:30 pm',
    historicalNote: 'Historical sample example (fictional event)',
    location: 'Alder Crossing Sample Library, Meeting Room B',
    publisher: 'Planning',
    departmentSlug: 'planning',
    departmentName: 'Planning',
    aliases: ['park', 'workshop', 'event', 'library', 'planning', 'trail', 'meeting'],
    status: 'Historical sample event',
    metadata: [
      { label: 'Date & time', value: 'October 14, 2026, 5:30 pm' },
      { label: 'Location', value: 'Sample Library' },
      { label: 'Department', value: 'Planning' },
    ],
    body: [
      'Workshop agenda:',
      '1. Welcome and overview of existing Riverwalk parcel boundaries (fictional).',
      '2. Small-table review of bench spacing, crosswalk sightlines and shade tree options.',
      '3. Accessibility review for pathway slopes and parking spaces.',
      '4. Summary of written comments and next draft schedule.',
    ],
  },
  {
    id: 'notice-2026-10-16-water',
    type: 'notice',
    typeLabel: 'Utility Notice',
    title: 'Water Maintenance Notice — October 16, 2026',
    summary: 'Scheduled valve maintenance along Cedar Lane between 9:00 am and 1:00 pm. Temporary low pressure possible.',
    dateLabel: 'October 16, 2026 · 9:00 am – 1:00 pm',
    historicalNote: 'Historical sample example (fictional notice)',
    location: 'Cedar Lane corridor, blocks 100–300 (fictional)',
    publisher: 'Public Works',
    departmentSlug: 'public-works',
    departmentName: 'Public Works',
    aliases: ['water', 'maintenance', 'valve', 'pressure', 'utility', 'cedar lane', 'notice'],
    status: 'Historical sample notice',
    metadata: [
      { label: 'Location', value: 'Cedar Lane (blocks 100–300, fictional)' },
      { label: 'Time window', value: 'October 16, 2026, 9:00 am – 1:00 pm' },
      { label: 'Publisher', value: 'Public Works' },
    ],
    body: [
      'This fictional notice illustrates how a municipal website separates affected location, exact time window and publishing department in plain HTML rather than posting an unreadable flyer image.',
      'During the sample maintenance window, properties along Cedar Lane would experience brief service interruptions while crews inspect distribution valves. No real water system is represented here.',
    ],
  },
  {
    id: 'bulletin-2026-10-01-flood',
    type: 'bulletin',
    typeLabel: 'Archived Exercise',
    title: 'Sample flood bulletin • Archived exercise',
    summary: 'Fictional drill record issued October 1 at 9:00 am and expired at noon local time. Not an active warning.',
    dateLabel: 'Issued Oct 1, 2026 · 9:00 am (Expired 12:00 pm)',
    historicalNote: 'Fictional archived exercise — no active alert',
    location: 'Town-wide low-water crossings (fictional)',
    publisher: 'Town exercise desk',
    departmentSlug: 'public-works',
    departmentName: 'Public Works',
    aliases: ['flood', 'alert', 'emergency', 'bulletin', 'exercise', 'weather', 'warning'],
    status: 'Expired • Archived exercise',
    metadata: [
      { label: 'Source', value: 'Town exercise desk (fictional)' },
      { label: 'Status', value: 'Expired (archived exercise)' },
      { label: 'Issued', value: 'October 1, 2026, 9:00 am local time' },
      { label: 'Expired', value: 'October 1, 2026, 12:00 pm local time' },
      { label: 'Last update', value: 'October 1, 2026, 12:00 pm local time' },
    ],
    body: [
      'Summary: This fictional tabletop exercise record demonstrates how an authorized municipal bulletin displays source, issue timestamp, expiry timestamp, status and update history in plain text.',
      'How verified updates would replace it: In a live agency implementation, an authorized staff member would verify official weather or flood guidance, publish a new timestamped update, preserve prior wording in an update log and note if any external feed is stale. Websites act as one communication channel alongside separate opt-in alert services.',
      'There is no active warning, emergency dispatch instruction or alert subscription on this demonstration page.',
    ],
  },
  {
    id: 'service-permit',
    type: 'service',
    typeLabel: 'Online Service Guide',
    title: 'Apply for a permit',
    summary: 'Review sample residential permit requirements, responsible department and an interactive preparation checklist.',
    departmentSlug: 'planning',
    departmentName: 'Planning',
    aliases: ['permit', 'building', 'apply', 'fence', 'deck', 'renovation', 'planning', 'checklist'],
    status: 'Demonstration guide only',
    body: [
      'Before submitting a project permit in a typical municipality, residents need to know which documents are expected, which office reviews them and what happens after submission.',
      'Use the sample preparation checklist below to practice checking readiness before starting an application. Nothing you check leaves your browser.',
    ],
    checklist: [
      'Simple sketch showing property lines and planned work location',
      'Description of materials and approximate project dimensions',
      'Contractor name or homeowner confirmation (not collected here)',
      'Any prior zoning or historic-district letter if applicable',
    ],
  },
  {
    id: 'service-records-request',
    type: 'service',
    typeLabel: 'Online Service Guide',
    title: 'Request a record',
    summary: 'Example description and step-by-step guide for requesting council documents or public records.',
    departmentSlug: 'town-clerk',
    departmentName: 'Town Clerk',
    aliases: ['record', 'records', 'foia', 'public records', 'minutes', 'clerk', 'document'],
    status: 'Demonstration guide only',
    body: [
      'A clear records request page tells residents what information helps staff locate a file without asking for unnecessary personal details.',
      'Example steps:',
      '1. Check the HTML meeting archive first—recent agendas and minutes may already be published.',
      '2. Note the topic, approximate date range and department if known.',
      '3. Submit the request through the agency’s authorized portal or clerk counter. (No submission occurs in this demonstration.)',
    ],
  },
  {
    id: 'service-street-issue',
    type: 'service',
    typeLabel: 'Online Service Guide',
    title: 'Report a street issue',
    summary: 'Choose a sample issue category to see which office handles routing without entering personal details.',
    departmentSlug: 'public-works',
    departmentName: 'Public Works',
    aliases: ['street', 'pothole', 'sidewalk', 'streetlight', 'drain', 'report', 'issue', 'public works'],
    status: 'Demonstration guide only',
    body: [
      'Routing a street issue begins by matching the problem type to the responsible maintenance desk and clarifying whether the issue belongs to the town or a state/utility provider.',
      'Select a sample category below to inspect how the responsible office is presented. No dispatch request is created.',
    ],
  },
  {
    id: 'service-pay-bill',
    type: 'service',
    typeLabel: 'Online Service Guide',
    title: 'Pay a bill',
    summary: 'Explains how a municipal website hands off cleanly to an approved external payment portal and stops before payment.',
    departmentSlug: 'public-works',
    departmentName: 'Public Works',
    aliases: ['pay', 'bill', 'utility', 'water bill', 'payment', 'fee', 'online payment'],
    status: 'Stops before payment',
    body: [
      'Most municipalities use a separately licensed payment processor for utility bills and permit fees. The town website should clearly explain who operates the external portal, what account reference the resident needs, any processor convenience fee notice and how to pay in person or by mail.',
      'In this demonstration, the handoff stops here. No external payment processor, account lookup or fee collection is connected.',
    ],
  },
] as const;

export const STREET_ISSUE_CATEGORIES = [
  {
    id: 'sidewalk',
    label: 'Sidewalk crack or uneven slab',
    office: 'Public Works — Streets & Sidewalks Desk (fictional)',
    note: 'Logged for inspection priority. Note that Elm Street sidewalk repairs were reviewed at the October 8 sample council meeting.',
  },
  {
    id: 'pothole',
    label: 'Pothole on local town road',
    office: 'Public Works — Road Maintenance Crew (fictional)',
    note: 'Local streets are assessed by town crews; state-maintained routes would direct visitors to the state DOT portal.',
  },
  {
    id: 'streetlight',
    label: 'Streetlight outage',
    office: 'Electric Utility Partner Handoff (fictional)',
    note: 'Demonstrates explaining when an issue is owned by a separate utility provider rather than the town clerk or road crew.',
  },
  {
    id: 'drainage',
    label: 'Blocked storm drain',
    office: 'Public Works — Stormwater & Drainage (fictional)',
    note: 'Includes a clear note that urgent flooding hazards belong on official emergency channels, not a routine web form.',
  },
] as const;

/**
 * Normalizes user search text strictly in memory. Never logged or transmitted.
 */
export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchMunicipalRecords(query: string, departmentSlug?: string | null, records: readonly MunicipalRecord[] = MUNICIPAL_RECORDS): MunicipalRecord[] {
  const normalized = normalizeQuery(query);
  const terms = normalized ? normalized.split(' ') : [];

  return records.filter((record) => {
    if (departmentSlug && record.departmentSlug !== departmentSlug) {
      return false;
    }
    if (terms.length === 0) {
      return true;
    }
    const haystack = normalizeQuery(
      [
        record.title,
        record.summary,
        record.typeLabel,
        record.departmentName,
        record.aliases.join(' '),
        record.body.join(' '),
        record.location ?? '',
      ].join(' '),
    );
    return terms.every((term) => haystack.includes(term));
  });
}

export function getDepartmentBySlug(slug: string | null | undefined): MunicipalDepartment | undefined {
  if (!slug) return undefined;
  return MUNICIPAL_DEPARTMENTS.find((d) => d.slug === slug);
}

export function getMunicipalRecordById(id: string | null | undefined): MunicipalRecord | undefined {
  if (!id) return undefined;
  return MUNICIPAL_RECORDS.find((r) => r.id === id);
}

export const ALLOWED_MUNICIPAL_VIEWS = [
  'directory',
  'publishing',
  'calendar',
  'news',
  'departments',
  'meetings',
  'notices',
  'bulletin',
  'services',
] as const;

export type MunicipalView = (typeof ALLOWED_MUNICIPAL_VIEWS)[number];

export function isAllowedMunicipalView(value: string | null | undefined): value is MunicipalView {
  return !!value && (ALLOWED_MUNICIPAL_VIEWS as readonly string[]).includes(value);
}
