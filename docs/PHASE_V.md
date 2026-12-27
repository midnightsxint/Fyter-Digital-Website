# Phase V · municipal delivery assurance

**Private FYTER engineering handoff · 25 December 2026 UTC.** Local pilot and flagship review builds are ready to evaluate. Public activation, live CRM delivery, both bids, expenditure, indexing, DNS changes and merge remain on hold. No agency deployment, commitment or independent acceptance is represented.

## Review in order

1. Download and extract both review packages. Use Node.js 24 LTS. In FYTER-Phase-V-Staging run `node preview.mjs` and open http://127.0.0.1:3001/government and /government/procurement. No installation or credential is needed beyond Node. Check the [capability statement](../public/fyter-digital-capability-statement.pdf) against the HTML dialog. Commercial, founder and portfolio content and all 24 ONE HOUSE entries were preserved. The public municipal simulation remains in memory.
2. In Alder-Crossing-Phase-V run `node start.mjs` and open http://127.0.0.1:4317. Only first start prints six random training passwords. Keep them private. See [staff instructions](../pilot/README.md) and [verification](../pilot/VERIFICATION.md). Use the [guided exercise](phase5/EVALUATOR.md) and [manual test form](phase5/ACCESSIBILITY.md). Stop each app using Ctrl+C. No live endpoint or public URL is required.
3. Read the [platform comparison](phase5/ARCHITECTURE.md) and [deployment and encrypted recovery guide](../deployment/README.md). Evaluate a supported managed single-agency Drupal deployment first. Require a vendor and clerk trial, documented costs and coverage before choosing. Keep Alder Crossing for synthetic proof. Never expose its practice accounts publicly.
4. Review [procurement and cost decisions](phase5/PROCUREMENT.md), the [workbook](phase5/FYTER-Staffing-and-Cost.xlsx), [Del Norte](intelligence/DEL_NORTE.md), [Oxford](intelligence/OXFORD.md), [partner acceptance contract](intelligence/CRM_INTEGRATION_CONTRACT.md), [source provenance](intelligence/SOURCE_REGISTER.md) and [evidence index](intelligence/EVIDENCE_REGISTER.md). Keep procurement files and completed worksheets restricted.

| Review surface | Desktop | Mobile |
|---|---|---|
| Company | [Home](evidence/phase5-home-1440.jpg) | [Home](evidence/phase5-home-390.jpg) |
| Procurement | [Evaluator](evidence/phase5-government-procurement-1440.jpg) | [Evaluator](evidence/phase5-government-procurement-390.jpg) |
| Municipality | [Residents](evidence/phase5-resident-1440.jpg) | [Residents](evidence/phase5-resident-390.jpg) |
| Service workflow | [Assigned](evidence/phase5-assigned-1440.jpg) | [Assigned](evidence/phase5-assigned-390.jpg) |
| Administration | [Staff](evidence/phase5-staff-1440.jpg) | [Staff](evidence/phase5-staff-390.jpg) |
| Document | [Review](evidence/phase5-review-1440.jpg) | [Review](evidence/phase5-review-390.jpg) |

## What changed and what was demonstrated

- Authenticated local staff have department-scoped permissions, separate review and publication, expiring sessions, recovery, throttling and audit events. Disabling and credential recovery revoke access. The identity mapping policy assumes a previously verified identity. Federation and production MFA remain unconnected.
- The private revision workflow permits small plain text and only two exact training PDFs. Unrecognized files fail closed. Approval requires an equivalent HTML review. Actual browser submission, private denial, separate release, search and byte-for-byte download passed. Production scanning, arbitrary document support, document remediation and independent accessibility review remain open.
- A versioned choice form routes synthetic requests by department. Staff assignment, resolution, stale-write refusal, restricted export and explicit 30-day training disposal are exercised. No real personal data, sales routing or GIS, payments, permitting or dispatch connection.
- Legacy v1 import and upgrade into a separate v2 database passed. The new transfer includes controlled binary data and status history. Backups carry credentials and permissions. Imports generate fresh accounts. Do not transfer secrets with municipal content.
- The synthetic CRM receiver retains its signed, restart-safe acceptance contract. The local negative path reports uncertain delivery and blocks duplicate work. Live provider operations, read-back, notifications, retention and reconciliation remain unverified.

## Measured capacity

[Single-operator local results](evidence/phase5-migration.json), Node 24.22.3 Linux. Each dataset spans seven content types, 25 search checks, ten actual releases, one deliberately invalid batch rolled back, all links and redirects checked, four matching transfer table checksums, and a verified isolated restore. Zero unexpected validation errors. The larger dataset has 12 department records within three practice authorization groups. PDFs repeat two controlled sources.

