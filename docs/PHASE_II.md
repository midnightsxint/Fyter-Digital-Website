# FYTER Digital LLC · Phase II engineering handoff

> Historical Phase II assessment. Phase III supersedes provider selection. See [current integration gates](INTEGRATIONS.md).

**Ready for private review. Hold the production launch.** The consolidated [assessment](FINAL_EVALUATION.md) moved from 75 to **82/100**. The independent weights supplied for AI Studio give **8.35/10** under our evidence review. The historical 83/100 qualitative review remains separate. The next milestone is an independently confirmed HighLevel opportunity and staff notification through the approved host.

## Review now

1. Extract **FYTER-Phase-II-Staging.zip** on a private computer with Node.js 24. In the FYTER-staging folder run `node preview.mjs` and open http://127.0.0.1:3001/ on that computer. Use synthetic entries only. Stop with Ctrl+C. No account, installation of dependencies, paid hosting or credentials needed. The status endpoint reports delivery disabled.
2. Visit Commercial → demonstration → website audit, Government → procurement → Capability Statement → download and print, and Enterprise → switch sample locations. Compare proposal, contact and audit drafts. The forms deliberately send nothing in review mode.
3. For a private hosted link see [exact build, access and deployment instructions](DEPLOYMENT.md). The Cloud workspace had SSH only, with no HTTP preview portal. A service running on its private network is not a link for outside reviewers.

## Repository and checkpoints

