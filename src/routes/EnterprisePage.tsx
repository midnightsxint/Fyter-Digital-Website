import { OwnerPreview } from '../components/OwnerPreview';
import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { DarkPageHero, DarkSectionRule, FigureCaption, SectionRule } from '../components/EditorialPrimitives';
import { SITE_MEDIA } from '../config/media';
import { findRoute } from '../config/routes';
import { buildProposalHref } from '../lib/proposalPreset';
import { Link } from '../lib/router';

interface OneHouseNode {
  id: 'shared-standards' | 'location-details' | 'customer-contact' | 'owner-review';
  step: string;
  title: string;
  covers: string;
  handoff: string;
  holidayExample: string;
}

const ONE_HOUSE_NODES: readonly OneHouseNode[] = [
  {
    id: 'shared-standards',
    step: '01',
    title: 'Shared standards',
    covers: 'Domains, page templates, approved media and roles.',
    handoff: 'Central standards establish locked templates and access boundaries before any branch submits an edit.',
    holidayExample: 'Defines the standard holiday-hours block layout and which roles may approve exceptions.',
  },
  {
    id: 'location-details',
    step: '02',
    title: 'Location details',
    covers: 'Hours, offers, signage, local listing access and manager review.',
    handoff: 'Branch managers submit local changes (such as holiday hours or a temporary closure) for review.',
    holidayExample: 'Location submits an exception: "Close at 3:00 pm on Friday for local inventory."',
  },
  {
    id: 'customer-contact',
    step: '03',
    title: 'Customer contact',
    covers: 'CRM routing, review links and follow-up.',
    handoff: 'Verified website updates align with inquiry routing and local follow-up instructions.',
    holidayExample: 'Manager reviews it, website update is checked and confirmation notes update customer messaging.',
  },
  {
    id: 'owner-review',
    step: '04',
    title: 'Owner review',
    covers: 'Exceptions, launch checklists and reporting.',
    handoff: 'Owners review exceptions across sites and track any external directory updates still awaiting confirmation.',
    holidayExample: 'External listings await confirmation from third-party directory providers before marking complete.',
  },
] as const;

