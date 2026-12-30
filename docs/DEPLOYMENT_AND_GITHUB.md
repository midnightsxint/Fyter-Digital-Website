# FYTER Digital deployment

Use the reviewed commit from GitHub. The AI Studio preview can be older. Keep the current working tree clean before building the release. The build records the Git SHA in `dist/build-info.json` and marks a dirty tree as `local`. A source archive without Git metadata requires a trusted CI system to supply the full SHA in `FYTER_BUILD_REVISION`.

## Check the candidate

Use Node 24 LTS. From a fresh checkout run the following in a review environment without production credentials.

```sh
npm ci
npm run check
npx playwright install --with-deps chromium
npm run test:browser
```

An installed Chromium can also be selected with `CHROMIUM_PATH`. The browser suite starts a loopback-only server for the compiled application. It uses sample data and intercepted requests for delivery testing. Keep traces private. Run `npm start` for a separate preview. Protect remote previews with host authentication. A robots directive does not limit access.

## Select a release mode

| FYTER_RELEASE_MODE | What visitors see | Operational requirements |
| --- | --- | --- |
| review (default) | Local draft review and phone/email | Indexing and delivery off, no relay secrets |
| information | Phone and email, with online intake closed | Public release checks below, no relay secrets |
| operations | Online requests only while intake is ready | Public release checks plus validated storage and intake setup |

Serve the application with Node and Express. A static upload of `dist/` omits the API, routing and release checks. Keep dev dependencies during the build. Run the bundled server with `NODE_ENV=production` and `npm start`. Configure only needed variables. Blank placeholders in `.env.example` are an inventory, not working defaults.

## Public release checks

- Verify the phone, email and capability PDF against the approved business details. Confirm privacy, accessibility and terms copy. Review the final screens using a keyboard, a screen reader, 400% zoom and forced colors. Check mobile performance over HTTPS.
- Confirm the release and the contact details before setting `FYTER_RELEASE_APPROVED` and `FYTER_CONTACTS_VERIFIED` to true. Pin `FYTER_EXPECT_REVISION` to the full Git SHA. Check the returned `X-FYTER-Revision` header.
- Set `FYTER_PUBLIC_ORIGIN` to the approved company origin in `src/config/company.ts`. Terminate TLS at the same-host reverse proxy. Set `FYTER_LOOPBACK=true` and `FYTER_TRUST_PROXY=1`. The proxy should discard incoming forwarded headers and supply only a single client IP in X-Forwarded-For and https in X-Forwarded-Proto. Keep the application port private.
- Keep indexing off until approved. For an indexed release, use the same `FYTER_ALLOW_INDEXING=true` and company origin at build time and runtime. Set `FYTER_INDEXING_APPROVED=true` for the approved runtime. Rebuild after changing indexing. Verify the homepage robots header and meta tag, robots.txt, canonical links and sitemap.xml. Demo and API routes must retain noindex. Verify DNS and TLS without changing existing mail records. Submit the sitemap in Search Console after launch.

## Online requests

Only operations mode enables `FYTER_INTAKE_ENABLED=true`. Review `server/release.ts`, `server/storage.ts` and `server/intakeAdapter.ts` against the actual hosting environment before activation.

1. Use one persistent host with `FYTER_STORAGE=persistent-single-host`. Provide a private initialized SQLite file at `FYTER_LEDGER_PATH` outside the website directory. Confirm service ownership, permissions, backups, a restore test and retention periods. Cloud Run and stateless replicas are incompatible with this setup.
2. Configure the commercial, government, enterprise, general and audit destinations using their five `FYTER_ROUTE_*` settings. Choose a single adapter. For relay delivery provide the HTTPS endpoint, exact approved hostname and bearer token in the host secret store. For webhook delivery validate the receiver and signature settings. First-party capture requires approved operators and private follow-up procedures. Keep mail credentials on the worker.
3. Record the retention and operational approvals before enabling `FYTER_RETENTION_APPROVED` and `FYTER_OPERATIONS_APPROVED`. First-party mode also checks `FYTER_OPERATORS_APPROVED`. Confirm that the privacy disclosure matches the selected mode.
4. Check that `/api/inquiries/status` returns both configured and ready. Verify each destination against a test receiver using sample data. Check that a retry creates only one item, then verify actual CRM receipt and staff follow-up separately. Never use customer data in a test.

## Rollback

Keep the previous build, matching settings and SHA together. If delivery becomes unreliable, switch to a verified information release and reconcile pending references before retrying. Preserve the ledger and its retention history. For other regressions restore the last verified release and recheck its revision, phone and email, indexing state and inquiry status.
