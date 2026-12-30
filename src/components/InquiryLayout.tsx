import type React from 'react';
import type { useInquiryDelivery } from '../lib/useInquiryDelivery';
import { findRoute } from '../config/routes';
import { Link } from '../lib/router';
import { Breadcrumbs } from './EditorialPrimitives';
import { DeliveryBanner, DraftDetails } from './InquiryFeedback';
import { InquiryStudioRail } from './InquiryStudioRail';
import { DirectContact } from './DirectContact';

const pages = {
  contact: {
    title: 'Talk through a project.',
    description: 'Ask a question, arrange a conversation or request a capability statement.',
    action: 'Send inquiry',
  },
  audit: {
    title: 'Request a website review.',
    description: 'Share a public URL. Tell us where customers or residents get stuck so we can check that task by hand.',
    action: 'Request a website review',
  },
  proposal: {
    title: 'Request a proposal.',
    description: 'Choose your organization type and tell us what your website needs to do.',
    action: 'Request a proposal',
  },
};

type Delivery = ReturnType<typeof useInquiryDelivery>;

function Receipt({ delivery }: { delivery: Delivery }) {
  const { receipt } = delivery;
  const saved = receipt?.capture === 'first-party';
  return (
    <div
      tabIndex={-1}
      data-inquiry-outcome
      role="status"
      className="branded-panel border-2 border-[var(--success-border)] p-5 sm:p-8 space-y-4"
    >
      <h2 className="text-2xl font-bold">
        {saved ? 'Your request is saved.' : 'Request received for processing.'}
      </h2>
      <p>
        {saved
          ? 'FYTER stored your request for review. Staff notification and CRM delivery are unconfirmed. Keep your reference for follow-up.'
          : receipt?.crmSyncStatus === 'synced'
            ? 'Our intake relay reports that your request was recorded in the CRM.'
            : 'Delivery to our team is not yet confirmed. Keep this reference for follow-up.'}
      </p>
      <p className="text-sm text-[var(--secondary)]">
        Reference{' '}
        <span className="font-mono break-all text-[var(--text)]">{receipt?.requestId}</span>
      </p>
      <DirectContact />
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-primary" onClick={() => { delivery.resetAttempt(); window.location.reload(); }}>
          Start a new request
        </button>
        <Link to="/" className="btn-secondary">Return home</Link>
      </div>
    </div>
  );
}

function InquiryActions({ delivery, action }: { delivery: Delivery; action: string }) {
  const { deliveryMode, phase, draftSummary, statusMessage } = delivery;
  const canSend = deliveryMode === 'configured';
  const sending = phase === 'sending';
  return (
    <>
      {phase === 'draft_reviewed' && draftSummary ? (
        <div
          tabIndex={-1}
          data-inquiry-outcome
          role="status"
          className="rounded-lg border border-[var(--control-border)] bg-[var(--wash)] p-4 text-sm space-y-3"
        >
          <h2 className="font-bold">Local draft summary (nothing was sent)</h2>
          <DraftDetails fields={draftSummary} />
          <button
            type="button"
            onClick={() => {
              delivery.invalidateDraft();
              document.querySelector<HTMLElement>('form[data-inquiry] .form-control')?.focus();
            }}
            className="inline-link min-h-11 cursor-pointer font-semibold"
          >
            Edit draft
          </button>
        </div>
      ) : statusMessage && (
        <div
          tabIndex={-1}
          data-inquiry-outcome
          role="status"
          className="text-sm font-semibold space-y-2 [overflow-wrap:anywhere]"
        >
          <p>{statusMessage}</p>
          {phase === 'conflict' && (
            <button type="button" onClick={delivery.resetAttempt} className="btn-secondary">
              Start a new request
            </button>
          )}
          {canSend && !sending && <DirectContact />}
        </div>
      )}
      <div className="pt-5 border-t border-[var(--hairline)] space-y-4">
        <div className="flex flex-wrap gap-3 items-center">
          <button
            type="submit"
            disabled={sending || deliveryMode === 'checking'}
            className={canSend ? 'btn-primary' : 'btn-secondary'}
          >
            {sending ? 'Sending your request…' : canSend ? action : 'Review draft locally'}
          </button>
          {!canSend && <DirectContact className="inline-link inline-flex min-h-11 items-center font-semibold" />}
        </div>
        <p className="text-sm text-[var(--secondary)]">
          See how we handle inquiries in our{' '}
          <Link to="/privacy" className="inline-link">Privacy Policy</Link>.
        </p>
      </div>
    </>
  );
}

export function InquiryLayout({
  page, delivery, onSubmit, children,
}: {
  page: keyof typeof pages;
  delivery: Delivery;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
  children: React.ReactNode;
}) {
  const { title, description, action } = pages[page];
  return (
    <div className="bg-[var(--wash)] text-[var(--text)]">
      <div className="container-fyter pt-4 pb-12 sm:pt-8 sm:pb-20">
        <Breadcrumbs items={findRoute('/' + page)?.breadcrumb ?? []} />
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-balance">{title}</h1>
        <p className="mt-3 max-w-2xl text-[var(--secondary)] sm:text-lg">{description}</p>
        <div className="mt-5 sm:mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 lg:col-span-8">
            {delivery.phase === 'accepted' ? <Receipt delivery={delivery} /> : (
              <div className="branded-panel">
                <DeliveryBanner mode={delivery.deliveryMode} />
                {delivery.deliveryMode !== 'direct' && (
                  <form
                    data-inquiry
                    aria-label={title}
                    onSubmit={onSubmit}
                    onChange={delivery.invalidateDraft}
                    noValidate
                    className="p-4 sm:p-7 space-y-5 [&_.form-control]:scroll-mt-32"
                  >
                    <p className="text-sm text-[var(--secondary)]">
                      * Required. Leave out passwords, payment details and confidential records.
                    </p>
                    {children}
                    <InquiryActions delivery={delivery} action={action} />
                  </form>
                )}
              </div>
            )}
          </div>
          <InquiryStudioRail mode={page} />
        </div>
      </div>
    </div>
  );
}
