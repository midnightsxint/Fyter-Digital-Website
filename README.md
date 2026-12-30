# FYTER Digital LLC Website

Source code for the FYTER Digital LLC public website, interactive service and municipal demonstrations, and server-side inquiry intake contract. This repository runs independently with Node.js, React, TypeScript, Vite, Tailwind CSS and Express—with no runtime dependency on any preview session.

## Runtime & Local Commands

- **Node.js**: 24 LTS recommended (minimum 22.13)
- **Install**: `npm ci` (or `bun install --frozen-lockfile` matching `bun.lock`)
- **Development**: `npm run dev` (starts Express + Vite middleware on `http://localhost:3000`)
- **Typecheck / Lint**: `npm run lint` (`tsc --noEmit`)
- **Unit tests**: `npm test` (runs `tsx --test` across schema, route, demo fixture and server handler suites)
- **Production build**: `npm run build` (runs `vite build`, prerenders static HTML routes + `404.html`, and bundles `dist/server.js`)
- **Start production server**: `npm start` (`node dist/server.js`)

## Indexing & Privacy Defaults

By default, preview and local builds are **non-indexable**:
- `X-Robots-Tag: noindex, nofollow, noarchive` HTTP header
- `<meta name="robots" content="noindex, nofollow, noarchive" />`
- `robots.txt` set to `Disallow: /`
- `sitemap.xml` returns `404` and is not emitted

The compiled server defaults to review mode. Public release, online intake and indexing have separate checks. See the [deployment guide](docs/DEPLOYMENT_AND_GITHUB.md) before changing any release settings.

## Regression checks

Run `npm run check` for type checking, unit tests and the build. Run `npx playwright install chromium` once, then `npm run test:browser` against that review build. The browser checks cover route rendering, keyboard paths, inquiry handling and automated accessibility checks on mobile and desktop.

## Typography Note

Per the editorial brief, licensed self-hosted `Manrope` and `DM Sans` WOFF2 files were not supplied in this project. The stylesheet falls back cleanly to system sans-serif stacks and a system monospace stack for figure labels, with zero external CDN requests. To self-host licensed fonts later, place the `.woff2` files and license notices in `public/fonts/` and add `@font-face` rules inside `src/index.css` plus `font-src 'self'` CSP compatibility (already permitted).

## Route Map

All routes are managed in the single typed registry at `src/config/routes.ts`:

- `/` — Home
- `/commercial` — Commercial overview
- `/government` — Government overview
- `/government/procurement` — Printable Procurement & Qualifications (13-step sequence & HTML scope table)
- `/enterprise` — Enterprise ONE HOUSE concept architecture
- `/services` — Services overview
- `/services/website-design` — Website design, redesign and modernization
- `/services/local-search` — Local search, listings and QR/NFC
- `/services/automation` — Inquiry routing and automation
- `/services/hosting` — Hosting, maintenance and recovery
- `/services/accessibility` — Accessibility for pages and documents
- `/services/municipal-websites` — Municipal CMS, migration and resident services
- `/services/multi-location` — Multi-location systems
- `/work` — Our Work overview (demos and internal projects)
- `/work/fyter-digital` — Internal website case study
- `/work/one-house` — Multi-location concept
- `/work/service-estimate` — Service estimate demonstration case overview
- `/work/municipal-services` — Municipal services demonstration case overview
- `/demo/service` — Working fictional appliance repair estimate demo (`noindex`)
- `/demo/municipal` — Working fictional Town of Alder Crossing demo (`noindex`)
- `/process` — Delivery and handoff process
- `/about` — About FYTER Digital LLC
- `/pricing` — Commercial options (centralized pricing slots, currently `Request pricing`)
- `/proposal` — Proposal request (Business / Government / Enterprise)
- `/contact` — Contact (Inquiry / Consultation / Procurement / Capability statement)
- `/audit` — Manual website audit request
- `/accessibility` — Accessibility statement
- `/privacy` — Privacy policy
- `/terms` — Terms
- `*` — Genuine HTTP `404` page (`"We couldn’t find that page."`)

## Additional Documentation

- `docs/INTEGRATION_SCHEMA.md` — `POST /api/inquiries` contract, server envelope, HighLevel mapping notes and receipt verification rules
- `docs/DEPLOYMENT_AND_GITHUB.md` — Review, release modes, indexing, hosting checks and rollback
- `docs/ASSET_AND_LAUNCH_REGISTER.md` — Included assets, missing optional inputs, known limitations and launch blockers
