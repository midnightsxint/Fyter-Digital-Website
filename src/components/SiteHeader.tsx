import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Grid3X3, Menu, Palette, X } from 'lucide-react';
import { COMPANY } from '../config/company';
import { HEADER_NAV } from '../config/routes';
import { Link, useRouter } from '../lib/router';
import { useSensory } from '../sensory/SensoryEngine';
import { THEME_MODES } from '../sensory/sensoryCore';

type MenuKey = 'solutions' | 'services' | 'government' | 'theme' | null;

export function SiteHeader() {
  const { location } = useRouter();
  const { specView, toggleSpecView, themeMode, setThemeMode, playToggle, triggerHaptic } = useSensory();
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const headerRef = useRef<HTMLElement>(null);
  const solutionsBtnRef = useRef<HTMLButtonElement>(null);
  const servicesBtnRef = useRef<HTMLButtonElement>(null);
  const governmentBtnRef = useRef<HTMLButtonElement>(null);
  const themeBtnRef = useRef<HTMLButtonElement>(null);
  const mobileBtnRef = useRef<HTMLButtonElement>(null);

  const solutionsMenuId = useId();
  const servicesMenuId = useId();
  const governmentMenuId = useId();
  const themeMenuId = useId();
  const mobileMenuId = useId();

  // Close menus on route change and reset scroll progress bar
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setScrollProgress(0);
  }, [location.pathname, location.search]);

  // Passive scroll progress indicator for reading/spatial awareness
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / max)));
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

  // Close menus on Escape or outside click, restoring focus appropriately
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (openMenu) {
        const trigger =
          openMenu === 'solutions'
            ? solutionsBtnRef.current
            : openMenu === 'services'
              ? servicesBtnRef.current
              : openMenu === 'theme'
                ? themeBtnRef.current
                : governmentBtnRef.current;
        setOpenMenu(null);
        trigger?.focus();
      } else if (mobileOpen) {
        setMobileOpen(false);
        mobileBtnRef.current?.focus();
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

  const toggleMenu = (key: Exclude<MenuKey, null>) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <header
      ref={headerRef}
      className="masthead on-dark sticky top-0 z-50 bg-[#030a14] text-white border-b border-[var(--ink-border)]"
    >
      <div aria-hidden="true" className="relative h-[2px] w-full bg-[#0a1c36]">
        <div
          className="h-full origin-left bg-gradient-to-r from-[#155eef] via-[#66a3ff] to-[#3b82f6] transition-transform duration-100"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>
      <div className="container-fyter flex h-[70px] items-center justify-between gap-3 xl:gap-4">
        {/* Zone 1: Authentic FYTER Digital logo linked home */}
        <Link
          to="/"
          className="inline-flex shrink-0 items-center rounded focus-visible:outline-none"
          aria-label="FYTER Digital — Home"
        >
          {logoFailed ? (
            <span className="text-lg font-bold tracking-tight text-white whitespace-nowrap">{COMPANY.brandName}</span>
          ) : (
            <img
              src={COMPANY.logo.src}
              alt={COMPANY.logo.alt}
              width={156}
              height={52}
              decoding="async"
              onError={() => setLogoFailed(true)}
              className="block h-10 w-auto sm:h-12 md:h-[52px] object-contain"
              style={{
                aspectRatio: '3 / 1',
                mixBlendMode: 'lighten',
                maskImage: 'radial-gradient(ellipse 92% 84% at 50% 50%, #000 62%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(ellipse 92% 84% at 50% 50%, #000 62%, transparent 100%)',
              }}
            />
          )}
        </Link>

        {/* Zone 2: Desktop navigation with ordinary disclosure buttons */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 xl:gap-2">
          {/* Solutions */}
          <div className="relative">
            <button
              ref={solutionsBtnRef}
              type="button"
              aria-expanded={openMenu === 'solutions'}
              aria-controls={solutionsMenuId}
              onClick={() => toggleMenu('solutions')}
              className={`inline-flex min-h-[44px] items-center gap-1 rounded px-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                openMenu === 'solutions' || isActive('/commercial') || isActive('/enterprise') || isActive('/audit')
                  ? 'text-white bg-[var(--ink-surface)]'
                  : 'text-[#D6E1F0] hover:text-white hover:bg-[var(--ink-surface)]'
              }`}
            >
              <span>{HEADER_NAV.solutions.label}</span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className={`transition-transform duration-150 ${openMenu === 'solutions' ? 'rotate-180' : ''}`}
              />
            </button>
            {openMenu === 'solutions' && (
              <div
                id={solutionsMenuId}
                className="absolute left-0 top-full mt-2 w-80 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] p-3 text-[var(--text)] shadow-xl"
              >
                <ul className="space-y-1">
                  {HEADER_NAV.solutions.items.map((item) => (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className="block rounded-md px-3 py-2.5 transition-colors hover:bg-[var(--wash)] focus-visible:bg-[var(--wash)]"
                      >
                        <span className="block text-sm font-semibold text-[var(--text)]">{item.label}</span>
                        <span className="block text-xs text-[var(--secondary)] mt-0.5">{item.description}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Services */}
          <div className="relative">
            <button
              ref={servicesBtnRef}
              type="button"
              aria-expanded={openMenu === 'services'}
              aria-controls={servicesMenuId}
              onClick={() => toggleMenu('services')}
              className={`inline-flex min-h-[44px] items-center gap-1 rounded px-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                openMenu === 'services' || isActive('/services') || isActive('/process') || isActive('/pricing')
                  ? 'text-white bg-[var(--ink-surface)]'
                  : 'text-[#D6E1F0] hover:text-white hover:bg-[var(--ink-surface)]'
              }`}
            >
              <span>{HEADER_NAV.services.label}</span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className={`transition-transform duration-150 ${openMenu === 'services' ? 'rotate-180' : ''}`}
              />
            </button>
            {openMenu === 'services' && (
              <div
                id={servicesMenuId}
                className="absolute left-0 top-full mt-2 w-[560px] rounded-lg border border-[var(--hairline)] bg-[var(--paper)] p-5 text-[var(--text)] shadow-xl"
              >
                <div className="mb-3 pb-3 border-b border-[var(--hairline)] flex items-center justify-between">
                  <Link
                    to={HEADER_NAV.services.overview.path}
                    className="text-sm font-semibold text-[var(--primary)] underline underline-offset-2 hover:text-[var(--primary-hover)]"
                  >
                    {HEADER_NAV.services.overview.label}
                  </Link>
                  <div className="flex items-center gap-4">
                    {HEADER_NAV.services.footerLinks.map((link) => (
                      <Link
                        key={link.path}
                        to={link.path}
                        className="text-sm font-medium text-[var(--text)] hover:text-[var(--primary)] underline-offset-2 hover:underline"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {HEADER_NAV.services.groups.map((grp) => (
                    <div key={grp.heading}>
                      <p className="figure-label mb-2">{grp.heading}</p>
                      <ul className="space-y-1.5">
                        {grp.items.map((item) => (
                          <li key={item.path}>
                            <Link
                              to={item.path}
                              className="block rounded px-1.5 py-1 text-sm text-[var(--text)] hover:bg-[var(--wash)] hover:text-[var(--primary)]"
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

          {/* Government */}
          <div className="relative">
            <button
              ref={governmentBtnRef}
              type="button"
              aria-expanded={openMenu === 'government'}
              aria-controls={governmentMenuId}
              onClick={() => toggleMenu('government')}
              className={`inline-flex min-h-[44px] items-center gap-1 rounded px-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                openMenu === 'government' || isActive('/government')
                  ? 'text-white bg-[var(--ink-surface)]'
                  : 'text-[#D6E1F0] hover:text-white hover:bg-[var(--ink-surface)]'
              }`}
            >
              <span>{HEADER_NAV.government.label}</span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className={`transition-transform duration-150 ${openMenu === 'government' ? 'rotate-180' : ''}`}
              />
            </button>
            {openMenu === 'government' && (
              <div
                id={governmentMenuId}
                className="absolute left-0 top-full mt-2 w-80 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] p-3 text-[var(--text)] shadow-xl"
              >
                <ul className="space-y-1">
                  {HEADER_NAV.government.items.map((item) => (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className="block rounded-md px-3 py-2.5 transition-colors hover:bg-[var(--wash)] focus-visible:bg-[var(--wash)]"
                      >
                        <span className="block text-sm font-semibold text-[var(--text)]">{item.label}</span>
                        <span className="block text-xs text-[var(--secondary)] mt-0.5">{item.description}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <Link
            to="/work"
            aria-current={isActive('/work') ? 'page' : undefined}
            className={`inline-flex min-h-[44px] items-center rounded px-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              isActive('/work') ? 'text-white underline underline-offset-4' : 'text-[#D6E1F0] hover:text-white'
            }`}
          >
            Our Work
          </Link>
          <Link
            to="/about"
            aria-current={isActive('/about') ? 'page' : undefined}
            className={`inline-flex min-h-[44px] items-center rounded px-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              isActive('/about') ? 'text-white underline underline-offset-4' : 'text-[#D6E1F0] hover:text-white'
            }`}
          >
            About
          </Link>
          <Link
            to="/contact"
            aria-current={isActive('/contact') ? 'page' : undefined}
            className={`inline-flex min-h-[44px] items-center rounded px-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              isActive('/contact') ? 'text-white underline underline-offset-4' : 'text-[#D6E1F0] hover:text-white'
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Zone 3: Optional direct phone + Appearance popover + Spec View toggle + Primary CTA + Mobile toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {COMPANY.phone && (
            <a
              href={COMPANY.phoneHref}
              className="hidden min-[1640px]:inline-flex min-h-[40px] items-center rounded-md border border-[#274268] bg-[#08172b]/80 px-2.5 text-xs font-mono text-[#d6e4f7] hover:border-[#60a5fa] hover:text-white whitespace-nowrap shrink-0"
            >
              {COMPANY.phone}
            </a>
          )}
          <div className="relative hidden xl:block">
            <button
              ref={themeBtnRef}
              type="button"
              aria-expanded={openMenu === 'theme'}
              aria-controls={themeMenuId}
              title="Switch site appearance (Obsidian, Reedy River, Blue Ridge, Paper)"
              onClick={() => toggleMenu('theme')}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-2.5 text-xs font-mono uppercase tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                openMenu === 'theme'
                  ? 'border-[#38bdf8] bg-[#0ea5e9]/20 text-white'
                  : 'border-[#274268] bg-[#08172b]/80 text-[#b7cde8] hover:border-[#60a5fa] hover:text-white'
              }`}
            >
              <Palette size={14} aria-hidden="true" />
              <span>Theme</span>
            </button>
            {openMenu === 'theme' && (
              <div
                id={themeMenuId}
                className="surface-dark absolute right-0 top-full mt-2 w-[min(18rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-xl border border-[#2c5286] bg-[#040d1a]/98 backdrop-blur-xl p-2.5 text-white shadow-2xl space-y-1.5"
              >
                <p className="figure-label-dark px-2 pt-1 pb-0.5">Appearance Mode</p>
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
                        setOpenMenu(null);
                      }}
                      className={`w-full flex items-center gap-3 rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#60a5fa] bg-[#102b54] text-white'
                          : 'border-transparent hover:border-[#3b659e] hover:bg-white/5 text-[#d4e3f6]'
                      }`}
                    >
                      {m.imageSrc ? (
                        <img
                          src={m.imageSrc}
                          alt=""
                          aria-hidden="true"
                          className="h-8 w-11 shrink-0 rounded object-cover border border-white/20"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="h-8 w-11 shrink-0 rounded border border-white/20"
                          style={{ background: m.swatch }}
                        />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold truncate">{m.label}</span>
                        <span className="block text-[11px] text-[#9eb6d4] truncate">{m.detail}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            aria-pressed={specView}
            title="Toggle Architectural Spec View (Shift + B)"
            onClick={() => {
              toggleSpecView();
              playToggle(0);
              triggerHaptic('select');
            }}
            className={`hidden min-[1400px]:inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-2.5 text-xs font-mono uppercase tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              specView
                ? 'border-[#38bdf8] bg-[#0ea5e9]/20 text-[#bae6fd]'
                : 'border-[#274268] bg-[#08172b]/80 text-[#b7cde8] hover:border-[#60a5fa] hover:text-white'
            }`}
          >
            <Grid3X3 size={14} aria-hidden="true" />
            <span>Spec View</span>
          </button>

          <Link to="/proposal" className="hidden lg:inline-flex btn-on-dark whitespace-nowrap shrink-0 text-sm px-4 py-2">
            Request a Proposal
          </Link>

          <a href={COMPANY.phoneHref} className="header-call lg:hidden" aria-label={`Call FYTER Digital at ${COMPANY.phone}`}>Call</a>
          <button
            ref={mobileBtnRef}
            type="button"
            aria-expanded={mobileOpen}
            aria-controls={mobileMenuId}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded border border-[#3B5579] px-3 text-sm font-medium text-white hover:bg-[var(--ink-surface)] cursor-pointer gap-2"
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Keyboard-safe Mobile / Tablet Drawer */}
      {mobileOpen && (
        <nav
          id={mobileMenuId}
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[var(--ink-border)] bg-[var(--ink)] max-h-[calc(100dvh-4.6rem)] overscroll-contain overflow-y-auto"
        >
          <div className="container-fyter py-6 space-y-6">
            <div className="space-y-3">
              <Link to="/proposal" className="btn-on-dark w-full text-center">
                Request a Proposal
              </Link>
              <a className="btn-ghost-dark w-full" href={COMPANY.phoneHref}>Call {COMPANY.phone}</a>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Appearance mode">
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
                        setMobileOpen(false);
                        mobileBtnRef.current?.focus();
                      }}
                      className={`flex min-h-[44px] items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-semibold cursor-pointer ${
                        active
                          ? 'border-[#60a5fa] bg-[#102b54] text-white'
                          : 'border-[var(--ink-border)] bg-[var(--obsidian)]/60 text-[#d4e3f6]'
                      }`}
                    >
                      {m.imageSrc ? (
                        <img
                          src={m.imageSrc}
                          alt=""
                          aria-hidden="true"
                          className="h-6 w-8 shrink-0 rounded object-cover"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="h-6 w-8 shrink-0 rounded"
                          style={{ background: m.swatch }}
                        />
                      )}
                      <span className="truncate">{m.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="figure-label text-[#9BB3D1] mb-2">Solutions</p>
                <ul className="space-y-1">
                  {HEADER_NAV.solutions.items.map((item) => (
                    <li key={item.path}>
                      <Link to={item.path} className="block py-2 text-base text-white hover:underline underline-offset-4">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="figure-label text-[#9BB3D1] mb-2">Government</p>
                <ul className="space-y-1">
                  {HEADER_NAV.government.items.map((item) => (
                    <li key={item.path}>
                      <Link to={item.path} className="block py-2 text-base text-white hover:underline underline-offset-4">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="figure-label text-[#9BB3D1] mb-2">Services</p>
                <ul className="space-y-1">
                  <li>
                    <Link to="/services" className="block py-2 text-base font-medium text-white hover:underline underline-offset-4">
                      Services Overview
                    </Link>
                  </li>
                  {HEADER_NAV.services.groups.map((g) =>
                    g.items.map((item) => (
                      <li key={item.path}>
                        <Link to={item.path} className="block py-1.5 text-sm text-[#D6E1F0] hover:text-white hover:underline underline-offset-4">
                          {item.label}
                        </Link>
                      </li>
                    )),
                  )}
                </ul>
              </div>

              <div>
                <p className="figure-label text-[#9BB3D1] mb-2">Explore</p>
                <ul className="space-y-1">
                  <li>
                    <Link to="/work" className="block py-2 text-base text-white hover:underline underline-offset-4">
                      Our Work
                    </Link>
                  </li>
                  <li>
                    <Link to="/process" className="block py-2 text-base text-white hover:underline underline-offset-4">
                      Process
                    </Link>
                  </li>
                  <li>
                    <Link to="/pricing" className="block py-2 text-base text-white hover:underline underline-offset-4">
                      Commercial pricing
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="block py-2 text-base text-white hover:underline underline-offset-4">
                      About
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" className="block py-2 text-base text-white hover:underline underline-offset-4">
                      Contact
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
