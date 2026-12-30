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
  phase: 'Discovery & inventory' | 'Design & build' | 'Migration & review' | 'Launch & support';
  stage: string;
  output: string;
  acceptedBy: string;
  blocker: string;
}

export const PROCUREMENT_STEPS: readonly ProcurementStep[] = [
  {
    number: 1,
    phase: 'Discovery & inventory',
    stage: 'Stakeholder discovery',
    output: 'Written goals, decision owners and signoff points.',
    acceptedBy: 'Town manager / project sponsor',
    blocker: 'Unnamed final approver or conflicting department priorities.',
  },
  {
    number: 2,
    phase: 'Discovery & inventory',
    stage: 'Existing site assessment',
    output: 'Resident task failures and current platform constraints.',
    acceptedBy: 'Clerk & communications lead',
    blocker: 'No read access to current site or unconfirmed priority tasks.',
  },
  {
    number: 3,
    phase: 'Discovery & inventory',
    stage: 'Inventory',
    output: 'Pages, files, forms, owners and migration counts.',
    acceptedBy: 'Department owners & Clerk',
    blocker: 'Unassigned legacy pages, forms or orphaned PDF archives.',
  },
  {
    number: 4,
    phase: 'Design & build',
    stage: 'Resident navigation',
    output: 'Task map and tested plain-language labels.',
    acceptedBy: 'Clerk & department representatives',
    blocker: 'Unresolved naming conflicts between resident tasks and departments.',
  },
  {
    number: 5,
    phase: 'Design & build',
    stage: 'Design',
    output: 'Desktop and mobile prototypes for approval.',
    acceptedBy: 'Project sponsor & communications lead',
    blocker: 'Open brand, contrast or mobile layout feedback.',
  },
  {
    number: 6,
    phase: 'Design & build',
    stage: 'Engineering',
    output: 'Responsive templates and searchable content structure.',
    acceptedBy: 'FYTER engineering lead & agency IT reviewer',
    blocker: 'Unapproved external embeds or missing template fields.',
  },
  {
    number: 7,
    phase: 'Design & build',
    stage: 'CMS configuration',
    output: 'Role matrix and editorial draft/review/publish workflow.',
    acceptedBy: 'Clerk & IT director',
    blocker: 'Unconfirmed approval chain, MFA/SSO policy or backup approver.',
  },
  {
    number: 8,
    phase: 'Migration & review',
    stage: 'Migration',
    output: 'Retain, rewrite, archive or retire by agency decision. Map legacy URLs and verify representative files.',
    acceptedBy: 'Department owners & Clerk',
    blocker: 'Reconciliation mismatches, missing files or unapproved deletions.',
  },
  {
    number: 9,
    phase: 'Migration & review',
    stage: 'Integrations',
    output: 'Dependency register, test cases and non-digital fallback routes.',
    acceptedBy: 'IT director & third-party vendor contacts',
    blocker: 'Missing vendor credentials, licensing terms or API test access.',
  },
  {
    number: 10,
    phase: 'Migration & review',
    stage: 'Accessibility and security review',
    output: 'Issue log, fixes, keyboard checks and retest evidence.',
    acceptedBy: 'Accessibility lead & IT director',
    blocker: 'Unresolved critical keyboard, contrast or document access defects.',
  },
  {
    number: 11,
    phase: 'Launch & support',
    stage: 'Staff training',
    output: 'Editor exercises, job aids and escalation contacts.',
    acceptedBy: 'Department editors & Clerk',
    blocker: 'Role owners unable to complete draft, review and publish exercises.',
  },
  {
    number: 12,
    phase: 'Launch & support',
    stage: 'Deployment',
    output: 'Final content delta sync, DNS plan, rollback check and launch verification.',
    acceptedBy: 'Town manager, Clerk & IT director',
    blocker: 'Failed redirect check, untested rollback or unaccepted domain access.',
  },
  {
    number: 13,
    phase: 'Launch & support',
    stage: 'Ongoing support',
    output: 'Agreed patch cycle, witnessed restore checks and periodic reporting.',
    acceptedBy: 'IT director & contract administrator',
    blocker: 'Undefined support hours, recovery targets or exit export schedule.',
  },
] as const;

