# FYTER Digital LLC Website

**Phase III is ready for private review.** Start with the [handoff and screenshots](docs/PHASE_III.md), [provider-neutral integration contract](docs/INTEGRATIONS.md) and [release checklist](docs/OWNER_GUIDE.md). Try the fictional editor at /demo/municipal?view=publishing. Live intake and public indexing remain disabled. Keep docs/intelligence private.

Source code for the FYTER Digital LLC public website, interactive service and municipal demonstrations, and server-side inquiry intake contract. This repository runs independently with Node.js, React, TypeScript, Vite, Tailwind CSS and Express—with no runtime dependency on any preview session.

## Runtime & Local Commands

- **Node.js**: v24 required for this workflow
- **Install**: `npm exec --yes --package=bun@1.5.0 -- bun install --frozen-lockfile`
- **Development**: `npm run dev` (starts Express + Vite middleware on `http://localhost:3000`)
- **Typecheck / Lint**: `npm run lint` (`tsc --noEmit`)
- **Unit tests**: `npm test` (runs `tsx --test` across schema, route, demo fixture and server handler suites)
- **Production build**: `npm run build` (runs `vite build`, prerenders static HTML routes + `404.html`, and bundles `dist/server.js`)
- **Start production server**: `NODE_ENV=production npm start` (`node dist/server.js`)

## Indexing & Privacy Defaults

By default, preview and local builds are **non-indexable**:
- `X-Robots-Tag: noindex, nofollow, noarchive` HTTP header
- `<meta name="robots" content="noindex, nofollow, noarchive" />`
- `robots.txt` set to `Disallow: /`
- `sitemap.xml` returns `404` and is not emitted

Indexing only activates when **both** server environment variables are configured:
- `FYTER_ALLOW_INDEXING=true`
- `FYTER_PUBLIC_ORIGIN=https://fyterdigital.com`

Demo routes (`/demo/service`, `/demo/municipal`) and API endpoints always remain `noindex`.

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
- `/work` — Our Work overview (with Wide / Phone CSS container-query toggle)
- `/work/service-estimate` — Service estimate demonstration case overview
- `/work/municipal-services` — Municipal services demonstration case overview
- `/demo/service` — Working fictional appliance repair estimate demo (`noindex`)
- `/demo/municipal` — Working fictional Town of Alder Crossing with local staff publishing (`noindex`)
- `/process` — Delivery and handoff process
- `/about` — About FYTER Digital LLC
- `/pricing` — Commercial options (centralized pricing slots, currently `Request pricing`)
- `/proposal` — Proposal request (Business / Government / Enterprise)
- `/contact` — Contact (Inquiry / Consultation / Procurement / Capability statement)
- `/audit` — Manual website audit request
- `/accessibility` — Accessibility statement
- `/privacy` — Privacy policy
- `/terms` — Website terms
- `*` — Genuine HTTP `404` page (`"We couldn’t find that page."`)

## Release status

This branch runs locally with intake and indexing disabled. No external delivery has been verified. Begin with [the tracker](docs/TRACKER.md), [owner guide](docs/OWNER_GUIDE.md) and [release gates](docs/DEPLOYMENT.md). See [tests](docs/TEST_REPORT.md), [performance](docs/PERFORMANCE.md), [integration contract](docs/INTEGRATIONS.md), [asset approvals](docs/ASSET_REGISTER.md) and [evaluation](docs/FINAL_EVALUATION.md). Use only the Express service for production, never a public static mount of dist.
