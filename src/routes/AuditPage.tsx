import { DirectContact } from '../components/DirectContact';
import React, { useState } from 'react';
import { DarkPageHero, SectionRule } from '../components/EditorialPrimitives';
import { DraftDetails, ErrorSummaryBox, FieldError, DeliveryBanner } from '../components/InquiryFeedback';
import { InquiryStudioRail } from '../components/InquiryStudioRail';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { Link } from '../lib/router';
import { useInquiryDelivery } from '../lib/useInquiryDelivery';

export function AuditPage() {
  const meta = findRoute('/audit');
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
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Audit"
        label="Manual review request"
        title="Where do visitors get stuck?"
        description="Send a public website and one task you want people to complete. A person reviews the mobile experience, page speed, search basics, accessibility barriers and path to contact against your stated goal."
        media={SITE_MEDIA.p99DiscoveryNotebook}
        compact
        footnote={
          <p className="text-sm font-medium text-[#d8e6f8] border-t border-[var(--ink-border)] pt-3 max-w-2xl">
            This is a manual review request. We never fetch submitted URLs automatically, produce an instant score or certify accessibility.
          </p>
        }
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
              className="branded-panel p-6 md:p-8 space-y-5"
            >
              <p className="text-sm text-[var(--secondary)]">
                Required fields are marked <span className="font-semibold text-[var(--text)]">*</span>. We
                validate the website format locally without scanning or fetching the URL.
              </p>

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
                  htmlFor="field-publicUrl"
                  className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                >
                  Public website URL *
                </label>
                <input
                  id="field-publicUrl"
                  aria-invalid={Boolean(delivery.errors.publicUrl)}
                  aria-describedby={delivery.errors.publicUrl ? 'err-publicUrl' : undefined}
                  type="url"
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
                    Contact us at <DirectContact className="inline-link font-semibold" /> with your public URL
                    to request the manual review.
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
                      {delivery.phase === 'sending'
                        ? 'Sending your request…'
                        : 'Request a website review'}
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
                  Read our{' '}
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
              <InquiryStudioRail mode="audit" />
            </div>
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
