import React, { Suspense, lazy, useState } from 'react';
import { CapabilityStatementModal } from './components/CapabilityStatementModal';
import { CommandPalette } from './components/CommandPalette';
import { CookiePreferences } from './components/CookiePreferences';
import { SeoChecklistModal } from './components/SeoChecklistModal';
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
          <p role="status" className="bg-white p-8">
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
          <p role="status" className="bg-white p-8">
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
  const isHoldingIntro = unveilPhase === 'enter' || unveilPhase === 'laser';
  const isUnveiling = unveilPhase === 'split';

  return (
    <ErrorBoundary>
      <SensoryProvider>
        <RouterProvider initialPath={initialPath}>
          <FyterUnveil onPhaseChange={setUnveilPhase} />
          <div
            style={
              isHoldingIntro
                ? { transform: 'scale(0.97)', transformOrigin: 'center top' }
                : isUnveiling
                  ? {
                      transform: 'scale(1)',
                      transformOrigin: 'center top',
                      transition: 'transform 1.1s cubic-bezier(0.83, 0, 0.17, 1)',
                    }
                  : undefined
            }
          >
            <TopographicAtmosphere />
            <RainOverlay />
            <RouteSwitch Forms={Forms} Interior={Interior} />
            <SpecViewOverlay />
            <TabOrderXRay />
            <CommandPalette />
            <OptionalDossier />
            <CookiePreferences />
            <CapabilityStatementModal />
            <SeoChecklistModal />
            <div className="no-print studio-dock relative z-40 flex flex-wrap items-end justify-center gap-2.5 p-4 bg-[var(--obsidian)]">
              <StudioControlsDock />
              <SoundtrackPlayer />
            </div>
          </div>
        </RouterProvider>
      </SensoryProvider>
    </ErrorBoundary>
  );
}

export default App;
