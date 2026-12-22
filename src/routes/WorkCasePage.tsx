import React, { useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { MunicipalSearchPreviewWidget, ServiceEstimatePreviewWidget } from '../components/DemoWidgets';
import { DarkPageHero, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { getPublishedProject } from '../content/projects';
import { Link } from '../lib/router';
import { NotFoundPage } from './NotFoundPage';

export function WorkCasePage({ slug }: { slug: string }) {
  const project = getPublishedProject(slug);
  const [viewportMode, setViewportMode] = useState<'wide' | 'phone'>('wide');
  if (!project) return <NotFoundPage />;
  const meta = findRoute(project.casePath);

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure={project.division}
        label={project.classification}
        title={project.headline}
        description={project.summary}
        media={project.division === 'Government' ? SITE_MEDIA.municipalCivic : SITE_MEDIA.commercialShowcase}
        actions={
          <>
            {!project.publication && <Link to={project.demoPath} className="btn-on-dark">
              {project.demoCtaLabel}
            </Link>}
            <Link
              to={project.division === 'Government' ? '/government/procurement' : '/proposal?division=commercial'}
              className="btn-ghost-dark"
            >
              {project.division === 'Government' ? 'Procurement & Qualifications' : 'Request a Website Proposal'}
            </Link>
          </>
        }
      />

      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <FigureCaption figure={project.publication ? 'Project evidence' : 'Interactive excerpt'} label={project.publication?.status ?? 'Try it directly'} className="mb-1" />
              <p className="text-sm text-[var(--secondary)]">{project.tryPrompt}</p>
            </div>
            <div
              role="group"
              aria-label="Preview width"
              className="hidden md:inline-flex items-center rounded-md border border-[var(--control-border)] bg-[var(--paper)] p-1"
            >
              <button
                type="button"
                aria-pressed={viewportMode === 'wide'}
                onClick={() => setViewportMode('wide')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded px-3 text-xs font-semibold cursor-pointer ${
                  viewportMode === 'wide' ? 'bg-[var(--obsidian)] text-white' : 'text-[var(--text)] hover:bg-[var(--wash)]'
                }`}
              >
                <Monitor size={14} aria-hidden="true" />
                <span>Wide</span>
              </button>
              <button
                type="button"
                aria-pressed={viewportMode === 'phone'}
                onClick={() => setViewportMode('phone')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded px-3 text-xs font-semibold cursor-pointer ${
                  viewportMode === 'phone' ? 'bg-[var(--obsidian)] text-white' : 'text-[var(--text)] hover:bg-[var(--wash)]'
                }`}
              >
                <Smartphone size={14} aria-hidden="true" />
                <span>Phone</span>
              </button>
            </div>
          </div>

          <div
            className={`preview-frame rounded-xl border border-[var(--control-border)] bg-[var(--paper)] p-5 md:p-6 shadow-[0_18px_40px_-24px_rgba(3,10,20,0.3)] ${
              viewportMode === 'phone' ? 'preview-frame-phone' : 'preview-frame-wide'
            }`}
          >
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
              <MunicipalSearchPreviewWidget showContainerSplit maxResults={5} />
            )}
          </div>
        </div>
      </SectionRule>

      <SectionRule className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[var(--text)]">Objective</h2>
              <p className="text-[var(--secondary)] leading-relaxed prose-measure">{project.objective}</p>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[var(--text)]">Challenge</h2>
              <p className="text-[var(--secondary)] leading-relaxed prose-measure">{project.challenge}</p>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[var(--text)]">FYTER contribution &amp; implementation</h2>
              <p className="text-[var(--secondary)] leading-relaxed prose-measure">{project.fyterContribution}</p>
              <p className="text-[var(--secondary)] leading-relaxed prose-measure">{project.implementation}</p>
            </div>
            <div className="space-y-3">
              <h2 className="text-xl font-bold text-[var(--text)]">Included functionality</h2>
              <ul className="list-disc pl-5 space-y-1.5 text-[var(--secondary)] prose-measure">
                {project.functionality.map((fn) => (
                  <li key={fn}>{fn}</li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="on-dark surface-dark rounded-xl p-6 space-y-4">
              <p className="figure-label-dark">Project record</p>
              <dl className="space-y-3 text-sm divide-y divide-[var(--ink-border)]">
                <div className="pt-2">
                  <dt className="text-[#9ec5ff]">Industry</dt>
                  <dd className="font-semibold text-white mt-0.5">{project.industry}</dd>
                </div>
                <div className="pt-3">
                  <dt className="text-[#9ec5ff]">Relationship</dt>
                  <dd className="font-semibold text-white capitalize mt-0.5">{project.relationship}</dd>
                </div>
                <div className="pt-3">
                  <dt className="text-[#9ec5ff]">Permission scope</dt>
                  <dd className="text-[#d4e2f4] mt-0.5 leading-relaxed">{project.permissionScope}</dd>
                </div>
                {project.publication && <div className="space-y-2 pt-3">
                  <dt>Project scope · {project.publication.status}</dt>
                  <dd>{project.publication.scope}</dd>
                  <dt>Delivered services</dt>
                  <dd>{project.publication.services.join(', ')}</dd>
                  {project.publication.testimonial && <><dt>Testimonial</dt><dd>
                    <blockquote>“{project.publication.testimonial.quote}”</blockquote>
                    {project.publication.testimonial.attribution}
                  </dd></>}
                </div>}
                {project.verifiedOutcome && (
                  <div className="pt-3">
                    <dt>Verified result · <time dateTime={project.verifiedOutcome.date}>{project.verifiedOutcome.date}</time></dt>
                    <dd>{project.verifiedOutcome.statement}</dd>
                  </div>
                )}
              </dl>
              {project.approvedExternalLink && <a href={project.approvedExternalLink} className="inline-link-dark">Visit the approved project</a>}
              {!project.publication && <Link to={project.demoPath} className="btn-on-dark w-full">
                {project.demoCtaLabel}
              </Link>}
            </div>
          </aside>
        </div>
      </SectionRule>
    </div>
  );
}
