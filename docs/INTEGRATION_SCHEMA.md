# Intake Integration Schema & Delivery Contract

## Public Browser Endpoints

### `GET /api/inquiries/status`
Returns whether the server-side intake adapter is configured. Never exposes URLs, tokens or routing destinations.

```json
{
  "configured": false
}
```

### `POST /api/inquiries`
Accepts same-origin `application/json` payloads up to **32 KB**. Validates against the strict Zod discriminated union in `src/shared/inquirySchema.ts` (`.strict()` rejects unknown fields, non-HTTP(S) URLs, embedded URL credentials and manipulated enums).

Supported `kind` values:
1. `commercial_proposal`
2. `enterprise_proposal`
3. `government_proposal`
4. `contact` (`inquiry` | `consultation` | `procurement` | `capability`)
5. `audit`

Response codes:
- `201 Created`: Upstream intake adapter returned a durable receipt matching `requestId` and `status: "accepted"`.
- `200 OK`: Idempotent retry matched a previously accepted `idempotencyKey`.
- `400 Bad Request`: Malformed JSON.
- `403 Forbidden`: Cross-origin request rejected.
- `413 Payload Too Large`: Request exceeded 32 KB.
- `415 Unsupported Media Type`: Missing `application/json` Content-Type.
- `422 Unprocessable Entity`: Strict schema validation failed (`fieldErrors` returned without echoing raw body).
- `429 Too Many Requests`: Rate limit exceeded.
- `502 Bad Gateway`: Upstream timeout, HTTP failure or missing/mismatched receipt.
- `503 Service Unavailable`: Adapter disabled or unconfigured (default safe state).

## Outbound Authenticated HTTPS Intake Envelope

When `FYTER_INTAKE_ENABLED=true`, `FYTER_INTAKE_ENDPOINT_URL` (HTTPS only, no credentials) and `FYTER_INTAKE_AUTH_TOKEN` are supplied server-side, `server/intakeAdapter.ts` sends:

```json
{
  "schemaVersion": "2026-12-01",
  "requestId": "fyter_<uuid>",
  "receivedAtUtc": "2026-12-21T21:00:00.000Z",
  "division": "commercial | government | enterprise | general",
  "intent": "proposal | audit | inquiry | consultation | procurement | capability",
  "routingTarget": "<env value or null>",
  "sourceRoute": "/proposal | /contact | /audit",
  "campaignCode": "direct | null",
  "fields": { "...validated form fields..." },
  "crmMappingHint": {
    "contactName": "...",
    "email": "...",
    "organization": "... | null",
    "source": "fyter-website:<intent>",
    "ownerRole": "commercial-lead | public-sector-lead | enterprise-lead",
    "nextAction": "Review scope and respond",
    "solicitationDeadline": "<YYYY-MM-DD (TZ) or null>",
    "followUpDueDate": null
  }
}
```

Headers sent:
- `Authorization: Bearer <FYTER_INTAKE_AUTH_TOKEN>`
- `X-FYTER-Request-Id: <requestId>`
- `X-FYTER-Schema-Version: 2026-12-01`

### Required Durable Receipt Contract
A generic `200 OK` is **not** accepted as confirmation. The relay or HighLevel connector must respond with JSON matching the sent `requestId`:

```json
{
  "requestId": "fyter_<uuid>",
  "status": "accepted",
  "crmSyncStatus": "queued | synced | unconfirmed"
}
```

### Multi-Instance Production Note
The built-in rate limiter and idempotency cache in `server/handler.ts` are in-memory for portable single-instance and local testing. For horizontally scaled production hosting (e.g., multiple serverless containers), back both checks with a shared store (Redis, Upstash KV or gateway WAF rules).

### HighLevel Connector Notes
Do not send browser requests directly to HighLevel webhooks. Point `FYTER_INTAKE_ENDPOINT_URL` at a verified server-side relay that:
1. Verifies the Bearer token and logs only `requestId` + status.
2. Stores the envelope durably before returning `status: "accepted"`.
3. Maps `crmMappingHint` fields to contact, opportunity, pipeline stage, assigned owner and next action—keeping `solicitationDeadline` separate from internal `followUpDueDate`.
4. Updates `crmSyncStatus` accurately after the CRM API acknowledges receipt.
