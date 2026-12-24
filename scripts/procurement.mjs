// Internal estimates only. No submission or network functionality.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
const cost = z.number().nonnegative().max(1e8);
const n = z.number().int().nonnegative().max(1000000);
const reference = z.string().trim().min(1);
const scenario = z.strictObject({
  id: reference,
  pages: n,
  documents: n,
  pdfPages: n,
  departments: n,
  accounts: n,
  integrations: n,
  migrationFactor: z.number().min(1).max(10),
  designHours: cost,
  trainingHours: cost,
  pmHours: cost,
  qaHours: cost,
  contractorHours: cost,
  contractorRate: cost,
  laborRate: cost.positive(),
  monthlyHosting: cost,
  monthlySecurity: cost,
  monthlySupportHours: cost,
  monthlyMaintenanceHours: cost,
  annualLicensing: cost,
  oneTimeLicense: cost,
  optionalSetup: cost,
  optionalAnnual: cost,
  pageHours: cost,
  documentHours: cost,
  pdfHours: cost,
  departmentHours: cost,
  accountHours: cost,
  connectorHours: cost,
  contingency: z.number().min(0).max(1),
  targetMargin: z.number().min(0).max(0.95),
  annualCostGrowth: z.number().min(0).max(0.5),
});
export function estimate(raw) {
  const x = scenario.parse(raw);
  const hours =
    (x.pages * x.pageHours + x.documents * x.documentHours) * x.migrationFactor +
    x.pdfPages * x.pdfHours +
    x.departments * x.departmentHours +
    x.accounts * x.accountHours +
    x.integrations * x.connectorHours +
    x.designHours +
    x.trainingHours +
    x.pmHours +
    x.qaHours;
  const implementation = hours * x.laborRate + x.contractorHours * x.contractorRate + x.oneTimeLicense;
  const annual =
    12 *
      (x.monthlyHosting +
        x.monthlySecurity +
        (x.monthlySupportHours + x.monthlyMaintenanceHours) * x.laborRate) +
    x.annualLicensing;
  const price = (direct) => Math.ceil((direct * (1 + x.contingency)) / (1 - x.targetMargin));
  const setup = price(implementation);
  const term = (years) => {
    const lastYearCost = annual * (1 + x.annualCostGrowth) ** (years - 1);
    const recurring = price(lastYearCost);
    const options =
      price(x.optionalSetup) + years * price(x.optionalAnnual * (1 + x.annualCostGrowth) ** (years - 1));
    return {
      years,
      annualFixed: recurring,
      baseTCO: setup + years * recurring,
      optionsTCO: options,
      withOptions: setup + years * recurring + options,
    };
  };
  return {
    id: x.id,
    internalHours: +hours.toFixed(2),
    directSetup: +implementation.toFixed(2),
    directAnnual: +annual.toFixed(2),
    setup,
    terms: [term(3), term(5)],
  };
}
const bidSchema = z.strictObject({
  id: reference,
  source: reference.nullable(),
  due: z.iso.datetime({ offset: true }).nullable(),
  zone: reference.nullable(),
  addendaChecked: z.boolean(),
  criteriaConfirmed: z.boolean(),
  capacityApproved: z.boolean(),
  costApproved: z.boolean(),
  requirements: z.array(
    z.strictObject({
      id: reference,
      mandatory: z.boolean(),
      result: z.enum(['unknown', 'met', 'missing', 'ineligible']),
      evidence: reference.nullable(),
    }),
  ),
});
export function gate(raw, now = Date.now()) {
  const b = bidSchema.parse(raw),
    blockers = [];
  if (!b.source || !b.due || !b.zone) blockers.push('Verify solicitation, time and zone');
  if (!b.addendaChecked || !b.criteriaConfirmed) blockers.push('Reconcile addenda and official scoring');
  if (!b.capacityApproved || !b.costApproved) blockers.push('Capacity and financial approvals required');
  if (!b.requirements.length || new Set(b.requirements.map((r) => r.id)).size !== b.requirements.length)
    blockers.push('Review completeness and unique requirement IDs');
  for (const r of b.requirements) if (r.mandatory && (r.result !== 'met' || !r.evidence)) blockers.push(r.id);
  const closed = !!b.due && Date.parse(b.due) <= now;
  const fatal = b.requirements.some((r) => r.mandatory && r.result === 'ineligible');
  if (closed) blockers.push('Deadline passed');
  return {
    id: b.id,
    decision: closed || fatal ? 'NO BID' : blockers.length ? 'REMEDIATE OR NO BID' : 'HUMAN REVIEW ONLY',
    blockers,
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const data = JSON.parse(readFileSync(process.argv[2] || 'docs/intelligence/templates/planning.json', 'utf8'));
  console.log(
    JSON.stringify(
      { scenarios: data.scenarios.map(estimate), opportunities: data.opportunities.map((b) => gate(b)) },
      null,
      2,
    ),
  );
}
