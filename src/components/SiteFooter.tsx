import React from 'react';
import { ArrowRight, ChevronDown, FileText, Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY } from '../config/company';
import { FOOTER_GROUPS } from '../config/routes';
import { Link } from '../lib/router';
import { AppearanceToolsMenu } from './AppearanceToolsMenu';
import { triggerCapabilityStatement } from './BuyerDialogs';
import { triggerCookiePreferences } from './CookiePreferences';

const SOCIAL_DIRECTORY = [
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'google', label: 'Google Business' },
  { id: 'github', label: 'GitHub' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'x', label: 'X' },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();
  const [logoFailed, setLogoFailed] = React.useState(false);

  const verifiedSocials = SOCIAL_DIRECTORY.filter(({ id }) => Boolean(COMPANY.socialUrls?.[id]));

  return (
    <footer className="site-footer border-t border-white/10 bg-[#020e22] text-white">
      <div className="container-fyter py-12 md:py-16">
        {/* Top Conversion Row echoing approved FYTER-Systems-1440 / 390 footer */}
        <div className="flex flex-col gap-6 pb-10 border-b border-white/15 md:flex-row md:items-center md:justify-between">
          <h2 className="text-[clamp(1.75rem,3vw,2.45rem)] font-bold tracking-[-0.04em] leading-[1.08] text-white max-w-xl">
            What should your website make easier?
          </h2>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/proposal"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-lg bg-[#0755df] px-5 text-[15px] font-bold text-white transition-colors hover:bg-[#1464f5]"
            >
              <span>Request a proposal</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              to="/audit"
              className="inline-flex min-h-[50px] items-center rounded-lg border border-white/30 bg-white/5 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-white/12"
            >
              Review my current site
            </Link>
          </div>
        </div>

        {/* Compact 5-column directory preserving every FOOTER_GROUPS route */}
        <div className="grid grid-cols-1 gap-8 pt-10 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Genuine white FYTER logo & concise identity */}
          <div className="lg:col-span-3 space-y-4">
            <Link to="/" className="inline-flex items-center rounded-lg" aria-label="FYTER Digital home">
              {logoFailed ? (
                <span className="text-lg font-extrabold tracking-tight text-white">{COMPANY.brandName}</span>
              ) : (
                <img
                  src="/assets/aistudio/fyter-logo_0eddfecc.webp"
                  alt={COMPANY.logo.alt}
                  width={168}
                  height={56}
                  decoding="async"
                  onError={() => setLogoFailed(true)}
                  className="brand-logo-img block h-11 w-auto object-contain"
                  style={{ aspectRatio: '3 / 1', mixBlendMode: 'lighten' }}
                />
              )}
            </Link>
            <p className="text-sm leading-relaxed text-[#cfe0f5] max-w-xs">
              Websites, connected software and digital infrastructure for businesses, local governments and
              multi-location organizations.
            </p>

            {/* Show real external social links only when verified URLs exist; otherwise ONE honest contact link */}
            {verifiedSocials.length > 0 ? (
              <div className="flex flex-wrap items-center gap-3 pt-1" aria-label="Social media profiles">
                {verifiedSocials.map(({ id, label }) => (
                  <a
                    key={id}
                    href={COMPANY.socialUrls![id]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#80cdff] hover:underline underline-offset-4"
                  >
                    {label} ↗
                  </a>
                ))}
              </div>
            ) : (
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#80cdff] hover:text-white hover:underline underline-offset-4"
              >
                <span>Request official links via Contact</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            )}
          </div>

          {/* Columns 2–4: Desktop group grid */}
          <div className="lg:col-span-6 hidden md:grid md:grid-cols-3 md:gap-6">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.heading}>
                <h3 className="text-sm font-bold text-white mb-3">{group.heading}</h3>
                <ul className="space-y-1.5">
                  {group.links.map((link) => (
                    <li key={link.path}>
                      <Link
                        to={link.path}
                        className="inline-flex min-h-[28px] items-center text-[13.5px] text-[#cfe0f5] hover:text-white hover:underline underline-offset-4"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Mobile collapsible footer disclosures */}
          <div className="md:hidden divide-y divide-white/12 border-y border-white/12">
            {FOOTER_GROUPS.map((group) => (
              <details key={group.heading} className="group">
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between text-sm font-bold text-white">
                  <span>{group.heading}</span>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className="text-[#80cdff] transition-transform group-open:rotate-180"
                  />
                </summary>
                <ul className="pb-3 space-y-1">
                  {group.links.map((link) => (
                    <li key={link.path}>
                      <Link
                        to={link.path}
                        className="flex min-h-[40px] items-center text-sm text-[#cfe0f5] hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>

          {/* Column 5: Verified direct contact */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-bold text-white">Contact</h3>
            <ul className="space-y-2.5 text-sm text-[#cfe0f5]">
              {COMPANY.phone && (
                <li>
                  <a
                    href={COMPANY.phoneHref}
                    className="inline-flex items-center gap-2 font-semibold text-white hover:text-[#80cdff]"
                  >
                    <Phone size={15} className="text-[#80cdff] shrink-0" aria-hidden="true" />
                    <span>{COMPANY.phone}</span>
                  </a>
                </li>
              )}
              {COMPANY.email && (
                <li>
                  <a
                    href={`mailto:${COMPANY.email}`}
                    className="inline-flex items-center gap-2 text-[#e0eafa] hover:text-[#80cdff] break-all"
                  >
                    <Mail size={15} className="text-[#80cdff] shrink-0" aria-hidden="true" />
                    <span>{COMPANY.email}</span>
                  </a>
                </li>
              )}
              <li className="flex items-start gap-2 text-xs leading-relaxed text-[#b9cde6]">
                <MapPin size={15} className="text-[#80cdff] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Greenville, SC · Serving Upstate South Carolina &amp; nationwide by scope</span>
              </li>
            </ul>
            {COMPANY.capabilityPdfUrl && (
              <div className="pt-2">
                <a
                  href={COMPANY.capabilityPdfUrl}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    triggerCapabilityStatement();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#80cdff] hover:text-white hover:underline underline-offset-4 cursor-pointer"
                >
                  <FileText size={13} aria-hidden="true" />
                  <span>Capability Statement (PDF)</span>
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Bottom legal & discreet appearance row */}
        <div className="mt-10 pt-5 border-t border-white/15 flex flex-col gap-3 md:flex-row md:items-center md:justify-between text-xs text-[#cfe0f5]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>© {year} {COMPANY.legalName}. {COMPANY.locationShort}.</span>
            <Link to="/accessibility" className="hover:text-white hover:underline underline-offset-2">
              Accessibility
            </Link>
            <Link to="/privacy" className="hover:text-white hover:underline underline-offset-2">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-white hover:underline underline-offset-2">
              Terms
            </Link>
            <button
              type="button"
              onClick={triggerCookiePreferences}
              className="fy-clean-btn text-[#cfe0f5] hover:text-white hover:underline underline-offset-2 cursor-pointer"
            >
              Cookie Preferences
            </button>
          </div>

          <div className="flex items-center gap-3 [&_button]:text-[#cfe0f5] [&_button:hover]:text-white">
            <AppearanceToolsMenu variant="footer-link" align="right" direction="up" />
          </div>
        </div>
      </div>
    </footer>
  );
}
