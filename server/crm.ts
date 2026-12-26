import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { z } from 'zod';
import {
  inquiryPayloadSchema,
  SCHEMA_VERSION,
  type DeliveryReceipt,
  type IntakeEnvelope,
} from '../src/shared/inquirySchema';
import { buildIntakeEnvelope, type IntakeAdapterConfig } from './intakeAdapter';
import { verifyWebhook } from './webhook';

export const lifecycleSchema = z
  .strictObject({
    clientId: z.string().min(1).nullable(),
    opportunityId: z.string().min(1).nullable(),
    stage: z.enum(['new', 'qualified', 'pursuit', 'submitted', 'won', 'lost', 'no-bid']),
    contractId: z.string().min(1).nullable(),
    signedOn: z.iso.date().nullable(),
    committedCents: z.number().int().nonnegative().nullable(),
    projectId: z.string().min(1).nullable(),
    projectStage: z.enum(['unassigned', 'kickoff', 'delivery', 'acceptance', 'support', 'closed']),
    renewalNoticeOn: z.iso.date().nullable(),
  })
  .refine(
    (v) => v.stage !== 'won' || (v.contractId && v.signedOn && v.committedCents !== null),
    'Won requires an executed contract',
  )
  .refine(
    (v) => v.projectStage === 'unassigned' || (v.stage === 'won' && v.projectId),
    'Active delivery requires a project and award',
  );

export function crmPlan(envelope: IntakeEnvelope, followUp: string | null = null) {
  const { fields, requestId, division, intent } = envelope;
  const queue = intent === 'audit' ? 'audit' : division;
  if (!envelope.routingTarget || envelope.crmMappingHint.pipeline !== queue) throw Error('Unmapped queue');
  return {
    version: 'fyter.crm/1',
    requestId,
    receivedAt: envelope.receivedAtUtc,
    contact: {
      name: fields.name,
      email: fields.email!.trim().toLowerCase(),
      organization: envelope.crmMappingHint.organization,
      phone: fields.phone,
      marketingOptIn: false,
    },
    opportunity: {
      externalId: requestId,
      queue,
      target: envelope.routingTarget,
      division,
      intent,
      source: envelope.sourceRoute,
      campaign: envelope.campaignCode,
      solicitation: {
        reference: fields.rfpReference ?? null,
        url: fields.solicitationUrl ?? null,
        deadline: fields.deadline ?? null,
        ...(fields.deadlineTime ? {time:fields.deadlineTime}:{}),
        zone: fields.deadlineTimezone ?? null,
      },
      internalFollowUp: z.iso.date().nullable().parse(followUp),
      details: { ...fields },
    },
    lifecycle: lifecycleSchema.parse({
      clientId: null,
      opportunityId: null,
      stage: 'new',
      contractId: null,
      signedOn: null,
      committedCents: null,
      projectId: null,
      projectStage: 'unassigned',
      renewalNoticeOn: null,
    }),
    staff: { key: requestId + ':team', target: envelope.routingTarget },
    acknowledgment: { key: requestId + ':receipt', transactionalOnly: true },
  };
}
export type CRMPlan = ReturnType<typeof crmPlan>;
export interface CRMAdapter {
  upsertContact(key: string, contact: CRMPlan['contact']): Promise<string>;
  createOrFindOpportunity(contactId: string, opportunity: CRMPlan['opportunity']): Promise<string>;
  readBack(
    requestId: string,
  ): Promise<{
    requestId: string;
    ownerId: string;
    contactId: string;
    opportunityId: string;
    target: string;
    providerReference: string;
  }>;
  notifyStaff(event: CRMPlan['staff']): Promise<'sent' | 'failed' | 'pending'>;
  acknowledge(
    event: CRMPlan['acknowledgment'],
    contactId: string,
  ): Promise<'sent' | 'failed' | 'pending' | 'withheld'>;
}
// Invoked by a private worker only. Adapters must durably checkpoint each side effect.
export async function fulfill(plan: CRMPlan, adapter: CRMAdapter) {
  const contactId = await adapter.upsertContact(plan.requestId, plan.contact);
  const opportunityId = await adapter.createOrFindOpportunity(contactId, plan.opportunity);
  const receipt = await adapter.readBack(plan.requestId);
  if (
    !contactId ||
    !opportunityId ||
    !receipt.providerReference ||
    receipt.requestId !== plan.requestId ||
    !receipt.ownerId?.trim() ||
    receipt.contactId !== contactId ||
    receipt.opportunityId !== opportunityId ||
    receipt.target !== plan.opportunity.target
  )
    throw Error('CRM read-back requires reconciliation');
  return {
    crmRecordId: contactId,
    opportunityId,
    providerReference: receipt.providerReference,
    notification: await adapter.notifyStaff(plan.staff),
    acknowledgment: await adapter.acknowledge(plan.acknowledgment, contactId),
  };
}

export interface Inbox {
  // One atomic insert per environment and ID. Compare digest on conflict, never enqueue twice.
  reserve(plan: CRMPlan, digest: string): Promise<'created' | 'duplicate' | 'conflict'>;
}
export async function receiveSigned(
  raw: Buffer,
  headers: Headers,
  secret: string,
  config: IntakeAdapterConfig,
  inbox: Inbox,
) {
  verifyWebhook(raw, headers, secret);
  const data = JSON.parse(raw.toString('utf8'));
  const id = z
    .string()
    .regex(/^fyter_[a-z0-9-]{10,80}$/i)
    .parse(data.requestId);
  const received = z.iso.datetime().parse(data.receivedAtUtc);
  if (
    headers.get('Idempotency-Key') !== id ||
    headers.get('X-FYTER-Request-Id') !== id ||
    headers.get('X-FYTER-Schema-Version') !== SCHEMA_VERSION
  )
    throw Error('Mismatched headers');
  const kind =
    data.sourceRoute === '/contact'
      ? 'contact'
      : data.sourceRoute === '/audit'
        ? 'audit'
        : data.division + '_proposal';
  const payload = inquiryPayloadSchema.parse({
    ...data.fields,
    kind,
    sourceRoute: data.sourceRoute,
    campaignCode: data.campaignCode ?? undefined,
    ...(kind === 'contact' && data.division !== 'general' ? { division: data.division } : {}),
  });
  const expected = buildIntakeEnvelope(payload, config, id, received);
  if (!isDeepStrictEqual(data, JSON.parse(JSON.stringify(expected)))) throw Error('Unexpected envelope');
  const state = await inbox.reserve(crmPlan(expected), createHash('sha256').update(raw).digest('hex'));
  if (state === 'conflict') throw Error('Request conflict');
  return { status: 'accepted', requestId: id, crmSyncStatus: 'queued' } satisfies DeliveryReceipt;
}
