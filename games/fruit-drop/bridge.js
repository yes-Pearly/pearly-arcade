/* Keep game dialogs independent from the portal pause shortcut. MIT. */
window.addEventListener('keydown',e=>{const d=document.querySelector('dialog[open]');if(e.key==='Escape'&&d){e.preventDefault();e.stopImmediatePropagation();d.close();}},true);
