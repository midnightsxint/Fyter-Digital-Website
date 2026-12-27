# Architecture

[Municipal architecture](intelligence/MUNICIPAL_ARCHITECTURE.md) separates the in-memory demo, potential agency deployments, sales and operations. No staff endpoints or resident records are hosted by FYTER.

## Phase II changes

The client loads the interior route group and optional controls separately. Prerendering supplies page HTML before hydration. At production startup [the response middleware](../server/publicAssets.ts) compresses a fixed allowlist of public HTML and hashed JavaScript and CSS once. Private responses bypass it. Mobile controls and ONE HOUSE location switching remain client-side.

The intake path is strict schema → bounded handler → SQLite reservation → configured outbound adapter → local receipt or review queue. A browser history entry holds only an opaque retry key for the current form path. The ledger stores a hashed attempt identifier and payload fingerprint. A deliberate fresh key can identify a different inquiry. A duplicate at a different provider or under a new key still requires human review.

[The CLI](../scripts/reconcile.ts) is the private operations boundary. Transactional state checks protect retries and separate staff confirmation from provider acceptance. See [lifecycle and backup](OPERATIONS.md). [The receiver boundary](../server/crm.ts) supplies provider-neutral mapping, inbox and worker interfaces. HighLevel is an optional compatibility example only. Live traffic requires the [integration contract](INTEGRATIONS.md) and [single-host safeguards](DEPLOYMENT.md). Do not enable multiple instances writing independent ledgers.

## Core application

Node 24 runs Express on the configured PORT. In development Vite transforms index.html. Production loads the build metadata and refuses inconsistent indexing settings. scripts/prerender.ts renders the route registry via src/entry-server.tsx, with dedicated demo shells and 404 output. Static assets and API responses receive security headers. Only the server should serve dist. Never upload the whole folder to a static host.

src/App.tsx switches typed paths inside the sensory and router providers, site layout, dialogs and error boundary. Inquiry pages render synchronously on the server and load separately in the browser. Browser query presets are applied after hydration. Page titles, descriptions, social tags, canonicals and JSON-LD follow route navigation. Demo state is isolated in memory. The company module contains only public information. scripts/documents.tsx uses Chromium to print the same Statement as the HTML viewer.

The shared Zod schema feeds the client hook and handler. Ledger reservations precede any external dispatch. A trusted endpoint is the only route to the external CRM. SQLite enables restart recovery on one persistent host. Cloud Run local disks do not provide that guarantee. See INTEGRATIONS.md and DEPLOYMENT.md.
