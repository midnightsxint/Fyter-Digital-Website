// Private scenario review only. No persistence of individual staffing evidence.
import { z } from "zod";
import { pathToFileURL } from "node:url";
import { report } from "./qualification.mjs";
export const roles = [
  "lead",
  "backup",
  "accessibility",
  "migration",
  "support",
];
const ref = z.string().trim().min(1);
const week = z.number().positive().max(168);
const record = z.strictObject({
  role: z.enum(roles),
  personId: ref,
  committedHoursPerWeek: week,
  assignedHoursPerWeek: week,
  setupHours: z.number().positive(),
  loadedHourlyCost: z.number().positive(),
  qualificationId: ref,
  commitmentId: ref,
});
const packet = z.strictObject({
  staff: z.array(record).length(roles.length),
  clearedReferenceIds: z.array(ref).min(3),
  issuedPackageId: ref,
  addendaCheckId: ref,
  mandatoryEvidenceId: ref,
  costingApprovalId: ref,
  supportHoursPerMonth: z.number().nonnegative(),
});
export function checkCapacity(raw) {
  const data = packet.safeParse(raw);
  if (!data.success)
    return {
      decision: "HOLD",
      blockers: data.error.issues.map((i) => i.path.join(".")),
    };
  const { staff, clearedReferenceIds, supportHoursPerMonth } = data.data;
  const key = (id) => id.trim().toLowerCase();
  const blockers = [];
  if (new Set(clearedReferenceIds.map(key)).size < 3)
    blockers.push("distinct references");
  if (new Set(staff.map((s) => s.role)).size !== roles.length)
    blockers.push("role coverage");
  const person = (role) =>
    key(staff.find((s) => s.role === role)?.personId ?? "");
  if (person("lead") === person("backup")) blockers.push("independent backup");
  const allocations = new Map();
  for (const s of staff) {
    const id = key(s.personId);
    const entry = allocations.get(id) ?? {
      hours: 0,
      available: s.committedHoursPerWeek,
    };
    entry.hours += s.assignedHoursPerWeek;
    if (
      entry.available !== s.committedHoursPerWeek ||
      entry.hours > entry.available
    )
      blockers.push("inconsistent or excessive weekly allocation");
    allocations.set(id, entry);
    if (
      s.role === "support" &&
      s.assignedHoursPerWeek * 52 < 12 * supportHoursPerMonth
    )
      blockers.push("support capacity");
  }
  const minWeeks = Math.ceil(
    Math.max(...staff.map((s) => s.setupHours / s.assignedHoursPerWeek)),
  );
  const setupLabor = staff.reduce(
    (a, s) => a + s.setupHours * s.loadedHourlyCost,
    0,
  );
  if (!Number.isFinite(setupLabor) || !Number.isSafeInteger(minWeeks))
    blockers.push("unusable inputs");
  if (blockers.length) return { decision: "HOLD", blockers };
  return { decision: "HUMAN REVIEW ONLY", minWeeks, setupLabor };
}

export function sensitivity() {
  const { inputs, costs } = report(Date.parse("2026-12-25"));
  return inputs.map((s, i) => {
    const ceiling = (1 - s.targetMargin) / (1 + s.contingency);
    const free = (11500 * ceiling - costs[i].directSetup) / s.laborRate;
    const annual =
      (4500 * ceiling) / (1 + s.annualCostGrowth) ** 2 -
      12 * (s.monthlyHosting + s.monthlySecurity) -
      s.annualLicensing;
    return {
      id: s.id,
      setupHoursRemaining: Math.floor(free * 100) / 100,
      extraPagesOnly: Math.max(
        0,
        Math.floor(free / (s.migrationFactor * s.pageHours)),
      ),
      extraPdfPagesOnly: Math.max(0, Math.floor(free / s.pdfHours)),
      monthlyHoursAtYearThreeTarget:
        Math.floor((annual * 100) / (12 * s.laborRate)) / 100,
      setupFloor: Math.ceil(costs[i].directSetup / ceiling),
      fixedAnnualFloor: Math.ceil(
        (costs[i].directAnnual * (1 + s.annualCostGrowth) ** 2) / ceiling,
      ),
      termFloor: costs[i].floorAtTarget,
    };
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(
    JSON.stringify(
      {
        asOf: "2026-12-25",
        source: "SRC-V",
        scope: "Private sensitivity only. No approval or submission.",
        questionsDue: {
          "OPP-DEL-NORTE": "2026-12-23",
          "OPP-OXFORD": "2026-12-21",
        },
        officialPackageVerified: false,
        setup: {
          discovery: 900,
          design: 1800,
          cms: 3000,
          migration: 1800,
          verification: 1800,
          training: 1200,
          cutover: 1000,
        },
        annual: {
          hosting: 960,
          monitoring: 840,
          recovery: 720,
          maintenance: 900,
          help: 1080,
        },
        limits: sensitivity(),
        review: checkCapacity({}),
      },
      null,
      2,
    ),
  );
