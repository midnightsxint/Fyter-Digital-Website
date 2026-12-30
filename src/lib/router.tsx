import { measure, rememberCampaign } from './measurement';
import { COMPANY } from '../config/company';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { buildJsonLd, findRoute, fragmentTargetId, NOT_FOUND_META, normalizePathname, type RouteMeta } from '../config/routes';

export interface RouterLocation {
  pathname: string;
  search: string;
  hash: string;
  href: string;
}

interface RouterContextValue {
  location: RouterLocation;
  route: RouteMeta | null;
  navigate: (to: string, options?: { replace?: boolean; preserveScroll?: boolean; focusMain?: boolean }) => void;
  // Shared demo state preserved between Home hero, Work preview, and full Demo routes.
  serviceDraft: {
    appliance: 'washer' | 'dryer' | 'refrigerator' | null;
    problem: string | null;
    visitWindow: 'weekday_morning' | 'weekday_afternoon' | 'flexible' | null;
  };
  setServiceDraft: React.Dispatch<
    React.SetStateAction<{
      appliance: 'washer' | 'dryer' | 'refrigerator' | null;
      problem: string | null;
      visitWindow: 'weekday_morning' | 'weekday_afternoon' | 'flexible' | null;
    }>
  >;
  municipalSearchDraft: string;
  setMunicipalSearchDraft: React.Dispatch<React.SetStateAction<string>>;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function parseHref(raw: string): RouterLocation {
  const hashIndex = raw.indexOf('#');
  const hash = hashIndex >= 0 ? raw.slice(hashIndex) : '';
  const withoutHash = hashIndex >= 0 ? raw.slice(0, hashIndex) : raw;
  const queryIndex = withoutHash.indexOf('?');
  const search = queryIndex >= 0 ? withoutHash.slice(queryIndex) : '';
  const pathname = normalizePathname(queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash);
  return {
    pathname,
    search,
    hash,
    href: `${pathname}${search}${hash}`,
  };
}

export interface RouterProviderProps {
  initialPath?: string;
  children: React.ReactNode;
}

export function RouterProvider({ initialPath, children }: RouterProviderProps) {
  const [location, setLocation] = useState<RouterLocation>(() => {
    if (initialPath) return parseHref(initialPath);
    if (typeof window !== 'undefined') {
      return parseHref(`${window.location.pathname}${window.location.search}${window.location.hash}`);
    }
    return parseHref('/');
  });

  // The static HTML uses the path only. Apply query presets after hydration.
  useEffect(() => {
    if (initialPath && typeof window !== 'undefined') {
      const current = window.location.pathname + window.location.search + window.location.hash;
      if (current !== initialPath) setLocation(parseHref(current));
    }
    const click = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest('a') : null;
      if (!a) return;
      if (a.protocol === 'tel:') measure('telephone_click');
      if (a.protocol === 'mailto:') measure('email_click');
      if (a.pathname === COMPANY.capabilityPdfUrl) measure('statement_click');
      if (COMPANY.calendarUrl && a.href === COMPANY.calendarUrl) measure('calendar_click');
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, [initialPath]);

  const [serviceDraft, setServiceDraft] = useState<{
    appliance: 'washer' | 'dryer' | 'refrigerator' | null;
    problem: string | null;
    visitWindow: 'weekday_morning' | 'weekday_afternoon' | 'flexible' | null;
  }>({
    appliance: null,
    problem: null,
    visitWindow: null,
  });

  const [municipalSearchDraft, setMunicipalSearchDraft] = useState('');

  const scrollPositions = useRef<Map<string, number>>(new Map());
  const isPopNavigation = useRef(false);

  const route = useMemo(() => findRoute(location.pathname), [location.pathname]);

  // Sync document title & meta description on route change
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const meta = route ?? NOT_FOUND_META;
    measure('visit');
    document.title = meta.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', meta.description);
    const robots = document.querySelector('meta[name="robots"]');
    const indexed = document.querySelector('meta[name="fyter-indexing"]')?.getAttribute('content') === 'enabled';
    robots?.setAttribute('content', indexed && meta.indexable ? 'index, follow' : 'noindex, nofollow, noarchive');
    for (const tag of ['og:title', 'twitter:title', 'og:description', 'twitter:description']) {
      document
        .querySelector(`meta[property="${tag}"],meta[name="${tag}"]`)
        ?.setAttribute('content', tag.endsWith('title') ? (meta.ogTitle ?? meta.title) : meta.description);
    }
    document.head
      .querySelectorAll('link[rel="canonical"],meta[property="og:url"],script[type="application/ld+json"]')
      .forEach((el) => el.remove());
    if (meta.indexable) {
      const canonical = document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = new URL(meta.path, COMPANY.productionOrigin).href;
      const og = document.createElement('meta');
      og.setAttribute('property', 'og:url');
      og.content = canonical.href;
      document.head.append(canonical, og);
      for (const schema of buildJsonLd(meta, COMPANY.productionOrigin)) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(schema);
        document.head.append(script);
      }
    }
  }, [route]);

  // Handle browser back/forward
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePop = () => {
      isPopNavigation.current = true;
      const next = parseHref(`${window.location.pathname}${window.location.search}${window.location.hash}`);
      setLocation(next);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const cancelHashWaitRef = useRef<(() => void) | null>(null);
  const focusHashRef = useRef(false);

  const scheduleHashTarget = useCallback((rawHash: string, shouldFocus: boolean) => {
    if (typeof window === 'undefined' || !rawHash) return;
    cancelHashWaitRef.current?.();
    cancelHashWaitRef.current = null;

    const targetId = fragmentTargetId(rawHash);
    if (!targetId) return;

    const activateTarget = (el: HTMLElement) => {
      el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
      if (shouldFocus) {
        const heading = el.querySelector<HTMLElement>('h1, h2, h3');
        const focusEl = heading ?? el;
        if (focusEl.tabIndex < 0) focusEl.tabIndex = -1;
        focusEl.focus({ preventScroll: true });
      }
    };

    const existing = document.getElementById(targetId);
    if (existing) {
      activateTarget(existing);
      return;
    }

    const observer = new MutationObserver(() => {
      const found = document.getElementById(targetId);
      if (found) {
        cleanup();
        window.requestAnimationFrame(() => activateTarget(found));
      }
    });

    const timer = window.setTimeout(() => {
      cleanup();
    }, 2000);

    const cleanup = () => {
      observer.disconnect();
      window.clearTimeout(timer);
      if (cancelHashWaitRef.current === cleanup) {
        cancelHashWaitRef.current = null;
      }
    };

    observer.observe(document.body, { childList: true, subtree: true });
    cancelHashWaitRef.current = cleanup;
  }, []);

  useEffect(() => () => cancelHashWaitRef.current?.(), []);

  // Scroll restoration and focus management
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isPopNavigation.current) {
      isPopNavigation.current = false;
      focusHashRef.current = false;
      const saved = scrollPositions.current.get(location.href);
      if (typeof saved === 'number') {
        window.scrollTo({ top: saved, behavior: 'instant' as ScrollBehavior });
        return;
      }
      if (location.hash) {
        scheduleHashTarget(location.hash, true);
        return;
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    if (location.hash) {
      const shouldFocus = focusHashRef.current;
      focusHashRef.current = false;
      scheduleHashTarget(location.hash, shouldFocus);
    } else {
      focusHashRef.current = false;
    }
  }, [location, scheduleHashTarget]);

  const navigate = useCallback(
    (to: string, options?: { replace?: boolean; preserveScroll?: boolean; focusMain?: boolean }) => {
      if (typeof window === 'undefined') return;
      if (to.startsWith('mailto:') || to.startsWith('http://') || to.startsWith('https://')) {
        window.location.assign(to);
        return;
      }
      // Save current scroll position for back/forward restoration
      scrollPositions.current.set(
        `${normalizePathname(window.location.pathname)}${window.location.search}${window.location.hash}`,
        window.scrollY,
      );

      const next = parseHref(to);
      if (
        ['/contact', '/proposal', '/audit'].includes(next.pathname) &&
        next.pathname !== window.location.pathname
      ) {
        const path = window.location.pathname;
        rememberCampaign(
          path === '/' ? 'home' : path === '/government/procurement' ? 'procurement' : path.split('/')[1],
        );
      }
      if (options?.replace) {
        const nextState =
          next.pathname === normalizePathname(window.location.pathname) && window.history.state
            ? { ...window.history.state }
            : {};
        window.history.replaceState(nextState, '', next.href);
      } else {
        window.history.pushState({}, '', next.href);
      }

      const wantFocus = options?.focusMain !== false;
      if (!options?.preserveScroll && next.hash) {
        focusHashRef.current = wantFocus;
        // Same href won't re-run the location effect, so invoke directly when unchanged.
        if (next.href === location.href) {
          focusHashRef.current = false;
          scheduleHashTarget(next.hash, wantFocus);
        }
        setLocation(next);
        return;
      }

      setLocation(next);

      if (!options?.preserveScroll) {
        cancelHashWaitRef.current?.();
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }

      if (wantFocus) {
        requestAnimationFrame(() => {
          const main = document.getElementById('main-content');
          if (main) {
            main.focus({ preventScroll: true });
          }
        });
      }
    },
    [location.href, scheduleHashTarget],
  );

  const value = useMemo(
    () => ({
      location,
      route,
      navigate,
      serviceDraft,
      setServiceDraft,
      municipalSearchDraft,
      setMunicipalSearchDraft,
    }),
    [location, route, navigate, serviceDraft, municipalSearchDraft],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  replace?: boolean;
  preserveScroll?: boolean;
  focusMain?: boolean;
}

export function Link({ to, replace, preserveScroll, focusMain, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  const isExternal = to.startsWith('http://') || to.startsWith('https://') || to.startsWith('mailto:');

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(event);
    if (event.defaultPrevented) return;
    if (isExternal) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    navigate(to, { replace, preserveScroll, focusMain });
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