export interface MigrationSampleRow {
  sourcePath: string;
  owner: string;
  decision: 'retain and rewrite' | 'archive with notice' | 'retire with redirect';
  destination: string;
  accessibilityAction: string;
  redirectTest: string;
  status: 'pending' | 'reviewed';
}

export const MIGRATION_SAMPLE_ROWS: readonly MigrationSampleRow[] = [
  {
    sourcePath: '/old/council-agenda',
    owner: 'Clerk',
    decision: 'retain and rewrite',
    destination: 'Dated meeting record',
    accessibilityAction: 'HTML alternative and file review',
    redirectTest: 'Verify 301 destination before cutover',
    status: 'pending',
  },
  {
    sourcePath: '/old/files/2021-budget-draft.pdf',
    owner: 'Finance & Clerk',
    decision: 'archive with notice',
    destination: 'Dated archive record (agency retention rule)',
    accessibilityAction: 'Documented exemption check or tagged summary',
    redirectTest: 'Preserve reference link or archive index',
    status: 'pending',
  },
  {
    sourcePath: '/old/summer-movie-flyer-2022',
    owner: 'Parks & Recreation',
    decision: 'retire with redirect',
    destination: 'Current Parks events page',
    accessibilityAction: 'No image-only flyer carried forward',
    redirectTest: 'Confirm redirect target and remove internal links',
    status: 'pending',
  },
] as const;

export interface OwnershipMatrixRow {
  area: string;
  agencySupplies: string;
  fyterScopes: string;
  evidenceBeforeAcceptance: string;
}

export const OWNERSHIP_RESPONSIBILITY_MATRIX: readonly OwnershipMatrixRow[] = [
  {
    area: 'Legacy export',
    agencySupplies: 'Current CMS export rights, URL list and retention rules.',
    fyterScopes: 'Sample import, count reconciliation and exception log.',
    evidenceBeforeAcceptance: 'Pilot import totals, missing-file list and signed delta plan.',
  },
  {
    area: 'Documents & PDFs',
    agencySupplies: 'Original source files, archive decisions and remediation priority.',
    fyterScopes: 'HTML-first templates, accessible companion workflow and pre-publish checks.',
    evidenceBeforeAcceptance: 'Representative document review log (HTML + file check) with no blanket claim.',
  },
  {
    area: 'External portals',
    agencySupplies: 'Vendor contacts, active licenses (GIS, payments, 311, codes) and policy links.',
    fyterScopes: 'Link, embed or API decision record with non-digital phone/counter fallback.',
    evidenceBeforeAcceptance: 'Tested link/embed behavior, fallback contact and vendor fee register.',
  },
  {
    area: 'Forms & requests',
    agencySupplies: 'Department recipients, approval chains, fee rules and retention policy.',
    fyterScopes: 'Accessible validation, routing logic and plain-text receipt wording.',
    evidenceBeforeAcceptance: 'End-to-end test receipt at the receiving inbox with failure fallback verified.',
  },
  {
    area: 'Site search',
    agencySupplies: 'Priority resident queries, synonyms and excluded archive folders.',
    fyterScopes: 'Indexing boundaries across pages, records and approved downloads.',
    evidenceBeforeAcceptance: 'Query test pass across top tasks (e.g. agenda, sidewalk, hours).',
  },
  {
    area: 'Hosting & security',
    agencySupplies: 'Domain registrar account, DNS authority and security/SSO policy.',
    fyterScopes: 'Least-privilege roles, TLS/security headers, preview separation and patch cadence.',
    evidenceBeforeAcceptance: 'Role-matrix signoff, preview/production split and agreed recovery objectives.',
  },
  {
    area: 'Exit & portability',
    agencySupplies: 'Authorized receiving contact and offboarding notice window.',
    fyterScopes: 'Portable export format, account transfer checklist and licensing disclosures.',
    evidenceBeforeAcceptance: 'Sample export reimport test and confirmed domain/repository transfer steps.',
  },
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
