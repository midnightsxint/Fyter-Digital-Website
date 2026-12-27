# FYTER Digital LLC · Phase VI flagship review

**Decision on December 25, 2026 UTC — ready for private evaluation. Public activation remains on hold.** The site can retain a request independently of the partner. No live intake, notification, payment, CRM synchronization, indexing, public deployment, DNS change or merge was authorized or performed.

## Review in five minutes

Extract the complete **FYTER-Phase-VI-Website.zip**, open **START-HERE.html** and use Node.js 24 LTS. Double-click **Launch-Windows.cmd** or **Launch-Mac.command**. The terminal equivalent is `node preview.mjs`. No dependency installation. The browser opens at `http://127.0.0.1:3001/`. Stop with Ctrl+C. Use fictional details only. The existing Cloud configuration exposes only SSH on port 22, so there is no authenticated HTTP review URL. No public tunnel was created.

1. Switch the featured division on Home, then select a demonstration. Try an appliance quote and change a previous answer. Open **Our Work** for four illustrated case studies including the internal flagship and the ONE HOUSE concept. Central shows a sample display issue and 24 proposed modules remain available.
2. In **Pricing**, select a goal and follow its suggested package to a proposal. Check the division and requested service. Switch to Government and confirm the package clears. Enter a fictional reference, date and time zone. Review locally. Draft mode never posts your form to the inbox.
3. Choose **Government → Watch a staff handoff**. Explore routing, publishing, documents and restoration. Play the 61-second training excerpt or read its transcript. Use the resident search and staff simulation, review ownership, delivery and support, open the HTML statement and download the tagged PDF. Request an agency presentation or proposal through the public-sector pathway.
4. To check durable intake without any listener, run `node preview.mjs --sample`. Five fixed synthetic cases reopen storage, retry safely, simulate reference-only alerts, review, resolve and verify a snapshot in a disposable directory. No staff message leaves the computer.
5. Use **FYTER-Phase-VI-Gallery.html** offline for the rendered comparison. The separate [Alder Crossing pilot](../pilot/README.md) stays isolated. Its existing Phase V package uses `node start.mjs` and generates private training credentials. Keep it local. The 2,400-record exercise, four matching export checksums and encrypted local recovery are [pilot evidence](PHASE_V.md), without agency or hosted acceptance.

## Engineering changes

| Area | What a reviewer can verify |
|---|---|
| Homepage and navigation | The brand line leads directly to proposal and work. Real screens sit beside three interactive examples. Optional studio exercises mount on demand. Mobile page height at 390 pixels fell from 15,165 to 6,937 pixels. |
| Cases | [Project records](../src/content/projects.ts) separate fictional demonstrations, internal engineering and an enterprise concept. Each includes objectives, decisions, screenshots, observed behavior, limitations and a working next action. |
| Commercial and founder | [Tier definitions](../src/config/pricing.ts) use meaningful scope and dependencies. Hosting, updates and support are separate. About shows the founder’s name and monogram pending an authorized image. |
| First-party intake | The [handler](../server/handler.ts) and [ledger](../server/ledger.ts) commit the envelope, retry identity, receipt and optional notice in one SQLite transaction. Browser history stores opaque references only. There is no public query, operator API or sales database. |
| Handoff | The [receiver contract](intelligence/CRM_INTEGRATION_CONTRACT.md) defines versions, authentication, routing, receipts and historical transfer. The partner ZIP contains only nine allowlisted files plus hashes, including exact shared TypeScript validation and synthetic examples. |

## Verification and corrections

[Local log](evidence/phase6-tests.txt) · [route and accessibility results](evidence/phase6-site.json) · [before and after measurements](evidence/phase6-review.json) · [28 route samples](evidence/phase6-route-lab.json) · [mobile](evidence/phase6-mobile.json) · [desktop](evidence/phase6-desktop.json)

