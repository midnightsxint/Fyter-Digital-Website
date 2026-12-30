import { FileText, MapPin } from 'lucide-react';
import { COMPANY } from '../config/company';
import { SITE_MEDIA, type MediaAsset } from '../config/media';
import { triggerCapabilityStatement } from './BuyerDialogs';
import { Link } from '../lib/router';

const guidance = {
  proposal: {
    media: SITE_MEDIA.p99ScopeNotebook,
    title: 'How we scope your project',
    steps: [
      'Tell us what needs to change and flag any procurement deadlines.',
      'We review your goals, existing tools and ownership requirements.',
      'A written proposal outlines the work, responsibilities and project phases.',
    ],
  },
  audit: {
    media: SITE_MEDIA.p99DiscoveryNotebook,
    title: 'What the review covers',
    steps: [
      'We look at the mobile layout, page speed and search basics.',
      'We check for broken links and accessibility barriers along the way.',
      'We prioritize fixes for the task you want visitors to complete.',
    ],
  },
  contact: {
    media: SITE_MEDIA.p24Consultation,
    title: 'What happens next',
    steps: [
      'Tell us what your customers, staff or residents need to do.',
      `Our co-founders, ${COMPANY.founder}, review your goals and deadlines.`,
      'Together we decide whether a site review, demo or proposal would help.',
    ],
  },
};

export function InquiryStudioRail({ mode }: { mode: keyof typeof guidance }) {
  const { title, steps } = guidance[mode];
  const media: MediaAsset = guidance[mode].media;
  return (
    <aside className="min-w-0 lg:col-span-4 space-y-5" aria-label={title}>
      <div className="space-y-4 lg:px-3">
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        <ol className="space-y-3 text-sm leading-relaxed text-[var(--secondary)]">
          {steps.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span aria-hidden="true" className="font-mono font-semibold text-[var(--primary-text)]">
                0{i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        {mode === 'audit' && (
          <p className="text-sm text-[var(--secondary)]">
            We never fetch submitted URLs automatically, provide an instant score or certify accessibility.
          </p>
        )}
        <div className="flex items-center gap-2 border-t border-[var(--hairline)] pt-4 text-sm">
          <MapPin size={16} aria-hidden="true" className="text-[var(--primary-text)]" />
          {COMPANY.locationFull}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 text-sm font-semibold">
          {COMPANY.capabilityPdfUrl && (
            <a
              href={COMPANY.capabilityPdfUrl}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                triggerCapabilityStatement();
              }}
              className="inline-link inline-flex items-center gap-1.5 min-h-11">
              <FileText size={16} aria-hidden="true" />
              Capability statement (PDF)
            </a>
          )}
          <Link to="/government/procurement" className="inline-link inline-flex items-center min-h-11">
            Procurement guide
          </Link>
        </div>
      </div>
      <figure className="overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
        <img
          src={media.src}
          width={media.width}
          height={media.height}
          alt={media.alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`aspect-[16/10] w-full object-cover ${media.objectPosition ?? 'object-center'}`}
        />
        <figcaption className="px-4 py-2 text-xs text-[var(--secondary)] border-t border-[var(--hairline)]">
          {media.note}
        </figcaption>
      </figure>
    </aside>
  );
}
