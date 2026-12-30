import { CaseGrid } from '../components/ProjectProof';
import { Link } from '../lib/router';

export function WorkPage() {
  return (
    <div className="proof-page">
      <section className="proof-intro">
        <div className="container-fyter">
          <p className="proof-kicker">Portfolio &nbsp; / &nbsp; FYTER Digital</p>
          <h1>See how the work holds up.</h1>
          <p>
            Try a customer journey, inspect a publishing decision or follow a request through our own site.
            These are original demonstrations and internal projects.
          </p>
          <nav aria-label="Browse work" className="proof-actions">
            <a className="case-link" href="#projects">
              Explore four projects ↓
            </a>
            <Link className="case-link" to="/government/procurement#evidence">
              Municipal evidence
            </Link>
          </nav>
        </div>
      </section>
      <section className="container-fyter proof-pad" id="projects" aria-label="Engineering projects">
        <CaseGrid />
      </section>
    </div>
  );
}
