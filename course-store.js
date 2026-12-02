/* Public course catalog plus optional device-local packs. MIT. */
(() => {
 'use strict';
 const SUBJECTS=['physique-chimie','mathematiques','technologie'];
 const safePath=p=>typeof p==='string'&&p.length<500&&!p.startsWith('/')&&!p.includes('\\')&&!p.split('/').some(s=>s==='..'||s==='.'||!s);
 function bounded(view,offset,length){if(offset<0||length<0||offset+length>view.byteLength)throw Error('Archive incomplète.');}
 async function openPack(file){
  if(!file||file.size<22||file.size>512*1024*1024)throw Error('Choisis un pack de cours valide de moins de 512 Mo.');
  const tailOffset=Math.max(0,file.size-65557),tail=new DataView(await file.slice(tailOffset).arrayBuffer());let end=-1;
  for(let n=tail.byteLength-22;n>=0;n--)if(tail.getUint32(n,true)===0x06054b50&&n+22+tail.getUint16(n+20,true)===tail.byteLength){end=n;break;}
  if(end<0||tail.getUint16(end+4,true)!==0||tail.getUint16(end+6,true)!==0)throw Error('Ce fichier n’est pas un pack de cours compatible.');
  const count=tail.getUint16(end+10,true),length=tail.getUint32(end+12,true),offset=tail.getUint32(end+16,true);
  if(count>6000||length>4*1024*1024||offset+length>tailOffset+end)throw Error('Archive de cours invalide.');
  const central=new DataView(await file.slice(offset,offset+length).arrayBuffer()),entries=new Map(),decode=new TextDecoder();let at=0;
  for(let i=0;i<count;i++){
   bounded(central,at,46);if(central.getUint32(at,true)!==0x02014b50)throw Error('Index du pack invalide.');
   const flags=central.getUint16(at+8,true),method=central.getUint16(at+10,true),size=central.getUint32(at+24,true),compressed=central.getUint32(at+20,true),nameLength=central.getUint16(at+28,true),extra=central.getUint16(at+30,true),comment=central.getUint16(at+32,true),local=central.getUint32(at+42,true);
   bounded(central,at+46,nameLength+extra+comment);const name=decode.decode(new Uint8Array(central.buffer,at+46,nameLength));
   if(!safePath(name)||entries.has(name)||method!==0||(flags&1)||size!==compressed||local+30+size>offset)throw Error('Utilise le pack de cours préparé pour Pearly Arcade.');
   const header=new DataView(await file.slice(local,local+30).arrayBuffer());bounded(header,0,30);
   if(header.getUint32(0,true)!==0x04034b50)throw Error('Fichier de cours incomplet.');
   const dataOffset=local+30+header.getUint16(26,true)+header.getUint16(28,true);
   if(dataOffset+size>offset)throw Error('Fichier de cours incomplet.');entries.set(name,{offset:dataOffset,size});at+=46+nameLength+extra+comment;
  }
  const get=(name,type='application/octet-stream')=>{const e=entries.get(name);if(!e)throw Error('Un fichier du cours manque.');return file.slice(e.offset,e.offset+e.size,type);};
  const index=entries.get('manifest.json');if(!index||index.size>2*1024*1024)throw Error('Catalogue du pack introuvable.');
  const manifest=JSON.parse(await get('manifest.json').text());validate(manifest,entries);
  return{manifest,file,get};
 }
 function validate(m,entries){
  if(m?.format!=='pearly-courses'||m.version!==1||!Array.isArray(m.subjects)||m.subjects.length!==3||!Array.isArray(m.documents)||m.documents.length>1000)throw Error('Catalogue de cours non reconnu.');
  const ids=new Set(),subjects=new Set();for(const s of m.subjects){if(!SUBJECTS.includes(s.id)||subjects.has(s.id)||typeof s.title!=='string'||!Array.isArray(s.folders))throw Error('Matières invalides.');subjects.add(s.id);if(s.folders.some(f=>!Array.isArray(f)||f.some(n=>typeof n!=='string'||n.length>300)))throw Error('Dossiers invalides.');}
  for(const d of m.documents){if(typeof d.id!=='string'||ids.has(d.id)||!subjects.has(d.subject)||typeof d.title!=='string'||d.title.length>400||!Array.isArray(d.folders)||d.folders.some(n=>typeof n!=='string')||!Array.isArray(d.pages)||d.pages.length>500)throw Error('Document invalide.');ids.add(d.id);
   const kind=d.kind||(/\.(png|jpe?g)$/i.test(d.download)?'image':'document');if(!['document','image','video','project','link','interactive'].includes(kind)||(['document','image'].includes(kind)&&!d.pages.length))throw Error('Type de fichier invalide.');
   for(const p of d.pages)if(!safePath(p.file)||!entries.has(p.file)||!/\.(webp|png|jpe?g)$/i.test(p.file)||!(p.width>0&&p.width<20000&&p.height>0&&p.height<30000))throw Error('Page de cours manquante ou invalide.');
   const extensions={document:/\.pdf$/i,image:/\.(png|jpe?g)$/i,video:/\.mp4$/i,project:/\.(mblock|sb3)$/i,link:/\.url$/i,interactive:/\.html$/i};
   if(!safePath(d.download)||!entries.has(d.download)||!extensions[kind].test(d.download))throw Error('Fichier original manquant.');
   if(d.original&&(!safePath(d.original)||!entries.has(d.original)||!/\.(docx?|pptx?|pdf|avi|mp4|png|jpe?g)$/i.test(d.original)))throw Error('Source originale invalide.');
   if(d.poster&&(!safePath(d.poster)||!entries.has(d.poster)||!/\.(webp|png|jpe?g)$/i.test(d.poster)))throw Error('Aperçu invalide.');
   if(kind==='link'&&(!safeExternal(d.href)))throw Error('Lien de ressource invalide.');
  }
 }
 async function openPublic(manifestUrl,baseLocation=location.href){
  const address=new URL(manifestUrl,baseLocation),origin=new URL(baseLocation).origin;
  if(address.origin!==origin)throw Error('Le catalogue doit être hébergé sur ce site.');
  const response=await fetch(address.href,{cache:'no-cache',credentials:'omit'});if(!response.ok)throw Error('Les cours en ligne ne sont pas disponibles pour le moment.');
  const manifest=await response.json(),entries=new Set();
  for(const d of manifest.documents||[]){for(const p of d.pages||[])entries.add(p.file);entries.add(d.download);if(d.original)entries.add(d.original);if(d.poster)entries.add(d.poster);}
  validate(manifest,entries);
  return{manifest,public:true,url(name){if(!safePath(name)||!entries.has(name))throw Error('Fichier de cours introuvable.');return new URL(name.split('/').map(encodeURIComponent).join('/'),address).href;}};
 }
 async function getSelection(){const db=await database();try{return await new Promise((resolve,reject)=>{const t=db.transaction('local'),r=t.objectStore('local').get('selected');t.oncomplete=()=>resolve(r.result||null);t.onerror=t.onabort=()=>reject(t.error);});}finally{db.close();}}
 function database(){return new Promise((resolve,reject)=>{const r=indexedDB.open('pearly-private-courses',1);r.onupgradeneeded=()=>r.result.createObjectStore('local');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(Error('Le stockage des cours n’est pas disponible dans ce navigateur.'));});}
 async function getSaved(){const db=await database();try{return await new Promise((resolve,reject)=>{const t=db.transaction('local'),s=t.objectStore('local'),p=s.get('pack'),c=s.get('selected');t.oncomplete=()=>resolve({file:p.result||null,selected:c.result||null});t.onerror=()=>reject(t.error);});}finally{db.close();}}
 async function savePack(file,selected){const db=await database();try{await new Promise((resolve,reject)=>{const t=db.transaction('local','readwrite');t.objectStore('local').put(file,'pack');t.objectStore('local').put(selected||null,'selected');t.oncomplete=resolve;t.onerror=t.onabort=()=>reject(t.error||Error('Import interrompu.'));});}finally{db.close();}}
 async function saveSelection(selected){const db=await database();try{await new Promise((resolve,reject)=>{const t=db.transaction('local','readwrite');t.objectStore('local').put(selected,'selected');t.oncomplete=resolve;t.onerror=t.onabort=()=>reject(t.error);});}finally{db.close();}}
 function safeExternal(href){try{const u=new URL(href);return u.protocol==='https:'&&!u.username&&!u.password;}catch(_){return false;}}
 window.PearlyCourseFiles={openPublic,openPack,validate,safePath,safeExternal,getSelection,getSaved,savePack,saveSelection};
})();
