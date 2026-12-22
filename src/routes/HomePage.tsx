import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, FileText } from 'lucide-react';
import { DemoWalkthroughPreview } from '../components/DemoWalkthroughPreview';
import { DarkSectionRule, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { HeroInteractiveExample } from '../components/HeroInteractiveExample';
import { ScrollReveal } from '../components/ScrollReveal';
import {
  FailoverStressTest,
  GlassLoupeFrame,
  HoldToCommitButton,
  LivingAtmosphereOverlay,
  LiveNodePulse,
  SiteTeardownSimulator,
} from '../components/SensoryWidgets';
import { COMPANY } from '../config/company';
import { SITE_MEDIA } from '../config/media';
import { COMMERCIAL_TIERS } from '../config/pricing';
import { HOME_FAQS } from '../content/faqs';
import { HOME_PROCESS_STEPS } from '../content/process';
import { Link, useRouter } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';

export function HomePage() {
  const { navigate } = useRouter();
  const {
    playClick,
    playToggle,
    setDossierOpen,
    triggerHaptic,
    specView,
    reducedMotion,
    themeMode,
  } = useSensory();
  const [heroParallax, setHeroParallax] = useState(0);

  const heroMedia =
    themeMode === 'greenville-twilight'
      ? SITE_MEDIA.greenvilleBridge
      : themeMode === 'blue-ridge'
        ? SITE_MEDIA.blueRidgeMountains
        : SITE_MEDIA.heroBackdrop;

  const heroCaption =
    themeMode === 'greenville-twilight'
      ? 'Falls Park · Liberty Bridge, Greenville, SC'
      : themeMode === 'blue-ridge'
        ? 'Blue Ridge Mountains · Upstate South Carolina'
        : null;

  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion || themeMode === 'civic-paper') {
      setHeroParallax(0);
      return;
    }
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        setHeroParallax(Math.min(72, Math.round(window.scrollY * 0.14)));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion, themeMode]);

  return (
    <div className="bg-[var(--obsidian)]">
      {/* 01 Hero — Full-bleed backdrop adapting to Obsidian, Greenville Reedy River, or Blue Ridge Mountains */}
      <section className="on-dark relative overflow-hidden bg-[var(--obsidian)] text-white border-b border-[var(--ink-border)]">
        <img
          src={heroMedia.src}
          alt=""
          aria-hidden="true"
          width={1600}
          height={900}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`pointer-events-none absolute inset-0 h-[112%] w-full object-cover will-change-transform transition-opacity duration-500 ${
            themeMode === 'obsidian' ? 'object-center opacity-78' : 'object-center opacity-88'
          }`}
          style={{
            transform: reducedMotion || themeMode === 'civic-paper' ? undefined : `translate3d(0, ${heroParallax}px, 0) scale(1.04)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              themeMode === 'greenville-twilight'
                ? 'linear-gradient(90deg, rgba(13,11,26,0.91) 0%, rgba(20,16,38,0.60) 52%, rgba(12,30,44,0.16) 100%)'
                : themeMode === 'blue-ridge'
                  ? 'linear-gradient(90deg, rgba(10,23,33,0.90) 0%, rgba(15,34,48,0.58) 52%, rgba(15,34,48,0.14) 100%)'
                  : 'linear-gradient(90deg, rgba(3,10,20,0.92) 0%, rgba(7,20,38,0.68) 55%, rgba(3,10,20,0.45) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(0deg, color-mix(in srgb, var(--obsidian) 96%, transparent) 0%, transparent 48%, color-mix(in srgb, var(--obsidian) 36%, transparent) 100%)',
          }}
        />
        {heroCaption && (
          <p className="civic-hide-backdrop pointer-events-none hidden lg:block absolute bottom-4 right-6 z-10 font-mono text-[10px] uppercase tracking-[0.1em] text-white/80 drop-shadow">
            {heroCaption}
          </p>
        )}

        <div className="container-fyter relative z-10 pt-12 pb-16 md:pt-16 md:pb-24 lg:pt-20 lg:pb-28">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10 lg:items-center">
            <div className="lg:col-span-6 space-y-6">
              <FigureCaption
                figure="01"
                label="FYTER Digital  /  Greenville, South Carolina"
                tone="dark"
              />
              <h1 className="hero-display text-white">
                <span className="block">Engineered for Business.</span>
                <span className="block text-[#60a5fa] mt-1">Built for Communities.</span>
              </h1>
              <p className="text-[1.0625rem] md:text-[1.25rem] leading-[1.58] text-white/82 max-w-[54ch]">
                FYTER Digital designs, builds and manages websites and digital infrastructure for businesses, municipal
                governments and multi-location organizations.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/proposal" className="btn-on-dark">
                  Request a Proposal
                </Link>
                <Link to="/work" className="btn-ghost-dark">
                  Explore Our Work
                </Link>
              </div>
              <div className="pt-4 border-t border-[#1e3556]/90 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono uppercase tracking-[0.06em] text-[#a7c2e2]">
                <span className="whitespace-nowrap">Commercial Websites</span>
                <span className="whitespace-nowrap text-[#3b82f6] hidden sm:inline" aria-hidden="true">/</span>
                <span className="whitespace-nowrap">Municipal Platforms</span>
                <span className="whitespace-nowrap text-[#3b82f6] hidden sm:inline" aria-hidden="true">/</span>
                <span className="whitespace-nowrap">Multi-Location Systems</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroInteractiveExample />
            </div>
          </div>
        </div>
      </section>

      {/* Quick-access task strip for instant ease of access */}
      <nav
        aria-label="Quick access paths"
        className="on-dark bg-[#040d1a] border-b border-[var(--ink-border)]"
      >
        <div className="container-fyter py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[11px] xl:text-xs font-mono uppercase tracking-[0.05em] sm:pr-64 xl:pr-56">
          <span className="text-[#8fb4df] whitespace-nowrap">Direct paths</span>
          <div className="flex flex-wrap items-center gap-x-4 xl:gap-x-5 gap-y-1.5">
            <Link to="/demo/service" className="text-[#e1ecfa] hover:text-[#66a3ff] transition-colors whitespace-nowrap">
              01 · Service Demo
            </Link>
            <Link to="/demo/municipal" className="text-[#e1ecfa] hover:text-[#66a3ff] transition-colors whitespace-nowrap">
              02 · Municipal Demo
            </Link>
            <Link to="/pricing" className="text-[#e1ecfa] hover:text-[#66a3ff] transition-colors whitespace-nowrap">
              03 · Commercial Options
            </Link>
            <Link to="/government/procurement" className="text-[#e1ecfa] hover:text-[#66a3ff] transition-colors whitespace-nowrap">
              04 · Procurement
            </Link>
            <Link to="/audit" className="text-[#82b5ff] hover:text-white transition-colors whitespace-nowrap">
              05 · Free Audit
            </Link>
          </div>
        </div>
      </nav>

      {/* 02 Choose your path — Cinematic dark navy split photography */}
      <DarkSectionRule id="audiences" className="bg-[var(--ink)]">
        <ScrollReveal className="container-fyter">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <FigureCaption figure="02" label="Choose your path" tone="dark" />
              <h2 className="section-heading text-white">Two tracks, one engineering standard.</h2>
            </div>
            <Link to="/services" className="inline-link-dark text-sm font-semibold">
              Browse all seven services
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {/* Commercial showcase card (pans subtly left in stereo field) */}
            <Link
              to="/commercial"
              onMouseEnter={() => playClick(-0.25)}
              onClick={() => triggerHaptic('select')}
              className="group surface-dark surface-dark-interactive rounded-xl overflow-hidden flex flex-col"
            >
              <div className="media-frame aspect-[16/9] border-x-0 border-t-0">
                <img
                  src={SITE_MEDIA.commercialShowcase.src}
                  alt={SITE_MEDIA.commercialShowcase.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071426]/88 via-[#071426]/20 to-transparent"
                />
                <p className="media-overlay-label figure-label-dark absolute bottom-4 left-5">
                  Track 01 · Commercial
                </p>
              </div>
              <div className="p-6 md:p-8 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-2xl font-bold tracking-tight text-white group-hover:text-[#82b5ff] transition-colors">
                      For business owners
                    </h3>
                    <ArrowRight
                      size={20}
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-[#66a3ff] transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </div>
                  <p className="text-[1.03rem] leading-[1.6] text-[#cad9ec] max-w-[46ch]">
                    Show customers what you do, where you work and how to get an estimate.
                  </p>
                </div>
                <span className="inline-block text-sm font-semibold text-[#82b5ff] underline underline-offset-4">
                  Commercial websites
                </span>
              </div>
            </Link>

            {/* Municipal civic showcase card (pans subtly right in stereo field) */}
            <Link
              to="/government"
              onMouseEnter={() => playClick(0.25)}
              onClick={() => triggerHaptic('select')}
              className="group surface-dark surface-dark-interactive rounded-xl overflow-hidden flex flex-col"
            >
              <div className="media-frame aspect-[16/9] border-x-0 border-t-0">
                <img
                  src={SITE_MEDIA.municipalCivic.src}
                  alt={SITE_MEDIA.municipalCivic.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                <LivingAtmosphereOverlay scene="twilight-water" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071426]/88 via-[#071426]/24 to-transparent"
                />
                <p className="media-overlay-label figure-label-dark absolute bottom-4 left-5">
                  Track 02 · Public sector
                </p>
              </div>
              <div className="p-6 md:p-8 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-2xl font-bold tracking-tight text-white group-hover:text-[#82b5ff] transition-colors">
                      For public agencies
                    </h3>
                    <ArrowRight
                      size={20}
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-[#66a3ff] transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </div>
                  <p className="text-[1.03rem] leading-[1.6] text-[#cad9ec] max-w-[46ch]">
                    Help residents find a form, check a notice or reach the right department from any device.
                  </p>
                </div>
                <span className="inline-block text-sm font-semibold text-[#82b5ff] underline underline-offset-4">
                  Municipal websites
                </span>
              </div>
            </Link>
          </div>
        </ScrollReveal>
      </DarkSectionRule>

      {/* 03 Try the work — Crisp luminous light contrast band so live demos pop */}
      <SectionRule id="try-the-work" className="bg-[var(--wash)] text-[var(--text)]">
        <ScrollReveal className="container-fyter">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
            <div>
              <FigureCaption figure="03" label="Original demonstrations" className="mb-3" />
              <h2 className="section-heading text-[var(--text)]">Try the work.</h2>
            </div>
            <Link to="/work" className="inline-link text-sm font-semibold">
              View all demonstrations
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
            {/* Wide commercial demonstration */}
            <article className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[var(--service-border)] bg-[var(--service-canvas)] p-6 md:p-8 shadow-[0_14px_34px_-24px_rgba(7,20,38,0.28)]">
              <div className="space-y-4">
                <p className="figure-label text-[#4A463E]">Commercial · Original FYTER demonstration</p>
                <h3 className="text-2xl md:text-[1.8rem] font-bold tracking-tight text-[var(--text)]">
                  Request a repair estimate
                </h3>
                <p className="text-[var(--secondary)] prose-measure">
                  Test a conditional multi-step form for a fictional appliance repair company. Changing the appliance
                  automatically clears any obsolete issue selection before review.
                </p>
                <DemoWalkthroughPreview variant="commercial" />
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link to="/demo/service" className="btn-primary">
                  Open estimate demo
                </Link>
                <Link to="/work/service-estimate" className="inline-link text-sm font-semibold">
                  Read overview
                </Link>
              </div>
            </article>

            {/* Smaller municipal demonstration */}
            <article className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[var(--municipal-border)] bg-[var(--municipal-soft)] p-6 md:p-8 shadow-[0_14px_34px_-24px_rgba(7,20,38,0.25)]">
              <div className="space-y-4">
                <p className="figure-label text-[var(--municipal-accent)]">Government · Original FYTER demonstration</p>
                <h3 className="text-2xl font-bold tracking-tight text-[var(--text)]">Find a council agenda</h3>
                <p className="text-[var(--secondary)]">
                  Search the fictional Town of Alder Crossing for “sidewalk” to open linked HTML meeting notices,
                  agendas and minutes.
                </p>
                <DemoWalkthroughPreview variant="municipal" />
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  to="/demo/municipal?record=meeting-2026-10-08-agenda"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[var(--municipal-accent)] px-5 py-2.5 text-[0.9375rem] font-semibold text-white hover:bg-[var(--municipal-accent-hover)] transition-colors"
                >
                  Open council agenda
                </Link>
                <Link to="/work/municipal-services" className="inline-link text-sm font-semibold">
                  Read overview
                </Link>
              </div>
            </article>
          </div>
        </ScrollReveal>
      </SectionRule>

      {/* 04 From a website visit to a scheduled job — Obsidian engineering studio spread */}
      <DarkSectionRule id="after-the-click" className="bg-[var(--obsidian)]">
        <ScrollReveal className="container-fyter">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <FigureCaption figure="04" label="Commercial flow" tone="dark" />
                <h2 className="section-heading text-white">From a website visit to a scheduled job.</h2>
                <p className="text-[1.0625rem] text-[#cad9ec] prose-measure leading-relaxed">
                  A customer finds your service, asks for an estimate and gets a clear next step. We connect the pages
                  they see to the calendar, inbox or CRM your team uses.
                </p>
              </div>
              <GlassLoupeFrame
                src={SITE_MEDIA.engineeringDesk.src}
                alt={SITE_MEDIA.engineeringDesk.alt}
                aspectClass="aspect-[4/3]"
              >
                <LivingAtmosphereOverlay scene="espresso" />
              </GlassLoupeFrame>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="relative">
                {specView && (
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none hidden sm:block absolute left-[18px] top-7 bottom-7 w-4 z-0"
                    viewBox="0 0 16 240"
                    preserveAspectRatio="none"
                  >
                    <line
                      x1="8"
                      y1="0"
                      x2="8"
                      y2="240"
                      stroke="#38bdf8"
                      strokeWidth="1.5"
                      strokeDasharray="6 6"
                      className="spec-route-line"
                    />
                  </svg>
                )}
                <ol className="relative z-10 divide-y divide-[var(--ink-border)] border-t border-b border-[var(--ink-border)]">
                {[
                  {
                    num: '01',
                    title: 'Complete Websites & SEO',
                    text: 'Helps people discover your business with clear service pages, mobile layout and search fundamentals.',
                    to: '/services/website-design',
                  },
                  {
                    num: '02',
                    title: 'CRM & Pipelines',
                    text: 'Organizes incoming requests and follow-up so every inquiry reaches a named person, with failure handling defined.',
                    to: '/services/automation',
                  },
                  {
                    num: '03',
                    title: 'Booking & Reviews',
                    text: 'Connects scheduling—conditional on a verified calendar integration—with neutral review invitations.',
                    to: '/services/local-search',
                  },
                ].map((row) => (
                  <li key={row.num}>
                    <Link
                      to={row.to}
                      className="group grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 py-6 items-baseline rounded-md px-2 -mx-2 hover:bg-[#0b1b33]/70 transition-colors"
                    >
                      <span className="figure-label-dark sm:col-span-2">{row.num}</span>
                      <span className="text-lg font-bold text-white group-hover:text-[#60a5fa] transition-colors sm:col-span-4">
                        {row.title}
                      </span>
                      <span className="text-[#cad9ec] text-[0.97rem] leading-relaxed sm:col-span-5">{row.text}</span>
                      <span className="hidden sm:flex sm:col-span-1 justify-end text-[#60a5fa]">
                        <ArrowRight
                          size={18}
                          aria-hidden="true"
                          className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                      </span>
                    </Link>
                  </li>
                ))}
                </ol>
              </div>
              <div className="flex flex-wrap items-center gap-5 pt-1">
                <Link to="/services" className="btn-on-dark">
                  Explore all services
                </Link>
                <Link to="/commercial" className="inline-link-dark text-sm font-semibold">
                  See commercial approach
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </DarkSectionRule>

      {/* 05 From a resident’s question to a public record — Clean light contrast pause */}
      <SectionRule id="two-audiences" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-6 space-y-4">
              <FigureCaption figure="05" label="Municipal publishing" />
              <h2 className="section-heading text-[var(--text)]">From a resident’s question to a public record.</h2>
              <p className="text-[1.0625rem] text-[var(--secondary)] prose-measure leading-relaxed">
                A resident searching for sidewalk repairs should be able to find the meeting agenda and read the
                decision without knowing which department published it.
              </p>
              <div className="flex flex-wrap items-center gap-5 pt-1">
                <Link
                  to="/demo/municipal?record=meeting-2026-10-08-agenda"
                  className="inline-link text-sm font-semibold"
                >
                  Open municipal demonstration
                </Link>
                <Link to="/government/procurement" className="inline-link text-sm font-semibold">
                  Review procurement &amp; qualifications
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-xl border border-[var(--hairline)] bg-[var(--wash)] p-6 sm:p-7">
                {specView && (
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none hidden sm:block absolute left-[122px] top-[76px] bottom-[34px] w-4 z-0"
                    viewBox="0 0 16 200"
                    preserveAspectRatio="none"
                  >
                    <line
                      x1="8"
                      y1="0"
                      x2="8"
                      y2="200"
                      stroke="#155eef"
                      strokeWidth="1.5"
                      strokeDasharray="5 5"
                      className="spec-route-line"
                    />
                  </svg>
                )}
                <div className="h-[2px] w-12 bg-[var(--primary)] mb-4" aria-hidden="true" />
                <p className="figure-label mb-5">Illustrative publishing sequence · Council meeting record</p>
                <ol className="relative z-10 space-y-4">
                  {[
                    {
                      step: '1. Draft',
                      role: 'Department contributor',
                      detail: 'Prepares meeting agenda items and plain-HTML summary in a private preview workspace.',
                    },
                    {
                      step: '2. Review',
                      role: 'Town Clerk or approving manager',
                      detail: 'Confirms wording, dates, accessibility tags and attached file readability before release.',
                    },
                    {
                      step: '3. Publication',
                      role: 'Live public record',
                      detail: 'Notice, agenda and post-meeting minutes link together with permanent URLs and history.',
                    },
                  ].map((item, idx) => (
                    <li
                      key={item.step}
                      className={`flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 ${
                        idx < 2 ? 'pb-4 border-b border-[var(--hairline)]' : ''
                      }`}
                    >
                      <span className="font-bold text-[var(--text)] sm:w-32 shrink-0">{item.step}</span>
                      <div>
                        <span className="text-xs font-semibold text-[var(--primary)] block mb-0.5">{item.role}</span>
                        <span className="text-sm text-[var(--secondary)] leading-relaxed">{item.detail}</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </SectionRule>

      {/* 06 One standard across locations — Business & multi-location digital infrastructure */}
      <DarkSectionRule id="multi-location" className="bg-[var(--ink)] relative overflow-hidden">
        <div className="container-fyter">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-5">
              <FigureCaption figure="06" label="Multi-location extension · Upstate SC" tone="dark" />
              <h2 className="section-heading text-white">One standard across locations.</h2>
              <p className="text-[#cad9ec] prose-measure text-[1.0625rem] leading-relaxed">
                Keep brand rules consistent while letting each location maintain its own hours, services and contact
                information—from downtown Greenville across the Upstate and nationwide by scope.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-4">
                <Link to="/enterprise" className="btn-ghost-dark">
                  Explore Enterprise approach
                </Link>
                <Link to="/about" className="inline-link-dark text-sm font-semibold">
                  About FYTER Digital
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6 space-y-2.5">
              <GlassLoupeFrame
                src={SITE_MEDIA.enterpriseNetwork.src}
                alt={SITE_MEDIA.enterpriseNetwork.alt}
                aspectClass="aspect-[16/10]"
              />
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#a7c2e2]">
                Modular Brand &amp; Multi-Location System · Greenville, SC
              </p>
            </div>
          </div>
        </div>
      </DarkSectionRule>

      {/* Why organizations choose FYTER Digital — Business readiness & accountability standards */}
      <SectionRule id="why-fyter" className="scroll-mt-20 bg-[var(--wash)] text-[var(--text)]">
        <ScrollReveal className="container-fyter">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
            <div className="space-y-2">
              <FigureCaption figure="07A" label="Built to last" />
              <h2 className="section-heading text-[var(--text)]">Standards that protect your investment.</h2>
              <p className="text-[var(--secondary)] prose-measure">
                Every commercial, municipal and multi-location build follows written ownership, accessibility and
                delivery commitments before launch.
              </p>
            </div>
            <Link to="/government/procurement" className="inline-link text-sm font-semibold">
              Review procurement &amp; qualifications
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: 'Ownership',
                title: '100% client control',
                detail: 'Domains, hosting accounts, analytics and repositories remain registered in your organization’s name.',
                link: { to: '/process', text: 'See handoff process' },
              },
              {
                label: 'Compliance',
                title: 'WCAG AA/AAA baseline',
                detail: 'Keyboard navigation, legible contrast, semantic HTML and plain-language meeting or service records.',
                link: { to: '/services/accessibility', text: 'Accessibility scope' },
              },
              {
                label: 'Reliability',
                title: 'Verified routing',
                detail: 'Every estimate and contact form is tested end-to-end with defined fallback handling if delivery fails.',
                link: { to: '/demo/service', text: 'Try estimate flow' },
              },
              {
                label: 'Accountability',
                title: 'Direct Greenville team',
                detail: 'Work directly with the builder responsible for scope, timelines, documentation and post-launch updates.',
                link: { to: '/audit', text: 'Request free audit' },
              },
            ].map((item) => (
              <article
                key={item.label}
                className="rounded-xl border border-[var(--hairline)] bg-white p-5 flex flex-col justify-between gap-4 shadow-[0_10px_28px_-24px_rgba(7,20,38,0.22)]"
              >
                <div className="space-y-2">
                  <p className="figure-label">{item.label}</p>
                  <h3 className="text-lg font-bold text-[var(--text)]">{item.title}</h3>
                  <p className="text-sm text-[var(--secondary)] leading-relaxed">{item.detail}</p>
                </div>
                <Link to={item.link.to} className="inline-link text-sm font-semibold">
                  {item.link.text}
                </Link>
              </article>
            ))}
          </div>
          <p className="mt-6 text-xs text-[var(--secondary)]">
            Grounded in Greenville, SC with nationwide delivery by scope. Optional layout appearance presets (Obsidian,
            Reedy River, Blue Ridge, Civic Paper) are available anytime under <span className="font-semibold text-[var(--text)]">Theme</span> in the header or footer.
          </p>
        </ScrollReveal>
      </SectionRule>

      {/* Transparent Engagement Models — 3-tier preview aligned with COMMERCIAL_TIERS */}
      <SectionRule id="engagement-models" className="bg-[var(--paper)] text-[var(--text)]">
        <ScrollReveal className="container-fyter space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <FigureCaption figure="07B" label="Engagement models" />
              <h2 className="section-heading text-[var(--text)]">Clear scopes before you commit.</h2>
              <p className="text-[var(--secondary)] prose-measure">
                Every engagement is quoted in writing before work begins, separating one-time build scope from optional
                hosting and third-party licensing.
              </p>
            </div>
            <Link to="/pricing" className="inline-link text-sm font-semibold">
              Compare all four tiers
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {COMMERCIAL_TIERS.slice(0, 3).map((tier, idx) => (
              <article
                key={tier.slug}
                className={`rounded-xl border p-6 flex flex-col justify-between gap-6 ${
                  idx === 1
                    ? 'border-[var(--primary)] bg-[var(--wash)] shadow-[0_14px_34px_-24px_rgba(21,94,239,0.28)]'
                    : 'border-[var(--hairline)] bg-[var(--paper)]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="figure-label">Tier 0{idx + 1}</span>
                    {idx === 1 && (
                      <span className="rounded bg-[#EDF3FF] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--primary)]">
                        Most selected
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-[var(--text)]">{tier.name}</h3>
                  <p className="text-sm font-medium text-[var(--text)]">{tier.tagline}</p>
                  <p className="text-sm text-[var(--secondary)] leading-relaxed">{tier.scopeSummary}</p>
                  <ul className="space-y-1.5 pt-2 border-t border-[var(--hairline)] text-xs text-[var(--secondary)]">
                    {tier.deliverables.slice(0, 3).map((item) => (
                      <li key={item} className="leading-snug">· {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2.5">
                  <p className="font-mono text-xs uppercase tracking-[0.05em] text-[var(--secondary)]">
                    Written quote · {tier.priceLabel}
                  </p>
                  <Link
                    to={`/proposal?division=commercial&tier=${tier.slug}`}
                    className={idx === 1 ? 'btn-primary w-full text-center text-sm' : 'btn-secondary w-full text-center text-sm'}
                  >
                    Request {tier.name} scope
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <p className="text-xs text-[var(--secondary)]">
            Need multi-location governance or a municipal RFP scope?{' '}
            <Link to="/enterprise" className="inline-link font-medium">
              Explore Enterprise standards
            </Link>{' '}
            or{' '}
            <Link to="/government/procurement" className="inline-link font-medium">
              review Government procurement
            </Link>
            .
          </p>
        </ScrollReveal>
      </SectionRule>

      {/* 07–10 Textured obsidian blueprint band: delivery stages + verification/ownership/support */}
      <DarkSectionRule id="process-and-ownership" className="relative overflow-hidden bg-[var(--obsidian)]">
        <img
          src={SITE_MEDIA.processBlueprint.src}
          alt=""
          aria-hidden="true"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, color-mix(in srgb, var(--obsidian) 92%, transparent) 0%, color-mix(in srgb, var(--ink) 88%, transparent) 50%, color-mix(in srgb, var(--obsidian) 96%, transparent) 100%)',
          }}
        />

        <div className="container-fyter relative z-10 space-y-14">
          {/* 07 From first conversation to handoff */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <FigureCaption figure="07" label="Delivery stages" tone="dark" className="mb-2" />
                <h2 className="section-heading text-white">From first conversation to handoff.</h2>
              </div>
              <Link to="/process" className="inline-link-dark text-sm font-semibold">
                Read full process
              </Link>
            </div>
            {/* Three-phase overview introducing the detailed handoff sequence */}
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
              {[
                {
                  num: 'Phase 01',
                  title: 'Consultation & Strategy',
                  detail: 'Align on goals, written scope, audience tasks and account ownership.',
                },
                {
                  num: 'Phase 02',
                  title: 'System Setup',
                  detail: 'Prototype key flows, build pages and connect verified forms or CRM routing.',
                },
                {
                  num: 'Phase 03',
                  title: 'Launch & Scale',
                  detail: 'Verify accessibility and receipt, transfer control and plan ongoing support.',
                },
              ].map((phase) => (
                <li
                  key={phase.num}
                  className="rounded-lg border border-[#2b4d7c] bg-[#09182e]/90 px-5 py-4 flex flex-col gap-1.5"
                >
                  <span className="figure-label-dark text-[#60a5fa]">{phase.num}</span>
                  <span className="text-base font-bold text-white">{phase.title}</span>
                  <span className="text-sm text-[#c4d5eb] leading-relaxed">{phase.detail}</span>
                </li>
              ))}
            </ol>
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {HOME_PROCESS_STEPS.map((step, i) => (
                <li
                  key={step.label}
                  className="surface-dark rounded-lg p-5 space-y-2"
                >
                  <span className="figure-label-dark block">0{i + 1}</span>
                  <span className="block text-base font-bold text-white">{step.label}</span>
                  <span className="block text-sm text-[#c4d5eb] leading-relaxed">{step.output}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* 08, 09, 10 shared three-column editorial row */}
          <div className="border-t border-[var(--ink-border)] pt-10 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <LiveNodePulse />
            </div>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="space-y-3">
              <FigureCaption figure="08" label="Verification" tone="dark" />
              <h3 className="text-xl font-bold text-white">How we check the work.</h3>
              <p className="text-sm leading-relaxed text-[#cad9ec]">
                We test key tasks by keyboard, check layouts on smaller screens and trace form submissions through to
                their destination.
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-sm">
                <Link to="/services/accessibility" className="inline-link-dark font-medium">
                  Accessibility
                </Link>
                <Link to="/services/hosting" className="inline-link-dark font-medium">
                  Hosting &amp; recovery
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <FigureCaption figure="09" label="Clarity" tone="dark" />
              <h3 className="text-xl font-bold text-white">Know what you’re buying.</h3>
              <p className="text-sm leading-relaxed text-[#cad9ec]">
                The proposal identifies what we build, who provides content, what costs recur and which accounts you
                control.
              </p>
            </div>

            <div className="space-y-3">
              <FigureCaption figure="10" label="Support" tone="dark" />
              <h3 className="text-xl font-bold text-white">After launch.</h3>
              <p className="text-sm leading-relaxed text-[#cad9ec]">
                Choose a documented handoff or agree on ongoing updates, backups and maintenance.
              </p>
              <Link to="/pricing" className="inline-link-dark inline-block pt-1 text-sm font-medium">
                Compare commercial options
              </Link>
            </div>
            </div>
          </div>

          {/* Interactive Resilience & Failover Chaos Stress-Test */}
          <FailoverStressTest />
        </div>
      </DarkSectionRule>

      {/* 11 Native FAQ details — crisp readable band */}
      <SectionRule id="faq" className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <FigureCaption figure="11" label="Common questions" className="mb-3" />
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
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid-texture-dark opacity-70" />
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
                    WebkitMaskImage: 'radial-gradient(ellipse 92% 84% at 50% 50%, #000 62%, transparent 100%)',
                  }}
                />
                <FigureCaption figure="12" label="Next step" tone="dark" />
                <h2 className="page-display text-white">
                  What should someone be able to do on your site?
                </h2>
                <p className="text-sm text-[#c4d5eb] pt-1">
                  Greenville &amp; Upstate South Carolina · Available nationwide by scope ·{' '}
                  <a href={`mailto:${COMPANY.email}`} className="inline-link-dark">
                    {COMPANY.email}
                  </a>
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <HoldToCommitButton
                    onCommit={() => navigate('/proposal')}
                    className="btn-on-dark"
                  >
                    Request a Proposal
                  </HoldToCommitButton>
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
              <div className="lg:col-span-5">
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

          <div className="mt-8">
            <SiteTeardownSimulator />
          </div>
        </div>
      </section>
    </div>
  );
}