| Records | Documents / PDFs | Import ms | 25 searches ms | 10 releases ms | Export / reimport ms | Snapshot bytes | Restore and checks ms | Peak process KiB |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 240 | 75 / 9 | 43.50 | 6.50 | 61.05 | 30.08 / 35.15 | 548,864 | 109.98 | 71,392 |
| 2,400 | 600 / 72 | 361.83 | 85.46 | 133.41 | 275.02 / 309.74 | 4,222,976 | 606.38 | 176,240 |

These are sample runs, with no concurrency or service guarantee. The [human effort exercise](phase5/PROCUREMENT.md) is unperformed. Review, accessibility remediation and quality control require timed staff samples. No production recovery or staffing credit follows from the timings.

## Test reconciliation and failures

Reproduced the Phase IV baseline of 47 application tests, four procurement tests and seven pilot groups before edits. Phase IV recorded 38 core Chromium accessibility executions (18 site, three simulation, 17 pilot). The separate six supplemental checks bring that combined record to 44. These counts are independent of test groups. Phase V includes those six in the workflow and adds 26 evaluator executions across 13 desktop and mobile pairs. Total **70 axe executions** across overlapping states, with no reported violations. Firefox and WebKit workflow checks are functional tests. Manual disability and legal review remain open.

- Final local suites passed 47 application tests, six procurement tests and 11 pilot groups. The flat group count excludes nested assertions and the browser and migration drills. Test cases cover origin, token, expiry, disabled accounts, role and department denials, stale revisions, document restrictions, status conflicts, failed import, corrupted backup refusal and permission restoration.
- [Site crawl](evidence/phase5-site.json) reported 27 routes and 68 checked local resources, up from 67. Seven widths reported no errors or overflow. Modal focus, return, themes, all inquiry paths, privacy, print, protected 404s and noindex passed. [Mobile](evidence/phase5-mobile.json) and [desktop](evidence/phase5-desktop.json) local Lighthouse performance scored 99 and 100, accessibility 100 and SEO 69 each. Indexing is intentionally disabled. Dependency-tree advisory remains. [16 local route samples](evidence/phase5-route-lab.json) are lab results only.
- Docker resolved base metadata and used a cached image. A fresh uncached pull was not established by this run. Local storage pressure and image traversal permission failures interrupted initial runs. Reducing build layers and correcting read-only application access with a separate private data directory resolved them. [Non-root isolated container](evidence/phase5-container.txt) passed all 11 groups. The trusted loopback TLS drill verified encryption, wrong-key rejection, byte comparison and local restore. No off-host transfer, hosted deployment, paid service or live alert was exercised.
- Local Bun audits reported zero known findings over 69 production packages and 283 packages overall at review time. This does not rule out defects. A deliberate intake failure returned 502 then 409 on an unresolved duplicate as expected.
- Fresh ZIP checks served both sites, passed the flagship HTTP suite and pilot groups, reconciled the four table files and restored a clean 12-record copy. The captioned evaluator clip is a recording of the actual automated pilot exercise. It omits waiting and private login details.
- [Hosted workflow 51697106684](https://github.com/midnightsxint/Fyter-Digital-Website/actions/runs/51697106684) passed V-C with 47, four and 11, core workflows on Chromium, Firefox and WebKit, the additional Chromium evaluator checks and the then-current register. Two later procurement tests and the revised intelligence records are separate. The final run and exact archive head are recorded in REVISION.txt in the private review package.

## Reproduction

Use a disposable checkout to preserve original captures. Node 24, Linux, Bash, OpenSSL 3, Poppler, Chromium and Playwright browsers are required for the full set. Install as in [FYTER quality](../.github/workflows/quality.yml). Leave FYTER_INTAKE_ENABLED and FYTER_ALLOW_INDEXING false. Local scripts below use an isolated server and synthetic fixtures.

```sh
npm exec --yes --package=bun@1.5.0 -- bun install --frozen-lockfile
npm run lint && npm test && npm run build
node --test scripts/procurement.test.mjs
node --test pilot/pilot.test.mjs
node pilot/exercise.mjs
bash deployment/recovery.sh
node scripts/handoff.mjs
node scripts/intelligence.mjs ../new-private-exchange
node scripts/qualification.mjs
node scripts/assurance.mjs
npm exec --yes --package=bun@1.5.0 -- bun audit --production
npm exec --yes --package=bun@1.5.0 -- bun audit
NODE_ENV=production PORT=3001 FYTER_LOOPBACK=true npm start
```

In a second terminal, use a fresh label for new captures. Check the script paths before enabling optional screenshot recording. For the original one-page statement build use `npm run documents`.

```sh
npm run check:http && npm run check:indexing
node scripts/check-restart.mjs && npm run check:forms && npm run check:ui
node scripts/check-municipal.cjs repeat-simulation
npm run check:browsers
node scripts/check-pilot.mjs chromium firefox webkit
node scripts/check-access.mjs
node scripts/evaluator.mjs
node scripts/monitor.mjs --local
npm run check:site -- repeat
npm run bench -- repeat
npm run check:metrics -- repeat-route-lab
```

Use `EVALUATOR_CAPTURE=1 node scripts/evaluator.mjs` in a disposable copy for the 13 paired captures. The filtered exchange contains seven allowlisted files plus checksums. Verify SHA256SUMS and perform a human disclosure review. No credentials, staff allocation, private financial packet or acceptance authority belong there.

## Decision register and activation sequence

[Unchanged weights](intelligence/READINESS_RUBRICS.md) give internal results of 82 → 82 corporate, 53 → 55 procurement, 61 → 65 delivery and 63 → 65 operations. Targets remain 97, 95, 95 and 95. Eligibility, references and staffing retain zero credit. Every mandatory gate overrides scores.

1. **Procurement lead and founder.** Obtain issued files and amendments. Verify Del Norte time and instructions, three cleared similar references and personnel. Obtain authorized Oxford packet and completeness rules. Supplied question periods have passed. No preference assumed. If mandatory clauses cannot be met, decline. Require human bid authority.
2. **Finance and founder.** Approve measured workload, named lead, separate backup, accessibility, migration and support coverage, rates, insurance, hosting and license quotes, annual limits and margins. The private small scenario leaves very little annual headroom. Reject uncovered scope before any commercial commitment.
3. **Agency and delivery lead.** Choose supported platform only after staff trial, data ownership and exit proof. Agree scope, jurisdiction, retention, domain custody, service levels and support escalation. Build a separately authorized isolated staging environment.
4. **Security and operator.** Verify named MFA, account lifecycle, network isolation, credentials, scan quarantine, logging, patches and alert receipts. Rehearse encrypted off-site recovery, signed provenance and rollback under the agreed recovery objectives. Resolve critical findings before release.
5. **Qualified accessibility reviewer and agency.** Verify current standards separately, document AT and PDF outcomes, fix barriers, retest migration, complete training, obtain UAT and written acceptance. Record monitoring responsibility.
6. **Founder and CRM partner.** Confirm approved origin, identity and procurement contact, content rights, portfolio permissions, founder assets if supplied, processor terms, privacy and legal notices. Require authorized sandbox and verified end-to-end inquiry, duplicate suppression, provider reconciliation, staff alerts and failure recovery before enabling delivery.
7. **Release owner.** Require separate written founder authorization for production, DNS, indexing, merge or live intake. Record rollback artifact and owners, final health checks, incident contacts, post-release monitoring and written stop criteria. No activation is authorized by this handoff.

## Revision reference

Fetched and verified production-refinement at Phase IV head 3145661eb51605c90db07eb246489b5e175fb95e. [Exact changed paths](PHASE_V_FILES.txt) are relative to that commit. The final V-G SHA is available from the draft PR head at handoff and the private review archive. Reproduce the range using the archive head to exclude future changes.

- 52b7cb3faa8a1d0279beb99ea061b42438bd3392 · V-A Extend private municipal revisions, controlled PDFs, access revocation and service workflows
- 27240a9cef1cd2bbd70f23ab96ef72384ba06bab · V-B Rehearse larger transfers, trusted TLS, encrypted recovery and isolated deployment
- e107a4189a6e737227322bc14c9a037cb2ddbaaf · V-C Show an evaluator the local publishing, request and migration evidence
- 3d8e2cd7902f0648bd8f1118c557b475090d2997 · V-D Gate municipal costing and capacity on named evidence and annual service limits
- 0a376c8e9e45df87dd69dd8814b6edd1685096a9 · V-E Reconcile readiness evidence and separate evaluator, operator and partner materials
- e90bf24d23ee09f1681b81daffcaf20083488fd9 · V-F Consolidated handoff and exact path manifest
- V-G · Stabilize document navigation checks during same-URL form redirects

### Hosted failure and correction

[Run 51794232262](https://github.com/midnightsxint/Fyter-Digital-Website/actions/runs/51794232262) at V-F passed the three test suites and the Chromium and Firefox core exercises. WebKit destroyed the previous document context while the test was measuring reflow immediately after submitting the saved draft. Waiting on the current document after clicking could resolve before the same-URL redirect completed. The three pilot browser drivers now listen for the next document load before dispatch. The publishing exercise also requires an explicit review-state badge. Native invalid submissions still require validation without navigation. No accessibility, permission or publication assertion was removed. See REVISION.txt in the review archive for the V-G hosted outcome.
