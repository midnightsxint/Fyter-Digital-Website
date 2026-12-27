// Run on an independent monitor behind an authenticated journal and paging adapter.
// Feed latest evidence from trusted sources. No credentials, recipient data or contact fields.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const minute=60000;
export function evaluate({heartbeat, vault, incident, acknowledgment, owners}, now=Date.now()){
  if (!Array.isArray(owners) || owners.length!==2 || owners[0]===owners[1] ||
    !owners.every(x=>typeof x==='string' && /^[a-z][a-z0-9_-]{0,31}$/.test(x))) throw Error('Two approved owners required');
  const fresh=(at,minutes)=>Number.isSafeInteger(at) && at<=now && at>=now-minutes*minute;
  const faults=[];
  if(!fresh(heartbeat?.at,10)||heartbeat?.event!=='fyter.ledger.health') faults.push('heartbeat');
  else if(heartbeat.status!=='ready'||heartbeat.freshBackup!==true) faults.push('queue');
  const vaultOK=fresh(vault?.at,480)&&vault?.encrypted===true&&vault?.digestVerified===true;
  if(!vaultOK) faults.push('vault');
  const recoveryOK=fresh(vault?.restoreAt,90*1440)&&vault?.restoreWitnessed===true;
  if(!recoveryOK) faults.push('restore');
  if(!faults.length) return {action:'healthy',faults};
  const tracked=typeof incident?.id==='string'&&/^[a-zA-Z0-9-]{4,80}$/.test(incident.id)&&
    Number.isSafeInteger(incident.opened)&&incident.opened>0&&incident.opened<=now;
  const backup=tracked&&now-incident.opened>=10*minute;
  const owner=owners[Number(backup)];
  const accepted=tracked && acknowledgment?.id===incident.id && acknowledgment?.operator===owner &&
    acknowledgment.at>=incident.opened+(backup?10*minute:0) && fresh(acknowledgment.at,10);
  // Acknowledgment suppresses a page for this interval. It never clears a fault.
  return {action:accepted?'acknowledged':backup?'page_backup':'page_primary',faults};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const result=evaluate(JSON.parse(readFileSync(0,'utf8')));
    console.log(JSON.stringify(result));
    if(result.action!=='healthy') process.exitCode=1;
  }catch{
    console.error('Invalid monitor evidence. Escalate independently.');
    process.exitCode=2;
  }
}
