import { campaignCode, measure } from './measurement';
import { useEffect, useRef, useState } from 'react';
import {
  buildClientRequestId,
  extractFieldErrors,
  inquiryPayloadSchema,
  resolveDivisionFromPayload,
  resolveIntentFromPayload,
  type DeliveryReceipt,
  type FieldErrorMap,
  type InquiryPayload,
} from '../shared/inquirySchema';
import type { DeliveryMode } from '../components/InquiryFeedback';
import {
  classifyInquiryHttpResponse,
  parseDeliveryMode,
  restoreAttemptId,
  restoreSavedReceipt,
} from './inquiryDeliveryState';

export type SubmitPhase =
  | 'idle'
  | 'sending'
  | 'accepted'
  | 'timeout'
  | 'rate_limited'
  | 'error'
  | 'conflict'
  | 'unavailable'
  | 'draft_reviewed';

export function useInquiryDelivery() {
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('checking');
  const [phase, setPhase] = useState<SubmitPhase>('idle');
  const [errors, setErrors] = useState<FieldErrorMap>({});
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [receipt, setReceipt] = useState<DeliveryReceipt | null>(null);
  const [draftSummary, setDraftSummary] = useState<Record<string, string | undefined> | null>(null);

  const summaryRef = useRef<HTMLDivElement>(null);
  const attemptIdRef = useRef<string>(buildClientRequestId());
  const inFlightRef = useRef(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    // A slow status endpoint must not leave the page in limbo.
    const timer = window.setTimeout(() => controller.abort(), 8000);
    fetch('/api/inquiries/status', { headers: { Accept: 'application/json' }, signal: controller.signal })
      .then((res) => (res.ok ? res.json() : { configured: false }))
      .then((data: unknown) => {
        if (!active) return;
        setDeliveryMode(parseDeliveryMode(data));
      })
      .catch(() => {
        if (!active) return;
        setDeliveryMode('unavailable');
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const focusErrorSummary = () => {
    requestAnimationFrame(() => {
      summaryRef.current?.focus();
    });
  };

  // Restore only approved opaque retry/receipt references scoped to this route.
  useEffect(() => {
    const savedAttempt = restoreAttemptId(history.state?.fyterAttempt, location.pathname);
    if (savedAttempt) {
      attemptIdRef.current = savedAttempt;
    }
    const savedReceipt = restoreSavedReceipt(
      history.state?.fyterReceipt,
      location.pathname + location.search,
    );
    if (savedReceipt) {
      setReceipt(savedReceipt);
      setPhase('accepted');
      setStatusMessage('Request received for processing.');
    }
  }, []);

  useEffect(() => {
    if (
      phase === 'accepted' ||
      phase === 'draft_reviewed' ||
      phase === 'timeout' ||
      phase === 'rate_limited' ||
      phase === 'conflict' ||
      phase === 'unavailable'
    ) {
      const el = document.querySelector<HTMLElement>('[data-inquiry-outcome]');
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: 'center' });
    }
  }, [phase, draftSummary]);

  const resetAttempt = () => {
    try {
      history.replaceState({ ...history.state, fyterAttempt: null, fyterReceipt: null }, '');
    } catch {
      /* private context */
    }
    attemptIdRef.current = buildClientRequestId();
    setPhase('idle');
    setErrors({});
    setStatusMessage('');
    setReceipt(null);
    setDraftSummary(null);
  };

  const submit = async (rawPayload: unknown, displaySummary?: Record<string, string | undefined>) => {
    if (inFlightRef.current) return;
    if (deliveryMode === 'checking') {
      setStatusMessage('Checking online delivery…');
      return;
    }
    setErrors({});
    setStatusMessage('Validating your request…');

    const parsed = inquiryPayloadSchema.safeParse(rawPayload);
    if (!parsed.success) {
      setStatusMessage('Please review the highlighted fields.');
      setErrors(extractFieldErrors(parsed.error));
      setPhase('error');
      focusErrorSummary();
      return;
    }

    // Preserve only an opaque retry key across reloads of the same history entry.
    if (deliveryMode === 'configured') {
      try {
        const previous = restoreAttemptId(history.state?.fyterAttempt, location.pathname);
        if (previous) {
          attemptIdRef.current = previous;
        }
        history.replaceState(
          { ...history.state, fyterAttempt: { path: location.pathname, id: attemptIdRef.current } },
          '',
        );
      } catch {
        /* Isolated browsers still have the in-memory attempt. */
      }
    }

    const payload: InquiryPayload = {
      ...parsed.data,
      idempotencyKey: attemptIdRef.current,
      campaignCode: campaignCode(),
    };

    // Unconfigured delivery mode: validate locally and render honest local draft review with zero POSTs.
    if (deliveryMode !== 'configured') {
      setDraftSummary(displaySummary ?? {});
      setPhase('draft_reviewed');
      setStatusMessage(
        'Local draft validated. Online delivery is unavailable in this environment, so nothing was sent.',
      );
      return;
    }

    const category = resolveDivisionFromPayload(payload) + '/' + resolveIntentFromPayload(payload);
    let accepted = false;
    inFlightRef.current = true;
    setPhase('sending');
    setStatusMessage('Sending your request…');

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 18000);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const body = await response.json().catch(() => null);
      const outcome = classifyInquiryHttpResponse(response.status, body);

      if (outcome.kind === 'accepted') {
        accepted = true;
        try {
          if (history.state?.fyterAttempt?.id === payload.idempotencyKey) {
            history.replaceState(
              {
                ...history.state,
                fyterAttempt: null,
                fyterReceipt: {
                  path: location.pathname + location.search,
                  id: outcome.receipt.requestId,
                  local: outcome.receipt.capture === 'first-party',
                },
              },
              '',
            );
          }
        } catch {
          /* Do not turn an accepted request into an error. */
        }
        measure('inquiry_accepted', category);
        if (outcome.receipt.crmSyncStatus === 'synced') measure('crm_synced', category);
        setReceipt(outcome.receipt);
        setPhase('accepted');
        setStatusMessage(outcome.message);
        attemptIdRef.current = buildClientRequestId();
        return;
      }

      if (outcome.kind === 'rate_limited') {
        setPhase('rate_limited');
        setStatusMessage(outcome.message);
        return;
      }

      if (outcome.kind === 'unavailable') {
        setDeliveryMode('unavailable');
        setPhase('unavailable');
        setStatusMessage(outcome.message);
        return;
      }

      if (outcome.kind === 'conflict') {
        setPhase('conflict');
        setStatusMessage(outcome.message);
        return;
      }

      if (outcome.kind === 'validation_error') {
        setErrors(outcome.fieldErrors);
        setStatusMessage(outcome.message);
        setPhase('error');
        focusErrorSummary();
        return;
      }

      // Ambiguous failure or pending reference: keep the same idempotencyKey for safe retry.
      setPhase('timeout');
      setStatusMessage(outcome.message);
    } catch {
      setPhase('timeout');
      setStatusMessage('We couldn’t confirm receipt. Check with us before submitting again.');
    } finally {
      window.clearTimeout(timer);
      if (!accepted) measure('inquiry_failed', category);
      inFlightRef.current = false;
    }
  };

  return {
    deliveryMode,
    phase,
    errors,
    statusMessage,
    receipt,
    draftSummary,
    summaryRef,
    submit,
    resetAttempt,
    invalidateDraft: () => {
      if (phase === 'draft_reviewed') {
        setDraftSummary(null);
        setPhase('idle');
        setStatusMessage('');
      }
    },
    clearErrors: () => setErrors({}),
  };
}
