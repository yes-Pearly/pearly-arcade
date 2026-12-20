/* Image navigation and playback shared by the catalogue and Studio. */
window.pearlCarousel=(area,items,paint)=>{
 const box=area.querySelector('.pearl-dots'),toggle=area.querySelector('.pearl-toggle');
 let index=0,playing=document.documentElement.dataset.calm!=='yes',timer,point,visible=true;
 const buttons=items.map((name,i)=>{
  const button=document.createElement('button');button.type='button';button.setAttribute('aria-label',name);
  button.onclick=()=>go(i,true);box.append(button);return button;
 });
 function go(i,manual=false){
  if(manual)playing=false;
  index=(i+items.length)%items.length;
  buttons.forEach((b,j)=>b.setAttribute('aria-current',String(index===j)));
  paint(index,playing);update();
 }
 function update(){
  clearInterval(timer);
  toggle.setAttribute('aria-pressed',String(playing));
  const tr=window.Pearly?.lang||((fr)=>fr);
  toggle.setAttribute('aria-label',playing?tr('Suspendre le défilement','Pause slideshow','Pausar presentación'):tr('Lancer le défilement','Play slideshow','Iniciar presentación'));
  if(playing&&visible&&!document.hidden)timer=setInterval(()=>go(index+1),5400);
 }
 toggle.onclick=()=>{playing=!playing;update()};
 area.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1),true);buttons[index].focus({preventScroll:true})}});
 area.addEventListener('touchstart',e=>{point=e.touches[0]},{passive:true});
 area.addEventListener('touchend',e=>{if(!point)return;const dx=e.changedTouches[0].clientX-point.clientX,dy=e.changedTouches[0].clientY-point.clientY;if(Math.abs(dx)>45&&Math.abs(dx)>2*Math.abs(dy))go(index+(dx<0?1:-1),true);point=null},{passive:true});
 document.addEventListener('visibilitychange',update);
 window.addEventListener('pearly:settings',()=>{if(document.documentElement.dataset.calm==='yes')playing=false;update()});
 if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(area);
 go(0);
};
