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

export type SubmitPhase =
  'idle' | 'sending' | 'accepted' | 'timeout' | 'rate_limited' | 'error' | 'unavailable' | 'draft_reviewed';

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
    fetch('/api/inquiries/status', { headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : { configured: false }))
      .then((data: { configured?: boolean; ready?: boolean; directOnly?: boolean }) => {
        if (!active) return;
        setDeliveryMode(data.directOnly===true?'direct':data.configured === true && data.ready === true ? 'configured' : 'unavailable');
      })
      .catch(() => {
        if (!active) return;
        setDeliveryMode('unavailable');
      });
    return () => {
      active = false;
    };
  }, []);

  const focusErrorSummary = () => {
    requestAnimationFrame(() => {
      summaryRef.current?.focus();
    });
  };

  // Keep only a server-issued opaque reference on this history entry.
  useEffect(() => {
    const saved = history.state?.fyterReceipt;
    if (saved?.path === location.pathname + location.search && /^fyter_[a-f0-9-]{36}$/.test(saved.id)) {
      setReceipt({
        status: 'accepted',
        requestId: saved.id,
        crmSyncStatus: 'unconfirmed',
        ...(saved.local === true ? { capture: 'first-party' as const } : {}),
      });
      setPhase('accepted');
    }
  }, []);
  useEffect(() => {
    if (
      phase === 'accepted' ||
      phase === 'draft_reviewed' ||
      phase === 'timeout' ||
      phase === 'rate_limited' ||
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
        const previous = history.state?.fyterAttempt;
        if (
          previous?.path === location.pathname &&
          typeof previous.id === 'string' &&
          /^req_[a-zA-Z0-9_-]{10,80}$/.test(previous.id)
        )
          attemptIdRef.current = previous.id;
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

    // Unconfigured delivery mode: validate locally and render honest local draft review with zero fake send.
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

      if (response.status === 200 || response.status === 201) {
        const data = (await response.json()) as DeliveryReceipt;
        if (data && data.status === 'accepted' && data.requestId) {
          accepted = true;
          try {
            if (history.state?.fyterAttempt?.id === payload.idempotencyKey)
              history.replaceState(
                {
                  ...history.state,
                  fyterAttempt: null,
                  fyterReceipt: {
                    path: location.pathname + location.search,
                    id: data.requestId,
                    local: data.capture === 'first-party',
                  },
                },
                '',
              );
          } catch {
            /* Do not turn an accepted request into an error. */
          }
          measure('inquiry_accepted', category);
          if (data.crmSyncStatus === 'synced') measure('crm_synced', category);
          setReceipt(data);
          setPhase('accepted');
          setStatusMessage('Request accepted for processing.');
          attemptIdRef.current = buildClientRequestId();
          return;
        }
        setPhase('timeout');
        setStatusMessage('We couldn’t confirm receipt. Check with us before submitting again.');
        return;
      }

      if (response.status === 429) {
        setPhase('rate_limited');
        setStatusMessage('Please wait before trying again.');
        return;
      }

      if ([409, 502, 503].includes(response.status)) {
        const data = await response.json().catch(() => ({}));
        if (data.requestId) {
          setPhase('timeout');
          setStatusMessage(
            `Delivery is unconfirmed. Please call with reference ${data.requestId} before resubmitting.`,
          );
          return;
        }
        if (response.status === 409) {
          setPhase('error');
          setStatusMessage('This attempt has already been used. Contact us before changing your request.');
          return;
        }

        setDeliveryMode('unavailable');
        setPhase('unavailable');
        setStatusMessage('Online delivery is unavailable. Please contact us directly.');
        return;
      }

      if (response.status === 400 || response.status === 422) {
        const body = (await response.json().catch(() => ({}))) as { fieldErrors?: FieldErrorMap };
        if (body.fieldErrors && Object.keys(body.fieldErrors).length > 0) {
          setErrors(body.fieldErrors);
          setPhase('error');
          focusErrorSummary();
          return;
        }
      }

      // Ambiguous failure: preserve same idempotencyKey for safe retry.
      setPhase('timeout');
      setStatusMessage('We couldn’t confirm receipt. Check with us before submitting again.');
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
