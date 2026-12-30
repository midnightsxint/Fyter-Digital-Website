import { useState } from 'react';
import { Link } from '../lib/router';

interface EvidenceCheck {
  id: string;
  label: string;
  evaluatorQuestion: string;
  exercised: string;
  environment: string;
  limitation: string;
  nextVerification: string;
  image: string;
  alt: string;
}

const EVIDENCE_CHECKS: readonly EvidenceCheck[] = [
  {
    id: 'routing',
    label: 'Routing',
    evaluatorQuestion: 'Who can see a submitted resident service request?',
    exercised:
      'A resident selects a path light at the bridge in fictional Alder Crossing. Public Works can assign and resolve the ticket while the clerk account cannot open it.',
    environment: 'Separate local pilot backend with role-scoped synthetic accounts (no personal contact data stored).',
    limitation:
      'Does not represent a live 311 deployment, SMS dispatch or external agency ticketing integration.',
    nextVerification:
      'Confirm your department routing rules, retention schedule and non-digital phone/counter fallback in written scope.',
    image: 'alder-request.jpg',
    alt: 'Mobile service request form showing a fictional bridge light selection in Alder Crossing',
  },
  {
    id: 'publishing',
    label: 'Publishing',
    evaluatorQuestion: 'Who controls when revised public copy goes live?',
    exercised:
      'An authenticated author saves a private revision while the published notice stays online. A separate account reviews and releases the approved version. Restoring an older version creates a private draft.',
    environment: 'Separate local pilot backend exercising draft, review and publish roles.',
    limitation:
      'Watching the captioned recording below demonstrates the workflow sequence—it is not backend role-enforcement verification by itself.',
    nextVerification:
      'Verify least-privilege role enforcement directly on your agency staging environment before launch.',
    image: 'work/staff.webp',
    alt: 'Staff publishing desk showing draft, review and publication controls in fictional Alder Crossing',
  },
  {
    id: 'documents',
    label: 'Documents',
    evaluatorQuestion: 'Can residents read an agenda without being blocked by a scanned PDF?',
    exercised:
      'The clerk attaches a permitted training PDF. Staff verify the HTML alternative while the download stays private; after release, resident search returns both HTML and PDF.',
    environment: 'Local pilot document workflow with controlled sample files.',
    limitation:
      'General legacy archives and scanned PDFs still require individual accessibility review and remediation—no blanket claim is made.',
    nextVerification:
      'Select representative agendas, budgets and forms for joint keyboard and screen-reader testing.',
    image: 'work/document.webp',
    alt: 'Published fictional meeting agenda displaying both HTML text and companion download link',
  },
  {
    id: 'recovery',
    label: 'Recovery',
    evaluatorQuestion: 'What survives a platform export or restore exercise?',
    exercised:
      'Synthetic records were exported, reimported into a clean local copy, and checked alongside links, redirects and an encrypted local restore test.',
    environment: 'Isolated local development environment using synthetic fictional data only.',
    limitation:
      'Not a production SLA, cloud disaster-recovery guarantee or third-party host failover test.',
    nextVerification:
      'Require a witnessed restore on your selected production host with agreed recovery objectives before acceptance.',
    image: 'work/resident.webp',
    alt: 'Resident directory view of fictional Alder Crossing used during the local export and restore check',
  },
] as const;

