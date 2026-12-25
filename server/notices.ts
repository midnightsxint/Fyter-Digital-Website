import { z } from 'zod';
import { Ledger } from './ledger';
import { isApprovedProductionOrigin } from './origin';

// The optional worker has its own credential. It never receives an inquiry body.
export async function dispatchNotice(
  ledger: Ledger,
  id: string,
  operator: string,
  env: NodeJS.ProcessEnv,
  send: typeof fetch = fetch,
  now = Date.now(),
) {
  const address = z.string().email().max(254);
  const from = address.parse(env.FYTER_MAIL_FROM);
  const to = address.parse(env.FYTER_MAIL_TO);
  const endpoint = new URL(env.FYTER_MAIL_URL || '');
  const token = env.FYTER_MAIL_TOKEN;
  if (
    env.FYTER_MAIL_APPROVED !== 'true' ||
    !isApprovedProductionOrigin(endpoint.origin) ||
    endpoint.hostname !== env.FYTER_MAIL_HOST ||
    endpoint.username ||
    endpoint.password ||
    endpoint.search ||
    endpoint.hash ||
    !token ||
    token.length < 24 ||
    /\s/.test(token) ||
    token === env.FYTER_INTAKE_AUTH_TOKEN ||
    token === env.FYTER_WEBHOOK_SIGNING_KEY ||
    !/^fyter_[a-zA-Z0-9_-]{10,80}$/.test(id)
  )
    throw Error('Mail worker not approved');
  const claim = ledger.claimNotice(id, operator, now);
  if (!claim) throw Error('No eligible notice');
  const key = id + ':staff';
  let status: 'accepted' | 'uncertain' | 'failed' | 'retry' = 'uncertain';
  let delay = Number(claim.attempts) === 1 ? 60000 : 300000;
  try {
    const r = await send(endpoint.href, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
        'Idempotency-Key': key,
      },
      body: JSON.stringify({
        from,
        to,
        subject: 'Inquiry awaiting review',
        text: 'Open the private intake queue. Reference ' + id,
      }),
    });
    // The approved gateway must echo the operation key. Only an explicit rejection is safe to retry.
    if (!r.redirected && r.headers.get('Idempotency-Key') === key) {
      if (r.status === 202) status = 'accepted';
      else if (r.status === 429) {
        const after = r.headers.get('Retry-After');
        const ms =
          after === null ? 0 : /^\d{1,7}$/.test(after) ? Number(after) * 1000 : Date.parse(after) - now;
        if (Number.isFinite(ms)) {
          delay = Math.max(delay, ms);
          status = 'retry';
        }
      } else if ([400, 401, 403, 422].includes(r.status)) status = 'failed';
    }
    void r.body?.cancel().catch(() => {});
  } catch {
    /* A timeout may follow acceptance. Reconcile before any repeat. */
  }
  ledger.finishNotice(id, status, now, delay);
  return ledger.notice(id)?.status;
}
