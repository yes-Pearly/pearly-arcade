// A document fetch, a prerender and a hidden tab are not active visits.
(()=>{
 'use strict';
 if(location.origin!=='https://yes-pearly.github.io')return;
 const endpoint='https://overdrive-arcade.gionoarwani.chatgpt.site/api/studio/visit';
 const screenType=location.pathname.endsWith('/play.html')?'play':'home';
 const key='pearly.visit.arcade';
 function grant(){try{return sessionStorage.getItem('pearly-studio-grant')}catch{return null}}
 const ttl=30*60*1000;
 let segment,opening=false,busy=false,visible=false,generation=0,local;
 function touch(){
  const now=Date.now();
  try{local=JSON.parse(localStorage.getItem(key))||local}catch{}
  if(!local||!(local.until>now)||!/^[a-f0-9]{32}$/.test(local.id)){
   const bytes=crypto.getRandomValues(new Uint8Array(16));
   local={id:Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')};
  }
  local.until=now+ttl;
  try{localStorage.setItem(key,JSON.stringify(local))}catch{}
  return local.id;
 }
 async function send(data,keepalive=false){
  try{
   const r=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive,
    headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(data)});
   if(r.status===404)return {ended:true};
   return r.ok?await r.json():null;
  }catch{return null}
 }
 const end=v=>send({id:v.id,token:v.token,event:'end'},true);
 async function beat(){
  if(!visible||opening||busy)return;
  const epoch=generation;
  if(!segment){
   opening=true;
   const start=await send({event:'start',screenType,key:grant(),browserKey:touch()});
   opening=false;
   if(epoch!==generation){if(start?.id)end(start);if(visible)beat();return}
   if(!start?.id)return;
   segment=start;return;
  }
  if(local?.until<=Date.now()){hide();show();return}
  busy=true;touch();
  const result=await send({...segment,event:'ping'});
  busy=false;
  if(epoch!==generation){if(visible)beat();return}
  if(result?.saved===false||result?.ended)segment=null;
 }
 function show(){
  if(visible||document.visibilityState!=='visible'||document.prerendering)return;
  visible=true;beat();
 }
 function hide(){
  if(!visible)return;
  visible=false;generation++;
  if(segment)end(segment);
  segment=null;
 }
 document.addEventListener('visibilitychange',()=>document.hidden?hide():show());
 document.addEventListener('prerenderingchange',show);
 addEventListener('pageshow',show);addEventListener('pagehide',hide);
 addEventListener('pearly:linked',()=>{hide();show()});
 setInterval(beat,30000);show();
})();
