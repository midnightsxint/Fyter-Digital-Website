import { ALLOWED_CAMPAIGN_CODES } from './campaign';
import { z } from 'zod';

/**
 * Shared strict validation schemas for client and server.
 * Used identically in browser form validation and POST /api/inquiries.
 */

export const SCHEMA_VERSION = '2026-12-01';

export const ALLOWED_SERVICE_SLUGS = [
  'website-design',
  'local-search',
  'automation',
  'hosting',
  'accessibility',
  'municipal-websites',
  'multi-location',
  'general-scope',
] as const;

export const ALLOWED_COMMERCIAL_TIERS = ['essential', 'growth', 'advanced', 'enterprise'] as const;

export const ALLOWED_CONTACT_INTENTS = ['inquiry', 'consultation', 'procurement', 'capability'] as const;

export const ALLOWED_DIVISIONS = ['commercial', 'government', 'enterprise'] as const;

export const ALLOWED_SOURCE_ROUTES = ['/proposal', '/contact', '/audit'] as const;

function trimString(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function optionalTrimmed(max: number) {
  return z.preprocess(
    (v) => {
      if (v === undefined || v === null) return undefined;
      if (typeof v === 'string') {
        const trimmed = v.trim();
        return trimmed === '' ? undefined : trimmed;
      }
      return v;
    },
    z.string().max(max, `Please keep this under ${max} characters.`).optional(),
  );
}

function requiredTrimmed(label: string, min: number, max: number) {
  return z.preprocess(
    trimString,
    z
      .string({ error: `${label} is required.` })
      .min(min, `${label} is required.`)
      .max(max, `Please keep ${label.toLowerCase()} under ${max} characters.`),
  );
}

/**
 * Validates HTTP(S) URLs without fetching them.
 * Rejects non-HTTP(S) schemes and embedded credentials (user:pass@host).
 */
export function isSafeHttpUrl(raw: string): boolean {
  if (raw.length > 500) return false;
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
  if (parsed.username !== '' || parsed.password !== '') return false;
  if (!parsed.hostname || !parsed.hostname.includes('.')) return false;
  return true;
}

const requiredPublicUrl = z.preprocess(
  trimString,
  z
    .string({ error: 'Public website URL is required.' })
    .min(1, 'Public website URL is required.')
    .max(500, 'Please keep the URL under 500 characters.')
    .refine(isSafeHttpUrl, 'Enter a full http:// or https:// website address without login credentials.'),
);

const optionalPublicUrl = z.preprocess((v) => {
  if (v === undefined || v === null) return undefined;
  if (typeof v === 'string') {
    const trimmed = v.trim();
    return trimmed === '' ? undefined : trimmed;
  }
  return v;
}, z.string().max(500, 'Please keep the URL under 500 characters.').refine(isSafeHttpUrl, 'Enter a full http:// or https:// website address without login credentials.').optional());

const emailField = z.preprocess(
  (v) => (typeof v === 'string' ? v.trim().toLowerCase() : v),
  z
    .string({ error: 'Email address is required.' })
    .min(1, 'Email address is required.')
    .max(254, 'Please enter a shorter email address.')
    .email('Enter a valid email address.'),
);

const optionalPhoneField = z.preprocess(
  (v) => {
    if (v === undefined || v === null) return undefined;
    if (typeof v === 'string') {
      const trimmed = v.trim();
      return trimmed === '' ? undefined : trimmed;
    }
    return v;
  },
  z
    .string()
    .max(40, 'Please keep the phone number under 40 characters.')
    .regex(/^[0-9+().\-\s extEXT]{7,40}$/, 'Enter a valid telephone number.')
    .optional(),
);

const optionalDateField = z.preprocess(
  (v) => {
    if (v === undefined || v === null) return undefined;
    if (typeof v === 'string') {
      const trimmed = v.trim();
      return trimmed === '' ? undefined : trimmed;
    }
    return v;
  },
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format for the deadline date.')
    .refine((val) => {
      const d = new Date(`${val}T00:00:00Z`);
      return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === val;
    }, 'Enter a valid calendar date.')
    .optional(),
);

const honeypotField = z.preprocess(
  (v) => (v === undefined || v === null ? '' : v),
  z.string().max(0, 'Spam check failed.').optional(),
);

const idempotencyKeyField = z
  .string()
  .min(8)
  .max(100)
  .regex(/^[A-Za-z0-9\-_]+$/, 'Invalid request identifier.')
  .optional();

const campaignCodeField = z.enum(ALLOWED_CAMPAIGN_CODES).optional();
const sourceRouteField = z.enum(ALLOWED_SOURCE_ROUTES).optional();

export const commercialProposalSchema = z
  .object({
    kind: z.literal('commercial_proposal'),
    name: requiredTrimmed('Full name', 1, 120),
    business: requiredTrimmed('Business name', 1, 160),
    email: emailField,
    service: z.enum(ALLOWED_SERVICE_SLUGS, { error: 'Select a requested service.' }),
    objectives: requiredTrimmed('Project objectives', 10, 2500),
    phone: optionalPhoneField,
    currentSite: optionalPublicUrl,
    industry: optionalTrimmed(120),
    budget: optionalTrimmed(120),
    timeline: optionalTrimmed(120),
    notes: optionalTrimmed(1500),
    tier: z.enum(ALLOWED_COMMERCIAL_TIERS).optional(),
    sourceRoute: sourceRouteField,
    campaignCode: campaignCodeField,
    idempotencyKey: idempotencyKeyField,
    websiteTrap: honeypotField,
  })
  .strict();

export const enterpriseProposalSchema = z
  .object({
    kind: z.literal('enterprise_proposal'),
    name: requiredTrimmed('Full name', 1, 120),
    business: requiredTrimmed('Organization name', 1, 160),
    email: emailField,
    service: z.enum(ALLOWED_SERVICE_SLUGS, { error: 'Select a requested service.' }),
    objectives: requiredTrimmed('Project objectives', 10, 2500),
    phone: optionalPhoneField,
    currentSite: optionalPublicUrl,
    industry: optionalTrimmed(120),
    budget: optionalTrimmed(120),
    timeline: optionalTrimmed(120),
    notes: optionalTrimmed(1500),
    tier: z.enum(ALLOWED_COMMERCIAL_TIERS).optional(),
    locationCount: optionalTrimmed(60),
    existingSystems: optionalTrimmed(500),
    sourceRoute: sourceRouteField,
    campaignCode: campaignCodeField,
    idempotencyKey: idempotencyKeyField,
    websiteTrap: honeypotField,
  })
  .strict();

export const governmentProposalSchema = z
  .object({
    kind: z.literal('government_proposal'),
    organization: requiredTrimmed('Municipality or organization', 1, 180),
    name: requiredTrimmed('Contact name', 1, 120),
    email: emailField,
    service: z.enum(ALLOWED_SERVICE_SLUGS, { error: 'Select a requested service.' }),
    scope: requiredTrimmed('Project scope', 10, 3000),
    department: optionalTrimmed(140),
    position: optionalTrimmed(140),
    currentSite: optionalPublicUrl,
    rfpReference: optionalTrimmed(120),
    solicitationUrl: optionalPublicUrl,
    deadline: optionalDateField,
    deadlineTime: z.preprocess(
      (v) => (v === '' ? undefined : v),
      z
        .string()
        .regex(/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/, 'Enter a valid local time.')
        .optional(),
    ),
    deadlineTimezone: optionalTrimmed(60),
    additionalInfo: optionalTrimmed(1500),
    sourceRoute: sourceRouteField,
    campaignCode: campaignCodeField,
    idempotencyKey: idempotencyKeyField,
    websiteTrap: honeypotField,
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.deadlineTime) {
      if (!value.deadline)
        ctx.addIssue({
          code: 'custom',
          path: ['deadline'],
          message: 'Include the deadline date for this time.',
        });
      if (!value.deadlineTimezone)
        ctx.addIssue({
          code: 'custom',
          path: ['deadlineTimezone'],
          message: 'Include the time zone stated by the agency.',
        });
    }
  });

