import { useEffect, useRef, useState } from 'react';
import {
  buildClientRequestId,
  extractFieldErrors,
  inquiryPayloadSchema,
  type DeliveryReceipt,
  type FieldErrorMap,
  type InquiryPayload,
} from '../shared/inquirySchema';
import type { DeliveryMode } from '../components/InquiryFeedback';

export type SubmitPhase = 'idle' | 'sending' | 'confirmed' | 'timeout' | 'rate_limited' | 'error' | 'unavailable' | 'draft_reviewed';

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
      .then((data: { configured?: boolean }) => {
        if (!active) return;
        setDeliveryMode(data.configured === true ? 'configured' : 'unavailable');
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

  const resetAttempt = () => {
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
    setStatusMessage('');

    const parsed = inquiryPayloadSchema.safeParse(rawPayload);
    if (!parsed.success) {
      setErrors(extractFieldErrors(parsed.error));
      setPhase('error');
      focusErrorSummary();
      return;
    }

    const payload: InquiryPayload = {
      ...parsed.data,
      idempotencyKey: attemptIdRef.current,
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

    inFlightRef.current = true;
    setPhase('sending');
    setStatusMessage('Sending your request…');

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 10000);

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

      window.clearTimeout(timer);

      if (response.status === 200 || response.status === 201) {
        const data = (await response.json()) as DeliveryReceipt;
        if (data && data.status === 'accepted' && data.requestId) {
          setReceipt(data);
          setPhase('confirmed');
          setStatusMessage('We received your request.');
          attemptIdRef.current = buildClientRequestId();
          return;
        }
        setPhase('timeout');
        setStatusMessage('We couldn’t confirm receipt. Please retry or email us.');
        return;
      }

      if (response.status === 429) {
        setPhase('rate_limited');
        setStatusMessage('Please wait before trying again, or contact us by email.');
        return;
      }

      if (response.status === 503) {
        setDeliveryMode('unavailable');
        setPhase('unavailable');
        setStatusMessage('Online delivery is unavailable. Email fyterdigital@gmail.com to start your request.');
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
      setStatusMessage('We couldn’t confirm receipt. Please retry or email us.');
    } catch {
      window.clearTimeout(timer);
      setPhase('timeout');
      setStatusMessage('We couldn’t confirm receipt. Please retry or email us.');
    } finally {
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
    clearErrors: () => setErrors({}),
  };
}
