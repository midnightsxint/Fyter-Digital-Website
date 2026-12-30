import { createHmac, timingSafeEqual } from 'node:crypto';

export const validSigningKey = (value: string) => /^[a-f0-9]{64}$/i.test(value);
function signature(raw: Buffer, secret: string, time: string) {
  if (!validSigningKey(secret)) throw Error('Invalid webhook key configuration');
  return createHmac('sha256', Buffer.from(secret, 'hex'))
    .update('v1.' + time + '.')
    .update(raw)
    .digest();
}
export function signWebhook(raw: Buffer, secret: string, now = Date.now()) {
  const time = String(Math.floor(now / 1000));
  return {
    'X-FYTER-Timestamp': time,
    'X-FYTER-Signature': 'v1=' + signature(raw, secret, time).toString('hex'),
  };
}
// Receiver helper. Call before JSON parsing. Request-ID reservation is a separate durable step.
export function verifyWebhook(raw: Buffer, headers: Headers, secret: string, now = Date.now()) {
  const time = headers.get('X-FYTER-Timestamp') ?? '';
  const sig = headers.get('X-FYTER-Signature') ?? '';
  if (
    !raw.length ||
    raw.length > 65536 ||
    !/^\d{10}$/.test(time) ||
    !/^v1=[a-f0-9]{64}$/.test(sig) ||
    Math.abs(Math.floor(now / 1000) - Number(time)) > 300 ||
    !timingSafeEqual(signature(raw, secret, time), Buffer.from(sig.slice(3), 'hex'))
  )
    throw Error('Webhook verification failed');
}
