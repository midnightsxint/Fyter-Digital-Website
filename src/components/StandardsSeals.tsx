import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Gauge,
  KeyRound,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { COMPANY } from '../config/company';
import { triggerCapabilityStatement } from './BuyerDialogs';
import { Link } from '../lib/router';

export const VERIFIED_STANDARDS = [
  {
    id: 'entity',
    icon: ShieldCheck,
    code: 'STD-01',
    title: 'SC Registered LLC',
    note: 'South Carolina legal entity headquartered in Greenville',
  },
  {
    id: 'accessibility',
    icon: CheckCircle2,
    code: 'STD-02',
    title: 'WCAG 2.2 AA Target',
    note: 'Keyboard, contrast & ADA Title II (2.1 AA) workflow ready',
  },
  {
    id: 'security',
    icon: Lock,
    code: 'STD-03',
    title: 'HTTPS & CSP Hardened',
    note: 'Rate-limited forms, origin checks & safe security headers',
  },
  {
    id: 'ownership',
    icon: KeyRound,
    code: 'STD-04',
    title: '100% Client Ownership',
    note: 'Domains, repositories, exports & cloud accounts stay yours',
  },
  {
    id: 'performance',
    icon: Gauge,
    code: 'STD-05',
    title: 'Prerendered Performance',
    note: 'Fast responsive WebP media, clean HTML & SSR routes',
  },
  {
    id: 'accountability',
    icon: UserCheck,
    code: 'STD-06',
    title: 'Direct Co-Founder Engineering',
    note: `Scoped, built & supported directly by ${COMPANY.founder}`,
  },
] as const;

interface StandardsSealsProps {
  tone?: 'paper' | 'dark';
  heading?: string;
  kicker?: string;
  showPartnerNote?: boolean;
  showCapabilityLink?: boolean;
  className?: string;
}

/**
 * Reusable honest Standards & Architecture Seals grid.
 * Highlights only real, verifiable FYTER Digital practices — never fabricated
 * third-party certifications.
 */
export function StandardsSeals({
  tone = 'paper',
  heading = 'Built to pass procurement and technical review.',
  kicker = 'Standards & credentials',
  showPartnerNote = true,
  showCapabilityLink = true,
  className = '',
}: StandardsSealsProps) {
  const isDark = tone === 'dark';

  return (
    <div className={`space-y-5 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className={isDark ? 'figure-label-dark mb-1' : 'proof-kicker'}>{kicker}</p>
          <h3 className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-[var(--text)]'}`}>
            {heading}
          </h3>
        </div>
        {showCapabilityLink && COMPANY.capabilityPdfUrl && (
          <a
            href={COMPANY.capabilityPdfUrl}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              triggerCapabilityStatement();
            }}
            className={`${isDark ? 'inline-link-dark' : 'case-link'} inline-flex items-center gap-1.5 text-sm font-semibold cursor-pointer`}
          >
            <span>View Capability Statement (PDF)</span>
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {VERIFIED_STANDARDS.map(({ id, icon: Icon, code, title, note }) => (
          <article
            key={id}
            className={`group relative flex items-start gap-3.5 rounded-xl border p-4 transition-colors ${
              isDark
                ? 'border-[var(--ink-border-bright)]/60 bg-[var(--ink-surface)]/85 hover:border-[var(--ink-blue)]/65'
                : 'border-[var(--hairline)] bg-[var(--card-surface)] shadow-[0_12px_28px_-20px_rgba(0,0,0,0.55)] hover:border-[var(--theme-accent)]/65'
            }`}
          >
            <span
              className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                isDark
                  ? 'border-[var(--ink-blue)]/40 bg-[var(--obsidian)] text-[var(--ink-blue)]'
                  : 'border-[var(--ink-border-bright)]/50 bg-[var(--obsidian)] text-[var(--theme-accent)]'
              }`}
            >
              <Icon size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <p className={`text-sm font-bold leading-snug ${isDark ? 'text-white' : 'text-[var(--text)]'}`}>
                  {title}
                </p>
                <span
                  className={`shrink-0 font-mono text-[10px] tracking-[0.06em] ${
                    isDark ? 'text-[var(--ink-blue)]/90' : 'text-[var(--primary-text)]'
                  }`}
                >
                  {code}
                </span>
              </div>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-[#c9d8ec]' : 'text-[var(--secondary)]'}`}>
                {note}
              </p>
            </div>
          </article>
        ))}
      </div>

      {showPartnerNote && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-xs ${
            isDark
              ? 'border-[var(--ink-border)] bg-[var(--obsidian)]/65 text-[#b9cde6]'
              : 'border-[var(--hairline)] bg-[var(--wash)] text-[var(--secondary)]'
          }`}
        >
          <span>
            Enterprise certifications (SOC 2 Type II / ISO 27001 hosting, independent VPAT audits, SMS alert vendors)
            are fulfilled via qualified partners within your RFP scope.
          </span>
          <Link
            to="/government#accessibility"
            className={`${isDark ? 'inline-link-dark' : 'inline-link'} font-semibold whitespace-nowrap`}
          >
            See readiness breakdown →
          </Link>
        </div>
      )}
    </div>
  );
}
