// Private stateless estimator and reconciliation. No network, writes, contacts or commissioning.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import { estimate } from './procurement.mjs';

export const tiers = {
  essential: { start: 999, pages: 4, revisions: 1, imports: 0, connectors: 0, service: 'website-design' },
  growth: { start: 1500, pages: 8, revisions: 2, imports: 4, connectors: 0, service: 'website-design' },
  advanced: { start: 2000, pages: 12, revisions: 2, imports: 12, connectors: 1, service: 'automation' },
  enterprise: {
    start: null,
    pages: null,
    revisions: null,
    imports: null,
    connectors: null,
    service: 'multi-location',
  },
};
const ref = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{2,79}$/);
const units = z.number().int().nonnegative().max(1e5);
const money = z.number().int().nonnegative().max(1e12);
const scope = z.strictObject({
  id: ref,
  tier: z.enum(Object.keys(tiers)),
  pages: units.positive(),
  revisions: units.positive(),
  importedPages: units,
  documents: units,
  pdfPages: units,
  integrations: units,
  complexity: z.number().min(1).max(10),
  buildHours: z.number().positive(),
  copyHours: z.number().nonnegative(),
  designHours: z.number().positive(),
  integrationHoursEach: z.number().nonnegative(),
  migrationHoursEach: z.number().nonnegative(),
  documentHoursEach: z.number().nonnegative(),
  remediationHoursEach: z.number().nonnegative(),
  managementHours: z.number().nonnegative(),
  qaHours: z.number().positive(),
  trainingHours: z.number().nonnegative(),
  laborRate: z.number().positive(),
  supplierCost: z.number().nonnegative(),
  hostingMonthly: z.number().nonnegative(),
  supportHoursMonthly: z.number().nonnegative(),
  maintenanceHoursMonthly: z.number().nonnegative(),
  licensesAnnual: z.number().nonnegative(),
  contingency: z.number().min(0).max(1),
  targetMargin: z.number().min(0).max(0.95),
  scopeApproval: ref.nullable(),
  priceApproval: ref.nullable(),
});
export function quote(raw) {
  const s = scope.parse(raw),
    tier = tiers[s.tier];
  if (
    s.importedPages > s.pages ||
    (s.integrations && !s.integrationHoursEach) ||
    (s.importedPages && !s.migrationHoursEach) ||
    (s.documents && !s.documentHoursEach) ||
    (s.pdfPages && !s.remediationHoursEach)
  )
    throw Error('Inventory and effort mismatch');
  const x = estimate({
    id: s.id,
    pages: s.importedPages,
    pageHours: s.migrationHoursEach,
    documents: s.documents,
    documentHours: s.documentHoursEach,
    pdfPages: s.pdfPages,
    pdfHours: s.remediationHoursEach,
    migrationFactor: s.complexity,
    designHours: s.designHours + s.buildHours * s.complexity + s.copyHours,
    integrations: s.integrations,
    connectorHours: s.integrationHoursEach,
    trainingHours: s.trainingHours,
    pmHours: s.managementHours,
    qaHours: s.qaHours,
    contractorHours: 0,
    contractorRate: 0,
    departments: 0,
    accounts: 0,
    departmentHours: 0,
    accountHours: 0,
    laborRate: s.laborRate,
    monthlyHosting: s.hostingMonthly,
    monthlySecurity: 0,
    monthlySupportHours: s.supportHoursMonthly,
    monthlyMaintenanceHours: s.maintenanceHoursMonthly,
    annualLicensing: s.licensesAnnual,
    oneTimeLicense: s.supplierCost,
    optionalSetup: 0,
    optionalAnnual: 0,
    annualCostGrowth: 0,
    contingency: s.contingency,
    targetMargin: s.targetMargin,
  });
  const custom =
    !tier.start ||
    s.pages > tier.pages ||
    s.revisions > tier.revisions ||
    s.importedPages > tier.imports ||
    s.integrations > tier.connectors ||
    s.documents > 0 ||
    s.pdfPages > 0;
  const setup = Math.max(x.setup, tier.start ?? 0),
    annual = x.terms[0].annualFixed;
  const margin = (price, cost) =>
    price ? Math.round(10000 * (1 - (cost * (1 + s.contingency)) / price)) / 100 : null;
  const request =
    '/proposal?division=' +
    (s.tier === 'enterprise' ? 'enterprise' : 'commercial') +
    '&tier=' +
    s.tier +
    '&service=' +
    tier.service;
  const proposal =
    s.scopeApproval && s.priceApproval
      ? {
          id: s.id,
          tier: s.tier,
          pages: s.pages,
          designRounds: s.revisions,
          migration: s.importedPages,
          documents: s.documents,
          pdfPages: s.pdfPages,
          integrations: s.integrations,
          annualSupportHours: s.supportHoursMonthly * 12,
          annualMaintenanceHours: s.maintenanceHoursMonthly * 12,
          setup,
          annual,
          scopeApproval: s.scopeApproval,
          priceApproval: s.priceApproval,
          assumptions:
            'Approved assets, edit rights, test access and a single client approver. Review keyboard, mobile, routing and ownership at handoff.',
          exclusions:
            'Unlisted work, third-party changes, new features and after-hours coverage require separate written agreement.',
        }
      : null;
  return {
    id: s.id,
    request,
    custom,
    internalHours: x.internalHours,
    direct: x.directSetup,
    annualCost: x.directAnnual,
    floor: x.setup,
    proposedSetup: setup,
    proposedAnnual: annual,
    startingPriceRisk: x.setup > (tier.start ?? Infinity),
    estimatedSetupMarginPercent: margin(setup, x.directSetup),
    estimatedAnnualMarginPercent: margin(annual, x.directAnnual),
    proposalDraft: proposal,
    authority: 'Internal review only. Verify signed scope, cost and staffing before any commitment.',
  };
}

