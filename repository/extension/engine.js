'use strict';
/* Browser-independent analysis. Adapted from the v0.9.7.4/5 connector retention model.
   Real browser IDs and storage metadata remain authoritative. */
(function(root){
 const stamp=(v,now=Date.now())=>typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=now+86400000?v:0;
 const key=(...v)=>JSON.stringify(v);
 function inventory(tree,protectedIds=new Set(),now=Date.now()){
  if(!Array.isArray(tree))throw Error('Invalid bookmark tree');
  const rows=[],folders=[],byId=new Map(),stack=tree.slice().reverse().map(n=>({n,path:'',locked:false,inherited:false,depth:0,expectedParent:''}));
  while(stack.length){const {n,path,locked,inherited,depth,expectedParent}=stack.pop();if(!n||typeof n.id!=='string'||byId.has(n.id))throw Error('Invalid or repeated browser node ID');
   if((n.parentId??'')!==expectedParent||(n.children!==undefined&&!Array.isArray(n.children))||(typeof n.url==='string'&&n.children?.length))throw Error('Invalid bookmark hierarchy or parent relationship');
   const managed=locked||!!n.unmodifiable||n.folderType==='managed';const isURL=typeof n.url==='string';
   const r={id:n.id,parent:n.parentId??'',title:n.title||'',url:isURL?n.url:null,path,scope:typeof n.syncing==='boolean'?n.syncing:null,managed,protected:inherited||protectedIds.has(n.id),directProtected:protectedIds.has(n.id),permanent:!isURL&&(depth<=1||!!n.folderType),added:stamp(n.dateAdded,now),used:stamp(n.dateLastUsed,now),index:Number.isInteger(n.index)?n.index:0};
   byId.set(r.id,r);if(isURL)rows.push(r);else{folders.push(r);const sub=depth===0?path:(path?path+' / ':'')+r.title;const children=n.children||[];for(let i=children.length-1;i>=0;i--)stack.push({n:children[i],path:sub,locked:managed,inherited:r.protected,depth:depth+1,expectedParent:r.id});}
  }
  return {rows,folders,byId};
 }
 function scopeKey(r,sameFolder=false){return key(r.scope===null?'unknown-parent:'+r.parent:r.scope,r.url,sameFolder?r.parent:'');}
 function retention(a,b){return (b.used-a.used)||((a.added||Infinity)-(b.added||Infinity))||a.id.localeCompare(b.id);}
 function duplicates(inv,{sameFolder=false,min=2}={}){
  if(!Number.isSafeInteger(min)||min<2)throw Error('Minimum copies must be at least 2.');
  const map=new Map(),groups=[],removals=[];let skipped=0,unrecoverable=0,account=0,unknown=0;
  for(const r of inv.rows){if(r.managed||!r.url){skipped++;continue;}if(!safeWeb(r.url)||!recoveryParentCompatible(inv,r)){unrecoverable++;continue;}const k=scopeKey(r,sameFolder);if(!map.has(k))map.set(k,[]);map.get(k).push(r);}
  for(const group of map.values()){if(group.length<min)continue;const keep=group.filter(r=>r.protected);if(!keep.length){let best=group[0];for(const r of group)if(retention(r,best)<0)best=r;keep.push(best);}const retain=new Set(keep.map(r=>r.id));let count=0;
   for(const row of group){if(retain.has(row.id))continue;removals.push({row,keeper:keep[0],groupKey:scopeKey(keep[0],sameFolder)});count++;if(row.scope===true)account++;if(row.scope===null)unknown++;}
   if(count)groups.push({key:scopeKey(keep[0],sameFolder),url:keep[0].url,title:keep[0].title,scope:keep[0].scope,path:keep[0].path,copies:group.length,keep:keep.length,remove:count});
  }
  groups.sort((a,b)=>b.remove-a.remove||a.url.localeCompare(b.url));return{groups,removals,account,unknown,skipped,unrecoverable,before:inv.rows.length,after:inv.rows.length-removals.length};
 }
 function cutoff(years,now=Date.now()){const d=new Date(now);const day=d.getDate();d.setDate(1);d.setFullYear(d.getFullYear()-years);const max=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,max));return +d;}
 function privacy(r){const out=[];try{const u=new URL(r.url);if(u.protocol==='http:')out.push('HTTP');if(u.username||u.password)out.push('Embedded credentials');if([...u.searchParams.keys()].some(k=>/^utm_|^(fbclid|gclid|msclkid|dclid)$/i.test(k)))out.push('Tracking parameter');if(!['http:','https:'].includes(u.protocol))out.push('Non-web URL');}catch{out.push('Invalid URL');}return out;}
 function safeWeb(url){try{const u=new URL(url);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}}
 function recoveryParentCompatible(inv,r){const p=inv.byId.get(r.parent);return !!p&&p.url===null&&!p.managed&&p.scope===r.scope;}
 function matches(r,{q='',folder='',sub=true,filter='all',years=2}={},inv){const terms=q.toLowerCase().trim().split(/\s+/).filter(Boolean);const hay=[r.title,r.url,r.path].join(' ').toLowerCase();if(terms.some(t=>!hay.includes(t)))return false;if(folder){let p=r.parent;while(p&&p!==folder&&sub)p=inv.byId.get(p)?.parent||'';if(p!==folder)return false;}
  if(filter==='inactive')return !!r.used&&r.used<cutoff(years);if(filter==='old')return !!r.added&&r.added<cutoff(years);if(filter==='unknown')return !r.used;if(filter==='privacy')return privacy(r).length>0;if(filter==='protected')return r.protected;return true;}
 function signature(inv){return JSON.stringify([...inv.byId.values()].map(r=>[r.id,r.parent,r.title,r.url,r.scope,r.managed,r.permanent,r.protected,r.directProtected,r.index]));}
 function sameNode(a,r){return a&&String(a.id)===r.id&&(a.parentId??'')===r.parent&&(a.title||'')===r.title&&(typeof a.url==='string'?a.url:null)===r.url&&(typeof a.syncing==='boolean'?a.syncing:null)===r.scope&&!a.unmodifiable;}
 function verifyDeletion(before,after,removedIds){const removed=new Set(removedIds);let unexpected=0,remaining=0;for(const r of before.byId.values()){const a=after.byId.get(r.id);if(removed.has(r.id)){if(a)remaining++;}else if(!a||a.parent!==r.parent||a.title!==r.title||a.url!==r.url||a.scope!==r.scope||a.managed!==r.managed)unexpected++;}for(const r of after.byId.values())if(!before.byId.has(r.id))unexpected++;return {ok:!remaining&&!unexpected,remaining,unexpected};}
 function restoreCandidates(original,current,ids){const count=new Map(),origCount=new Map();const k=r=>key(r.parent,r.title,r.url,r.scope);for(const r of current.rows)count.set(k(r),(count.get(k(r))||0)+1);for(const r of original.rows)origCount.set(k(r),(origCount.get(k(r))||0)+1);const candidates=[],skipped=[];for(const id of ids){const r=original.byId.get(id);if(!r||r.url===null||current.byId.has(id))continue;if(r.managed||r.protected||!recoveryParentCompatible(original,r)){skipped.push(id);continue;}const p=current.byId.get(r.parent),oldp=original.byId.get(r.parent);if(!p||!oldp||p.url!==null||p.managed||p.protected||p.scope!==oldp.scope||p.title!==oldp.title||p.parent!==oldp.parent||p.scope!==r.scope||!safeWeb(r.url)){skipped.push(id);continue;}const K=k(r);if((count.get(K)||0)>=(origCount.get(K)||0))continue;count.set(K,(count.get(K)||0)+1);candidates.push(r);}return{candidates,skipped};}
 // Bounded waves: no new wave after stop/error; all issued requests settle.
 async function removeWave(items,remove,shouldStop,limit=4){
  if(![1,4,8].includes(limit))throw Error('Invalid cleanup speed');
  const removed=[];let error='';
  for(let i=0;i<items.length;i+=limit){if(shouldStop())break;
   const wave=items.slice(i,i+limit);const settled=await Promise.allSettled(wave.map(x=>Promise.resolve().then(()=>remove(x))));
   for(let j=0;j<settled.length;j++){const r=settled[j];if(r.status==='fulfilled')removed.push(wave[j].row.id);else if(!error)error=String(r.reason?.message||r.reason);}
   if(error)break;
  }return {removed,error};
 }
 // Exact ordered subtree identity by interned child signatures. Review only;
 // equality is not permission to remove a folder or its descendants.
 function replicatedFolders(tree){const intern=new Map(),groups=new Map(),stack=tree.map(n=>[n,false]),ids=new Map();
  while(stack.length){const [n,done]=stack.pop();if(!done){stack.push([n,true]);for(const c of n.children||[])stack.push([c,false]);continue;}
   const scope=typeof n.syncing==='boolean'?n.syncing:null;
   const sig=key(n.title||'',n.url??null,scope,n.unmodifiable||null,n.folderType||null,(n.children||[]).map(c=>ids.get(c.id)));
   if(!intern.has(sig))intern.set(sig,intern.size+1);const id=intern.get(sig);ids.set(n.id,id);
   if(n.url===undefined&&n.parentId&&n.parentId!=='0'&&!n.folderType&&(n.children||[]).length){if(!groups.has(id))groups.set(id,[]);groups.get(id).push(n.id);}
  }return [...groups.values()].filter(g=>g.length>1).sort((a,b)=>b.length-a.length);
 }
 // Build once per scan; physical IDs distinguish identically named folders.
 function folderIndex(inv){const children=new Map();for(const r of inv.byId.values()){if(!children.has(r.parent))children.set(r.parent,[]);children.get(r.parent).push(r);}return children;}
 function folderInfo(inv,id,children=folderIndex(inv)){const root=inv.byId.get(id);if(!root||root.url!==null)return null;const stack=[...(children.get(id)||[])];let bookmarks=0,folders=0,restricted=false,scopes=new Set([root.scope]);while(stack.length){const r=stack.pop();if(r.managed||r.protected||r.permanent)restricted=true;scopes.add(r.scope);if(r.url===null){folders++;for(const c of children.get(r.id)||[])stack.push(c);}else bookmarks++;}return {root,bookmarks,folders,restricted,scopes};}
 function folderMoveAllowed(inv,id,destId,children){const f=folderInfo(inv,id,children),d=inv.byId.get(destId);if(!f||!d||d.url!==null||!d.parent||d.managed||d.protected||f.root.managed||f.root.protected||f.root.permanent||f.restricted||f.scopes.size!==1||f.root.scope===null||d.scope!==f.root.scope)return false;for(let p=d;p;p=inv.byId.get(p.parent)){if(p.id===id)return false;}return true;}
 function emptyFolderAllowed(inv,id,children){const f=folderInfo(inv,id,children);return !!f&&!f.bookmarks&&!f.folders&&structuralEligible(inv,id,children||folderIndex(inv));}
 function verifyFolderChange(before,after,id,changes){if(before.byId.size!==after.byId.size)return false;for(const r of before.byId.values()){const a=after.byId.get(r.id);if(!a||a.parent!==(r.id===id&&changes.parent!==undefined?changes.parent:r.parent)||a.title!==(r.id===id&&changes.title!==undefined?changes.title:r.title)||a.url!==r.url||a.scope!==r.scope||a.managed!==r.managed||a.protected!==r.protected)return false;}return true;}
 // Structural maintenance is deliberately restricted to known, uniform storage scopes.
 function subtree(inv,id,children=folderIndex(inv)){const out=[],stack=[inv.byId.get(id)];while(stack.length){const r=stack.pop();if(!r)throw Error('Missing folder node');out.push(r);if(r.url===null)for(const c of (children.get(r.id)||[]).slice().reverse())stack.push(c);}return out;}
 function structuralEligible(inv,id,children=folderIndex(inv),requireWeb=true){const r=inv.byId.get(id),p=inv.byId.get(r?.parent);return !!r&&r.url===null&&!!p&&p.url===null&&!p.managed&&!p.protected&&r.scope!==null&&p.scope===r.scope&&subtree(inv,id,children).every(n=>!n.managed&&!n.protected&&!n.permanent&&n.scope===r.scope&&(!requireWeb||n.url===null||safeWeb(n.url)));}
 function folderPlan(inv,mode){if(!['empty','replicated'].includes(mode))throw Error('Unknown folder operation');const children=folderIndex(inv),ordered=subtree(inv,inv.folders.find(r=>!r.parent)?.id,children),meta=new Map(),intern=new Map();
  for(let i=ordered.length-1;i>=0;i--){const r=ordered[i],kids=children.get(r.id)||[],parts=kids.map(c=>meta.get(c.id));const k=key(r.title,r.url,r.scope,parts.map(c=>c.sig));if(!intern.has(k))intern.set(k,intern.size+1);meta.set(r.id,{sig:intern.get(k),bookmarks:(r.url!==null?1:0)+parts.reduce((a,c)=>a+c.bookmarks,0),nodes:1+parts.reduce((a,c)=>a+c.nodes,0),safe:!r.managed&&!r.protected&&!r.permanent&&r.scope!==null&&(r.url===null||safeWeb(r.url))&&parts.every((c,i)=>c.safe&&kids[i].scope===r.scope)});}
  const actions=[],blocked=new Set();for(const r of ordered){if(r.url!==null)continue;if(blocked.has(r.parent)){blocked.add(r.id);continue;}const m=meta.get(r.id),p=inv.byId.get(r.parent);if(!m.safe||!p||p.scope!==r.scope||p.managed||p.protected)continue;if(mode==='empty'&&!m.bookmarks){actions.push({id:r.id,keeper:null,nodes:m.nodes,bookmarks:0});blocked.add(r.id);}}
  if(mode==='replicated'){const groups=new Map();for(const r of ordered){if(r.url!==null||!r.parent||!meta.get(r.id).bookmarks)continue;const k=key(r.parent,meta.get(r.id).sig);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
   // Top-down order; neither retained nor removed tree participates in nested groups.
   for(const g of groups.values()){if(g.length<2||g.some(r=>{for(let p=r;p;p=inv.byId.get(p.parent))if(blocked.has(p.id))return true;return false;}))continue;if(g.some(r=>!meta.get(r.id).safe))continue;const keep=g[0];const p=inv.byId.get(keep.parent);if(!p||p.scope!==keep.scope||keep.scope===null||p.managed||p.protected||keep.managed)continue;const candidates=g.filter(r=>r!==keep&&meta.get(r.id).safe);if(!candidates.length)continue;for(const r of [keep,...candidates])blocked.add(r.id);for(const r of candidates){const m=meta.get(r.id);actions.push({id:r.id,keeper:keep.id,nodes:m.nodes,bookmarks:m.bookmarks});}}
  }return actions;}
 function structuralShape(inv,id,children=folderIndex(inv)){return JSON.stringify(subtree(inv,id,children).map(r=>[r.title,r.url,r.scope,(children.get(r.id)||[]).length]));}
 function mergePlan(inv,id,dest){if(!folderMoveAllowed(inv,id,dest)||!structuralEligible(inv,id,folderIndex(inv),false))throw Error('Folder merge is not eligible. Choose a writable destination in the same known storage scope.');return (folderIndex(inv).get(id)||[]).map(r=>r.id);}
 function verifyMerge(before,after,id,dest,children){const moved=new Set(children);if(after.byId.size!==before.byId.size-1||after.byId.has(id))return false;for(const r of before.byId.values()){if(r.id===id)continue;const a=after.byId.get(r.id);if(!a||a.parent!==(moved.has(r.id)?dest:r.parent)||a.title!==r.title||a.url!==r.url||a.scope!==r.scope||a.managed!==r.managed||a.protected!==r.protected)return false;}return true;}
 function hierarchyRestorePlan(old,current,ids){const roots=[],children=folderIndex(old),currentChildren=folderIndex(current);for(const id of ids){const r=old.byId.get(id);if(!r)continue;if(current.byId.has(id)){if(subtree(old,id,children).some(n=>!current.byId.has(n.id)))throw Error('A planned tree is only partially present; manual recovery required.');continue;}if(!structuralEligible(old,id,children))throw Error('Backup contains an unsupported hierarchy.');const p=current.byId.get(r.parent),op=old.byId.get(r.parent);if(!p||!op||p.url!==null||p.managed||p.protected||p.title!==op.title||p.parent!==op.parent||p.scope!==r.scope)throw Error('Original parent changed or missing.');const nodes=subtree(old,id,children);if(nodes.some(n=>current.byId.has(n.id)))throw Error('Some original descendants still exist; manual recovery required.');if((currentChildren.get(r.parent)||[]).some(n=>n.url===null&&n.title===r.title&&!old.byId.has(n.id)))throw Error('Possible previously restored folder exists. Review backup manually.');roots.push({root:r,nodes});}return roots;}
 const api={recoveryParentCompatible,subtree,structuralEligible,folderPlan,structuralShape,mergePlan,verifyMerge,hierarchyRestorePlan,folderIndex,folderInfo,folderMoveAllowed,emptyFolderAllowed,verifyFolderChange,inventory,duplicates,cutoff,privacy,safeWeb,matches,signature,sameNode,verifyDeletion,restoreCandidates,removeWave,replicatedFolders};if(typeof module!=='undefined')module.exports=api;else root.Engine=api;
})(globalThis);
