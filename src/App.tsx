import React, { Suspense, lazy, useState } from 'react';
import { CapabilityStatementModal } from './components/CapabilityStatementModal';
import { CommandPalette } from './components/CommandPalette';
import { CookiePreferences } from './components/CookiePreferences';
import { SeoChecklistModal } from './components/SeoChecklistModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FyterUnveil, type UnveilPhase } from './components/FyterUnveil';
import { ArchitecturalDossierModal } from './components/SensoryWidgets';
import { SoundtrackPlayer } from './components/SoundtrackPlayer';
import { StudioControlsDock } from './components/StudioControlsDock';
import { SiteLayout } from './layouts/SiteLayout';
import { RouterProvider, useRouter } from './lib/router';
import { SensoryProvider } from './sensory/SensoryEngine';
import { RainOverlay, SpecViewOverlay, TabOrderXRay, TopographicAtmosphere } from './sensory/SensoryOverlays';
import { HomePage } from './routes/HomePage';
import { CommercialPage } from './routes/CommercialPage';
import { GovernmentPage } from './routes/GovernmentPage';
import { ProcurementPage } from './routes/ProcurementPage';
import { EnterprisePage } from './routes/EnterprisePage';
import { ServicesPage } from './routes/ServicesPage';
import { ServiceDetailPage } from './routes/ServiceDetailPage';
import { WorkPage } from './routes/WorkPage';
import { WorkCasePage } from './routes/WorkCasePage';
import { ProcessPage } from './routes/ProcessPage';
import { AboutPage } from './routes/AboutPage';
import { PricingPage } from './routes/PricingPage';
import { ProposalPage } from './routes/ProposalPage';
import { ContactPage } from './routes/ContactPage';
import { AuditPage } from './routes/AuditPage';
import { AccessibilityPage } from './routes/AccessibilityPage';
import { PrivacyPage } from './routes/PrivacyPage';
import { TermsPage } from './routes/TermsPage';
import { NotFoundPage } from './routes/NotFoundPage';

// Lazy-load heavier standalone demonstrations in browser builds while keeping SSR clean
const LazyServiceDemoPage = lazy(() => import('./routes/ServiceDemoPage'));
const LazyMunicipalDemoPage = lazy(() => import('./routes/MunicipalDemoPage'));

function DemoLoadingState({ label }: { label: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--paper)] p-6">
      <p className="text-sm font-medium text-[var(--secondary)]" role="status">
        Loading {label}…
      </p>
    </div>
  );
}

function RouteSwitch() {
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
  } else if (path === '/commercial') {
    content = <CommercialPage />;
  } else if (path === '/government') {
    content = <GovernmentPage />;
  } else if (path === '/government/procurement') {
    content = <ProcurementPage />;
  } else if (path === '/enterprise') {
    content = <EnterprisePage />;
  } else if (path === '/services') {
    content = <ServicesPage />;
  } else if (path.startsWith('/services/')) {
    const slug = path.slice('/services/'.length);
    content = <ServiceDetailPage slug={slug} />;
  } else if (path === '/work') {
    content = <WorkPage />;
  } else if (path.startsWith('/work/')) {
    const slug = path.slice('/work/'.length);
    content = <WorkCasePage slug={slug} />;
  } else if (path === '/process') {
    content = <ProcessPage />;
  } else if (path === '/about') {
    content = <AboutPage />;
  } else if (path === '/pricing') {
    content = <PricingPage />;
  } else if (path === '/proposal') {
    content = <ProposalPage />;
  } else if (path === '/contact') {
    content = <ContactPage />;
  } else if (path === '/audit') {
    content = <AuditPage />;
  } else if (path === '/accessibility') {
    content = <AccessibilityPage />;
  } else if (path === '/privacy') {
    content = <PrivacyPage />;
  } else if (path === '/terms') {
    content = <TermsPage />;
  } else {
    content = <NotFoundPage />;
  }

  return <SiteLayout>{content}</SiteLayout>;
}

export function App({ initialPath }: { initialPath?: string }) {
  const [unveilPhase, setUnveilPhase] = useState<UnveilPhase>('idle');
  const isHoldingIntro = unveilPhase === 'enter' || unveilPhase === 'laser' || unveilPhase === 'armed';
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
            <RouteSwitch />
            <SpecViewOverlay />
            <TabOrderXRay />
            <CommandPalette />
            <ArchitecturalDossierModal />
            <CookiePreferences />
            <CapabilityStatementModal />
            <SeoChecklistModal />
            <div className="no-print pointer-events-none fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex items-end gap-2.5">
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
