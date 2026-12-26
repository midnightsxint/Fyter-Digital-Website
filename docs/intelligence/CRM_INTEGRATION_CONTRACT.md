# FYTER receiver contract · fyter.crm/1

This describes FYTER’s own boundary. Partner transport, field names, API endpoints and service levels remain undecided. The existing wire envelope keeps schemaVersion 2026-12-01. The normalized internal plan is fyter.crm/1. Validate the exact version before dispatch. Breaking changes require a new identifier, fixtures, compatibility window, dual-reader tests and a migration plan for queued rows. Preserve the original signed bytes and ID during retries.

## Authentication and transport

Use HTTPS, POST, application/json, no redirects, explicitly approved host and server credentials. The recommended relay requires Authorization Bearer with receiver-side constant-time checking of a dedicated secret. Limit privileges to the designated intake location. Store credentials in secret managers, use distinct keys per environment, rotate with a short approved overlap and revoke on exposure. Require identical Idempotency-Key, X-FYTER-Request-Id and requestId. Check X-FYTER-Schema-Version against the envelope. Block untrusted ingress, duplicate headers and unbounded request bodies at the receiver.

**FYTER signed profile.** Set the same separate 32 random bytes encoded as 64 hex characters in FYTER_WEBHOOK_SIGNING_KEY. Sender adds X-FYTER-Timestamp in whole epoch seconds and X-FYTER-Signature as v1= followed by lowercase hex HMAC-SHA256 over the ASCII prefix `v1.<timestamp>.` followed by the exact UTF-8 body bytes. The server helper checks the 64 KiB receiver limit, constant-time MAC equality, clock tolerance ±300 seconds, version, identifiers, strict original form schema, route and regenerated canonical envelope. Verify before parsing. Require synchronized clocks. Enforce bearer and access checks at the host before invoking receiveSigned. Never accept an unsigned fallback on a signed endpoint. Existing unsigned webhook deployments require separate authentication review. Never repurpose this verifier for a provider’s different callback protocol.

## Work and acknowledgment

1. Scope the private Inbox implementation by environment and tenant. Atomically reserve a unique request ID, body digest and durable job before returning queued. Identical duplicates return the original acceptance with no new work. Refuse changed content. A fresh timestamp cannot bypass the ID constraint. Time windows alone do not prevent replay. Persist keys across workers and restarts through the approved replay horizon. The supplied MemoryInbox is test-only.
2. Contact mapping uses normalized email, name, optional phone and organization. Respect existing opt-outs and route conflicting identities to review. Each inquiry gets a distinct opportunity keyed by the FYTER request ID, queue, division, intent, source page and approved campaign code. Store free text and URLs only in restricted fields. Never render HTML, fetch submitted URLs or enroll marketing automatically.
3. Preserve the government reference, original deadline date, supplied zone and solicitation URL separately. Verify exact deadline time and addenda from official records. An internalFollowUp date belongs to the assigned team. It never sets the solicitation deadline. The lifecycle object starts unassigned. Record client and opportunity IDs after verification, contract ID, signature date and committed cents only against executed evidence. Project activation requires a won contract and distinct project ID. Carry project stage and renewal notice date separately. A human authorizes awards and changes.
4. A private worker implements CRMAdapter. Atomically checkpoint each external operation at the receiver, read back the correct request, contact, opportunity, owner and destination, retain provider evidence and send minimal staff details with key requestId:team. Record transactional acknowledgment using requestId:receipt only after suppression checks. Keep message IDs, bounce state, consent and outcomes privately. The fulfill helper checks returned identities and route. The adapter must verify ownership, credentials and idempotence.
5. Return small 2xx JSON within 8 KiB to relay mode, e.g. `{"status":"accepted","requestId":"fyter_sample-00000001","crmSyncStatus":"queued"}`. Use synced only after verified CRM write. Generic webhook success uses only explicitly approved codes and reports unconfirmed. Neither closes the local ledger. A human verifies the original ID, CRM record, opportunity, provider reference and notification outcomes before resolution.

## Recovery and dead letters

Keep pending, accepted, failed, awaiting_reconciliation and delivered cases visible. On a missing, invalid or timed-out response stop automatic resends. Check workflow execution, CRM and notifications first. A provider-side retry is allowed only for a proven absent step using its original key. Proposed receiver policy permits three bounded attempts after confirmed transient rejection with delays of 1, 5 and 30 minutes, honoring longer Retry-After values. Quarantine permanent errors, exhausted work and uncertain effects in a restricted dead-letter queue. Record request ID, step, attempts, timestamps, redacted error category, assigned owner, next review and receipt references. Page the duty officer independently. Reconcile partial success step-by-step. Never recreate a contact for an email failure.

The website’s private CLI requires verified absence for a retry. Require a second reviewer. No automated worker, live callback or external retry queue is deployed. Validate the hosted receiver’s unique constraint, partial-failure journal, access, recovery, alerting and deletion before activation. The synthetic fixture and tests cover FYTER behavior only.

## Phase IV handoff to the receiving team

Keep intake disabled. Before a synthetic staging run supply a named technical and escalation contact, approved environment and tenant, route targets for all five inquiry types, transport profile, secret exchange and rotation process, auth and schema version, allowed clock skew, response mapping, retention policy and retry horizon. Agree who holds the durable unique constraint, reconciliation journal, provider IDs and notification receipts. Agree how to query by original request ID and demonstrate both successful and absent writes. Exchange no secrets in the handoff package.

`server/crm.test.ts` signs synthetic envelopes, passes them through receiveSigned and starts `scripts/receiver-fixture.mjs` as a fresh SQLite process for each reservation. The sequence is created/queued, duplicate/review, duplicate/review, conflict/review, with one durable job. This private test has no network listener or delivery worker. The review flag pauses investigation. A queue receipt never implies an opportunity, staff alert or email was delivered.