[GitHub repository](https://github.com/midnightsxint/Fyter-Digital-Website) · [draft PR #1](https://github.com/midnightsxint/Fyter-Digital-Website/pull/1) · [current checks](https://github.com/midnightsxint/Fyter-Digital-Website/pull/1/checks) · [Phase II comparison](https://github.com/midnightsxint/Fyter-Digital-Website/compare/6d0c337...production-refinement)

Verified origin and a clean checkout, fetched and tracked `production-refinement` from `6d0c337dfad630034ca9637ebfc141f4147f7c36`, and checked all 13 Phase I commits including 11a, the governing directive, tracker and evaluation. The protected main branch and peeled baseline-ai-studio tag both point to `d219dba3faba100abb3ce3e2baec1b4b39797c02`. No merge, force-push, rule change, public deployment, domain change, paid infrastructure or live activation.

| Checkpoint | Change |
|---|---|
| c2940e7 | Versioned migration, private storage, lifecycle, reconciliation, retry keys, provider mapping and fault tests |
| 7517cd5 | Buyer journeys, mobile controls, pricing safeguards, portfolio evidence, owner preview and route splitting |
| 30175dd | Isolated indexing, browser journeys, reload, receipt and recovery checks |
| 92cddbc | Hosted browser engines, lab and release checks on draft pull requests |
| 138be44 | Gzip for static public responses, transport checks, screenshot evidence, HighLevel and operator guides |
| 8fb2d83 | Removed repeated pricing questions and verified rendered headings. Last application change and review build |
| Handoff | Documentation and measurements only. Use the [branch history](https://github.com/midnightsxint/Fyter-Digital-Website/commits/production-refinement/) or `git rev-parse HEAD` for the exact delivery revision. |

## What changed and what remains

| Status | Result | Remaining evidence |
|---|---|---|
| Implemented and tested with synthetic data | Reproduced deletion of an unresolved eight-day-old record. Replaced age-only cleanup with protected pending, accepted, failed, awaiting reconciliation and delivered states. An operator verifies CRM, opportunity, provider, team and acknowledgment outcomes. Only resolved cases age into a temporary replay barrier. Payload is cleared at verified delivery. | Approve retention, backup expiry, identity-bound operators and escalation. Account for any previously purged inquiries independently. |
| Implemented and tested with synthetic data | Concurrent claims, changed content, browser reload after 502, process restarts, failed storage and ambiguous responses are covered. Recovery and confirmation reuse the original ID without automatic resending. | Test the real destination and partial side effects. A new key or expired barrier can represent a new request. No universal exactly-once guarantee. |
| Ready for configuration | Single-host storage checks, isolation, online snapshots, status/queue probes and rollback procedures. | Provision private storage, independent vault, external checks and paging. Restore on an isolated host. |
| Partially implemented | [HighLevel mapper and contract](OPTIONAL_HIGHLEVEL.md) for commercial, government, enterprise, general and audit. Separates solicitation deadline from internal follow-up and acceptance from CRM confirmation. | Approve, implement or select the authenticated receiver. Configure and validate a test location, mappings, sender, suppression, alerts and all five receipts. |
| Implemented and reviewed | Reduced mobile control crowding, preserved original branding, clarified commercial calls to action and care options, improved procurement and location switching. All 24 ONE HOUSE modules remain proposals. Demonstrations use sample data. | Real users, devices and document accessibility review. No production connectors or client data in demos. |
| Prepared, awaiting approval | Configurable pricing, case-study evidence, screenshot and quote fields and founder portrait slot. Current public examples remain fictional. | [Asset checklist](ASSET_REGISTER.md) for six candidates. Prices, client assertions and optional portrait remain withheld. |
| Verified in isolation | Metadata for 27 routes, 25 launch sitemap URLs, demo/API exclusions, noindex staging, consistent configured identity, one-page PDF and public social image references. | Verify domain, phone, email, TLS, public sharing, legal copy, Search Console and real performance separately. |

## Verification summary

**Local** — frozen install, TypeScript, 41 tests, 27 routes plus 404, 63 local resources, 18 automated accessibility scans in two themes with zero findings, six synthetic journeys, one-dispatch restart and recovery, form, document and UI checks. No known vulnerabilities reported in the runtime or full dependency audit. Docker registry DNS prevented a normal image build. The equivalent offline read-only runtime passed with a non-root user. [Test procedures and boundaries](TEST_REPORT.md).

**GitHub Actions** — [run 51369278223](https://github.com/midnightsxint/Fyter-Digital-Website/actions/runs/51369278223) passed at 138be44 including Chromium, Firefox and WebKit. Hosted homepage performance measured 100 mobile and 100 desktop, accessibility 100 and restricted SEO 69. The corresponding local performance run scored 70 and 79. [Measurements and variability](PERFORMANCE.md). No field INP, WCAG certification or live CRM evidence. Check the linked draft for subsequent runs.

## Founder decisions in order

1. Verify FYTER’s phone, email, domain ownership and DNS backups with the [owner guide](OWNER_GUIDE.md). Keep current mail records intact.
2. Name an accountable operator and backup. Approve a low-volume single Linux host with encrypted persistent SQLite and off-host backups, estimated **$13–45/month** before receiver, mail, HighLevel charges and labor. An optional small relay may add $0–20. [Compare with Cloud Run plus PostgreSQL](DEPLOYMENT.md), estimated $25–115 monthly before extras. Cloud Run local SQLite is rejected for live intake.
3. Approve a sandbox and assign five owners plus backups. Follow the [HighLevel account, scope, field and pipeline steps](OPTIONAL_HIGHLEVEL.md). Store credentials only in private secret managers. Approve privacy, retention, processor agreements, transactional messages and escalation windows.
4. Require redacted proof of contact and opportunity read-back, assigned staff receipt, permitted acknowledgment, replay and failure recovery. Set external HTTPS/TLS monitoring, host alerts, scheduler heartbeat, independent workflow errors and encrypted backup completion per [operations](OPERATIONS.md). Prove a restore and rollback.
5. Complete [manual accessibility](ACCESSIBILITY.md), legal and security review, production image build and identity checks. Authorize public hosting, DNS, delivery and indexing separately. Keep PR #1 in draft pending review. Optional photography and testimonial evidence may follow. Measure the $100,000 objective against signed contracts only.

## Screenshots

Captured from the production-mode review build. The subsequent compression change and pricing-only correction do not change these nine page designs.

| Page | 1440 px | 390 px |
|---|---|---|
| Homepage | [Desktop](evidence/phase2-home-1440.jpg) | [Mobile](evidence/phase2-home-390.jpg) |
| Commercial | [Desktop](evidence/phase2-commercial-1440.jpg) | [Mobile](evidence/phase2-commercial-390.jpg) |
| Government | [Desktop](evidence/phase2-government-1440.jpg) | [Mobile](evidence/phase2-government-390.jpg) |
| Procurement | [Desktop](evidence/phase2-government-procurement-1440.jpg) | [Mobile](evidence/phase2-government-procurement-390.jpg) |
| Enterprise | [Desktop](evidence/phase2-enterprise-1440.jpg) | [Mobile](evidence/phase2-enterprise-390.jpg) |
| Portfolio | [Desktop](evidence/phase2-work-1440.jpg) | [Mobile](evidence/phase2-work-390.jpg) |
| Proposal | [Desktop](evidence/phase2-proposal-1440.jpg) | [Mobile](evidence/phase2-proposal-390.jpg) |
| Contact | [Desktop](evidence/phase2-contact-1440.jpg) | [Mobile](evidence/phase2-contact-390.jpg) |
| Audit | [Desktop](evidence/phase2-audit-1440.jpg) | [Mobile](evidence/phase2-audit-390.jpg) |

[Civic Paper](evidence/phase2-paper.jpg) · [Starting homepage on mobile](evidence/phase2-base-home-390.jpg) · [Starting enterprise on mobile](evidence/phase2-base-enterprise-390.jpg)

## Modified files

The following paths cover Phase II relative to 6d0c337. For the complete names and change types run `git diff --name-status 6d0c337 HEAD` at the handoff revision. See [the tracker](TRACKER.md) for the chronological record.

- Repository root — `.env.example`, `README.md`, `package.json`, `server.ts`

- `.github/workflows` — `quality.yml`

- `docs` — `ACCESSIBILITY.md`, `ARCHITECTURE.md`, `ASSET_REGISTER.md`, `DEPLOYMENT.md`, `FINAL_EVALUATION.md`, `INTEGRATIONS.md`, `OPERATIONS.md`, `OWNER_GUIDE.md`, `PERFORMANCE.md`, `PHASE_II.md`, `SECURITY.md`, `TEST_REPORT.md`, `TRACKER.md`

- `docs/evidence` — 38 files under `phase2-*` including screenshots, crawl results, Lighthouse summaries, route samples and hosted logs.

- `scripts` — `check-browsers.cjs`, `check-forms.ts`, `check-http.ts`, `check-indexing.ts`, `check-restart.mjs`, `check-site.cjs`, `check-ui.cjs`, `reconcile.ts`, `route-metrics.cjs`

- `server` — `handler.test.ts`, `handler.ts`, `highlevel.ts`, `intakeAdapter.ts`, `ledger.test.ts`, `ledger.ts`, `origin.ts`, `publicAssets.ts`, `storage.ts`

- `src` — `App.tsx`, `entry-server.tsx`, `index.css`, `main.tsx`

- `src/components` — `EditorialPrimitives.tsx`, `HeroInteractiveExample.tsx`, `OwnerPreview.tsx`, `SiteHeader.tsx`, `SoundtrackPlayer.tsx`, `StudioControlsDock.tsx`

- `src/config` — `company.ts`, `pricing.ts`

- `src/content` — `projects.ts`

- `src/lib` — `router.tsx`, `useInquiryDelivery.ts`

- `src/routes` — `AboutPage.tsx`, `CommercialPage.tsx`, `HomePage.tsx`, `Interior.tsx`, `PricingPage.tsx`, `PrivacyPage.tsx`, `ProcurementPage.tsx`, `WorkCasePage.tsx`, `WorkPage.tsx`

- `src/sensory` — `SensoryOverlays.tsx`
