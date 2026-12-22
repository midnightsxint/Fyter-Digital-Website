# Test report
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
