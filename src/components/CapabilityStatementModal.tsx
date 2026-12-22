import { useDialog } from '../lib/useDialog';
import { Statement } from './Statement';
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
  const dialogRef = useDialog(open);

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
        ref={dialogRef}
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

          <div className="flex flex-wrap items-center gap-2">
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
                    ? 'Download started'
                    : 'Download PDF'}
              </span>
            </button>
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#365a8d] px-3 py-1.5 text-xs font-semibold text-[#d6e4f7] hover:border-[#60a5fa] hover:text-white whitespace-nowrap"
            >
              <ExternalLink size={13} aria-hidden="true" />
              <span>Open PDF</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#365a8d] px-3 py-1.5 text-xs font-semibold text-[#d6e4f7] hover:border-[#60a5fa] hover:text-white cursor-pointer whitespace-nowrap"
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

        <div className="overflow-y-auto bg-white">
          <Statement />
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
