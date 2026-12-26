import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Landmark,
  Layers,
  BriefcaseBusiness,
} from 'lucide-react';
import { DirectContact } from '../components/DirectContact';
import { SectionRule, FigureCaption } from '../components/EditorialPrimitives';
import { HeroInteractiveExample } from '../components/HeroInteractiveExample';
import {
  FailoverStressTest,
  LiveNodePulse,
  SiteTeardownSimulator,
  GlassLoupeFrame,
} from '../components/SensoryWidgets';
import { COMPANY } from '../config/company';
import { SITE_MEDIA } from '../config/media';
import { HOME_FAQS } from '../content/faqs';
import { Link } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';
import { PUBLISHED_PROJECTS } from '../content/projects';
const divisions = [
  {
    name: 'Commercial',
    path: '/commercial',
    icon: BriefcaseBusiness,
    photo: SITE_MEDIA.commercialShowcase,
    brief: 'Websites that win new work',
    detail:
      'Guide a homeowner from the first question to a complete estimate request. Change an answer and see the summary update.',
    proof: 'Service estimate',
    capture: 'estimate',
  },
  {
    name: 'Government',
    path: '/government',
    icon: Landmark,
    photo: SITE_MEDIA.municipalCivic,
    brief: 'Public services and publishing',
    detail:
      'Find a meeting record as a resident. Then follow a clerk’s revision through review, approval and release in a fictional town.',
    proof: 'Alder Crossing',
    capture: 'resident',
  },
  {
    name: 'Enterprise',
    path: '/enterprise',
    icon: Layers,
    photo: SITE_MEDIA.enterpriseNetwork,
    brief: 'ONE HOUSE for multiple locations',
    detail:
      'Switch between three fictional stores, flag an outdated display and mark a location reviewed in the owner concept.',
    proof: 'ONE HOUSE',
    capture: 'locations',
  },
];
function ProjectShowcase() {
  const [active, pick] = useState(1);
  const d = divisions[active],
    p = PUBLISHED_PROJECTS[active];
  return (
    <section id="try-the-work" className="home-proof proof-pad">
      <div className="container-fyter">
        <div className="proof-split">
          <div>
            <p className="proof-kicker">Selected work &nbsp; / &nbsp; Interactive demonstrations</p>
            <h2 className="section-heading">See the system in use.</h2>
            <div className="proof-picker" role="group" aria-label="Choose a demonstration">
              {divisions.map(({ name }, i) => (
                <button key={name} type="button" aria-pressed={i === active} onClick={() => pick(i)}>
                  {name}
                </button>
              ))}
            </div>
            <div aria-live="polite" className="home-describe">
              <h3>{d.proof}</h3>
              <p>{d.detail}</p>
            </div>
            <div className="proof-actions">
              <Link to={p.demoPath} className="btn-primary">
                Try the demo <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link className="case-link" to={p.casePath}>
                Read the case study
              </Link>
            </div>
          </div>
          <div className="proof-visual">
            <Link to={p.casePath} aria-label={'Inspect ' + d.proof + ' case study'}>
              <img
                width="1200"
                height="750"
                loading="lazy"
                src={'/work/' + d.capture + '.webp'}
                alt={p.images[0][1]}
              />
            </Link>
            <span>
              {d.name} &nbsp; / &nbsp; {active === 1 ? 'Local pilot screenshot' : 'Browser demonstration'}
            </span>
          </div>
        </div>
        <div className="proof-line">
          <p>See how we built and tested FYTER Digital itself.</p>
          <Link className="case-link" to="/work/fyter-digital">
            Our website engineering <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
export function HomePage() {
  const { themeMode, playToggle, triggerHaptic, setDossierOpen } = useSensory();
  const [studio, showStudio] = useState(false);
  const [scene, select] = useState(0);
  const d = divisions[scene];
  const photo =
    themeMode === 'greenville-twilight' && scene === 0
      ? SITE_MEDIA.greenvilleBridge
      : themeMode === 'blue-ridge' && scene === 0
        ? SITE_MEDIA.blueRidgeMountains
        : d.photo;
  return (
    <div className="fy-home">
      <section className="fy-cover" aria-label="FYTER Digital">
        <div className="cover-body">
          <img
            key={photo.src}
            className="cover-photo"
            src={photo.src}
            srcSet={
              photo === SITE_MEDIA.commercialShowcase
                ? `/src/assets/images/commercial-mobile.webp 828w, ${photo.src} 1376w`
                : undefined
            }
            sizes="(max-width: 700px) 100vw, (max-width: 1023px) 1100px, 85vw"
            width={1600}
            height={900}
            alt=""
            fetchPriority="high"
          />
          <div className="cover-shade" />
          <div className="container-fyter cover-inner">
            <div className="cover-copy">
              <p className="cover-label">
                FYTER Digital <span /> Greenville, SC
              </p>
              <h1>
                Engineered for
                <br /> Business.
                <br />
                <span>
                  Built for
                  <br className="cover-wrap" /> Communities.
                </span>
              </h1>
              <p className="cover-lead">
                We engineer websites and digital infrastructure for businesses, governments and multi-location teams nationwide.
              </p>
              <div className="cover-actions">
                <Link to="/proposal">
                  Request a Proposal <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link to="/#try-the-work">Explore demos</Link>
              </div>
            </div>
            <Link className="scene-demo" to={PUBLISHED_PROJECTS[scene].demoPath}>
              <img fetchPriority="low" src={'/work/'+d.capture+'.webp'} width={120} height={75} alt="" />
              <span><small>Try the demo</small>{d.proof}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <div className="scene-controls" role="group" aria-label="Featured division">
              <Link to={d.path} aria-live="polite">
                <span>0{scene + 1} / 03</span> {d.name} <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <button type="button" aria-label="Previous division" onClick={() => select((scene + 2) % 3)}>
                <ChevronLeft size={19} />
              </button>
              <button type="button" aria-label="Next division" onClick={() => select((scene + 1) % 3)}>
                <ChevronRight size={19} />
              </button>
            </div>
          </div>
        </div>
        <nav aria-label="Explore divisions" className="division-index" id="audiences">
          <div className="container-fyter">
            {divisions.map(({ name, path, brief, icon: Icon }, i) => (
              <Link to={path} key={name} data-current={i === scene}>
                <Icon className="division-symbol" strokeWidth={1.55} size={28} aria-hidden="true" />
                <span>
                  <strong>{name}</strong>
                  <small>{brief}</small>
                </span>
                <ArrowRight size={19} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </nav>
      </section>
      <ProjectShowcase />
      <section className="on-dark bg-[var(--ink)] text-white proof-pad" id="after-the-click">
        <div className="container-fyter proof-split">
          <div className="space-y-4">
            <FigureCaption figure="Practice" label="A working example" tone="dark" />
            <h2 className="section-heading">What happens after the first click?</h2>
            <p className="text-[#c9d8ee] text-lg leading-relaxed">
              Try selecting a repair or searching for a public record. We start with the task and work back to
              the forms, staff tools and infrastructure it needs.
            </p>
            <div className="flex gap-x-6 flex-wrap">
              <Link to="/pricing" className="case-link">
                Compare packages
              </Link>
              <Link to="/government/procurement" className="case-link">
                Agency evaluation guide
              </Link>
            </div>
          </div>
          <HeroInteractiveExample />
        </div>
      </section>
      <section id="process-and-ownership" className="proof-pad bg-white text-[var(--text)]">
        <div className="container-fyter">
          <p className="proof-kicker">Working together</p>
          <h2 className="section-heading">From a first call to a site you control.</h2>
          <div className="case-facts mt-9">
            <div>
              <h3>01 &nbsp; Define the work</h3>
              <p>
                Bring a current URL or a rough brief. We identify the audience, the content to keep and the
                people who will manage it.
              </p>
              <Link to="/audit" className="case-link">
                Request an audit →
              </Link>
            </div>
            <div>
              <h3>02 &nbsp; Test a real task</h3>
              <p>
                Review a working path on desktop and mobile before approving the full build. Check the forms,
                accessibility and handoff.
              </p>
              <Link to="/process" className="case-link">
                See our process →
              </Link>
            </div>
            <div>
              <h3>03 &nbsp; Plan for ownership</h3>
              <p>
                Agree on access, training, backups and maintenance. We separate ongoing service costs from the
                initial project.
              </p>
              <Link to="/services/hosting" className="case-link">
                Explore care options →
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="on-dark bg-[var(--ink)] text-white">
        <details className="container-fyter tech-extras" onToggle={(e) => showStudio(e.currentTarget.open)}>
          <summary>
            Explore the engineering studio <span>Illustrative tools and recovery exercises</span>
          </summary>
          {studio && (
            <div className="space-y-7 pb-10">
              <LiveNodePulse />
              <FailoverStressTest />
              <SiteTeardownSimulator />
              <GlassLoupeFrame
                src={SITE_MEDIA.enterpriseNetwork.src}
                alt={SITE_MEDIA.enterpriseNetwork.alt}
                aspectClass="aspect-[16/5]"
              />
            </div>
          )}
        </details>
      </section>
      <SectionRule id="faq" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <FigureCaption figure="FAQ" label="Common questions" className="mb-3" />
              <h2 className="section-heading text-[var(--text)]">Before you write in.</h2>
            </div>
            <div className="lg:col-span-8 divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
              {HOME_FAQS.map((item) => (
                <details key={item.id} className="group py-5">
                  <summary
                    onClick={() => {
                      playToggle(0);
                      triggerHaptic('select');
                    }}
                    className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-left text-lg font-semibold text-[var(--text)] hover:text-[var(--primary)]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 text-[var(--primary)] transition-transform duration-150 group-open:rotate-180"
                    />
                  </summary>
                  <div className="pt-3 pr-8 text-[var(--secondary)] prose-measure space-y-2 leading-relaxed">
                    <p>{item.answer}</p>
                    {item.link && (
                      <Link to={item.link.path} className="inline-link text-sm font-semibold">
                        {item.link.label}
                      </Link>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </SectionRule>

      {/* 12 Final call to action — Bold obsidian + electric blue closing frame with authentic logo */}
      <section className="on-dark relative overflow-hidden bg-[var(--ink)] py-16 md:py-24 border-t border-[var(--ink-border)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid-texture-dark opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(21,94,239,0.28),transparent_60%)]"
        />
        <div className="container-fyter relative z-10">
          <div className="surface-dark rounded-2xl p-8 md:p-12 lg:p-14 border-[#2b4d7c]">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-5">
                <img
                  src={COMPANY.logo.src}
                  alt={COMPANY.logo.alt}
                  width={150}
                  height={50}
                  loading="lazy"
                  className="block h-11 w-auto object-contain"
                  style={{
                    aspectRatio: '3 / 1',
                    mixBlendMode: 'lighten',
                    maskImage: 'radial-gradient(ellipse 92% 84% at 50% 50%, #000 62%, transparent 100%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 92% 84% at 50% 50%, #000 62%, transparent 100%)',
                  }}
                />
                <FigureCaption figure="12" label="Next step" tone="dark" />
                <h2 className="page-display text-white">What should someone be able to do on your site?</h2>
                <p className="text-sm text-[#c4d5eb] pt-1">
                  Greenville &amp; Upstate South Carolina · Available nationwide by scope ·{' '}
                  <DirectContact className="inline-link-dark" />
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link to="/proposal" className="btn-on-dark">
                    Request a Proposal
                  </Link>
                  <Link to="/audit" className="btn-ghost-dark">
                    Get a Free Website Audit
                  </Link>
                  {COMPANY.calendarUrl && (
                    <a
                      href={COMPANY.calendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost-dark"
                    >
                      Book a 15-Min Discovery Call
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setDossierOpen(true)}
                    className="btn-ghost-dark gap-1.5 text-sm"
                  >
                    <FileText size={15} aria-hidden="true" />
                    <span>Preview Spec Sheet</span>
                  </button>
                </div>
              </div>
              <div className="hidden md:block lg:col-span-5">
                <figure className="overflow-hidden rounded-xl border border-[#2b4d7c] bg-[#040d1a]">
                  <img
                    src={SITE_MEDIA.deviceShowcase.src}
                    alt={SITE_MEDIA.deviceShowcase.alt}
                    width={960}
                    height={540}
                    loading="lazy"
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <figcaption className="px-4 py-2.5 text-[11px] font-mono uppercase tracking-[0.05em] text-[#9ec5ff] border-t border-[#1e385c]">
                    Responsive delivery · Desktop, tablet &amp; mobile
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
