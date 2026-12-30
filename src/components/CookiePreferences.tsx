import { useDialog } from '../lib/useDialog';
import React, { useEffect, useId, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { COMPANY } from '../config/company';
import { Link } from '../lib/router';

const STORAGE_KEY = 'fyter_cookie_prefs';
const OPEN_EVENT = 'fyter:open-cookie-preferences';

interface CookiePrefs {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

const DEFAULT_PREFS: CookiePrefs = {
  essential: true,
  preferences: true,
  analytics: false,
  updatedAt: '',
};

export function triggerCookiePreferences() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_EVENT));
  }
}

function readStoredPrefs(): CookiePrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<CookiePrefs>;
    return {
      essential: true,
      preferences: parsed.preferences !== false,
      analytics: Boolean(parsed.analytics),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

/**
 * On-demand Cookie & Storage Preferences modal opened from the footer.
 * Never interrupts first load because no advertising or third-party analytics
 * tracking pixels are active on this site.
 */
export function CookiePreferences() {
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<CookiePrefs>(DEFAULT_PREFS);
  const [blocked,setBlocked] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const headingId = useId();
  const dialogRef = useDialog(open);

  useEffect(() => {
    const handleOpen = () => {
      setPrefs(readStoredPrefs());
      setSavedNotice(false);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  const save = (next: CookiePrefs) => {
    const stamped: CookiePrefs = { ...next, essential: true, updatedAt: new Date().toISOString() };
    setPrefs(stamped);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
      if (!stamped.preferences) {
        localStorage.removeItem('fyter-theme-mode');
        localStorage.removeItem('fyter_seo_checklist_v1');
      } else {
        localStorage.setItem('fyter-theme-mode', document.documentElement.dataset.theme || 'civic-paper');
      }
    } catch {
      setBlocked(true);
      return;
    }
    setSavedNotice(true);
    window.setTimeout(() => setOpen(false), 650);
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#020611]/75 p-4 backdrop-blur-sm no-print"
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
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-xl border border-[var(--hairline)] bg-[var(--paper)] text-[var(--text)] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--hairline)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={20} className="shrink-0 text-[var(--primary-text)]" aria-hidden="true" />
            <div>
              <h2 id={headingId} className="text-lg font-bold leading-tight">
                Cookie &amp; Storage Preferences
              </h2>
              <p className="text-xs text-[var(--secondary)] mt-0.5">{COMPANY.legalName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close cookie preferences"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--hairline)] text-[var(--secondary)] hover:bg-[var(--wash)] hover:text-[var(--text)] cursor-pointer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 text-sm">
          <p className="text-[var(--secondary)] leading-relaxed">
            This site currently uses <strong>no third-party advertising pixels or cross-site tracking cookies</strong>.
            Local browser storage is used strictly for site behavior you choose.
          </p>

          <div className="divide-y divide-[var(--hairline)] rounded-lg border border-[var(--hairline)]">
            <div className="flex items-start justify-between gap-4 p-4">
              <div>
                <p className="font-semibold text-[var(--text)]">Essential functionality</p>
                <p className="text-xs text-[var(--secondary)] mt-0.5">
                  Storage of your privacy choices. Always enabled.
                </p>
              </div>
              <span className="shrink-0 rounded bg-[var(--wash)] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.04em] text-[var(--text)]">
                Required
              </span>
            </div>

            <label className="flex items-start justify-between gap-4 p-4 cursor-pointer">
              <div>
                <span className="block font-semibold text-[var(--text)]">Interface preferences</span>
                <span className="block text-xs text-[var(--secondary)] mt-0.5">
                  Remembers your theme and local SEO checklist on this device.
                </span>
              </div>
              <input
                type="checkbox"
                checked={prefs.preferences}
                onChange={(e) => setPrefs((p) => ({ ...p, preferences: e.target.checked }))}
                className="mt-1 h-4 w-4 accent-[var(--primary)] cursor-pointer"
              />
            </label>

            <label className="flex items-start justify-between gap-4 p-4 cursor-pointer">
              <div>
                <span className="block font-semibold text-[var(--text)]">Aggregate analytics (not active)</span>
                <span className="block text-xs text-[var(--secondary)] mt-0.5">
                  Reserved for future privacy-respecting site measurement. No tracking script is loaded today.
                </span>
              </div>
              <input
                type="checkbox"
                checked={prefs.analytics}
                onChange={(e) => setPrefs((p) => ({ ...p, analytics: e.target.checked }))}
                className="mt-1 h-4 w-4 accent-[var(--primary)] cursor-pointer"
              />
            </label>
          </div>

          <p className="text-xs text-[var(--secondary)]">
            Review our{' '}
            <Link to="/privacy" onClick={() => setOpen(false)} className="inline-link font-medium">
              Privacy Policy
            </Link>{' '}
            and{' '}
            <Link to="/terms" onClick={() => setOpen(false)} className="inline-link font-medium">
              Terms of Service
            </Link>{' '}
            for details.
          </p>

          {blocked && <p role="alert">Storage is blocked. Preferences could not be saved.</p>}
          {savedNotice && (
            <p role="status" className="text-xs font-semibold text-[var(--primary-text)]">
              Preferences saved.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--hairline)] bg-[var(--wash)] px-6 py-4">
          <button
            type="button"
            onClick={() => save({ essential: true, preferences: false, analytics: false, updatedAt: '' })}
            className="btn-secondary text-sm px-4 py-2 min-h-[40px]"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => save(prefs)}
            className="btn-primary text-sm px-4 py-2 min-h-[40px]"
          >
            Save preferences
          </button>
        </div>
      </div>
    </div>
  );
}
