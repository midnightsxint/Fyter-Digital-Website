# Municipal deployment blueprint

**Decision · ARC-01.** The corporate Express server and municipal prototype stay separate from any future agency publishing system. Production design below is proposed. No municipality, account or infrastructure is connected.

| Boundary | Owns | Must never own |
|---|---|---|
| FYTER public site | Service content, public statements, minimal inquiries and recovery ledger | Agency editing permissions, bid costs or resident accounts |
| Alder Crossing demo | Local in-memory revisions, role selector, fictional public records | Authentication claims, resident data, uploads, live alerts or persistence |
| Agency deployment | Per-agency domain, content, identity policy, records schedule, public search and export | Another agency’s records or FYTER sales database |
| Managed CMS | Structured drafts, scheduled reviews, revisions, staff permissions and audit trail | Bid strategy or cross-agency credentials |
| Central operations | Redacted telemetry, deployment template versions, incident and restore evidence | Universal shared administrator login or indexed private documents |
| Sales CRM | Contact, opportunity, disposition and approved handoff reference | Resident submissions or agency credentials |
| Procurement workspace | Private sources, obligations, pricing, addenda and approval records | Public delivery or automatic contracting authority |

## Deployment sequence

1. First award — evaluate a supported managed CMS with agency-controlled accounts and a dedicated site per jurisdiction. Verify accessibility, export, supplier support, audit access, licensing and data region in writing. Use an independent deployment if contract isolation, branding, records or integration requirements exceed the product. Preserve one reviewed deployment template and distinct databases, buckets, keys, service identities, indexes, caches, backup vaults and monitoring scopes.
2. Several deployments — automate setup from versioned configuration with a clean staging environment, policy checks and signed artifact promotion. Track each client’s versions and exceptions. Reuse schemas, tests and public components. Keep data and deployments separate. Only agency-approved anonymized fixtures enter testing.
3. Consider shared tenancy only after quantifying support savings and passing independent data-boundary, tenant restore, deletion, audit and capacity tests. Derive tenant from verified membership server-side. Enforce database policies, scoped search filters, cache keys, job queues and storage paths. Prove cross-tenant denial including exports, logs and backups. A contract can require continued isolation.

## Publication and records

Authenticate staff through the approved IdP with MFA and short sessions. Limit authors to assigned departments, separate reviewer and publisher roles, time-limit privileged recovery access and audit assignments and removals. Model page, department, staff role, service, notice, event, meeting, file and language variant. Each stores stable ID, version, owner, audience, locale, review/expiry dates, retention class, accessibility review and related records. Track effective local time with zone and UTC instant.

Require version match on edit. Save immutable revisions and append actor, timestamp, scope, reason and transition. Block self-approval, invalid links, missing alternatives and incomplete legal review. Reject stale releases. Commit approved revision and publication event together. Update public HTML, redirects, cache and approved-only search index from that event. Rebuild from approved content if indexing fails. Preserve old URLs and evidence on correction. Urgent changes use an approved duty roster, expiration, alternate communication and retrospective review.

Quarantine uploads in private storage. Limit size and types, confirm content, scan with the approved service, reject executable or active content, remove unintended metadata, review reading order and require an accessible equivalent before publication. Release approved derivatives from a separate restricted origin. Preserve records and legal holds separately from site display. Export versioned JSON or CSV, original files, alternatives, relationships, audit history as authorized, redirect map, licenses and manifest with checksums. Reimport a sample and reconcile totals before handoff.

## Integration boundaries

Use scoped server credentials, versioned schemas, request IDs, bounded timeouts and idempotent operations. Prefer a verified accessible link before adding embedded content. Keep resident data in the agency’s designated system. All rows are future options.

| System | Boundary and required fallback |
|---|---|
| Permits and service requests | Agency owns case ID, acceptance and status. Preserve the service desk alternative when offline. |
| Resident accounts | Agency IdP and separate consent, access, deletion and support workflows. Public records stay publicly available. |
| Meetings | Match agenda, video, captions, transcript, minutes and revision to agency meeting ID. Publish accessible HTML alternatives. |
| Payments | Hand off to approved hosted processor. Verify signed result and reconcile with finance. Never handle card data on the public CMS. |
| GIS | Restrict map credentials and data layers. Provide address lookup, table or text equivalent for essential information. |
| Notifications | Separate opt-in register, expiration, delivery logs and suppression rules. Website alerts alone do not establish delivery. |

Before each deployment record registrar ownership, DNS and mail snapshot, certificate automation, build digest, tested capacity, monitoring recipients, approved recovery objectives and restore timings. Require UAT, reversible routing and a rollback owner. See [continuity controls](SECURITY_AND_TRUST.md).

## Cross-division transfer

Commercial can reuse discovery, industry templates, inventory, test automation, CRM mapping, editorial training and scoped monthly maintenance. Price renewals from actual service effort. ONE HOUSE can reuse versioned connectors, per-location onboarding, least privilege, support workflows and organization-level subscriptions with entitlement checks. Test manager access against only assigned stores and document central overrides. The 24 modules remain a concept. Government-specific obligations include public notice validity, open records, retention holds, jurisdictional accessibility review, procurement communication rules and public-sector contract terms. Never share contacts, credentials or tenant data across these products.

## Phase IV implementation boundary

[Standalone pilot](../../pilot/README.md) and [platform decision](../../pilot/VERIFICATION.md). The production decision remains open. The CMS has no inbound connection from the flagship, shared identity, database, connector or CRM. Its service exercise routes predefined choices only. Isolate test instances by private data home and port. Use separate service accounts and hosts for any future client systems. The original public demonstration remains an in-memory simulation.

## Phase V · December 25, 2026

The [current comparison](../phase5/ARCHITECTURE.md) recommends a managed single-agency Drupal candidate, subject to pricing, staffing, control verification and agency approval. Preserve the independent pilot as an executable acceptance model.