Next run the same cases against an authorized sandbox. Include bearer denial, wrong timestamp, duplicate after lost response, conflicting payload, restart during notification, downstream outage, restore, read-back and deletion. Capture sanitized correlation IDs and timestamps with a named reviewer. Keep the website ledger unresolved on ambiguity. Require approval before connecting any live receiver.

## Phase V · joint acceptance record

Keep fyter.handoff/1 tasks separate from fyter.crm/1 inquiry processing. The receiving team fills in this record privately. Exchange only references to approved secrets. A sandbox request is permitted only with the owner's authorization. The local signed fixture has no authority to contact a provider.

| Owner | Supply before testing | Evidence required |
|---|---|---|
| Partner security | Authorized origin, ingress restrictions, tenant, credentials profile, secret manager references, rotation and revocation window | Bearer denial, wrong tenant, stale timestamp, altered bytes and revoked credential fail closed |
| Integration owner | Accepted schema versions, size and timeout limits, field map, five destinations, response and conflict semantics | Version fixture, exact receipt, destination and ID match, redirect refused, duplicate after restart produces one job |
| Operations | Evidence lookup by original ID, partial failure journal, backup scope, deletion and replay retention, dead-letter owner | Demonstrate absent versus uncertain write, restore, controlled retry and independent alert receipt |
| Business owner | Contact matching rules, opportunity owner, consent, suppression and provider notification evidence | Read back records, separately verify staff and customer delivery or suppression, approve exception handling |

For each field record FYTER path / recipient path / type and length / required or optional / normalization / null handling / owner / read-back assertion. Keep free text restricted and exclude resident records. Begin with the enclosed synthetic example. Sign each transmission at send time using fresh timestamp and unchanged request ID and body. Capture redacted evidence ID, UTC, schema and outcome per step. Revoke test secrets after the drill. On a mismatch keep intake off, preserve the queue, investigate with the named owner and rerun from a clean sandbox. Signatures for the partner, security, operations and founder remain outstanding.

## Phase VI · first-party storage and partner cutover

The default preview has intake disabled. An approved single-host operator may store an inquiry without a receiver. A first-party 201 means the private SQLite transaction committed the original envelope, reference, replay key and optional alert job. A 200 replay returns that same receipt. The client sees `capture` set to `first-party` and `crmSyncStatus` set to `unconfirmed`. A 409 requires reconciliation. A network or storage error proves neither acceptance nor absence. Search privately before retrying.

Use the enclosed `inquirySchema.ts` and `campaign.ts` for the exact input fields, lengths, enums, refinement rules and envelope types (TypeScript and Zod 4). `example-inquiry.json` is a synthetic wire record. The signed body contains the IntakeEnvelope. It excludes form-only trap and browser retry fields. The public status API discloses only availability. There is no inbox query endpoint.

| Source | Envelope division / intent | Destination and handling |
|---|---|---|
| Contact | selected division or general / inquiry or consultation | Match the division alias, otherwise general. Times indicate preferences only |
| Agency contact | government / capability or procurement | Government owner regardless of selected division |
| Proposal | commercial or enterprise / proposal | Matching division. Preserve tier, service, objectives and location context |
| Agency proposal | government / proposal | Government owner. Preserve agency, reference, solicitation URL, scope, date and zone |
| Audit | commercial / audit | Dedicated audit alias. Preserve URL as data without fetching it |

For historical migration a named operator authorizes one still-retained envelope per original ID. Record purpose, consent basis, cutoff, tenant and destination in an access-controlled transfer manifest. Preserve received time, body digest and route. Compare against the receiver index first, agree any alias translation, and sign the unmodified body with a current timestamp. Never batch-forward the ledger, use a fresh inquiry ID or replay past notifications. Check queued and delivered counts separately. Quarantine changed digests, ambiguous receipts and unmapped owners. Verify each recipient record and evidence of any prior correspondence. Reconcile counts, then delete staging copies under the approved policy. Link import receipts to the original request in the private handoff record. Local resolution alone says nothing about downstream state.

An optional, isolated mail worker uses a distinct credential and an original ID suffixed with `:staff`. A gateway acceptance means queued only. Demand independent delivery or failure evidence. Suppress duplicate staff notices across both systems. Require written selection of a single notification owner at cutover. The sample workflow tests five destinations, repeated requests, restart and synthetic acceptance. No live vendor or partner API is assumed.

## Phase VII transfer acceptance

Negotiate the optional government field `deadlineTime` before enabling transfer. It carries HH:mm in the stated agency time zone. Keep `deadline`, `deadlineTimezone` and `rfpReference` verbatim after schema trimming. No implicit zone, conversion or follow-up deadline. Date-only submissions remain valid.

The partner supplies an approved sandbox endpoint and hostname, tenant and route aliases, authorization and rotation method, receipt status codes, retry policy, retention horizon, named escalation owner, processor approvals, mailbox outcome source, and authenticated read-back for original request ID, contact, opportunity and status. Establish a deletion and correction channel before copying any real record. No specific partner API is assumed.

The synthetic exercise in `server/crm.test.ts` signs a private export and submits it three times through the verifier to a restartable SQLite receiver. Expect one job, two duplicate acknowledgments retaining review and one changed-body refusal. The test uses no network credentials. Rehearse this and all five routing cases with synthetic records before authorizing cutover. Stop on a mismatch. Reconcile partner-side alerts independently using the original staff key. A corrected record requires an authorized update to the original identity. A held or erased record is excluded from import. Apply the same decision to downstream exports and restored copies and obtain a written disposition receipt.
