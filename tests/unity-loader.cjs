const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync(require('node:path').join(__dirname, '../games/shared/unity-player.js'), 'utf8');
async function fixture(broken = false) {
  const nodes = Object.fromEntries(['game-loading','game-progress','progress','game-retry'].map(id => [id, {hidden:false}]));
  const signals = [], handlers = {};
  let options, active = 0, maximum = 0, blobNumber = 0;
  const assets = {dataUrl: {parts:['data.0','data.1'],bytes:4}, wasmCodeUrl:{parts:['wasm.0'],bytes:2}, wasmFrameworkUrl:{parts:['framework.0'],bytes:2}};
  const context = {
    document: {currentScript:{dataset:{kind:'wasm'}}, getElementById:id=>nodes[id],
      createElement:()=>({}), head:{appendChild:script=>Promise.resolve().then(()=>script.onload())}},
    fetch: async path => {
      if (path === 'assets.json') return {ok:true,json:async()=>assets};
      if (path === 'build.json') return {ok:true,json:async()=>({})};
      active++; maximum=Math.max(maximum,active);
      await Promise.resolve(); active--;
      return {ok:!broken,status:broken?404:200,arrayBuffer:async()=>new Uint8Array([0,1]).buffer};
    },
    URL: class extends URL {static createObjectURL(){return 'blob:http://local/'+(++blobNumber);}static revokeObjectURL(){}},
    Blob, WebAssembly, location:{href:'http://local/games/test/',reload(){}},
    console:{error(){}}, addEventListener:(type,callback)=>{handlers[type]=callback;},
    setTimeout, devicePixelRatio:2,
    PearlyGame:{progress:(...args)=>signals.push(['progress',...args]), ready:()=>signals.push(['ready']),fail:m=>signals.push(['error',m])},
    UnityLoader:{SystemInfo:{hasWebGL:true}, instantiate(container,url,settings){options=settings;return {Module:{canvas:{addEventListener(){}}}};}}
  };
  context.window=context;
  vm.createContext(context);vm.runInContext(code,context);
  for(let i=0;i<30;i++)await Promise.resolve();
  return {nodes,signals,options,maximum};
}
(async()=>{
  const good=await fixture();
  assert.ok(good.options,'Engine starts after local assets are assembled');
  assert.equal(good.maximum,2,'Only two asset fetches run together');
  assert.equal(good.signals.some(s=>s[0]==='ready'),false,'A fetched engine is not yet a running game');
  assert.equal(good.options.Module.devicePixelRatio,1.5);
  assert.match(good.options.Module.locateFile('build.wasm'),/^blob:.*\.unityweb$/);
  good.options.onProgress(null,.9);
  assert.equal(good.signals.some(s=>s[0]==='ready'),false);
  good.options.onProgress(null,1);good.options.onsuccess();
  assert.equal(good.signals.filter(s=>s[0]==='ready').length,1);
  assert.equal(good.nodes['game-loading'].hidden,true);
  const bad=await fixture(true);
  assert.equal(bad.options,undefined,'Missing files must not start a broken engine');
  assert.equal(bad.nodes['game-retry'].hidden,false);
  assert.equal(bad.signals.filter(s=>s[0]==='error').length,1);
  console.log('PASS: bounded downloads, engine handshake, WASM URL, tablet resolution, missing-resource retry');
})().catch(error=>{console.error(error);process.exitCode=1;});
