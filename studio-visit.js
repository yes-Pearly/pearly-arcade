/* Only the site and type of screen are reported. Never send searches, destinations or saved games. */
(()=>{
 const root='https://overdrive-arcade.gionoarwani.chatgpt.site';
 if(!['https://yes-pearly.github.io','https://passerelle-web-ipad-7m4q.gionoarwani.chatgpt.site'].includes(location.origin))return;
 let visit,cycle=0;
 const send=(data,keepalive=false)=>fetch(root+'/api/studio/visit',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive,body:JSON.stringify(data)}).then(r=>r.ok?r.json():null).catch(()=>null);
 const end=()=>{cycle++;if(visit)send({...visit,event:'end'},true);visit=null};
 async function start(){
  const stamp=++cycle;
  let key;try{if(location.hostname==='yes-pearly.github.io')key=sessionStorage.getItem('pearly-studio-grant')}catch{}
  const result=await send({event:'start',screenType:location.pathname.endsWith('/play.html')?'play':'home',key});
  if(!result?.token)return;
  if(stamp!==cycle)send({...result,event:'end'},true);
  else visit=result;
 }
 const beat=()=>{if(visit&&!document.hidden)send({...visit,event:'ping'})};
 setInterval(beat,30000);
 document.addEventListener('visibilitychange',beat);
 addEventListener('pagehide',end);
 addEventListener('pageshow',e=>{if(e.persisted)start()});
 addEventListener('pearly:linked',()=>{end();start()});
 start();
})();
