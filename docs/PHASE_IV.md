# Phase IV · municipal delivery proof

**2026-12-24 UTC · Private engineering review. Production and both pursuits remain on hold.**

The new [Alder Crossing pilot](../pilot/README.md) is a separate, runnable Node 24 application. The corporate site retains its in-memory exercise. Neither package is a municipal deployment. No government contract, eligibility, certified accessibility, hosted continuity, downstream delivery or staffed service level is claimed.

## Review in ten minutes

1. Extract Alder-Crossing-Pilot.zip. In its folder run `node start.mjs` and open http://127.0.0.1:4317/ locally. Keep the terminal private. Use its generated training credentials. Follow the [staff guide](../pilot/README.md) and [independent worksheet](../pilot/VERIFICATION.md). Ctrl+C stops the process. Run `node --test pilot.test.mjs` for the independent automated demonstration. The separate captioned FYTER-Phase-IV-Training.mp4 records the actual browser exercise.
2. In the extracted FYTER-Phase-IV-Staging folder run `node preview.mjs` with Node 24. Open http://127.0.0.1:3001/government#local-pilot and /government/procurement. Inspect the evidence, statement, and /demo/municipal?view=publishing. The public exercise resets on reload. No credentials or install are needed for the flagship. Both packages were tested from fresh ZIP extractions. No authenticated hosted preview was provisioned. Existing Cloud configuration did not provide an approved authenticated web endpoint.
3. In the checkout use `node pilot/start.mjs` from the repository root and the build commands below. The delivery boundary is described in [architecture](intelligence/MUNICIPAL_ARCHITECTURE.md). Keep pilot records and user accounts in a dedicated private data home. Never use a real resident or staff record.

### Visual review

| Screen | Desktop | Mobile |
|---|---|---|
| FYTER | [Home](evidence/phase4-home-1440.jpg) | [Home](evidence/phase4-home-390.jpg) |
| Government | [Overview](evidence/phase4-government-1440.jpg) | [Overview](evidence/phase4-government-390.jpg) |
| Pilot | [Resident search](evidence/phase4-resident-1440.jpg) | [Resident search](evidence/phase4-resident-390.jpg) |
| Staff | [Publishing desk](evidence/phase4-staff-1440.jpg) | [Publishing desk](evidence/phase4-staff-390.jpg) |
| Review | [Submitted notice](evidence/phase4-staff-record-1440.jpg) | [Submitted notice](evidence/phase4-staff-record-390.jpg) |

## Observed results

- **Access and publication.** The [seven groups](evidence/phase4-pilot.txt) exercise real loopback requests, salted scrypt credentials, session expiry, logout, account revocation, cross-origin and CSRF rejection, forbidden department reads and writes, forged roles, independent approval, publisher authorization and stale writes. Two competing saves produce one redirect and one conflict. A published v2 survives reopening SQLite while v3 is a rollback draft. A separate test releases every collection. Administrators manage access and audit, without editorial override.
- **Documents and services.** Small UTF-8 .txt only. Private files, search and published attachments use separate paths through the revision pointers. Tests reject markup, wrong types, binary signatures, bad encoding and oversized files. The readable HTML copy requires human review. Only allowlisted service and landmark choices enter department inboxes. No GIS, payments, production authentication provider, general form builder, AI search or external service integration.
- **Ownership.** Twelve seeded records include pages, departments, staff, notices, an event, meetings and a document. All 12 legacy IDs, paths and 12 relationships reconciled. A portable exercise compared all four tables with 12 items, 13 revisions, 13 events and one request. Corrupt final input rolled back earlier tables. A separate CLI exercise exported, imported in a clean data home and re-exported the packaged sample with four byte-identical JSON files. Access secrets are excluded. See [operator procedures](../pilot/README.md).
- **Recovery.** One 45,056-byte local fixture took 193 ms to back up and 209 ms to restore and verify, including subprocess startup. Twelve records, 13 revisions, 17 events and one routing record reconciled. All six account rows matched, including revoked access. Invalid checksum and existing destination were refused. This sample cannot establish production recovery time, data-loss tolerance, backup retention or off-site reliability.
- **Flagship.** Frozen install, type check, 47 application tests (previous 46 plus durable receiver), four procurement tests (previous two plus cost and eligibility), build, 27 prerendered routes and 404. HTTP metadata, gzip, privacy and disabled API checks passed. Six synthetic form paths, upstream ambiguity and duplicate suppression passed. Restart and reconciliation yielded one synthetic dispatch. The controlled indexing test used a separate temporary build with 25 sitemap entries. Live indexing and intake stayed off.
- **Experience.** [Seven-width crawl](evidence/phase4-site.json) checked 67 local resources, up from 65, with no reported errors or overflow. Eighteen site states and [three simulation states](evidence/phase4-municipal.json) reported no axe violations. The separate CMS added 17 Chromium axe scans, including reduced-motion context, narrow widths, service form validation and keyboard skip-link focus. Total 38 automated scans across these suites. Tests covered mobile navigation, consent, one-page modal print, tagged PDF download and all 24 ONE HOUSE module entries. New portfolio links identify the local pilot. Founder copy no longer implies guaranteed staffing. Existing commercial conversion paths and enterprise architecture remain intact.
- **Lab results.** Lighthouse mobile performance 96, desktop 100, accessibility 100 and SEO 69 on both. Intentional crawl restrictions remain. Mobile blocking time was 228 ms. [Mobile](evidence/phase4-mobile.json) · [desktop](evidence/phase4-desktop.json) · [16 route samples](evidence/phase4-route-lab.json) with zero observed layout shift. Lab results cannot establish field performance, legal compliance or independent acceptance.
- **Security.** Bun audit checked 69 production and 283 total packages with no reported advisories in this run. Docker reached npm but failed TLS chain validation. Mounting the trusted environment CA through a BuildKit secret preserved verification. VFS then exhausted disk. Combining staging steps and using a filtered read-only source mount resolved it. [Build guidance](DEPLOYMENT.md). The final local image ran without network or published ports, read-only with dropped capabilities and a non-root UID. The smoke test confirmed disabled intake, served evidence and absence of pilot and docs directories.
- **Interoperability.** [Receiver contract](intelligence/CRM_INTEGRATION_CONTRACT.md) and [agent handoff](intelligence/AGENT_OPERATING_CONTEXT.md). Four subprocesses recorded one durable synthetic job. Conflicts failed closed and review state survived. No external delivery credit. [Register](intelligence/EVIDENCE_REGISTER.md) distinguishes local, hosted, reported and outstanding verification. Export only the allowlisted exchange after review. Do not share the review archive externally.

