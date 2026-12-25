import { Ledger, retentionPolicy } from './ledger';
import { isApprovedProductionOrigin } from './origin';
export { isApprovedProductionOrigin } from './origin';
import { extractFieldErrors, inquiryPayloadSchema } from '../src/shared/inquirySchema';
import {
  buildIntakeEnvelope,
  deliverToIntakeEndpoint,
  isIntakeConfigured,
  readIntakeConfigFromEnv,
  type IntakeAdapterConfig,
} from './intakeAdapter';

export interface HandlerRequest {
  method: string;
  path: string;
  headers: Record<string, string | string[] | undefined>;
  body: unknown;
  rawBodyBytes?: number;
  clientIp?: string;
}

export interface HandlerResponse {
  status: number;
  headers?: Record<string, string>;
  body: Record<string, unknown>;
}

const MAX_BODY_BYTES = 32 * 1024;

export function isIndexingEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.FYTER_ALLOW_INDEXING === 'true' && isApprovedProductionOrigin(env.FYTER_PUBLIC_ORIGIN) !== null;
}

function getHeader(headers: HandlerRequest['headers'], key: string): string | undefined {
  const value = headers[key] ?? headers[key.toLowerCase()];
  if (Array.isArray(value)) return value[0];
  return value;
}

export function isSameOriginRequest(
  headers: HandlerRequest['headers'],
  extraAllowedOrigins: string[] = [],
): boolean {
  const originHeader = getHeader(headers, 'origin');
  if (!originHeader) return false;
  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(originHeader);
  } catch {
    return false;
  }

  if (parsedOrigin.origin !== originHeader || !['http:', 'https:'].includes(parsedOrigin.protocol))
    return false;
  if (extraAllowedOrigins.includes(parsedOrigin.origin)) {
    return true;
  }

  const host = (getHeader(headers, 'host') ?? '').split(',')[0].trim().toLowerCase();

  if (!host) return false;
  return parsedOrigin.host.toLowerCase() === host;
}

