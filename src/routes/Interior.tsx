import React from 'react';
import { CommercialPage } from './CommercialPage';
import { GovernmentPage } from './GovernmentPage';
import { ProcurementPage } from './ProcurementPage';
import { EnterprisePage } from './EnterprisePage';
import { ServicesPage } from './ServicesPage';
import { ServiceDetailPage } from './ServiceDetailPage';
import { WorkPage } from './WorkPage';
import { WorkCasePage } from './WorkCasePage';
import { ProcessPage } from './ProcessPage';
import { AboutPage } from './AboutPage';
import { PricingPage } from './PricingPage';
import { AccessibilityPage } from './AccessibilityPage';
import { PrivacyPage } from './PrivacyPage';
import { TermsPage } from './TermsPage';
import { NotFoundPage } from './NotFoundPage';

export default function Interior({ path }: { path: string }) {
  let content: React.ReactNode;
  if (path === '/commercial') {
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
  } else if (path === '/accessibility') {
    content = <AccessibilityPage />;
  } else if (path === '/privacy') {
    content = <PrivacyPage />;
  } else if (path === '/terms') {
    content = <TermsPage />;
  } else {
    content = <NotFoundPage />;
  }

  return content;
}