export const stages = [
  'qualified',
  'discovery',
  'demo',
  'audit',
  'scope',
  'estimate',
  'proposal',
  'signed',
  'onboard',
  'scheduled',
  'engineering',
  'qa',
  'accepted',
  'launched',
  'management',
  'renewal',
];
const item = z.strictObject({
  synthetic: z.boolean(),
  requestId: ref,
  scope,
  events: z
    .array(
      z.strictObject({
        stage: z.enum(stages),
        date: z.iso.date(),
        proof: ref,
        owner: ref,
      }),
    )
    .min(1)
    .max(stages.length),
  nextTouch: z.iso.date(),
  contract: z
    .strictObject({
      id: ref,
      signedCents: money.positive(),
      annualCommittedCents: money,
      renewal: z.iso.date(),
      notice: z.iso.date(),
      supportHoursRemaining: units,
    })
    .nullable(),
  payments: z.array(z.strictObject({ id: ref, cents: money.positive(), date: z.iso.date() })),
  actualCostCents: money.nullable(),
  costEvidence: ref.nullable(),
});
export function reconcile(data) {
  const rows = z.array(item).min(1).parse(data);
  const seen = new Set();
  const unique = (key) => {
    if (seen.has(key)) throw Error('Duplicate record');
    seen.add(key);
  };
  const results = rows.map((r) => {
    const q = quote(r.scope),
      e = r.events,
      c = r.contract;
    if (r.synthetic !== rows[0].synthetic) throw Error('Separate drills from actual results');
    unique('opportunity-' + q.id);
    unique('request-' + r.requestId);
    e.forEach((event, i) => {
      if (event.stage !== stages[i] || event.date < e[i - 1]?.date) throw Error('Missing or unordered stage');
      unique('activity-' + q.id + '-' + event.proof);
    });
    const reached = (stage) => e.length > stages.indexOf(stage);
    if (reached('proposal') && !q.proposalDraft) throw Error('Scope and pricing approval required');
    if (reached('signed') !== !!c || (r.payments.length && !c)) throw Error('Executed contract required');
    if (c) {
      unique('contract-' + c.id);
      if (c.notice > c.renewal || c.renewal <= e[7].date) throw Error('Invalid renewal');
    }
    if ((r.actualCostCents !== null) !== !!r.costEvidence) throw Error('Document realized costs');
    const cash = r.payments.reduce((total, p) => {
      unique('payment-' + p.id);
      if (p.date < e[7].date) throw Error('Payment predates agreement');
      return total + p.cents;
    }, 0);
    const signed = c?.signedCents ?? 0;
    return {
      mapping: {
        'LIVE LEAD INBOX': { 'Lead ID': r.requestId, 'Dedupe Key': r.requestId },
        'MONEY PIPELINE': {
          ID: q.id,
          Offer: r.scope.tier,
          Stage: e.at(-1).stage,
          'Next Touch': r.nextTouch,
          'Quote $': reached('proposal') ? q.proposedSetup : null,
          'Collected $': cash / 100,
          'Next Action': stages[e.length] ?? 'review new term',
        },
      },
      qualified: 1,
      demonstrations: Number(reached('demo')),
      opportunities: 1,
      proposals: Number(reached('proposal')),
      signedCents: signed,
      eligibleByTargetCents: c && e[7].date <= '2027-03-31' ? signed : 0,
      collectedCents: cash,
      annualCommittedCents: c?.annualCommittedCents ?? 0,
      estimatedSetupCents: Math.round(q.direct * 100),
      estimatedAnnualCents: Math.round(q.annualCost * 100),
      actualCostCents: r.actualCostCents,
      contractMarginPercent:
        reached('renewal') && r.actualCostCents !== null
          ? Math.round(((signed - r.actualCostCents) * 10000) / signed) / 100
          : null,
      renewal: c?.renewal ?? null,
      notice: c?.notice ?? null,
      supportHoursRemaining: c?.supportHoursRemaining ?? null,
    };
  });
  return {
    classification: rows[0].synthetic
      ? 'SYNTHETIC ONLY'
      : 'Requires human reconciliation to signed documents',
    results,
    remainingTargetCents: rows[0].synthetic
      ? null
      : Math.max(0, 10000000 - results.reduce((n, r) => n + r.eligibleByTargetCents, 0)),
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const data = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  console.log(JSON.stringify(Array.isArray(data) ? reconcile(data) : quote(data), null, 2));
}
