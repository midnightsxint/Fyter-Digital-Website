import { rememberInterface } from '../lib/preferences';
import { useDialog } from '../lib/useDialog';
import React, { useEffect, useId, useState } from 'react';
import { Check, Copy, Download, ListChecks, X } from 'lucide-react';
import { COMPANY } from '../config/company';

const OPEN_EVENT = 'fyter:open-seo-checklist';
const STORAGE_KEY = 'fyter_seo_checklist_v1';

const CHECKLIST_GROUPS = [
  {
    title: '1. First Impression & Clarity (Mobile First)',
    items: [
      'Homepage answers within 5 seconds: what you do, where you serve, how to reach you.',
      'Clickable phone number or estimate button sits above the fold on mobile.',
      'Navigation uses plain labels (Services, Work, About, Contact) — no jargon.',
    ],
  },
  {
    title: '2. Service & Local Search Foundations',
    items: [
      'Each core service has its own dedicated page with real FAQs and examples.',
      'Service-area pages list towns you genuinely serve (no keyword-stuffed duplicates).',
      'Unique page title and meta description written for every key page.',
      'Clean H1 → H2 → H3 heading structure on every page.',
    ],
  },
  {
    title: '3. Google Business Profile & Listings',
    items: [
      'Name, address, phone, and hours match your website character-for-character.',
      'Website button links to the right landing page (or branch page per location).',
      'Printed QR codes / NFC cards route through stable URLs you own.',
      'Neutral review request link sent after completed jobs.',
    ],
  },
  {
    title: '4. Inquiry Routing & Ownership',
    items: [
      'Test every form end-to-end and verify receipt in the assigned inbox or CRM.',
      'Clear backup owner defined when primary contact is unavailable.',
      'Domain registrar, DNS, hosting, and analytics are registered in YOUR business name.',
    ],
  },
  {
    title: '5. Accessibility, Speed & Reliability',
    items: [
      'Compressed WebP/optimized photos with descriptive alt text.',
      'Text contrast is crisp and legible outdoors on a phone screen.',
      'Keyboard-accessible navigation menus and form labels.',
      'Automated backups configured with a tested restore path.',
    ],
  },
] as const;

export function triggerSeoChecklist() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_EVENT));
  }
}

function buildChecklistText(): string {
  const lines = [
    `${COMPANY.legalName} — Small Business Website & Local SEO Checklist`,
    `${COMPANY.locationFull} · ${COMPANY.phone}`,
    '',
  ];
  for (const group of CHECKLIST_GROUPS) {
    lines.push(group.title.toUpperCase());
    for (const item of group.items) lines.push(`[ ] ${item}`);
    lines.push('');
  }
  lines.push(`Need a manual review of your current site? Call ${COMPANY.phone}.`);
  return lines.join('\n');
}

export function SeoChecklistModal() {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const headingId = useId();
  const dialogRef = useDialog(open);

  useEffect(() => {
    const onOpen = () => {
      try {
        const raw = rememberInterface() && window.localStorage.getItem(STORAGE_KEY);
        setChecked(raw ? JSON.parse(raw) : {});
      } catch {
        // Ignore storage errors
      }
      setCopied(false);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  const toggle = (key: string) => {
    setChecked((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        if (rememberInterface()) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleDownload = () => {
    const blob = new Blob([buildChecklistText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'FYTER-Digital-Website-Local-SEO-Checklist.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildChecklistText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const total = CHECKLIST_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
  const doneCount = Object.values(checked).filter(Boolean).length;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-[#020611]/80 p-3 sm:p-6 backdrop-blur-sm no-print"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--paper)] text-[var(--text)] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--hairline)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ListChecks size={20} className="shrink-0 text-[var(--primary)]" aria-hidden="true" />
            <div>
              <h2 id={headingId} className="text-base sm:text-lg font-bold">
                Small Business Website &amp; Local SEO Checklist
              </h2>
              <p className="text-xs text-[var(--secondary)]">
                {doneCount} of {total} completed · {rememberInterface() ? 'Saved on this device' : 'Temporary checklist'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close checklist"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--hairline)] text-[var(--secondary)] hover:bg-[var(--wash)] cursor-pointer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-5 text-sm">
          {CHECKLIST_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <h3 className="font-semibold text-[var(--text)]">{group.title}</h3>
              <ul className="space-y-1.5">
                {group.items.map((item) => {
                  const isChecked = Boolean(checked[item]);
                  return (
                    <li key={item}>
                      <label className="flex items-start gap-2.5 rounded-md border border-[var(--hairline)] bg-[var(--wash)]/55 px-3 py-2 cursor-pointer hover:bg-[var(--wash)]">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggle(item)}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--primary)] cursor-pointer"
                        />
                        <span className={isChecked ? 'line-through text-[var(--secondary)]' : 'text-[var(--text)]'}>
                          {item}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--hairline)] bg-[var(--wash)] px-5 py-3.5">
          <button
            type="button"
            onClick={handleCopy}
            className="btn-secondary text-xs px-3.5 py-2 min-h-[38px] gap-1.5 cursor-pointer"
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            <span>{copied ? 'Copied' : 'Copy text'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="btn-primary text-xs px-3.5 py-2 min-h-[38px] gap-1.5 cursor-pointer"
          >
            <Download size={14} aria-hidden="true" />
            <span>Download (.txt)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
