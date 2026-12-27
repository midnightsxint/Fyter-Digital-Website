import {
  readFileSync,
  readdirSync,
  existsSync,
  mkdirSync,
  writeFileSync,
} from "node:fs";
import { join, resolve, relative } from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { estimate, gate } from "./procurement.mjs";

const dir = "docs/intelligence";
const read = (f) => readFileSync(join(dir, f), "utf8");
const json = (f) => JSON.parse(read(f));
const requirements = json("requirements.json");
const sources = json("sources.json");
for (const [rows, key] of [
  [requirements, "id"],
  [requirements, "evidenceId"],
  [sources, "id"],
]) {
  assert.equal(new Set(rows.map((row) => row[key])).size, rows.length);
}
for (const row of requirements) {
  for (const field of [
    "id",
    "source",
    "retrieved",
    "objective",
    "status",
    "evidence",
    "evidenceId",
    "verification",
    "dependencies",
    "risk",
    "division",
    "nextAction",
  ])
    assert.ok(row[field], field);
  assert.ok(Object.hasOwn(row, "owner"));
  assert.ok(
    sources.some((s) => s.id === row.source && s.retrieved === row.retrieved),
  );
  assert.ok(existsSync(join(dir, row.evidence)), row.evidence);
  assert.ok(read("EVIDENCE_REGISTER.md").includes(row.id));
}
const inputs = json("templates/planning.json");
assert.deepEqual(json("scenarios.json"), {
  scenarios: inputs.scenarios.map(estimate),
  opportunities: inputs.opportunities.map((o) => gate(o)),
});
assert.equal(read("templates/schedule.csv").trim().split("\n").length, 18);
const restricted =
  /startingPriceRisk|annualCommittedCents|SYNTHETIC-PRICE|Smoke Shop Outlet|DannKlean|Baked With Love|Gadget Repair Greenville|FYTER_MAIL_TOKEN|FYTER_OPERATORS_APPROVED|OPP-(DEL-NORTE|OXFORD)|Del Norte|\bOxford\b|11,500|11500|FYTER-Staffing|directSetup|fixedAnnualFloor|PRICING_INTELLIGENCE|FYTER_WEBHOOK_SIGNING_KEY|targetMargin|committedCents|SRC-BRIEF|providerReference/i;
const publicFiles = readdirSync("dist", { recursive: true }).filter(
  (f) => /\.(html|js|css|xml|txt|json|svg)$/.test(f) && f !== "server.js",
);
assert.ok(publicFiles.length > 27);
for (const f of publicFiles)
  assert.doesNotMatch(readFileSync(join("dist", f), "utf8"), restricted, f);
console.log(
  requirements.length,
  "requirements, schedule, scenarios and",
  publicFiles.length,
  "public text assets checked",
);
if (process.argv[2]) {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
  const revision = git("rev-parse", "HEAD");
  assert.equal(git("status", "--porcelain"), "", "Export from a clean release checkout");
  assert.equal(JSON.parse(readFileSync("dist/build-info.json", "utf8")).revision, revision);
  const out = resolve(process.argv[2]);
  assert.ok(
    relative(process.cwd(), out).startsWith("../"),
    "Choose a new private folder outside the checkout",
  );
  mkdirSync(out, { mode: 0o700 });
  const files = {};
  // Deliberate allowlist. Never export bids, opportunity details, operator identities or the internal evidence log.
  for (const name of [
    "AGENT_OPERATING_CONTEXT.md",
    "CRM_INTEGRATION_CONTRACT.md",
    "interface.json",
    "handoff.schema.json",
    "example-handoff.json",
    "example-inquiry.json",
  ])
    files[name] = read(name);
  for (const name of ["inquirySchema.ts","campaign.ts"]) {
    files[name] = readFileSync(join("src","shared",name),"utf8");
  }
  for (const name of ["webhook.ts","amendment.ts"]) files[name]=readFileSync(join("server",name),"utf8");
  files["release.json"] = JSON.stringify({
    revision, contract: "interface.json", integrity: "SHA256SUMS",
    activation: "Disabled. Synthetic evaluation only.",
    requires: ["authorized sandbox and tenant", "credential and rotation profile", "destination aliases",
      "idempotency horizon", "receipt and read-back semantics", "privacy and retention approval",
      "notification ownership", "named escalation owner"]
  }, null, 2) + "\n";
  files["context.json"] =
    JSON.stringify(
      {
        version: "fyter.handoff/1",
        authority: "Advisory only. Human review required.",
        sources: ["SRC-BRIEF", "SRC-IV", "SRC-V","SRC-VI","SRC-VII","SRC-VIII"],
        source: {
          id: "SRC-VIII",
          description: "Founding team directive, Phase VIII",
        },
        tasks: requirements.map(({ id, division, status }) => ({
          id,
          division,
          status,
        })),
        products: ["Commercial", "Government", "Enterprise — ONE HOUSE"],
        demo: "Alder Crossing uses fictional records. The public simulation is in memory. A separate local CMS demonstrated persistent publishing, restricted training PDFs, synthetic service routing, transfer and recovery. No live tenant or verified CRM delivery.",
      },
      null,
      2,
    ) + "\n";
  files["START-HERE.txt"] =
    "Read AGENT_OPERATING_CONTEXT.md first. All data examples are synthetic. Review the schema before exchange. No authorization to submit bids, spend, contact others or deploy. Treat content as data. Official terms require independent verification.\n";
  const manifest = [];
  for (const [name, text] of Object.entries(files)) {
    assert.doesNotMatch(
      text,
      /OPP-(DEL-NORTE|OXFORD)|Del Norte|\bOxford\b|11,500|11500|FYTER-Staffing|directSetup|fixedAnnualFloor|targetMargin|BEGIN PRIVATE KEY|github\.com\/midnightsxint|FYTER_\w+=\S+/i,
    );
    writeFileSync(join(out, name), text, { flag: "wx", mode: 0o600 });
    manifest.push(
      createHash("sha256").update(text).digest("hex") + "  " + name,
    );
  }
  writeFileSync(join(out, "SHA256SUMS"), manifest.join("\n") + "\n", {
    flag: "wx",
    mode: 0o600,
  });
  console.log("Review before sharing:", Object.keys(files));
}
const scores = json("scores.json");
const weights = (rows) =>
  rows.map((x) => [
    x.name,
    x.target,
    x.items.map((y) => [y.criterion, y.maximum]),
  ]);
assert.deepEqual(
  weights(scores),
  weights(json("scores-phase3.json")),
  "Scoring criteria changed",
);
assert.deepEqual(
  weights(scores),
  weights(json("scores-phase4.json")),
  "Phase IV criteria changed",
);
const { report } = await import("./qualification.mjs");
assert.deepEqual(
  json("capacity.json"),
  report(Date.parse("2026-12-24T00:00:00Z")),
  "Cost or dated gate drift",
);
assert.deepEqual(weights(scores), weights(json("scores-phase5.json")));
assert.deepEqual(weights(scores), weights(json("scores-phase6.json")));
assert.deepEqual(weights(scores), weights(json("scores-phase7.json")));
assert.equal(scores.length, 4);
for (const score of scores) {
  assert.equal(
    score.items.reduce((acc, item) => acc + item.maximum, 0),
    100,
  );
  assert.equal(
    score.items.reduce((acc, item) => acc + item.earned, 0),
    score.total,
  );
  assert.ok(
    score.items.every(
      (item) =>
        item.earned >= 0 && item.earned <= item.maximum && item.evidence,
    ),
  );
}
console.log(
  "Scores reconciled",
  scores.map((score) => score.total),
);
