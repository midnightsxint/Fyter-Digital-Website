export interface ProcessStage {
  number: string;
  shortName: string;
  title: string;
  summary: string;
  clientNeeds: string;
  deliverable: string;
  reviewGate: string;
}

export const PROCESS_STAGES: readonly ProcessStage[] = [
  {
    number: '01',
    shortName: 'Scope',
    title: 'Define the work.',
    summary:
      'Confirm goals, audience, decision maker, exclusions, budget, dependencies and acceptance criteria in a written scope.',
    clientNeeds: 'Primary business or agency goals, named decision maker and known constraints or deadlines.',
    deliverable: 'Written scope separating initial build, optional recurring services and third-party fees.',
    reviewGate: 'Scope signoff before design or configuration starts.',
  },
  {
    number: '02',
    shortName: 'Essentials',
    title: 'Collect the essentials.',
    summary:
      'Request approved copy, branding, service areas, hours, media rights, domain access by invitation and booking preferences. Never ask for passwords by form.',
    clientNeeds: 'Approved logo files, authorized photos, hours, service areas and delegated registrar/account invitations.',
    deliverable: 'Asset checklist and access register showing what is received and what remains pending.',
    reviewGate: 'Confirm content ownership and media rights.',
  },
  {
    number: '03',
    shortName: 'Prototype',
    title: 'Test the direction.',
    summary:
      'Review the page map and mobile prototype around one high-value task before expanding templates.',
    clientNeeds: 'Feedback from the person who answers inquiries or publishes updates day to day.',
    deliverable: 'Page map and clickable desktop/mobile prototype centered on the main user task.',
    reviewGate: 'Prototype approval before engineering all pages.',
  },
  {
    number: '04',
    shortName: 'Build',
    title: 'Build and connect.',
    summary:
      'Configure pages, forms, routing, integrations and permitted analytics in preview. Reconcile migrated content.',
    clientNeeds: 'Vendor access approvals and timely answers on edge-case content or redirect questions.',
    deliverable: 'Private preview site with connected forms, redirects and reconciled content.',
    reviewGate: 'Content completeness check against inventory.',
  },
  {
    number: '05',
    shortName: 'Verify',
    title: 'Verify together.',
    summary:
      'Check links, devices, accessibility and a test inquiry at the receiving end. Record changes and obtain signoff.',
    clientNeeds: 'Confirm test inquiry receipt on your inbox/CRM and review mobile and desktop tasks.',
    deliverable: 'Verification notes covering links, keyboard checks, screen widths and end-to-end receipt.',
    reviewGate: 'Written launch approval and change log signoff.',
  },
  {
    number: '06',
    shortName: 'Transfer',
    title: 'Launch and transfer.',
    summary:
      'Preserve DNS records, verify production, hand over account roles, training, documentation and unresolved items. Distinguish an invitation sent from ownership accepted. Define support or offboarding in writing.',
    clientNeeds: 'Accept ownership invitations for domain, hosting or analytics accounts you control.',
    deliverable: 'Live production verification, rollback note, editor guides and final ownership ledger.',
    reviewGate: 'Handoff confirmation distinguishing invited vs. accepted ownership.',
  },
] as const;

export const HOME_PROCESS_STEPS = [
  { label: 'Scope', output: 'Written scope and acceptance criteria' },
  { label: 'Prototype', output: 'Page map and mobile task prototype' },
  { label: 'Build', output: 'Preview site, routing and migrations' },
  { label: 'Verify', output: 'Keyboard, device and receipt checks' },
  { label: 'Transfer', output: 'DNS launch, roles and documentation' },
] as const;

export interface ProcurementStep {
  number: number;
  stage: string;
  output: string;
}

export const PROCUREMENT_STEPS: readonly ProcurementStep[] = [
  { number: 1, stage: 'Stakeholder discovery', output: 'goals, decision owners and signoff points.' },
  { number: 2, stage: 'Existing site assessment', output: 'task failures and platform constraints.' },
  { number: 3, stage: 'Inventory', output: 'pages, files, forms, owners and migration counts.' },
  { number: 4, stage: 'Resident navigation', output: 'task map and tested labels.' },
  { number: 5, stage: 'Design', output: 'desktop and mobile prototypes for approval.' },
  { number: 6, stage: 'Engineering', output: 'responsive templates and searchable content.' },
  { number: 7, stage: 'CMS configuration', output: 'role matrix and editorial workflow.' },
  {
    number: 8,
    stage: 'Migration',
    output: 'retain, rewrite, archive or retire by agency decision. Map legacy URLs and verify representative files.',
  },
  { number: 9, stage: 'Integrations', output: 'dependency register, test cases and fallback routes.' },
  { number: 10, stage: 'Accessibility and security review', output: 'issue log, fixes and retest evidence.' },
  { number: 11, stage: 'Staff training', output: 'editor exercises, guides and escalation contacts.' },
  { number: 12, stage: 'Deployment', output: 'final content sync, DNS plan, rollback and launch checks.' },
  { number: 13, stage: 'Ongoing support', output: 'agreed patch cycle, restore checks and reporting.' },
] as const;

export const PROCUREMENT_SCOPE_QUESTIONS = [
  {
    topic: 'Legacy CMS export',
    resolution: 'Sample export, test import and count reconciliation before full migration.',
  },
  {
    topic: 'PDFs and third-party publications',
    resolution: 'Document inventory, named remediation owner and accessible alternate HTML formats.',
  },
  {
    topic: 'Maps, payment, employment and code portals',
    resolution: 'Ordinary link, embed or API decision per portal, including vendor licensing and fees.',
  },
  {
    topic: 'Forms and service requests',
    resolution: 'Approval chain, applicable fees, receipt behavior and agency data retention rules.',
  },
  {
    topic: 'Site search',
    resolution: 'Indexing boundaries across pages/files and separate evaluation of any future capabilities.',
  },
  {
    topic: 'Hosting and lifecycle',
    resolution: 'Availability terms, recovery objectives, renewal cycle, redesign expectations and exit provisions.',
  },
] as const;
