# Evidence index

[requirements.json](requirements.json) is the canonical machine-readable register. Each row records the originating directive section and retrieval date, accountable owner (null until assigned), objective, division, status, proof or gap record, verification, dependencies, risk and next action. A link to a plan or a blocked row only proves that the gap is tracked. A tested item has coverage for the stated scope, with residual checks under next action. No production certification is implied.

| ID | Scope | Status | Evidence or documented gap |
|---|---|---|---|
| REQ-BASE | Confirm correct history and protect baseline | tested | [EV-BASE](../evidence/phase3-before-site.json) |
| REQ-INTEL | Track public claims separately from contracts | blocked | [EV-INTEL](SOURCE_REGISTER.md) |
| REQ-PRICE-SOURCE | Obtain like-for-like award prices | blocked | [EV-PRICE-SOURCE](templates/comparables.csv) |
| REQ-KB | Maintain traceable requirements privately | implemented | [EV-KB](EVIDENCE_REGISTER.md) |
| REQ-GOV | Explain proposed migration, training and support | tested | [EV-GOV](../../src/routes/GovernmentPage.tsx) |
| REQ-PROC | Let evaluators request information and review scope | tested | [EV-PROC](../../src/routes/ProcurementPage.tsx) |
| REQ-PDF | Offer matching capability statement and HTML | tested | [EV-PDF](../../public/fyter-digital-capability-statement.pdf) |
| REQ-RESIDENT | Provide searchable fictional records and services | tested | [EV-RESIDENT](../evidence/phase3-municipal.json) |
| REQ-EDITOR | Demonstrate author, approval and versioned publication | tested | [EV-EDITOR](../../src/content/municipalDemo.test.ts) |
| REQ-ISOLATION | Keep agency sites and identities independent | planned | [EV-ISOLATION](MUNICIPAL_ARCHITECTURE.md) |
| REQ-BID | Stop ineligible bids and track addenda | tested | [EV-BID](../../scripts/procurement.test.mjs) |
| REQ-ESTIMATE | Protect gross margin across multi-year obligations | tested | [EV-ESTIMATE](scenarios.json) |
| REQ-DELIVERY | Gate all 17 implementation stages | implemented | [EV-DELIVERY](templates/schedule.csv) |
| REQ-DOJ | Confirm current Title II applicability and dates | blocked | [EV-DOJ](ACCESSIBILITY_OPERATIONS.md) |
| REQ-AXE | Detect regressions in public paths | tested | [EV-AXE](../evidence/phase3-site.json) |
| REQ-MANUAL | Verify assistive technology and physical devices | planned | [EV-MANUAL](ACCESSIBILITY_OPERATIONS.md) |
| REQ-SECURITY | Protect intake and prevent silent loss | tested | [EV-SECURITY](../../server/ledger.test.ts) |
| REQ-OPS | Demonstrate backup, alert and incident coverage | planned | [EV-OPS](SECURITY_AND_TRUST.md) |
| REQ-COMMERCIAL | Reuse onboarding and controlled care scopes | implemented | [EV-COMMERCIAL](MUNICIPAL_ARCHITECTURE.md) |
| REQ-ENTERPRISE | Preserve 24-module concept and local scope | tested | [EV-ENTERPRISE](../../scripts/check-ui.cjs) |
| REQ-CRM | Avoid vendor lock-in while mapping five routes | tested | [EV-CRM](../../server/crm.test.ts) |
| REQ-AUTH | Reject invalid signatures, replay conflicts and altered routing | tested | [EV-AUTH](../../server/webhook.ts) |
| REQ-RECEIPT | Verify real sales opportunities and staff delivery | blocked | [EV-RECEIPT](CRM_INTEGRATION_CONTRACT.md) |
| REQ-AGENT | Transfer sanitized, versioned work between systems | tested | [EV-AGENT](handoff.schema.json) |
| REQ-GRADE | Distinguish four independent readiness scores | implemented | [EV-GRADE](READINESS_RUBRICS.md) |
| REQ-IDENTITY | Verify official phone, email, domain and HTTPS | blocked | [EV-IDENTITY](../OWNER_GUIDE.md) |
| REQ-REVIEW | Preserve a private release review trail | implemented | [EV-REVIEW](../PHASE_III.md) |

