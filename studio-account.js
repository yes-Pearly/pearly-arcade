(()=>{
 const origin='https://overdrive-arcade.gionoarwani.chatgpt.site';
 const link=document.getElementById('studio-account');
 const title=link.querySelector('span'),storage='pearly-studio-grant';
 let linked=false;
 async function profile(key){
  if(!key){linked=false;title.textContent='Mon compte';link.setAttribute('aria-label','Mon compte PearlyStudio');return}
  try{
   const r=await fetch(origin+'/api/studio/profile',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({key})});
   if(!r.ok)return;
   const data=await r.json();linked=!!data.username;
   title.textContent=linked?data.username:'Mon compte';
   link.setAttribute('aria-label',linked?'Compte PearlyStudio de '+data.username:'Mon compte PearlyStudio');
   try{if(linked)sessionStorage.setItem(storage,key);else sessionStorage.removeItem(storage)}catch{}
  }catch{}
 }
 function check(){try{profile(sessionStorage.getItem(storage))}catch{}}
 addEventListener('focus',check);addEventListener('pearly:linked',check);check();
})();
