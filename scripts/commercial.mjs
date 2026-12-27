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
const dates = z.strictObject({ start: z.iso.date(), end: z.iso.date(), asOf: z.iso.date() });
const instrument = { id: ref, approval: ref, date: z.iso.date() };
const nextTerm = {
  renewal: z.iso.date(),
  notice: z.iso.date(),
  optionalRenewalCents: money.default(0),
};
const adjustment = z.discriminatedUnion('kind', [
  z.strictObject({ ...instrument, kind: z.literal('refund'), paymentId: ref, cents: money.positive() }),
  z.strictObject({ ...instrument, kind: z.literal('credit'), cents: money.positive() }),
  z.strictObject({ ...instrument, kind: z.literal('cancel'), retainedCents: money }),
  z.strictObject({
    ...instrument,
    kind: z.literal('amend'),
    deltaCents: z.number().int().min(-1e12).max(1e12),
    annualCommittedCents: money,
  }),
  z.strictObject({
    ...instrument,
    kind: z.literal('renew'),
    term: z.iso.date(),
    cents: money.positive(),
    annualCommittedCents: money,
    ...nextTerm,
  }),
]);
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
      ...nextTerm,
      supportHoursRemaining: units,
    })
    .nullable(),
  payments: z.array(z.strictObject({ id: ref, cents: money.positive(), date: z.iso.date() })),
  adjustments: z.array(adjustment).default([]),
  costAsOf: z.iso.date().nullable().default(null),
  actualCostCents: money.nullable(),
  costEvidence: ref.nullable(),
});
// Flow measures are inclusive period movements. Balances and target progress are snapshots, never additive.
export function reconcile(data, window) {
  const rows = z.array(item).min(1).parse(data);
  const period = dates.parse(window);
  const through = period.asOf < period.end ? period.asOf : period.end;
  if (period.start > through || (!rows[0].synthetic && period.asOf > new Date().toISOString().slice(0, 10)))
    throw Error('Invalid or future reporting cutoff');
  const included = (date) => date >= period.start && date <= through;
  const seen = new Set();
  const unique = (...parts) => {
    const key = JSON.stringify(parts);
    if (seen.has(key)) throw Error('Duplicate record');
    seen.add(key);
  };
  const results = rows
    .map((r) => {
      const q = quote(r.scope),
        e = r.events,
        c = r.contract;
      if (r.synthetic !== rows[0].synthetic) throw Error('Separate drills from actual results');
      unique('opportunity', q.id);
      unique('request', r.requestId);
      e.forEach((event, i) => {
        if (event.stage !== stages[i] || event.date < e[i - 1]?.date)
          throw Error('Missing or unordered stage');
        unique('activity', q.id, event.proof);
      });
      const signedOn = e[stages.indexOf('signed')]?.date;
      if (e.length > stages.indexOf('proposal') && !q.proposalDraft)
        throw Error('Scope and pricing approval required');
      if (!!signedOn !== !!c || ((r.payments.length || r.adjustments.length) && !c))
        throw Error('Executed contract required');
      if (c) {
        unique('contract', c.id);
        unique('instrument', e[stages.indexOf('signed')].proof);
        if (c.notice > c.renewal || c.renewal <= signedOn || c.annualCommittedCents > c.signedCents)
          throw Error('Invalid renewal');
      }
      if ((r.actualCostCents !== null) !== !!r.costEvidence || !!r.costEvidence !== !!r.costAsOf)
        throw Error('Document and date realized costs');
      const payments = new Map();
      let collectedCents = 0,
        cashBalanceCents = 0,
        refundedCents = 0;
      for (const p of r.payments) {
        unique('transaction', p.id);
        if (p.date < signedOn) throw Error('Payment predates agreement');
        payments.set(p.id, { ...p });
        if (included(p.date)) collectedCents += p.cents;
        if (p.date <= through) cashBalanceCents += p.cents;
      }
      let value = c?.signedCents ?? 0,
        term = c,
        cancelled = false;
      let signedCents = included(signedOn) ? value : 0,
        eligibleByTargetCents = 0;
      const target = '2027-03-31';
      if (signedOn <= through && signedOn <= target) eligibleByTargetCents = value;
      let balance = signedOn <= through ? value : 0,
        current = signedOn <= through ? c : null;
      let cancelledAtCut = false,
        last = signedOn,
        lastCommitment = signedOn;
      for (const a of r.adjustments) {
        unique('transaction', a.id);
        unique('instrument', a.approval);
        if (a.date < last) throw Error('Unordered instrument');
        last = a.date;
        if (a.kind === 'refund') {
          const p = payments.get(a.paymentId);
          if (!p || a.date < p.date || a.cents > p.cents) throw Error('Unmatched or excessive refund');
          p.cents -= a.cents;
          if (included(a.date)) {
            collectedCents -= a.cents;
            refundedCents += a.cents;
          }
          if (a.date <= through) cashBalanceCents -= a.cents;
          continue;
        }
        const prior = value;
        if (a.kind === 'credit') value -= a.cents;
        else if (cancelled) throw Error('Contract cancelled');
        else if (a.kind === 'cancel') {
          if (a.retainedCents > value) throw Error('Invalid retained amount');
          value = a.retainedCents;
          cancelled = true;
          term = null;
        } else if (a.kind === 'amend') {
          value += a.deltaCents;
          term = { ...term, annualCommittedCents: a.annualCommittedCents };
        } else {
          if (
            a.term !== term.renewal ||
            a.renewal <= a.term ||
            a.notice > a.renewal ||
            a.renewal <= a.date ||
            a.annualCommittedCents > a.cents
          )
            throw Error('Invalid or duplicate term');
          value += a.cents;
          term = a;
        }
        if (!Number.isSafeInteger(value) || value < 0 || (term && term.annualCommittedCents > value))
          throw Error('Invalid net commitment');
        const delta = value - prior;
        if (included(a.date)) signedCents += delta;
        if (a.date <= through) {
          lastCommitment = a.date;
          balance = value;
          current = term;
          cancelledAtCut = cancelled;
          // Later reductions offset the target, later additions cannot improve it.
          if (a.date <= target || delta < 0)
            eligibleByTargetCents = Math.max(0, eligibleByTargetCents + delta);
        }
      }
      if (![cashBalanceCents, collectedCents, refundedCents].every(Number.isSafeInteger))
        throw Error('Unsafe cents');
      const visible = e.filter((x) => x.date <= through);
      if (!visible.length) return null;
      const count = (stage) => Number(included(e[stages.indexOf(stage)]?.date));
      const active = current && through <= current.renewal;
      const cost = r.costAsOf && r.costAsOf <= through ? r.actualCostCents : null;
      return {
        opportunityId: q.id,
        contractId: signedOn <= through ? c.id : null,
        mapping: {
          'LIVE LEAD INBOX': { 'Lead ID': r.requestId, 'Dedupe Key': r.requestId },
          'MONEY PIPELINE': {
            ID: q.id,
            Offer: r.scope.tier,
            Stage: cancelledAtCut ? 'cancelled' : visible.at(-1).stage,
            'Next Touch': cancelledAtCut ? null : r.nextTouch,
            'Quote $': visible.length > stages.indexOf('proposal') ? q.proposedSetup : null,
            'Collected $': cashBalanceCents / 100,
            'Next Action': cancelledAtCut
              ? 'reconcile closure'
              : (stages[visible.length] ?? 'review new term'),
          },
        },
        qualified: count('qualified'),
        demonstrations: count('demo'),
        opportunities: count('qualified'),
        proposals: count('proposal'),
        signedCents,
        collectedCents,
        refundedCents,
        contractBalanceCents: balance,
        cashBalanceCents,
        eligibleByTargetCents,
        annualCommittedCents: active ? current.annualCommittedCents : 0,
        optionalRenewalCents: active ? current.optionalRenewalCents : 0,
        estimatedSetupCents: Math.round(q.direct * 100),
        estimatedAnnualCents: Math.round(q.annualCost * 100),
        actualCostCents: cost,
        contractMarginPercent:
          visible.length === stages.length && cost !== null && balance > 0 && r.costAsOf >= lastCommitment
            ? Math.round(((balance - cost) * 10000) / balance) / 100
            : null,
        renewal: current?.renewal ?? null,
        notice: current?.notice ?? null,
        supportHoursRemaining: current ? c.supportHoursRemaining : null,
      };
    })
    .filter(Boolean);
  const targetTotal = results.reduce((n, r) => n + r.eligibleByTargetCents, 0);
  if (!Number.isSafeInteger(targetTotal)) throw Error('Unsafe target total');
  return {
    period: { ...period, through },
    classification: rows[0].synthetic
      ? 'SYNTHETIC ONLY'
      : 'Requires human reconciliation to signed documents',
    results,
    remainingTargetCents: rows[0].synthetic ? null : Math.max(0, 10000000 - targetTotal),
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const data = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  const [start, end, asOf] = process.argv.slice(3);
  console.log(
    JSON.stringify(Array.isArray(data) ? reconcile(data, { start, end, asOf }) : quote(data), null, 2),
  );
}
