# FYTER Digital LLC · Phase III engineering handoff

**Private review only. Production and bid submission remain on hold.** The municipal publishing demonstration, procurement tools and provider-neutral intake contract are ready for controlled evaluation. No client site, live staff account, external provider or public service has been activated. No public-sector awards or verified references are claimed.

## Review the work

Start with the [procurement guide](intelligence/PROCUREMENT_PLAYBOOK.md), [proposed agency architecture](intelligence/MUNICIPAL_ARCHITECTURE.md), [owner checklist](OWNER_GUIDE.md) and [four assessments](intelligence/READINESS_RUBRICS.md). The private review ZIP needs Node 24. Extract the entire package, enter FYTER-Phase-III and run `node preview.mjs`. Visit http://127.0.0.1:3001/government on the same computer. Press Ctrl+C to stop. It binds to loopback only, with indexing and delivery off. No Cloud HTTP portal was available. For source setup see [deployment instructions](DEPLOYMENT.md).

1. On /government review the staff training and migration disclosures. On /government/procurement compare the HTML capability statement with the [tagged PDF](../public/fyter-digital-capability-statement.pdf). Try the proposal, project discovery and RFP inquiry routes using fictional data only.
2. Open /demo/municipal?view=publishing. Choose Public notice, enter “Orchard trail repairs” as the heading and save. Send for review. View the resident record to see the original Cedar Street notice. Return to Staff publishing and select Public notice again.
3. Switch to Clerk reviewer, review the accessible text and date, check the box and approve. Search All records for “Orchard”. Inspect version history. As the department author restore version 1 to a draft and submit it for fresh approval. Reload to reset. No resident information, credentials, uploads or live agencies belong here.
4. The staff role selector simulates permissions. Approvals are local to one open demo. The CMS, real identities, durable audit logs, upload pipeline, notifications and tenant enforcement remain architectural requirements. Selecting a role never grants server access.

## Provenance and checkpoints

