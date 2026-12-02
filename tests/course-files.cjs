const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const env={window:{},URL,Map,Set,Error,DataView,Uint8Array,TextDecoder};vm.createContext(env);vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../course-store.js'),'utf8'),env);
const F=env.window.PearlyCourseFiles,root=path.resolve(__dirname,'../public-courses'),m=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'))),entries=new Set();
for(const d of m.documents){for(const p of d.pages)entries.add(p.file);for(const field of ['download','original','poster'])if(d[field])entries.add(d[field]);}
for(const name of entries){assert(F.safePath(name),name);assert(fs.statSync(path.join(root,name)).size>0,name);}
F.validate(m,entries);
assert.equal(m.documents.length,173);assert.equal(m.documents.filter(d=>d.subject==='mathematiques').length,11);assert.equal(m.documents.filter(d=>d.kind==='video').length,18);
for(const type of ['project','link','interactive','image','document'])assert(m.documents.some(d=>d.kind===type),type);
const invalid=mutate=>{const c=structuredClone(m);mutate(c);assert.throws(()=>F.validate(c,entries));};
invalid(c=>{c.documents.find(d=>d.kind==='link').href='javascript:alert(1)';});
invalid(c=>{c.documents.find(d=>d.kind==='interactive').download='documents/x.js';});
invalid(c=>{c.documents.find(d=>d.original).original='../private.docx';});
invalid(c=>{c.documents.find(d=>d.kind==='document').pages=[];});
assert.equal(F.safeExternal('https://user:password@example.org/'),false);assert.equal(F.safeExternal('https://www.cnil.fr/fr/'),true);
console.log('OK: 173 fichiers complets, 18 vidéos et tous les formats validés ; liens et chemins dangereux refusés.');
