import { randomUUID } from 'node:crypto';
import {
  extractFieldErrors,
  inquiryPayloadSchema,
  type DeliveryReceipt,
} from '../src/shared/inquirySchema';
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
const IDEMPOTENCY_TTL_MS = 15 * 60 * 1000;

export function isApprovedProductionOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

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
  // Non-browser curl/test requests without Origin must still pass JSON content-type;
  // browsers always send Origin on cross-origin and same-origin POST fetch requests.
  if (!originHeader) {
    return true;
  }

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(originHeader);
  } catch {
    return false;
  }

  if (extraAllowedOrigins.includes(parsedOrigin.origin)) {
    return true;
  }

  const host = (getHeader(headers, 'x-forwarded-host') ?? getHeader(headers, 'host') ?? '')
    .split(',')[0]
    .trim()
    .toLowerCase();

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
  const idempotencyReceipts = new Map<string, { receipt: DeliveryReceipt; expiresAt: number }>();

  const pruneCaches = (now: number) => {
    for (const [key, entry] of idempotencyReceipts.entries()) {
      if (entry.expiresAt <= now) idempotencyReceipts.delete(key);
    }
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
    if (!contentType.toLowerCase().includes('application/json')) {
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

    if (!isSameOriginRequest(req.headers, extraAllowedOrigins)) {
      return {
        status: 403,
        headers: baseHeaders,
        body: { error: 'Cross-origin inquiry submissions are not allowed.' },
      };
    }

    const now = Date.now();
    pruneCaches(now);

    const ipKey = req.clientIp || 'unknown';
    const hits = rateBuckets.get(ipKey) ?? [];
    if (hits.length >= maxPerWindow) {
      return {
        status: 429,
        headers: baseHeaders,
        body: { error: 'Please wait before trying again, or contact us by email.' },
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

    // Never log request bodies — validate and route strictly in memory.
    const payload = parsed.data;
    if (payload.idempotencyKey) {
      const existing = idempotencyReceipts.get(payload.idempotencyKey);
      if (existing && existing.expiresAt > now) {
        return {
          status: 200,
          headers: baseHeaders,
          body: existing.receipt as unknown as Record<string, unknown>,
        };
      }
    }

    if (!isIntakeConfigured(config)) {
      return {
        status: 503,
        headers: baseHeaders,
        body: {
          error: 'Online delivery is unavailable. Email fyterdigital@gmail.com to start your request.',
        },
      };
    }

    const requestId = `fyter_${randomUUID()}`;
    const envelope = buildIntakeEnvelope(payload, config, requestId, new Date(now).toISOString());
    const result = await deliverToIntakeEndpoint(envelope, config, fetchImpl);

    if (!result.ok) {
      if (result.code === 'unconfigured') {
        return {
          status: 503,
          headers: baseHeaders,
          body: {
            error: 'Online delivery is unavailable. Email fyterdigital@gmail.com to start your request.',
          },
        };
      }
      return {
        status: 502,
        headers: baseHeaders,
        body: {
          error: 'We couldn’t confirm receipt. Please retry or email us.',
        },
      };
    }

    if (payload.idempotencyKey) {
      idempotencyReceipts.set(payload.idempotencyKey, {
        receipt: result.receipt,
        expiresAt: now + IDEMPOTENCY_TTL_MS,
      });
    }

    return {
      status: 201,
      headers: baseHeaders,
      body: result.receipt as unknown as Record<string, unknown>,
    };
  };

  return {
    handleStatus,
    handlePost,
    isConfigured: () => isIntakeConfigured(config),
  };
}
