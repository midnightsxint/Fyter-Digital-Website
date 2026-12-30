import { DirectContact } from '../components/DirectContact';
import React from 'react';

export type DeliveryMode = 'checking' | 'configured' | 'unavailable' | 'direct';

export function DeliveryBanner({ mode }: { mode: DeliveryMode }) {
  const notices = {
    direct: 'Please call or email us to start. Online intake is closed. Leave sensitive details out of email.',
    checking: 'Checking online delivery…',
    configured: 'Online requests are available.',
    unavailable: 'Draft only. Use sample details. Nothing will be sent.',
  };
  return (
    <div className="mb-8 rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] px-5 py-4 flex flex-wrap items-center justify-between gap-3 shadow-[0_12px_28px_-20px_rgba(0,0,0,0.55)]">
      <p role="status" className="text-sm sm:text-base font-semibold text-[var(--text)]">
        {notices[mode]}
      </p>
      <DirectContact className="inline-link text-sm font-semibold" />
    </div>
  );
}

export function ErrorSummaryBox({
  errors,
  summaryRef,
}: {
  errors: Record<string, string>;
  summaryRef: React.RefObject<HTMLDivElement | null>;
}) {
  const entries = Object.entries(errors);
  if (entries.length === 0) return null;

  return (
    <div
      ref={summaryRef}
      tabIndex={-1}
      role="alert"
      aria-labelledby="error-summary-heading"
      className="mb-6 rounded-lg border-2 border-[var(--error-border)] bg-[var(--error-bg)] p-4 text-[var(--text)]"
    >
      <h2 id="error-summary-heading" className="text-base font-semibold text-[var(--error-heading)] mb-2">
        Please check {entries.length} {entries.length === 1 ? 'field' : 'fields'} before continuing.
      </h2>
      <ul className="list-disc pl-5 space-y-1 text-sm">
        {entries.map(([field, message]) => (
          <li key={field}>
            <a
              href={`#field-${field}`}
              className="inline-flex items-center min-h-[40px] text-[var(--error-text)] underline underline-offset-2"
            >
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DraftDetails({ fields }: { fields: Record<string, string | undefined> }) {
  return (
    <dl className="text-sm space-y-2">
      {Object.entries(fields).map(([label, value]) =>
        value ? (
          <div key={label} className="flex flex-wrap gap-x-3">
            <dt className="text-[var(--secondary)] font-medium">{label}</dt>
            <dd className="text-[var(--text)] [overflow-wrap:anywhere] whitespace-pre-wrap">{value}</dd>
          </div>
        ) : null,
      )}
    </dl>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-[var(--error-text)]">
      {message}
    </p>
  );
}
