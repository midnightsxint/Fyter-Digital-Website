import { InquiryLayout } from '../components/InquiryLayout';
import React, { useEffect, useMemo, useState } from 'react';
import { ErrorSummaryBox, FieldError } from '../components/InquiryFeedback';
import { COMPANY } from '../config/company';
import { buildProposalHref } from '../lib/proposalPreset';
import { Link, useRouter } from '../lib/router';
import { useInquiryDelivery } from '../lib/useInquiryDelivery';
import { ALLOWED_CONTACT_INTENTS, type ContactIntent, type Division } from '../shared/inquirySchema';

function parseIntent(val: string | null): ContactIntent {
  if (val && (ALLOWED_CONTACT_INTENTS as readonly string[]).includes(val)) {
    return val as ContactIntent;
  }
  return 'inquiry';
}

export function ContactPage() {
  const { location } = useRouter();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);

  const [intent, setIntent] = useState<ContactIntent>(() => parseIntent(params.get('intent')));
  const [division, setDivision] = useState<Division | undefined>(() => {
    const d = params.get('division');
    return d === 'government' || d === 'commercial' || d === 'enterprise' ? d : undefined;
  });

  useEffect(() => {
    setIntent(parseIntent(params.get('intent')));
    const d = params.get('division');
    setDivision(d === 'government' || d === 'commercial' || d === 'enterprise' ? d : undefined);
  }, [params]);

  const [form, setForm] = useState({
    name: '',
    email: '',
    organization: '',
    message: '',
    preferredTimes: '',
    timezone: '',
    websiteTrap: '',
  });

  const delivery = useInquiryDelivery();
  const isPublicInquiry = intent === 'procurement' || intent === 'capability' || division === 'government';

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload = {
      kind: 'contact' as const,
      intent,
      division: isPublicInquiry ? ('government' as const) : division,
      name: form.name,
      email: form.email,
      organization: form.organization,
      message: form.message,
      preferredTimes: form.preferredTimes,
      timezone: form.timezone,
      sourceRoute: '/contact' as const,
      websiteTrap: form.websiteTrap,
    };

    void delivery.submit(payload, {
      Intent: intent,
      Division: isPublicInquiry ? 'Government' : division || undefined,
      Message: payload.message || (intent === 'capability' ? '(No optional note)' : undefined),
      Availability: [form.preferredTimes, form.timezone].filter(Boolean).join(' ') || undefined,
      Name: form.name,
      Email: form.email,
      Organization: form.organization || undefined,
    });
  };

  return (
    <InquiryLayout page="contact" delivery={delivery} onSubmit={handleSubmit}>
      <fieldset>
        <legend className="text-sm font-semibold text-[var(--text)] mb-2">What would you like to discuss? *</legend>
        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
          {(
            [
              { value: 'inquiry', label: 'General inquiry' },
              { value: 'consultation', label: 'Consultation' },
              { value: 'procurement', label: 'Procurement' },
              { value: 'capability', label: 'Capability statement' },
            ] as const
          ).map((opt) => {
            const active = intent === opt.value;
            return (
              <label
                key={opt.value}
                className={`flex min-h-[48px] cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'border-2 border-[var(--theme-accent)] bg-[var(--primary-soft)] text-[var(--text)]'
                    : 'border-[var(--control-border)] bg-[var(--input-surface)] text-[var(--text)] hover:border-[var(--theme-accent)]/70 hover:bg-[var(--card-surface-alt)]'
                }`}
              >
                <input
                  type="radio"
                  name="intent"
                  value={opt.value}
                  required
                  checked={active}
                  onChange={() => {
                    const prevWasPublic = intent === 'procurement' || intent === 'capability';
                    setIntent(opt.value);
                    if (opt.value === 'procurement' || opt.value === 'capability') {
                      setDivision('government');
                    } else if (prevWasPublic && params.get('division') !== 'government') {
                      setDivision(undefined);
                    }
                    delivery.clearErrors();
                    delivery.invalidateDraft();
                  }}
                  className="h-4 w-4 shrink-0 accent-[var(--primary)]"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {intent === 'procurement' && (
        <p className="text-sm text-[var(--text)]">
          Have a solicitation number or a deadline?{' '}
          <Link className="inline-link font-semibold" to={buildProposalHref({ division: 'government', service: 'municipal-websites' })}>
            Include RFP details in a proposal request
          </Link>
          .
        </p>
      )}
      {intent === 'consultation' && (
        <p className="text-sm text-[var(--text)] rounded-md border border-[var(--hairline)] bg-[var(--wash)] px-4 py-3">
          Share a few preferred times and your time zone. Preferences do not confirm a booking — we’ll follow up to schedule.
        </p>
      )}

      {intent === 'capability' && (
        <div className="text-sm text-[var(--text)] rounded-md border border-[var(--hairline)] bg-[var(--wash)] px-4 py-3 space-y-2">
          <p>
            Submitting this request asks for the FYTER Digital LLC capability statement. You may add an optional note below.
          </p>
          {COMPANY.capabilityPdfUrl && (
            <p>
              <a
                href={COMPANY.capabilityPdfUrl}
                className="inline-link font-semibold"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open the published capability statement (PDF) directly without submitting this form
              </a>
              .
            </p>
          )}
        </div>
      )}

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
          htmlFor="field-organization"
          className="block text-sm font-semibold text-[var(--text)] mb-1.5"
        >
          {isPublicInquiry ? 'Municipality or organization *' : 'Organization (optional)'}
        </label>
        <input
          id="field-organization"
          required={isPublicInquiry}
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

      {intent === 'consultation' && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="field-preferredTimes"
              className="block text-sm font-semibold text-[var(--text)] mb-1.5"
            >
              Suggested times (optional)
            </label>
            <input
              id="field-preferredTimes"
              aria-invalid={Boolean(delivery.errors.preferredTimes)}
              aria-describedby={delivery.errors.preferredTimes ? 'err-preferredTimes' : undefined}
              type="text"
              placeholder="e.g., Tue 10–12 or Thu after 2"
              value={form.preferredTimes}
              onChange={(e) => setForm((p) => ({ ...p, preferredTimes: e.target.value }))}
              className="form-control"
            />
            <FieldError id="err-preferredTimes" message={delivery.errors.preferredTimes} />
          </div>
          <div>
            <label
              htmlFor="field-timezone"
              className="block text-sm font-semibold text-[var(--text)] mb-1.5"
            >
              Time zone (optional)
            </label>
            <input
              id="field-timezone"
              aria-invalid={Boolean(delivery.errors.timezone)}
              aria-describedby={delivery.errors.timezone ? 'err-timezone' : undefined}
              type="text"
              placeholder="e.g., Eastern Time (ET)"
              value={form.timezone}
              onChange={(e) => setForm((p) => ({ ...p, timezone: e.target.value }))}
              className="form-control"
            />
            <FieldError id="err-timezone" message={delivery.errors.timezone} />
          </div>
        </div>
      )}

      <div>
        <label
          htmlFor="field-message"
          className="block text-sm font-semibold text-[var(--text)] mb-1.5"
        >
          {intent === 'capability' ? 'Optional note' : 'Message * (at least 5 characters)'}
        </label>
        <textarea
          id="field-message"
          required={intent !== 'capability'}
          aria-invalid={Boolean(delivery.errors.message)}
          aria-describedby={delivery.errors.message ? 'err-message' : undefined}
          rows={4}
          value={form.message}
          onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
          className="form-control"
        />
        <FieldError id="err-message" message={delivery.errors.message} />
      </div>
    </InquiryLayout>
  );
}
