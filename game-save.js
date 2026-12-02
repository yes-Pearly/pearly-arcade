/* Per-game first-party storage and automatic recovery snapshots. MIT. */
(() => {
 'use strict';
 const id=document.currentScript.dataset.game,prefix='pearly-game:'+id+':';
 if(!/^[a-z0-9-]{1,60}$/.test(id))return;
 const later=window.setTimeout.bind(window),nativeIDB=window.indexedDB,openDB=nativeIDB?.open.bind(nativeIDB),memory=new Map();let storage=null,available=true,timer;
 try{storage=window.localStorage;storage.setItem(prefix+'__test','1');storage.removeItem(prefix+'__test');}catch(_){storage=null;available=false;}
 const keys=()=>storage?Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(k=>k?.startsWith(prefix)).map(k=>k.slice(prefix.length)):[...memory.keys()];
 const read=k=>storage?storage.getItem(prefix+k):memory.get(k)??null;
 const tell=(type,data={})=>{if(parent!==window)parent.postMessage({type:'pearly:'+type,id,...data},location.origin);};
 function snapshot(){const values={};for(const k of keys())values[k]=read(k);return values;}
 function backup(){timer=null;const values=snapshot(),at=Date.now();tell('saved',{at,available});if(!openDB||JSON.stringify(values).length>4*1024*1024)return;
  try{const req=openDB('pearly-save-backups',1);req.onupgradeneeded=()=>req.result.createObjectStore('snapshots');req.onsuccess=()=>{const db=req.result,t=db.transaction('snapshots','readwrite'),s=t.objectStore('snapshots'),old=s.get(id);old.onsuccess=()=>{if(old.result)s.put(old.result,id+':previous');s.put({format:1,id,at,values},id);};t.oncomplete=t.onerror=t.onabort=()=>db.close();};}catch(_){}
 }
 function changed(){if(timer)return;timer=later(backup,200);}
 const api={getItem:k=>read(String(k)),setItem(k,v){k=String(k);v=String(v);if(storage)storage.setItem(prefix+k,v);else memory.set(k,v);changed();},removeItem(k){k=String(k);if(storage)storage.removeItem(prefix+k);else memory.delete(k);changed();},clear(){for(const k of keys()){if(storage)storage.removeItem(prefix+k);else memory.delete(k);}changed();},key:i=>keys()[Number(i)]??null};
 const scoped=new Proxy({}, {get(_,k){if(k==='length')return keys().length;if(k===Symbol.toStringTag)return'Storage';if(k in api)return api[k];if(typeof k==='string'&&k.startsWith('pearly-'))return storage?.getItem(k)??null;return typeof k==='string'?read(k):undefined;},set(_,k,v){api.setItem(k,v);return true;},deleteProperty(_,k){api.removeItem(k);return true;},ownKeys:keys,getOwnPropertyDescriptor:(_,k)=>keys().includes(k)?{configurable:true,enumerable:true,writable:true,value:read(k)}:undefined});
 try{Object.defineProperty(window,'localStorage',{configurable:true,get:()=>scoped});}catch(_){available=false;}
 // IDBFS/PlayerPrefs stay on the same origin and have a stable name per game.
 if(nativeIDB){const remove=nativeIDB.deleteDatabase.bind(nativeIDB);try{nativeIDB.open=(name,version)=>{const full=prefix+name;if(!/(cache|webpack)/i.test(name))try{const key='pearly-progress-db:'+id,list=JSON.parse(storage?.getItem(key)||'[]');if(!list.includes(full)){list.push(full);storage?.setItem(key,JSON.stringify(list));}}catch(_){}return version===undefined?openDB(full):openDB(full,version);};nativeIDB.deleteDatabase=name=>remove(prefix+name);
  const transaction=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(...args){const tx=transaction.apply(this,args);if(this.name.startsWith(prefix)&&!/(cache|webpack)/i.test(this.name)&&tx.mode==='readwrite')tx.addEventListener('complete',()=>tell('saved',{at:Date.now(),available,kind:'indexeddb'}),{once:true});return tx;};}catch(_){}
 }
 window.addEventListener('pagehide',backup);document.addEventListener('visibilitychange',()=>{if(document.hidden)backup();});
 window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin)return;if(e.data?.type==='pearly:flush-save'){backup();}});
 window.PearlySave={id,prefix,snapshot,flush:backup,get available(){return available;}};
 window.addEventListener('DOMContentLoaded',()=>tell('save-ready',{available}));
})();
