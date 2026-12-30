import { CaseGrid } from '../components/ProjectProof';
import { SITE_MEDIA } from '../config/media';
import { Link } from '../lib/router';

export function WorkPage() {
  const hero = SITE_MEDIA.p99DaylightLaptop;
  return (
    <div className="proof-page">
      <section className="proof-intro">
        <div className="container-fyter">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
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
            <figure className="lg:col-span-5 overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
              <img
                src={hero.src}
                width={hero.width}
                height={hero.height}
                alt={hero.alt}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                className={`aspect-[16/10] w-full object-cover ${hero.objectPosition ?? 'object-center'}`}
              />
              <figcaption className="px-4 py-2 text-[11px] text-[var(--secondary)] border-t border-[var(--hairline)]">
                {hero.note}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
      <section className="container-fyter proof-pad" id="projects" aria-label="Engineering projects">
        <CaseGrid />
      </section>
    </div>
  );
}
