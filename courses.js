/* Course chooser and pre-rendered, instant local reader. MIT. */
(() => {
 'use strict';
 const F=window.PearlyCourseFiles,player=!!document.getElementById('play-layout');
 const defaults=[{id:'physique-chimie',title:'Physique-chimie',folders:[]},{id:'mathematiques',title:'Mathématiques',folders:[]},{id:'technologie',title:'Technologie',folders:[]}];
 const icons={book:'<path d="M3 5c4-2 7-1 9 1 2-2 5-3 9-1v14c-4-2-7-1-9 1-2-2-5-3-9-1V5Zm9 1v14"/>', 'physique-chimie':'<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',mathematiques:'<path d="m3 13 3 6 5-15h10M15 10l6 8m0-8-6 8"/>',technologie:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>'};
 const svg=key=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>';
 const root=document.createElement('div');root.id='courses-root';root.innerHTML=`
 <div class="course-picker" id="course-picker" role="dialog" aria-modal="true" aria-labelledby="course-picker-title" hidden><div class="course-picker-card">
  <header class="course-picker-head"><div><p class="course-eyebrow">TON ESPACE DE COURS</p><h2 id="course-picker-title">Choisis ton cours.</h2></div><button class="course-icon-button" id="course-picker-close" aria-label="Fermer le choix du cours">✕</button></header>
  <p class="course-intro" id="course-intro">Choisis une matière puis le document à garder prêt.</p>
  <div class="course-subjects" id="course-subjects"></div>
  <div class="course-library-head"><button class="course-text-button" id="course-up" hidden>Dossier précédent</button><h3 id="course-folder-title">Tes matières</h3></div>
  <div class="course-list" id="course-list"></div>
  <p class="course-notice" id="course-notice" role="status" aria-live="polite"></p>
  <footer class="course-picker-foot"><div><button class="course-secondary" id="course-import">Importer mes cours</button><p>Une seule fois par appareil. Les fichiers restent dans ce navigateur.</p></div><button class="course-text-button" id="course-skip" hidden>Jouer sans cours</button></footer>
 </div></div>
 <section class="course-reader" id="course-reader" aria-label="Lecture du cours" hidden>
  <header class="course-reader-head"><div class="course-reader-title"><p id="course-reader-subject"></p><h1 id="course-reader-title"></h1></div><div class="course-reader-tools"><button id="course-change">Changer</button><button id="course-return">Revenir au jeu</button></div></header>
  <div class="course-reading-tools"><span id="course-page-label">Page 1</span><div><button id="course-zoom-out" aria-label="Réduire le cours">−</button><button id="course-fit">Largeur</button><button id="course-zoom-in" aria-label="Agrandir le cours">+</button></div><a id="course-download" target="_blank" rel="noopener">Ouvrir le fichier</a></div>
  <div class="course-pages" id="course-pages" tabindex="0" aria-label="Pages du cours"></div>
 </section><input type="file" id="course-file" accept=".pearly-cours,.zip,application/zip" hidden>`;
 (document.getElementById('play-layout')||document.body).appendChild(root);
 const $=id=>document.getElementById(id),picker=$('course-picker'),reader=$('course-reader'),pages=$('course-pages');
 const button=document.createElement('button');button.id='courses-button';button.className='course-launch';button.innerHTML=svg('book')+'<span>Cours</span>';button.setAttribute('aria-label','Ouvrir mon cours');
 const bar=document.querySelector('.tools')||document.querySelector('.header-inner')||document.body;bar.appendChild(button);
 let pack=null,selected=null,prepared=null,subject=null,folder=[],pendingPlay=null,viewerOpen=false,studyActive=false,previousFocus=null,urls=[],zoom=1,prepareVersion=0,busy=false;
 let onOpen=()=>{},onClose=()=>{};
 const notice=text=>{$('course-notice').textContent=text;};
 function subjectList(){return pack?.manifest.subjects||defaults;}
 function renderSubjects(){const grid=$('course-subjects');grid.replaceChildren();for(const s of subjectList()){const b=document.createElement('button');b.className='course-subject';b.dataset.subject=s.id;b.setAttribute('aria-pressed',String(subject===s.id));const count=pack?.manifest.documents.filter(d=>d.subject===s.id).length||0;b.innerHTML=svg(s.id);const title=document.createElement('strong'),meta=document.createElement('span');title.textContent=s.title;if(s.id==='mathematiques'){title.replaceChildren(document.createTextNode('Mathé'),document.createElement('wbr'),document.createTextNode('matiques'));}meta.textContent=count?count+' support'+(count>1?'s':''):'À importer';b.append(title,meta);b.onclick=()=>{subject=s.id;folder=[];renderSubjects();renderList();};grid.appendChild(b);}}
 function same(a,b){return a.length===b.length&&a.every((n,i)=>n===b[i]);}
 function renderList(){const list=$('course-list');list.replaceChildren();$('course-up').hidden=!folder.length;const s=subjectList().find(s=>s.id===subject);$('course-folder-title').textContent=folder.at(-1)||s?.title||'Tes matières';
  if(!subject){const p=document.createElement('p');p.className='course-empty';p.textContent=pack?'Les dossiers et les documents gardent leur ordre d’origine.':'Importe ton pack de cours pour retrouver les trois matières sur cet appareil.';list.appendChild(p);return;}
  const children=(s?.folders||[]).filter(f=>f.length===folder.length+1&&folder.every((v,i)=>v===f[i]));
  for(const chain of children){const b=document.createElement('button');b.className='course-folder';const title=document.createElement('span'),count=document.createElement('small');title.textContent=chain.at(-1);const n=pack.manifest.documents.filter(d=>d.subject===subject&&chain.every((v,i)=>v===d.folders[i])).length;count.textContent=n+' support'+(n>1?'s':'');b.append(title,count);b.onclick=()=>{folder=chain;renderList();};list.appendChild(b);}
  const docs=(pack?.manifest.documents||[]).filter(d=>d.subject===subject&&same(d.folders,folder));
  for(const d of docs){const b=document.createElement('button');b.className='course-document';b.setAttribute('aria-pressed',String(selected===d.id));b.disabled=busy;const icon=document.createElement('span');icon.className='course-doc-icon';icon.innerHTML=svg('book');const text=document.createElement('span'),title=document.createElement('strong'),meta=document.createElement('small');title.textContent=d.title;meta.textContent=d.pages.length+' page'+(d.pages.length>1?'s':'')+(selected===d.id?' • Cours choisi':'');text.append(title,meta);b.append(icon,text);b.onclick=()=>choose(d);list.appendChild(b);}
  if(!children.length&&!docs.length){const p=document.createElement('p');p.className='course-empty';p.textContent=pack?'Ce dossier ne contient pas de document consultable.':'Importe ton pack pour afficher les cours de cette matière.';list.appendChild(p);}
 }
 function enterStudy(){if(!studyActive){studyActive=true;onOpen();}}
 function exitStudy(){if(studyActive){studyActive=false;onClose();}}
 function pickerOpen(beforePlay=false){if(!beforePlay)enterStudy();previousFocus=document.activeElement;picker.hidden=false;$('course-picker-title').textContent=beforePlay?'Un cours avant de jouer ?':'Choisis ton cours.';$('course-intro').textContent=beforePlay?'Choisis un document : il sera prêt pendant ta partie. Ton choix sera mémorisé.':'Choisis une matière puis le document à garder prêt.';$('course-skip').hidden=!beforePlay;notice('');renderSubjects();renderList();$('course-picker-close').focus();}
 function pickerClose(result=false){picker.hidden=true;notice('');if(pendingPlay){const resolve=pendingPlay;pendingPlay=null;resolve(result);}if(!viewerOpen){exitStudy();previousFocus?.focus?.();}}
 function clearPrepared(){for(const url of urls)URL.revokeObjectURL(url);urls=[];pages.replaceChildren();prepared=null;button.dataset.ready='false';}
 function fileURL(name,type){const url=URL.createObjectURL(pack.get(name,type));urls.push(url);return url;}
 async function prepare(id){const generation=++prepareVersion;const doc=pack?.manifest.documents.find(d=>d.id===id);if(!doc)throw Error('Ce cours n’est plus disponible.');
  // Decode before mounting so switching to the reader never waits for the file or a PDF engine.
  const firstUrl=URL.createObjectURL(pack.get(doc.pages[0].file,'image/webp')),first=new Image();first.src=firstUrl;
  try{await first.decode();}catch(e){URL.revokeObjectURL(firstUrl);throw Error('La première page de ce cours ne peut pas être ouverte.');}
  if(generation!==prepareVersion){URL.revokeObjectURL(firstUrl);return false;}
  clearPrepared();urls.push(firstUrl);zoom=1;pages.style.setProperty('--course-zoom','1');
  doc.pages.forEach((p,i)=>{const article=document.createElement('article');article.className='course-page';article.dataset.page=String(i+1);const img=i===0?first:new Image();img.width=p.width;img.height=p.height;img.alt=doc.title+' — page '+(i+1);img.decoding='async';if(i){img.loading='lazy';img.src=fileURL(p.file,'image/webp');}article.appendChild(img);pages.appendChild(article);});
  const s=subjectList().find(s=>s.id===doc.subject);$('course-reader-subject').textContent=[s.title,...doc.folders].join(' / ');$('course-reader-title').textContent=doc.title;$('course-page-label').textContent='Page 1 / '+doc.pages.length;
  $('course-download').href=fileURL(doc.download,/\.pdf$/i.test(doc.download)?'application/pdf':/\.png$/i.test(doc.download)?'image/png':'image/jpeg');
  prepared=doc;selected=id;button.dataset.ready='true';button.title=doc.title;reader.dataset.ready='true';pages.scrollTop=0;return true;
 }
 async function choose(doc){if(busy)return;busy=true;$('course-import').disabled=true;notice('Préparation du cours…');renderList();try{if(await prepare(doc.id)){await F.saveSelection(doc.id);const playing=!!pendingPlay;if(!playing)showReader();pickerClose(true);}}catch(e){notice(e.message||'Le cours n’a pas pu être préparé.');}finally{busy=false;$('course-import').disabled=false;if(!picker.hidden)renderList();}}
 function showReader(){const switchStart=performance.now();if(!prepared){pickerOpen();return;}previousFocus=document.activeElement;reader.hidden=false;if(!viewerOpen){viewerOpen=true;enterStudy();}pages.focus({preventScroll:true});reader.dataset.opened=String(performance.now());reader.dataset.switchMs=String(Math.round((performance.now()-switchStart)*100)/100);}
 function closeReader(){reader.hidden=true;viewerOpen=false;exitStudy();button.focus();}
 const ready=(async()=>{try{const saved=await F.getSaved();if(saved.file){pack=await F.openPack(saved.file);if(saved.selected)await prepare(saved.selected);}}catch(e){button.title='Importe tes cours sur cet appareil';}renderSubjects();renderList();})();
 button.onclick=()=>{if(prepared){showReader();return;}ready.then(()=>{if(prepared)showReader();else pickerOpen();});};
 $('course-picker-close').onclick=()=>pickerClose(false);$('course-skip').onclick=()=>pickerClose(true);$('course-change').onclick=()=>pickerOpen();$('course-return').textContent=player?'Revenir au jeu':'Fermer le cours';$('course-return').onclick=closeReader;
 $('course-up').onclick=()=>{folder=folder.slice(0,-1);renderList();};$('course-import').onclick=()=>$('course-file').click();
 $('course-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;busy=true;notice('Importation des cours sur cet appareil…');$('course-import').disabled=true;try{const next=await F.openPack(file);await F.savePack(file,null);++prepareVersion;clearPrepared();if(viewerOpen){reader.hidden=true;viewerOpen=false;}pack=next;selected=null;subject=null;folder=[];renderSubjects();renderList();notice(pack.manifest.documents.length+' supports importés. Choisis maintenant ton cours.');navigator.storage?.persist?.().catch(()=>{});}catch(err){notice(err.name==='QuotaExceededError'?'Il manque de l’espace sur cet appareil. Libère de la place puis réessaie.':err.message||'L’import a échoué. Les cours précédents sont conservés.');}finally{busy=false;$('course-import').disabled=false;e.target.value='';}};
 function setZoom(value){zoom=Math.max(1,Math.min(3,value));pages.style.setProperty('--course-zoom',String(zoom));$('course-fit').textContent=zoom===1?'Largeur':Math.round(zoom*100)+' %';}
 $('course-zoom-in').onclick=()=>setZoom(zoom+.25);$('course-zoom-out').onclick=()=>setZoom(zoom-.25);$('course-fit').onclick=()=>setZoom(1);
 let scheduled=false;pages.addEventListener('scroll',()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;if(!prepared)return;const y=pages.getBoundingClientRect().top+pages.clientHeight*.35;let n=1;for(const p of pages.children){if(p.getBoundingClientRect().top<=y)n=Number(p.dataset.page);else break;}$('course-page-label').textContent='Page '+n+' / '+prepared.pages.length;});},{passive:true});
 window.addEventListener('keydown',e=>{const active=!picker.hidden?picker:viewerOpen?reader:null;if(!active)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!picker.hidden)pickerClose(false);else closeReader();}if(e.key==='Tab'){const nodes=[...active.querySelectorAll('button:not(:disabled),a[href],[tabindex="0"]')].filter(n=>n.getClientRects().length);if(!nodes.length)return;const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}},true);
 window.PearlyCourses={ready,configure(options){onOpen=options.onOpen||onOpen;onClose=options.onClose||onClose;},async beforeGame(){await ready;if(prepared)return true;return new Promise(resolve=>{if(pendingPlay)pendingPlay(false);pendingPlay=resolve;pickerOpen(true);});},get selected(){return selected;},get isOpen(){return viewerOpen;}};
})();
