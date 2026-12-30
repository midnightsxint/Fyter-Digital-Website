import { useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Eye,
  Globe,
  Landmark,
  MonitorSmartphone,
  Server,
  Workflow,
} from 'lucide-react';
import { SITE_MEDIA, type MediaAsset } from '../../config/media';
import { SERVICE_DETAILS, type ServiceDetail } from '../../content/services';
import { Link } from '../../lib/router';

type ServiceSlug = ServiceDetail['slug'];

const SERVICE_META: Record<
  ServiceSlug,
  {
    icon: typeof Globe;
    media: MediaAsset;
  }
> = {
  'website-design': {
    icon: MonitorSmartphone,
    media: SITE_MEDIA.p18WorkshopLaptop,
  },
  'local-search': {
    icon: Globe,
    media: SITE_MEDIA.p19StorefrontExterior,
  },
  automation: {
    icon: Workflow,
    media: SITE_MEDIA.p20SupportTeam,
  },
  'municipal-websites': {
    icon: Landmark,
    media: SITE_MEDIA.p07GovStaffWorkstation,
  },
  accessibility: {
    icon: Eye,
    media: SITE_MEDIA.p08GovAccessibilityLaptop,
  },
  hosting: {
    icon: Server,
    media: SITE_MEDIA.engineeringDesk,
  },
  'multi-location': {
    icon: Building2,
    media: SITE_MEDIA.p04EnterpriseTablet,
  },
};

