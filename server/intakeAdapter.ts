import { randomUUID } from 'node:crypto';
import {
  SCHEMA_VERSION,
  resolveDivisionFromPayload,
  resolveIntentFromPayload,
  type DeliveryReceipt,
  type Division,
  type InquiryPayload,
  type IntakeEnvelope,
} from '../src/shared/inquirySchema';

export interface IntakeAdapterConfig {
  enabled: boolean;
  endpointUrl: string | null;
  authToken: string | null;
  timeoutMs: number;
  routes: Record<Division | 'general' | 'audit', string | null>;
}

export type AdapterResult =
  | { ok: true; receipt: DeliveryReceipt }
  | { ok: false; code: 'unconfigured' | 'timeout' | 'upstream_error' | 'invalid_receipt' };

export function readIntakeConfigFromEnv(env: Record<string, string | undefined> = process.env): IntakeAdapterConfig {
  const enabled = env.FYTER_INTAKE_ENABLED === 'true';
  const rawUrl = env.FYTER_INTAKE_ENDPOINT_URL?.trim() || null;
  const authToken = env.FYTER_INTAKE_AUTH_TOKEN?.trim() || null;
  const parsedTimeout = Number.parseInt(env.FYTER_INTAKE_TIMEOUT_MS ?? '8000', 10);
  const timeoutMs = Number.isFinite(parsedTimeout) ? Math.min(Math.max(parsedTimeout, 1000), 15000) : 8000;

  let endpointUrl: string | null = null;
  if (rawUrl) {
    try {
      const u = new URL(rawUrl);
      if (u.protocol === 'https:' && !u.username && !u.password) {
        endpointUrl = u.toString();
      }
    } catch {
      endpointUrl = null;
    }
  }

  return {
    enabled: Boolean(enabled && endpointUrl && authToken),
    endpointUrl,
    authToken,
    timeoutMs,
    routes: {
      commercial: env.FYTER_ROUTE_COMMERCIAL?.trim() || null,
      government: env.FYTER_ROUTE_GOVERNMENT?.trim() || null,
      enterprise: env.FYTER_ROUTE_ENTERPRISE?.trim() || null,
      general: env.FYTER_ROUTE_GENERAL?.trim() || null,
      audit: env.FYTER_ROUTE_AUDIT?.trim() || null,
    },
  };
}

export function isIntakeConfigured(config: IntakeAdapterConfig): boolean {
  return Boolean(config.enabled && config.endpointUrl && config.authToken);
}

/**
 * Builds the canonical server-side intake envelope.
 * Designed for an authenticated HTTPS relay or verified HighLevel connector.
 * Keeps solicitation deadlines strictly separate from internal follow-up due dates.
 */
