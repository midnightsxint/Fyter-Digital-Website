import React, { Suspense, lazy, useState } from 'react';
import { BuyerDialogs } from './components/BuyerDialogs';
import { CookiePreferences } from './components/CookiePreferences';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FyterUnveil, type UnveilPhase } from './components/FyterUnveil';
import { useSensory } from './sensory/SensoryEngine';
import { SoundtrackPlayer } from './components/SoundtrackPlayer';
import { StudioControlsDock } from './components/StudioControlsDock';
import { SiteLayout } from './layouts/SiteLayout';
import { RouterProvider, useRouter } from './lib/router';
import { SensoryProvider } from './sensory/SensoryEngine';
import { RainOverlay, SpecViewOverlay, TabOrderXRay, TopographicAtmosphere } from './sensory/SensoryOverlays';
import { HomePage } from './routes/HomePage';
// Lazy-load heavier standalone demonstrations in browser builds while keeping SSR clean
const LazyServiceDemoPage = lazy(() => import('./routes/ServiceDemoPage'));
const LazyMunicipalDemoPage = lazy(() => import('./routes/MunicipalDemoPage'));

const SpecSheet = lazy(() => import('./components/SensoryWidgets').then(m => ({ default: m.ArchitecturalDossierModal })));
function OptionalDossier() {
  const { dossierOpen } = useSensory();
  return dossierOpen ? <Suspense fallback={<p role="status">Loading spec sheet…</p>}><SpecSheet /></Suspense> : null;
}

export const OPEN_SOUNDTRACK_EVENT = 'fyter:open-soundtrack';
export function triggerSoundtrackDock() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_SOUNDTRACK_EVENT));
}

function OptionalUtilityDock() {
  const { controlsOpen, setControlsOpen } = useSensory();
  const [soundtrackVisible, setSoundtrackVisible] = useState(false);

  React.useEffect(() => {
    const onOpenSoundtrack = () => setSoundtrackVisible(true);
    const onStartSoundtrack = () => setSoundtrackVisible(true);
    window.addEventListener(OPEN_SOUNDTRACK_EVENT, onOpenSoundtrack);
    window.addEventListener('fyter:start-soundtrack', onStartSoundtrack);
    return () => {
      window.removeEventListener(OPEN_SOUNDTRACK_EVENT, onOpenSoundtrack);
      window.removeEventListener('fyter:start-soundtrack', onStartSoundtrack);
    };
  }, []);

  if (!controlsOpen && !soundtrackVisible) return null;

  return (
    <div
      data-spec-chrome="true"
      className="no-print studio-dock fixed bottom-4 right-4 z-[60] flex flex-wrap items-end justify-end gap-2 pointer-events-none"
    >
      {controlsOpen && <StudioControlsDock />}
      {soundtrackVisible && <SoundtrackPlayer />}
      <button
        type="button"
        onClick={() => {
          setControlsOpen(false);
          setSoundtrackVisible(false);
        }}
        aria-label="Hide optional studio tools bar"
        className="pointer-events-auto inline-flex min-h-[44px] items-center rounded-full border border-[#345d96] bg-[#071b3a]/95 px-3 text-xs font-semibold text-white shadow-lg hover:bg-[#0e2d5c] cursor-pointer"
      >
        Hide
      </button>
    </div>
  );
}

function DemoLoadingState({ label }: { label: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--paper)] p-6">
      <p className="text-sm font-medium text-[var(--secondary)]" role="status">
        Loading {label}…
      </p>
    </div>
  );
}

export const isInquiry = (path: string) => ['/proposal', '/contact', '/audit'].includes(path);
const LazyInquiries = lazy(() => import('./routes/Inquiries'));
const LazyInterior = lazy(() => import('./routes/Interior'));
type RouteProps = {
  Forms?: React.ComponentType<{ path: string }>;
  Interior?: React.ComponentType<{ path: string }>;
};

function RouteSwitch({ Forms, Interior }: RouteProps) {
  const { location } = useRouter();
  const path = location.pathname;

  // Standalone full demonstrations (separate visual frame, no main FYTER nav)
  if (path === '/demo/service') {
    return (
      <Suspense fallback={<DemoLoadingState label="service demonstration" />}>
        <LazyServiceDemoPage />
      </Suspense>
    );
  }
  if (path === '/demo/municipal') {
    return (
      <Suspense fallback={<DemoLoadingState label="municipal demonstration" />}>
        <LazyMunicipalDemoPage />
      </Suspense>
    );
  }

  let content: React.ReactNode;
  if (path === '/') {
    content = <HomePage />;
  } else if (isInquiry(path)) {
    content = Forms ? (
      <Forms path={path} />
    ) : (
      <Suspense
        fallback={
          <p role="status" className="bg-[var(--card-surface)] text-[var(--text)] p-8">
            Loading the request form…
          </p>
        }
      >
        <LazyInquiries path={path} />
      </Suspense>
    );
  } else {
    content = Interior ? (
      <Interior path={path} />
    ) : (
      <Suspense
        fallback={
          <p role="status" className="bg-[var(--card-surface)] text-[var(--text)] p-8">
            Loading page…
          </p>
        }
      >
        <LazyInterior path={path} />
      </Suspense>
    );
  }

  return <SiteLayout>{content}</SiteLayout>;
}

export function App({ initialPath, Forms, Interior }: { initialPath?: string } & RouteProps) {
  const [unveilPhase, setUnveilPhase] = useState<UnveilPhase>('idle');
  const isHoldingIntro =
    unveilPhase === 'loading' || unveilPhase === 'ready';
  const isUnveiling = unveilPhase === 'split';

  return (
    <ErrorBoundary>
      <SensoryProvider>
        <RouterProvider initialPath={initialPath}>
          <FyterUnveil onPhaseChange={setUnveilPhase} />
          <div
            inert={isHoldingIntro}
            style={
              isHoldingIntro
                ? { transform: 'scale(0.97)', transformOrigin: 'center top' }
                : isUnveiling
                  ? {
                      transform: 'scale(1)',
                      transformOrigin: 'center top',
                      transition: 'transform 0.65s cubic-bezier(0.76, 0, 0.24, 1)',
                    }
                  : undefined
            }
          >
            <TopographicAtmosphere />
            <RainOverlay />
            <RouteSwitch Forms={Forms} Interior={Interior} />
            <SpecViewOverlay />
            <TabOrderXRay />
            <BuyerDialogs />
            <OptionalDossier />
            <CookiePreferences />
            <OptionalUtilityDock />
          </div>
        </RouterProvider>
      </SensoryProvider>
    </ErrorBoundary>
  );
}

export default App;