- Node 24.22.3, Linux, Chromium 156. Frozen install, TypeScript, **52 application tests**, **6 procurement tests**, **11 pilot groups**, handoff schema, sanitized exchange and build passed. Production dependency audit found zero known vulnerabilities in 69 checked packages. Audits cover a point in time.
- **29 unique route titles and descriptions, 80 checked local resources**, genuine missing-page responses, compression, private-path denials, header and noindex checks passed. The isolated indexing test produced **27 sitemap entries** and refused a mismatched runtime. Both public demos stay out of the sitemap. Staging SEO 69 reflects noindex. No public search visibility is claimed.
- Reviewed 27 baseline and 29 updated routes at 390, 820 and 1440 pixels in dark and paper themes. Checked overflow at seven widths from 320 to 1680. Fixed the dark heading contrast, About logo visibility, small link targets and long navigation paths. The expanded scan initially caught eight accessible-name mismatches on four full-size links across both themes. Added the visible label to their names and reran **58 clean route/theme scans** plus [three clean municipal states](evidence/phase6-simulation-municipal.json).
- Exercised skip navigation, modal containment and return, focus on evidence jumps and validation links, programmatic field descriptions, reduced motion, four package paths, switchable screenshots, 15 caption cues and transcript. The statement printed on one tagged page and matched its download. These are automated browser exercises with visual review. Independent assistive technology and physical devices remain open.
- Lighthouse 13.9.1 first measured mobile performance 82 under shared load. A 48 KiB mobile rendition, down from 120 KiB, and deferred hidden studio reduced initial work. Isolated repeat measured **96 mobile / 100 desktop**, accessibility **100 / 100**, LCP 1.66 s / 0.54 s and CLS 0 / 0. Mobile request bytes in the 390-pixel sample fell from 354,884 to 281,353. Load conditions differed. These are local observations.
- Simulated rejection and replay produced expected 502 and 409 responses. Both receiver and first-party HTTP restart tests preserved IDs. First-party dispatched nothing externally. Tests covered unsafe paths, missing approvals, storage failure, refusal of redirected private display, stale recovery, atomic expiry rollback, digest rejection, clean restore, outbox retry limits and uncertain acceptance. All five sample routes passed. This supplies no evidence of a real staff response.
- GitHub Actions **FYTER quality** runs separately on the draft PR. Use the exact branch revision and run in the accompanying review record. The workflow includes Chromium, Firefox and WebKit, municipal tests and recovery. Local Chrome results above stand separately.

### Reproduce from the checkout

Use the Node 24 environment in [AGENTS.md](../AGENTS.md). Run each command from the repository root. Keep both activation flags off and use a clean shell without service credentials. Run browser checks against the same build after restarting the server.

```sh
export FYTER_INTAKE_ENABLED=false FYTER_ALLOW_INDEXING=false
npm exec --yes --package=bun@1.5.0 -- bun install --frozen-lockfile
npm run lint && npm test && npm run build
node --test scripts/procurement.test.mjs
node --test pilot/pilot.test.mjs
node scripts/handoff.mjs && node scripts/intelligence.mjs
node_modules/.bin/tsx scripts/sample-inbox.ts
npm exec --yes --package=bun@1.5.0 -- bun audit --production
NODE_ENV=production PORT=3001 FYTER_LOOPBACK=true npm start
```

In another terminal with Chromium and Poppler available, use the following. Hosted checks install all three Playwright browsers. Use a fresh output directory for each package.

```sh
npm run check:http && npm run check:indexing
node scripts/check-restart.mjs && npm run check:forms && npm run check:ui
node scripts/check-flagship.cjs && node scripts/check-browsers.cjs chromium
node scripts/check-municipal.cjs repeat-simulation && node scripts/monitor.mjs --local
npm run check:site -- repeat && npm run bench -- repeat
npm run check:metrics -- repeat-route-lab
node scripts/package-preview.mjs ../review-copy
node ../review-copy/preview.mjs --verify
node scripts/intelligence.mjs ../partner-copy
```

## Readiness

**Corporate production readiness 91/100, previously 82.** This is an internal evidence judgment. [Unchanged weights, deductions and other rubrics](intelligence/READINESS_RUBRICS.md) are checked against three historical versions. No point-gain cap applies. The private procurement, delivery and operational scores remain 55, 65 and 65. Mandatory eligibility and release gates remain binding.

