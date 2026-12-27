# Private review and production deployment

For the current release use the [Phase VIII decision](PHASE_VIII.md) and [mandatory release profiles](../deployment/flagship/README.md#release-profiles) and the single versioned [.env.example](../.env.example). Operator-only settings belong in a separate security context. The relay checklist below applies only if selecting external delivery. First-party mode can run independently after host, privacy, retention, operator and delivery verification.

**Release decision — hold.** The review build uses Express, no indexing and no intake. Keep draft [PR #1](https://github.com/midnightsxint/Fyter-Digital-Website/pull/1) open. Only the founder can authorize spending, real delivery, public hosting, indexing and DNS changes. No provider has been provisioned.

## Review without a hosting account

Use the private FYTER-Website.zip on a desktop with Node.js 24. Extract the entire folder, enter FYTER-Website in a terminal, run `node preview.mjs` and visit http://127.0.0.1:3001/ on that computer. Stop with Ctrl+C. No download of packages or secrets is required. Use sample data. The optional player can contact YouTube, and mail and phone links can launch contact apps. Never publish the ZIP or serve dist directly.

For a source build use a clean clone with read access to the private GitHub repository, Node 24, npm and registry access. Run from the repository root without a .env file. Check the commit against the review record before building.

```sh
git fetch origin production-refinement
git switch production-refinement
git pull --ff-only origin production-refinement
git rev-parse HEAD
export FYTER_ALLOW_INDEXING=false FYTER_INTAKE_ENABLED=false FYTER_TRUST_PROXY=0
npm exec --yes --package=bun@1.5.0 -- bun install --frozen-lockfile
npm run lint && npm test && npm run build
NODE_ENV=production FYTER_LOOPBACK=true PORT=3001 npm start
```

From another terminal in the checkout use `npm run check:http` and `node scripts/monitor.mjs --local`. Confirm the status endpoint returns `{"configured":false}`, robots disallows /, HTML has noindex, the sitemap returns 404 and all three forms allow local review only. See [test report](TEST_REPORT.md). Stop other servers on this port before switching previews.

For a personal Codex Cloud preview the environment owner can add HTTP port 3001 in Edit Environment → HTTP Previews, then apply the environment to this chat. Start the production build using `/usr/bin/python3 -IS /run/codex/preview.py start 3001 node scripts/private-review.mjs --protected-portal` from a clean checkout and verify the authenticated preview and access denial when signed out. Use only the private URL assigned by the platform. No HTTP portal was present at review time. A runtime restart may require restarting the service. Noindex is a search preference, never access control.

## Infrastructure decision

**Recommend B for intake at current low volume**, provided a named operator can maintain a single host and respond to alerts. An example is one Google Compute Engine Linux VM running Node 24 behind a hardened HTTPS reverse proxy with a separate encrypted persistent data disk and an independent encrypted backup vault. Reserve Cloud Run for intake-off previews today. Move to A before introducing replicas, automatic failover, concurrent workers across machines or an uptime commitment the single host cannot meet.

| Consideration | B · One VM with SQLite | A · Cloud Run and Cloud SQL for PostgreSQL |
|---|---|---|
| Monthly planning estimate | $10–25 compute, $3–10 disk and backups, $0–10 monitoring and network. **$13–45** | $0–15 compute, $25–75 database and backups, $0–25 network and logs. **$25–115** |
| Data protection | Service-owned local volume, one writer host, private operator CLI. Host must confirm mount, encryption and remote copies. | Private authenticated connector with encrypted transport, least-privilege database role, automated backups and point-in-time recovery. Configure regional failover separately. |
| Reliability and scale | Transactional local reservation survives restarts. Single failure domain and patch downtime. Restore drills and OS security are operator duties. | Shared uniqueness and concurrency across instances once ported. Manage connection limits, secret rotation, retries, migrations and shared throttling. Higher initial engineering effort. |
| Implementation | Supported in this release. Host, encryption, restore and on-call evidence remain prerequisites. | No PostgreSQL runtime adapter. Startup explicitly rejects enabled SQLite intake on Cloud Run. |

Estimates are USD planning allowances, not quotes. Assume one small US region, low traffic, small volumes, limited logs, no high availability and no included CRM service. Private Cloud Run preview alone could be $0–10 monthly with scale-to-zero, plus builds and image storage. Allow roughly $0–20 extra for a small relay if needed. Obtain current quotes for public IPs, load balancers, replication, egress, support, CRM workflow charges, mail, SMS, domain and labor. Set spending alerts before provisioning. Alerts do not cap spend.

## Private Cloud Run preview after approval

Requires an authorized billing-enabled Google Cloud project, gcloud CLI with Docker, an approved region, Cloud Run and Artifact Registry APIs, an existing **private** Docker repository and a dedicated runtime service account with no project data access. Have an administrator grant the publisher repository writer, Run deployment/IAM rights and Service Account User on that identity. Require supported Cloud Run IAP, its API and service identity, approved OAuth consent and a founder identity permitted by the organization. Review inherited IAM. Only the IAP service agent may invoke the service. Grant the founder IAP access on this resource alone. Use a new service with no inherited public access or disabled invoker check. A local build avoids sending a source archive or .env to a remote builder.

Set PROJECT, REGION, REPOSITORY, RUNTIME_EMAIL and REVIEWER_EMAIL to approved values in a private shell. Run the following only after cost and upload approval, from the reviewed clean checkout. The Dockerfile uses frozen dependencies, tests and a non-root runtime.

```sh
set -eu
: "${PROJECT:?}" "${REGION:?}" "${REPOSITORY:?}" "${RUNTIME_EMAIL:?}" "${REVIEWER_EMAIL:?}"
gcloud auth login
gcloud auth configure-docker "$REGION-docker.pkg.dev"
IMAGE="$REGION-docker.pkg.dev/$PROJECT/$REPOSITORY/fyter"
TAG="$(git rev-parse HEAD)"
test -z "$(git status --porcelain)"
docker build --platform linux/amd64 --build-arg FYTER_BUILD_REVISION="$TAG" --build-arg FYTER_ALLOW_INDEXING=false -t "$IMAGE:$TAG" .
docker push "$IMAGE:$TAG"
DIGEST="$(gcloud artifacts docker images describe "$IMAGE:$TAG" --project="$PROJECT" --format='value(image_summary.digest)')"
test -n "$DIGEST"
gcloud run deploy fyter-review --image="$IMAGE@$DIGEST" --project="$PROJECT" \
  --region="$REGION" --service-account="$RUNTIME_EMAIL" --port=3000 \
  --iap --no-allow-unauthenticated --min-instances=0 --max-instances=1 \
  --set-env-vars=NODE_ENV=production,FYTER_EXPECT_REVISION="$TAG",FYTER_INTAKE_ENABLED=false,FYTER_ALLOW_INDEXING=false,FYTER_TRUST_PROXY=0
NUMBER="$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')"
gcloud run services add-iam-policy-binding fyter-review --project="$PROJECT" --region="$REGION" \
  --member="serviceAccount:service-$NUMBER@gcp-sa-iap.iam.gserviceaccount.com" --role=roles/run.invoker
gcloud iap web add-iam-policy-binding --project="$PROJECT" --resource-type=cloud-run --service=fyter-review --region="$REGION" --member="user:$REVIEWER_EMAIL" --role=roles/iap.httpsResourceAccessor
gcloud run services get-iam-policy fyter-review --project="$PROJECT" --region="$REGION"
URL="$(gcloud run services describe fyter-review --project="$PROJECT" --region="$REGION" --format='value(status.url)')"
curl -sS -o /dev/null -w '%{http_code}\n' "$URL/"
```

Check the [current IAP prerequisites](https://docs.cloud.google.com/run/docs/securing/identity-aware-proxy-cloud-run) in the chosen account before authorizing any action. No cloud commands have been executed. Test signed-out access without following redirects on the root, a deep link and an asset. Require sign-in redirect or denial, no site bytes and denial for another signed-in account. Open the assigned HTTPS URL directly in Safari as the named reviewer. Check `/review-revision` for the full revision and disabled indexing, `/api/inquiries/status` for disabled capture, noindex headers and a 404 sitemap. Revoke the IAP grant and retire the service after review.

## Single-host rollout checklist

1. Approve account, budget, region, OS patch owner, recovery targets, backup vault, retention, security review and [processors](OWNER_GUIDE.md). Preserve the current revision, DNS zone and image digest. Build an immutable image from a clean reviewed commit. Smoke-test locally with `docker build -t fyter-staging:local .` and `docker run --rm --read-only -p 127.0.0.1:3001:3000 fyter-staging:local` on an available port.
2. Mount the encrypted disk before the service can start. Follow [storage, initialization and recovery](OPERATIONS.md). Establish private admin access with MFA and audit logs. Keep only the proxy on public HTTPS, normalize forwarded headers, redirect HTTP, reject unknown hosts, enable certificate renewal, restrict SSH and database access, limit request size/rate at ingress and restrict egress. Set FYTER_TRUST_PROXY=1 only for one enforced trusted hop. Avoid direct backend ingress.
3. Set the runtime variables from [.env.example](../.env.example) through protected service configuration, including NODE_ENV=production and PORT=3000. Bind a native server to loopback with FYTER_LOOPBACK=true behind a same-host proxy. For a container publish only its host loopback port and use service-owned mounted paths. Keep checkout and image free of secrets. Launch `node dist/server.js` under a restart supervisor, with one replica and mount dependencies. Verify health before switching traffic.
4. Use an isolated test host and synthetic data for [CRM acceptance](INTEGRATIONS.md), all five assignments, alerts, bounce, timeout, replay and restore tests. Configure exact origins separately. Keep production intake disabled until signed approval of storage, provider evidence, privacy, monitoring and operator controls. Never enable intake on the Cloud Run preview.
5. Obtain launch authorization separately. Rebuild with FYTER_PUBLIC_ORIGIN=https://fyterdigital.com and FYTER_ALLOW_INDEXING=true and supply the same two values plus FYTER_INDEXING_APPROVED=true at runtime only for approved public indexing. For Docker pass both as --build-arg values. Verify the [domain and search checklist](OWNER_GUIDE.md). Never reuse an indexable build for staging.
6. Run the independent [monitors and rollback drill](OPERATIONS.md). On failure disable intake and isolate the ledger before restoring the prior compatible image and matching flags. For a private Cloud Run preview, restore a verified revision with `gcloud run services update-traffic fyter-review --project="$PROJECT" --region="$REGION" --to-revisions="$PREVIOUS_REVISION=100"`. Recheck access, status, metadata and 404. No live rollback was attempted.

## Migration to shared storage

Before A, replace the synchronous ledger boundary in the HTTP handler and CLI with a tested asynchronous PostgreSQL implementation. Keep SQLite protection in place. Use one database per environment and a separate migration role. Mirror the version 1 leads schema in [ledger.ts](../server/ledger.ts). Preserve id as the primary key, a unique attempt digest, fingerprint, text state and reason, operator, nullable envelope/receipt/evidence and created/updated/resolved UTC epoch milliseconds as bigint. Preserve the original serialized values and digest bytes, including expired barriers. Index state and updated. Validate lifecycle states on import.

Reserve with transactional INSERT ON CONFLICT (attempt) DO NOTHING and compare the existing fingerprint before returning a replay. Commit before network work. Use conditional UPDATE RETURNING to claim one retry and guarded state transitions to record outcomes. Do not hold a database transaction across a provider call. Require shared receiver idempotency. Cap instances times pool size below available database connections. Add a shared edge rate limiter, disable direct bypass and test parallel instances, disconnects, failover, restore and interrupted acknowledgments.

Rehearse with synthetic data. For cutover stop writers and jobs, drain in-flight work, take a verified encrypted snapshot, import privately in a transaction and compare every ID, state count, digest and evidence field. Resolve discrepancies before the switch. Verify replay and monitoring in isolation. Keep the old file read-only under the approved retention policy. Before new writes a rollback can return to that snapshot. After new writes pause both sides, reconcile the delta and provider receipts under dual review before resuming. Never send old rows again as a migration technique.

## Local Phase IV Docker reproduction

BuildKit uses the filtered source mount, a single build step and a separate production dependency directory to reduce temporary layers on the Cloud VFS storage driver. Run `docker build -t fyter-review .` on a direct trusted network. Where a trusted environment CA is required use `docker build --secret id=proxy_ca,src="$CODEX_PROXY_CERT" -t fyter-review .` with that operator-approved certificate. The optional mount exists only during build. Never disable TLS verification. The image runs as node. Keep intake and indexing off. The pilot and private intelligence directory are outside the image context.
