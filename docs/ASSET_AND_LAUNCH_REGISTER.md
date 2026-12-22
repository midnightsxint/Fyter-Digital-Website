# Asset, Configuration & Launch Blocker Register

## Included Authentic Assets

| Asset | Location | Notes |
| --- | --- | --- |
| Brand logo artwork (3:1 dark) | `public/assets/aistudio/FYTER_Digital_Tech_Logo_5ea4b1a0.png` | 2172 × 724 PNG, displayed uncropped on `#071426` navy surround |
| Favicon | `public/favicon.svg` | Minimal typographic monogram (`F` on `#071426`), does not imitate logo mark |
| OpenGraph share artwork | `public/og-fyter-digital.svg` | Original typographic artwork, no invented logo |

## Missing Optional Inputs (Left Null — Never Inferred)

- Production hostname (`COMPANY.productionOrigin` / `FYTER_PUBLIC_ORIGIN`)
- Street address & map pin
- Public telephone number
- Direct calendar / scheduling URL
- Approved social profile URLs
- Approved accessible Capability Statement PDF file download (`COMPANY.capabilityPdfUrl`)
- Approved published commercial prices (`src/config/pricing.ts` — currently displays `"Request pricing"`)
- Licensed self-hosted `Manrope` and `DM Sans` `.woff2` files + license notices (system sans stack active)
- Formal third-party accessibility review date (`COMPANY.accessibilityLastReviewDate`)
- Cleared client case studies & signed permission records (only the two original FYTER demonstrations are published)

## Unresolved Launch Blockers

1. **Live inquiry delivery is unconfigured**: `FYTER_INTAKE_ENABLED` defaults to `false`. Forms honestly disclose unavailability and return HTTP `503`. An approved authenticated HTTPS relay (or HighLevel connector) returning a matching durable receipt must be wired and tested before launch.
2. **Production domain & indexing gate**: Indexing remains blocked (`noindex`, `Disallow: /`, no sitemap) until an approved production HTTPS origin is verified and `FYTER_ALLOW_INDEXING=true` is set.
3. **Distributed rate limit & idempotency**: In-memory maps in `server/handler.ts` cover single-instance deployments; multi-instance production needs a shared KV/Redis store or edge rate limiting.
4. **Manual assistive-technology audit**: Full manual screen-reader checks (VoiceOver/NVDA), 400% zoom reflow verification, forced-colors mode inspection and Lighthouse mobile lab testing on deployed HTTPS hosting remain to be run by the owner prior to launch.
5. **Owner-confirmed Privacy retention policy**: Confirm exact inquiry retention periods and legal review before publishing live forms.
