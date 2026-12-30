import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getPublishedProject, PUBLISHED_PROJECTS } from '../content/projects';
import { Link } from '../lib/router';
import { ScreenReview } from '../components/ProjectProof';
import { MunicipalSearchPreviewWidget, ServiceEstimatePreviewWidget } from '../components/DemoWidgets';
import { NotFoundPage } from './NotFoundPage';

export function WorkCasePage({ slug }: { slug: string }) {
  const p = getPublishedProject(slug);
  if (!p) return <NotFoundPage />;
  const next = PUBLISHED_PROJECTS[(PUBLISHED_PROJECTS.indexOf(p) + 1) % PUBLISHED_PROJECTS.length];
  return (
    <div className="proof-page">
      <section className="proof-intro">
        <div className="container-fyter proof-split">
          <div>
            <Link className="case-link mb-6" to="/work">
              <ArrowLeft size={16} aria-hidden="true" /> All projects
            </Link>
            <p className="proof-kicker">{p.classification}</p>
            <h1>{p.headline}</h1>
            <p>{p.summary}</p>
            <div className="proof-actions">
              <Link to={p.demoPath} className="btn-primary">
                {p.demoCtaLabel} <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <a className="case-link" href="#results">
                What we tested
              </a>
            </div>
          </div>
          <ScreenReview key={p.slug} project={p} />
        </div>
      </section>
      <section className="container-fyter proof-pad">
        <div className="case-facts">
          {[
            ['Objective', p.objective],
            ['Challenge', p.challenge],
            ['Engineering', p.fyterContribution],
          ].map(([k, v]) => (
            <div key={k}>
              <h2>{k}</h2>
              <p>{v}</p>
            </div>
          ))}
        </div>
        <div className="proof-split case-results" id="results">
          <div>
            <p className="proof-kicker">Functionality</p>
            <h2 className="section-heading">Inside the workflow</h2>
            <ul>
              {p.functionality.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <p>{p.implementation}</p>
          </div>
          <div className="case-record">
            <p className="proof-kicker">FYTER engineering review · Dec 25, 2026</p>
            <h2>Observed behavior</h2>
            <p>{p.observed}</p>
            <h3>Limits of the exercise</h3>
            <p>{p.boundary}</p>
          </div>
        </div>
        <div className="case-try" id="try">
          <h2>Try it yourself</h2>
          <p>{p.tryPrompt}</p>
          {p.division === 'Commercial' && <ServiceEstimatePreviewWidget />}
          {p.division === 'Government' && <MunicipalSearchPreviewWidget />}
          <div className="proof-actions">
            <Link className="btn-primary" to={p.demoPath}>
              {p.demoCtaLabel}
            </Link>
            <Link className="case-link" to={p.next[0]}>
              {p.next[1]} <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <Link className="case-link mt-8" to={next.casePath}>
          Next project · {next.displayName} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