export const contactInquirySchema = z
  .object({
    kind: z.literal('contact'),
    intent: z.enum(ALLOWED_CONTACT_INTENTS, { error: 'Select the reason for your inquiry.' }),
    division: z.enum(ALLOWED_DIVISIONS).optional(),
    name: requiredTrimmed('Full name', 1, 120),
    email: emailField,
    organization: optionalTrimmed(180),
    message: optionalTrimmed(2500),
    preferredTimes: optionalTrimmed(300),
    timezone: optionalTrimmed(80),
    sourceRoute: sourceRouteField,
    campaignCode: campaignCodeField,
    idempotencyKey: idempotencyKeyField,
    websiteTrap: honeypotField,
  })
  .strict()
  .superRefine((data, ctx) => {
    const isPublicInquiry =
      data.intent === 'procurement' || data.intent === 'capability' || data.division === 'government';
    if (isPublicInquiry && (!data.organization || data.organization.length < 1)) {
      ctx.addIssue({
        code: 'custom',
        path: ['organization'],
        message: 'Municipality or organization is required for public-sector inquiries.',
      });
    }
    if (data.intent !== 'capability' && (!data.message || data.message.length < 5)) {
      ctx.addIssue({
        code: 'custom',
        path: ['message'],
        message: 'Please include a short message (at least 5 characters).',
      });
    }
  });

