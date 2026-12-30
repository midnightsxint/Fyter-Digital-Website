import { MUNICIPAL_RECORDS, type MunicipalRecord } from './municipalDemo';
import { z } from 'zod';

export const roles = ['Public Works author', 'Planning author', 'Clerk reviewer'] as const;
export type Role = (typeof roles)[number];
const author = (record: MunicipalRecord) => (record.departmentSlug === 'planning' ? roles[1] : roles[0]);
export const templates = [
  [
    'news',
    'News page',
    'River trail improvements',
    'A new footbridge connects the riverside trail to Market Street.',
  ],
  [
    'notice',
    'Public notice',
    'Cedar Street resurfacing',
    'Use the marked detour during paving. Pedestrian access remains open.',
  ],
  [
    'event',
    'Calendar event',
    'Community garden workshop',
    'Meet at the accessible entrance of the community garden at 10 am.',
  ],
  [
    'document',
    'HTML document',
    'Public works service guide',
    'For a damaged sidewalk, note the nearest intersection and contact the works desk.',
  ],
] as const;
export type Copy = { title: string; body: string; date: string };
interface Revision {
  copy: Copy;
  version: number;
}
export type Item = {
  record: MunicipalRecord;
  draft: Copy;
  state: 'Draft' | 'In review' | 'Published';
  versions: Revision[];
  audit: string[];
};
export function initialItems(): Item[] {
  return templates.map(([type, typeLabel, title, body]) => {
    const planning = type === 'event';
    const date = '2027-01-14';
    return {
      record: {
        id: 'sample-' + type,
        type,
        typeLabel,
        title,
        summary: body,
        body: [body],
        dateLabel: date,
        departmentSlug: planning ? 'planning' : 'public-works',
        departmentName: planning ? 'Planning' : 'Public Works',
        aliases: [],
      },
      draft: { title, body, date },
      state: 'Published',
      versions: [{ copy: { title, body, date }, version: 1 }],
      audit: ['Version 1 · Published sample'],
    };
  });
}
export type Change =
  | { action: 'save'; copy: Copy }
  | { action: 'submit' | 'return' | 'publish' }
  | { action: 'restore'; version: number };
export function mayEdit(item: Item, role: Role) {
  return role === author(item.record) && item.state !== 'In review';
}
export function reviewProblem(copy: Copy) {
  if (
    copy.title.trim().length < 6 ||
    copy.title.length > 90 ||
    /^(click here|read more|untitled)$/i.test(copy.title.trim())
  )
    return 'Use a specific heading of 6 to 90 characters.';
  if (copy.body.trim().length < 24 || copy.body.length > 700 || /<[^>]+>|\bclick here\b/i.test(copy.body))
    return 'Provide 24 to 700 characters of plain text. Replace markup or “click here” with a useful description.';
  if (!z.iso.date().safeParse(copy.date).success) return 'Choose a valid date.';
  return '';
}
// A local role simulation. Production authorization belongs at the agency server.
export function changeItem(item: Item, role: Role, change: Change): Item {
  const audit = (action: string) => [...item.audit, role + ' · ' + action];
  if (change.action === 'save' && mayEdit(item, role))
    return { ...item, draft: { ...change.copy }, state: 'Draft', audit: audit('Saved draft') };
  if (change.action === 'restore' && mayEdit(item, role)) {
    const version = item.versions.find((v) => v.version === change.version);
    if (version)
      return {
        ...item,
        state: 'Draft',
        draft: { ...version.copy },
        audit: audit('Restored v' + version.version + ' for review'),
      };
  }
  if (change.action === 'submit' && item.state === 'Draft' && mayEdit(item, role) && !reviewProblem(item.draft))
    return { ...item, state: 'In review', audit: audit('Requested review') };
  if (item.state === 'In review' && role === 'Clerk reviewer') {
    if (change.action === 'return') return { ...item, state: 'Draft', audit: audit('Returned for correction') };
    if (change.action === 'publish' && !reviewProblem(item.draft)) {
      const version = item.versions.length + 1;
      return {
        ...item,
        state: 'Published',
        versions: [...item.versions, { version, copy: { ...item.draft } }],
        audit: audit('Published v' + version),
      };
    }
  }
  throw Error('Action unavailable for this role, content or review stage.');
}
export function publicRecords(items: Item[]): MunicipalRecord[] {
  return [
    ...items.map(({ record, versions }) => {
      const { title, body, date } = versions[versions.length - 1].copy;
      return {
        ...record,
        title,
        body: [body],
        summary: body,
        dateLabel: date,
        metadata: [{ label: 'Sample date', value: date }],
      };
    }),
    ...MUNICIPAL_RECORDS,
  ];
}
