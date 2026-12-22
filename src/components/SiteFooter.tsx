import React from 'react';
import { Grid3X3, MapPin, Phone, RotateCcw, ShieldCheck } from 'lucide-react';
import { COMPANY } from '../config/company';
import { SITE_MEDIA } from '../config/media';
import { FOOTER_GROUPS } from '../config/routes';
import { Link } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';
import { THEME_MODES } from '../sensory/sensoryCore';
import { triggerCapabilityStatement } from './CapabilityStatementModal';
import { triggerCookiePreferences } from './CookiePreferences';
import { triggerFyterUnveilReplay } from './FyterUnveil';

function SocialIcon({ platform }: { platform: string }) {
  const key = platform.toLowerCase();
  if (key === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    );
  }
  if (key === 'github') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
      </svg>
    );
  }
  if (key === 'youtube') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
      </svg>
    );
  }
  if (key === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
      </svg>
    );
  }
  return <span className="text-[11px] font-mono uppercase">{platform}</span>;
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  const { specView, toggleSpecView, themeMode, setThemeMode, playToggle, triggerHaptic } = useSensory();

  const photoBackdrop =
    themeMode === 'greenville-twilight'
      ? SITE_MEDIA.greenvilleBridge.src
      : themeMode === 'blue-ridge'
        ? SITE_MEDIA.blueRidgeMountains.src
        : null;

  const socialEntries = COMPANY.socialUrls
    ? Object.entries(COMPANY.socialUrls).filter(([, url]) => Boolean(url))
    : [];

  return (
    <footer className="site-footer on-dark relative overflow-hidden bg-[var(--obsidian)] text-white border-t border-[var(--ink-border)]">
      {/* Theme-aware atmospheric backdrop (clean drafting grid in Obsidian mode — no duplicated photo) */}
      {photoBackdrop ? (
        <img
          src={photoBackdrop}
          alt=""
          aria-hidden="true"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-26"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid-texture-dark opacity-45"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, color-mix(in srgb, var(--obsidian) 92%, transparent) 0%, color-mix(in srgb, var(--ink) 86%, transparent) 50%, color-mix(in srgb, var(--obsidian) 96%, transparent) 100%)',
        }}
      />

      <div className="container-fyter relative z-10 pt-14 md:pt-16 pb-28 sm:pb-24">
        <div className="reg-rule-dark pt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4 space-y-5">
            <Link
              to="/"
              className="inline-flex items-center rounded"
              aria-label="FYTER Digital — Home"
            >
              <img
                src={COMPANY.logo.src}
                alt={COMPANY.logo.alt}
                width={186}
                height={62}
                loading="lazy"
                className="block h-14 w-auto object-contain"
                style={{
                  aspectRatio: '3 / 1',
                  mixBlendMode: 'lighten',
                  maskImage: 'radial-gradient(ellipse 84% 76% at 50% 50%, #000 50%, transparent 96%)',
                  WebkitMaskImage: 'radial-gradient(ellipse 84% 76% at 50% 50%, #000 50%, transparent 96%)',
                }}
              />
            </Link>
            <p className="text-sm leading-relaxed text-[#cbd7e8] max-w-sm">
              {COMPANY.legalName} designs, builds and manages websites and digital infrastructure for businesses,
              municipal governments and multi-location organizations.
            </p>
            <div className="space-y-1.5 text-xs text-[#b6c8e0]">
              <p className="flex items-start gap-2 font-mono uppercase tracking-[0.05em] text-[#9ec5ff]">
                <MapPin size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>Serving Greenville, Spartanburg, Greer, Mauldin, Simpsonville &amp; Anderson, SC · Nationwide by scope</span>
              </p>
              {COMPANY.streetAddress && (
                <p className="pl-5 text-[#cbd7e8]">Mail only · {COMPANY.streetAddress}</p>
              )}
              {COMPANY.phone && (
                <p className="flex items-center gap-2 pl-0.5">
                  <Phone size={13} className="shrink-0 text-[#9ec5ff]" aria-hidden="true" />
                  <a href={COMPANY.phoneHref} className="hover:text-white underline-offset-2 hover:underline">
                    {COMPANY.phone}
                  </a>
                </p>
              )}
            </div>

            {socialEntries.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1" aria-label="Social media profiles">
                {socialEntries.map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${COMPANY.brandName} on ${platform}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--ink-border)] text-[#cbd7e8] hover:border-[#60a5fa] hover:text-white transition-colors"
                  >
                    <SocialIcon platform={platform} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.heading}>
                <h2 className="text-sm font-semibold text-white mb-3 tracking-wide">{group.heading}</h2>
                <ul className="space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.path}>
                      {'external' in link && link.external ? (
                        <a
                          href={link.path}
                          className="text-sm text-[#cbd7e8] hover:text-white underline-offset-4 hover:underline break-all"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          to={link.path}
                          className="text-sm text-[#cbd7e8] hover:text-white underline-offset-4 hover:underline"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Credentials & engineering assurance row */}
        <div className="mt-10 pt-6 border-t border-[var(--ink-border)] flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono uppercase tracking-[0.05em] text-[#a9c0dc]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <ShieldCheck size={13} className="text-[#60a5fa]" aria-hidden="true" />
              SC Registered LLC
            </span>
            <span className="whitespace-nowrap">WCAG 2.2 AA Objective</span>
            <span className="whitespace-nowrap">100% Client Account Ownership</span>
            <span className="whitespace-nowrap">Direct Greenville Engineering</span>
          </div>
          {COMPANY.capabilityPdfUrl && (
            <a
              href={COMPANY.capabilityPdfUrl}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                triggerCapabilityStatement();
              }}
              className="text-[#82b5ff] hover:text-white underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              Capability Statement (PDF)
            </a>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-[var(--ink-border)] flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between text-xs text-[#b6c8e0]">
          <p className="whitespace-nowrap shrink-0">
            © {year} {COMPANY.legalName}. {COMPANY.locationShort}.
          </p>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-md border border-[var(--ink-border)] bg-[var(--ink)]/70 p-0.5" role="group" aria-label="Appearance mode">
              {THEME_MODES.map((m) => {
                const active = themeMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setThemeMode(m.id);
                      playToggle(0);
                      triggerHaptic('select');
                    }}
                    className={`rounded px-2 py-1 text-[11px] font-mono transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#155eef] text-white font-semibold'
                        : 'text-[#cbd7e8] hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {m.shortLabel}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              aria-pressed={specView}
              onClick={() => {
                toggleSpecView();
                playToggle(0);
                triggerHaptic('select');
              }}
              className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-mono uppercase tracking-[0.04em] cursor-pointer transition-colors ${
                specView
                  ? 'border-[#38bdf8] bg-[#0ea5e9]/20 text-[#bae6fd]'
                  : 'border-[var(--ink-border)] text-[#cbd7e8] hover:border-[#60a5fa] hover:text-white'
              }`}
            >
              <Grid3X3 size={12} aria-hidden="true" />
              <span>Spec View</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playToggle(0);
                triggerHaptic('select');
                triggerFyterUnveilReplay();
              }}
              className="inline-flex items-center gap-1.5 rounded border border-[var(--ink-border)] px-2 py-1 text-xs font-mono uppercase tracking-[0.04em] text-[#cbd7e8] hover:border-[#60a5fa] hover:text-white cursor-pointer transition-colors"
            >
              <RotateCcw size={12} aria-hidden="true" />
              <span>Replay Intro</span>
            </button>
            <Link to="/accessibility" className="hover:text-white underline underline-offset-2 whitespace-nowrap">
              Accessibility
            </Link>
            <Link to="/privacy" className="hover:text-white underline underline-offset-2 whitespace-nowrap">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-white underline underline-offset-2 whitespace-nowrap">
              Terms
            </Link>
            <button
              type="button"
              onClick={triggerCookiePreferences}
              className="hover:text-white underline underline-offset-2 cursor-pointer whitespace-nowrap"
            >
              Cookie Preferences
            </button>
            {COMPANY.email && <a href={`mailto:${COMPANY.email}`} className="hover:text-white underline underline-offset-2 whitespace-nowrap">
              {COMPANY.email}
            </a>}
          </div>
        </div>
      </div>
    </footer>
  );
}