export const auditRequestSchema = z
  .object({
    kind: z.literal('audit'),
    name: requiredTrimmed('Full name', 1, 120),
    email: emailField,
    publicUrl: requiredPublicUrl,
    organization: optionalTrimmed(160),
    goal: optionalTrimmed(1500),
    sourceRoute: sourceRouteField,
    campaignCode: campaignCodeField,
    idempotencyKey: idempotencyKeyField,
    websiteTrap: honeypotField,
  })
  .strict();

export const inquiryPayloadSchema = z.discriminatedUnion('kind', [
  commercialProposalSchema,
  enterpriseProposalSchema,
  governmentProposalSchema,
  contactInquirySchema,
  auditRequestSchema,
]);

export type InquiryPayload = z.infer<typeof inquiryPayloadSchema>;
export type CommercialProposalPayload = z.infer<typeof commercialProposalSchema>;
export type EnterpriseProposalPayload = z.infer<typeof enterpriseProposalSchema>;
export type GovernmentProposalPayload = z.infer<typeof governmentProposalSchema>;
export type ContactInquiryPayload = z.infer<typeof contactInquirySchema>;
export type AuditRequestPayload = z.infer<typeof auditRequestSchema>;
export type InquiryKind = InquiryPayload['kind'];
export type ContactIntent = (typeof ALLOWED_CONTACT_INTENTS)[number];
export type Division = (typeof ALLOWED_DIVISIONS)[number];
export type ServiceSlugOption = (typeof ALLOWED_SERVICE_SLUGS)[number];

export interface FieldErrorMap {
  [field: string]: string;
}

export function extractFieldErrors(error: z.ZodError): FieldErrorMap {
  const map: FieldErrorMap = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : 'form';
    if (!map[key]) {
      map[key] = issue.message;
    }
  }
  return map;
}

export function resolveDivisionFromPayload(payload: InquiryPayload): Division | 'general' {
  switch (payload.kind) {
    case 'commercial_proposal':
      return 'commercial';
    case 'enterprise_proposal':
      return 'enterprise';
    case 'government_proposal':
      return 'government';
    case 'contact':
      if (payload.intent === 'procurement' || payload.intent === 'capability') return 'government';
      return payload.division ?? 'general';
    case 'audit':
      return 'commercial';
  }
}

export function resolveIntentFromPayload(payload: InquiryPayload): string {
  switch (payload.kind) {
    case 'commercial_proposal':
    case 'enterprise_proposal':
    case 'government_proposal':
      return 'proposal';
    case 'audit':
      return 'audit';
    case 'contact':
      return payload.intent;
  }
}

export interface IntakeEnvelope {
  schemaVersion: typeof SCHEMA_VERSION;
  requestId: string;
  receivedAtUtc: string;
  division: Division | 'general';
  intent: string;
  routingTarget: string | null;
  sourceRoute: string;
  campaignCode: string | null;
  fields: Record<string, string | undefined>;
  crmMappingHint: {
    tags: string[];
    pipeline: string;
    marketingOptIn: false;
    contactName: string;
    email: string;
    organization: string | null;
    source: string;
    ownerRole: string;
    nextAction: string;
    solicitationDeadline: string | null;
    followUpDueDate: string | null;
  };
}

export interface DeliveryReceipt {
  requestId: string;
  status: 'accepted';
  capture?: 'first-party';
  crmSyncStatus: 'queued' | 'synced' | 'unconfirmed';
}

export function buildClientRequestId(): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return `req_${globalThis.crypto.randomUUID()}`;
  }
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}
