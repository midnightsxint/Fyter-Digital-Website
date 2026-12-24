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
