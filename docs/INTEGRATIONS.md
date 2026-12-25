# Provider-neutral inquiry operations

[Current FYTER contract](intelligence/CRM_INTEGRATION_CONTRACT.md) · [Sample request](intelligence/example-inquiry.json) · [Recovery](OPERATIONS.md)

No named CRM is required. The partner CRM is a candidate. FYTER has no verified partner endpoint, credentials, data processing agreement or live delivery evidence. HighLevel remains an [optional mapper](OPTIONAL_HIGHLEVEL.md) only. Its names and historical scope do not constrain other implementations.

## Independent intake

The [Phase VI runbook](PHASE_VI.md#activation) covers first-party capture, private access and alerts. Use the receiver checklist only for a selected relay or webhook. First-party mode requires no receiver credentials.

## Receiver checklist

1. Obtain a versioned sandbox agreement, authorized location and data boundaries, queue aliases, owner and backup IDs, contact matching, read-back method, deletion timetable, supplier list, support escalation and controlled mail recipients. Keep production and sandbox identities, subdomains, signing keys, data, ledgers and campaigns separate.
2. Set the exact FYTER_INTAKE_HOST and reviewed HTTPS FYTER_INTAKE_ENDPOINT_URL. Prefer FYTER_INTAKE_MODE=relay with an independent high-entropy FYTER_INTAKE_AUTH_TOKEN. For the FYTER signed profile supply FYTER_WEBHOOK_SIGNING_KEY on both sides through secret management. Use an 8000 ms timeout initially. Agree signature verification and replay retention before any sandbox dispatch. Never put a provider API token in the client or website build.
3. Assign FYTER_ROUTE_COMMERCIAL for business, FYTER_ROUTE_GOVERNMENT for public-sector proposals and procurement, FYTER_ROUTE_ENTERPRISE for multi-location discovery, FYTER_ROUTE_GENERAL for undirected contact and FYTER_ROUTE_AUDIT for website reviews. Each value is the receiver’s approved destination identifier. Set exact HTTPS origins using FYTER_PUBLIC_ORIGIN and FYTER_ALLOWED_ORIGINS. Keep FYTER_ALLOW_INDEXING=false and FYTER_INTAKE_ENABLED=false here.
4. Follow [private storage prerequisites](OPERATIONS.md). Approve the privacy disclosure and service agreements. Run `npm test` and `npm run check:forms` on the production-mode test server. On a separately approved, isolated sandbox, require one new opportunity per ID, matching read-back, owner notification, permitted acknowledgment and verified suppression on each route. Demonstrate a retry, outage, bounce, deleted credential and alert escalation. Capture redacted references and reviewer signoff.
5. Before real delivery, sign off retention, backup restore, monitoring, on-call coverage, processor disclosures and founder authorization. Never rely on a configured status alone.

GET /api/inquiries/status reports configuration only. The public POST /api/inquiries accepts strict JSON from approved origins up to 32 KiB. Expect 201 on initial acceptance, 200 on receipt replay, 409 on conflict or pending work, 502 on uncertain provider response, 503 for unavailable intake or storage, 429 for throttling and 400/403/413/415/422 for invalid requests. The website sends to a receiver. It exposes no inbound CRM callback, staff UI or public operator API.
