import test from 'node:test';
import assert from 'node:assert/strict';
import { createInquiryHandler, isApprovedProductionOrigin, isIndexingEnabled } from './handler';

test('indexing gate requires both explicit flag and valid non-local HTTPS origin', () => {
  assert.equal(isIndexingEnabled({}), false);
  assert.equal(isIndexingEnabled({ FYTER_ALLOW_INDEXING: 'true' }), false);
  assert.equal(isIndexingEnabled({ FYTER_ALLOW_INDEXING: 'true', FYTER_PUBLIC_ORIGIN: 'http://example.com' }), false);
  assert.equal(isIndexingEnabled({ FYTER_ALLOW_INDEXING: 'true', FYTER_PUBLIC_ORIGIN: 'https://localhost:3000' }), false);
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