[Repository](https://github.com/midnightsxint/Fyter-Digital-Website) · [draft PR #1](https://github.com/midnightsxint/Fyter-Digital-Website/pull/1) · [checks](https://github.com/midnightsxint/Fyter-Digital-Website/pull/1/checks) · [exact file changes](PHASE_III_FILES.txt)

Verified clean tracking branch `production-refinement` at `5b84c418e9d656b2c10716d538e46fce2a4f46b6`. Main and the peeled baseline-ai-studio tag remained at `d219dba3faba100abb3ce3e2baec1b4b39797c02`. All commits were prepared on the existing branch. See [tracker](TRACKER.md) and use `git log --reverse --format='%H %s' 5b84c41..HEAD` and `git diff --name-status 5b84c41 HEAD` at the delivery revision.

| Checkpoint | Revision | Result |
|---|---|---|
| III-A | c07d7cc | Verified history and baseline. Recorded blocked external sources and comparison tasks. |
| III-B | 51fe877 | Revised Government, evaluator evidence, ownership, agency discovery and one-page statement. |
| III-C | 925bac6 | Added in-memory publishing and role simulation, resident views, browser regression and architecture. |
| III-D | 30b9d50 | Added eligibility and TCO checks, private templates and gated delivery procedures. |
| III-E | 54dff6c | Added signed provider-neutral receiver contract, sample adapters and versioned handoff. Last application revision. |
| III-F | This handoff commit | Security and accessibility procedures, export and evidence checks, screenshots, scores and Phase IV decisions. Resolve with `git log -1 --format=%H -- docs/PHASE_III_FILES.txt`. |

## Verification

**Local.** Node 24.22.3, frozen Bun 1.5.0, headless Chromium 156, Linux. [Selected output](evidence/phase3-local.txt). Baseline 41 tests and [27-page crawl](evidence/phase3-before-site.json) with 63 local resources and 18 scoped scans. Final 46 application tests and two procurement tests, zero failures. [Final crawl](evidence/phase3-site.json) recorded 27 routes, 65 local resources, no detected page errors or overflow across seven widths and zero findings across 18 page/theme scans. [Municipal checks](evidence/phase3-municipal.json) added three clean axe states and verified keyboard navigation, approval, resident publication and reload reset. Three dialogs passed focus entry, containment and return. The extracted preview ZIP passed HTTP, municipal and local monitor checks.

**Intake and operations.** Six synthetic form paths including procurement and all proposal divisions passed. A 502 followed by reload returned 409 with no second send. Restart, backup, recovery, resolution and replay used one synthetic outbound dispatch. Signed receiver tests covered five queue mappings, bad signatures, stale timestamps, ID conflicts, version mismatch, read-back, notification failure and withheld acknowledgment. The test inbox has no independent durability. No live CRM, sender, external monitoring, off-host restore or partner authorization was exercised. Current audits reported no known vulnerabilities across 283 total and 69 runtime packages. This is point-in-time evidence. A full production image build, privileged operations and infrastructure assurance remain open. The earlier Phase II Docker DNS limitation has not been cleared here.

**Hosted.** [III-C run](https://github.com/midnightsxint/Fyter-Digital-Website/actions/runs/51638714571) and [III-E run](https://github.com/midnightsxint/Fyter-Digital-Website/actions/runs/51639708574) passed. [III-E job excerpt](evidence/phase3-ci-e.txt) includes Chromium 161, Firefox 162 and WebKit 27.2, 46 + 2 tests, an isolated indexing build with 25 sitemap entries and a runtime mismatch rejection. Browser simulations do not establish physical device, desktop Safari, screen-reader or legal conformance.

| Homepage lab | Mobile / desktop performance | Mobile / desktop LCP | CLS | Accessibility / SEO |
|---|---:|---:|---:|---:|
| Local Phase II reproduction | 98 / 100 | 1.660 / 0.394 s | 0 | 100 / 69 |
| Local Phase III | 99 / 100 | 1.660 / 0.581 s | 0 | 100 / 69 |
| GitHub III-E | 99 / 100 | 1.657 / 0.393 s | 0 | 100 / 69 |

[Mobile](evidence/phase3-mobile.json) · [desktop](evidence/phase3-desktop.json) · [16 short route samples](evidence/phase3-route-lab.json) with 308–592 ms LCP and zero observed shift. Single-run laboratory results vary. SEO remains limited by intentional noindex. Public SEO and field INP were not measured.

### Reproduce

Use a clean checkout with no live configuration and both enablement flags false. Install Poppler for PDF inspection. Browser commands use CHROME_PATH or /usr/bin/chromium. The CI workflow installs all engines. Run the server in a separate terminal before HTTP tests. Use new evidence prefixes when preserving existing reports.

```sh
npm exec --yes --package=bun@1.5.0 -- bun install --frozen-lockfile
npm run lint && npm test && node --test scripts/procurement.test.mjs
npm run build && node scripts/handoff.mjs && node scripts/intelligence.mjs
npm exec --yes --package=bun@1.5.0 -- bun audit
npm exec --yes --package=bun@1.5.0 -- bun audit --production
NODE_ENV=production PORT=3001 FYTER_INTAKE_ENABLED=false FYTER_ALLOW_INDEXING=false npm start
```

```sh
npm run check:http && npm run check:indexing
node scripts/check-restart.mjs && npm run check:forms && npm run check:ui
node scripts/check-municipal.cjs review
node scripts/check-browsers.cjs chromium
npm run check:browsers
node scripts/monitor.mjs --local
npm run check:site -- review
npm run bench -- review
npm run check:metrics -- review-routes
node scripts/procurement.mjs
```

Regenerate the mirrored PDF only after approved copy changes using `npm run documents`. Verify `pdfinfo public/fyter-digital-capability-statement.pdf` and `pdftotext public/fyter-digital-capability-statement.pdf -`. Human review of tag order, purpose and links is required.

## Intelligence and operational tools

- [Source register](intelligence/SOURCE_REGISTER.md), [benchmark plan](intelligence/COMPETITIVE_INTELLIGENCE.md) and [capability matrix](intelligence/GOVERNMENT_CAPABILITY_MATRIX.md). The Cloud proxy returned CONNECT 403 for every specified source including DOJ. Approval to change access did not complete. No independent vendor feature comparison, award pricing, current legal date or contract renewal terms were verified. Treat the proposed comparison tasks as open research.
- [Evidence register](intelligence/EVIDENCE_REGISTER.md), [requirements JSON](intelligence/requirements.json) and [scores](intelligence/scores.json). Internal evidence lives outside the frontend. A build check verifies specified private markers are absent from public text assets. Inspect any new content before release.
- [Price model](intelligence/PRICING_INTELLIGENCE.md), [inputs](intelligence/templates/planning.json), [sample outputs](intelligence/scenarios.json), [response outline](intelligence/templates/response.md) and [delivery playbook](intelligence/DELIVERY_PLAYBOOK.md). Use separate restricted copies of the worksheets. Both opportunity models return REMEDIATE OR NO BID. No signed revenue is inferred.
- [Neutral CRM](INTEGRATIONS.md), [signed protocol](intelligence/CRM_INTEGRATION_CONTRACT.md) and [agent operating context](intelligence/AGENT_OPERATING_CONTEXT.md). HighLevel survives as optional compatibility only. Historical materials retain their original context. Use `node scripts/intelligence.mjs ../new-private-export` after building to create an allowlisted package outside the checkout. Review it before sharing and verify SHA256SUMS. The package excludes bid scenarios, pricing, operator details, real contacts and private opportunity files. It contains schema, advisory instructions, synthetic examples and abstract task IDs. No transmission is automated.

## Readiness and release gates

| Assessment | Score | Target | Principal gap |
|---|---:|---:|---|
| Corporate website | 81 | 97 | Live lead delivery and manual testing |
| Government procurement | 48 | 95 | Official eligibility evidence and approved references |
| Government delivery | 45 | 95 | Production CMS, staffing, migration and tenant recovery |
| Operational systems | 58 | 95 | Durable receiver, independent controls and operating history |

[Every weighting and deduction](intelligence/READINESS_RUBRICS.md) uses the new separate rubrics. The historical 82/100 was calculated under different weights. Contract requirements override internal rubrics. No score can waive failed acceptance, critical security risks or missing mandatory qualifications.

## Founder decisions

All items are open. The designated roles below require assignment. Never put secrets or actual bids in this repository.

| Decision | Accountable role | Proof required to close |
|---|---|---|
| DEC-01 · Sources and eligibility | Procurement lead | Confirm legal entities, official solicitations, addenda, dates, mandatory evidence and permissible communication. Clear reference rights and verify market contracts. |
| DEC-02 · Staff and pricing | Founder and finance | Name delivery lead, technical backup, accessibility reviewer and support owner. Approve costs, exclusions, capacity and margins. |
| DEC-03 · Receiver | Partner CRM owner | Approve sandbox, authentication, unique reservation, read-back and queue contract. Prove all five paths and partial-failure handling. |
| DEC-04 · Privacy and continuity | Operator and legal reviewer | Verify named processors, terms, retention, external alerts, encrypted host, off-host backups, restore timing and incident contacts. |
| DEC-05 · Accessibility | Agency and qualified reviewer | Verify current DOJ text and dates. Complete document and assistive-technology review using [the accessibility procedure](intelligence/ACCESSIBILITY_OPERATIONS.md). |
| DEC-06 · Corporate launch | Founder | Confirm phone, email, domain, HTTPS and independent review. Require [security evidence](intelligence/SECURITY_AND_TRUST.md), verified intake and a separate authorization for each production change. |

## Phase IV execution order

1. **Qualify before pursuit.** Retrieve primary sources, fill the comparison and clause registers, resolve missing mandatory evidence and schedule a human bid decision. Continue to exclude both prospects from client references.
2. **Prove one intake path, then all five.** Obtain the partner sandbox contract. Test failed notification, duplicate delivery, delayed receipt, key rotation and receiver restart. Record redacted proof with a second reviewer before activation.
3. **Pilot one isolated agency deployment.** Evaluate a managed CMS against official requirements. Rehearse a synthetic migration, staff MFA, permission denial, searchable approved revision, independent staff task, export and restore. Record effort and update cost assumptions.
4. **Review release independently.** Close accessibility and privacy findings, prove monitoring and recovery and obtain founder signoff. Only then consider DNS, live forms, indexing or merge. Track the March 31, 2027 objective against executed commitments only.

## Screenshots

| View | 1440 px | 390 px |
|---|---|---|
| Government | [Desktop](evidence/phase3-government-1440.jpg) | [Mobile](evidence/phase3-government-390.jpg) |
| Procurement | [Desktop](evidence/phase3-government-procurement-1440.jpg) | [Mobile](evidence/phase3-government-procurement-390.jpg) |
| Resident directory | [Desktop](evidence/phase3-residents-1440.jpg) | [Mobile](evidence/phase3-residents-390.jpg) |
| Staff editor | [Desktop](evidence/phase3-publishing-1440.jpg) | [Mobile](evidence/phase3-publishing-390.jpg) |
| Clerk review | [Desktop](evidence/phase3-review-1440.jpg) | [Mobile](evidence/phase3-review-390.jpg) |
| Home | [Desktop](evidence/phase3-home-1440.jpg) | [Mobile](evidence/phase3-home-390.jpg) |
| Commercial | [Desktop](evidence/phase3-commercial-1440.jpg) | [Mobile](evidence/phase3-commercial-390.jpg) |
| Enterprise | [Desktop](evidence/phase3-enterprise-1440.jpg) | [Mobile](evidence/phase3-enterprise-390.jpg) |
| Portfolio | [Desktop](evidence/phase3-work-1440.jpg) | [Mobile](evidence/phase3-work-390.jpg) |
| Contact | [Desktop](evidence/phase3-contact-1440.jpg) | [Mobile](evidence/phase3-contact-390.jpg) |
| Proposal | [Desktop](evidence/phase3-proposal-1440.jpg) | [Mobile](evidence/phase3-proposal-390.jpg) |
| Audit | [Desktop](evidence/phase3-audit-1440.jpg) | [Mobile](evidence/phase3-audit-390.jpg) |

[Civic Paper homepage](evidence/phase3-paper.jpg) · [Previous Government mobile](evidence/phase3-before-government-390.jpg) · [Previous procurement mobile](evidence/phase3-before-government-procurement-390.jpg)