## Reproduction

Use Node 24 and the repository toolchain. The scripts target loopback. Keep live configuration absent. Use disposable evidence labels for reruns to preserve the saved screenshots.

```sh
npm exec --yes --package=bun@1.5.0 -- bun install --frozen-lockfile
npm run lint
npm test
node --test pilot/pilot.test.mjs
node --test scripts/procurement.test.mjs
node scripts/qualification.mjs
node scripts/handoff.mjs
npm run build
node scripts/intelligence.mjs
npm exec --yes --package=bun@1.5.0 -- bun audit --production
npm exec --yes --package=bun@1.5.0 -- bun audit
NODE_ENV=production PORT=3001 FYTER_LOOPBACK=true FYTER_ALLOW_INDEXING=false FYTER_INTAKE_ENABLED=false npm start
```

In another terminal with Chromium, Poppler and the repository dependencies installed, run the following. For all three engines follow [.github/workflows/quality.yml](../.github/workflows/quality.yml) to install the Playwright engines and set CHROME_PATH. Browser recording uses PILOT_VIDEO with a new private directory and a working Playwright ffmpeg. The recording run skips axe. Run the normal test separately.

```sh
npm run check:http
npm run check:indexing
node scripts/check-restart.mjs
npm run check:forms
npm run check:ui
node scripts/check-municipal.cjs replay
node scripts/check-browsers.cjs chromium
node scripts/check-pilot.mjs chromium
node scripts/monitor.mjs --local
npm run check:site -- replay
npm run bench -- replay
npm run check:metrics -- replay-route-lab
```

The original runs used phase4 and phase4-route-lab. `npm run documents` regenerated the statement, checked with pdfinfo and visual Poppler rendering. `PILOT_CAPTURE=1 node scripts/check-pilot.mjs` writes pilot captures. Run in a disposable checkout to protect the originals. `node scripts/intelligence.mjs ../new-private-exchange` validates the public text assets, scoring weights, dated inputs and approved export filenames. Check the SHA256SUMS file before transfer.