| Criterion | Phase V | VI | Outstanding deduction |
|---|---:|---:|---|
| Functionality | 18 | 19/20 | D 1 · witnessed hosted rollback and recovery |
| Design and usability | 13 | 14/15 | C 1 · physical device and independent buyer review |
| Performance | 14 | 14/15 | D 1 · real-user performance on the selected host |
| Accessibility | 12 | 14/15 | C 1 · qualified AT and document review |
| Security and privacy | 12 | 14/15 | D 1 · deployed ingress, access, encryption and monitoring |
| Conversion and verified delivery | 5 | 7/10 | B 1 · contact, operator and retention approvals. D 2 · actual delivery and operator follow-through |
| SEO and credibility | 8 | 9/10 | D 1 · crawl and Search Console verification |

**Separate engineering assessment.** Ten local acceptance groups passed. They cover build and routing, responsive layouts, portfolio interactions, commercial selection, government evidence, form behavior, independent storage, recovery and notification simulation, keyboard and automated accessibility, and portable startup. No known open A defect remains in that tested scope. B requires business input, C independent human review and D an authorized operating environment. No E deduction applies because CRM integration is optional. The 93-point stretch requires additional evidence outside the local tests.

## Activation

One release configuration starts from [.env.example](../.env.example). Keep it disabled in source and supply actual values only through controlled runtime configuration. [Deployment](DEPLOYMENT.md) describes hosting alternatives. Production checks below are gates for a future authorized release.

1. **Founder input in one response.** Confirm the phone and mailbox by actual call and receipt, the authorized respondent and backup, retention and privacy terms. Supply a rights-cleared square portrait with preferred description or retain MB. Supply verified calendar and social URLs or leave them hidden. Confirm service scope and proposed starting prices privately. Essential $999, Growth $1,500, Advanced $2,000+, Enterprise custom. All public amount slots remain null. [Five candidate files](ASSET_REGISTER.md) stay private until relationship, rights, dates and approved facts are documented. The optional Stripe boundary accepts a specifically approved hosted link and written scope only. No account, checkout route, fees or payment commitments.
2. **Human acceptance.** On physical iPhone Safari and Android Chrome, try all four proposal paths, open and dismiss navigation, switch themes, rotate and return after an interruption. On Windows NVDA with Firefox and macOS VoiceOver with Safari, use landmarks, headings, Tab, Shift+Tab, Escape and the skip link. Verify pricing selection announcements, staff training captions and transcript, errors announced with the field, a single receipt on reload and dialog focus return. Repeat at 200% zoom, 320 CSS pixels, forced colors and reduced motion. Check PDF tags, title, language, heading order, contact links and reading sequence against HTML with a PDF accessibility checker and screen reader. Record version, page, steps, expected and observed behavior, owner, retest and signoff. Test the launchers on native Windows and macOS. Validate the applicable contract and legal standards separately.
3. **Host readiness.** Isolate staging and production. Use a maintained single Linux host, unprivileged Node 24 process, HTTPS ingress, correct proxy hops, request and IP controls, access logs without bodies or sensitive query strings, MFA and individually attributable audited operator access. Verify CSP, HSTS at ingress, headers, TLS, origin, certificate alerts, disk monitoring, dependency patching, rollback and off-host encrypted restore. Use a separate protected volume outside the website. SQLite requires one persistent host. Do not use Cloud Run or replicas for this store.
4. **Independent intake rehearsal.** Set production server mode, an exact approved HTTPS public origin, and reviewed aliases in all five `FYTER_ROUTE_*` variables. Set `FYTER_STORAGE` to `persistent-single-host`, `FYTER_INTAKE_MODE` to `first-party` and leave endpoint, relay token and signing key absent. Set `FYTER_LEDGER_PATH` to an absolute path under a service-owned 0700 directory, never the static tree. Run `npm run reconcile -- init` once for a new 0600 file. Approve operators, resolved and tombstone intervals, escalation and backups before setting `FYTER_OPERATORS_APPROVED` and `FYTER_RETENTION_APPROVED` true. The example 30 and 60 days require owner review. Keep intake disabled until a separately authorized private synthetic trial. Verify the host rejects invalid values and storage paths.
5. **Operate privately.** Use an authorized OS session and `FYTER_OPERATOR_ID`. The ID is audit attribution. The OS account, filesystem and restricted command access enforce authorization. Never record private terminal output in support logs. Prefix the following actions with `npm run reconcile --`.

