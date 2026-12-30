import { DirectContact } from '../components/DirectContact';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DarkPageHero, SectionRule } from '../components/EditorialPrimitives';
import { DraftDetails, ErrorSummaryBox, FieldError, DeliveryBanner } from '../components/InquiryFeedback';
import { InquiryStudioRail } from '../components/InquiryStudioRail';
import { SITE_MEDIA } from '../config/media';
import { getCommercialTier } from '../config/pricing';
import { findRoute } from '../config/routes';
import { SERVICE_DETAILS } from '../content/services';
import {
  buildProposalHref,
  defaultServiceFor,
  describeProposalSelection,
  hasPresetConflict,
  parseProposalPreset,
} from '../lib/proposalPreset';
import { Link, useRouter } from '../lib/router';
import { useInquiryDelivery } from '../lib/useInquiryDelivery';
import type { Division, ServiceSlugOption } from '../shared/inquirySchema';

export function ProposalPage() {
  const meta = findRoute('/proposal');
  const { location, navigate } = useRouter();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);

  const initialPreset = useMemo(() => parseProposalPreset(params), []);
  const [division, setDivision] = useState<Division>(initialPreset.division);
  const [selectedService, setSelectedService] = useState<ServiceSlugOption>(initialPreset.service);
  const [selectedTier, setSelectedTier] = useState<string | undefined>(initialPreset.tier);
  const [conflictNotice, setConflictNotice] = useState<boolean>(() => hasPresetConflict(params));
  const [pendingSwitch, setPendingSwitch] = useState<{
    division: Division;
    service: ServiceSlugOption;
    tier?: string;
    source: 'toggle' | 'url';
    href?: string;
  } | null>(null);

  const lastSearchRef = useRef<string>(location.search);
  const scopeSectionRef = useRef<HTMLElement>(null);

  // Separate state maps per division so hidden fields NEVER leak across division switches.
  const [commercial, setCommercial] = useState({
    name: '',
    business: '',
    email: '',
    objectives: '',
    phone: '',
    currentSite: '',
    industry: '',
    budget: '',
    timeline: '',
    notes: '',
    locationCount: '',
    existingSystems: '',
    websiteTrap: '',
  });

  const [government, setGovernment] = useState({
    organization: '',
    name: '',
    email: '',
    scope: '',
    department: '',
    position: '',
    currentSite: '',
    rfpReference: '',
    solicitationUrl: '',
    deadline: '',
    deadlineTime:'',
    deadlineTimezone: '',
    additionalInfo: '',
    websiteTrap: '',
  });

  const delivery = useInquiryDelivery();
  useEffect(()=>{
    for(const key of Object.keys(delivery.errors)){
      const details=document.getElementById('field-'+key)?.closest('details');
      if(details) details.open=true;
    }
  },[delivery.errors]);

  const hasExclusiveText = (from: Division, to: Division): boolean => {
    if (from === to) return false;
    if (from !== 'government' && to === 'government') {
      return Boolean(
        commercial.objectives.trim() ||
          commercial.business.trim() ||
          commercial.locationCount.trim() ||
          commercial.existingSystems.trim(),
      );
    }
    if (from === 'government' && to !== 'government') {
      return Boolean(
        government.scope.trim() ||
          government.organization.trim() ||
          government.rfpReference.trim() ||
          government.solicitationUrl.trim() ||
          government.deadline.trim() ||
          government.deadlineTime.trim() ||
          government.deadlineTimezone.trim(),
      );
    }
    return false;
  };

  const applySelection = (
    nextDiv: Division,
    nextService: ServiceSlugOption,
    nextTier: string | undefined,
    syncUrl: boolean,
  ) => {
    const safeTier = nextDiv === 'government' ? undefined : nextTier;
    setDivision(nextDiv);
    setSelectedService(nextService);
    setSelectedTier(safeTier);
    setPendingSwitch(null);
    delivery.clearErrors();
    delivery.invalidateDraft();

    if (nextDiv === 'government' && division !== 'government') {
      setCommercial((prev) => ({ ...prev, locationCount: '', existingSystems: '' }));
    }

    if (syncUrl) {
      const nextHref = buildProposalHref({ division: nextDiv, service: nextService, tier: safeTier });
      const nextSearch = nextHref.includes('?') ? nextHref.slice(nextHref.indexOf('?')) : '';
      lastSearchRef.current = nextSearch;
      if (nextSearch !== location.search) {
        navigate(nextHref, { replace: true, preserveScroll: true, focusMain: false });
      }
    }
  };

  // Strip commercial tier from URL immediately on conflicting government preset.
  useEffect(() => {
    if (hasPresetConflict(params)) {
      setConflictNotice(true);
      const clean = parseProposalPreset(params);
      const cleanHref = buildProposalHref(clean);
      const cleanSearch = cleanHref.includes('?') ? cleanHref.slice(cleanHref.indexOf('?')) : '';
      lastSearchRef.current = cleanSearch;
      navigate(cleanHref, { replace: true, preserveScroll: true, focusMain: false });
    }
  }, [params, navigate]);

  // Apply deliberate URL preset changes without wiping partially filled forms on ordinary rerenders.
  useEffect(() => {
    if (location.search === lastSearchRef.current) return;
    lastSearchRef.current = location.search;
    const parsedParams = new URLSearchParams(location.search);
    const next = parseProposalPreset(parsedParams);
    if (hasPresetConflict(parsedParams)) {
      setConflictNotice(true);
    } else if (next.division !== 'government') {
      setConflictNotice(false);
    }
    if (hasExclusiveText(division, next.division)) {
      setPendingSwitch({
        division: next.division,
        service: next.service,
        tier: next.tier,
        source: 'url',
        href: buildProposalHref(next),
      });
      return;
    }
    applySelection(next.division, next.service, next.tier, false);
  }, [location.search]);

  const handleDivisionChange = (next: Division) => {
    if (next === division) return;
    const nextService = defaultServiceFor(next);
    const nextTier = undefined;
    setConflictNotice(false);
    if (hasExclusiveText(division, next)) {
      setPendingSwitch({ division: next, service: nextService, tier: nextTier, source: 'toggle' });
      return;
    }
    applySelection(next, nextService, nextTier, true);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (division === 'government') {
      const payload = {
        kind: 'government_proposal' as const,
        organization: government.organization,
        name: government.name,
        email: government.email,
        service: selectedService,
        scope: government.scope,
        department: government.department,
        position: government.position,
        currentSite: government.currentSite,
        rfpReference: government.rfpReference,
        solicitationUrl: government.solicitationUrl,
        deadline: government.deadline,
        deadlineTime:government.deadlineTime,
        deadlineTimezone: government.deadlineTimezone,
        additionalInfo: government.additionalInfo,
        sourceRoute: '/proposal' as const,
        websiteTrap: government.websiteTrap,
      };
      void delivery.submit(payload, {
        Organization: government.organization,
        Contact: government.name,
        Email: government.email,
        Service: selectedService,
        Scope: government.scope,
        'RFP reference': government.rfpReference || undefined,
        Deadline: government.deadline
          ? [government.deadline,government.deadlineTime,government.deadlineTimezone].filter(Boolean).join(' ')
          : undefined,
      });
      return;
    }

    if (division === 'enterprise') {
      const payload = {
        kind: 'enterprise_proposal' as const,
        name: commercial.name,
        business: commercial.business,
        email: commercial.email,
        service: selectedService,
        objectives: commercial.objectives,
        phone: commercial.phone,
        currentSite: commercial.currentSite,
        industry: commercial.industry,
        budget: commercial.budget,
        timeline: commercial.timeline,
        notes: commercial.notes,
        tier: selectedTier,
        locationCount: commercial.locationCount,
        existingSystems: commercial.existingSystems,
        sourceRoute: '/proposal' as const,
        websiteTrap: commercial.websiteTrap,
      };
      void delivery.submit(payload, {
        Organization: commercial.business,
        Contact: commercial.name,
        Email: commercial.email,
        Service: selectedService,
        Tier: selectedTier,
        Locations: commercial.locationCount || undefined,
      });
      return;
    }

    const payload = {
      kind: 'commercial_proposal' as const,
      name: commercial.name,
      business: commercial.business,
      email: commercial.email,
      service: selectedService,
      objectives: commercial.objectives,
      phone: commercial.phone,
      currentSite: commercial.currentSite,
      industry: commercial.industry,
      budget: commercial.budget,
      timeline: commercial.timeline,
      notes: commercial.notes,
      tier: selectedTier,
      sourceRoute: '/proposal' as const,
      websiteTrap: commercial.websiteTrap,
    };
    void delivery.submit(payload, {
      Business: commercial.business,
      Contact: commercial.name,
      Email: commercial.email,
      Service: selectedService,
      Tier: selectedTier,
    });
  };

  const activeTierObj = division !== 'government' ? getCommercialTier(selectedTier) : undefined;
  const scopeSummary = describeProposalSelection({
    division,
    service: selectedService,
    tier: division === 'government' ? undefined : (selectedTier as ReturnType<typeof parseProposalPreset>['tier']),
  });

  return (
    <div className="bg-[var(--obsidian)]">
      <DarkPageHero
        breadcrumbs={meta?.breadcrumb ?? []}
        figure="Proposal"
        label="Written scope request"
        title="Tell us what the site needs to do."
        description="Choose your organization type so we can ask the right questions."
        media={SITE_MEDIA.p25ProposalPlanning}
        compact
      />

      <SectionRule className="bg-[var(--wash)] text-[var(--text)]">
        <div className="container-fyter">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <DeliveryBanner mode={delivery.deliveryMode} />

              {delivery.deliveryMode === 'direct' ? null : delivery.phase === 'accepted' ? (
                <div
                  tabIndex={-1}
                  data-inquiry-outcome
                  role="status"
                  className="branded-panel border-2 border-[var(--success-border)] p-6 md:p-8 space-y-4"
                >
              <h2 className="text-2xl font-bold text-[var(--text)]">
                {delivery.receipt?.capture === 'first-party'
                  ? 'Your request is saved.'
                  : 'Request received for processing.'}
              </h2>
              <p>
                {delivery.receipt?.capture === 'first-party'
                  ? 'FYTER stored your request for review. Staff notification and CRM delivery are unconfirmed. Keep your reference for follow-up.'
                  : delivery.receipt?.crmSyncStatus === 'synced'
                    ? 'Our intake relay reports that your request was recorded in the CRM.'
                    : 'Delivery to our team is not yet confirmed. Keep this reference for follow-up.'}
              </p>
              <p className="text-[var(--secondary)]">
                Reference{' '}
                <span className="font-mono break-all text-[var(--text)]">{delivery.receipt?.requestId}</span>
              </p>
              <button
                type="button"
                className="btn-primary mr-3"
                onClick={() => {
                  delivery.resetAttempt();
                  window.location.reload();
                }}
              >
                Start a new request
              </button>
              <Link to="/" className="btn-secondary">
                Return Home
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              onChange={delivery.invalidateDraft}
              noValidate
              className="branded-panel p-6 md:p-8 space-y-8"
            >
              <p className="text-sm text-[var(--secondary)]">
                Required fields are marked <span className="font-semibold text-[var(--text)]">*</span>. All
                other fields are optional unless indicated. Do not include passwords, payment data or confidential records.
              </p>

              {/* Selected scope summary shown before form details */}
              <div
                ref={scopeSectionRef as React.RefObject<HTMLDivElement>}
                tabIndex={-1}
                className="rounded-lg border border-[var(--hairline)] bg-[var(--wash)] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
                aria-label="Selected proposal scope"
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>
                    <span className="text-[var(--secondary)]">Type:</span>{' '}
                    <strong className="text-[var(--text)]">{scopeSummary.divisionLabel}</strong>
                  </span>
                  <span>
                    <span className="text-[var(--secondary)]">Service:</span>{' '}
                    <strong className="text-[var(--text)]">{scopeSummary.serviceLabel}</strong>
                  </span>
                  {scopeSummary.tierLabel && activeTierObj && (
                    <span>
                      <span className="text-[var(--secondary)]">Package:</span>{' '}
                      <strong className="text-[var(--text)]">
                        {scopeSummary.tierLabel} ({activeTierObj.priceLabel})
                      </strong>
                    </span>
                  )}
                </div>
                {activeTierObj && (
                  <button
                    type="button"
                    onClick={() => {
                      applySelection(division, selectedService, undefined, true);
                    }}
                    className="min-h-[40px] text-sm font-medium text-[var(--primary-text)] underline cursor-pointer hover:text-[var(--text)]"
                  >
                    Clear package
                  </button>
                )}
              </div>

              {conflictNotice && division === 'government' && (
                <p
                  role="status"
                  className="rounded-md border border-[var(--control-border)] bg-[var(--primary-soft)] px-4 py-2.5 text-sm text-[var(--text)]"
                >
                  Commercial packages do not apply to government requests, so the package selection was removed.
                </p>
              )}

              {pendingSwitch && (
                <div
                  role="alertdialog"
                  aria-labelledby="switch-confirm-title"
                  className="rounded-lg border-2 border-[var(--theme-accent)] bg-[var(--card-surface-alt)] p-4 space-y-3"
                >
                  <p id="switch-confirm-title" className="text-sm font-semibold text-[var(--text)]">
                    Switch to {describeProposalSelection({ division: pendingSwitch.division, service: pendingSwitch.service }).divisionLabel}?
                  </p>
                  <p className="text-sm text-[var(--secondary)]">
                    Changing between Business/Enterprise and Government hides incompatible unsent fields and clears any package selection.
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      className="btn-primary text-sm"
                      onClick={() => {
                        if (pendingSwitch.division === 'government') {
                          setCommercial((p) => ({ ...p, objectives: '', locationCount: '', existingSystems: '' }));
                        } else {
                          setGovernment((p) => ({
                            ...p,
                            scope: '',
                            rfpReference: '',
                            solicitationUrl: '',
                            deadline: '',
                            deadlineTime: '',
                            deadlineTimezone: '',
                          }));
                        }
                        applySelection(pendingSwitch.division, pendingSwitch.service, pendingSwitch.tier, true);
                      }}
                    >
                      Switch and clear incompatible fields
                    </button>
                    <button
                      type="button"
                      className="btn-secondary text-sm"
                      onClick={() => {
                        setPendingSwitch(null);
                        const revertHref = buildProposalHref({
                          division,
                          service: selectedService,
                          tier: division === 'government' ? undefined : selectedTier,
                        });
                        lastSearchRef.current = revertHref.includes('?') ? revertHref.slice(revertHref.indexOf('?')) : '';
                        navigate(revertHref, { replace: true, preserveScroll: true, focusMain: false });
                      }}
                    >
                      Keep current draft
                    </button>
                  </div>
                </div>
              )}

              {/* Organization type selector */}
              <fieldset>
                <legend className="text-base font-bold text-[var(--text)] mb-3">Organization type *</legend>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      { value: 'commercial', label: 'Business', desc: 'Single business or regional service' },
                      {
                        value: 'government',
                        label: 'Government',
                        desc: 'Town, city, county or public agency',
                      },
                      { value: 'enterprise', label: 'Enterprise', desc: 'Multiple locations or branches' },
                    ] as const
                  ).map((opt) => {
                    const active = division === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`flex min-h-[70px] cursor-pointer flex-col justify-center rounded-lg border px-4 py-3 transition-colors ${
                          active
                            ? 'border-2 border-[var(--theme-accent)] bg-[var(--primary-soft)]'
                            : 'border-[var(--control-border)] bg-[var(--input-surface)] hover:border-[var(--theme-accent)]/70 hover:bg-[var(--card-surface-alt)]'
                        }`}
                      >
                        <span className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
                          <input
                            type="radio"
                            name="division"
                            value={opt.value}
                            checked={active}
                            onChange={() => handleDivisionChange(opt.value)}
                            className="h-4 w-4 accent-[var(--primary)]"
                          />
                          <span>{opt.label}</span>
                        </span>
                        <span className="text-xs text-[var(--secondary)] pl-6 mt-0.5">{opt.desc}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <ErrorSummaryBox errors={delivery.errors} summaryRef={delivery.summaryRef} />

              {/* Accessible spam honeypot */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="field-websiteTrap">Leave this field empty</label>
                <input
                  id="field-websiteTrap"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={division === 'government' ? government.websiteTrap : commercial.websiteTrap}
                  onChange={(e) =>
                    division === 'government'
                      ? setGovernment((prev) => ({ ...prev, websiteTrap: e.target.value }))
                      : setCommercial((prev) => ({ ...prev, websiteTrap: e.target.value }))
                  }
                />
              </div>

              {/* Shared requested service select */}
              <div>
                <label
                  htmlFor="field-service"
                  className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                >
                  Requested service *
                </label>
                <select
                  id="field-service"
                  aria-invalid={Boolean(delivery.errors.service)}
                  aria-describedby={delivery.errors.service ? 'err-service' : undefined}
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value as ServiceSlugOption)}

                  className="form-control"
                >
                  <option value="general-scope">Full website project / not sure yet</option>
                  {SERVICE_DETAILS.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.shortTitle}
                    </option>
                  ))}
                </select>
                <FieldError id="err-service" message={delivery.errors.service} />
              </div>

              {division === 'government' ? (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="field-organization"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Municipality or organization *
                      </label>
                      <input
                        id="field-organization"
                        aria-invalid={Boolean(delivery.errors.organization)}
                        aria-describedby={delivery.errors.organization ? 'err-organization' : undefined}
                        type="text"
                        autoComplete="organization"
                        value={government.organization}
                        onChange={(e) => setGovernment((p) => ({ ...p, organization: e.target.value }))}

                        className="form-control"
                      />
                      <FieldError id="err-organization" message={delivery.errors.organization} />
                    </div>
                    <div>
                      <label
                        htmlFor="field-name"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Contact name *
                      </label>
                      <input
                        id="field-name"
                        aria-invalid={Boolean(delivery.errors.name)}
                        aria-describedby={delivery.errors.name ? 'err-name' : undefined}
                        type="text"
                        autoComplete="name"
                        value={government.name}
                        onChange={(e) => setGovernment((p) => ({ ...p, name: e.target.value }))}

                        className="form-control"
                      />
                      <FieldError id="err-name" message={delivery.errors.name} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="field-email"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Official email *
                      </label>
                      <input
                        id="field-email"
                        aria-invalid={Boolean(delivery.errors.email)}
                        aria-describedby={delivery.errors.email ? 'err-email' : undefined}
                        type="email"
                        autoComplete="email"
                        value={government.email}
                        onChange={(e) => setGovernment((p) => ({ ...p, email: e.target.value }))}

                        className="form-control"
                      />
                      <FieldError id="err-email" message={delivery.errors.email} />
                    </div>
                    <div>
                      <label
                        htmlFor="field-department"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Department (optional)
                      </label>
                      <input
                        id="field-department"
                        aria-invalid={Boolean(delivery.errors.department)}
                        aria-describedby={delivery.errors.department ? 'err-department' : undefined}
                        type="text"
                        value={government.department}
                        onChange={(e) => setGovernment((p) => ({ ...p, department: e.target.value }))}
                        className="form-control"
                      />
                      <FieldError id="err-department" message={delivery.errors.department} />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="field-scope"
                      className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                    >
                      Project scope *
                    </label>
                    <textarea
                      id="field-scope"
                      aria-invalid={Boolean(delivery.errors.scope)}
                      aria-describedby={delivery.errors.scope ? 'err-scope' : undefined}
                      rows={4}
                      value={government.scope}
                      onChange={(e) => setGovernment((p) => ({ ...p, scope: e.target.value }))}

                      placeholder="Describe resident tasks, content migration needs, editing roles or public notice goals."
                      className="form-control"
                    />
                    <FieldError id="err-scope" message={delivery.errors.scope} />
                  </div>

                  <details className="proposal-extras space-y-5">
                    <summary className="cursor-pointer min-h-11 font-semibold py-2">Staff and solicitation details (optional)</summary>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="field-position"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Position / title (optional)
                      </label>
                      <input
                        id="field-position"
                        aria-invalid={Boolean(delivery.errors.position)}
                        aria-describedby={delivery.errors.position ? 'err-position' : undefined}
                        type="text"
                        autoComplete="organization-title"
                        value={government.position}
                        onChange={(e) => setGovernment((p) => ({ ...p, position: e.target.value }))}
                        className="form-control"
                      />
                      <FieldError id="err-position" message={delivery.errors.position} />
                    </div>
                    <div>
                      <label
                        htmlFor="field-currentSite"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Current public website (optional)
                      </label>
                      <input
                        id="field-currentSite"
                        aria-invalid={Boolean(delivery.errors.currentSite)}
                        aria-describedby={delivery.errors.currentSite ? 'err-currentSite' : undefined}
                        type="url"
                        placeholder="https://example.org"
                        value={government.currentSite}
                        onChange={(e) => setGovernment((p) => ({ ...p, currentSite: e.target.value }))}

                        className="form-control"
                      />
                      <FieldError id="err-currentSite" message={delivery.errors.currentSite} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="field-rfpReference"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        RFP / solicitation reference (optional)
                      </label>
                      <input
                        id="field-rfpReference"
                        aria-invalid={Boolean(delivery.errors.rfpReference)}
                        aria-describedby={delivery.errors.rfpReference ? 'err-rfpReference' : undefined}
                        type="text"
                        value={government.rfpReference}
                        onChange={(e) => setGovernment((p) => ({ ...p, rfpReference: e.target.value }))}
                        className="form-control"
                      />
                      <FieldError id="err-rfpReference" message={delivery.errors.rfpReference} />
                    </div>
                    <div>
                      <label
                        htmlFor="field-solicitationUrl"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Public solicitation URL (optional)
                      </label>
                      <input
                        id="field-solicitationUrl"
                        aria-invalid={Boolean(delivery.errors.solicitationUrl)}
                        aria-describedby={delivery.errors.solicitationUrl ? 'err-solicitationUrl' : undefined}
                        type="url"
                        placeholder="https://example.org/bid"
                        value={government.solicitationUrl}
                        onChange={(e) => setGovernment((p) => ({ ...p, solicitationUrl: e.target.value }))}

                        className="form-control"
                      />
                      <FieldError id="err-solicitationUrl" message={delivery.errors.solicitationUrl} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="field-deadline"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Submission deadline date (optional)
                      </label>
                      <input
                        id="field-deadline"
                        aria-invalid={Boolean(delivery.errors.deadline)}
                        aria-describedby={delivery.errors.deadline ? 'err-deadline' : undefined}
                        type="date"
                        value={government.deadline}
                        onChange={(e) => setGovernment((p) => ({ ...p, deadline: e.target.value }))}

                        className="form-control"
                      />
                      <FieldError id="err-deadline" message={delivery.errors.deadline} />
                    </div>
                    <div>
                      <label
                        htmlFor="field-deadlineTime"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Local submission time (optional)
                      </label>
                      <input
                        id="field-deadlineTime"
                        aria-invalid={Boolean(delivery.errors.deadlineTime)}
                        aria-describedby={delivery.errors.deadlineTime ? 'err-deadlineTime' : undefined}
                        type="time"
                        value={government.deadlineTime}
                        onChange={(e) => setGovernment((p) => ({ ...p, deadlineTime: e.target.value }))}

                        className="form-control"
                      />
                      <FieldError id="err-deadlineTime" message={delivery.errors.deadlineTime} />
                    </div>
                    <div>
                      <label
                        htmlFor="field-deadlineTimezone"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Time zone (required with time)
                      </label>
                      <input
                        id="field-deadlineTimezone"
                        aria-invalid={Boolean(delivery.errors.deadlineTimezone)}
                        aria-describedby={
                          delivery.errors.deadlineTimezone ? 'err-deadlineTimezone' : undefined
                        }
                        type="text"
                        placeholder="e.g., ET (Eastern Time)"
                        value={government.deadlineTimezone}
                        onChange={(e) => setGovernment((p) => ({ ...p, deadlineTimezone: e.target.value }))}
                        className="form-control"
                      />
                      <FieldError id="err-deadlineTimezone" message={delivery.errors.deadlineTimezone} />
                    </div>
                    <p className="text-xs text-[var(--secondary)] sm:col-span-2">
                      Enter the agency’s literal local deadline. Including a time requires both the date and the stated time zone — it is never inferred from your location.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="field-additionalInfo"
                      className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                    >
                      Additional public solicitation details (optional)
                    </label>
                    <textarea
                      id="field-additionalInfo"
                      aria-invalid={Boolean(delivery.errors.additionalInfo)}
                      aria-describedby={delivery.errors.additionalInfo ? 'err-additionalInfo' : undefined}
                      rows={3}
                      value={government.additionalInfo}
                      onChange={(e) => setGovernment((p) => ({ ...p, additionalInfo: e.target.value }))}
                      className="form-control"
                    />
                    <FieldError id="err-additionalInfo" message={delivery.errors.additionalInfo} />
                  </div>
                  </details>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="field-name"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Full name *
                      </label>
                      <input
                        id="field-name"
                        aria-invalid={Boolean(delivery.errors.name)}
                        aria-describedby={delivery.errors.name ? 'err-name' : undefined}
                        type="text"
                        autoComplete="name"
                        value={commercial.name}
                        onChange={(e) => setCommercial((p) => ({ ...p, name: e.target.value }))}

                        className="form-control"
                      />
                      <FieldError id="err-name" message={delivery.errors.name} />
                    </div>
                    <div>
                      <label
                        htmlFor="field-business"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        {division === 'enterprise' ? 'Organization name *' : 'Business name *'}
                      </label>
                      <input
                        id="field-business"
                        aria-invalid={Boolean(delivery.errors.business)}
                        aria-describedby={delivery.errors.business ? 'err-business' : undefined}
                        type="text"
                        autoComplete="organization"
                        value={commercial.business}
                        onChange={(e) => setCommercial((p) => ({ ...p, business: e.target.value }))}

                        className="form-control"
                      />
                      <FieldError id="err-business" message={delivery.errors.business} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="field-email"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Email address *
                      </label>
                      <input
                        id="field-email"
                        aria-invalid={Boolean(delivery.errors.email)}
                        aria-describedby={delivery.errors.email ? 'err-email' : undefined}
                        type="email"
                        autoComplete="email"
                        value={commercial.email}
                        onChange={(e) => setCommercial((p) => ({ ...p, email: e.target.value }))}

                        className="form-control"
                      />
                      <FieldError id="err-email" message={delivery.errors.email} />
                    </div>
                    <div>
                      <label
                        htmlFor="field-phone"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Telephone (optional)
                      </label>
                      <input
                        id="field-phone"
                        aria-invalid={Boolean(delivery.errors.phone)}
                        aria-describedby={delivery.errors.phone ? 'err-phone' : undefined}
                        type="tel"
                        autoComplete="tel"
                        value={commercial.phone}
                        onChange={(e) => setCommercial((p) => ({ ...p, phone: e.target.value }))}

                        className="form-control"
                      />
                      <FieldError id="err-phone" message={delivery.errors.phone} />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="field-objectives"
                      className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                    >
                      Project objectives *
                    </label>
                    <textarea
                      id="field-objectives"
                      aria-invalid={Boolean(delivery.errors.objectives)}
                      aria-describedby={delivery.errors.objectives ? 'err-objectives' : undefined}
                      rows={4}
                      value={commercial.objectives}
                      onChange={(e) => setCommercial((p) => ({ ...p, objectives: e.target.value }))}

                      placeholder="What should visitors be able to do on the site, and what breaks down today?"
                      className="form-control"
                    />
                    <FieldError id="err-objectives" message={delivery.errors.objectives} />
                  </div>

                  <details className="proposal-extras space-y-5">
                    <summary className="cursor-pointer min-h-11 font-semibold py-2">Website, timeline and budget (optional)</summary>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="field-currentSite"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Current website (optional)
                      </label>
                      <input
                        id="field-currentSite"
                        aria-invalid={Boolean(delivery.errors.currentSite)}
                        aria-describedby={delivery.errors.currentSite ? 'err-currentSite' : undefined}
                        type="url"
                        placeholder="https://example.com"
                        value={commercial.currentSite}
                        onChange={(e) => setCommercial((p) => ({ ...p, currentSite: e.target.value }))}

                        className="form-control"
                      />
                      <FieldError id="err-currentSite" message={delivery.errors.currentSite} />
                    </div>
                    <div>
                      <label
                        htmlFor="field-industry"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Industry (optional)
                      </label>
                      <input
                        id="field-industry"
                        aria-invalid={Boolean(delivery.errors.industry)}
                        aria-describedby={delivery.errors.industry ? 'err-industry' : undefined}
                        type="text"
                        value={commercial.industry}
                        onChange={(e) => setCommercial((p) => ({ ...p, industry: e.target.value }))}
                        className="form-control"
                      />
                      <FieldError id="err-industry" message={delivery.errors.industry} />
                    </div>
                  </div>

                  {division === 'enterprise' && (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="field-locationCount"
                          className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                        >
                          Number of locations (optional)
                        </label>
                        <input
                          id="field-locationCount"
                          aria-invalid={Boolean(delivery.errors.locationCount)}
                          aria-describedby={delivery.errors.locationCount ? 'err-locationCount' : undefined}
                          type="text"
                          value={commercial.locationCount}
                          onChange={(e) => setCommercial((p) => ({ ...p, locationCount: e.target.value }))}
                          className="form-control"
                        />
                        <FieldError id="err-locationCount" message={delivery.errors.locationCount} />
                      </div>
                      <div>
                        <label
                          htmlFor="field-existingSystems"
                          className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                        >
                          Existing systems (optional)
                        </label>
                        <input
                          id="field-existingSystems"
                          aria-invalid={Boolean(delivery.errors.existingSystems)}
                          aria-describedby={
                            delivery.errors.existingSystems ? 'err-existingSystems' : undefined
                          }
                          type="text"
                          placeholder="CRM, booking, POS or listings tools"
                          value={commercial.existingSystems}
                          onChange={(e) => setCommercial((p) => ({ ...p, existingSystems: e.target.value }))}
                          className="form-control"
                        />
                        <FieldError id="err-existingSystems" message={delivery.errors.existingSystems} />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="field-budget"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Optional budget range
                      </label>
                      <input
                        id="field-budget"
                        aria-invalid={Boolean(delivery.errors.budget)}
                        aria-describedby={delivery.errors.budget ? 'err-budget' : undefined}
                        type="text"
                        value={commercial.budget}
                        onChange={(e) => setCommercial((p) => ({ ...p, budget: e.target.value }))}
                        className="form-control"
                      />
                      <FieldError id="err-budget" message={delivery.errors.budget} />
                    </div>
                    <div>
                      <label
                        htmlFor="field-timeline"
                        className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                      >
                        Preferred timeline (optional)
                      </label>
                      <input
                        id="field-timeline"
                        aria-invalid={Boolean(delivery.errors.timeline)}
                        aria-describedby={delivery.errors.timeline ? 'err-timeline' : undefined}
                        type="text"
                        value={commercial.timeline}
                        onChange={(e) => setCommercial((p) => ({ ...p, timeline: e.target.value }))}
                        className="form-control"
                      />
                      <FieldError id="err-timeline" message={delivery.errors.timeline} />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="field-notes"
                      className="block text-sm font-semibold text-[var(--text)] mb-1.5"
                    >
                      Additional notes (optional)
                    </label>
                    <textarea
                      id="field-notes"
                      aria-invalid={Boolean(delivery.errors.notes)}
                      aria-describedby={delivery.errors.notes ? 'err-notes' : undefined}
                      rows={3}
                      value={commercial.notes}
                      onChange={(e) => setCommercial((p) => ({ ...p, notes: e.target.value }))}
                      className="form-control"
                    />
                    <FieldError id="err-notes" message={delivery.errors.notes} />
                  </div>
                  </details>
                </div>
              )}

              {delivery.phase === 'draft_reviewed' && delivery.draftSummary && (
                <div
                  tabIndex={-1}
                  data-inquiry-outcome
                  role="status"
                  className="rounded-md border border-[var(--control-border)] bg-[var(--wash)] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[var(--text)]">
                      Local draft summary (nothing was sent)
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        delivery.invalidateDraft();
                        document.getElementById('field-service')?.focus();
                      }}
                      className="min-h-[36px] text-sm font-semibold text-[var(--primary-text)] underline underline-offset-2 cursor-pointer"
                    >
                      Edit draft
                    </button>
                  </div>
                  <DraftDetails fields={delivery.draftSummary} />
                  <p className="text-sm text-[var(--secondary)] pt-1">
                    To start your request now, contact us at{' '}
                    <DirectContact className="inline-link font-semibold" />.
                  </p>
                </div>
              )}

              {delivery.statusMessage && delivery.phase !== 'draft_reviewed' && (
                <div
                  tabIndex={-1}
                  data-inquiry-outcome
                  role="status"
                  aria-live="polite"
                  className="text-sm font-semibold text-[var(--text)] space-y-2"
                >
                  <p>{delivery.statusMessage}</p>
                  {delivery.phase === 'conflict' && (
                    <button
                      type="button"
                      onClick={delivery.resetAttempt}
                      className="btn-secondary text-sm"
                    >
                      Start a new request
                    </button>
                  )}
                  {delivery.phase !== 'sending' && (
                    <span className="block">
                      <DirectContact />
                    </span>
                  )}
                </div>
              )}

              <div className="pt-5 border-t border-[var(--hairline)] space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  {delivery.deliveryMode === 'configured' ? (
                    <button type="submit" disabled={delivery.phase === 'sending'} className="btn-primary whitespace-nowrap">
                      {delivery.phase === 'sending' ? 'Sending your request…' : 'Request a proposal'}
                    </button>
                  ) : (
                    <>
                      <button
                        type="submit"
                        className="btn-secondary whitespace-nowrap"
                        disabled={delivery.deliveryMode === 'checking'}
                      >
                        Review draft locally
                      </button>
                      <DirectContact className="btn-primary whitespace-nowrap" />
                    </>
                  )}
                </div>
                <p className="text-xs text-[var(--secondary)]">
                  We use these details only to review your request and respond. Read our{' '}
                  <Link to="/privacy" className="inline-link">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </form>
          )}
            </div>
            <div className="lg:col-span-4">
              <InquiryStudioRail mode="proposal" />
            </div>
          </div>
        </div>
      </SectionRule>
    </div>
  );
}
