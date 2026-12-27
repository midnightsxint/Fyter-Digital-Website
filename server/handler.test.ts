import test from 'node:test';
import assert from 'node:assert/strict';
import { createInquiryHandler, isApprovedProductionOrigin, isIndexingEnabled } from './handler';

test('indexing gate requires both explicit flag and valid non-local HTTPS origin', () => {
  assert.equal(isIndexingEnabled({}), false);
  assert.equal(isIndexingEnabled({ FYTER_ALLOW_INDEXING: 'true' }), false);
  assert.equal(
    isIndexingEnabled({ FYTER_ALLOW_INDEXING: 'true', FYTER_PUBLIC_ORIGIN: 'http://example.com' }),
    false,
  );
  assert.equal(
    isIndexingEnabled({ FYTER_ALLOW_INDEXING: 'true', FYTER_PUBLIC_ORIGIN: 'https://localhost:3000' }),
    false,
  );
  assert.equal(isApprovedProductionOrigin('https://fyter-example.com/'), 'https://fyter-example.com');
  assert.equal(
    isIndexingEnabled({ FYTER_ALLOW_INDEXING: 'true', FYTER_PUBLIC_ORIGIN: 'https://fyter-example.com' }),
    true,
  );
});

test('unconfigured inquiry handler discloses status=false and returns HTTP 503', async () => {
  const handler = createInquiryHandler({ env: {} });
  const statusRes = handler.handleStatus();
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.body.configured, false);

  const postRes = await handler.handlePost({
    method: 'POST',
    path: '/api/inquiries',
    headers: { 'content-type': 'application/json', host: 'localhost:3000', origin: 'http://localhost:3000' },
    body: {
      kind: 'audit',
      name: 'Taylor Brooks',
      email: 'taylor@example.com',
      publicUrl: 'https://example.com',
      sourceRoute: '/audit',
    },
    rawBodyBytes: 200,
    clientIp: '127.0.0.1',
  });
  assert.equal(postRes.status, 503);
});

test('configured inquiry handler validates origin, size, schema, idempotency and durable receipt', async () => {
  let upstreamCalls = 0;
  const mockFetch: typeof fetch = async (_url, init) => {
    upstreamCalls += 1;
    const sent = JSON.parse(String(init?.body)) as { requestId: string };
    return new Response(
      JSON.stringify({
        requestId: sent.requestId,
        status: 'accepted',
        crmSyncStatus: 'queued',
      }),
      { status: 202, headers: { 'Content-Type': 'application/json' } },
    );
  };

  const handler = createInquiryHandler({
    env: {
      FYTER_INTAKE_ENABLED: 'true',
      FYTER_INTAKE_ENDPOINT_URL: 'https://intake.example.com/v1/inquiries',
      FYTER_INTAKE_AUTH_TOKEN: 'test-token-placeholder',
      FYTER_ROUTE_COMMERCIAL: 'comm-queue',
    },
    fetchImpl: mockFetch,
  });

  // Cross-origin blocked
  const corsRes = await handler.handlePost({
    method: 'POST',
    path: '/api/inquiries',
    headers: { 'content-type': 'application/json', host: 'example.com', origin: 'https://evil.example' },
    body: {},
    rawBodyBytes: 2,
    clientIp: '10.0.0.1',
  });
  assert.equal(corsRes.status, 403);

  // Oversized blocked
  const bigRes = await handler.handlePost({
    method: 'POST',
    path: '/api/inquiries',
    headers: { 'content-type': 'application/json', host: 'example.com', origin: 'https://example.com' },
    body: {},
    rawBodyBytes: 64 * 1024,
    clientIp: '10.0.0.1',
  });
  assert.equal(bigRes.status, 413);

  // First valid call hits mock adapter
  const payload = {
    kind: 'commercial_proposal',
    name: 'Alex Morgan',
    business: 'Morgan Heating',
    email: 'alex@example.com',
    service: 'website-design',
    objectives: 'Build clear service pages for our Greenville team.',
    idempotencyKey: 'req_test_idem_001',
    sourceRoute: '/proposal',
  };

  const first = await handler.handlePost({
    method: 'POST',
    path: '/api/inquiries',
    headers: { 'content-type': 'application/json', host: 'example.com', origin: 'https://example.com' },
    body: payload,
    rawBodyBytes: 300,
    clientIp: '10.0.0.2',
  });
  assert.equal(first.status, 201);
  assert.equal(first.body.status, 'accepted');
  assert.equal(upstreamCalls, 1);

  // Retry with same idempotencyKey returns cached receipt without second write
  const second = await handler.handlePost({
    method: 'POST',
    path: '/api/inquiries',
    headers: { 'content-type': 'application/json', host: 'example.com', origin: 'https://example.com' },
    body: payload,
    rawBodyBytes: 300,
    clientIp: '10.0.0.2',
  });
  assert.equal(second.status, 200);
  assert.equal(second.body.requestId, first.body.requestId);
  assert.equal(upstreamCalls, 1);
});