export function CapabilityExplorer() {
  const [selectedSlug, setSelectedSlug] = useState<ServiceSlug>(
    SERVICE_DETAILS[0].slug,
  );
  const [openedMobileSlugs, setOpenedMobileSlugs] = useState<Record<string, boolean>>({
    [SERVICE_DETAILS[0].slug]: true,
  });
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeService =
    SERVICE_DETAILS.find((item) => item.slug === selectedSlug) ?? SERVICE_DETAILS[0];
  const activeMeta = SERVICE_META[activeService.slug];
  const ActiveIcon = activeMeta.icon;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (index + 1) % SERVICE_DETAILS.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + SERVICE_DETAILS.length) % SERVICE_DETAILS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = SERVICE_DETAILS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const target = SERVICE_DETAILS[nextIndex];
    setSelectedSlug(target.slug);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <section
      id="after-the-click"
      aria-labelledby="capabilities-heading"
      className="bg-[var(--paper)] border-b border-[var(--hairline)] py-12 sm:py-16 lg:py-20"
    >
      <div className="container-fyter space-y-8 lg:space-y-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--primary-text)]">
              Core capabilities · Seven services
            </p>
            <h2
              id="capabilities-heading"
              className="text-[clamp(1.85rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] leading-[1.1] text-[var(--text)]"
            >
              Built around the work your site needs to do.
            </h2>
            <p className="text-[15px] leading-[1.6] text-[var(--secondary)]">
              Explore every core service we deliver across commercial businesses, local governments and multi-location
              organizations.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary-text)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>Compare all seven services</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop interactive vertical selector + spacious detail panel */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:gap-6 lg:items-stretch">
          <div
            role="tablist"
            aria-label="FYTER Digital services"
            aria-orientation="vertical"
            className="lg:col-span-4 flex flex-col gap-1.5"
          >
            {SERVICE_DETAILS.map((service, index) => {
              const Icon = SERVICE_META[service.slug].icon;
              const isSelected = service.slug === activeService.slug;
              return (
                <button
                  key={service.slug}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`cap-tab-${service.slug}`}
                  aria-selected={isSelected}
                  aria-controls={`cap-panel-${service.slug}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setSelectedSlug(service.slug)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className={`fy-clean-btn group flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#0755e9] bg-[#0755e9] text-white shadow-[0_12px_28px_-16px_rgba(7,85,233,0.55)]'
                      : 'border-[var(--hairline)] bg-[var(--card-surface)] text-[var(--text)] hover:border-[#0755e9]/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isSelected
                          ? 'bg-white/16 text-white'
                          : 'bg-[var(--primary-soft)] text-[var(--primary-text)]'
                      }`}
                    >
                      <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`block text-[10.5px] font-semibold uppercase tracking-[0.08em] ${
                          isSelected ? 'text-[#cfe1ff]' : 'text-[var(--secondary)]'
                        }`}
                      >
                        {service.figureNumber} · {service.group}
                      </span>
                      <span className="block truncate text-sm font-bold leading-snug">
                        {service.shortTitle}
                      </span>
                    </div>
                  </div>
                  <ArrowRight
                    size={15}
                    aria-hidden="true"
                    className={`shrink-0 transition-transform ${
                      isSelected
                        ? 'text-white translate-x-0.5'
                        : 'text-[var(--secondary)] opacity-60 group-hover:opacity-100 group-hover:text-[var(--primary-text)]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`cap-panel-${activeService.slug}`}
            aria-labelledby={`cap-tab-${activeService.slug}`}
            className="lg:col-span-8 flex flex-col overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--card-surface)] shadow-[0_20px_48px_-32px_rgba(7,27,58,0.28)]"
          >
            <div className="relative h-[220px] xl:h-[250px] overflow-hidden bg-[#071b3a]">
              <img
                src={activeMeta.media.src}
                srcSet={activeMeta.media.srcSet}
                sizes="(max-width: 1279px) 60vw, 760px"
                alt={activeMeta.media.alt}
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#071b3a]/85 via-[#071b3a]/28 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                <div className="text-white space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#bdd8ff]">
                    {activeService.group} · {activeService.scopeStatus}
                  </p>
                  <h3 className="text-2xl font-extrabold tracking-[-0.02em] leading-tight text-white">
                    {activeService.shortTitle}
                  </h3>
                </div>
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm text-white border border-white/20">
                  <ActiveIcon size={21} strokeWidth={1.85} aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6 xl:p-7 gap-6">
              <div className="space-y-4">
                <p className="text-[15.5px] font-medium leading-[1.58] text-[var(--text)]">
                  {activeService.intro}
                </p>
                <p className="text-sm leading-[1.6] text-[var(--secondary)]">
                  <span className="font-semibold text-[var(--text)]">Outcome: </span>
                  {activeService.outcome}
                </p>

                <div className="pt-2 border-t border-[var(--hairline)]">
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--primary-text)] mb-3">
                    Typical deliverables
                  </p>
                  <ul className="grid grid-cols-1 xl:grid-cols-2 gap-x-5 gap-y-2.5">
                    {activeService.deliverables.slice(0, 4).map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-snug text-[var(--text)]">
                        <Check
                          size={15}
                          strokeWidth={2.4}
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 text-[var(--primary-text)]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--hairline)]">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={activeService.path}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0755e9] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0544be]"
                  >
                    <span>Explore {activeService.shortTitle}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  {activeService.relatedDemo && (
                    <Link
                      to={activeService.relatedDemo.path}
                      className="text-sm font-semibold text-[var(--primary-text)] hover:underline underline-offset-4"
                    >
                      {activeService.relatedDemo.label}
                    </Link>
                  )}
                </div>
                <span className="text-xs text-[var(--secondary)]">
                  Service {activeService.figureNumber} of 07
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet accessible accordion covering all 7 services */}
        <div className="lg:hidden divide-y divide-[var(--hairline)] rounded-2xl border border-[var(--hairline)] bg-[var(--card-surface)] overflow-hidden">
          {SERVICE_DETAILS.map((service, index) => {
            const meta = SERVICE_META[service.slug];
            const Icon = meta.icon;
            return (
              <details
                key={service.slug}
                open={index === 0}
                onToggle={(e) => {
                  if (e.currentTarget.open) {
                    setOpenedMobileSlugs((prev) =>
                      prev[service.slug] ? prev : { ...prev, [service.slug]: true },
                    );
                  }
                }}
                className="group"
              >
                <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[var(--wash)]">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--primary-soft)] text-[var(--primary-text)]">
                      <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--secondary)]">
                        {service.figureNumber} · {service.group}
                      </span>
                      <span className="block text-[15px] font-bold text-[var(--text)] leading-snug">
                        {service.shortTitle}
                      </span>
                    </div>
                  </div>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-[var(--primary-text)] transition-transform duration-150 group-open:rotate-180"
                  />
                </summary>
                <div className="px-4 pb-5 pt-2 space-y-4 border-t border-[var(--hairline)] bg-[var(--card-surface)]">
                  <div
                    className="overflow-hidden rounded-xl"
                    style={{ backgroundColor: meta.media.fallbackBg }}
                  >
                    <img
                      src={meta.media.src}
                      srcSet={meta.media.srcSet}
                      sizes="(max-width: 1023px) calc(100vw - 4rem), 760px"
                      width={meta.media.width ?? 1200}
                      height={meta.media.height ?? 800}
                      alt={meta.media.alt}
                      loading={index === 0 || openedMobileSlugs[service.slug] ? 'eager' : 'lazy'}
                      decoding={index === 0 ? 'sync' : 'async'}
                      className="aspect-[16/9] w-full object-cover object-center"
                    />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--primary-text)]">
                    {service.scopeStatus}
                  </p>
                  <p className="text-sm font-medium leading-relaxed text-[var(--text)]">
                    {service.intro}
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--secondary)]">
                    {service.outcome}
                  </p>
                  <ul className="space-y-2">
                    {service.deliverables.slice(0, 4).map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[13px] text-[var(--text)]">
                        <Check size={14} strokeWidth={2.4} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--primary-text)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      to={service.path}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#0755e9] px-4 text-sm font-semibold text-white hover:bg-[#0544be]"
                    >
                      <span>View service details</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                    {service.relatedDemo && (
                      <Link
                        to={service.relatedDemo.path}
                        className="text-sm font-semibold text-[var(--primary-text)] hover:underline underline-offset-4"
                      >
                        Try demo
                      </Link>
                    )}
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}
