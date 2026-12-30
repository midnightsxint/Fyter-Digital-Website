import { DirectContact } from '../components/DirectContact';
import React, { useEffect, useMemo, useState } from 'react';
import { DarkPageHero, SectionRule } from '../components/EditorialPrimitives';
import { DraftDetails, ErrorSummaryBox, FieldError, DeliveryBanner } from '../components/InquiryFeedback';
import { InquiryStudioRail } from '../components/InquiryStudioRail';
import { COMPANY } from '../config/company';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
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
  const meta = findRoute('/contact');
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
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Contact"
        label={COMPANY.locationFull}
        title="Talk through a project."
        description={
          <>
            Tell us where the current process gets difficult. You can also contact us at{' '}
            <DirectContact className="inline-link-dark font-semibold" />.
          </>
        }
        media={SITE_MEDIA.p24Consultation}
        compact
      />

      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <DeliveryBanner mode={delivery.deliveryMode} />

              {delivery.deliveryMode === 'direct' ? null : delivery.phase === 'accepted' ? (
                <div
                  tabIndex={-1}
                  data-inquiry-outcome
                  role="status"
                  className="branded-panel border-2 border-[var(--success-border)] p-6 md:p-8 space-y-4"
                >
              <h2 className="text-2xl font-bold text-[var(--text)]">
                {delivery.receipt?.capture === 'first-party'
                  ? 'Your request is saved.'
                  : 'Request received for processing.'}
              </h2>
              <p>
                {delivery.receipt?.capture === 'first-party'
                  ? 'FYTER stored your request for review. Staff notification and CRM delivery are unconfirmed. Keep your reference for follow-up.'
                  : delivery.receipt?.crmSyncStatus === 'synced'
                    ? 'Our intake relay reports that your request was recorded in the CRM.'
                    : 'Delivery to our team is not yet confirmed. Keep this reference for follow-up.'}
              </p>
              <p className="text-sm text-[var(--secondary)]">
                Reference{' '}
                <span className="font-mono break-all text-[var(--text)]">{delivery.receipt?.requestId}</span>
              </p>
              <button
                type="button"
                className="btn-primary mr-3"
                onClick={() => {
                  delivery.resetAttempt();
                  window.location.reload();
                }}
              >
                Start a new request
              </button>
              <Link to="/" className="btn-secondary">
                Return Home
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              onChange={delivery.invalidateDraft}
              noValidate
              className="branded-panel p-6 md:p-8 space-y-6"
            >
              <p className="text-sm text-[var(--secondary)]">
                Required fields are marked <span className="font-semibold text-[var(--text)]">*</span>. Leave
                out passwords, payment details and confidential records.
              </p>

              <fieldset>
                <legend className="text-sm font-semibold text-[var(--text)] mb-2">What would you like to discuss? *</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                        className={`flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                          active
                            ? 'border-2 border-[var(--theme-accent)] bg-[var(--primary-soft)] text-[var(--text)]'
                            : 'border-[var(--control-border)] bg-[var(--input-surface)] text-[var(--text)] hover:border-[var(--theme-accent)]/70 hover:bg-[var(--card-surface-alt)]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="intent"
                          value={opt.value}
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
                          className="h-4 w-4 accent-[var(--primary)]"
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
                  {intent === 'capability' ? 'Optional note' : 'Message *'}
                </label>
                <textarea
                  id="field-message"
                  aria-invalid={Boolean(delivery.errors.message)}
                  aria-describedby={delivery.errors.message ? 'err-message' : undefined}
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}

                  className="form-control"
                />
                <FieldError id="err-message" message={delivery.errors.message} />
              </div>

              {delivery.phase === 'draft_reviewed' && delivery.draftSummary && (
                <div
                  tabIndex={-1}
                  data-inquiry-outcome
                  role="status"
                  className="rounded-md border border-[var(--control-border)] bg-[var(--wash)] p-4 text-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-[var(--text)]">Local draft summary (nothing was sent)</p>
                    <button
                      type="button"
                      onClick={() => {
                        delivery.invalidateDraft();
                        document.getElementById('field-name')?.focus();
                      }}
                      className="min-h-[36px] text-sm font-semibold text-[var(--primary-text)] underline underline-offset-2 cursor-pointer"
                    >
                      Edit draft
                    </button>
                  </div>
                  <DraftDetails fields={delivery.draftSummary} />
                  <p className="text-[var(--secondary)]">
                    To reach us directly, contact us at{' '}
                    <DirectContact className="inline-link font-semibold" />.
                  </p>
                </div>
              )}

              {delivery.statusMessage && delivery.phase !== 'draft_reviewed' && (
                <div
                  tabIndex={-1}
                  data-inquiry-outcome
                  role="status"
                  aria-live="polite"
                  className="text-sm font-semibold text-[var(--text)] space-y-2"
                >
                  <p>{delivery.statusMessage}</p>
                  {delivery.phase === 'conflict' && (
                    <button
                      type="button"
                      onClick={delivery.resetAttempt}
                      className="btn-secondary text-sm"
                    >
                      Start a new request
                    </button>
                  )}
                  {delivery.phase !== 'sending' && (
                    <span className="block">
                      <DirectContact />
                    </span>
                  )}
                </div>
              )}

              <div className="pt-5 border-t border-[var(--hairline)] space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  {delivery.deliveryMode === 'configured' ? (
                    <button type="submit" disabled={delivery.phase === 'sending'} className="btn-primary whitespace-nowrap">
                      {delivery.phase === 'sending' ? 'Sending your request…' : 'Send inquiry'}
                    </button>
                  ) : (
                    <>
                      <button
                        type="submit"
                        className="btn-secondary whitespace-nowrap"
                        disabled={delivery.deliveryMode === 'checking'}
                      >
                        Review draft locally
                      </button>
                      <DirectContact className="btn-primary whitespace-nowrap" />
                    </>
                  )}
                </div>
                <p className="text-xs text-[var(--secondary)]">
                  See how we handle inquiries in our{' '}
                  <Link to="/privacy" className="inline-link">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </form>
          )}
            </div>
            <div className="lg:col-span-4">
              <InquiryStudioRail mode="contact" />
            </div>
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