Dated external material is governed by [source policy](SOURCE_REGISTER.md). Every capability matrix row is a research question under REQ-INTEL. Bid-specific requirements must be transcribed separately from official documents using [the clause template](templates/compliance.csv) with their own source IDs, owners, evidence and verification. Keep confidential opportunity logs out of this directory.

## Phase IV · 2026-12-24

Earlier rows retain their historical scope. Current implementation and acceptance remain distinct. The municipal exercise is entirely synthetic. Hosted browser checks establish repeatability in CI. External verification and production evidence remain outstanding.

| ID | Scope | Status | Evidence or documented gap |
|---|---|---|---|
| REQ-SOURCES | Classify externally supplied comparisons | implemented | [EV-SOURCES](SOURCE_REGISTER.md) |
| REQ-MATRIX | Gate mandatory scope and reference gaps | blocked | [EV-MATRIX](DEL_NORTE.md) |
| REQ-WEIGHTS | Preserve municipal criteria and completeness | blocked | [EV-WEIGHTS](OXFORD.md) |
| REQ-SITE | Provide standalone municipal proof | tested | [EV-SITE](../../pilot/README.md) |
| REQ-ROLES | Enforce local role and department access | tested | [EV-ROLES](../../pilot/server.mjs) |
| REQ-RELEASE | Persist seven moderated collections | tested | [EV-RELEASE](../../pilot/store.mjs) |
| REQ-FILES | Restrict synthetic document publication | tested | [EV-FILES](../../pilot/pilot.test.mjs) |
| REQ-SEARCH | Search public revisions and route sample requests | tested | [EV-SEARCH](../../scripts/check-pilot.mjs) |
| REQ-TRANSFER | Preserve public and restricted history in portable transfer | tested | [EV-TRANSFER](../evidence/phase4-pilot.txt) |
| REQ-RECOVERY | Restore isolated site and permissions | tested | [EV-RECOVERY](../evidence/phase4-pilot.txt) |
| REQ-MANUAL-IV | Establish qualified manual review | blocked | [EV-MANUAL-IV](../../pilot/VERIFICATION.md) |
| REQ-TRAIN | Train municipal authors through release | demonstrated | [EV-TRAIN](../../pilot/README.md) |
| REQ-PUBLIC | Separate demonstration from pilot evidence | tested | [EV-PUBLIC](../../src/routes/GovernmentPage.tsx) |
| REQ-QUEUE | Prove durable synthetic receiver replay | tested | [EV-QUEUE](../../server/crm.test.ts) |
| REQ-HANDOFF | Transfer provenance without opportunity data | tested | [EV-HANDOFF](handoff.schema.json) |
| REQ-REGRESSION | Run flagship and pilot regression checks | tested | [EV-REGRESSION](../evidence/phase4-site.json) |
| REQ-LOCAL | Deliver isolated runnable review builds | implemented | [EV-LOCAL](../../pilot/start.mjs) |
| REQ-SCORES | Retain founder weights and decision gates | tested | [EV-SCORES](READINESS_RUBRICS.md) |
| REQ-REPORT | Provide controlled engineering handoff | implemented | [EV-REPORT](../PHASE_IV.md) |

## Phase V · December 25, 2026

Internal evidence. Test scope is synthetic unless stated otherwise. Human owners unassigned. See [requirements](requirements.json) for verification and dependencies.

