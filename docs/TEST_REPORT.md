# Test report

See [Phase III results](PHASE_III.md#verification) for the current release candidate and [hosted evidence](evidence/phase3-ci-e.txt). The previous results below are historical.

## Phase II results

The branch started at 6d0c337 with a clean checkout. Frozen install, type checking, 35 tests, prerendering, HTTP, restart and [baseline crawl](evidence/phase2-base-site.json) passed. The seven-day purge removed a still-pending eight-day-old synthetic record. This reproduced the loss risk before changing the lifecycle. Old purged data cannot be reconstructed from this ledger.

### Local verification

Linux, Node 24.22.3, Bun 1.5.0 frozen install, headless Chromium 156 and Poppler. Run [build and staging](DEPLOYMENT.md) first. Use synthetic data only and keep both public flags off.

| Command or check | Phase II result |
|---|---|
| `npm run lint`, `npm test`, `npm run build` | TypeScript passed, 41 passed with zero failures or skips, 27 pages plus 404 and server generated. Reran after pricing cleanup. |
| `npm exec --yes --package=bun@1.5.0 -- bun audit` and the same command with `--production` | No known vulnerabilities reported, 283 packages overall and 69 runtime. A point-in-time registry check. |
| `npm run check:http` | 27 unique titles and descriptions, canonical and social tags, JSON-LD, phone/mail, noindex, blocked private files, missing pages, PDF, CSP and API checks. Verified gzip and identity bodies match with no API compression. Added a check for one planning question per tier. |
| `npm run check:indexing` | Separate disposable production build and loopback server. All 27 routes, 25 canonical sitemap entries, robot policy, demo/API exclusions and startup rejection of a runtime mismatch passed. Nothing was submitted to a search engine. |
| `npm run check:forms` | Browser requests routed to the real handler and a synthetic destination. General contact, procurement contact, commercial, government and enterprise proposals, plus audit accepted. A 502 followed by reload and retry produced 409 under the same reference, with no second dispatch. |
| Ledger and handler tests plus `node scripts/check-restart.mjs` | Migration, concurrency, timeout, malformed replies, interrupted claims, storage failures, notification gating, expiry and snapshot recovery. Three successive production Express processes, one synthetic dispatch, stable replay, operator evidence, resolution, backup, monitor and synced replay passed. |
| `npm run check:ui` | Mobile menu/call, theme, withdrawal, checklist, municipal deep link, dashboard and draft interactions passed. PDF download matched disk and modal print fit one sheet. Tagged one-page document and extracted company facts checked. No third-party requests observed on this path. |
| `npm run check:site -- review` | [Saved Phase II crawl](evidence/phase2-site.json). 27 pages, 63 unique local links and images, zero logged errors or detected overflow across seven widths, three dialog focus tests and zero reported violations in 18 scoped axe scans. |
| `node scripts/monitor.mjs --local` | Local status and crawler configuration passed. No external paging, public TLS or live backup schedule tested. |
| Packaged review build | Extracted ZIP, compared dist, verified 127.0.0.1 binding and reran the HTTP and monitoring checks with intake disabled. |
| Docker | Standard Dockerfile build failed twice resolving registry.npmjs.org at the Bun install (EAI_AGAIN). Recreated the final stage offline with the locally built dist, CLI and frozen production dependencies. UID 1000, read-only root, no network. Home, audit, contact, enterprise, procurement, pricing, noindex, disabled intake and 404s passed. Repeat the full image build on an authorized network before release. |

### Hosted verification

[Workflow](../.github/workflows/quality.yml) runs for pull requests to main and manual dispatches. [Run 51177796841](https://github.com/midnightsxint/Fyter-Digital-Website/actions/runs/51177796841) at 92cddbc and [run 51369278223](https://github.com/midnightsxint/Fyter-Digital-Website/actions/runs/51369278223) at 138be44 succeeded. [Selected job output](evidence/phase2-gzip-ci.txt) records 41 tests, audit, Chromium 161.0.8219.4, Firefox 162.0.1, WebKit 27.2, isolated indexing, restart recovery, PDF and site checks. The local Firefox download was denied, so the three-engine result comes from GitHub Actions. See [lab results](PERFORMANCE.md) and the current [draft checks](https://github.com/midnightsxint/Fyter-Digital-Website/pull/1/checks) for later commits.

No hosted test used live customers, production mail, a connected CRM, a public domain or physical devices. Cross-browser emulation cannot certify accessibility. Test authenticating proxies, trusted headers, live sandbox receipts, failover, backup encryption, restore duration, notification delivery, privacy and launch configuration on the chosen infrastructure.

## Phase I historical record

Run on the production-refinement checkout with Node 24, Bun 1.5.0, Playwright, headless Chromium on Linux and Poppler. Start from a frozen install. Use empty integration and indexing settings. Run the following commands from the repository root.

| Check | Observed result |
|---|---|
| npm run lint | Passed TypeScript no-emit. This script is not ESLint. |
| npm test | 35 passed, 0 failed, 0 skipped. Baseline 27 passed. |
| npm run build | 27 routes plus 404 and server bundle, indexing disabled. |
| bun audit --production | No known vulnerabilities reported across 69 packages after runtime pruning. |
| npm run documents | Tagged, one-page PDF. Extracted founder, email, phone and domain. PNG 1200×630. |
| npm run check:http | 27 distinct titles and descriptions, canonicals, OG, organization, contact links, 404s, PDF headers, disabled indexing and API guards passed. |
| npm run check:forms | Playwright replaced the HTTP boundary with the real handler and a synthetic fetch adapter. Invalid fields stopped submission. Six successes across all three pages. Failure produced 502, retry 409 without new dispatch. No external calls. |
| npm run check:ui | 320px mobile menu, focus return, telephone URL, theme reload, storage withdrawal, checklist download, PDF byte comparison and one-page modal print passed. Dashboard and municipal interactions and local draft passed. No third-party requests observed on this path. |
| npm run check:site | 27 routes, 62 unique local URLs, no failed requests or image decodes, no document or right header overflow at seven widths. Three dialogs passed focus entry, Shift+Tab containment, Escape and restoration. Nine pages in each of two themes had zero axe violations for selected WCAG A/AA tags. |
| npm run bench -- after and npm run check:metrics | See PERFORMANCE.md. |
| node scripts/check-restart.mjs | Two production Express processes in succession shared a temporary private SQLite file. HTTP 201 became 200 on retry after restart with the same reference and one synthetic outbound dispatch. |
| Production startup negative checks | Refused an indexing mismatch and enabled intake without a private ledger. |
| Container | Non-root, read-only filesystem and no network. Home, enterprise, audit and disabled intake status returned 200. Server bundle and sitemap returned 404. |

For the check scripts run NODE_ENV=production PORT=3001 npm start in a separate terminal. See scripts/check-*. Browser checks default to /usr/bin/chromium or CHROME_PATH. Run the metrics and benchmark commands separately for less contention. The crawl saves results in docs/evidence. Compare before-home-1440.jpg and before-home-390.jpg with the matching after files. Equivalent enterprise screenshots and after-paper.jpg are included.

The browser checks do not prove every link fragment, screen-reader experience or full WCAG compliance. No real inbox, CRM, delivery notifications, DNS, TLS on the public domain, field analytics, playback rights, YouTube playback, physical phone calls, mobile hardware, Safari, Edge or Firefox were tested. No production indexing, live sitemap submission or deployment was performed.