export function createInquiryHandler(options?: {
  env?: Record<string, string | undefined>;
  config?: IntakeAdapterConfig;
  fetchImpl?: typeof fetch;
}) {
  const env = options?.env ?? process.env;
  const config = options?.config ?? readIntakeConfigFromEnv(env);
  const fetchImpl = options?.fetchImpl ?? fetch;

  const extraAllowedOrigins = (env.FYTER_ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const rateMax = Number.parseInt(env.FYTER_RATE_LIMIT_MAX ?? '8', 10);
  const rateWindowMs = Number.parseInt(env.FYTER_RATE_LIMIT_WINDOW_MS ?? '600000', 10);
  const maxPerWindow = Number.isFinite(rateMax) && rateMax > 0 ? rateMax : 8;
  const windowMs = Number.isFinite(rateWindowMs) && rateWindowMs >= 1000 ? rateWindowMs : 600000;

  // Note: For multi-instance production deployments, replace with a shared edge/Redis rate limiter.
  const rateBuckets = new Map<string, number[]>();
  const local = config.mode === 'first-party';
  if (
    local &&
    config.enabled &&
    (!env.FYTER_LEDGER_PATH || env.FYTER_LEDGER_PATH === ':memory:' || !retentionPolicy(env).approved)
  )
    throw Error('First-party intake requires private persistent storage and approved retention');
  const ledger = isIntakeConfigured(config)
    ? new Ledger(env.FYTER_LEDGER_PATH || ':memory:', retentionPolicy(env))
    : null;
  ledger?.check();

  let nextPrune = 0;
  const pruneCaches = (now: number) => {
    if (now < nextPrune) return;
    nextPrune = now + Math.min(windowMs, 60000);
    for (const [ip, hits] of rateBuckets.entries()) {
      const fresh = hits.filter((ts) => now - ts < windowMs);
      if (fresh.length === 0) rateBuckets.delete(ip);
      else rateBuckets.set(ip, fresh);
    }
  };

  const handleStatus = (): HandlerResponse => ({
    status: 200,
    headers: {
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    },
    body: {
      configured: isIntakeConfigured(config),
    },
  });

  const handlePost = async (req: HandlerRequest): Promise<HandlerResponse> => {
    const baseHeaders: Record<string, string> = {
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    };

    const contentType = getHeader(req.headers, 'content-type') ?? '';
    if (contentType.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return {
        status: 415,
        headers: baseHeaders,
        body: { error: 'Requests must use application/json.' },
      };
    }

    if ((req.rawBodyBytes ?? 0) > MAX_BODY_BYTES) {
      return {
        status: 413,
        headers: baseHeaders,
        body: { error: 'Request payload is too large.' },
      };
    }

    const origin = getHeader(req.headers, 'origin');
    const allowed = [isApprovedProductionOrigin(env.FYTER_PUBLIC_ORIGIN), ...extraAllowedOrigins];
    if (
      !isSameOriginRequest(req.headers, extraAllowedOrigins) ||
      (env.NODE_ENV === 'production' && (!origin?.startsWith('https://') || !allowed.includes(origin)))
    ) {
      return {
        status: 403,
        headers: baseHeaders,
        body: { error: 'Cross-origin inquiry submissions are not allowed.' },
      };
    }

    const now = Date.now();
    pruneCaches(now);

    const ipKey = req.clientIp || 'unknown';
    const hits = (rateBuckets.get(ipKey) ?? []).filter((ts) => now - ts < windowMs);
    if (hits.length >= maxPerWindow || (!hits.length && rateBuckets.size >= 50000)) {
      return {
        status: 429,
        headers: baseHeaders,
        body: { error: 'Please wait before trying again.' },
      };
    }
    hits.push(now);
    rateBuckets.set(ipKey, hits);

    const parsed = inquiryPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      return {
        status: 422,
        headers: baseHeaders,
        body: {
          error: 'Please check the highlighted fields and try again.',
          fieldErrors: extractFieldErrors(parsed.error),
        },
      };
    }

    if (!ledger)
      return { status: 503, headers: baseHeaders, body: { error: 'Online intake is unavailable.' } };
    const payload = parsed.data;
    const expectedSource =
      payload.kind === 'contact' ? '/contact' : payload.kind === 'audit' ? '/audit' : '/proposal';
    if (payload.sourceRoute && payload.sourceRoute !== expectedSource) {
      return { status: 422, headers: baseHeaders, body: { error: 'Invalid inquiry source.' } };
    }
    const envelope = buildIntakeEnvelope(payload, config);
    const { requestId } = envelope;
    try {
      const receipt = {
        status: 'accepted',
        requestId,
        capture: 'first-party',
        crmSyncStatus: 'unconfirmed',
      } as const;
      const existing = local
        ? ledger.store(payload, envelope, now, receipt, env.FYTER_NOTIFY_QUEUE === 'true')
        : ledger.reserve(payload, envelope, now);
      if (existing === 'conflict') {
        return {
          status: 409,
          headers: baseHeaders,
          body: { error: 'This reference belongs to a different request.' },
        };
      }
      if (existing) {
        if (existing.receipt)
          return { status: 200, headers: baseHeaders, body: JSON.parse(existing.receipt) };
        return {
          status: 409,
          headers: baseHeaders,
          body: { requestId: existing.id, error: 'Pending verification.' },
        };
      }
      if (local) return { status: 201, headers: baseHeaders, body: receipt };
      const result = await deliverToIntakeEndpoint(envelope, config, fetchImpl);
      if (result.ok === false) {
        ledger.uncertain(requestId, result.code);
        return {
          status: 502,
          headers: baseHeaders,
          body: { requestId, error: 'Delivery needs verification.' },
        };
      }
      ledger.finish(requestId, result.receipt);
      return { status: 201, headers: baseHeaders, body: { ...result.receipt } };
    } catch {
      console.error(JSON.stringify({ event: 'fyter.intake.storage_error', requestId }));
      return { status: 503, headers: baseHeaders, body: { requestId, error: 'Unable to verify intake.' } };
    }
  };

  return {
    handleStatus,
    handlePost,
    close: () => ledger?.close(),
    isConfigured: () => isIntakeConfigured(config),
  };
}