| ID | Evidence | Scope | Status | Artifact |
|---|---|---|---|---|
| REQ-V-BASE | EV-V-BASE | Confirm working branch and preservation | tested | [Review](../TRACKER.md) |
| REQ-V-COUNT | EV-V-COUNT | Reconcile historic test groups | tested | [Review](../PHASE_V.md) |
| REQ-V-CMS | EV-V-CMS | Select maintainable production direction | planned | [Review](../phase5/ARCHITECTURE.md) |
| REQ-V-PDF | EV-V-PDF | Restrict file publication and preserve alternatives | tested | [Review](../../pilot/documents.json) |
| REQ-V-AUTH | EV-V-AUTH | Enforce access revocation and identity mapping | tested | [Review](../../pilot/pilot.test.mjs) |
| REQ-V-FORM | EV-V-FORM | Route fictional service requests | tested | [Review](../../pilot/workflows.mjs) |
| REQ-V-SCALE | EV-V-SCALE | Measure repeatable municipal transfer | tested | [Review](../evidence/phase5-migration.json) |
| REQ-V-TLS | EV-V-TLS | Exercise TLS and encrypted recovery | tested | [Review](../../deployment/recovery.sh) |
| REQ-V-AT | EV-V-AT | Prepare qualified accessibility review | implemented | [Review](../phase5/ACCESSIBILITY.md) |
| REQ-V-DN | EV-V-DN | Reconcile similar work and personnel requirements | blocked | [Review](DEL_NORTE.md) |
| REQ-V-OX | EV-V-OX | Map evidence to supplied evaluation factors | blocked | [Review](OXFORD.md) |
| REQ-V-COST | EV-V-COST | Protect support and labor capacity | tested | [Review](assurance.json) |
| REQ-V-DEMO | EV-V-DEMO | Provide guided evaluator proof | demonstrated | [Review](../phase5/EVALUATOR.md) |
| REQ-V-WEB | EV-V-WEB | Expose bounded municipal evidence | tested | [Review](../evidence/phase5-site.json) |
| REQ-V-CRM | EV-V-CRM | Maintain signed intake separation | tested | [Review](CRM_INTEGRATION_CONTRACT.md) |
| REQ-V-SHARE | EV-V-SHARE | Keep advisory handoff restricted | tested | [Review](../../scripts/intelligence.mjs) |
| REQ-V-QA | EV-V-QA | Repeat acceptance and cross-browser exercises | tested | [Review](../../.github/workflows/quality.yml) |
| REQ-V-PACK | EV-V-PACK | Deliver separate review and operation packages | implemented | [Review](../PHASE_V.md) |

## Phase VI

- REQ-VI-SITE / EV-VI-SITE · Evaluate all flagship routes and themes. Run npm run check:site and node scripts/check-flagship.cjs.
- REQ-VI-INBOX / EV-VI-INBOX · Recover inquiries without a mandatory provider. Run npm test, node scripts/check-restart.mjs and the sample inbox.
- REQ-VI-REVIEW / EV-VI-REVIEW · Give the founder a portable local build. Verify manifest after extraction, start and check status.

## Phase VII · 2026-12-26

- REQ-VII-DUTY · [EV-VII-DUTY](../../scripts/check-host.mjs) · Monitor private intake, review exceptions and retry safely · tested · Approve duty roster and witness escalation
- REQ-VII-PRIVACY · [EV-VII-PRIVACY](../../server/firstParty.test.ts) · Keep attributed exports, lifecycle decisions and revocation private · tested · Witness named access on encrypted host
- REQ-VII-BUYERS · [EV-VII-BUYERS](../../scripts/check-buyers.cjs) · Complete five buyer tasks through validated drafts · tested · Witness device and screen reader acceptance
- REQ-VII-REVIEW · [EV-VII-REVIEW](../DEPLOYMENT.md) · Verify private HTTPS access on iPhone · blocked · Enable a protected HTTP preview port for this chat

## Phase VIII · 2026-12-27 UTC

- REQ-VIII-PRIVACY · EV-VIII-PRIVACY · [Retain custody and replay protection until disposition](../../server/firstParty.test.ts) · tested
- REQ-VIII-BACKUP · EV-VIII-BACKUP · [Verify published snapshots and recovery evidence](../../server/backups.ts) · tested
- REQ-VIII-OWNER · EV-VIII-OWNER · [Serialize duty and acknowledgment](../../deployment/flagship/README.md) · tested
- REQ-VIII-CHANGE · EV-VIII-CHANGE · [Reconcile signed versioned updates and deletion](../../server/amendment.ts) · tested
- REQ-VIII-BROWSER · EV-VIII-BROWSER · [Rehearse five synthetic browser-to-closure workflows](../../scripts/check-lifecycle.ts) · tested
- REQ-VIII-ALERT · EV-VIII-ALERT · [Detect missed heartbeats and escalate](../../deployment/flagship/watchdog.mjs) · tested
- REQ-VIII-COST · EV-VIII-COST · [Reconcile costs, capacity and signed versus collected amounts](../../scripts/commercial.test.mjs) · tested
- REQ-VIII-BID · EV-VIII-BID · [Maintain mandatory evidence holds](../../scripts/qualification.mjs) · blocked
- REQ-VIII-PROFILE · EV-VIII-PROFILE · [Separate review, informational and operational serving](../../server/release.ts) · tested
- REQ-VIII-SAFARI · EV-VIII-SAFARI · [Authenticated founder acceptance](../DEPLOYMENT.md) · blocked
