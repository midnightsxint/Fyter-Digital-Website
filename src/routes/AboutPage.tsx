import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DirectContact } from '../components/DirectContact';
import { DarkPageHero, DarkSectionRule, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { StandardsSeals } from '../components/StandardsSeals';
import { COMPANY } from '../config/company';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { Link } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';

const MAT_TO_CRAFT_PRINCIPLES = [
  {
    number: '01',
    title: 'Fundamentals before flash',
    detail:
      'In Jiu-Jitsu, base and posture precede every advanced movement. On the web, we hold the same order: clean architecture, fast load times, clear content, and accessibility before decoration.',
  },
  {
    number: '02',
    title: 'Composure under pressure',
    detail:
      'High-stakes launches, public meeting schedules, and live migrations reward steady judgment. We rehearse rollbacks, verify backups, and communicate calmly before a single switch is flipped.',
  },
  {
    number: '03',
    title: 'Honesty in every round',
    detail:
      'The mat exposes shortcuts immediately. We document what is verified today, separate third-party scopes transparently, and refuse inflated metrics, fabricated reviews, or lock-in contracts.',
  },
  {
    number: '04',
    title: 'Leave your partner stronger',
    detail:
      'Good training partners elevate the whole room. Every engagement ends with documented access, practical staff training, and full client ownership of domains, repositories, and published content.',
  },
] as const;

const PRACTICE_AREAS = [
  {
    label: 'Commercial',
    title: 'Websites built to win work',
    detail:
      'Clear service architecture, fast inquiry paths, and mobile-first reliability for local and regional businesses that depend on trust at first glance.',
    to: '/commercial',
    linkLabel: 'Explore Commercial',
    media: SITE_MEDIA.commercialShowcase,
  },
  {
    label: 'Government',
    title: 'Civic portals residents rely on',
    detail:
      'Accessible public records, structured publishing approvals, and clear ownership designed around municipal clerks, councils, and ADA Title II obligations.',
    to: '/government',
    linkLabel: 'Explore Government',
    media: SITE_MEDIA.municipalCivic,
  },
  {
    label: 'Enterprise',
    title: 'Unified systems at scale',
    detail:
      'Consistent governance, shared templates, and clean multi-location infrastructure so leadership can oversee growth without losing local clarity.',
    to: '/enterprise',
    linkLabel: 'Explore Enterprise',
    media: SITE_MEDIA.enterpriseNetwork,
  },
] as const;

const CO_FOUNDER_PROFILES = [
  {
    initials: 'MB',
    name: 'Michael Bardsley',
    role: 'Co-Founder · Greenville, SC',
    summary:
      'Co-founded FYTER Digital LLC to bridge the public website people experience with the operational workflows teams rely on every day—from commercial estimate intake to municipal clerk publishing.',
    focus: 'Digital infrastructure · Client delivery · Public sector workflows',
  },
  {
    initials: 'SD',
    name: 'Stefan Dann',
    role: 'Co-Founder · Greenville, SC',
    summary:
      'Met Michael through Brazilian Jiu-Jitsu and co-founded FYTER Digital LLC around the discipline they share on the mats: steady execution, candid communication, and work built to hold up under real use.',
    focus: 'Partnership strategy · Operational standards · Client stewardship',
  },
] as const;

export function AboutPage() {
  const meta = findRoute('/about');
  const { themeMode, setThemeMode, playToggle, triggerHaptic } = useSensory();

  const heroMedia =
    themeMode === 'greenville-twilight'
      ? SITE_MEDIA.greenvilleBridge
      : themeMode === 'retro-house'
        ? SITE_MEDIA.deepHouseStudio
        : themeMode === 'blue-ridge'
          ? SITE_MEDIA.blueRidgeMountains
          : SITE_MEDIA.foundersStrategyTable;

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="About"
        label={COMPANY.locationFull}
        title="Built in Greenville. Disciplined by practice."
        description={`Michael Bardsley and Stefan Dann met through Brazilian Jiu-Jitsu and co-founded ${COMPANY.legalName} to bring composure, clarity, and accountable engineering to businesses, towns, and multi-location teams nationwide.`}
        media={heroMedia}
        aside={
          <div className="surface-dark rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-3" aria-hidden="true">
              {COMPANY.coFounders.map((person) => (
                <div
                  key={person.initials}
                  className="founder-mark !w-16 !text-2xl shrink-0"
                >
                  {person.initials}
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              <p className="figure-label-dark">Co-Founders · {COMPANY.legalName}</p>
              <h2 className="text-white text-2xl sm:text-[1.75rem] font-bold leading-tight tracking-tight">
                {COMPANY.founder}
              </h2>
            </div>
            <p className="text-sm sm:text-[0.95rem] text-[#cad9ec] leading-relaxed">
              Every project is scoped, built, and supported directly by the people whose names are on the door—no
              layer of account handoffs between your brief and the finished work.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link className="btn-on-dark" to="/contact?intent=consultation">
                Speak with the co-founders
              </Link>
            </div>
          </div>
        }
      />

      {/* 01 — Origin Story & Martial Arts Roots */}
      <DarkSectionRule id="story" className="bg-[var(--ink)]">
        <div className="container-fyter space-y-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <FigureCaption figure="01" label="Origin story" tone="dark" />
              <h2 className="section-heading text-white [text-wrap:balance]">
                Two training partners. One operating standard.
              </h2>
              <div className="space-y-4 text-[1.03125rem] leading-[1.7] text-[#dce7f6] max-w-[60ch]">
                <p>
                  {COMPANY.brandName} did not begin inside a boardroom or an agency pitch deck. It began on the mats.
                  Michael Bardsley and Stefan Dann met through Brazilian Jiu-Jitsu—an environment that rewards
                  preparation, humility, and calm problem-solving, and strips away pretense the moment pressure arrives.
                </p>
                <p>
                  As they trained side by side, a shared conviction carried straight into their work: too many local
                  businesses and public institutions are handed bloated retainers, fragile templates, and slow support
                  queues when what they actually need is a dependable partner who respects their time and finishes the job.
                </p>
                <p>
                  They co-founded {COMPANY.legalName} in Greenville, South Carolina to operate by the same code they
                  practice in martial arts—master the fundamentals, communicate plainly, stay composed when stakes are
                  high, and leave every organization stronger and more self-sufficient than when they started.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/process" className="btn-on-dark">
                  See how we work
                </Link>
                <Link to="/proposal" className="btn-ghost-dark">
                  Request a proposal
                </Link>
              </div>
            </div>

            <figure className="lg:col-span-6 flex flex-col overflow-hidden rounded-xl border border-[var(--ink-border-bright)]/55 bg-[var(--ink-surface)]">
              <div
                className="relative flex-1 min-h-[280px] overflow-hidden"
                style={{ backgroundColor: SITE_MEDIA.bjjDisciplineMats.fallbackBg }}
              >
                <img
                  src={SITE_MEDIA.bjjDisciplineMats.src}
                  alt={SITE_MEDIA.bjjDisciplineMats.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ink-border)] px-5 py-3.5 text-xs text-[#c5d6ec]">
                <span className="font-semibold text-white">The standard starts on the mat</span>
                <span className="font-mono tracking-[0.04em] text-[#a9c3e2]">
                  Discipline · Composure · Respect
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </DarkSectionRule>

      {/* 02 — From the Mat to Engineering Craft */}
      <SectionRule id="standard" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <figure className="lg:col-span-5 flex flex-col overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]">
              <div
                className="relative flex-1 min-h-[280px] overflow-hidden"
                style={{ backgroundColor: SITE_MEDIA.bjjCraftDetail.fallbackBg }}
              >
                <img
                  src={SITE_MEDIA.bjjCraftDetail.src}
                  alt={SITE_MEDIA.bjjCraftDetail.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] px-5 py-3.5 text-xs text-[var(--secondary)]">
                <span className="font-semibold text-[var(--text)]">Mat discipline meets engineering craft</span>
                <span className="font-mono tracking-[0.04em]">Greenville, SC</span>
              </figcaption>
            </figure>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-7">
              <div className="space-y-3">
                <FigureCaption figure="02" label="Our operating standard" />
                <h2 className="section-heading text-[var(--text)] [text-wrap:balance]">
                  What Jiu-Jitsu teaches us about building reliable software.
                </h2>
                <p className="text-[1.03125rem] leading-[1.65] text-[var(--secondary)] max-w-[62ch]">
                  Martial arts is not decoration in our story—it is the operating discipline behind every discovery
                  call, content structure, accessibility check, and launch rehearsal we run.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
                {MAT_TO_CRAFT_PRINCIPLES.map((item) => (
                  <article key={item.number} className="border-t border-[var(--hairline)] pt-4 space-y-2">
                    <p className="font-mono text-xs tabular-nums tracking-[0.06em] text-[var(--primary-text)]">
                      {item.number}
                    </p>
                    <h3 className="text-base font-bold text-[var(--text)] leading-snug">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-[var(--secondary)]">{item.detail}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--ink-border-bright)]/60 bg-[var(--ink)] p-7 sm:p-9 text-white">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2.5 max-w-[62ch]">
                <p className="figure-label-dark">Operating mantra · Every engagement</p>
                <p className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                  “There is no tomorrow.”
                </p>
                <p className="text-sm sm:text-[0.97rem] leading-relaxed text-[#d4e2f5]">
                  Today is a gift—the one chance to show up prepared, treat every client and resident with genuine
                  respect, and deliver stronger work than we did yesterday. We bring that mindset to every call,
                  commit, and launch.
                </p>
              </div>
              <div className="shrink-0 lg:text-right border-t border-white/15 pt-4 lg:border-t-0 lg:pt-0 space-y-1">
                <p className="text-sm font-semibold text-white">{COMPANY.founder}</p>
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#a6ceff]">
                  Co-Founders · {COMPANY.locationShort}
                </p>
              </div>
            </div>
          </div>
        </div>
      </SectionRule>

      {/* 03 — Leadership / Co-Founders */}
      <DarkSectionRule id="founders" className="bg-[var(--obsidian)]">
        <div className="container-fyter space-y-10">
          <div className="max-w-2xl space-y-3">
            <FigureCaption figure="03" label="Leadership" tone="dark" />
            <h2 className="section-heading text-white [text-wrap:balance]">
              Direct leadership from the people building the work.
            </h2>
            <p className="text-[1.03125rem] leading-[1.65] text-[#cfddf0]">
              When your organization partners with {COMPANY.brandName}, you speak directly with the co-founders—never
              routed through a revolving sales desk or anonymous ticket queue.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {CO_FOUNDER_PROFILES.map((person, index) => {
              const portrait = COMPANY.coFounders[index]?.portrait ?? null;
              return (
                <article
                  key={person.initials}
                  className="surface-dark rounded-xl border border-[var(--ink-border-bright)]/60 p-6 sm:p-7 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      {portrait ? (
                        <img
                          src={portrait.src}
                          alt={portrait.alt}
                          width={64}
                          height={64}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-16 w-16 shrink-0 rounded-xl object-cover object-top border border-[var(--ink-border-bright)]/60"
                        />
                      ) : (
                        <div aria-hidden="true" className="founder-mark !w-16 !text-2xl shrink-0">
                          {person.initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="text-xl sm:text-2xl font-bold text-white leading-tight">{person.name}</h3>
                        <p className="mt-1 text-xs font-mono tracking-[0.04em] text-[#a9c8ef]">{person.role}</p>
                      </div>
                    </div>
                    <p className="text-sm sm:text-[0.96rem] leading-relaxed text-[#d7e5f7]">{person.summary}</p>
                  </div>
                  <p className="border-t border-[var(--ink-border)] pt-4 text-xs text-[#b5cae6]">
                    {person.focus}
                  </p>
                </article>
              );
            })}
          </div>

          <figure className="overflow-hidden rounded-xl border border-[var(--ink-border-bright)]/55 bg-[var(--ink-surface)]">
            <div
              className="relative aspect-[16/9] max-h-[430px] w-full overflow-hidden"
              style={{ backgroundColor: SITE_MEDIA.foundersStrategyTable.fallbackBg }}
            >
              <img
                src={SITE_MEDIA.foundersStrategyTable.src}
                alt={SITE_MEDIA.foundersStrategyTable.alt}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <figcaption className="flex flex-col gap-2 border-t border-[var(--ink-border)] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-semibold text-white">
                Two desks. One conversation. Clear ownership from day one.
              </span>
              <span className="text-xs text-[#b8cde6] font-mono tracking-[0.04em]">
                {COMPANY.locationFull} · Nationwide by scope
              </span>
            </figcaption>
          </figure>
        </div>
      </DarkSectionRule>

      {/* 04 — Work We Stand Behind + Verified Standards */}
      <SectionRule id="practice" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-12">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3 max-w-2xl">
              <FigureCaption figure="04" label="Our practice" />
              <h2 className="section-heading text-[var(--text)] [text-wrap:balance]">
                Visual discipline matched to the work we deliver.
              </h2>
              <p className="text-[1.03125rem] leading-[1.65] text-[var(--secondary)]">
                Every website we ship is shaped around the real task a resident, customer, or staff member needs to
                complete—backed by documented handoff and clear ongoing accountability.
              </p>
            </div>
            <Link to="/work" className="inline-link inline-flex items-center gap-1.5 text-sm font-semibold shrink-0">
              <span>Inspect selected work</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PRACTICE_AREAS.map((area) => (
              <article
                key={area.label}
                className="flex flex-col overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--card-surface)]"
              >
                <div
                  className="aspect-[16/10] w-full overflow-hidden"
                  style={{ backgroundColor: area.media.fallbackBg }}
                >
                  <img
                    src={area.media.src}
                    alt={area.media.alt}
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover object-center transition-transform duration-300 hover:scale-[1.02]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-2">
                    <p className="text-xs font-mono uppercase tracking-[0.06em] text-[var(--primary-text)]">
                      {area.label}
                    </p>
                    <h3 className="text-lg font-bold text-[var(--text)] leading-snug">{area.title}</h3>
                    <p className="text-sm leading-relaxed text-[var(--secondary)]">{area.detail}</p>
                  </div>
                  <Link
                    to={area.to}
                    className="inline-link inline-flex items-center gap-1.5 text-sm font-semibold w-fit"
                  >
                    <span>{area.linkLabel}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="border-t border-[var(--hairline)] pt-10">
            <StandardsSeals
              tone="paper"
              kicker="Standards & accountability"
              heading="Verifiable engineering practices—never inflated claims."
            />
          </div>
        </div>
      </SectionRule>

      {/* 05 — Place & Theme Atmosphere Showcase */}
      <DarkSectionRule id="atmosphere" className="bg-[var(--ink)]">
        <div className="container-fyter space-y-8">
          <div className="max-w-2xl space-y-2.5">
            <FigureCaption figure="05" label="Atmosphere & place" tone="dark" />
            <h2 className="section-heading text-white [text-wrap:balance]">
              Rooted in the Upstate. Built with unmistakable character.
            </h2>
            <p className="text-sm sm:text-[0.98rem] leading-relaxed text-[#c9d9ee]">
              Explore the three visual worlds built into {COMPANY.brandName}—each paired with its own palette, surface
              treatment, and distinct photography.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <figure className="surface-dark rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/10] w-full overflow-hidden" style={{ backgroundColor: SITE_MEDIA.greenvilleBridge.fallbackBg }}>
                <img
                  src={SITE_MEDIA.greenvilleBridge.src}
                  alt={SITE_MEDIA.greenvilleBridge.alt}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="p-4 flex items-center justify-between gap-3">
                <span className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-sm font-semibold text-white">Reedy River</span>
                  <span className="text-[11px] font-mono uppercase tracking-[0.05em] text-[#cad9ec]">
                    Liberty Bridge · Greenville, SC
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setThemeMode('greenville-twilight');
                    playToggle(-0.2);
                    triggerHaptic('select');
                  }}
                  className="text-xs font-semibold text-[#67e8f9] hover:underline cursor-pointer whitespace-nowrap min-h-[44px] shrink-0"
                >
                  {themeMode === 'greenville-twilight' ? 'Active' : 'Preview Theme'}
                </button>
              </figcaption>
            </figure>

            <figure className="surface-dark rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/10] w-full overflow-hidden" style={{ backgroundColor: SITE_MEDIA.blueRidgeMountains.fallbackBg }}>
                <img
                  src={SITE_MEDIA.blueRidgeMountains.src}
                  alt={SITE_MEDIA.blueRidgeMountains.alt}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="p-4 flex items-center justify-between gap-3">
                <span className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-sm font-semibold text-white">Blue Ridge</span>
                  <span className="text-[11px] font-mono uppercase tracking-[0.05em] text-[#cad9ec]">
                    Blue Ridge Mountains · Upstate SC
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setThemeMode('blue-ridge');
                    playToggle(0.2);
                    triggerHaptic('select');
                  }}
                  className="text-xs font-semibold text-[#fde047] hover:underline cursor-pointer whitespace-nowrap min-h-[44px] shrink-0"
                >
                  {themeMode === 'blue-ridge' ? 'Active' : 'Preview Theme'}
                </button>
              </figcaption>
            </figure>

            <figure className="surface-dark rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/10] w-full overflow-hidden" style={{ backgroundColor: SITE_MEDIA.deepHouseStudio.fallbackBg }}>
                <img
                  src={SITE_MEDIA.deepHouseStudio.src}
                  alt={SITE_MEDIA.deepHouseStudio.alt}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="p-4 flex items-center justify-between gap-3">
                <span className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-sm font-semibold text-white">90s Deep House</span>
                  <span className="text-[11px] font-mono uppercase tracking-[0.05em] text-[#cad9ec]">
                    Late-Night Studio · Analog Amber
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setThemeMode('retro-house');
                    playToggle(0.15);
                    triggerHaptic('select');
                  }}
                  className="text-xs font-semibold text-[#fcd384] hover:underline cursor-pointer whitespace-nowrap min-h-[44px] shrink-0"
                >
                  {themeMode === 'retro-house' ? 'Active' : 'Preview Theme'}
                </button>
              </figcaption>
            </figure>
          </div>
        </div>
      </DarkSectionRule>

      {/* 06 — Closing Legal Entity & Direct Contact */}
      <SectionRule className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="space-y-2 border-t-2 border-[var(--ink)] pt-5">
              <p className="figure-label">Legal entity</p>
              <p className="text-lg font-bold text-[var(--text)]">{COMPANY.legalName}</p>
              <p className="text-sm text-[var(--secondary)]">Co-founded by {COMPANY.founder}</p>
            </div>
            <div className="space-y-2 border-t-2 border-[var(--ink)] pt-5">
              <p className="figure-label">Service area</p>
              <p className="text-lg font-bold text-[var(--text)]">{COMPANY.locationFull}</p>
              <p className="text-sm text-[var(--secondary)]">
                Upstate South Carolina and projects nationwide by scope.
              </p>
            </div>
            <div className="space-y-2 border-t-2 border-[var(--ink)] pt-5">
              <p className="figure-label">Direct contact</p>
              <DirectContact className="inline-link text-lg font-semibold break-all" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] pt-7">
            <p className="text-sm text-[var(--secondary)]">
              Ready to discuss a commercial redesign, municipal portal, or multi-location project?
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/proposal" className="btn-primary">
                Request a Proposal
              </Link>
              <Link to="/audit" className="btn-secondary">
                Request a website review
              </Link>
            </div>
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