| Operator action | Expected result |
|---|---|
| `list` then `review ID --private` | Triage reference and route. Read one body on a private TTY and mark it reviewed. Confirm the correct operator actually sees and handles it. |
| `export ID --approved` | Write one retained envelope to a new private `FYTER_EXPORT_PATH`. Track custody, original ID and deletion. No automatic partner forwarding. |
| `close ID --handled` | Resolve a reviewed record after follow-up. Closing is independent of CRM verification. |
| `monitor` and `expire` | Run through the approved scheduler, alert on overdue work and stale backups, investigate failed expiry. Unresolved records need explicit escalation. Expire approved resolved data then deduplication tombstones. Apply separate deletion schedules to exports and backups. |
| `backup` | Create and verify a snapshot in the protected `FYTER_BACKUP_DIR`. Preserve the digest separately. Encrypt before off-host transfer and test the key custodian procedure. |
| `restore /absolute/snapshot --offline` | Stop traffic and writers. Verify the protected digest via `FYTER_RESTORE_SHA256` and select an unused private ledger path. Compare counts, outstanding references, replay and notice state before any approved cutover. Keep the original intact. |

6. **Optional staff email.** Only after separate approval enable `FYTER_NOTIFY_QUEUE` for new local requests. Use a private worker with separate approved mail host, HTTPS URL, from/to addresses and dedicated bearer credential. The web service rejects the mail token. Run `notify ID --approved` with `FYTER_MAIL_APPROVED` true in the worker only. Require durable gateway deduplication with an echoed `ID:staff` key. The body contains only a reference. A matching 202 records gateway acceptance. A matching 429 permits bounded retries, at least 60 then 300 seconds apart and respecting longer Retry-After. Three attempts maximum. On ambiguity stop, verify absence with the provider and only then use `notice-recover ID --verified-absent`. Reconcile bounces independently. No marketing enrollment. An unconfigured mail service requires a monitored private queue.
7. **Cutover and rollback.** Verify real receipt, review and resolution on the approved host with explicit authorization. A local test cannot grant it. CRM connection, if desired, follows separate sandbox acceptance in the partner package. Freeze a reviewed build and configuration digest. Approve intake and public activation separately. If there is loss, misrouting, a security issue or broken metadata, disable intake, isolate storage, preserve logs, restore the last compatible image and matching flags, reconcile outstanding references and retest before reopening.
8. **Search activation.** Keep private builds noindex. After explicit owner authorization rebuild with the confirmed HTTPS origin and indexing enabled at build and runtime together. Check the actual canonical host, social image, robots, sitemap, structured data, demo exclusions, redirects and real 404s. Verify an authorized URL-prefix property in Search Console using an approved method, submit `/sitemap.xml`, inspect home, services, procurement, work and proposal URLs, then monitor coverage, duplicate canonicals, security alerts and field LCP, INP and CLS. No DNS or indexing action was performed.

## Revision trail

Start `91f5a382a61a46589414befe9545aa219cb4e34a`. VI-A `8737017` added durable intake. VI-B `7b72c6f` rebuilt buyer journeys. VI-C `2ab6abc` delivered the evidence center and tests. VI-D `faf182d211b638e36c38fa115a9684edd5b3a673` delivered the launcher and final production code. [Hosted run 51863826945](https://github.com/midnightsxint/Fyter-Digital-Website/actions/runs/51863826945) passed all three browser engines, 52 application tests, 6 procurement tests, 11 pilot groups and both intake modes. Hosted Lighthouse scored 100 for performance and accessibility in both profiles. VI-E records the handoff and separate review materials. The final file manifest includes its hash and every changed path. Keep [PR #1](https://github.com/midnightsxint/Fyter-Digital-Website/pull/1) in draft.
