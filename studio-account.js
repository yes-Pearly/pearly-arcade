(()=>{
 const origin='https://overdrive-arcade.gionoarwani.chatgpt.site',url=origin+'/pearly-studio/compte';
 const link=document.getElementById('studio-account');
 const title=link.querySelector('span'),storage='pearly-studio-grant';
 let popup=null,linked=false;
 async function profile(key){
  if(!key)return;
  try{
   const r=await fetch(origin+'/api/studio/profile',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({key})});
   if(!r.ok)return;
   const data=await r.json();linked=!!data.username;
   title.textContent=linked?data.username:'Mon compte';
   link.setAttribute('aria-label',linked?'Compte PearlyStudio de '+data.username:'Mon compte PearlyStudio');
   try{if(linked)sessionStorage.setItem(storage,key);else sessionStorage.removeItem(storage)}catch{}
  }catch{}
 }
 link.addEventListener('click',event=>{
  if(linked||event.ctrlKey||event.metaKey||event.shiftKey)return;
  const tab=window.open(url+'?app=arcade','_blank');
  if(tab){popup=tab;event.preventDefault()}
 });
 addEventListener('message',async event=>{
  if(event.origin!==origin||!popup||event.source!==popup||event.data?.type!=='studio:arcade'||!/^[a-f0-9]{64}$/.test(event.data.key))return;
  const target=popup;popup=null;
  await profile(event.data.key);
  if(linked){dispatchEvent(new Event('pearly:linked'));target.close()}
 });
 function check(){try{profile(sessionStorage.getItem(storage))}catch{}}
 addEventListener('focus',check);addEventListener('pearly:linked',check);check();
})();
