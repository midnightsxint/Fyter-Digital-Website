# FYTER Digital LLC · Phase VII release handoff

December 26, 2026 UTC · Private founder review · **Hold public launch**. The release candidate supports synthetic review. Production permissions, live inquiry collection, mail, CRM, checkout, indexing and DNS remain off. No agency deployment or customer results are claimed.

## Open on iPhone

**Interactive review is blocked.** This Cloud session exposes only SSH port 22. In the environment editor choose **Edit Environment → HTTP Previews → Add 3001 → Apply to this chat**. Require authenticated owner access. On the applied environment run the [protected preview procedure](DEPLOYMENT.md#review-without-a-hosting-account). Confirm a signed-out request cannot read the site, check the revision at `/review-revision` and verify disabled capture and indexing. Then open the assigned HTTPS link in Safari. Retest after wake. The separate [Cloud Run IAP fallback](DEPLOYMENT.md#private-cloud-run-preview-after-approval) requires account and spend authorization. Neither route has been deployed.

For immediate visual review see the attached mobile PDF or tap these images. Desktop and mobile pairs use equal viewports.

| Screen | Before | Candidate |
|---|---|---|
| Home | [Phone](evidence/phase7-before-home-390.jpg) · [Desktop](evidence/phase7-before-home-1440.jpg) | [Phone](evidence/phase7-home-390.jpg) · [Desktop](evidence/phase7-home-1440.jpg) |
| Procurement | [Phone](evidence/phase7-before-government-procurement-390.jpg) · [Desktop](evidence/phase7-before-government-procurement-1440.jpg) | [Phone](evidence/phase7-government-procurement-390.jpg) · [Desktop](evidence/phase7-government-procurement-1440.jpg) |
| Proposal | [Phone](evidence/phase7-before-proposal-390.jpg) · [Desktop](evidence/phase7-before-proposal-1440.jpg) | [Phone](evidence/phase7-proposal-390.jpg) · [Desktop](evidence/phase7-proposal-1440.jpg) |

For hands-on desktop review extract FYTER-Website.zip completely. Install Node 24 LTS. Open START-HERE.html, then Launch-Windows.cmd or Launch-Mac.command. The cross-platform fallback is `node preview.mjs`. Visit http://127.0.0.1:3001/ on the same computer. Use `node preview.mjs --verify` to check files and `node preview.mjs --sample` to run the isolated five-request drill. No npm install. Native Windows, macOS and physical iPhone acceptance remain unwitnessed.

## Changes and acceptance

| Group | Evidence and boundary |
|---|---|
| A · Verified | The fetched Phase VI tip was `8c6b551bd4c630b3700d2dc9e676c5a341abb8ed`. Development only on production-refinement. Preserve main, baseline-ai-studio and [draft PR 1](https://github.com/midnightsxint/Fyter-Digital-Website/pull/1). Check the SHA in the delivered manifest against the PR head and the workflow checkout. |
| B · Passed locally | [29 routes, 80 resources](evidence/phase7-site.json), seven widths, unique titles, canonical and schema checks, protected paths, real 404s. Isolated indexing test produced 27 sitemap entries, excluded the two demos and rejected a mismatched runtime. |
| C · Passed synthetically | [Five buyer journeys](../scripts/check-buyers.cjs). Commercial demo, industry, package and proposal. Municipal capability, staff evidence, presentation and solicitation. ONE HOUSE location and enterprise proposal. Founder, phone, email and contact. Audit scope and URL. Four tiers, division switching, errors, interruption, duplicate handling and receipt reload exercised across companion browser checks. |
| D · Passed locally | First-party storage needs no receiver. Request, replay key, receipt and optional notice commit together. A changed retry conflicts. Restart preserves the limit and request ID. Signed relay remains separate. |
| E · Passed locally | [Packaged jobs](../scripts/check-host.mjs) and [operator checks](../deployment/flagship/check.py) exercise monitoring, scheduler commands, escalation, attribution policy and missing credentials. Installed timers, login policies and paging require host acceptance. |
| F · Passed synthetically | Bounded worker claims, explicit throttling delays, reference-only acceptance, timeout quarantine, permanent failure and stale recovery. An accepted gateway operation gives no proof of mailbox delivery or human response. |
| G · Passed locally | [Failure tests](../server/firstParty.test.ts) cover inaccessible storage, denied writes, locks, moved files, unsafe export, partial output, hold, correction, exceptional erasure, duplicate barrier, backup checksum and clean restore. Public retrieval stays closed. No production disk failure or compliance assurance is claimed. |
| H · Passed in browser automation | 58 clean page and theme scans plus six active-state scans. Keyboard skip, menus, errors, focus return, evidence selection, native media controls, 15 caption cues, transcript, PDF byte check and one-page modal print. Physical and assistive technology acceptance is separate. |
| I · Passed on synthetic data | Resident search, author and clerk simulation, 11 existing pilot groups, capacity rehearsal and isolated encrypted pilot restore. Alder Crossing is fictional. The separate CMS and training package remain unchanged. Procurement and delivery gates remain binding. |
| J · Local package checks | Rebuild and compare both manifests. Run the extracted preview and private host checks below. The release receipt supplies the exact artifact hashes and final hosted result. |
| K · Blocked | Authenticated mobile HTTPS and signed-out denial require the HTTP port above. |
| L · Passed synthetically | [Partner contract](intelligence/CRM_INTEGRATION_CONTRACT.md) and sanitized exchange. One historical export to a separate receiver, repeated signatures, one job after restarts and a changed-body refusal. No partner API or live synchronization. |

At 390 px the first working example now starts around 500 px into the homepage. Previously the proof section started at 968 px. The viewport capture showed the desktop audio controls overlapping the division strip. Studio and Soundtrack now stay below the footer. Spec View remains there and in the command palette. The homepage measured 6,285 px high versus 6,937 px. Procurement uses high-contrast breadcrumb backgrounds and early evidence, implementation and RFP links. Proposal length dropped from 4,044 to 3,670 px with optional fields folded. Invalid details reopen. Switching divisions clears the stale draft. An optional time needs a valid date and agency time zone. All four studies retain classification, limitations, evidence and next actions.

## Private operations and release

Use the [single-host package instructions](../deployment/flagship/README.md) for exact files, permissions, commands, timers, custody, privacy and rollback. Install only with authorization. One persistent encrypted Linux host and one writer deployment. No ephemeral SQLite, public operator API, shared admin login or unrestricted elevation. A phone-only founder needs a **named workstation operator and backup** or a separately approved authenticated interface.

- The public endpoint exposes configured and a generic readiness result. A cached write probe may lag by two seconds. Every post independently checks file identity and durable limits. A storage error cannot return local acceptance. Orderly review continues during provider failures. The private monitor reports unavailable storage separately from degraded delivery or backlog. It alerts independently of the mail provider.
- An authenticated operator reviews the queue and records ownership and outcome. Never close on a receipt alone. Keep staff alerts, mailbox confirmation and actual human response distinct. The default-off worker uses separate credentials, at most three claims and verified absence before an ambiguous repeat. Route monitor failure or silence to the designated backup outside this provider.
- Approve dwell times, lawful retention, customer wording and processor disclosures first. The supplied policy proposes escalation after 24 hours, open-case privacy review at 30 days, resolved expiry at 30 days and a further 60-day replay barrier. No silent deletion of open work. Maintain an independent case and copy register covering holds, corrections, export custody, disposition, backups and restores. Before approving any export, confirm authority, contact accuracy and destination. A requested or interrupted export never establishes delivery.
- Deploy only after witnessed negative access tests, TLS and spoofed forwarding checks, bounded ingress, encrypted independent backups, restore and rollback, monitoring handoff, approved privacy terms and named duty coverage. Stop writers before rollback. Reconcile post-snapshot changes, deletion instructions and notice outcomes before resuming. Only a separate approved end-to-end test can establish real contact and mailbox delivery.
- After explicit public authorization build the matching origin and indexing flags. Verify canonical redirects, certificate, robots, 27-entry sitemap, noindex demos, 404, JSON-LD and social images from outside. Verify the founder-controlled Search Console property with an approved method. Inspect representative pages, submit the sitemap once, then monitor indexing, field LCP, INP and CLS. No submission here.

## Founder decisions and commercial use

| Decision | Enter or verify before activation |
|---|---|
| Review and staff | HTTP port approval, reviewer account, workstation primary, backup and alert acknowledgment owner |
| Contact | Confirm (864) 254-8706 and hello@fyterdigital.com by authorized call, inbound test and reply. Record date, owner, route aliases, mailbox outcome and fallback. |
| Governance | Host, budget, region, vault, restore target, support window, MFA, retention, exceptions, processors and optional mail sender and recipient |
| Brand | Approved Michael Bardsley portrait with usage rights, source, crop and alt text. Verified social and calendar URLs are optional. Approve exact scope and prices before publication. |
| Acceptance | Named independent buyer and accessibility reviewers, defect log, retest date and written activation decision |

Private publication queue. Keep each row on hold until a signed release covers the specific claim and image.

| Candidate | Relationship and release record |
|---|---|
| Smoke Shop Outlet | Historical pilot only. Confirm ownership, actual scope, dates and use rights. |
| DannKlean | Confirm contracting party, rights, work and dates. |
| P’s Baked With Love | Confirm name, relationship, deliverables and dates. |
| Gadget Repair Greenville | Confirm relationship, scope, credit and dates. |
| Mobile Detailing | Verify ownership and concept status before attribution. |

For **each** row attach authorized screenshots with private details removed, measurable outcomes and sources or omit outcome claims, written permission by asset, approver, allowed channels, expiration and withdrawal contact. No customer evidence released.

**Sales call.** Start at `/commercial` and select an industry. Compare [configured tiers](../src/config/pricing.ts) at `/pricing`. Essential covers a launch, Growth an inquiry journey, Advanced proposed integrations and Enterprise a scoped multi-location project. Show `/demo/service`, `/demo/municipal` or `/enterprise#owner-preview`. Use the selected proposal link, `/audit` for a public URL or `/contact?intent=consultation` for requested times. Confirm the task, owner, contents, integrations, constraints and preferred follow-up. Review drafts remain local. No booking, billing or Stripe activation.

**Scope record.** Request ID ___ · buyer task ___ · decision maker ___ · current pages and files ___ · deliverables and exclusions ___ · client inputs ___ · milestones and dependencies ___ · acceptance tests ___ · labor hours × loaded rates ___ · supplier quotes ___ · risk reserve ___ · margin review ___ · one-time estimate ___ · recurring offer ___ · written approval ___. Specify hosting, updates, backup and restore, monitoring, accessibility review, included support hours, change rates, exclusions and exit transfer. After signature hand the approved scope, access owners, evidence and support renewal date to delivery. Use the original request ID once.

**Reporting.** Count qualified conversations only after confirming fit, need and a next action. Count delivered demos and issued written proposals separately. Record signed value from executed agreements, cleared cash from receipts, recurring value on an annual basis and delivery costs from time records and invoices. Deduplicate by opportunity and reporting period. Leave results empty until verified.

## Verification and assessment

Use Node 24 and Bun 1.5.0 frozen dependencies. Run `npm run lint`, `npm test` (57), `node --test scripts/procurement.test.mjs` (6), `node --test pilot/pilot.test.mjs` (11), `npm run build`, `node scripts/check-restart.mjs` and `node_modules/.bin/tsx scripts/sample-inbox.ts`. From the clean revision generate the review folder with `node scripts/package-preview.mjs ../FYTER-Website`. Use `--host` with a separate directory, then `node scripts/check-host.mjs ../host`. Run `node scripts/private-review.mjs --local` or the extracted launcher on loopback only. Follow the [quality workflow](../.github/workflows/quality.yml) for browser, indexing, municipal, audit and release checks. Save reports outside the checkout or rebuild from a clean checkout before packaging.

[Local mobile](evidence/phase7-mobile.json) and [desktop](evidence/phase7-desktop.json) Lighthouse performance scored 93 and 100. Mobile LCP was 2.08 seconds and total blocking time 296 ms. Homepage layout shift was zero. Earlier mobile samples were 92 and 88. The local [28 route and viewport samples](evidence/phase7-route-lab.json) are laboratory evidence. Brotli and gzip decode to the original bytes. Forms and interior modules preload selectively. The remaining dependency-chain advisory merits field measurement. Keep the shared stylesheet available for first paint. Staging deliberately blocks crawling.

The review exposed stale summaries, light-theme contrast, lost throttling, unverified storage and premature export logging. Tests also caught a training address shared by five simulated visitors and a runner-specific file mode. These were corrected. [Run 51969733325](https://github.com/midnightsxint/Fyter-Digital-Website/actions/runs/51969733325) failed three tests. [Run 51969900892](https://github.com/midnightsxint/Fyter-Digital-Website/actions/runs/51969900892) passed on 48af1f4. Neither establishes the final revision. Confirm the final workflow and archive hashes against the attached release receipt.

**Independent acceptance.** In iPhone Safari use VoiceOver, both themes, portrait and landscape, larger text and Reduce Motion. Navigate headings, menu, demo, proposal errors, RFP time, capability dialog, video and transcript. Confirm focus return and tap spacing. Repeat with NVDA and Firefox at 200% and 400% zoom. Read the tagged PDF against its HTML equivalent and verify language, order, links and headings. Record device, browser, assistive technology, expected and observed results, severity, owner, fix revision, retest and reviewer signoff. No legal certification.

[Fixed-weight assessment](intelligence/READINESS_RUBRICS.md) supports **91/100 corporate**, **55 procurement**, **65 delivery** and **68 operations**. The independent 87 was an aggregate. Its concerns were valid. The Phase VI 91 already assumed strong local controls. Phase VII supplies the missing evidence without converting local results into live credit. Corporate deductions total one business, two independent human and six operational points. No partner dependency for launch. The 97 target remains unmet. Engineering acceptance is separate from production readiness. No remaining reproduced engineering blocker after corrections. Authenticated mobile acceptance and live activation remain withheld.

[Opportunity checks](intelligence/SOURCE_REGISTER.md) returned HTTP 403 for both official sources. Do not rely on the supplied dates without amendments, eligibility review and complete records. No submissions. Preserve the existing acquisition and delivery standards.
