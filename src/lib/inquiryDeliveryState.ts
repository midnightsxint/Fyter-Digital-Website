import type { DeliveryMode } from '../components/InquiryFeedback';
import type { DeliveryReceipt, FieldErrorMap } from '../shared/inquirySchema';

export const ATTEMPT_ID_REGEX = /^req_[A-Za-z0-9\-_]{10,80}$/;
export const RECEIPT_ID_REGEX = /^[A-Za-z0-9\-_]{8,100}$/;
export const SAVED_RECEIPT_ID_REGEX = /^fyter_[a-f0-9-]{36}$/;
const ALLOWED_CRM_SYNC_STATUSES = ['queued', 'synced', 'unconfirmed'] as const;

export interface StatusApiResponse {
  configured?: boolean;
  ready?: boolean;
  directOnly?: boolean;
}

/**
 * Only explicit configured===true AND ready===true enables configured mode.
 * directOnly===true always takes precedence.
 */
export function parseDeliveryMode(data: unknown): DeliveryMode {
  if (!data || typeof data !== 'object') return 'unavailable';
  const body = data as StatusApiResponse;
  if (body.directOnly === true) return 'direct';
  if (body.configured === true && body.ready === true) return 'configured';
  return 'unavailable';
}

export function isValidAttemptId(value: unknown): value is string {
  return typeof value === 'string' && ATTEMPT_ID_REGEX.test(value);
}

export function isValidReceipt(data: unknown): data is DeliveryReceipt {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Record<string, unknown>;
  if (candidate.status !== 'accepted') return false;
  if (typeof candidate.requestId !== 'string' || !RECEIPT_ID_REGEX.test(candidate.requestId)) return false;
  if (
    typeof candidate.crmSyncStatus !== 'string' ||
    !(ALLOWED_CRM_SYNC_STATUSES as readonly string[]).includes(candidate.crmSyncStatus)
  ) {
    return false;
  }
  if (candidate.capture !== undefined && candidate.capture !== 'first-party') return false;
  return true;
}

export function restoreSavedReceipt(
  saved: unknown,
  currentRouteKey: string,
): DeliveryReceipt | null {
  if (!saved || typeof saved !== 'object') return null;
  const rec = saved as { path?: unknown; id?: unknown; local?: unknown };
  if (rec.path !== currentRouteKey) return null;
  if (typeof rec.id !== 'string' || !SAVED_RECEIPT_ID_REGEX.test(rec.id)) return null;
  return {
    status: 'accepted',
    requestId: rec.id,
    crmSyncStatus: 'unconfirmed',
    ...(rec.local === true ? { capture: 'first-party' as const } : {}),
  };
}

export function restoreAttemptId(previous: unknown, currentPathname: string): string | null {
  if (!previous || typeof previous !== 'object') return null;
  const rec = previous as { path?: unknown; id?: unknown };
  if (rec.path !== currentPathname) return null;
  return isValidAttemptId(rec.id) ? rec.id : null;
}

export type ClassifiedInquiryResult =
  | { kind: 'accepted'; receipt: DeliveryReceipt; message: string }
  | { kind: 'rate_limited'; message: string }
  | { kind: 'timeout'; message: string; referenceId?: string }
  | { kind: 'unavailable'; message: string }
  | { kind: 'conflict'; message: string }
  | { kind: 'validation_error'; fieldErrors: FieldErrorMap; message: string };

export function classifyInquiryHttpResponse(
  status: number,
  body: unknown,
): ClassifiedInquiryResult {
  if (status === 200 || status === 201) {
    if (isValidReceipt(body)) {
      return {
        kind: 'accepted',
        receipt: body,
        message: 'Request received for processing.',
      };
    }
    return {
      kind: 'timeout',
      message: 'We couldn’t confirm receipt. Check with us before submitting again.',
    };
  }

  if (status === 429) {
    return {
      kind: 'rate_limited',
      message: 'Please wait before trying again.',
    };
  }

  if (status === 409 || status === 502 || status === 503) {
    const obj = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
    const requestId =
      typeof obj.requestId === 'string' && RECEIPT_ID_REGEX.test(obj.requestId)
        ? obj.requestId
        : undefined;
    if (requestId) {
      return {
        kind: 'timeout',
        referenceId: requestId,
        message:
          status === 409
            ? `This request is still pending verification. Please check with us using reference ${requestId} before submitting again.`
            : `We couldn’t confirm receipt. Check with us using reference ${requestId} before submitting again.`,
      };
    }
    if (status === 409) {
      return {
        kind: 'conflict',
        message:
          'This attempt reference has already been used for a different request. Start a new request or contact us before resubmitting.',
      };
    }
    return {
      kind: 'unavailable',
      message: 'Online delivery is unavailable. Please contact us directly.',
    };
  }

  if (status === 400 || status === 422) {
    const obj = body && typeof body === 'object' ? (body as { fieldErrors?: unknown }) : {};
    if (obj.fieldErrors && typeof obj.fieldErrors === 'object') {
      const sanitized: FieldErrorMap = {};
      for (const [k, v] of Object.entries(obj.fieldErrors as Record<string, unknown>)) {
        if (typeof v === 'string' && v.trim()) sanitized[k] = v;
      }
      if (Object.keys(sanitized).length > 0) {
        return {
          kind: 'validation_error',
          fieldErrors: sanitized,
          message: 'Please review the highlighted fields.',
        };
      }
    }
  }

  return {
    kind: 'timeout',
    message: 'We couldn’t confirm receipt. Check with us before submitting again.',
  };
}
