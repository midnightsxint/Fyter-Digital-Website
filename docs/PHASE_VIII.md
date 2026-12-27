# FYTER Digital LLC · Phase VIII release handoff

27 December 2026 UTC · **Private candidate only. Hold commercial activation, public release, intake and bids.** No production or account changes. Read the build identity in dist/build-info.json and the accompanying release receipt. The signed-off revision must equal the draft PR head, workflow checkout, package revision and reviewed site. See the [tracker](TRACKER.md), [quality workflow](../.github/workflows/quality.yml) and [unchanged weights](intelligence/READINESS_RUBRICS.md).

## Founder access and decisions

| Gate | Action and accountable party |
|---|---|
| A · Private review | Environment owner Michael or administrator opens **Edit Environment → HTTP Previews → add port 3001 → Apply to this chat**. Current environment reports SSH 22 only. Use [protected startup](DEPLOYMENT.md#review-without-a-hosting-account). Require owner authentication, no anonymous HTML, deep link, PDF or asset access, test another account where available, then verify /review-revision, noindex and disabled intake. No hosted link or IAP deployment has been established. |
| B · Commercial | Founder confirms contracting authority, calls (864) 254-8706 from outside, verifies incoming and reply delivery for hello@fyterdigital.com, names coverage, approves private scope, margin, prices and recurring terms. Confirm rights before any client publication. |
| C · Government | Procurement owner obtains current official files and mandatory evidence. Founder verifies clauses, registrations, insurance, references, named capacity, subcontractors, recovery, support, margin and signature authority. Require explicit pursuit and bid approvals. |
| D · Public or operational launch | Founder accepts the exact build and authorizes a specific mode. Independent reviewer tests accessibility. Administrator verifies target ingress, host, operators, alerts and recovery. Founder approves processors, privacy, holds, deletion and retention. Require separate written approval of intake, communications and indexing. |
| E · Optional | Supply approved portrait, social and calendar URLs via company configuration. Use the [five-candidate rights record](intelligence/templates/publication.csv) for each private study. Agree the [partner contract](intelligence/CRM_INTEGRATION_CONTRACT.md) and [comparison manifest](intelligence/interface.json) before any synchronization. |

**Safari acceptance.** Open the protected link while signed in, rotate and increase text size. With VoiceOver use heading and link navigation, open and close Menu, choose Growth, check the preselected proposal, provoke an error and follow it to its field. Enter sample details only. Check that local review sends nothing. Open procurement, switch evidence, play captions, read the transcript and compare HTML to the PDF. Exercise the resident search and staff publishing simulation, ONE HOUSE and the spec dialog. Check focus on close. Repeat on desktop with NVDA and keyboard at 200% and 400%. A qualified document reviewer must check tags, reading order, alternatives and links. Record device, OS, observed result, revision and retest. WCAG 2.2 AA is the engineering target. Confirm contract and legal obligations separately.

**Desktop fallback.** Extract FYTER-Website completely. With Node 24 use START-HERE.html and the native launcher or `node preview.mjs`, then open http://127.0.0.1:3001. `--verify` checks hashes and `--sample` runs the offline inbox drill. Native Windows and macOS clicks and iPhone acceptance require witnesses.

## Acceptance and defect evidence

Each pass is confined to the stated environment. [Regression fixtures](../server/firstParty.test.ts) and [browser exercise](../scripts/check-lifecycle.ts) are independently executable. Use Node 24 and Bun 1.5.0. From a clean checkout install frozen dependencies, run `npm run lint`, `npm test`, `npm run build` with indexing and intake false. Use the [workflow](../.github/workflows/quality.yml) for exact browser prerequisites and remaining commands. The delivered CI result is specific to the release receipt.

| # | State | Evidence and remaining boundary |
|---|---|---|
| 1 | Passed | Fetched dc0658cc84add012c6986f5ba61af9e7ba354895, open draft 1 and preserved main and tag. Inspect all changes with `git diff --name-status dc0658c HEAD`. |
| 2 | Passed | A-01. Before, an outstanding export lost its lead identity after content expiry and tombstone age. Now expiry strips personal content, holds prevail, replay stays blocked until disposition and the approved horizon. Legacy orphans retain custody. A previously destroyed key cannot be reconstructed. |
| 3 | Passed locally | A-02. Fresh corrupt snapshot previously counted as healthy. Now verify the newest manifest, digest and SQLite integrity, reject incomplete, stale and low-capacity cases. Hold-aware pruning defaults off. Isolated restore checks replay and records evidence. Vault acceptance remains gate 20. |
| 4 | Passed locally | A-03. Versioned assignment, reassignment, private review, due date, outcome, closure, supervisor history and reopening. Two handles demonstrate stale and wrong-owner denial. |
| 5 | Passed synthetically | A-04. One original, signed correction, conflicting revision refusal, receiver restart, duplicate suppression, erasure and one-use read-back challenge. No live API assumed. |
| 6 | Passed synthetically | A-05. Five Chromium phone submissions through loopback HTTPS into Express and SQLite, queue-only. Entered validation, preserved agency date, time, zone and reference. Dropped response and timeout recovered, receipt survived reload, process restart suppressed duplicates, changed retries conflicted. Assigned, reviewed, followed up, closed, expired and exercised storage failure and throttling. |
| 7 | Passed locally | A-06. [Host allowlist](../deployment/flagship/fyter-operator) refuses forged attribution, missing role, revoked user and unauthorized reassignment. Actual PAM, sudo session and host access remain gate 20. |
| 8 | Passed synthetically | Packaged scheduled commands, timer verification and independent heartbeat decision logic. Missing proof escalates to primary then backup. No live pager acknowledgment. |
| 9 | Passed synthetically | Reference-only jobs, missing credentials, atomic claims, three-attempt limit, Retry-After, explicit refusal, interrupted and uncertain claims and verified absence. Gateway acceptance cannot verify a mailbox. |
| 10 | Passed locally | [29 routes and 80 resources](evidence/phase8-site.json), 290 layout samples over five sizes and two themes, all four case studies and five draft journeys. No horizontal overflow. |
| 11 | Passed in automation | A-07. Node 24, frozen lock, pinned v6 actions and production dependency audit. 58 route/theme and seven interactive checks. Spec sheet initially left keyboard focus behind the overlay. Opening, Tab wrap, Escape and return now pass. Human checks remain gate 19. |
| 12 | Passed comparison | [Controlled Lighthouse samples](evidence/phase8-lab.json). Entry JS 206.18 → 190.94 kB after deferring optional studio and dossier. Mobile 72/83 before and 81/89 after. Blocking time 1680/688 → 755/414 ms. Desktop 100 throughout, CLS zero. Shared hardware, two samples per condition, no causal or field claim. Noindex is intentional. |
| 13 | Passed synthetically | A-08. Cost engine reused with private scope, contingency, annual obligations and approvals. |
| 14 | Passed synthetically | [Commercial exercise](../scripts/commercial.test.mjs) rejects an omitted QA stage, duplicated collection, missing scope approval and missing contract. |
| 15 | Passed for preservation | Seven procurement tests, 11 pilot groups, 17 Chromium pilot scans, synthetic 240 and 2,400 record transfers, four matching table hashes and separate encrypted local recovery. Fictional Alder Crossing. Both real bids are on hold. |
| 16 | Passed synthetically | [Contract](intelligence/CRM_INTEGRATION_CONTRACT.md), schema, ownership, correction receipt, advisory-only task exchange, allowlisted package and leak checks. Partner acceptance outstanding. |
| 17 | Passed locally | Clean SHA builds, manifest verification, disabled review, guarded direct-only and operational modes, [rollback procedure](../deployment/flagship/README.md). Require fresh extraction and exact workflow confirmation in the receipt. Physical host cutover remains gate 20. |
| 18 | Blocked | Environment owner must add authenticated HTTP 3001. No signed-out test possible on SSH alone. |
| 19 | Blocked | Michael must accept the reviewed revision in Safari. Qualified reviewers must record accessibility and document findings. |
| 20 | Blocked | Named administrator and operators must prove installation, isolation, recovery, supervision and live receipt under separate authorization. Founder must sign the mode-specific release. |

## Operating the candidate

Follow [release profiles and duty commands](../deployment/flagship/README.md). A is protected private review. B is an optional authorized contact-only website with three rendered direct-contact paths and POST refusal. C is first-party intake on encrypted persistent single-host SQLite with a loopback-only ingress. Do not attach it to ephemeral Cloud Run or replicas. Keep payment, CRM relay and optional worker off. Keep ledger files, duty and commercial records outside the site.

Every shift a named workstation operator checks unassigned requests, review due times, notices, exports and pending changes. A supervisor assigns a reviewer and backup. Review acknowledges ownership. Record a follow-up deadline and actual outcome before closing. Reconcile any ambiguous response by original ID. Rotate to backup on missing acknowledgment. The phone is for alerts only. An authenticated managed inbox can be evaluated later. No new operator web surface is needed.

Before activating mail verify the approved gateway's authentication, request-key echo, deduplication lifetime, sender, destination and read-back. Install only the isolated worker credential. Prove one authorized mailbox receipt and human acknowledgment, then failure and escalation, before enabling. For release rollback close ingress to submissions, freeze jobs, take and verify an encrypted snapshot, revert the immutable release pointer and expected SHA, compare ledger compatibility and privacy journal, rehearse replay and restore, then seek approval to reopen. For indexing approval rebuild separately, verify 27 sitemap entries, exclude demos, inspect canonical, structured and social tags, 404s and robots, then verify Search Console ownership and field metrics after launch.

## Commercial operation · private planning assumptions

| Package | Illustrative page and revision allowance | Migration and connections | Proposed starting point |
|---|---|---|---:|
| Essential | 4 pages, one round | Client-ready content, no imports or connectors | $999 |
| Growth | 8 pages, two rounds | Four page imports and service routing | $1,500 |
| Advanced | 12 pages, two rounds | Twelve imports, one approved connector | $2,000+ |
| Enterprise | Scope per pilot location | Map roles, data and rollout separately | Custom |

These are private estimating inputs only. No amount or allowance is authorized. Use /pricing, /demo/service, /work, /government/procurement or /enterprise and the matching proposal link. Qualify audience, budget authority and timing. Confirm the customer's assets, rights, copy, migration inventory and access with one approver. Audit a task, estimate hours, design rounds, responsive layout, accessible content, forms, handoff and QA. Scope document remediation, vendor fees and integration risks separately. Changes require written cost, timing and signoff before work. Keep domain and content under customer control and record licensing, export and termination terms.

Run `node scripts/commercial.mjs docs/intelligence/templates/commercial.json`. Use a private copy to enter actual scope and rates. The Growth fixture models 30.5 hours, $1,625 direct setup and $1,320 annual cost. At 15% contingency and 35% target margin the example needs $2,875 setup and $2,336 annual. Validate labor, supplier quotes, capacity and profitability before issuing proposals. Populate approval references only with verified decisions. Transfer the reviewed proposalDraft, never the internal estimate, into a written proposal. No automatic offers.

Use an array matching [the exercise](../scripts/commercial.test.mjs) for staged reconciliation. Read-only header mapping covers LIVE LEAD INBOX and MONEY PIPELINE in the more recent Ultimate Revenue War Room. Verify the authoritative workbook before use. No write-back. One stable request and opportunity ID, dated evidence and owner per stage. Count qualified conversations, demos, proposals, signed commitments, collections, recurring value and costs separately. Only executed commitments by March 31, 2027 count toward $100,000. Avoid adding annual value twice. No real totals inferred.

After signature validate credentials and owners privately, schedule milestones, deliver, verify acceptance across devices, capture customer signoff and retain a rollback plan. Define hosting, updates, monitoring, maintenance, monthly support allowance and escalation in the written management option. At each notice date reconcile actual cost, remaining support, renewal rates, authorized changes and offboarding. Test evidence is never sales proof.

## Procurement and decision

Run `node scripts/qualification.mjs --review`. Both official URLs encountered proxy CONNECT 403 even on the approved retry. Agency status and amendments remain unverified. [Del Norte](intelligence/DEL_NORTE.md) supplied December 28, 2026 lacks confirmed cutoff and zone. Preserve 17 rows, verify the three similar references and named personnel. $11,500 plus three years at $4,500 remains an unapproved $25,000 scenario. [Oxford](intelligence/OXFORD.md) supplied January 6, 2027 at 1 p.m. Central needs authorized complete documents. Preserve pass/fail completeness and published weights. No preference credit. Require production CMS, MFA, document controls, inventory, host, accessibility, backup capacity, support, acceptance and margin decisions specific to the actual contract. No municipal deployment implied.

**Independent assessment.** [Fixed rubric](intelligence/READINESS_RUBRICS.md) totals 91 corporate, 55 procurement, 65 delivery, 75 operations. These are the maximum supported here. Relative to reported Phase VII the tested conversion gain is offset by a mobile performance deduction. The external 89 and 67 were supplied aggregate judgments. No category split was assumed. The commercial and operational tools improve evidence without creating real bookings. Independent engineering supports a local candidate. Remaining mobile main-thread variability merits profiling on representative devices. Founder review, commercial activation, live operation and bidding remain on hold.

**Independent evaluation directive**

> Audit FYTER Phase VIII on production-refinement at the attached receipt SHA. Verify the draft PR, workflow checkout and package hashes. Inspect the diff from dc0658c, reproduce the two original failures on isolated historical fixtures and verify the corrected branch. Trace five browser submissions through ownership and closure. Challenge custody, recovery, acknowledgment replay, privacy, scope economics and duplicate accounting. Inspect the exact mobile and hosted evidence. Score each unchanged rubric with deductions classified A through E. Report all 20 gates with proof, missing owner decisions and the minimum next action. Distinguish synthetic, independent and live evidence. Do not edit, publish, communicate, spend or authorize launch.
