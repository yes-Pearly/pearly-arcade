/* MIT. Adapter for the unmodified Alperen Erbay Wordle engine. */
const CONFIG = {game:{maxAttempts:6,animationDuration:0}};
// The portal saves whole multi-board sessions; per-board daily limits and
// statistics from the upstream standalone interface are intentionally unused.
const storage = {getTodayString:()=>new Date().toISOString().slice(0,10),saveGameState(){},getGameState(){return null;},remove(){},isDailyCompleteToday:()=>false,markDailyComplete(){}};
const statisticsManager = {recordWin(){},recordLoss(){}};
// Escape closes a game dialog before the common player considers pausing.
window.addEventListener('keydown',event=>{const dialog=document.querySelector('dialog[open]');if(event.key==='Escape'&&dialog){event.preventDefault();event.stopImmediatePropagation();dialog.close();}},true);
