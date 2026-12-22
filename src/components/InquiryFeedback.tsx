import React from 'react';
import { COMPANY } from '../config/company';

export type DeliveryMode = 'checking' | 'configured' | 'unavailable';

export function UnconfiguredDeliveryBanner() {
  return (
    <div
      role="status"
      className="mb-8 rounded-lg border border-[#B54708] bg-[#FFF8EB] p-4 sm:p-5 text-[var(--text)]"
    >
      <p className="text-base font-semibold text-[#7A2E0E] mb-1">
        Online delivery is unavailable. Email{' '}
        <a href={`mailto:${COMPANY.email}`} className="underline underline-offset-2 text-[#7A2E0E]">
          {COMPANY.email}
        </a>{' '}
        to start your request.
      </p>
      <p className="text-sm text-[#63290E]">
        No server intake endpoint is connected in this preview environment. You can validate your entries and review a
        local summary below, but nothing is sent or saved online.
      </p>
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
      className="mb-6 rounded-lg border-2 border-[#B42318] bg-[#FEF3F2] p-4 text-[var(--text)]"
    >
      <h2 id="error-summary-heading" className="text-base font-semibold text-[#7A271A] mb-2">
        Please check {entries.length} {entries.length === 1 ? 'field' : 'fields'} before continuing.
      </h2>
      <ul className="list-disc pl-5 space-y-1 text-sm">
        {entries.map(([field, message]) => (
          <li key={field}>
            <a href={`#field-${field}`} className="text-[#912018] underline underline-offset-2">
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-[#B42318]">
      {message}
    </p>
  );
}
