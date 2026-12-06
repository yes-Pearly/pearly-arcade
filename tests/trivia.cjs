const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const e=await import('../games/krillion/source/engine.ts');
 const counts={};
 for(const name of ['krillion','minellion']){
  const bank=e.expandBank(JSON.parse(fs.readFileSync(`games/${name}/bank.json`,'utf8')));counts[name]=bank.count;
  assert.equal(bank.count,bank.questions.length);
  assert.equal(new Set(bank.questions.map(q=>q.id)).size,bank.count);
  for(const q of bank.questions){
   const seen=new Map();
   for(const a of q.answers)for(const text of [a.text,...a.aliases]){
    const key=e.normalize(text);assert(!seen.has(key)||seen.get(key)===a.id,`${q.id}: ambiguous answer ${text}`);seen.set(key,a.id);
    assert.equal(e.evaluate(q,text.toUpperCase()).score,a.score,`${q.id}: ${text}`);
   }
  }
  for(const pack of [undefined,'nature','science','culture','food','world','everyday'])for(let n=0;n<12;n++){
   let dive=e.createDive(bank,pack?'pack':'unlimited','test-'+n,'2026-12-06',pack);
   assert.equal(new Set(dive.questionIds).size,7);
   for(let round=0;round<7;round++){
    dive=e.beginRound(dive,10000+round*40000);
    const q=bank.questions.find(q=>q.id===dive.questionIds[round]);
    const a=q.answers.find(a=>a.score===100)||q.answers[0];
    dive=e.submit(dive,bank,a.text,dive.deadline-1);
    assert.equal(dive.results[round].score,a.score);
    assert(e.restoreDive(dive,bank));dive=e.advance(dive,20000+round*40000);
   }
   assert.equal(dive.phase,'complete');assert(e.score(dive)>0);assert(e.restoreDive(dive,bank));
  }
  let d=e.beginRound(e.createDive(bank,'unlimited','timeout','2026-12-06'),1000);
  d=e.submit(d,bank,'anything',d.deadline);assert.equal(d.results[0].score,0);assert(d.results[0].timedOut);
  assert.equal(e.restoreDive({...d,questionIds:['invalid']},bank),null);
 }
 const games=JSON.parse(fs.readFileSync('games.json','utf8'));
 for(const id of Object.keys(counts)){const game=games.find(g=>g.id===id);assert(game.adaptation&&game.firstPartySave&&game.controls==='native');assert(fs.existsSync(game.path+'index.html'));const html=fs.readFileSync(game.path+'index.html','utf8');assert(html.includes(`data-game="${id}"`));assert(html.includes("connect-src 'self'"));}
 console.log(JSON.stringify({banks:counts,allAliases:true,completedDives:168,timeouts:true,invalidSaves:true,separateSaveIds:true}));
})().catch(err=>{console.error(err);process.exit(1)});
