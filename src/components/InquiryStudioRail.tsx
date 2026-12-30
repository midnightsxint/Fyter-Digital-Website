import React from 'react';
import { FileText, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { COMPANY } from '../config/company';
import { SITE_MEDIA } from '../config/media';
import { triggerCapabilityStatement } from './BuyerDialogs';
import { Link } from '../lib/router';

export function InquiryStudioRail({
  mode = 'contact',
}: {
  mode?: 'contact' | 'proposal' | 'audit';
}) {
  const headline =
    mode === 'proposal'
      ? 'Written scope desk'
      : mode === 'audit'
        ? 'Manual review desk'
        : 'Direct co-founder desk';

  const steps =
    mode === 'proposal'
      ? [
          'Share your public site, goals, and any solicitation deadline.',
          'We verify requirements, ownership, and third-party needs.',
          'Receive a plain-English written scope with clear phases.',
        ]
      : mode === 'audit'
        ? [
            'Send one public URL and one real customer or resident task.',
            'We manually test mobile layout, speed, links, and accessibility barriers.',
            'Get practical, prioritized notes with zero sales pressure.',
          ]
        : [
            'Describe where your current site or workflow slows people down.',
            'Speak directly with the co-founders who scope and build the work.',
            'Decide on a practical next step—audit, demo, or written proposal.',
          ];

  return (
    <aside className="space-y-4 lg:sticky lg:top-24" aria-label="FYTER Digital direct desk">
      <div className="branded-panel p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-md bg-[#04152e] px-2.5 py-1.5">
            <img
              src={COMPANY.logo.src}
              alt={COMPANY.logo.alt}
              width={114}
              height={38}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="block h-7 w-auto object-contain aspect-[3/1]"
            />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--primary-text)] whitespace-nowrap">
            Direct desk
          </span>
        </div>

        <div className="space-y-1.5 border-t border-[var(--hairline)] pt-4">
          <h2 className="text-lg font-bold tracking-tight text-[var(--text)]">{headline}</h2>
          <p className="text-sm text-[var(--secondary)] leading-relaxed">
            Every message goes directly to {COMPANY.founder}—no outsourced call center or account-manager relay.
          </p>
        </div>

        <div className="space-y-2.5 text-sm font-medium text-[var(--text)] border-t border-[var(--hairline)] pt-4">
          {COMPANY.phone && (
            <a
              href={COMPANY.phoneHref}
              className="flex min-h-[40px] items-center gap-2.5 rounded-lg border border-[var(--hairline)] bg-[var(--input-surface)] px-3.5 py-2 hover:border-[var(--theme-accent)] hover:text-[var(--primary-text)] transition-colors"
            >
              <Phone size={15} className="shrink-0 text-[var(--primary-text)]" aria-hidden="true" />
              <span>{COMPANY.phone}</span>
            </a>
          )}
          {COMPANY.email && (
            <a
              href={`mailto:${COMPANY.email}`}
              className="flex min-h-[40px] items-center gap-2.5 rounded-lg border border-[var(--hairline)] bg-[var(--input-surface)] px-3.5 py-2 hover:border-[var(--theme-accent)] hover:text-[var(--primary-text)] transition-colors break-all"
            >
              <Mail size={15} className="shrink-0 text-[var(--primary-text)]" aria-hidden="true" />
              <span>{COMPANY.email}</span>
            </a>
          )}
          <div className="flex items-start gap-2.5 px-1 pt-1 text-xs text-[var(--secondary)]">
            <MapPin size={14} className="mt-0.5 shrink-0 text-[var(--primary-text)]" aria-hidden="true" />
            <span>{COMPANY.locationFull} · Available nationwide by scope</span>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-[var(--hairline)] pt-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--primary-text)]">
            What happens next
          </p>
          <ol className="space-y-2 text-xs leading-relaxed text-[var(--secondary)]">
            {steps.map((step, i) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="font-mono text-[11px] font-semibold text-[var(--primary-text)] shrink-0 mt-0.5 tabular-nums">
                  0{i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="border-t border-[var(--hairline)] pt-4 space-y-2.5">
          <p className="flex items-center gap-2 text-xs text-[var(--secondary)]">
            <ShieldCheck size={15} className="shrink-0 text-[var(--primary-text)]" aria-hidden="true" />
            <span>{COMPANY.legalName} · 100% client ownership</span>
          </p>
          <p className="text-xs italic text-[var(--primary-text)]">
            “There is no tomorrow.” — Build well today.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs font-semibold">
            {COMPANY.capabilityPdfUrl && (
              <a
                href={COMPANY.capabilityPdfUrl}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  triggerCapabilityStatement();
                }}
                className="inline-flex items-center gap-1.5 text-[var(--primary-text)] hover:underline underline-offset-4 cursor-pointer"
              >
                <FileText size={13} aria-hidden="true" />
                <span>Capability Statement (PDF)</span>
              </a>
            )}
            <Link to="/government/procurement" className="text-[var(--secondary)] hover:text-[var(--text)] underline underline-offset-4">
              Procurement guide
            </Link>
          </div>
        </div>
      </div>

      {mode === 'contact' && (
        <figure className="overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
          <img
            src={SITE_MEDIA.p99CallingCard.src}
            width={SITE_MEDIA.p99CallingCard.width}
            height={SITE_MEDIA.p99CallingCard.height}
            alt={SITE_MEDIA.p99CallingCard.alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className={`aspect-[16/10] w-full object-cover ${SITE_MEDIA.p99CallingCard.objectPosition ?? 'object-center'}`}
          />
          <figcaption className="px-4 py-2 text-[11px] text-[var(--secondary)] border-t border-[var(--hairline)]">
            {SITE_MEDIA.p99CallingCard.note}
          </figcaption>
        </figure>
      )}
    </aside>
  );
}