export function EvidenceCenter() {
  const [step, setStep] = useState(1);
  const active = EVIDENCE_CHECKS[step];

  return (
    <section id="evidence" className="evidence-center proof-pad border-b border-[var(--hairline)] bg-[var(--paper)] text-[var(--text)]">
      <div className="container-fyter space-y-8">
        <div className="max-w-3xl space-y-2">
          <p className="figure-label text-[var(--primary-text)]">Delivery evidence / Alder Crossing (fictional)</p>
          <h2 className="section-heading text-[var(--text)]">An exercise your evaluation team can repeat</h2>
          <p className="text-[var(--secondary)] leading-relaxed">
            Alder Crossing is a fictional town. Each check below separates what was exercised locally with synthetic
            records, what its limitation is, and what still requires verification on your agency’s chosen host.
          </p>
        </div>

        {/* Screen interactive tabs */}
        <div className="evidence-screen-only grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6 space-y-4">
            <div role="group" aria-label="Choose a pilot check" className="flex flex-wrap gap-2">
              {EVIDENCE_CHECKS.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={i === step}
                  onClick={() => setStep(i)}
                  className={`min-h-[42px] rounded-md border px-4 text-sm font-semibold cursor-pointer ${
                    i === step
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                      : 'border-[var(--hairline)] bg-[var(--card-surface)] text-[var(--text)] hover:border-[var(--primary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <article
              aria-live="polite"
              className="rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)] p-5 sm:p-6 space-y-4 text-sm"
            >
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--primary-text)]">
                  Evaluator question · {active.label}
                </p>
                <h3 className="text-xl font-bold text-[var(--text)] mt-1">{active.evaluatorQuestion}</h3>
              </div>

              <dl className="space-y-3 border-t border-[var(--hairline)] pt-4">
                <div>
                  <dt className="font-semibold text-[var(--text)]">What was exercised</dt>
                  <dd className="text-[var(--secondary)] leading-relaxed mt-0.5">{active.exercised}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--text)]">Environment</dt>
                  <dd className="text-[var(--secondary)] leading-relaxed mt-0.5">{active.environment}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--text)]">Limitation</dt>
                  <dd className="text-[var(--secondary)] leading-relaxed mt-0.5">{active.limitation}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--text)]">Next verification</dt>
                  <dd className="text-[var(--secondary)] leading-relaxed mt-0.5">{active.nextVerification}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[var(--hairline)]">
                <a href={'/' + active.image} className="inline-link font-semibold">
                  Open full-size still
                </a>
                <Link className="inline-link font-semibold" to="/work/municipal-services">
                  Explore municipal case study →
                </Link>
              </div>
            </article>
          </div>

          <figure className="lg:col-span-6 overflow-hidden rounded-xl bg-transparent">
            <a
              href={'/' + active.image}
              aria-label={'Open full screenshot: ' + active.alt}
              className="block overflow-hidden rounded-xl shadow-[0_18px_42px_-28px_rgba(7,27,58,0.3)]"
            >
              <img
                src={'/' + active.image}
                alt={active.alt}
                width={1200}
                height={750}
                decoding="async"
                className="w-full h-auto object-cover object-top"
              />
            </a>
            <figcaption className="pt-2.5 text-xs text-[var(--secondary)]">
              Still · {active.label} — Fictional Alder Crossing synthetic local pilot.
            </figcaption>
          </figure>
        </div>

        {/* Print-only expanded view showing ALL 4 evidence checks */}
        <div className="evidence-print-all hidden space-y-4">
          {EVIDENCE_CHECKS.map((item) => (
            <article key={item.id} className="border border-black p-4 space-y-1.5 print-break-inside-avoid text-sm">
              <p className="font-mono text-xs uppercase">{item.label}</p>
              <h3 className="text-base font-bold">{item.evaluatorQuestion}</h3>
              <p><strong>What was exercised:</strong> {item.exercised}</p>
              <p><strong>Environment:</strong> {item.environment}</p>
              <p><strong>Limitation:</strong> {item.limitation}</p>
              <p><strong>Next verification:</strong> {item.nextVerification}</p>
              <p className="text-xs">Still reference: /{item.image}</p>
            </article>
          ))}
        </div>

        {/* Captioned recording excerpt — explicitly distinct from backend role-enforcement testing */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start pt-6 border-t border-[var(--hairline)] evidence-video">
          <div className="lg:col-span-6 space-y-3">
            <p className="figure-label text-[var(--primary-text)]">Training excerpt / 61 seconds · Captioned</p>
            <h3 className="text-2xl font-bold text-[var(--text)]">Watch the handoff between departments.</h3>
            <p className="text-sm sm:text-base text-[var(--secondary)] leading-relaxed">
              Follow a fictional resident request to Public Works, then trace a clerk’s agenda from private review to
              public search. The silent recording includes English captions.
            </p>
            <p className="rounded-md border border-[var(--hairline)] bg-[var(--wash)] px-3.5 py-2.5 text-xs text-[var(--secondary)] leading-relaxed">
              <strong className="text-[var(--text)]">Verification distinction:</strong> Reviewing this captioned
              recording shows the intended staff workflow—it does <em>not</em> replace live backend role-enforcement
              verification inside your pilot or staging environment.
            </p>
            <details className="rounded-md border border-[var(--hairline)] bg-[var(--card-surface)] px-4 py-2 text-sm">
              <summary className="font-semibold cursor-pointer py-2 text-[var(--text)]">
                Read the recording transcript
              </summary>
              <div className="space-y-2 pb-3 text-[var(--secondary)] leading-relaxed">
                <p>
                  0–12 seconds. A resident chooses a service and a landmark in fictional Alder Crossing. A receipt
                  names the department.
                </p>
                <p>
                  12–28 seconds. Public Works sees its own queue, assigns the request and records its resolution.
                  Staff can review it for retention.
                </p>
                <p>
                  28–45 seconds. A clerk with separate permissions attaches an approved training PDF, checks the HTML
                  and confirms the private download is blocked.
                </p>
                <p>
                  45–61 seconds. A reviewer checks meaning and reading order. A publisher releases the approved
                  revision. Resident search now finds the agenda, its HTML and PDF.
                </p>
              </div>
            </details>
          </div>
          <div className="lg:col-span-6">
            <video
              controls
              preload="none"
              playsInline
              poster="/work/review.webp"
              width={1280}
              height={720}
              aria-label="Alder Crossing staff training excerpt"
              className="w-full rounded-xl border border-[var(--hairline)] bg-[#071426]"
            >
              <source src="/work/town.mp4" type="video/mp4" />
              <track default kind="captions" label="English" srcLang="en" src="/work/town.vtt" />
            </video>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2 no-print">
          <Link className="btn-primary" to="/contact?division=government&intent=procurement">
            Request an agency presentation
          </Link>
          <Link className="inline-link font-semibold text-sm" to="/demo/municipal">
            Try the resident site
          </Link>
          <Link className="inline-link font-semibold text-sm" to="/demo/municipal?view=publishing">
            Try the staff simulation
          </Link>
          <a className="inline-link font-semibold text-sm" href="#implementation">
            Review all 13 stages ↓
          </a>
        </div>
      </div>
    </section>
  );
}
