import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyInquiryHttpResponse,
  isValidAttemptId,
  isValidReceipt,
  parseDeliveryMode,
  restoreAttemptId,
  restoreSavedReceipt,
} from './inquiryDeliveryState';

test('parseDeliveryMode enforces directOnly precedence and explicit configured+ready', () => {
  assert.equal(parseDeliveryMode({ directOnly: true, configured: true, ready: true }), 'direct');
  assert.equal(parseDeliveryMode({ configured: true, ready: true }), 'configured');
  assert.equal(parseDeliveryMode({ configured: true, ready: false }), 'unavailable');
  assert.equal(parseDeliveryMode({ configured: true }), 'unavailable');
  assert.equal(parseDeliveryMode({ configured: false, ready: true }), 'unavailable');
  assert.equal(parseDeliveryMode(null), 'unavailable');
  assert.equal(parseDeliveryMode('production'), 'unavailable');
});

test('isValidReceipt rejects malformed 2xx payloads and accepts contract receipts', () => {
  assert.equal(
    isValidReceipt({
      requestId: 'fyter_12345678-1234-1234-1234-123456789abc',
      status: 'accepted',
      crmSyncStatus: 'unconfirmed',
      capture: 'first-party',
    }),
    true,
  );
  assert.equal(
    isValidReceipt({ requestId: 'fyter_12345678', status: 'accepted', crmSyncStatus: 'queued' }),
    true,
  );
  assert.equal(isValidReceipt({ requestId: 'bad', status: 'accepted', crmSyncStatus: 'queued' }), false);
  assert.equal(isValidReceipt({ requestId: 'fyter_12345678', status: 'ok', crmSyncStatus: 'queued' }), false);
  assert.equal(isValidReceipt({ requestId: 'fyter_12345678', status: 'accepted' }), false);
  assert.equal(isValidReceipt(null), false);
});

test('classifyInquiryHttpResponse covers accepted, malformed 2xx, 429, 409, 502, 503, and 422', () => {
  const accepted = classifyInquiryHttpResponse(201, {
    requestId: 'fyter_12345678-1234-1234-1234-123456789abc',
    status: 'accepted',
    crmSyncStatus: 'queued',
  });
  assert.equal(accepted.kind, 'accepted');
  assert.equal(accepted.message, 'Request received for processing.');

  const malformed = classifyInquiryHttpResponse(200, { ok: true });
  assert.equal(malformed.kind, 'timeout');

  assert.equal(classifyInquiryHttpResponse(429, {}).kind, 'rate_limited');

  const pending = classifyInquiryHttpResponse(409, { requestId: 'fyter_pending_123' });
  assert.equal(pending.kind, 'timeout');
  assert.match(pending.message, /fyter_pending_123/);

  const conflict = classifyInquiryHttpResponse(409, {});
  assert.equal(conflict.kind, 'conflict');

  const badGatewayWithRef = classifyInquiryHttpResponse(502, { requestId: 'fyter_ref_45678' });
  assert.equal(badGatewayWithRef.kind, 'timeout');
  assert.match(badGatewayWithRef.message, /fyter_ref_45678/);

  assert.equal(classifyInquiryHttpResponse(503, {}).kind, 'unavailable');

  const invalid = classifyInquiryHttpResponse(422, { fieldErrors: { email: 'Enter a valid email address.' } });
  assert.equal(invalid.kind, 'validation_error');
  if (invalid.kind === 'validation_error') {
    assert.equal(invalid.fieldErrors.email, 'Enter a valid email address.');
  }

  assert.equal(classifyInquiryHttpResponse(500, {}).kind, 'timeout');
});

test('history restoration validates opaque attempt and receipt references per route', () => {
  const attempt = 'req_12345678-1234-1234-1234-123456789abc';
  assert.equal(isValidAttemptId(attempt), true);
  assert.equal(restoreAttemptId({ path: '/proposal', id: attempt }, '/proposal'), attempt);
  assert.equal(restoreAttemptId({ path: '/contact', id: attempt }, '/proposal'), null);
  assert.equal(restoreAttemptId({ path: '/proposal', id: 'bad' }, '/proposal'), null);

  const rid = 'fyter_12345678-1234-1234-1234-123456789abc';
  assert.deepEqual(restoreSavedReceipt({ path: '/proposal?division=commercial', id: rid, local: true }, '/proposal?division=commercial'), {
    status: 'accepted',
    requestId: rid,
    crmSyncStatus: 'unconfirmed',
    capture: 'first-party',
  });
  assert.equal(restoreSavedReceipt({ path: '/contact', id: rid }, '/proposal'), null);
});
