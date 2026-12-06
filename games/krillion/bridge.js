// Close React dialogs before the common player handles Escape.
window.addEventListener('keydown',e=>{const d=document.querySelector('dialog[open]');if(e.key==='Escape'&&d){e.preventDefault();e.stopImmediatePropagation();d.dispatchEvent(new Event('cancel',{cancelable:true}));}},true);
