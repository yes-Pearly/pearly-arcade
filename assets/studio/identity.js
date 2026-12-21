// PearlyStudio · shared navigation and sign-in surface.
(()=>{
 'use strict';
 const product=document.body.dataset.product;
 const arcade=['arcade','player','credits'].includes(product);
 const origin=arcade?'https://overdrive-arcade.gionoarwani.chatgpt.site':location.origin;
 const t=(fr,en,es)=>window.Pearly?.lang(fr,en,es)||fr;
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.calm==='yes';
 function scrollLink(link,event){
  const hash=link.getAttribute('href');
  if(product!=='studio'||!hash?.startsWith('#'))return;
  const dest=hash==='#'?document.body:document.getElementById(hash.slice(1));
  if(!dest)return;
  event.preventDefault();
  if(dest.tagName==='DETAILS')dest.open=true;
  const focus=dest.querySelector('h2,summary')||dest;
  if(!focus.hasAttribute('tabindex'))focus.tabIndex=-1;
  focus.focus({preventScroll:true});
  dest.scrollIntoView({block:'start',behavior:reduce()?'instant':'smooth'});
  try{history.replaceState(null,'',hash)}catch{}
 }
 function modal(label){
  const dialog=document.createElement('dialog');
  dialog.className='pearl-sheet';dialog.setAttribute('aria-label',label);
  const close=document.createElement('button');
  close.className='pearl-dismiss';close.type='button';
  close.setAttribute('aria-label',t('Fermer','Close','Cerrar'));
  close.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6 18 18M18 6 6 18"/></svg>';
  close.onclick=()=>dialog.close();
  dialog.append(close);document.body.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  return dialog;
 }
 function showPrivacy(){
  const title=t('Confidentialité','Privacy','Privacidad');
  const dialog=modal(title),content=document.createElement('article');
  const heading=document.createElement('h2'),copy=document.createElement('p');
  heading.textContent=title;
  copy.textContent=t('Un identifiant aléatoire regroupe les pages du même site dans ce navigateur et se renouvelle après 30 minutes d’inactivité. Pendant 30 jours, le studio conserve la page visitée, les heures de visite, la durée estimée, les informations sur l’appareil et le navigateur, ainsi que l’adresse IP si elle est disponible. Ton compte peut être associé à la visite. Seul l’administrateur a accès au journal.','A random ID groups pages of this site in your browser and resets after 30 minutes of inactivity. For 30 days, the studio keeps the page, time and approximate duration of each visit, browser, device and available IP address. Visits may be linked to your account. Only the administrator can read this log.','Un identificador aleatorio agrupa las páginas de este sitio en tu navegador y se renueva tras 30 minutos de inactividad. El estudio conserva durante 30 días la página visitada, la hora, la duración aproximada, el dispositivo, el navegador y la IP disponible. La visita puede asociarse a tu cuenta. Solo el administrador tiene acceso al registro.');
  content.append(heading,copy);dialog.append(content);dialog.showModal();
 }
 function signIn(register=false){
  if(document.querySelector('.pearl-sheet[open]'))return;
  window.PearlyGamePause?.();
  const dialog=modal('PearlyStudio');
  const frame=document.createElement('iframe');
  const url=new URL('/pearly-studio/connexion',origin);
  if(self!==top||arcade)url.searchParams.set('site','google');
  const root=document.documentElement;
  url.searchParams.set('theme',root.dataset.pearl||'dark');
  url.searchParams.set('lang',root.lang||'fr');
  url.searchParams.set('calm',root.dataset.calm||'no');
  if(register)url.searchParams.set('mode','register');
  if(arcade)url.searchParams.set('app','arcade');
  frame.title=t('Compte PearlyStudio','PearlyStudio account','Cuenta de PearlyStudio');
  frame.referrerPolicy='no-referrer';
  function receive(event){
   if(event.origin!==origin||event.source!==frame.contentWindow)return;
   const {type,key}=event.data||{};
   if(type==='pearly:cancel')return dialog.close();
   if(arcade){
    if(type==='pearly:linked'&&/^[a-f0-9]{64}$/.test(key)){
     try{sessionStorage.setItem('pearly-studio-grant',key)}catch{return}
    }else if(type==='pearly:logout'){
     try{sessionStorage.removeItem('pearly-studio-grant')}catch{}
    }else return;
    dialog.close();dispatchEvent(new Event('pearly:linked'));return;
   }
   if(!['pearly:changed','pearly:logout'].includes(type))return;
   dialog.close();
   if(product==='overdrive'){
    window.ODRefreshAccount?.();dispatchEvent(new Event('pearly:auth'));
   }else if(product==='studio')dispatchEvent(new Event('pearly:auth'));
   else location.reload();
  }
  addEventListener('message',receive);
  dialog.addEventListener('close',()=>removeEventListener('message',receive),{once:true});
  frame.src=url.href;dialog.append(frame);dialog.showModal();
 }
 if(product==='account'||product==='admin')return;
 document.addEventListener('click',event=>{
  const link=event.target.closest?.('a,button');
  if(!link||event.defaultPrevented)return;
  if(link.tagName==='A')scrollLink(link,event);
  const url=link.href?new URL(link.href):null;
  if(url?.origin===origin&&url.pathname==='/pearly-studio'&&url.hash==='#confidentialite'){
   event.preventDefault();event.stopImmediatePropagation();showPrivacy();return;
  }
  if(link.id==='account-btn'&&window.ODAccount)return;
  if(!link.matches('#studio-account,#ps-connect,#account-btn')&&
     !(url?.origin===origin&&url.pathname==='/pearly-studio/compte'))return;
  event.preventDefault();event.stopImmediatePropagation();
  if(link.id==='ps-connect')link.closest('dialog')?.close();
  signIn(url?.searchParams.get('mode')==='register');
 },true);
 if(product==='overdrive')window.PearlySignIn=signIn;
})();
