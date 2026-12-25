# Controlled rehearsal and production gates

This bundle is for the technical operator. The container runs the **fictional training application only**. It has no ingress, published port, CRM, remote user or active municipal integration. Never expose this container to a network. Use the private host pilot package for a hands-on demonstration. The [production architecture decision](../docs/phase5/ARCHITECTURE.md) specifies the separate supported CMS path.

## Reproduce on a trusted Linux host

From the bundle root with Node 24, OpenSSL 3, curl, Bash and Docker BuildKit available, run

    node --test pilot/pilot.test.mjs
    node pilot/exercise.mjs
    bash deployment/recovery.sh
    docker build --network=none -f deployment/Dockerfile -t alder-v:local .
    docker run --rm --network=none --read-only --tmpfs /tmp:rw,noexec,nosuid,size=64m --cap-drop=ALL --security-opt=no-new-privileges --no-healthcheck -e ALDER_TLS_CERT= alder-v:local node --test /opt/alder/pilot.test.mjs

The health probe uses validated HTTPS, checks a resident marker, staff sign-in and noindex, and exits nonzero on failure. The recovery drill creates a disposable loopback certificate with the correct IP SAN, encrypts a snapshot to a separate exercise recipient, refuses a wrong key and checks a clean restore. It removes temporary credentials on exit. It performs no off-host transfer.

For a separately approved isolated rehearsal initialize a private synthetic database via the staff guide first. Supply TOWN_DATA as the dedicated data directory and TOWN_CERT and TOWN_KEY as absolute paths to access-controlled PEM files outside the source tree. Use a certificate with IP SAN 127.0.0.1, its matching key and the appropriate trusted CA for the probe. Configure service UID 1000 mapping and directory mode 0700, database mode 0600 and read-only key access. Verify rootless UID mapping. Run `docker compose -f deployment/compose.yaml config -q` before an authorized local start. Use `docker compose -f deployment/compose.yaml exec rehearsal node /opt/alder/health.mjs` internally. Keep key materials outside images, logs and CI. The service refuses an absent database, certificate or key. No compose volumes or cloud endpoints are provisioned by these test commands.

## Release controls for a supported CMS

- Isolate development, test, staging and production by account, network, credentials, storage, backups and data. One agency per deployment. Terminate TLS 1.2+ with monitored renewal. Redirect HTTP only on the approved public endpoint. Deny direct origin, staff and database access by default. Verify trusted host, reverse-proxy policies, HSTS after domain approval, least-privilege filesystem permissions, CSP, CSRF and outbound allowlists.
- Require named identity federation, MFA and emergency access procedures before exposing administration. Store secrets in an approved vault. Inventory owners and rotate on compromise, staff departure or schedule. Audit identity, privileged action, upload verdict, workflow and rollback with timestamps and protected collection. Keep payloads, keys, cookies and personal data out of logs.
- Document vendor patch coverage. Track OS, CMS, contributed modules, scanner, runtime and browser dependencies. Pin an approved release and image digest, audit on each build and weekly, triage urgent vendor notices immediately, rehearse schema changes on a restored copy, retain the previous artifact and block unresolved critical findings.
- Obtain a signed schedule for database, documents, configuration, redirects, identity mappings and audit logs. Proposed rehearsal policy is a daily snapshot, additional pre-change snapshot and two isolated encrypted copies. Obtain written RPO, RTO, retention, jurisdiction and legal holds before any real use. Send through a restricted write-only path to a separate approved account with immutability and independent key custody. Sign the manifest separately, alert on missing, old or undecryptable copies and rehearse a witnessed isolated restore before cutover and after major changes. The local CMS encryption drill proves confidentiality and integrity behavior only in the fixture. It does not prove source authenticity or off-site custody.
- Assign a primary and backup operator. From outside the production network check TLS expiry, DNS, public search, static content, private path denial, storage, latency, backup freshness, stalled jobs, account anomalies and scanner failures. Confirm delivery of a test alert to both. Never send a real service request to test availability.
- On incident freeze publishing, restrict access, preserve UTC evidence, revoke sessions and rotate affected secrets. Escalate to agency security and legal contacts under the agreed plan. Roll back to the approved immutable release and compatible snapshot in isolation. Reconcile intervening submissions, revocations, approvals and queued jobs. Recheck redirects, search, roles, forms and manual accessibility before an authorized change of traffic. Preserve the old environment through signoff and document losses and corrective work. Never overwrite the only copy.