export function buildIntakeEnvelope(
  payload: InquiryPayload,
  config: IntakeAdapterConfig,
  requestId: string = `fyter_${randomUUID()}`,
  receivedAtUtc: string = new Date().toISOString(),
): IntakeEnvelope {
  const division = resolveDivisionFromPayload(payload);
  const intent = resolveIntentFromPayload(payload);
  const routingTarget = payload.kind === 'audit' ? (config.routes.audit ?? config.routes.commercial) : config.routes[division];

  const fields: Record<string, string | undefined> = {};
  let organization: string | null = null;
  let solicitationDeadline: string | null = null;

  if (payload.kind === 'commercial_proposal' || payload.kind === 'enterprise_proposal') {
    organization = payload.business;
    fields.name = payload.name;
    fields.business = payload.business;
    fields.email = payload.email;
    fields.service = payload.service;
    fields.objectives = payload.objectives;
    if (payload.phone) fields.phone = payload.phone;
    if (payload.currentSite) fields.currentSite = payload.currentSite;
    if (payload.industry) fields.industry = payload.industry;
    if (payload.budget) fields.budget = payload.budget;
    if (payload.timeline) fields.timeline = payload.timeline;
    if (payload.notes) fields.notes = payload.notes;
    if (payload.tier) fields.tier = payload.tier;
    if (payload.kind === 'enterprise_proposal') {
      if (payload.locationCount) fields.locationCount = payload.locationCount;
      if (payload.existingSystems) fields.existingSystems = payload.existingSystems;
    }
  } else if (payload.kind === 'government_proposal') {
    organization = payload.organization;
    fields.organization = payload.organization;
    fields.name = payload.name;
    fields.email = payload.email;
    fields.service = payload.service;
    fields.scope = payload.scope;
    if (payload.department) fields.department = payload.department;
    if (payload.position) fields.position = payload.position;
    if (payload.currentSite) fields.currentSite = payload.currentSite;
    if (payload.rfpReference) fields.rfpReference = payload.rfpReference;
    if (payload.solicitationUrl) fields.solicitationUrl = payload.solicitationUrl;
    if (payload.deadline) {
      fields.deadline = payload.deadline;
      solicitationDeadline = payload.deadlineTimezone
        ? `${payload.deadline} (${payload.deadlineTimezone})`
        : payload.deadline;
    }
    if (payload.deadlineTimezone) fields.deadlineTimezone = payload.deadlineTimezone;
    if (payload.additionalInfo) fields.additionalInfo = payload.additionalInfo;
  } else if (payload.kind === 'contact') {
    organization = payload.organization ?? null;
    fields.name = payload.name;
    fields.email = payload.email;
    fields.intent = payload.intent;
    if (payload.organization) fields.organization = payload.organization;
    if (payload.message) fields.message = payload.message;
    if (payload.preferredTimes) fields.preferredTimes = payload.preferredTimes;
    if (payload.timezone) fields.timezone = payload.timezone;
  } else if (payload.kind === 'audit') {
    organization = payload.organization ?? null;
    fields.name = payload.name;
    fields.email = payload.email;
    fields.publicUrl = payload.publicUrl;
    if (payload.organization) fields.organization = payload.organization;
    if (payload.goal) fields.goal = payload.goal;
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    requestId,
    receivedAtUtc,
    division,
    intent,
    routingTarget,
    sourceRoute: payload.sourceRoute ?? (payload.kind === 'audit' ? '/audit' : payload.kind === 'contact' ? '/contact' : '/proposal'),
    campaignCode: payload.campaignCode ?? null,
    fields,
    crmMappingHint: {
      contactName: payload.name,
      email: payload.email,
      organization,
      source: `fyter-website:${intent}`,
      ownerRole: division === 'government' ? 'public-sector-lead' : division === 'enterprise' ? 'enterprise-lead' : 'commercial-lead',
      nextAction: intent === 'capability' ? 'Send approved capability statement' : 'Review scope and respond',
      solicitationDeadline,
      followUpDueDate: null,
    },
  };
}

export async function deliverToIntakeEndpoint(
  envelope: IntakeEnvelope,
  config: IntakeAdapterConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<AdapterResult> {
  if (!isIntakeConfigured(config) || !config.endpointUrl || !config.authToken) {
    return { ok: false, code: 'unconfigured' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);

  try {
    const response = await fetchImpl(config.endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${config.authToken}`,
        'X-FYTER-Request-Id': envelope.requestId,
        'X-FYTER-Schema-Version': envelope.schemaVersion,
      },
      body: JSON.stringify(envelope),
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!response.ok) {
      return { ok: false, code: 'upstream_error' };
    }

    // Never assume a generic 200 OK proves durable acceptance or CRM sync.
    const data = (await response.json().catch(() => null)) as Partial<DeliveryReceipt> | null;
    if (!data || data.status !== 'accepted' || data.requestId !== envelope.requestId) {
      return { ok: false, code: 'invalid_receipt' };
    }

    const crmSyncStatus =
      data.crmSyncStatus === 'synced' || data.crmSyncStatus === 'queued' ? data.crmSyncStatus : 'unconfirmed';

    return {
      ok: true,
      receipt: {
        requestId: data.requestId,
        status: 'accepted',
        crmSyncStatus,
      },
    };
  } catch (err) {
    clearTimeout(timer);
    if (err instanceof Error && err.name === 'AbortError') {
      return { ok: false, code: 'timeout' };
    }
    return { ok: false, code: 'upstream_error' };
  }
}
