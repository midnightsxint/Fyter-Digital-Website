import { z } from 'zod';
import type { IntakeEnvelope } from '../src/shared/inquirySchema';

// Server-side contract for the authenticated receiver. No provider credentials or outbound transport here.
const ref = z.string().trim().min(1).max(128);
const destination = z.object({ pipelineId: ref, stageId: ref, ownerId: ref }).strict();
export const highLevelMapping = z
  .object({
    locationId: ref,
    routes: z
      .object({
        commercial: destination,
        government: destination,
        enterprise: destination,
        general: destination,
        audit: destination,
      })
      .strict(),
    fields: z
      .object({
        requestId: ref,
        campaign: ref,
        page: ref,
        intent: ref,
        rfp: ref,
        deadline: ref,
        timezone: ref,
        followUp: ref,
      })
      .strict(),
  })
  .strict();

export function planHighLevel(envelope: IntakeEnvelope, settings: unknown, followUpDate: string) {
  const config = highLevelMapping.parse(settings);
  const queue = envelope.intent === 'audit' ? 'audit' : envelope.division;
  if (envelope.routingTarget !== queue || envelope.crmMappingHint.pipeline !== queue)
    throw Error('Unmapped inquiry');
  const route = config.routes[queue];
  const ids = config.fields;
  if (new Set(Object.values(ids)).size !== Object.keys(ids).length) throw Error('Conflicting custom fields');
  const hint = envelope.crmMappingHint;
  const fields = envelope.fields;
  const key = envelope.requestId;
  return {
    key,
    contactUpsert: {
      locationId: config.locationId,
      name: hint.contactName,
      email: hint.email.trim().toLowerCase(),
      ...(hint.organization ? { companyName: hint.organization } : {}),
    },
    addTags: [...new Set([...hint.tags, queue])],
    opportunity: (contactId: string) => ({
      locationId: config.locationId,
      contactId: ref.parse(contactId),
      pipelineId: route.pipelineId,
      pipelineStageId: route.stageId,
      assignedTo: route.ownerId,
      status: 'open',
      name: 'FYTER ' + queue + ' ' + key,
      source: hint.source,
      customFields: [
        { id: ids.requestId, field_value: key },
        { id: ids.campaign, field_value: envelope.campaignCode ?? 'direct' },
        { id: ids.page, field_value: envelope.sourceRoute },
        { id: ids.intent, field_value: envelope.intent },
        { id: ids.followUp, field_value: z.iso.date().parse(followUpDate) },
        { id: ids.rfp, field_value: fields.rfpReference },
        { id: ids.deadline, field_value: fields.deadline },
        { id: ids.timezone, field_value: fields.deadlineTimezone },
      ].filter((field) => field.field_value),
    }),
    // Store as plain text in the approved restricted inquiry record. Do not send form text to analytics.
    inquiry: fields,
    notification: {
      key: key + ':team',
      ownerId: route.ownerId,
      subject: 'New FYTER ' + queue + ' inquiry ' + key,
    },
    acknowledgment: {
      key: key + ':receipt',
      subject: 'FYTER Digital inquiry received',
      text:
        'Thank you for contacting FYTER Digital. Your reference is ' +
        key +
        '. We’ll review your request and follow up about the next step.',
    },
  };
}
