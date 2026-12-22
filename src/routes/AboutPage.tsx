import { DirectContact } from '../components/DirectContact';
import React from 'react';
import { DarkPageHero, DarkSectionRule, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { COMPANY } from '../config/company';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { Link } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';

export function AboutPage() {
  const meta = findRoute('/about');
  const { themeMode, setThemeMode, playToggle, triggerHaptic } = useSensory();

  const heroMedia =
    themeMode === 'greenville-twilight' ? SITE_MEDIA.greenvilleBridge : SITE_MEDIA.blueRidgeMountains;

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="About"
        label={COMPANY.locationFull}
        title="Built in Greenville. Available for projects nationwide."
        description={`${COMPANY.founder} founded ${COMPANY.legalName} to connect the website people see with the work a team has to do next. That could mean getting an estimate request to a contractor or helping a clerk publish meeting documents.`}
        media={heroMedia}
        aside={
          <div className="surface-dark rounded-xl p-6 space-y-4">
            <img
              src={COMPANY.logo.src}
              alt={COMPANY.logo.alt}
              width={174}
              height={58}
              className="block h-12 w-auto object-contain rounded-[4px]"
              style={{
                aspectRatio: '3 / 1',
                mixBlendMode: 'lighten',
                maskImage: 'radial-gradient(ellipse 92% 84% at 50% 50%, #000 62%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(ellipse 92% 84% at 50% 50%, #000 62%, transparent 100%)',
              }}
            />
            <p className="text-xs font-mono uppercase tracking-[0.06em] text-[#9ec5ff]">
              {COMPANY.legalName} · Founded by {COMPANY.founder}
            </p>
            <p className="text-sm text-[#cad9ec] leading-relaxed">
              Complete website systems, accessible publishing and documented handoffs from Upstate South Carolina.
            </p>
          </div>
        }
      />

      <DarkSectionRule className="bg-[var(--ink)]">
        <div className="container-fyter space-y-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3">
              <FigureCaption figure="Practice" label="Nationwide Digital Growth" tone="dark" />
              <h2 className="section-heading text-white">Complete website systems, built clearly.</h2>
            </div>
            <div className="lg:col-span-7 space-y-5 prose-measure">
              <p className="text-[1.0625rem] leading-[1.65] text-[#e1ebfa]">
                We name the task, show you a working example and agree on what counts as complete. Rooted in Greenville
                and Upstate South Carolina with nationwide availability by scope, we document who owns the accounts, how
                to make changes and where to get support.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/contact" className="btn-on-dark">
                  Get in Touch
                </Link>
                <Link to="/process" className="btn-ghost-dark">
                  See our process
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <figure className="surface-dark rounded-xl overflow-hidden flex flex-col">
              <img
                src={SITE_MEDIA.greenvilleBridge.src}
                alt={SITE_MEDIA.greenvilleBridge.alt}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
              <figcaption className="p-4 flex items-center justify-between gap-3">
                <span className="text-xs font-mono uppercase tracking-[0.06em] text-[#cad9ec]">
                  Liberty Bridge · Greenville, SC
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setThemeMode('greenville-twilight');
                    playToggle(-0.2);
                    triggerHaptic('select');
                  }}
                  className="text-xs font-semibold text-[#67e8f9] hover:underline cursor-pointer whitespace-nowrap"
                >
                  {themeMode === 'greenville-twilight' ? 'Active' : 'Preview Theme'}
                </button>
              </figcaption>
            </figure>

            <figure className="surface-dark rounded-xl overflow-hidden flex flex-col">
              <img
                src={SITE_MEDIA.blueRidgeMountains.src}
                alt={SITE_MEDIA.blueRidgeMountains.alt}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
              <figcaption className="p-4 flex items-center justify-between gap-3">
                <span className="text-xs font-mono uppercase tracking-[0.06em] text-[#cad9ec]">
                  Blue Ridge Mountains · Upstate SC
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setThemeMode('blue-ridge');
                    playToggle(0.2);
                    triggerHaptic('select');
                  }}
                  className="text-xs font-semibold text-[#fde047] hover:underline cursor-pointer whitespace-nowrap"
                >
                  {themeMode === 'blue-ridge' ? 'Active' : 'Preview Theme'}
                </button>
              </figcaption>
            </figure>
          </div>
        </div>
      </DarkSectionRule>

      <SectionRule className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center border border-[var(--hairline)] bg-[var(--wash)] rounded-xl p-6 md:p-8">
            <div className="lg:col-span-3 flex items-center justify-center">
              {COMPANY.founderPortrait ? (
                <img {...COMPANY.founderPortrait} loading="lazy" width={256} height={256}
                  className="h-28 w-28 sm:h-32 sm:w-32 rounded-xl object-cover" />
              ) : <div
                aria-hidden="true"
                className="flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-xl border border-[#2b4d7c] bg-[#040d1a] text-3xl font-bold tracking-tight text-white shadow-inner"
              >
                MB
              </div>}
            </div>
            <div className="lg:col-span-9 space-y-3">
              <FigureCaption figure="Leadership" label="Direct accountability" />
              <h2 className="text-2xl font-bold text-[var(--text)]">
                {COMPANY.founder} · Founder &amp; Principal Engineer
              </h2>
              <p className="text-[var(--secondary)] leading-relaxed max-w-[65ch]">
                Every commercial, municipal and multi-location build is scoped, engineered and handed off with direct
                founder accountability—no handoff to anonymous account tiers. When your organization needs a status
                update, accessibility review or post-launch change, you speak directly with the engineer responsible for
                the system.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
                <DirectContact className="inline-link font-semibold" />
                <Link to="/proposal" className="inline-link font-semibold">
                  Start a project scope
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="space-y-2 border-t-2 border-[var(--ink)] pt-5">
              <p className="figure-label">Legal entity</p>
              <p className="text-lg font-bold text-[var(--text)]">{COMPANY.legalName}</p>
              <p className="text-sm text-[var(--secondary)]">Founded by {COMPANY.founder}</p>
            </div>
            <div className="space-y-2 border-t-2 border-[var(--ink)] pt-5">
              <p className="figure-label">Service area</p>
              <p className="text-lg font-bold text-[var(--text)]">{COMPANY.locationFull}</p>
              <p className="text-sm text-[var(--secondary)]">Upstate South Carolina and projects nationwide by scope.</p>
            </div>
            <div className="space-y-2 border-t-2 border-[var(--ink)] pt-5">
              <p className="figure-label">Direct contact</p>
              <DirectContact className="inline-link text-lg font-semibold break-all" />
            </div>
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
