import { useState } from 'react';
import { Link } from '../lib/router';

const checks = [
  [
    'Routing',
    'Who can see a service request?',
    'A resident selects a path light at the bridge. Public Works can assign and resolve the fictional ticket. The clerk cannot read it. No contact details are needed.',
    'alder-request.jpg',
    'Mobile service form with the bridge selected',
  ],
  [
    'Publishing',
    'Who controls the public copy?',
    'An authenticated author saves a private revision. The released notice stays online during review. A different account publishes the approved version. Rolling back creates a new draft.',
    'work/staff.webp',
    'Staff publishing desk and revision controls',
  ],
  [
    'Documents',
    'Can residents read the agenda?',
    'The clerk attaches one of two permitted training PDFs. Staff check the HTML alternative while the download is private. After approval and release, residents can search the text and download the file. General uploads still require scanning and accessibility review.',
    'work/document.webp',
    'Published meeting agenda with HTML and download',
  ],
  [
    'Recovery',
    'What survives a transfer?',
    'We imported synthetic content, checked links and redirects, exported it and repeated the import in a clean copy. All four table checksums matched. A separate encrypted local restore preserved permissions and publishing history. Require a witnessed restore on the selected host.',
    'work/resident.webp',
    'Resident view of the fictional town used in the recovery exercise',
  ],
];
export function EvidenceCenter() {
  const [step, select] = useState(1);
  const [, title, body, image, alt] = checks[step];
  return (
    <section id="evidence" className="evidence-center proof-pad">
      <div className="container-fyter">
        <p className="proof-kicker">Delivery evidence / Alder Crossing</p>
        <h2 className="section-heading">An exercise your evaluation team can repeat</h2>
        <p className="mt-4 max-w-[68ch]">
          Alder Crossing is a fictional town. These results come from our separate local pilot with synthetic
          records. Agency acceptance and production testing remain separate steps.
        </p>
        <dl className="evidence-numbers">
          {[
            ['2,400', 'records migrated'],
            ['600', 'documents in the sample'],
            ['4 of 4', 'table checksums matched'],
          ].map(([value, name]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="proof-split">
          <div>
            <div role="group" aria-label="Choose a pilot check" className="screen-rail rounded-lg">
              {checks.map(([label], i) => (
                <button key={label} type="button" aria-pressed={i === step} onClick={() => select(i)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="case-record mt-4" aria-live="polite">
              <h3 className="text-2xl !mt-0">{title}</h3>
              <p>{body}</p>
              <Link className="case-link mt-4" to="/work/municipal-services">
                Explore the full case study →
              </Link>
            </div>
          </div>
          <a className="evidence-frame" href={'/' + image} aria-label={'Open full screenshot. ' + alt}>
            {checks.map(([, , , src, description], i) => (
              <img key={src} hidden={i !== step} loading="lazy" src={'/' + src} alt={description} />
            ))}
          </a>
        </div>
        <div className="proof-split evidence-video">
          <div>
            <p className="proof-kicker">Training excerpt / 61 seconds</p>
            <h3 className="text-2xl font-bold">Watch the handoff between departments.</h3>
            <p className="mt-4">
              See a resident request reach Public Works, then follow a clerk’s agenda from private review to
              public search. The silent recording includes captions.
            </p>
            <details className="mt-4">
              <summary className="font-semibold cursor-pointer py-3">Read the recording transcript</summary>
              <p>
                0–12 seconds. A resident chooses a service and a landmark in fictional Alder Crossing. A
                receipt names the department.
              </p>
              <p>
                12–28 seconds. Public Works sees its own queue, assigns the request and records its
                resolution. Staff can review it for retention.
              </p>
              <p>
                28–45 seconds. A clerk with separate permissions attaches an approved training PDF, checks the
                HTML and confirms the private download is blocked.
              </p>
              <p>
                45–61 seconds. A reviewer checks meaning and reading order. A publisher releases the approved
                revision. Resident search now finds the agenda, its HTML and PDF.
              </p>
            </details>
          </div>
          <video
            controls
            preload="none"
            playsInline
            poster="/work/review.webp"
            width="1280"
            height="720"
            aria-label="Alder Crossing staff training excerpt"
          >
            <source src="/work/town.mp4" type="video/mp4" />
            <track default kind="captions" label="English" srcLang="en" src="/work/town.vtt" />
          </video>
        </div>
        <div className="proof-actions">
          <Link className="btn-primary" to="/contact?division=government&intent=procurement">
            Request an agency presentation
          </Link>
          <Link className="case-link" to="/demo/municipal">
            Try the resident site
          </Link>
          <Link className="case-link" to="/demo/municipal?view=publishing">
            Try the staff simulation
          </Link>
          <a className="case-link" href="#implementation">
            Review delivery steps ↓
          </a>
        </div>
      </div>
    </section>
  );
}
