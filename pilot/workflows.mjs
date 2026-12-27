// Versioned operator configuration, all data fictional. No resident text or remote dispatch.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const approved = JSON.parse(readFileSync(new URL('./documents.json', import.meta.url), 'utf8'));
export const serviceConfig = Object.freeze({
  version: 'training/1',
  topics: {
    street: ['Street repair', 'works'],
    trail: ['Trail maintenance', 'parks'],
    records: ['Public record inquiry', 'clerk'],
    lighting: ['Path lighting', 'works'],
  },
  places: { library: 'Library', garden: 'Garden', bridge: 'Bridge' },
  transitions: { received: 'assigned', assigned: 'resolved' },
  retention: { id: 'training-30', days: 30 },
});
export const categories = ['Agenda', 'Minutes', 'Guidance', 'Public record'];
export function inspectPDF(name, bytes) {
  const entry = Object.hasOwn(approved, name) && approved[name];
  if (
    !entry ||
    !Buffer.isBuffer(bytes) ||
    bytes.length > 262144 ||
    !bytes.subarray(0, 5).equals(Buffer.from('%PDF-')) ||
    createHash('sha256').update(bytes).digest('hex') !== entry.sha256
  ) {
    throw Object.assign(Error('File withheld. Only the two packaged PDF exercises are approved for review.'), {
      status: 422,
    });
  }
  return { name, text: entry.text, category: entry.category, bytes: bytes.toString('base64') };
}
export function checkDocument(doc) {
  if (doc.bytes || doc.file?.endsWith('.pdf')) {
    const known = inspectPDF(doc.file, Buffer.from(doc.bytes || '', 'base64'));
    if (doc.bytes !== known.bytes || doc.text !== known.text || doc.category !== known.category)
      throw Object.assign(Error('Document alternative or category mismatch.'), { status: 422 });
  } else if (doc.file && !categories.includes(doc.category || 'Public record')) {
    throw Object.assign(Error('Select an approved document category.'), { status: 422 });
  }
}
// Called only after the supported identity provider middleware has validated the token.
// There is deliberately no HTTP route accepting a claims object.
export function mapVerifiedIdentity(assertion, policy, nowSeconds) {
  const { iss, sub, aud, acr, auth_time, exp } = assertion;
  const identity = policy.bindings.find((x) => x.sub === sub && x.issuer === iss && x.enabled === true);
  if (
    !identity ||
    typeof sub !== 'string' ||
    !sub ||
    typeof iss !== 'string' ||
    !iss.startsWith('https://') ||
    !aud ||
    aud !== policy.audience ||
    !acr ||
    !policy.allowedAssurance.includes(acr) ||
    !Number.isSafeInteger(auth_time) ||
    !Number.isSafeInteger(exp) ||
    !Number.isSafeInteger(nowSeconds) ||
    exp <= nowSeconds ||
    auth_time > nowSeconds ||
    nowSeconds - auth_time > 300
  )
    return null;
  return identity.localId;
}
export const integrationRequirements = {
  gis: ['layerId', 'textAlternative', 'outageOwner'],
  permitting: ['systemOfRecord', 'statusMap', 'accessOwner'],
  payments: ['hostedPortal', 'receiptOwner', 'reconciliationOwner'],
  services: ['route', 'receiptOwner', 'retentionOwner'],
};
export function connectorReview(kind, evidence = {}) {
  if (!Object.hasOwn(integrationRequirements, kind)) throw Error('Unknown service');
  return {
    kind,
    enabled: false,
    missing: integrationRequirements[kind].filter(
      (k) => typeof evidence[k] !== 'string' || !evidence[k].trim(),
    ),
  };
}
