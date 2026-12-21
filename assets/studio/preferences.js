/* Shared UI. Credentials stay on their first-party sites. */
(()=>{
'use strict';
if(window.Pearly)return;
const src=document.currentScript,site=src.dataset.site,host='https://overdrive-arcade.gionoarwani.chatgpt.site',
 arcade=site==='arcade',pass=site==='passerelle',od=site==='overdrive',embedded=self!==top,
 root=document.documentElement,store='pearly.ui.v2',sessionKey=arcade?'pearly-studio-grant':'pearly-display-v2';
const get=(storage,key)=>{try{return window[storage].getItem(key)}catch{return null}};
const put=(storage,k,v)=>{try{window[storage].setItem(k,v);return true}catch{return false}};
const media=matchMedia('(prefers-reduced-motion: reduce)');
let prefs={theme:'dark',language:'fr',reduceMotion:media.matches},revision=0,connected=false,applying=false,popup=null,busy=false,epoch=0;
const valid=p=>p&&['dark','light','ocean','lavender'].includes(p.theme)&&['fr','en','es'].includes(p.language)&&typeof p.reduceMotion==='boolean';
const fromOD=({language,theme,reduceMotion})=>({language,theme:({white:'light',black:'dark'})[theme]||theme,reduceMotion});
try{const local=JSON.parse(get('localStorage',store));if(valid(local))prefs=local;else if(od&&window.ODPrefs)prefs=fromOD(ODPrefs.get())}catch{}
const accountSheet=embedded&&document.body.dataset.sheet==='yes';
if(accountSheet){
 const query=new URLSearchParams(location.search);
 const parentPrefs={theme:query.get('theme'),language:query.get('lang'),reduceMotion:query.get('calm')==='yes'};
 if(valid(parentPrefs))prefs=parentPrefs;
}
const lang=(fr,en,es)=>({fr,en,es})[prefs.language];
const names={studio:'PearlyStudio',arcade:'Pearly Arcade',overdrive:'2048 Overdrive',passerelle:'Passerelle',echo:'Pearly Écho',cinema:'Pearly Cinema'};
const $=s=>document.getElementById('ps-'+s);
const el=(tag,cls,content)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(content)a.textContent=content;return a};
const sheet=el('dialog','ps-sheet');sheet.id='ps-sheet';sheet.setAttribute('aria-labelledby','ps-title');
document.body.append(sheet);
sheet.innerHTML=`<div class="ps-top"><strong>PearlyStudio</strong><button id="ps-close" type="button">×</button></div>
<h2 id="ps-title"></h2>
<form id="ps-options">
 <fieldset><legend id="ps-appearance"></legend><div class="ps-modes">
 <label><input type="radio" name="theme" value="dark"><i></i><span id="ps-dark"></span></label>
 <label><input type="radio" name="theme" value="light"><i></i><span id="ps-light"></span></label></div></fieldset>
 <label><span id="ps-lang"></span><select name="language"><option value="fr">Français</option><option value="en">English</option><option value="es">Español</option></select></label>
 <label class="ps-toggle"><input type="checkbox" name="reduceMotion"><span id="ps-motion"></span></label>
 <p id="ps-sync"></p><button id="ps-connect" type="button" class="ps-secondary"></button>
 <button class="ps-main" id="ps-save"></button>
 <button id="ps-write" type="button" class="ps-secondary"></button>
</form>
<form id="ps-feedback" hidden>
 <p id="ps-source"></p>
 <label><span id="ps-kind"></span><select name="category"><option value="report"></option><option value="bug"></option><option value="suggestion"></option><option value="other"></option></select></label>
 <label><span id="ps-subject"></span><input name="title" required minlength="4" maxlength="100" autocomplete="off"></label>
 <label><span id="ps-body"></span><textarea rows="4" name="description" required minlength="10" maxlength="2000"></textarea></label>
 <p id="ps-warning"></p><button class="ps-main" id="ps-send"></button>
</form><p id="ps-note" role="status"></p>`;
const options=$('options'),feedback=$('feedback'),note=$('note');
const items={
 settings:['Réglages','Settings','Ajustes'],close:['Fermer','Close','Cerrar'],appearance:['Apparence','Appearance','Apariencia'],
 dark:['Sombre','Dark','Oscuro'],light:['Clair','Light','Claro'],lang:['Langue','Language','Idioma'],
 motion:['Réduire les animations','Reduce motion','Reducir animaciones'],save:['Enregistrer','Save','Guardar'],
 write:['Envoyer un signalement','Send feedback','Enviar un aviso'],subject:['Objet','Subject','Asunto'],
 body:['Description (10 caractères minimum)','Description (at least 10 characters)','Descripción (mínimo 10 caracteres)'],
 kind:['Motif','Category','Categoría'],warning:['Ne partage ni mot de passe, ni code, ni information personnelle.','Leave out passwords, codes and personal details.','No incluyas contraseñas, códigos ni datos personales.'],
 send:['Envoyer au studio','Send to studio','Enviar al estudio'],connect:['Synchroniser avec mon compte','Sync with my account','Sincronizar con mi cuenta']
};
const labels=id=>lang(...items[id]);
let mode='settings';
function render(){
 Object.keys(items).forEach(id=>{if($(id)&&id!=='close')$(id).textContent=labels(id)});
 $('title').textContent=labels(mode);
 $('close').setAttribute('aria-label',labels('close'));
 $('source').textContent=names[site];
 $('sync').textContent=connected?lang('Réglages liés à ton compte PearlyStudio.','Settings linked to your PearlyStudio account.','Ajustes vinculados a tu cuenta PearlyStudio.'):lang('Ces réglages restent sur cet appareil.','These settings stay on this device.','Estos ajustes se guardan en este dispositivo.');
 $('connect').hidden=connected||pass;
 for(const [i,t] of [['Signalement','Report','Aviso'],['Bug','Bug','Error'],['Suggestion','Suggestion','Sugerencia'],['Autre','Other','Otro']].entries())feedback.elements.category.options[i].textContent=lang(...t);
 document.querySelectorAll('[data-ps]').forEach(button=>{
   const title=labels(button.dataset.ps);
   button.setAttribute('aria-label',title);button.title=title;
   if(!button.classList.contains('ps-icon'))button.textContent=title;
 });
}
let applied;
function apply(next){
 if(!valid(next))return;
 prefs={language:next.language,theme:next.theme,reduceMotion:next.reduceMotion};
 root.lang=prefs.language;root.dataset.pearl=prefs.theme==='dark'?'dark':'light';
 root.dataset.calm=prefs.reduceMotion||media.matches?'yes':'no';
 for(const meta of document.querySelectorAll('meta[name="theme-color"]'))meta.content=root.dataset.pearl==='light'?'#f5f5f7':'#0d0e12';
 const signature=JSON.stringify([prefs,root.dataset.calm]);
 const changed=signature!==applied;applied=signature;
 if(od&&window.ODPrefs){
   applying=true;
   try{if(JSON.stringify(fromOD(ODPrefs.get()))!==JSON.stringify(prefs))ODPrefs.set({...prefs,theme:({dark:'black',light:'white'})[prefs.theme]||prefs.theme})}finally{applying=false}
 }
 render();
 if(changed)dispatchEvent(new CustomEvent('pearly:settings',{detail:{...prefs}}));
 if(accountSheet)return true;
 const serialized=JSON.stringify(prefs);
 return get('localStorage',store)===serialized||put('localStorage',store,serialized);
}
function syncInputs(){
 options.elements.theme.value=root.dataset.pearl;options.elements.language.value=prefs.language;
 options.elements.reduceMotion.checked=prefs.reduceMotion;
}
function show(next){
 if(arcade)window.PearlyGamePause?.();
 mode=next;render();note.textContent='';options.hidden=next!=='settings';feedback.hidden=!options.hidden;
 syncInputs();if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
}
async function request(action,data){
 const local=pass&&action==='settings',out=arcade||pass;
 const url=local?'/api/arcade/settings':(out?host:'')+'/api/studio/'+action;
 const response=await fetch(url,{signal:window.AbortSignal?.timeout?.(10000),method:local?'PUT':'POST',credentials:out&&!local?'omit':'same-origin',referrerPolicy:'strict-origin',headers:{'Content-Type':out&&!local?'text/plain;charset=UTF-8':'application/json'},body:JSON.stringify(data)});
 const result=await response.json();
 if(local&&response.status===401)return {connected:false};
 if(!response.ok)throw Object.assign(new Error(result.error||'Service indisponible.'),{status:response.status});
 return result;
}
const readKey=()=>get('sessionStorage',sessionKey);
// Focus, pageshow and visibilitychange often arrive together. Authentication
// events always invalidate an earlier request, including an anonymous one.
let reading=0,lastSync=-Infinity;
async function refresh(force=false){
 if(accountSheet||busy||(!force&&sheet.open))return;
 if(!force&&(reading||performance.now()-lastSync<1500))return;
 const mark=++epoch;reading=mark;
 try{
  const result=await request('settings',{key:readKey()});
  if(mark!==epoch||busy)return;
  lastSync=performance.now();
  revision=result.settings?.revision||0;connected=result.connected;
  if(result.settings)apply(result.settings);
  else{
   let local;try{local=JSON.parse(get('localStorage',store))}catch{}
   if(valid(local))apply(local);else render();
  }
  if(force)syncInputs();
 }catch{if(mark===epoch)render()}
 finally{if(reading===mark)reading=0}
}
async function save(next){
 if(busy)return;
 busy=true;epoch++;$('save').disabled=true;
 let retry=false;
 try{
  const result=await request('settings',{key:readKey(),settings:{...next,revision}});
  if(connected&&!result.connected)throw Error(lang('Session expirée. Reconnecte-toi.','Session expired. Sign in again.','Sesión caducada. Vuelve a conectarte.'));
  connected=result.connected;revision=result.settings?.revision||0;
  if(!apply(result.settings||next)&&!connected)throw Error(lang('Stockage local bloqué.','Storage is blocked.','Almacenamiento bloqueado.'));
  if(sheet.open&&mode==='settings')sheet.close();
  const odNote=document.getElementById('preferences-save-note');
  if(connected&&odNote)odNote.textContent=lang('Enregistré sur PearlyStudio','Saved to PearlyStudio','Guardado en PearlyStudio');
 }catch(e){
  retry=e.status===409;
  if(!connected&&!e.status&&(e instanceof TypeError||e.name==='TimeoutError')){
   const ok=apply(next);if(ok&&sheet.open)sheet.close();
  }
  note.textContent=e.message;
  const odNote=document.getElementById('preferences-save-note');if(odNote)odNote.textContent=e.message;
 }finally{busy=false;$('save').disabled=false;if(retry)refresh(true)}
}
options.onsubmit=e=>{
 e.preventDefault();const choice=options.elements.theme.value;
 save({language:options.elements.language.value,theme:choice==='light'&&prefs.theme!=='dark'?prefs.theme:choice,reduceMotion:options.elements.reduceMotion.checked});
};
feedback.onsubmit=async e=>{
 e.preventDefault();if($('send').disabled)return;$('send').disabled=true;note.textContent='';
 try{
  const data=Object.fromEntries(new FormData(feedback));
  const result=await request('feedback',{...data,site});
  if(!result.saved)throw Error('Envoi incomplet.');
  feedback.reset();feedback.hidden=true;
  note.textContent=lang('Merci, ton message a été reçu. Référence ','Thank you. Your reference is ','Gracias. Tu referencia es ')+result.id.slice(0,8).toUpperCase()+'.';
 }catch(e){note.textContent=e.message}finally{$('send').disabled=false}
};
$('close').onclick=()=>sheet.close();$('write').onclick=()=>show('write');
sheet.addEventListener('keydown',e=>e.stopPropagation());
$('connect').onclick=()=>{
 if(!arcade&&!embedded){location.assign('/pearly-studio/compte');return}
 popup=window.open((arcade?host:'')+'/pearly-studio/compte?app='+(arcade?'arcade':'google'),'_blank');
 if(!popup)note.textContent=lang('Autorise la fenêtre de connexion.','Allow the sign-in window.','Permite la ventana de conexión.');
};
addEventListener('message',e=>{
 if(!popup||e.source!==popup||e.origin!==(arcade?host:location.origin)||e.data?.type!==(arcade?'studio:arcade':'studio:google')||!/^[a-f0-9]{64}$/.test(e.data.key))return;
 put('sessionStorage',sessionKey,e.data.key);popup.close();popup=null;
 dispatchEvent(new Event('pearly:linked'));
});
document.addEventListener('click',e=>{const target=e.target.closest('[data-ps]');if(target){e.preventDefault();show(target.dataset.ps)}});
const paths='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg>';
document.querySelectorAll('.ps-icon').forEach(button=>button.innerHTML=paths);
let debounce;
if(od)window.addEventListener('od:preferences',e=>{
 if(applying)return;
 const next=fromOD(e.detail);
 if(!valid(next))return;
 clearTimeout(debounce);
 if(JSON.stringify(next)!==JSON.stringify(prefs))debounce=setTimeout(()=>save(next),350);
});
window.Pearly={open:show,refresh,get:()=>({...prefs}),lang};
media.addEventListener('change',()=>apply(prefs));
for(const event of ['focus','pageshow'])addEventListener(event,()=>refresh());
for(const event of ['pearly:linked','pearly:auth'])addEventListener(event,()=>refresh(true));
let odAccount;
if(od)addEventListener('od:account',e=>{
 const id=e.detail?.id??null;
 if(id!==odAccount){odAccount=id;refresh(true)}
});
// Read local preferences on focus. A storage event can be from a different
// signed-in account in another tab, so never echo its settings back.
addEventListener('storage',e=>{if(e.key===store)lastSync=-Infinity});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
apply(prefs);refresh();
})();
