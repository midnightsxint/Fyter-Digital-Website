import { DirectContact } from './DirectContact';
import React from 'react';

export type DeliveryMode = 'checking' | 'configured' | 'unavailable' | 'direct';

export function DeliveryBanner({ mode }: { mode: DeliveryMode }) {
  const notices = {
    direct: 'Call or email us to get started. Online requests are closed. Keep sensitive details out of email.',
    checking: 'Checking online delivery…',
    configured: 'Online requests are available.',
    unavailable: 'Please call or email us. Use sample details for this draft. Nothing will be sent.',
  };
  return (
    <div className="bg-[var(--primary-soft)] px-4 py-3 sm:px-7 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <p role="status" className="text-sm font-medium text-[var(--text)]">
        {notices[mode]}
      </p>
      <DirectContact className="inline-link min-h-11 inline-flex items-center text-sm font-semibold [overflow-wrap:anywhere]" />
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
      className="scroll-mt-32 mb-6 rounded-lg border-2 border-[var(--error-border)] bg-[var(--error-bg)] p-4 text-[var(--text)]"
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
    <p id={id} className="mt-1.5 text-sm font-medium text-[var(--error-text)]">
      {message}
    </p>
  );
}
