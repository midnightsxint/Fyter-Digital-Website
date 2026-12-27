import { z } from 'zod';
import { readFileSync, writeFileSync } from 'node:fs';
const ref = (prefix) => z.string().regex(new RegExp('^' + prefix + '-[A-Z0-9-]+$'));
const task = z.strictObject({
  version: z.literal('fyter.handoff/1'),
  evidenceScope: z
    .enum(['supplied', 'local_synthetic', 'hosted_synthetic', 'independent', 'production'])
    .optional(),
  evidenceDate: z.iso.date().optional(),
  artifactDigest: z
    .string()
    .regex(/^[0-9a-f]{64}$/)
    .optional(),
  taskId: ref('TASK'),
  revision: z.number().int().positive(),
  updatedAt: z.iso.datetime(),
  opportunityId: ref('OPP').nullable(),
  clientId: ref('CLI').nullable(),
  projectId: ref('PRJ').nullable(),
  contractId: ref('CTR').nullable(),
  requirementIds: z.array(ref('REQ')).nonempty(),
  sourceIds: z.array(ref('SRC')).nonempty(),
  evidenceIds: z.array(ref('EV')),
  status: z.enum(['open', 'assigned', 'in_review', 'blocked', 'done']),
  approval: z.enum(['pending', 'approved', 'rejected']),
  owner: z.string().min(1).nullable(),
  reviewer: z.string().min(1).nullable(),
  nextAction: z.string().min(1),
});
const base = 'docs/intelligence/';
const schema = JSON.stringify(z.toJSONSchema(task), null, 2) + '\n';
if (process.argv.includes('--schema')) writeFileSync(base + 'handoff.schema.json', schema);
if (schema !== readFileSync(base + 'handoff.schema.json', 'utf8')) throw Error('Schema drift');
const input = process.argv[2]?.endsWith('.json') ? process.argv[2] : base + 'example-handoff.json';
const row = task.parse(JSON.parse(readFileSync(input, 'utf8')));
if (row.evidenceScope && (!row.evidenceDate || !row.evidenceIds.length))
  throw Error('Scope needs a date and evidence');
if (row.evidenceScope === 'supplied' && row.status === 'done')
  throw Error('Supplied claims require verification');
if (row.status === 'done' || row.approval !== 'pending') {
  if (!row.reviewer || !row.evidenceIds.length) throw Error('Human review evidence required');
}
if (row.status === 'done' && row.approval !== 'approved') throw Error('Unapproved work');
if (['assigned', 'in_review', 'done'].includes(row.status) && !row.owner) throw Error('Missing owner');
console.log('Handoff shape validated. Authorization requires human verification.');