test('generic 200 without matching accepted receipt is rejected as unconfirmed (502)', async () => {
  const badFetch: typeof fetch = async () => new Response('ok', { status: 200 });
  const handler = createInquiryHandler({
    env: {
      FYTER_INTAKE_ENABLED: 'true',
      FYTER_INTAKE_ENDPOINT_URL: 'https://intake.example.com/v1/inquiries',
      FYTER_INTAKE_AUTH_TOKEN: 'test-token-placeholder',
    },
    fetchImpl: badFetch,
  });

  const res = await handler.handlePost({
    method: 'POST',
    path: '/api/inquiries',
    headers: { 'content-type': 'application/json', host: 'example.com', origin: 'https://example.com' },
    body: {
      kind: 'audit',
      name: 'Casey Lin',
      email: 'casey@example.com',
      publicUrl: 'https://example.com',
      sourceRoute: '/audit',
    },
    rawBodyBytes: 180,
    clientIp: '10.0.0.9',
  });
  assert.equal(res.status, 502);
});

import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readIntakeConfigFromEnv } from './intakeAdapter';

const webhook = {
  FYTER_INTAKE_MODE: 'webhook',
  FYTER_INTAKE_ENABLED: 'true',
  FYTER_INTAKE_ENDPOINT_URL: 'https://hooks.example.org/collect',
  FYTER_INTAKE_HOST: 'hooks.example.org',
  FYTER_WEBHOOK_SUCCESS_CODES: '200,202,204',
};
const request = {
  path: '/api/inquiries',
  method: 'POST',
  headers: { host: 'example.org', origin: 'https://example.org', 'content-type': 'application/json' },
  body: {
    name: 'Test Person',
    email: 'test@example.org',
    kind: 'audit',
    publicUrl: 'https://example.org',
    idempotencyKey: 'req_sample_123',
  },
};

test('webhook accepts only configured codes without asserting CRM delivery', async () => {
  for (const code of [200, 202, 204, 201, 302, 401, 500]) {
    let options: RequestInit | undefined;
    const handler = createInquiryHandler({
      env: webhook,
      fetchImpl: async (_, init) => {
        options = init;
        return new Response(code === 204 ? null : 'OK', { status: code });
      },
    });
    const r = await handler.handlePost(request);
    assert.equal(options?.redirect, 'error');
    assert.equal(new Headers(options?.headers).has('authorization'), false);
    assert.equal(new Headers(options?.headers).get('idempotency-key'), r.body.requestId);
    if ([200, 202, 204].includes(code)) {
      assert.equal(r.status, 201);
      assert.equal(r.body.crmSyncStatus, 'unconfirmed');
    } else assert.equal(r.status, 502);
  }
});

test('relay rejects wrong IDs, invalid statuses and malformed receipts', async () => {
  for (const data of [{ requestId: 'other', status: 'accepted' }, { status: 'OK' }, null]) {
    const handler = createInquiryHandler({
      env: { ...webhook, FYTER_INTAKE_MODE: 'relay', FYTER_INTAKE_AUTH_TOKEN: 'fixture' },
      fetchImpl: async () => Response.json(data),
    });
    assert.equal((await handler.handlePost(request)).status, 502);
  }
});

