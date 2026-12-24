import React, { useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { MunicipalSearchPreviewWidget, ServiceEstimatePreviewWidget } from '../components/DemoWidgets';
import { DarkPageHero, DarkSectionRule, SectionRule } from '../components/EditorialPrimitives';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { PUBLISHED_PROJECTS } from '../content/projects';
import { Link } from '../lib/router';

export function WorkPage() {
  const meta = findRoute('/work');
  const [viewportMode, setViewportMode] = useState<'wide' | 'phone'>('wide');

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Our Work"
        label="Original FYTER demonstrations"
        title="Try a task before you choose a developer."
        description="These original FYTER demonstrations let you test the experience on your own device. They use fictional information."
        media={SITE_MEDIA.heroBackdrop}
        compact
        aside={
          <div className="flex lg:justify-end">
            {/* Wide / Phone container-query preview control (desktop only) */}
            <div
              role="group"
              aria-label="Preview width"
              className="hidden md:inline-flex items-center rounded-lg border border-[#325482] bg-[#071426]/90 p-1 shrink-0"
            >
              <button
                type="button"
                aria-pressed={viewportMode === 'wide'}
                onClick={() => setViewportMode('wide')}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 text-sm font-semibold cursor-pointer transition-colors ${
                  viewportMode === 'wide' ? 'bg-[var(--primary)] text-white' : 'text-[#cbd9ed] hover:text-white hover:bg-[#102542]'
                }`}
              >
                <Monitor size={15} aria-hidden="true" />
                <span>Wide view</span>
              </button>
              <button
                type="button"
                aria-pressed={viewportMode === 'phone'}
                onClick={() => setViewportMode('phone')}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 text-sm font-semibold cursor-pointer transition-colors ${
                  viewportMode === 'phone' ? 'bg-[var(--primary)] text-white' : 'text-[#cbd9ed] hover:text-white hover:bg-[#102542]'
                }`}
              >
                <Smartphone size={15} aria-hidden="true" />
                <span>Phone view</span>
              </button>
            </div>
          </div>
        }
      />

      {PUBLISHED_PROJECTS.map((project, idx) => {
        const isDark = idx % 2 === 1;
        const Wrapper = isDark ? DarkSectionRule : SectionRule;

        return (
          <Wrapper
            key={project.slug}
            className={isDark ? 'bg-[var(--ink)]' : 'bg-[var(--wash)] text-[var(--text)]'}
          >
            <div className="container-fyter space-y-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl space-y-2">
                  <p className={isDark ? 'figure-label-dark' : 'figure-label'}>{project.classification}</p>
                  <h2 className={`section-heading ${isDark ? 'text-white' : 'text-[var(--text)]'}`}>
                    {project.headline}
                  </h2>
                  <p className={`prose-measure ${isDark ? 'text-[#cad9ec]' : 'text-[var(--secondary)]'}`}>
                    {project.summary}
                  </p>
                  {project.slug === 'municipal-services' && (
                    <Link to="/government#local-pilot" className={isDark ? 'inline-link-dark inline-block py-3' : 'inline-link inline-block py-3'}>
                      See the separate publishing pilot
                    </Link>
                  )}
                </div>
                <div className="flex flex-wrap gap-3 shrink-0">
                  {!project.publication && <Link to={project.demoPath} className={isDark ? 'btn-on-dark' : 'btn-primary'}>
                    {project.demoCtaLabel}
                  </Link>}
                  <Link to={project.casePath} className={isDark ? 'btn-ghost-dark' : 'btn-secondary'}>
                    Read {project.displayName} overview
                  </Link>
                </div>
              </div>

              {/* Real responsive component excerpt driven by CSS container queries */}
              <div
                className={`preview-frame rounded-xl border p-5 md:p-6 shadow-[0_20px_48px_-26px_rgba(3,10,20,0.45)] ${
                  isDark
                    ? 'border-[#335a8e] bg-[var(--paper)] text-[var(--text)]'
                    : 'border-[var(--control-border)] bg-[var(--paper)] text-[var(--text)]'
                } ${viewportMode === 'phone' ? 'preview-frame-phone' : 'preview-frame-wide'}`}
              >
                <div className="mb-4 pb-3 border-b border-[var(--hairline)] flex flex-wrap items-center justify-between gap-2">
                  <span className="figure-label">
                    {project.displayName} · {viewportMode === 'phone' ? 'Phone layout (390px max)' : 'Wide layout'}
                  </span>
                  <span className="text-xs text-[var(--secondary)]">{project.tryPrompt}</span>
                </div>

                {project.publication ? (
                <div className="space-y-4">
                  {project.publication.captures.map(capture => <figure key={capture.src}>
                    <img src={capture.src} alt={capture.alt} width={capture.width} height={capture.height}
                      loading="lazy" className="rounded-lg w-full h-auto" />
                    <figcaption className="mt-2 text-sm">Captured {capture.date}</figcaption>
                  </figure>)}
                </div>
              ) : project.slug === 'service-estimate' ? (
                  <ServiceEstimatePreviewWidget showContainerSplit />
                ) : (
                  <MunicipalSearchPreviewWidget showContainerSplit maxResults={4} />
                )}
              </div>
            </div>
          </Wrapper>
        );
      })}
    </div>
  );
}
