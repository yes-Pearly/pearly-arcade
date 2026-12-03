/* Pearly multi-board, bilingual practice adapter. MIT. Rules: upstream engine. */
(() => {
  'use strict';
  const normalize = value => String(value).replace(/œ/gi,'oe').replace(/æ/gi,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
  function randomInt(max) {
    if (!Number.isInteger(max) || max < 1 || max > 0x100000000) throw Error('Invalid random range');
    const ceiling = Math.floor(0x100000000 / max) * max, value = new Uint32Array(1);
    do { crypto.getRandomValues(value); } while (value[0] >= ceiling);
    return value[0] % max;
  }
  class Deck {
    constructor(pool, saved) {
      this.pool = [...new Set(pool)];
      const valid = new Set(this.pool);
      this.remaining = Array.isArray(saved?.remaining) && saved.remaining.length <= this.pool.length && saved.remaining.every(w=>valid.has(w)) && new Set(saved.remaining).size===saved.remaining.length ? [...saved.remaining] : [];
      this.last = Array.isArray(saved?.last) ? saved.last.filter(w=>valid.has(w)).slice(-8) : [];
    }
    take(count) {
      if (count < 1 || count > this.pool.length - 8) throw Error('Invalid board count');
      const chosen=[];
      while(chosen.length<count){
        if(this.remaining.length===0){
          this.remaining=this.pool.filter(word=>!this.last.includes(word)&&!chosen.includes(word));
          for(let i=this.remaining.length-1;i>0;i--){const j=randomInt(i+1);[this.remaining[i],this.remaining[j]]=[this.remaining[j],this.remaining[i]];}
        }
        chosen.push(this.remaining.pop());
      }
      this.last=chosen;
      return [...this.last];
    }
    snapshot() {return {remaining:this.remaining,last:this.last};}
  }
  const limits = {1:6,2:7,4:9,8:13};
  class Session {
    constructor(language, count, unlimited=false) {
      if (!['fr','en'].includes(language) || !limits[count]) throw Error('Invalid game settings');
      this.language=language;this.count=count;this.unlimited=Boolean(unlimited);this.engines=[];this.guesses=[];this.recorded=false;
      CONFIG.game.maxAttempts = this.unlimited ? Infinity : limits[count];
    }
    async begin(deck) {
      const targets=deck.take(this.count);let next=0;
      wordManager.getRandomWord=()=>targets[next++];
      this.engines=[];
      for(let i=0;i<this.count;i++){const engine=new GameEngine();await engine.initGame('practice',5);this.engines.push(engine);}
      return this;
    }
    get limit(){return this.unlimited?null:limits[this.count];}
    get found(){return this.engines.filter(e=>e.getState().gameStatus==='won').length;}
    get status(){return this.found===this.count?'won':this.engines.some(e=>e.isActive())?'playing':'lost';}
    get input(){return this.engines.find(e=>e.isActive())?.getCurrentInput()||'';}
    letter(raw) {const letter=normalize(raw);if(!/^[A-Z]$/.test(letter))return false;let added=false;for(const e of this.engines)if(e.isActive())added=e.addLetter(letter)||added;return added;}
    remove(){for(const e of this.engines)if(e.isActive())e.removeLetter();}
    async submit() {
      if(this.status!=='playing')return {ok:false,error:'finished'};
      const word=this.input;
      if(word.length!==5)return {ok:false,error:'short'};
      if(!wordManager.isValidWord(word))return {ok:false,error:'dictionary'};
      if(this.guesses.includes(word))return {ok:false,error:'repeat'};
      const results=await Promise.all(this.engines.filter(e=>e.isActive()).map(e=>e.submitGuess()));
      if(results.some(r=>!r.success))return {ok:false,error:'dictionary'};
      this.guesses.push(word);
      return {ok:true,status:this.status};
    }
    snapshot(){return {version:1,language:this.language,count:this.count,unlimited:this.unlimited,answers:this.engines.map(e=>e.getState().answer),guesses:[...this.guesses],input:this.input,recorded:this.recorded};}
    static async restore(saved, lexicon, language, count) {
      if(saved?.version!==1||saved.language!==language||saved.count!==count||typeof saved.unlimited!=='boolean'||!Array.isArray(saved.answers)||saved.answers.length!==count||new Set(saved.answers).size!==count||!saved.answers.every(w=>lexicon.answers.includes(w))||!Array.isArray(saved.guesses)||(!saved.unlimited&&saved.guesses.length>limits[count])||new Set(saved.guesses).size!==saved.guesses.length||!saved.guesses.every(w=>typeof w==='string'&&/^[A-Z]{5}$/.test(w)&&wordManager.isValidWord(w))||typeof saved.input!=='string'||!/^[A-Z]{0,5}$/.test(saved.input))return null;
      const session=new Session(language,count,saved.unlimited);
      session.engines=saved.answers.map(answer=>{const e=new GameEngine();e.state={mode:'practice',wordLength:5,guesses:[],currentRow:0,currentCol:0,gameStatus:'playing',answer,lastPlayed:Date.now(),dailyDate:null,keyboardState:{}};return e;});
      for(const guess of saved.guesses){if(session.status!=='playing')return null;for(const letter of guess)session.letter(letter);if(!(await session.submit()).ok)return null;}
      for(const letter of saved.input)session.letter(letter);
      session.recorded=Boolean(saved.recorded)&&session.status!=='playing';
      return session;
    }
  }
  window.PearlyWordle={Session,Deck,normalize,limits};
})();