Hosted [workflow 51685229256](https://github.com/midnightsxint/Fyter-Digital-Website/actions/runs/51685229256) passed at 9d10e44 with Chromium, Firefox and WebKit for both products. That checkpoint ran the original two procurement tests. Later checks add the two procurement cases and evidence assertions. No hosted run establishes live lead delivery.

## Procurement and operating decision register

| Decision | Current evidence | Owner and release condition |
|---|---|---|
| Del Norte | [17-row provisional matrix](intelligence/DEL_NORTE.md). Supplied date December 28, 2026. Official time, extensions and status unknown. Three eligible references and personnel unverified. | Founder assigns authorized procurement lead immediately. No bid if evidence, permitted delivery channel and remaining time cannot be confirmed. |
| Oxford | [Provisional matrix](intelligence/OXFORD.md). Supplied January 6, 2027 at 1 p.m. Central. Eight criteria total 100%. Completeness pass/fail, preference unclaimed. | Authorized person obtains gated package, amendments and mandatory exhibits. No bid until eligibility, compliance and capacity are proven. |
| Financial risk | [Cost ceilings](intelligence/CAPACITY.md). $25,000 is an unapproved private scenario. The middle case yields 12.28% modeled gross margin and a loss in year three. | Founder and finance reviewer validate measured labor, scope caps, fees, coverage and margin. Never infer award or market rates. |
| Public evidence | [Product and contract register](intelligence/SOURCE_REGISTER.md) and [comparables](intelligence/COMPETITIVE_INTELLIGENCE.md). Supplied evidence only. Cloud network policy denied all target retrievals. Corrected Ocala identity awaits official confirmation. | Assign source verifier. Obtain official records and scope exhibits before reuse. |
| Accessibility | [Reported DOJ dates and scope](intelligence/ACCESSIBILITY_OPERATIONS.md). Current official retrieval, applicability, contract standard and qualified manual review pending. | Agency and qualified reviewer resolve applicable duties and document barriers and retests. |
| Municipal operations | No production CMS, staffing commitment, security monitoring, MFA, representative data trial, approved backups, hosting terms or actual integrations. | Founder selects delivery model and capacity. Agency accepts export and rights, hosting, security and support terms. |
| Flagship and CRM | Live CRM, notification delivery, contact ownership, production security, privacy, accessibility and rollback evidence remain outstanding. | Founder approves operators, verified receiver, infrastructure, legal content, contact details, release plan and separate activation decisions. |

### Readiness

[Full fixed-weight rubric](intelligence/READINESS_RUBRICS.md) · [historical snapshot](intelligence/scores-phase3.json). Corporate **81 → 82** of 97 target. Government procurement **48 → 53**, delivery **45 → 61**, operational systems **58 → 63**, each targeting 95. No aggregation. The pilot changes delivery evidence most. Procurement retains zero eligibility and reference points. Delivery retains zero staffing points. All mandatory blockers apply independently of scores.

### Exact next sequence

1. Recheck the Del Norte package and authorized amendments immediately. Log a documented no-bid if blocked. Obtain Oxford portal files and verified evaluation instructions through an authorized human. Record all revisions and receipt requirements.
2. Appoint named delivery and relief personnel. Verify qualifications, references and consent. Obtain approved inventories and quote supported CMS, accessibility remediation, hosting, security, backup and recurring support. Measure labor on a representative authorized sample. Reprice and obtain a signed human go/no-go.
3. Run the independent checklist and manual accessibility review. Demonstrate an agreed production candidate with MFA, department separation, storage, malicious-file controls, monitoring, incident response, portability and restoration at the agreed scale. Resolve every failed acceptance criterion.
4. In parallel when authorized, validate the approved partner receiver in staging using the signed contract, failure tests, read-back, notifications and private reconciliation. Keep delivery disabled through review.
5. Re-run the complete quality workflow on the exact release candidate. Verify domain and contact ownership, accessibility, hosting, TLS, privacy, rollback and staffing. Record human approvals separately for any bid, merge, provisioning, DNS, public launch, live delivery and indexing.

## Revision record

Verified before edits by fetching origin and checking [draft PR #1](https://github.com/midnightsxint/Fyter-Digital-Website/pull/1). Base 2477e4775f4dc0c63cada48413fd2c20484394a7. Main d219dba3faba100abb3ce3e2baec1b4b39797c02. Annotated baseline-ai-studio 9f06b1a709f8fc7bc0f97b4bbceb20f23d58983c peels to main. Development only on production-refinement.

| Checkpoint | Revision |
|---|---|
| IV-A · pilot and browser checks | 391097efb79f5cce7ea65f646fd52a56e1b5fb5e |
| IV-B · durable receiver and Docker | 3eb8aea571683933b3dd87adf2fa4fdbe455103c |
| IV-C · public evidence and statement | 9d10e44150108dc09346e09d7fe05a43cbbfe79d |
| IV-D · qualification and sensitivity | ee1df2da0e1c57fd5e836cf2fa2acd2c2e3cfc4b |
| IV-E · evidence and rubric | 883000aa044ec5518a3e79b75ac43702edf85166 |
| IV-F · consolidated handoff | Resolve the containing commit with `git log -1 --format=%H -- docs/PHASE_IV.md`. The external review archive includes the exact revision and hosted outcome. |

The [file manifest](PHASE_IV_FILES.txt) records each Phase IV path and change type. Reproduce with `git diff --name-status 2477e4775f4dc0c63cada48413fd2c20484394a7 HEAD` and inspect per checkpoint with `git log --reverse --name-status 2477e477..HEAD`.
