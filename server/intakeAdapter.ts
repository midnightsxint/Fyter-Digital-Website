import { signWebhook, validSigningKey } from './webhook';
import { isIP } from 'node:net';
import { z } from 'zod';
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
  mode: 'relay' | 'webhook' | 'first-party';
  successCodes: number[];
  endpointUrl: string | null;
  authToken: string | null;
  signingKey?: string;
  timeoutMs: number;
  routes: Record<Division | 'general' | 'audit', string | null>;
}

export type AdapterResult =
  | { ok: true; receipt: DeliveryReceipt }
  | { ok: false; code: 'unconfigured' | 'timeout' | 'upstream_error' | 'invalid_receipt' };

export function readIntakeConfigFromEnv(
  env: Record<string, string | undefined> = process.env,
): IntakeAdapterConfig {
  const signingKey = env.FYTER_WEBHOOK_SIGNING_KEY;
  const mode = env.FYTER_INTAKE_MODE?.trim() || 'relay';
  const successCodes = (env.FYTER_WEBHOOK_SUCCESS_CODES ?? '200,201,202,204').split(',').map(Number);
  const enabled = env.FYTER_INTAKE_ENABLED === 'true';
  const rawUrl = env.FYTER_INTAKE_ENDPOINT_URL?.trim() || null;
  const authToken = env.FYTER_INTAKE_AUTH_TOKEN?.trim() || null;
  const parsedTimeout = Number.parseInt(env.FYTER_INTAKE_TIMEOUT_MS ?? '8000', 10);
  const timeoutMs = Number.isFinite(parsedTimeout) ? Math.min(Math.max(parsedTimeout, 1000), 15000) : 8000;

  const local = mode === 'first-party';
  let endpointUrl: string | null = null;
  if (rawUrl) {
    try {
      const u = new URL(rawUrl);
      const host = u.hostname;
      const approved = env.FYTER_INTAKE_HOST?.trim().toLowerCase();
      if (
        u.protocol === 'https:' &&
        !u.username &&
        !u.password &&
        !u.hash &&
        !u.port &&
        host.includes('.') &&
        !isIP(host) &&
        !/(^|\.)(localhost|local|internal|lan|home|arpa)\.?$/.test(host) &&
        !host.endsWith('.') &&
        (approved ? host === approved : mode === 'relay' && env.NODE_ENV !== 'production')
      ) {
        endpointUrl = u.toString();
      }
    } catch {
      endpointUrl = null;
    }
  }

  return {
    enabled: Boolean(
      enabled &&
      (local
        ? !rawUrl &&
          !authToken &&
          !signingKey &&
          Boolean(env.FYTER_LEDGER_PATH && env.FYTER_LEDGER_PATH !== ':memory:')
        : (signingKey === undefined || validSigningKey(signingKey)) &&
          endpointUrl &&
          (mode === 'relay'
            ? authToken
            : mode === 'webhook' &&
              successCodes.every((code) => Number.isInteger(code) && code >= 200 && code < 300))),
    ),
    mode: local ? 'first-party' : mode === 'webhook' ? mode : 'relay',
    successCodes,
    endpointUrl,
    authToken,
    signingKey,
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
  if (config.mode === 'first-party')
    return (
      config.enabled &&
      !config.endpointUrl &&
      !config.authToken &&
      Object.values(config.routes).every((route) => route && /^[a-zA-Z0-9_.:-]{1,100}$/.test(route))
    );
  return Boolean(config.enabled && config.endpointUrl && (config.mode === 'webhook' || config.authToken));
}

/**
 * Builds the canonical server-side intake envelope.
 * Designed for an authenticated HTTPS relay or approved webhook.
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
  const routingTarget =
    payload.kind === 'audit' ? (config.routes.audit ?? config.routes.commercial) : config.routes[division];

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
      if(payload.deadlineTime)fields.deadlineTime=payload.deadlineTime;
      solicitationDeadline = payload.deadlineTimezone
        ? `${payload.deadline}${payload.deadlineTime?" "+payload.deadlineTime:""} (${payload.deadlineTimezone})`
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
    sourceRoute:
      payload.sourceRoute ??
      (payload.kind === 'audit' ? '/audit' : payload.kind === 'contact' ? '/contact' : '/proposal'),
    campaignCode: payload.campaignCode ?? null,
    fields,
    crmMappingHint: {
      tags: ['fyter-website', division, intent],
      pipeline: payload.kind === 'audit' ? 'audit' : division,
      marketingOptIn: false,
      contactName: payload.name,
      email: payload.email,
      organization,
      source: `fyter-website:${intent}`,
      ownerRole:
        division === 'government'
          ? 'public-sector-lead'
          : division === 'enterprise'
            ? 'enterprise-lead'
            : 'commercial-lead',
      nextAction: intent === 'capability' ? 'Send approved capability statement' : 'Review scope and respond',
      solicitationDeadline,
      followUpDueDate: null,
    },
  };
}

// Receipts are small. Bound decoded bytes even for chunked/compressed responses.
async function readReceipt(response: Response) {
  const reader = response.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let bytes = 0,
    json = '';
  for (;;) {
    const chunk = await reader.read();
    if (chunk.done) break;
    bytes += chunk.value.byteLength;
    if (bytes > 8192) {
      void reader.cancel().catch(() => {});
      return null;
    }
    json += decoder.decode(chunk.value, { stream: true });
  }
  return JSON.parse(json + decoder.decode());
}

export async function deliverToIntakeEndpoint(
  envelope: IntakeEnvelope,
  config: IntakeAdapterConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<AdapterResult> {
  if (!isIntakeConfigured(config) || !config.endpointUrl) {
    return { ok: false, code: 'unconfigured' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);

  try {
    const raw = JSON.stringify(envelope);
    const response = await fetchImpl(config.endpointUrl, {
      method: 'POST',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(config.authToken ? { Authorization: `Bearer ${config.authToken}` } : {}),
        'Idempotency-Key': envelope.requestId,
        'X-FYTER-Request-Id': envelope.requestId,
        'X-FYTER-Schema-Version': envelope.schemaVersion,
        ...(config.signingKey ? signWebhook(Buffer.from(raw), config.signingKey) : {}),
      },
      body: raw,
      signal: controller.signal,
    });

    if (
      !response.ok ||
      response.redirected ||
      (config.mode === 'webhook' && !config.successCodes.includes(response.status))
    ) {
      void response.body?.cancel().catch(() => {});
      return { ok: false, code: 'upstream_error' };
    }
    if (config.mode === 'webhook') {
      void response.body?.cancel().catch(() => {});
      return {
        ok: true,
        receipt: { requestId: envelope.requestId, status: 'accepted', crmSyncStatus: 'unconfirmed' },
      };
    }
    const receipt = z
      .object({
        status: z.literal('accepted'),
        requestId: z.literal(envelope.requestId),
        crmSyncStatus: z.enum(['synced', 'queued', 'unconfirmed']).default('unconfirmed'),
      })
      .safeParse(await readReceipt(response).catch(() => null));
    if (controller.signal.aborted) return { ok: false, code: 'timeout' };
    if (!receipt.success) return { ok: false, code: 'invalid_receipt' };
    return { ok: true, receipt: receipt.data };
  } catch {
    return { ok: false, code: controller.signal.aborted ? 'timeout' : 'upstream_error' };
  } finally {
    clearTimeout(timer);
  }
}
