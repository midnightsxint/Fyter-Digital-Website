import { InquiryLayout } from '../components/InquiryLayout';
import React, { useState } from 'react';
import { ErrorSummaryBox, FieldError } from '../components/InquiryFeedback';
import { useInquiryDelivery } from '../lib/useInquiryDelivery';

export function AuditPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    publicUrl: '',
    organization: '',
    goal: '',
    websiteTrap: '',
  });

  const delivery = useInquiryDelivery();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void delivery.submit(
      {
        kind: 'audit',
        name: form.name,
        email: form.email,
        publicUrl: form.publicUrl,
        organization: form.organization,
        goal: form.goal,
        sourceRoute: '/audit',
        websiteTrap: form.websiteTrap,
      },
      {
        Name: form.name,
        Email: form.email,
        'Public URL': form.publicUrl,
        Goal: form.goal,
        Organization: form.organization || undefined,
      },
    );
  };

  return (
    <InquiryLayout page="audit" delivery={delivery} onSubmit={handleSubmit}>
      <ErrorSummaryBox errors={delivery.errors} summaryRef={delivery.summaryRef} />

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="field-websiteTrap">Leave this field empty</label>
        <input
          id="field-websiteTrap"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.websiteTrap}
          onChange={(e) => setForm((p) => ({ ...p, websiteTrap: e.target.value }))}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="field-name"
            className="block text-sm font-semibold text-[var(--text)] mb-1.5"
          >
            Full name *
          </label>
          <input
            id="field-name"
            required
            aria-invalid={Boolean(delivery.errors.name)}
            aria-describedby={delivery.errors.name ? 'err-name' : undefined}
            type="text"
            autoComplete="name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="form-control"
          />
          <FieldError id="err-name" message={delivery.errors.name} />
        </div>
        <div>
          <label
            htmlFor="field-email"
            className="block text-sm font-semibold text-[var(--text)] mb-1.5"
          >
            Email address *
          </label>
          <input
            id="field-email"
            required
            aria-invalid={Boolean(delivery.errors.email)}
            aria-describedby={delivery.errors.email ? 'err-email' : undefined}
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            className="form-control"
          />
          <FieldError id="err-email" message={delivery.errors.email} />
        </div>
      </div>

      <div>
        <label
          htmlFor="field-publicUrl"
          className="block text-sm font-semibold text-[var(--text)] mb-1.5"
        >
          Public website URL *
        </label>
        <input
          id="field-publicUrl"
          required
          aria-invalid={Boolean(delivery.errors.publicUrl)}
          aria-describedby={delivery.errors.publicUrl ? 'err-publicUrl' : undefined}
          type="url" autoCapitalize="none" spellCheck={false}
          placeholder="https://example.com"
          value={form.publicUrl}
          onChange={(e) => setForm((p) => ({ ...p, publicUrl: e.target.value }))}
          className="form-control"
        />
        <FieldError id="err-publicUrl" message={delivery.errors.publicUrl} />
      </div>

      <div>
        <label
          htmlFor="field-organization"
          className="block text-sm font-semibold text-[var(--text)] mb-1.5"
        >
          Business or organization (optional)
        </label>
        <input
          id="field-organization"
          aria-invalid={Boolean(delivery.errors.organization)}
          aria-describedby={delivery.errors.organization ? 'err-organization' : undefined}
          type="text"
          autoComplete="organization"
          value={form.organization}
          onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
          className="form-control"
        />
        <FieldError id="err-organization" message={delivery.errors.organization} />
      </div>

      <div>
        <label htmlFor="field-goal" className="block text-sm font-semibold text-[var(--text)] mb-1.5">
          One customer or resident task to review (optional)
        </label>
        <textarea
          id="field-goal"
          aria-invalid={Boolean(delivery.errors.goal)}
          aria-describedby={delivery.errors.goal ? 'err-goal' : undefined}
          rows={3}
          placeholder="e.g., Requesting an HVAC quote on a phone, or finding council minutes."
          value={form.goal}
          onChange={(e) => setForm((p) => ({ ...p, goal: e.target.value }))}
          className="form-control"
        />
        <FieldError id="err-goal" message={delivery.errors.goal} />
      </div>
    </InquiryLayout>
  );
}
