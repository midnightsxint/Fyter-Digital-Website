import React, { useEffect, useId, useState } from 'react';
import { Check, Download, ExternalLink, FileText, Printer, X } from 'lucide-react';
import { COMPANY } from '../config/company';

const OPEN_EVENT = 'fyter:open-capability-statement';

export function triggerCapabilityStatement() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_EVENT));
  }
}

/**
 * In-page 1-Page Municipal Capability Statement viewer modal.
 * Guarantees instant readable access even inside sandboxed preview iframes or
 * mobile WebViews that suppress direct <a download> PDF saves.
 */
export function CapabilityStatementModal() {
  const [open, setOpen] = useState(false);
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'done' | 'error'>('idle');
  const headingId = useId();

  useEffect(() => {
    const onOpen = () => {
      setDownloadState('idle');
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

  const pdfUrl = COMPANY.capabilityPdfUrl ?? '/fyter-digital-capability-statement.pdf';

  const handleDownloadPdf = async () => {
    setDownloadState('downloading');
    try {
      const response = await fetch(pdfUrl);
      if (!response.ok) throw new Error('PDF unavailable');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'FYTER-Digital-Capability-Statement.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setDownloadState('done');
    } catch {
      setDownloadState('error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-[#020611]/80 p-3 sm:p-6 backdrop-blur-sm print:static print:bg-white print:p-0"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#2b4d7c] bg-white text-[#0b192c] shadow-2xl print:max-h-none print:border-0 print:shadow-none"
      >
        {/* Top toolbar */}
        <div className="on-dark no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#1c3556] bg-[#040d1a] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText size={18} className="shrink-0 text-[#60a5fa]" aria-hidden="true" />
            <div className="min-w-0">
              <h2 id={headingId} className="text-sm sm:text-base font-bold text-white truncate">
                Municipal Capability Statement (1-Page PDF)
              </h2>
              <p className="text-[11px] font-mono uppercase tracking-[0.05em] text-[#9ec5ff]">
                {COMPANY.legalName} · {COMPANY.locationShort}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadState === 'downloading'}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#155eef] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#114ec7] cursor-pointer whitespace-nowrap"
            >
              {downloadState === 'done' ? <Check size={14} aria-hidden="true" /> : <Download size={14} aria-hidden="true" />}
              <span>
                {downloadState === 'downloading'
                  ? 'Preparing…'
                  : downloadState === 'done'
                    ? 'Saved PDF'
                    : 'Download PDF'}
              </span>
            </button>
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#365a8d] px-3 py-1.5 text-xs font-semibold text-[#d6e4f7] hover:border-[#60a5fa] hover:text-white whitespace-nowrap"
            >
              <ExternalLink size={13} aria-hidden="true" />
              <span>Open PDF</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#365a8d] px-3 py-1.5 text-xs font-semibold text-[#d6e4f7] hover:border-[#60a5fa] hover:text-white cursor-pointer whitespace-nowrap"
            >
              <Printer size={13} aria-hidden="true" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close capability statement"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#365a8d] text-[#cbd7e8] hover:border-white hover:text-white cursor-pointer"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable 1-page statement preview */}
        <div className="overflow-y-auto p-5 sm:p-8 space-y-6 bg-white">
          <div className="rounded-lg bg-[#040d1a] p-5 text-white border-b-4 border-[#155eef] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <img
              src={COMPANY.logo.src}
              alt={COMPANY.logo.alt}
              width={156}
              height={52}
              className="h-11 w-auto object-contain self-start"
              style={{ mixBlendMode: 'lighten' }}
            />
            <div className="text-xs text-[#cbd7e8] sm:text-right leading-relaxed">
              <p className="font-bold text-white uppercase tracking-[0.06em]">Capability Statement</p>
              <p>{COMPANY.legalName} · {COMPANY.locationFull}</p>
              <p>Direct Email: {COMPANY.email}</p>
              <p>Upstate SC &amp; Nationwide by Scope</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#040d1a]">
              Municipal Website Engineering &amp; Digital Infrastructure
            </h3>
            <p className="text-sm text-[#3b506b] leading-relaxed">
              {COMPANY.legalName} designs, builds, migrates, and maintains accessible websites, resident service
              workflows, and structured publishing systems for towns, cities, counties, public agencies, and commercial
              organizations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-[#d4dde8] bg-[#f8fafd] p-4 space-y-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#155eef]">
                Core Capabilities
              </p>
              <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-[13px] text-[#24364d]">
                <li><strong>Municipal CMS &amp; Migration:</strong> Legacy audits, URL redirect maps, role-based editing, and staff training.</li>
                <li><strong>Accessibility Engineering:</strong> Semantic HTML, keyboard testing, contrast verification, and readable public records (WCAG 2.2 AA objective).</li>
                <li><strong>Website Design &amp; Redesign:</strong> Task-based navigation, mobile-first prototypes, and service-area architecture.</li>
                <li><strong>Inquiry Routing &amp; Automation:</strong> Validated forms routed to named owners with documented failure fallbacks.</li>
                <li><strong>Hosting, Backups &amp; Recovery:</strong> Staging separation, TLS, least-access permissions, verified restore drills.</li>
                <li><strong>Local Search &amp; Listings:</strong> Consistent hours, locations, and stable QR/NFC civic destinations.</li>
                <li><strong>Multi-Location Systems:</strong> Shared governance templates paired with local editing boundaries.</li>
              </ul>
            </div>

            <div className="rounded-lg border border-[#d4dde8] bg-[#f8fafd] p-4 space-y-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#155eef]">
                Differentiators &amp; Account Controls
              </p>
              <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-[13px] text-[#24364d]">
                <li><strong>100% Client Ownership:</strong> Domains, DNS, hosting, repositories, and analytics remain titled in the agency’s name.</li>
                <li><strong>Direct Accountability:</strong> Founded and led by {COMPANY.founder} — direct communication from scoping through handoff.</li>
                <li><strong>Plain-HTML Public Records:</strong> Meeting notices, agendas, and minutes linked with permanent URLs rather than trapped in scans.</li>
                <li><strong>Transparent Cost Separation:</strong> One-time implementation clearly separated from recurring services and third-party licensing.</li>
                <li><strong>Interactive Pre-Procurement Demos:</strong> Live commercial estimate and municipal record-search demos available prior to solicitation.</li>
              </ul>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#155eef]">
              Implementation &amp; Acceptance Framework (13-Step Delivery Sequence)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {[
                ['01–02 · Discovery & Content', 'Inventory tasks, legacy pages, roles & retention rules.'],
                ['03–04 · IA & Visual Prototypes', 'Mobile wireframes tested against real resident tasks.'],
                ['05–06 · Build & CMS Roles', 'Staging build, contributor & approver permissions.'],
                ['07–08 · Migration & Redirects', 'Structured imports & legacy URL preservation.'],
                ['09–10 · QA & Accessibility', 'Keyboard, contrast, forms & document review.'],
                ['11–13 · Training, Launch & Transfer', 'Editor guides, DNS cutover, backup test & handoff.'],
              ].map(([title, desc]) => (
                <div key={title} className="rounded border border-[#dce4ef] bg-white p-2.5">
                  <p className="font-bold text-[#040d1a]">{title}</p>
                  <p className="text-[#475d78] mt-0.5">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-[13px]">
              <tbody>
                <tr className="border-b border-[#dce4ef]">
                  <th className="w-1/3 bg-[#f1f5fb] px-3 py-2 text-left font-bold text-[#040d1a]">Legal Entity</th>
                  <td className="px-3 py-2 text-[#2d4059]">{COMPANY.legalName} (South Carolina Limited Liability Company)</td>
                </tr>
                <tr className="border-b border-[#dce4ef]">
                  <th className="bg-[#f1f5fb] px-3 py-2 text-left font-bold text-[#040d1a]">Founder &amp; Principal</th>
                  <td className="px-3 py-2 text-[#2d4059]">{COMPANY.founder} — Direct Engineering &amp; Project Lead</td>
                </tr>
                <tr className="border-b border-[#dce4ef]">
                  <th className="bg-[#f1f5fb] px-3 py-2 text-left font-bold text-[#040d1a]">Headquarters / Service Area</th>
                  <td className="px-3 py-2 text-[#2d4059]">{COMPANY.locationFull} · Serving Upstate SC &amp; nationwide projects by scope</td>
                </tr>
                <tr className="border-b border-[#dce4ef]">
                  <th className="bg-[#f1f5fb] px-3 py-2 text-left font-bold text-[#040d1a]">Accessibility Objective</th>
                  <td className="px-3 py-2 text-[#2d4059]">WCAG 2.2 Level AA engineering baseline with keyboard, contrast, and semantic HTML review</td>
                </tr>
                <tr className="border-b border-[#dce4ef]">
                  <th className="bg-[#f1f5fb] px-3 py-2 text-left font-bold text-[#040d1a]">Solicitation Contact</th>
                  <td className="px-3 py-2 text-[#2d4059]">{COMPANY.email} (public solicitation materials only)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-xs italic text-[#5b6d85]">
            Note: No past public-sector awards are claimed on this statement. Scope-specific references, insurance
            documentation, and formal vendor registration details are furnished promptly in response to authorized
            solicitation requests.
          </p>

          {downloadState === 'error' && (
            <p role="status" className="text-xs font-semibold text-[#b42318]">
              Direct save was blocked by the browser preview frame. Use “Open PDF” or “Print” above, or open the live site URL directly.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
