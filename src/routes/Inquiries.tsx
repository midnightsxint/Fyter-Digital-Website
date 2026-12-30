import React from 'react';
import { ProposalPage } from './ProposalPage';
import { ContactPage } from './ContactPage';
import { AuditPage } from './AuditPage';

export default function Inquiries({ path }: { path: string }) {
  if (path === '/proposal') return <ProposalPage />;
  if (path === '/contact') return <ContactPage />;
  return <AuditPage />;
}