export function EnterprisePage() {
  const meta = findRoute('/enterprise');
  const [activeId, setActiveId] = useState<OneHouseNode['id']>('shared-standards');
  const [exampleActive, setExampleActive] = useState(false);
  const [exampleStep, setExampleStep] = useState(0);

  const activeNode = ONE_HOUSE_NODES.find((n) => n.id === activeId) ?? ONE_HOUSE_NODES[0];

  const handleReset = () => {
    setActiveId('shared-standards');
    setExampleActive(false);
    setExampleStep(0);
  };

  const handleWalkthrough = () => {
    if (!exampleActive) {
      setExampleActive(true);
      setExampleStep(0);
      setActiveId('location-details');
      return;
    }
    const sequence: OneHouseNode['id'][] = ['location-details', 'customer-contact', 'owner-review', 'shared-standards'];
    const nextIdx = (exampleStep + 1) % sequence.length;
    setExampleStep(nextIdx);
    setActiveId(sequence[nextIdx]);
  };

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Enterprise"
        label="Concept architecture"
        title="One operating standard. Room for local decisions."
        description="ONE HOUSE is FYTER Digital’s design concept for managing digital work across locations. It grew from the practical challenge of coordinating a retail website, local listings and in-store media."
        media={SITE_MEDIA.p15WarehouseOps}
        footnote={
          <p className="text-sm font-medium text-[#d8e6f8] border-t border-[var(--ink-border)] pt-4 max-w-xl">
            This example illustrates a proposed workflow. It is not a live customer system.
          </p>
        }
      />

      <DarkSectionRule id="one-house-diagram" className="bg-[var(--ink)]">
        <div className="container-fyter space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <FigureCaption figure="Concept" label="Interactive workflow" tone="dark" className="mb-2" />
              <h2 className="section-heading text-white">ONE HOUSE handoff overview.</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={handleWalkthrough} className="btn-on-dark text-sm">
                {exampleActive ? 'Next step: Change holiday hours' : 'Walk through: Change holiday hours'}
              </button>
              <button type="button" onClick={handleReset} className="btn-ghost-dark text-sm gap-1.5">
                <RotateCcw size={15} aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Interactive node controls */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4" role="group" aria-label="ONE HOUSE architecture nodes">
              {ONE_HOUSE_NODES.map((node) => {
                const isSelected = node.id === activeId;
                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setActiveId(node.id);
                    }}
                    className={`min-h-[132px] rounded-xl border p-5 text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-2 border-[#5ea0ff] bg-[#10294d] shadow-[0_14px_32px_-18px_rgba(21,94,239,0.7)]'
                        : 'border-[var(--ink-border)] bg-[var(--ink-surface)]/80 hover:border-[#3d68a1] hover:bg-[#0e223f]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="figure-label-dark">{node.step}</span>
                      {isSelected && <span className="text-xs font-semibold text-[#82b5ff]">Selected</span>}
                    </div>
                    <div className="mt-3">
                      <span className="block text-lg font-bold text-white">{node.title}</span>
                      <span className="block mt-1 text-sm text-[#c4d5eb]">{node.covers}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active node detail panel */}
            <div
              className="lg:col-span-5 surface-dark rounded-xl p-6 md:p-7 space-y-4 border-[#2b4d7c]"
              aria-live="polite"
            >
              <p className="figure-label-dark">
                Node {activeNode.step} · {exampleActive ? 'Holiday hours example' : 'Proposed handoff'}
              </p>
              <h3 className="text-2xl font-bold text-white">{activeNode.title}</h3>
              <p className="text-sm text-[#e1ebfa] leading-relaxed">{activeNode.covers}</p>
              <div className="pt-3 border-t border-[var(--ink-border)] space-y-2">
                <p className="figure-label-dark">Handoff</p>
                <p className="text-sm text-[#c4d5eb] leading-relaxed">{activeNode.handoff}</p>
              </div>
              <div className="pt-3 border-t border-[var(--ink-border)] space-y-2">
                <p className="figure-label-dark">Example: Change holiday hours</p>
                <p className="text-sm font-medium text-white leading-relaxed">{activeNode.holidayExample}</p>
              </div>
            </div>
          </div>

          {/* Equivalent accessible ordered list */}
          <div className="border-t border-[var(--ink-border)] pt-6">
            <h3 className="text-base font-bold text-white mb-3">Text equivalent: full workflow sequence</h3>
            <ol className="list-decimal pl-5 space-y-2 text-sm text-[#c4d5eb] max-w-[72ch]">
              {ONE_HOUSE_NODES.map((node) => (
                <li key={node.id}>
                  <strong className="text-white">{node.title}:</strong> {node.covers} {node.handoff}
                </li>
              ))}
              <li>
                <strong className="text-white">Example sequence (“Change holiday hours”):</strong> location submits
                an exception → manager reviews it → website update is checked → external listings await confirmation.
              </li>
            </ol>
          </div>
        </div>
      </DarkSectionRule>

      <div id="owner-preview"><OwnerPreview /></div>
      <SectionRule id="pilot" className="bg-[var(--paper)] text-[var(--text)]">
        <div className="container-fyter space-y-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <FigureCaption figure="Pilot" label="Scoped rollout" />
              <h2 className="section-heading">Start with one location.</h2>
              <p className="text-[var(--secondary)] prose-measure">
                Identify a repeatable task, confirm access and test the handoff before expanding. Loyalty, inventory,
                point-of-sale connections and automated reporting require separate feasibility and data reviews.
              </p>
            </div>
            <div className="shrink-0">
              <Link to={buildProposalHref({ division: 'enterprise', service: 'multi-location' })} className="btn-primary">
                Discuss a Multi-Location Project
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <figure className="overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--wash)]">
              <img
                src={SITE_MEDIA.p17TeamReview.src}
                width={SITE_MEDIA.p17TeamReview.width}
                height={SITE_MEDIA.p17TeamReview.height}
                alt={SITE_MEDIA.p17TeamReview.alt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className={`aspect-[16/10] w-full object-cover ${SITE_MEDIA.p17TeamReview.objectPosition ?? 'object-top'}`}
              />
              <figcaption className="px-4 py-3 text-xs border-t border-[var(--hairline)] space-y-0.5">
                <span className="block font-semibold text-[var(--text)]">Manager &amp; team review</span>
                <span className="block text-[11px] text-[var(--secondary)]">{SITE_MEDIA.p17TeamReview.note}</span>
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--wash)]">
              <img
                src={SITE_MEDIA.p20SupportTeam.src}
                width={1400}
                height={933}
                alt={SITE_MEDIA.p20SupportTeam.alt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="aspect-[16/10] w-full object-cover object-top"
              />
              <figcaption className="px-4 py-3 text-xs border-t border-[var(--hairline)] space-y-0.5">
                <span className="block font-semibold text-[var(--text)]">Assigned task ownership &amp; follow-up</span>
                <span className="block text-[11px] text-[var(--secondary)]">{SITE_MEDIA.p20SupportTeam.note}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
