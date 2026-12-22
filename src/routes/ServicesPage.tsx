import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DarkPageHero, DarkSectionRule, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { SERVICE_DETAILS, SERVICE_GROUPS } from '../content/services';
import { Link } from '../lib/router';

export function ServicesPage() {
  const meta = findRoute('/services');

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Services"
        label="Business · Public sector · Shared infrastructure"
        title="Choose the work your website needs."
        description="Start with the task that breaks down today. We’ll define the pages, connections and support needed to fix it."
        media={SITE_MEDIA.processBlueprint}
        compact
      />

      {SERVICE_GROUPS.map((grp, groupIndex) => {
        const items = SERVICE_DETAILS.filter((s) => s.group === grp.group);
        const isDark = groupIndex % 2 === 1;
        const Wrapper = isDark ? DarkSectionRule : SectionRule;

        return (
          <Wrapper
            key={grp.group}
            className={isDark ? 'bg-[var(--ink)]' : 'bg-[var(--paper)] text-[var(--text)]'}
          >
            <div className="container-fyter grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4 space-y-2.5">
                <FigureCaption figure={`0${groupIndex + 1}`} label={grp.group} tone={isDark ? 'dark' : 'light'} />
                <h2 className={`section-heading ${isDark ? 'text-white' : 'text-[var(--text)]'}`}>{grp.group}</h2>
                <p className={`text-sm leading-relaxed ${isDark ? 'text-[#c4d5eb]' : 'text-[var(--secondary)]'}`}>
                  {grp.summary}
                </p>
              </div>
              <div className="lg:col-span-8">
                <ul
                  className={`divide-y border-t border-b ${
                    isDark ? 'divide-[var(--ink-border)] border-[var(--ink-border)]' : 'divide-[var(--hairline)] border-[var(--hairline)]'
                  }`}
                >
                  {items.map((service) => (
                    <li key={service.slug} className="py-6">
                      <Link to={service.path} className="group block space-y-2">
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <span className={`${isDark ? 'figure-label-dark' : 'figure-label'} block`}>
                              Service {service.figureNumber}
                            </span>
                            <h3
                              className={`text-xl md:text-2xl font-bold transition-colors ${
                                isDark
                                  ? 'text-white group-hover:text-[#82b5ff]'
                                  : 'text-[var(--text)] group-hover:text-[var(--primary)]'
                              }`}
                            >
                              {service.heading}
                            </h3>
                          </div>
                          <ArrowRight
                            size={20}
                            aria-hidden="true"
                            className={`mt-2 shrink-0 transition-transform duration-150 group-hover:translate-x-1 ${
                              isDark ? 'text-[#66a3ff]' : 'text-[var(--primary)]'
                            }`}
                          />
                        </div>
                        <p className={`prose-measure ${isDark ? 'text-[#cad9ec]' : 'text-[var(--secondary)]'}`}>
                          {service.intro}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Wrapper>
        );
      })}

      <DarkSectionRule className="bg-[var(--obsidian)]">
        <div className="container-fyter flex flex-wrap items-center justify-between gap-5">
          <div>
            <h2 className="text-2xl font-bold text-white">Not sure which service applies?</h2>
            <p className="text-[#c4d5eb] mt-1">
              Share your website and one task visitors struggle to complete.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/proposal" className="btn-on-dark">
              Request a Proposal
            </Link>
            <Link to="/audit" className="btn-ghost-dark">
              Get a Free Website Audit
            </Link>
          </div>
        </div>
      </DarkSectionRule>
    </div>
  );
}
