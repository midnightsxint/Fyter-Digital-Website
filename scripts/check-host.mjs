// Exercise the actual packaged scheduler target in a temporary, non-networked fixture.
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const cwd = resolve(process.argv[2]);
const d = mkdtempSync(join(tmpdir(), 'fyter-schedule-'));
const file = join(d, 'ledger.sqlite');
const id = 'fyter_00000000-0000-4000-8000-000000000000';
const gateway = `globalThis.fetch=async(url,init)=>{
  if(url!=='https://mail.example.invalid/send'||init.headers.Authorization!=='Bearer synthetic-review-without-provider'||
     init.headers['Idempotency-Key']!=='${id}:staff'||init.body.includes('Private fixture')||!init.body.includes('${id}'))
    throw Error('gateway contract');
  return new Response(null,{status:202,headers:{'Idempotency-Key':init.headers['Idempotency-Key']}});
}`;
const env = {
  FYTER_LEDGER_PATH: file,
  FYTER_BACKUP_DIR: d,
  FYTER_OPERATORS_APPROVED: 'true',
  FYTER_RETENTION_APPROVED: 'true',
  FYTER_NOTIFY_QUEUE: 'true',
  FYTER_MAIL_APPROVED: 'true',
  CREDENTIALS_DIRECTORY: d,
  FYTER_MAIL_URL: 'https://mail.example.invalid/send',
  FYTER_MAIL_HOST: 'mail.example.invalid',
  FYTER_MAIL_TO: 'staff@example.invalid',
  FYTER_MAIL_FROM: 'test@example.invalid',
};
function run(action, want = 0) {
  const r = spawnSync(
    process.execPath,
    ['--import', 'data:text/javascript,' + encodeURIComponent(gateway), 'reconcile.js', action],
    { cwd, env, encoding: 'utf8' },
  );
  assert.equal(r.status, want, r.stderr);
  assert.doesNotMatch(r.stderr + r.stdout, /Private fixture|fyter_000|synthetic-review/);
  return r.stdout;
}
try {
  run('init');
  const db = new DatabaseSync(file);
  const now = Date.now() - 26 * 3600000;
  db.prepare("INSERT INTO leads(id,created,updated,state,envelope) VALUES(?,?,?,'stored',?)").run(
    id,
    now,
    now,
    JSON.stringify({ routingTarget: 'audit', fields: { name: 'Private fixture' } }),
  );
  db.prepare("INSERT INTO staff_notices VALUES(?,'queued',0,?,?,NULL)").run(id, now, now);
  db.close();
  let r = JSON.parse(run('monitor', 1));
  assert.equal(r.escalations, 1);
  assert.equal(r.freshBackup, false);
  assert.equal(r.notifications, 1);
  run('worker', 1);
  writeFileSync(join(d, 'mail-token'), 'synthetic-review-without-provider', { mode: 0o600 });
  assert.equal(JSON.parse(run('worker')).accepted, 1);
  assert.equal(JSON.parse(run('worker')).accepted, 0);
  assert.match(run('backup'), /Verified snapshot/);
  assert.match(run('expire'), /expired: 0/);
  r = JSON.parse(run('monitor', 1));
  assert.equal(r.notifications, 0);
  assert.equal(r.freshBackup, true);
  assert.equal(r.open, 1);
  assert.equal(r.status, 'degraded');
  console.log(
    'Packaged scheduler passed · missing credential denial, reference-only acceptance, restart suppression, snapshot, retention and continuing overdue escalation.',
  );
} finally {
  rmSync(d, { recursive: true, force: true });
}

const {evaluate}=await import(pathToFileURL(join(cwd,'deployment/flagship/watchdog.mjs')));
const at=Date.now();
const state={
  owners:['practice','relief'],
  heartbeat:{at,event:'fyter.ledger.health',status:'ready',freshBackup:true},
  vault:{at,encrypted:true,digestVerified:true,restoreAt:at,restoreWitnessed:true},
};
assert.equal(evaluate(state,at).action,'healthy');
assert.deepEqual(evaluate({...state,vault:null},at).faults,['vault','restore']);
state.incident={id:'test-case',opened:at+660000};
assert.equal(evaluate(state,at+660000).action,'page_primary');
state.acknowledgment={operator:'practice',id:'unrelated',at:at+670000};
assert.equal(evaluate(state,at+680000).action,'page_primary');
state.acknowledgment.id='test-case';
assert.equal(evaluate(state,at+680000).action,'acknowledged');
assert.equal(evaluate(state,at+1300000).action,'page_backup');
state.acknowledgment={id:'test-case',operator:'relief',at:at+1300000};
assert.equal(evaluate(state,at+1300000).action,'acknowledged');
assert.throws(()=>evaluate({...state,owners:['practice','practice']},at));
console.log('Independent synthetic heartbeat, vault exception, incident-bound acknowledgment and backup escalation passed.');
