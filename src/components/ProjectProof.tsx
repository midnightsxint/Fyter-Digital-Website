import { useState } from 'react';
import { ArrowRight, Maximize2 } from 'lucide-react';
import { PUBLISHED_PROJECTS, type ApprovedProject } from '../content/projects';
import { Link } from '../lib/router';

export function ScreenReview({ project }: { project: ApprovedProject }) {
  const [selected, set] = useState(0);
  const [name, alt] = project.images[selected] ?? project.images[0];
  return (
    <figure className="screen-review">
      <div className="screen-rail" role="group" aria-label="Choose a screenshot">
        {project.images.map(([file], i) => (
          <button type="button" key={file} onClick={() => set(i)} aria-pressed={i === selected}>
            {
              (
                {
                  resident: 'Resident',
                  staff: 'Staff',
                  review: 'Review',
                  document: 'Released',
                  estimate: 'Selection',
                  summary: 'Summary',
                  locations: 'Task',
                  reviewed: 'Reviewed',
                  flagship: 'Homepage',
                  compare: 'Packages',
                } as Record<string, string>
              )[file]
            }
          </button>
        ))}
      </div>
      <a className="screen-shot" href={'/work/' + name + '.webp'} aria-label={'Open full screenshot. ' + alt}>
        <img src={'/work/' + name + '.webp'} alt={alt} width="1220" height="780" />
        <span>
          <Maximize2 size={15} aria-hidden="true" /> Full size
        </span>
      </a>
      <figcaption aria-live="polite">{alt}</figcaption>
    </figure>
  );
}
export function CaseGrid({ exclude }: { exclude?: string }) {
  return (
    <div className="case-grid">
      {PUBLISHED_PROJECTS.filter((p) => p.slug !== exclude).map((p) => (
        <article key={p.slug} className="project-card">
          <Link
            to={p.casePath}
            className="project-cover"
            aria-label={'View ' + p.displayName + ' case study'}
          >
            <img
              width={1220}
              height={780}
              loading="lazy"
              src={'/work/' + p.images[0][0] + '.webp'}
              alt={p.images[0][1]}
            />
          </Link>
          <div className="project-copy">
            <p className="proof-kicker">{p.classification}</p>
            <h2>{p.displayName}</h2>
            <p>{p.summary}</p>
            <div className="proof-actions">
              <Link className="case-link" to={p.casePath}>
                View case study <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link className="case-link" to={p.demoPath}>
                {p.demoCtaLabel}
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
