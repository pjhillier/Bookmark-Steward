'use strict';
/* One IndexedDB store per extension/profile. Snapshots are verified before mutations. */
const Store=(()=>{
 async function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open('BookmarkStewardBrowser',1);r.onupgradeneeded=()=>{r.result.createObjectStore('snapshots',{keyPath:'id'});r.result.createObjectStore('meta');};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
 async function request(store,mode,fn){const d=await db();try{return await new Promise((resolve,reject)=>{const tx=d.transaction(store,mode);const r=fn(tx.objectStore(store));tx.oncomplete=()=>resolve(r.result);tx.onabort=tx.onerror=()=>reject(tx.error||r.error||Error('Local storage failed'));});}finally{d.close();}}
 const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('');
 const payload=r=>JSON.stringify({format:r.format,id:r.id,date:r.date,type:r.type,ids:r.ids,before:r.before,tree:r.tree});
 const get=id=>request('snapshots','readonly',s=>s.get(id));
 const all=()=>request('meta','readonly',s=>s.get('history')).then(x=>x||[]);
 async function mark(rec,patch){const info={id:rec.id,date:rec.date,type:rec.type,before:rec.before,target:rec.ids.length,done:0,status:'Prepared',...patch};await request('meta','readwrite',s=>{const r=s.get('history');r.onsuccess=()=>{const hist=(r.result||[]).filter(x=>x.id!==rec.id);hist.unshift(info);s.put(hist,'history');};return r;});return info;}
 // Keep each checkpoint bounded; avoid rewriting the accumulated IDs every batch.
 async function checkpoint(rec,index,patch){
  if(!Number.isSafeInteger(index)||index<0)throw Error('Invalid checkpoint');
  const c={removedIds:patch.removedIds||[],pendingIds:patch.pendingIds||[]};
  await request('meta','readwrite',s=>{const r=s.get('history');r.onsuccess=()=>{const hist=r.result||[],i=hist.findIndex(x=>x.id===rec.id);if(i<0)throw Error('Operation history missing');const old=hist[i];s.put(c,`checkpoint:${rec.id}:${index}`);hist[i]={...old,status:'In progress',done:patch.done,checkpointCount:Math.max(old.checkpointCount||0,index+1)};s.put(hist,'history');};return r;});
 }
 // Only browser-acknowledged removals qualify for automatic recovery. A pending
 // ID is an intent, not evidence of a deletion by this extension.
 async function deletionIds(rec,receipt){
  const allowed=new Set(rec.ids),ids=new Set();
  function consume(removed,pending){if(!Array.isArray(removed)||!Array.isArray(pending))throw Error('Invalid recovery checkpoint.');for(const id of [...removed,...pending])if(!allowed.has(id))throw Error('Unexpected recovery ID.');for(const id of removed)ids.add(id);}
  if(receipt.checkpointCount===undefined){
   if(Array.isArray(receipt.removedIds))consume(receipt.removedIds,receipt.pendingIds??[]);
   else if(receipt.status==='Verified on this browser'&&receipt.done===rec.ids.length&&['Duplicate cleanup','Selected deletion','Bulk empty folders','Replicated folder cleanup','Delete empty folder'].includes(rec.type))consume(rec.ids,[]);
   else throw Error('No acknowledged deletion record. Download the verified backup for manual review.');
   return [...ids];
  }
  if(!Number.isSafeInteger(receipt.checkpointCount)||receipt.checkpointCount<0||receipt.checkpointCount>rec.ids.length)throw Error('Invalid checkpoint count.');
  for(let i=0;i<receipt.checkpointCount;i++){const c=await request('meta','readonly',s=>s.get(`checkpoint:${rec.id}:${i}`));if(!c||!Array.isArray(c.removedIds)||!Array.isArray(c.pendingIds))throw Error('Missing operation checkpoint; download verified backup for manual review.');consume(c.removedIds,c.pendingIds);}
  return [...ids];
 }
 async function backup(tree,type,ids,before){
  const rec={format:'BookmarkStewardBrowser/1',id:crypto.randomUUID(),date:new Date().toISOString(),type,ids,before,tree};rec.hash=await digest(payload(rec));
  const info={id:rec.id,date:rec.date,type:rec.type,before:rec.before,target:ids.length,done:0,status:'Prepared'};
  // Commit the snapshot and its discoverable receipt together. A quota or
  // transaction failure cannot leave a new snapshot without its journal entry.
  const d=await db();try{await new Promise((resolve,reject)=>{const tx=d.transaction(['snapshots','meta'],'readwrite'),m=tx.objectStore('meta'),s=tx.objectStore('snapshots');tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error||Error('Backup transaction failed'));const r=m.get('history');r.onsuccess=()=>{s.put(rec);m.put([info,...(r.result||[])],'history');};});}finally{d.close();}
  const check=await verified(rec.id),receipt=(await all()).find(x=>x.id===rec.id);if(check.hash!==rec.hash||JSON.stringify(check.ids)!==JSON.stringify(ids)||!receipt||receipt.status!=='Prepared'||receipt.target!==ids.length)throw Error('Snapshot or receipt read-back did not match.');return rec;
 }
 async function verified(id){const r=await get(id);if(!r||r.format!=='BookmarkStewardBrowser/1'||await digest(payload(r))!==r.hash)throw Error('Backup missing or corrupted.');return r;}
 const protection=()=>request('meta','readonly',s=>s.get('protected')).then(x=>new Set(x||[]));
 const saveProtection=ids=>request('meta','readwrite',s=>s.put([...ids],'protected'));
 // Explicit retention control. Remove the snapshot, its journal and its bounded
 // checkpoints together. Caller must hold the same exclusive operation lock.
 async function forget(id){const d=await db();try{await new Promise((resolve,reject)=>{const tx=d.transaction(['snapshots','meta'],'readwrite'),m=tx.objectStore('meta'),s=tx.objectStore('snapshots');let reason='';tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(Error(reason||tx.error?.message||'Recovery removal failed'));const r=m.get('history');r.onsuccess=()=>{const hist=r.result||[],item=hist.find(x=>x.id===id);if(!item||!['Verified backup','Verified on this browser','Incomplete / review'].includes(item.status)){reason='Recovery record missing or not finalized. Retention change refused.';tx.abort();return;}s.delete(id);const c=m.openCursor();c.onsuccess=()=>{const cur=c.result;if(cur){if(typeof cur.key==='string'&&cur.key.startsWith('checkpoint:'+id+':'))cur.delete();cur.continue();}else m.put(hist.filter(x=>x.id!==id),'history');};};});}finally{d.close();}if(await get(id)||(await all()).some(x=>x.id===id))throw Error('Recovery removal could not be verified.');}
 return{digest,backup,verified,mark,all,protection,saveProtection,checkpoint,deletionIds,forget};
})();
