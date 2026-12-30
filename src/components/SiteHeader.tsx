import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, FileText, Menu, Phone, X } from 'lucide-react';
import { COMPANY } from '../config/company';
import { HEADER_NAV } from '../config/routes';
import { Link, useRouter } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';
import { THEME_MODES } from '../sensory/sensoryCore';
import { AppearanceToolsMenu } from './AppearanceToolsMenu';
import { triggerCapabilityStatement } from './BuyerDialogs';
import { triggerFyterUnveilReplay } from './FyterUnveil';
import { triggerSoundtrackDock } from '../App';

type MenuKey = 'solutions' | 'divisions' | 'work' | 'resources' | null;

export function SiteHeader() {
  const { location } = useRouter();
  const { themeMode, setThemeMode, setControlsOpen, toggleSpecView, specView, playToggle, triggerHaptic } =
    useSensory();
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const headerRef = useRef<HTMLElement>(null);
  const solutionsBtnRef = useRef<HTMLButtonElement>(null);
  const divisionsBtnRef = useRef<HTMLButtonElement>(null);
  const workBtnRef = useRef<HTMLButtonElement>(null);
  const resourcesBtnRef = useRef<HTMLButtonElement>(null);
  const mobileBtnRef = useRef<HTMLButtonElement>(null);
  const mobilePanelRef = useRef<HTMLDivElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);

  const solutionsMenuId = useId();
  const divisionsMenuId = useId();
  const workMenuId = useId();
  const resourcesMenuId = useId();
  const mobileMenuId = useId();

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setScrollProgress(0);
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    // A hidden drawer must never leave the page inert after resizing or rotating.
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeMenus = () => {
      setMobileOpen(false);
      setOpenMenu(null);
    };
    desktop.addEventListener('change', closeMenus);
    return () => desktop.removeEventListener('change', closeMenus);
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrollProgress(max <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / max)));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const mainEl = document.getElementById('main-content');
    const footerEl = document.querySelector('footer.site-footer');
    mainEl?.setAttribute('inert', '');
    footerEl?.setAttribute('inert', '');

    const focusTimer = window.requestAnimationFrame(() => {
      mobileCloseRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.body.style.overflow = prevOverflow;
      mainEl?.removeAttribute('inert');
      footerEl?.removeAttribute('inert');
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && mobileOpen && mobilePanelRef.current) {
        const focusable = Array.from(
          mobilePanelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (event.shiftKey) {
          if (!active || active === first || !mobilePanelRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !mobilePanelRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
        return;
      }

      if (event.key !== 'Escape') return;
      if (openMenu) {
        const trigger =
          openMenu === 'solutions'
            ? solutionsBtnRef.current
            : openMenu === 'divisions'
              ? divisionsBtnRef.current
              : openMenu === 'work'
                ? workBtnRef.current
                : resourcesBtnRef.current;
        setOpenMenu(null);
        trigger?.focus();
      } else if (mobileOpen) {
        setMobileOpen(false);
        window.requestAnimationFrame(() => mobileBtnRef.current?.focus());
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (!headerRef.current) return;
      if (!headerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [openMenu, mobileOpen]);

  const closeOnFocusExit = (event: React.FocusEvent<HTMLDivElement>) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null);
  };

  const toggleMenu = (key: Exclude<MenuKey, null>) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const closeMobileMenu = () => {
    setMobileOpen(false);
    window.requestAnimationFrame(() => mobileBtnRef.current?.focus());
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const navLinkClass = (active: boolean) =>
    `inline-flex min-h-[40px] items-center rounded-lg px-1.5 xl:px-3 text-[13px] xl:text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
      active
        ? 'text-white bg-white/12'
        : 'text-[#e5eefb] hover:text-white hover:bg-white/10'
    }`;

  const navBtnClass = (active: boolean) =>
    `fy-clean-btn inline-flex min-h-[40px] items-center gap-0.5 xl:gap-1 rounded-lg px-1.5 xl:px-3 text-[13px] xl:text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
      active
        ? 'text-white bg-white/12'
        : 'text-[#e5eefb] hover:text-white hover:bg-white/10'
    }`;

  return (
    <header
      ref={headerRef}
      className="masthead sticky top-0 z-50 bg-[#020e22] text-white border-b border-white/10"
    >
      {/* Ultra-thin scroll progress accent */}
      <div aria-hidden="true" className="relative h-[2px] w-full bg-transparent">
        <div
          className="h-full origin-left bg-[#1464f5] transition-transform duration-100"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <div inert={mobileOpen} className="container-fyter flex h-[64px] lg:h-[82px] items-center justify-between gap-2 xl:gap-4">
        {/* Zone 1: Genuine white FYTER Digital wordmark seamlessly matched to #020E22 header */}
        <Link
          to="/"
          className="inline-flex min-w-0 items-center rounded-lg focus-visible:outline-offset-4"
          aria-label="FYTER Digital home"
        >
          {logoFailed ? (
            <span className="font-extrabold tracking-tight text-white">
              {COMPANY.brandName}
            </span>
          ) : (
            <span className="fy-logo-frame inline-flex h-11 w-[132px] sm:h-14 sm:w-[168px] lg:h-16 lg:w-48 items-center overflow-hidden">
              <img
                src="/assets/aistudio/fyter-logo_0eddfecc.webp"
                alt={COMPANY.logo.alt}
                width={172}
                height={57}
                decoding="async"
                onError={() => setLogoFailed(true)}
                className="brand-logo-img block h-full w-full max-w-full! scale-[1.28] object-contain"
                style={{ aspectRatio: '3 / 1', mixBlendMode: 'lighten' }}
              />
            </span>
          )}
        </Link>

        {/* Zone 2: Desktop Navigation matching approved FYTER Systems handoff */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-0 xl:gap-1.5">
          {/* Solutions dropdown */}
          <div className="relative" onBlur={closeOnFocusExit}>
            <button
              ref={solutionsBtnRef}
              type="button"
              aria-expanded={openMenu === 'solutions'}
              aria-controls={openMenu === 'solutions' ? solutionsMenuId : undefined}
              onClick={() => toggleMenu('solutions')}
              className={navBtnClass(
                openMenu === 'solutions' || isActive('/services') || isActive('/audit'),
              )}
            >
              <span>Solutions</span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`transition-transform duration-150 ${openMenu === 'solutions' ? 'rotate-180' : ''}`}
              />
            </button>
            {openMenu === 'solutions' && (
              <div
                id={solutionsMenuId}
                className="absolute left-0 top-full mt-2 w-[560px] max-w-[calc(100vw-2rem)] rounded-xl border border-[#d6e1ee] bg-white p-5 text-[#081d3c] shadow-[0_24px_60px_-20px_rgba(2,14,34,0.45)]"
              >
                <div className="mb-3.5 pb-3 border-b border-[#e4ecf7] flex items-center justify-between gap-4">
                  <Link
                    to={HEADER_NAV.solutions.overview.path}
                    className="text-sm font-semibold text-[#0755df] hover:underline underline-offset-4"
                  >
                    All Seven Services →
                  </Link>
                  <Link
                    to={HEADER_NAV.solutions.audit.path}
                    className="text-sm font-medium text-[#394d67] hover:text-[#0755df] hover:underline underline-offset-4"
                  >
                    {HEADER_NAV.solutions.audit.label}
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-5">
                  {HEADER_NAV.solutions.groups.map((grp) => (
                    <div key={grp.heading}>
                      <p className="text-xs font-semibold text-[#394d67] mb-2">{grp.heading}</p>
                      <ul className="space-y-1">
                        {grp.items.map((item) => (
                          <li key={item.path}>
                            <Link
                              to={item.path}
                              className="block rounded-md px-2 py-1.5 text-sm text-[#081d3c] hover:bg-[#edf4ff] hover:text-[#0755df]"
                            >
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Divisions dropdown (Commercial, Government, Procurement, Enterprise) */}
          <div className="relative" onBlur={closeOnFocusExit}>
            <button
              ref={divisionsBtnRef}
              type="button"
              aria-expanded={openMenu === 'divisions'}
              aria-controls={openMenu === 'divisions' ? divisionsMenuId : undefined}
              onClick={() => toggleMenu('divisions')}
              className={navBtnClass(
                openMenu === 'divisions' ||
                  isActive('/commercial') ||
                  isActive('/government') ||
                  isActive('/enterprise'),
              )}
            >
              <span>Divisions</span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`transition-transform duration-150 ${openMenu === 'divisions' ? 'rotate-180' : ''}`}
              />
            </button>
            {openMenu === 'divisions' && (
              <div
                id={divisionsMenuId}
                className="absolute left-0 top-full mt-2 w-80 rounded-xl border border-[#d6e1ee] bg-white p-3 text-[#081d3c] shadow-[0_24px_60px_-20px_rgba(2,14,34,0.45)]"
              >
                <ul className="space-y-0.5">
                  <li>
                    <Link
                      to="/commercial"
                      className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-[#edf4ff]"
                    >
                      <span className="block text-sm font-semibold text-[#081d3c]">Commercial</span>
                      <span className="block text-xs text-[#394d67] mt-0.5">
                        Service websites, intake flows and local search
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/government"
                      className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-[#edf4ff]"
                    >
                      <span className="block text-sm font-semibold text-[#081d3c]">Government</span>
                      <span className="block text-xs text-[#394d67] mt-0.5">
                        Accessible municipal sites, agendas and publishing
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/government/procurement"
                      className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-[#edf4ff]"
                    >
                      <span className="block text-sm font-semibold text-[#081d3c]">Procurement &amp; Evidence</span>
                      <span className="block text-xs text-[#394d67] mt-0.5">
                        Printable overview, scope controls and verification
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/enterprise"
                      className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-[#edf4ff]"
                    >
                      <span className="block text-sm font-semibold text-[#081d3c]">Enterprise</span>
                      <span className="block text-xs text-[#394d67] mt-0.5">
                        Multi-location standards and ONE HOUSE architecture
                      </span>
                    </Link>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Work dropdown */}
          <div className="relative" onBlur={closeOnFocusExit}>
            <button
              ref={workBtnRef}
              type="button"
              aria-expanded={openMenu === 'work'}
              aria-controls={openMenu === 'work' ? workMenuId : undefined}
              onClick={() => toggleMenu('work')}
              className={navBtnClass(openMenu === 'work' || isActive('/work') || isActive('/demo'))}
            >
              <span>Work</span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`transition-transform duration-150 ${openMenu === 'work' ? 'rotate-180' : ''}`}
              />
            </button>
            {openMenu === 'work' && (
              <div
                id={workMenuId}
                className="absolute left-0 top-full mt-2 w-80 rounded-xl border border-[#d6e1ee] bg-white p-3 text-[#081d3c] shadow-[0_24px_60px_-20px_rgba(2,14,34,0.45)]"
              >
                <ul className="space-y-0.5">
                  {HEADER_NAV.work.items.map((item) => (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-[#edf4ff]"
                      >
                        <span className="block text-sm font-semibold text-[#081d3c]">{item.label}</span>
                        <span className="block text-xs text-[#394d67] mt-0.5">{item.description}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Process & Resources dropdown (real destinations only) */}
          <div className="relative" onBlur={closeOnFocusExit}>
            <button
              ref={resourcesBtnRef}
              type="button"
              aria-expanded={openMenu === 'resources'}
              aria-controls={openMenu === 'resources' ? resourcesMenuId : undefined}
              onClick={() => toggleMenu('resources')}
              className={navBtnClass(
                openMenu === 'resources' ||
                  isActive('/pricing') ||
                  isActive('/process') ||
                  isActive('/accessibility') ||
                  isActive('/contact'),
              )}
            >
              <span>Resources</span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`transition-transform duration-150 ${openMenu === 'resources' ? 'rotate-180' : ''}`}
              />
            </button>
            {openMenu === 'resources' && (
              <div
                id={resourcesMenuId}
                className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-[#d6e1ee] bg-white p-3 text-[#081d3c] shadow-[0_24px_60px_-20px_rgba(2,14,34,0.45)]"
              >
                <ul className="space-y-0.5">
                  {HEADER_NAV.resources.items.map((item) => (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className="block rounded-lg px-3 py-2 transition-colors hover:bg-[#edf4ff]"
                      >
                        <span className="block text-sm font-semibold text-[#081d3c]">{item.label}</span>
                        <span className="block text-xs text-[#394d67] mt-0.5">{item.description}</span>
                      </Link>
                    </li>
                  ))}
                  {COMPANY.capabilityPdfUrl && (
                    <li className="pt-1.5 mt-1.5 border-t border-[#e4ecf7]">
                      <a
                        href={COMPANY.capabilityPdfUrl}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                          e.preventDefault();
                          setOpenMenu(null);
                          triggerCapabilityStatement();
                        }}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#0755df] hover:bg-[#edf4ff]"
                      >
                        <FileText size={15} aria-hidden="true" />
                        <span>Capability Statement (PDF)</span>
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            )}
          </div>

          <Link
            to="/about"
            aria-current={isActive('/about') ? 'page' : undefined}
            className={navLinkClass(isActive('/about'))}
          >
            About
          </Link>
        </nav>

        {/* Zone 3: Discreet appearance menu + sapphire Request a proposal + mobile actions */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden lg:block">
            <AppearanceToolsMenu variant="header-icon" align="right" direction="down" />
          </div>

          <Link
            to="/proposal"
            className="hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#1464f5] px-3 xl:px-5 text-[13px] xl:text-[14px] font-bold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0755df]"
          >
            <span>Request a proposal</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>

          <a
            href={COMPANY.phoneHref}
            className="header-call lg:hidden inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-white/5 px-3 text-sm font-semibold text-white hover:bg-white/12"
            aria-label={`Call FYTER Digital at ${COMPANY.phone}`}
          >
            <Phone size={15} className="text-[#80cdff]" aria-hidden="true" />
            <span className="hidden min-[360px]:inline">Call</span>
          </a>

          <button
            ref={mobileBtnRef}
            type="button"
            aria-expanded={mobileOpen}
            aria-controls={mobileOpen ? mobileMenuId : undefined}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="fy-clean-btn inline-flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-white/5 px-3 text-sm font-semibold text-white hover:bg-white/12 cursor-pointer"
          >
            {mobileOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Accessible Mobile / Tablet Navigation Drawer — deep navy #020E22 */}
      {mobileOpen && (
        <div
          ref={mobilePanelRef}
          id={mobileMenuId}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="lg:hidden fixed inset-0 z-50 flex flex-col bg-[#020e22] text-white overflow-y-auto overscroll-contain"
        >
          <div className="container-fyter flex h-[64px] shrink-0 items-center justify-between gap-2 border-b border-white/12">
            <img
              src="/assets/aistudio/fyter-logo_0eddfecc.webp"
              alt={COMPANY.brandName}
              width={132}
              height={44}
              className="h-11 w-auto max-w-full! object-contain"
              style={{ mixBlendMode: 'lighten' }}
            />
            <button
              ref={mobileCloseRef}
              type="button"
              aria-label="Close navigation menu"
              onClick={closeMobileMenu}
              className="fy-clean-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-white/5 px-3 text-sm font-semibold text-white hover:bg-white/12 cursor-pointer"
            >
              <X size={19} aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="container-fyter py-5 space-y-5 flex-1">
            <div className="space-y-2.5">
              <Link
                to="/proposal"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#1464f5] px-5 text-sm font-bold text-white hover:bg-[#0755df]"
              >
                <span>Request a proposal</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={COMPANY.phoneHref}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-white/5 px-3 text-sm font-semibold text-white"
                >
                  <Phone size={15} className="text-[#80cdff]" aria-hidden="true" />
                  <span>Call us</span>
                </a>
                <Link
                  to="/pricing"
                  className="flex min-h-[44px] items-center justify-center rounded-lg border border-white/25 bg-white/5 px-3 text-sm font-semibold text-white"
                >
                  Pricing
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/demo/service"
                  className="flex min-h-[42px] items-center justify-center rounded-lg border border-white/18 px-3 text-xs font-semibold text-[#dce9ff] hover:bg-white/10"
                >
                  Service demo
                </Link>
                <Link
                  to="/demo/municipal"
                  className="flex min-h-[42px] items-center justify-center rounded-lg border border-white/18 px-3 text-xs font-semibold text-[#dce9ff] hover:bg-white/10"
                >
                  Municipal demo
                </Link>
              </div>
            </div>

            <div className="divide-y divide-white/12 border-y border-white/12">
              <Link to="/commercial" className="flex min-h-[48px] items-center justify-between text-base font-semibold text-white">
                <span>Commercial</span>
                <ArrowRight size={16} className="text-[#80cdff]" aria-hidden="true" />
              </Link>
              <Link to="/government" className="flex min-h-[48px] items-center justify-between text-base font-semibold text-white">
                <span>Government</span>
                <ArrowRight size={16} className="text-[#80cdff]" aria-hidden="true" />
              </Link>
              <Link to="/enterprise" className="flex min-h-[48px] items-center justify-between text-base font-semibold text-white">
                <span>Enterprise</span>
                <ArrowRight size={16} className="text-[#80cdff]" aria-hidden="true" />
              </Link>

              <details className="py-1 group">
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between text-base font-semibold text-white">
                  <span>Solutions &amp; Services</span>
                  <ChevronDown size={17} className="text-[#80cdff] group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="pb-3 pl-2 space-y-1">
                  <li>
                    <Link to="/services" className="block py-2 text-sm font-semibold text-[#80cdff]">
                      Services Overview
                    </Link>
                  </li>
                  {HEADER_NAV.solutions.groups.map((group) =>
                    group.items.map((item) => (
                      <li key={item.path}>
                        <Link to={item.path} className="block py-2 text-sm text-[#dce9ff] hover:text-white">
                          {item.label}
                        </Link>
                      </li>
                    )),
                  )}
                </ul>
              </details>

              <details className="py-1 group">
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between text-base font-semibold text-white">
                  <span>Work &amp; Demos</span>
                  <ChevronDown size={17} className="text-[#80cdff] group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="pb-3 pl-2 space-y-1">
                  {HEADER_NAV.work.items.map((item) => (
                    <li key={item.path}>
                      <Link to={item.path} className="block py-2 text-sm text-[#dce9ff] hover:text-white">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>

              <details className="py-1 group">
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between text-base font-semibold text-white">
                  <span>Resources</span>
                  <ChevronDown size={17} className="text-[#80cdff] group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="pb-3 pl-2 space-y-1">
                  {HEADER_NAV.resources.items.map((item) => (
                    <li key={item.path}>
                      <Link to={item.path} className="block py-2 text-sm text-[#dce9ff] hover:text-white">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>

              <Link to="/about" className="flex min-h-[48px] items-center justify-between text-base font-semibold text-white">
                <span>About</span>
                <ArrowRight size={16} className="text-[#80cdff]" aria-hidden="true" />
              </Link>
            </div>

            {/* Discreet Appearance & Optional Tools disclosure in mobile drawer */}
            <details className="rounded-xl border border-white/15 bg-white/5 px-4 py-2">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between text-sm font-semibold text-white">
                <span>Appearance &amp; optional tools</span>
                <ChevronDown size={16} aria-hidden="true" className="text-[#80cdff]" />
              </summary>
              <div className="pt-2 pb-3 space-y-3">
                <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Appearance mode">
                  {THEME_MODES.map((m) => {
                    const active = themeMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setThemeMode(m.id);
                          playToggle(0);
                          triggerHaptic('select');
                          closeMobileMenu();
                        }}
                        className={`fy-clean-btn flex min-h-[40px] items-center gap-2 rounded-lg border px-2.5 text-xs font-medium cursor-pointer last:col-span-2 ${
                          active
                            ? 'border-[#1464f5] bg-[#1464f5]/25 text-white font-semibold'
                            : 'border-white/18 bg-white/5 text-[#dce9ff]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-4 w-5 shrink-0 rounded border border-white/25"
                          style={{ background: m.swatch }}
                        />
                        <span className="truncate">{m.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      closeMobileMenu();
                      setControlsOpen(true);
                    }}
                    className="fy-clean-btn min-h-[40px] rounded-lg border border-white/18 bg-white/5 text-xs font-medium text-[#dce9ff]"
                  >
                    Studio Controls
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closeMobileMenu();
                      triggerSoundtrackDock();
                    }}
                    className="fy-clean-btn min-h-[40px] rounded-lg border border-white/18 bg-white/5 text-xs font-medium text-[#dce9ff]"
                  >
                    Soundtrack
                  </button>
                  <button
                    type="button"
                    aria-pressed={specView}
                    onClick={() => {
                      toggleSpecView();
                      closeMobileMenu();
                    }}
                    className="fy-clean-btn min-h-[40px] rounded-lg border border-white/18 bg-white/5 text-xs font-medium text-[#dce9ff]"
                  >
                    {specView ? 'Hide Spec View' : 'Spec View'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closeMobileMenu();
                      triggerFyterUnveilReplay();
                    }}
                    className="fy-clean-btn min-h-[40px] rounded-lg border border-white/18 bg-white/5 text-xs font-medium text-[#dce9ff]"
                  >
                    Play intro with sound
                  </button>
                </div>
              </div>
            </details>
          </nav>
        </div>
      )}
    </header>
  );
}