test('rejects missing approval, unsafe destinations and invalid configuration', () => {
  for (const url of [
    'http://hooks.example.org',
    'https://u:p@hooks.example.org',
    'https://127.0.0.1',
    'https://localhost',
    'https://unapproved.example.org',
    'https://hooks.example.org:8443',
  ]) {
    assert.equal(readIntakeConfigFromEnv({ ...webhook, FYTER_INTAKE_ENDPOINT_URL: url }).enabled, false);
  }
  for (const fields of [
    { FYTER_INTAKE_HOST: '' },
    { FYTER_INTAKE_MODE: 'relay' },
    { FYTER_INTAKE_MODE: 'other' },
    { FYTER_WEBHOOK_SUCCESS_CODES: '500' },
  ]) {
    assert.equal(readIntakeConfigFromEnv({ ...webhook, ...fields }).enabled, false);
  }
});

test('origin, schema, JSON type, honeypot and rate checks run before dispatch', async () => {
  let calls = 0;
  const h = createInquiryHandler({
    env: { ...webhook, FYTER_RATE_LIMIT_MAX: '2' },
    fetchImpl: async () => {
      calls++;
      return new Response();
    },
  });
  for (const origin of ['', 'null', 'https://other.example']) {
    assert.equal(
      (
        await h.handlePost({
          ...request,
          headers: { ...request.headers, origin, 'x-forwarded-host': 'other.example' },
        })
      ).status,
      403,
    );
  }
  assert.equal(
    (await h.handlePost({ ...request, headers: { ...request.headers, 'content-type': 'text/plain' } })).status,
    415,
  );
  for (const body of [{}, { ...request.body, websiteTrap: 'bot' }])
    assert.equal((await h.handlePost({ ...request, body })).status, 422);
  assert.equal((await h.handlePost(request)).status, 429);
  assert.equal(calls, 0);
});

test('timeout remains reviewable without blind resend, including concurrent submissions', async () => {
  let calls = 0;
  const h = createInquiryHandler({
    config: { ...readIntakeConfigFromEnv(webhook), timeoutMs: 20 },
    fetchImpl: async (_, init) => {
      calls++;
      return new Promise((_, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('abort'))));
    },
  });
  const first = h.handlePost(request);
  const duplicate = await h.handlePost(request);
  assert.equal(duplicate.status, 409);
  const res = await first;
  assert.equal(res.status, 502);
  assert.equal(res.body.requestId, duplicate.body.requestId);
  assert.equal((await h.handlePost(request)).status, 409);
  assert.equal(calls, 1);
});

test('same attempt survives handler recreation and cannot be rebound', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'fyter-test-'));
  try {
    let calls = 0;
    const start = () =>
      createInquiryHandler({
        env: { ...webhook, FYTER_LEDGER_PATH: join(dir, 'test.db') },
        fetchImpl: async () => {
          calls++;
          return new Response('ok');
        },
      });
    const first = await start().handlePost(request);
    const restarted = start();
    const retry = await restarted.handlePost(request);
    assert.equal(first.status, 201);
    assert.equal(retry.status, 200);
    assert.equal(first.body.requestId, retry.body.requestId);
    assert.equal(
      (await restarted.handlePost({ ...request, body: { ...request.body, name: 'Someone else' } })).status,
      409,
    );
    assert.equal(calls, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

import { Ledger } from './ledger';
import { buildIntakeEnvelope } from './intakeAdapter';
import { inquiryPayloadSchema } from '../src/shared/inquirySchema';

test('stale recovery and exclusive retry cannot silently expire unresolved work', () => {
  const ledger = new Ledger();
  try {
    const payload = inquiryPayloadSchema.parse(request.body);
    const entry = buildIntakeEnvelope(payload, readIntakeConfigFromEnv(webhook));
    const now = Date.now();
    assert.equal(ledger.reserve(payload, entry, now), null);
    assert.equal(ledger.recover(entry.requestId, now), 0);
    assert.equal(ledger.recover(entry.requestId, now + 400000), 1);
    assert.equal(ledger.claim(entry.requestId, 'op'), null);
    assert.equal(ledger.failed(entry.requestId,'op'),1);
    assert.equal(ledger.claim(entry.requestId, 'op', now + 400000)?.requestId, entry.requestId);
    assert.equal(ledger.recover(entry.requestId, now + 400001), 0);
    assert.equal(ledger.claim(entry.requestId, 'op'), null);
    assert.equal(ledger.outstanding().length, 1);
    ledger.purge(now + 8 * 86400000);
    assert.equal(ledger.outstanding().length, 1);
  } finally {
    ledger.close();
  }
});
