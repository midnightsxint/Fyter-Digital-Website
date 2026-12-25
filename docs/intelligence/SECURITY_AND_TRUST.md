# Security and continuity · SEC-01

Scope separates shipped website controls from proposed municipal infrastructure. No SOC 2, FedRAMP, security clearance, live uptime or service commitment is asserted.

| Surface | Evidence now | Before accepting production risk |
|---|---|---|
| Identity and authorization | Simulated authors and clerk only. No admin endpoint. Reconciliation uses a private operator CLI. | Agency IdP, MFA, least privilege, separate approver, named operator runner, audit access review and tested revocation. |
| Intake and abuse | Strict JSON, 32 KiB, exact HTTPS origin in production, honeypot, rate control, host allowlist, redirect refusal and bounded replies. Optional signed delivery with verification tests. | Edge rate control, verified single proxy, restricted egress and key rotation. Authenticate the receiver and persist replay reservation before acknowledgment. |
| Isolation | Demo state is browser memory. Intake-disabled review. The public build excludes the intelligence directory. | Separate hosts, identities, secrets, tenant assets, queues, test fixtures and network permissions. Test least privilege including administrative exports. |
| Data | Protected storage startup checks, retention controls, public no-store API and redacted failure events. | TLS, managed keys and encryption for disks, vault and transfer. Prevent personal data, bearer tokens, full URLs and raw content in logs. Verify retention and deletion on every processor. |
| Supply chain | Frozen lockfile and dependency audit. Optional external media requires interaction. | Record suppliers, approved subprocessors, software inventory, update owner, vendor incidents and exit provisions. Triage alerts at release and on advisory. Block critical issues until fixed and retested. |
| Continuity | Synthetic restart, verified receipt reconciliation, SQLite snapshots, health checks and configuration mismatch guard. | Measure restore time and acceptable loss, confirm vault replication, test incident alerts from outside the host, DNS rollback and independent review. |

## Operating procedure

Follow [website recovery](../OPERATIONS.md). Before launch approve volume mounts, encrypted remote copies, separate credentials, immutable backup policy and legal holds. Define snapshot frequency and retention in writing based on data classes and permitted loss. Proposed website defaults are daily snapshots, review of stale copies after 26 hours, monthly isolated restore, 30 days of resolved evidence and 60 more days of replay protection. Snapshot expiry needs separate approval. Unresolved leads never age out silently. Confirm backups do not reintroduce deleted or expired records during restore.

Set synthetic HTTPS and TLS probes, scheduler heartbeat and host storage checks. Watch crash loops, 5xx, stale mounts, queue age, missing receipt, notification failures and backup replication independently. Send only incident ID, component, urgency and time to the named duty officer. Escalate to the backup and service owner on missed acknowledgment. Agree coverage and response times in the contract before offering support.

For suspected exposure, data loss, unavailable essential services or an unauthorized publication, the incident lead declares an incident, freezes affected changes and isolates the failing path. Keep an accessible fallback. Preserve controlled evidence, rotate affected credentials, review tenant scope, involve counsel and notify agency contacts under the relevant deadline. Restore a compatible known-good release in isolation, reconcile writes and delivery IDs since the snapshot, validate approvals, test access and critical journeys before traffic returns. Record impact, timeline, root cause, decisions, recovery measures and a regression test. Never downgrade to the destructive Phase I ledger cleanup.

At offboarding inventory accounts and licenses, transfer registrar and DNS control under dual confirmation, deliver agency-approved records, files, metadata, redirects and change history through encrypted channels. Have the agency restore a sample and acknowledge completeness. Revoke keys, sessions, vendor accounts and monitoring grants. Remove residual copies according to holds and the signed deletion schedule. Record remaining backup expiration and disposal evidence. Never condition authorized record return on renewal.

## Phase IV verification boundary

See [pilot controls and escalation](../../pilot/VERIFICATION.md), [local test results](../evidence/phase4-pilot.txt) and [operator procedure](../../pilot/README.md). Retain separate scopes for local recovery, hosted synthetic CI, independent acceptance and production. Verify the jurisdiction and custody of every backup, an approved off-site retention schedule, loss tolerance, alert recipients and a witnessed restore at representative scale before launch. No documented control confers a certification.

## Phase V · December 25, 2026

The [controlled deployment drill](../../deployment/README.md) covers restricted local TLS and encrypted recovery. Revoke staff access after assignment changes. The offline identity mapping check has no connected IdP. Require external alert receipts, approved retention and witnessed off-site recovery.
