import React, { useState } from 'react';
import { DarkPageHero, SectionRule } from '../components/EditorialPrimitives';
import { ErrorSummaryBox, FieldError, UnconfiguredDeliveryBanner } from '../components/InquiryFeedback';
import { COMPANY } from '../config/company';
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
        description="Send a public website and one task you want people to complete. Request a free review of the mobile experience, page speed, search basics, accessibility barriers and the path to contact."
        media={SITE_MEDIA.processBlueprint}
        compact
        footnote={
          <p className="text-sm font-medium text-[#d8e6f8] border-t border-[var(--ink-border)] pt-3 max-w-2xl">
            This is a manual review request. It does not produce an instant score or certify accessibility.
          </p>
        }
      />

      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter max-w-4xl">
          {delivery.deliveryMode === 'unavailable' && <UnconfiguredDeliveryBanner />}

          {delivery.phase === 'accepted' ? (
            <div role="status" className="rounded-lg border-2 border-[var(--municipal-accent)] bg-[var(--paper)] p-6 md:p-8 space-y-4">
              <h2 className="text-2xl font-bold text-[var(--text)]">Request accepted for processing.</h2>
              <p>{delivery.receipt?.crmSyncStatus === 'synced' ? 'Our intake relay reports that your request was recorded in the CRM.' : 'Delivery to our team is not yet confirmed. Keep this reference for follow-up.'}</p>
              <p className="text-sm text-[var(--secondary)]">
                Reference ID: <span className="font-mono break-all text-[var(--text)]">{delivery.receipt?.requestId}</span>
              </p>
              <Link to="/" className="btn-secondary">
                Return Home
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="rounded-lg border border-[var(--hairline)] bg-[var(--paper)] p-6 md:p-8 space-y-5">
              <p className="text-sm text-[var(--secondary)]">
                Required fields are marked <span className="font-semibold text-[var(--text)]">*</span>. We validate the
                website format locally without scanning or fetching the URL.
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
                  <label htmlFor="field-name" className="block text-sm font-semibold text-[var(--text)] mb-1.5">
                    Full name *
                  </label>
                  <input
                    id="field-name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    aria-invalid={Boolean(delivery.errors.name)}
                    className="form-control"
                  />
                  <FieldError id="err-name" message={delivery.errors.name} />
                </div>
                <div>
                  <label htmlFor="field-email" className="block text-sm font-semibold text-[var(--text)] mb-1.5">
                    Email address *
                  </label>
                  <input
                    id="field-email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    aria-invalid={Boolean(delivery.errors.email)}
                    className="form-control"
                  />
                  <FieldError id="err-email" message={delivery.errors.email} />
                </div>
              </div>

              <div>
                <label htmlFor="field-publicUrl" className="block text-sm font-semibold text-[var(--text)] mb-1.5">
                  Public website URL *
                </label>
                <input
                  id="field-publicUrl"
                  type="url"
                  placeholder="https://example.com"
                  value={form.publicUrl}
                  onChange={(e) => setForm((p) => ({ ...p, publicUrl: e.target.value }))}
                  aria-invalid={Boolean(delivery.errors.publicUrl)}
                  className="form-control"
                />
                <FieldError id="err-publicUrl" message={delivery.errors.publicUrl} />
              </div>

              <div>
                <label htmlFor="field-organization" className="block text-sm font-semibold text-[var(--text)] mb-1.5">
                  Business or organization (optional)
                </label>
                <input
                  id="field-organization"
                  type="text"
                  autoComplete="organization"
                  value={form.organization}
                  onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
                  className="form-control"
                />
              </div>

              <div>
                <label htmlFor="field-goal" className="block text-sm font-semibold text-[var(--text)] mb-1.5">
                  One customer or resident task to review (optional)
                </label>
                <textarea
                  id="field-goal"
                  rows={3}
                  placeholder="e.g., Requesting an HVAC quote on a phone, or finding council minutes."
                  value={form.goal}
                  onChange={(e) => setForm((p) => ({ ...p, goal: e.target.value }))}
                  className="form-control"
                />
              </div>

              {delivery.phase === 'draft_reviewed' && delivery.draftSummary && (
                <div role="status" className="rounded-md border border-[var(--control-border)] bg-[var(--wash)] p-4 text-sm space-y-2">
                  <p className="font-bold text-[var(--text)]">Local draft summary (nothing was sent)</p>
                  <p className="text-[var(--secondary)]">
                    Email{' '}
                    <a href={`mailto:${COMPANY.email}`} className="inline-link font-semibold">
                      {COMPANY.email}
                    </a>{' '}
                    with your public URL to request the manual review.
                  </p>
                </div>
              )}

              {delivery.statusMessage && delivery.phase !== 'draft_reviewed' && (
                <p role="status" aria-live="polite" className="text-sm font-semibold text-[var(--text)]">
                  {delivery.statusMessage}
                </p>
              )}

              <div className="pt-4 border-t border-[var(--hairline)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[var(--secondary)]">
                  Read our{' '}
                  <Link to="/privacy" className="inline-link">
                    Privacy Policy
                  </Link>
                  .
                </p>
                <div className="flex flex-wrap gap-3">
                  {delivery.deliveryMode === 'configured' ? (
                    <button type="submit" disabled={delivery.phase === 'sending'} className="btn-primary">
                      {delivery.phase === 'sending' ? 'Sending your request…' : 'Request a free website audit'}
                    </button>
                  ) : (
                    <>
                      <button type="submit" className="btn-secondary">
                        Review draft locally
                      </button>
                      <a href={`mailto:${COMPANY.email}`} className="btn-primary">
                        Email {COMPANY.email}
                      </a>
                    </>
                  )}
                </div>
              </div>
            </form>
          )}
        </div>
      </SectionRule>
    </div>
  );
}
