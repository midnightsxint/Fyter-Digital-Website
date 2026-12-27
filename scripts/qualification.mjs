import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { estimate, gate } from './procurement.mjs';
const read = (name) => JSON.parse(readFileSync('docs/intelligence/' + name + '.json', 'utf8'));
export const opportunities = read('solicitations').opportunities;
export function capacity(s) {
  const x = estimate(s);
  const growth = 1 + s.annualCostGrowth;
  const factor = 1 + growth + growth ** 2;
  const round = (n) => Math.round(n * 100) / 100;
  const price = 11500 + 3 * 4500;
  const load = 1 + s.contingency;
  const cost = (x.directSetup + factor * x.directAnnual) * load;
  const maxBase = (price * (1 - s.targetMargin)) / load;
  const hours =
    (maxBase - x.directSetup - factor * (12 * (s.monthlyHosting + s.monthlySecurity) + s.annualLicensing)) /
    (factor * 12 * s.laborRate);
  return {
    ...x,
    monthlyHours: s.monthlySupportHours + s.monthlyMaintenanceHours,
    contractorHours: s.contractorHours,
    grossMarginPercent: round((100 * (price - cost)) / price),
    loadedCost: round(cost),
    grossProfit: round(price - cost),
    setupProfit: round(11500 - x.directSetup * load),
    yearThreeProfit: round(4500 - x.directAnnual * growth ** 2 * load),
    monthlyHoursCeilingAtTarget: round(hours),
    floorAtTarget: Math.ceil(cost / (1 - s.targetMargin)),
  };
}
export function decide(o, now) {
  const bid = {
    id: o.id,
    source: o.url,
    due: o.due,
    zone: o.zone,
    addendaChecked: false,
    criteriaConfirmed: false,
    capacityApproved: false,
    costApproved: false,
    requirements: o.requirements
      .filter((r) => !Number.isInteger(r.weight))
      .map((r) => ({
        id: r.id,
        mandatory: true,
        result: r.status === 'Missing' ? 'missing' : 'unknown',
        evidence: null,
      })),
  };
  const result = gate(bid, now);
  // Conservative stop on the supplied date when no cutoff time or extension is verified.
  if (!o.due && new Date(now).toISOString().slice(0, 10) >= o.publishedDateDue) {
    result.decision = 'NO BID';
    result.blockers.push('Hold from supplied date until official time or extension verified');
  }
  return result;
}
export function report(now) {
  const [small, complex] = read('templates/planning').scenarios;
  const inputs = [
    small,
    {
      ...small,
      id: 'Additional accessibility and support',
      pdfPages: 50,
      qaHours: 24,
      contractorHours: 12,
      monthlySupportHours: 3,
      annualLicensing: 600,
    },
    complex,
  ];
  return { inputs, costs: inputs.map(capacity), decisions: opportunities.map((o) => decide(o, now)) };
}
// Private worksheet. Official clauses must be reconciled by a human before assigning bid points.
export function review(now=Date.now()) {
  const [,acquisition,delivery]=read('scores');
  return opportunities.map(o=>{
    const gate=decide(o,now);
    return {
      ...gate,
      officialPackageVerified:false, statusVerified:false, agencyScore:null,
      suppliedCutoff:o.due??o.publishedDateDue, zone:o.zone, source:o.url,
      companyReadiness:{acquisition:acquisition.total,delivery:delivery.total},
      criteria:o.requirements.map(({id,status,weight,next})=>({id,status,weight:weight??null,next})),
      requiredEvidence:[
        'Current official documents, instructions, Q&A, addenda, receipt and submission clock',
        'Clause-specific registration, insurance, references, eligibility and named primary and backup staff',
        'Supported CMS, MFA, file scanning, migration inventory, integrations, security and accessible content',
        'Independent testing, hosting, witnessed recovery, support coverage and acceptance obligations',
        'Verified direct costs, annual capacity, margin, authorized signature and recorded bid decision'
      ], approval:null
    };
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(process.argv.includes('--review')?review():report(Date.now()), null, 2));
