import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import {compileBank} from './source/build-bank.mjs';

const root=path.dirname(fileURLToPath(import.meta.url));
const require=createRequire(process.env.PEARLY_BUILD_MODULES || import.meta.url);
const {build}=require('esbuild');
await build({entryPoints:[path.join(root,'source/game.tsx')],outfile:path.join(root,'game.js'),bundle:true,minify:true,format:'iife',platform:'browser',target:['es2020'],jsx:'automatic',external:['./pixel.ttf'],define:{'process.env.NODE_ENV':'"production"'},legalComments:'eof',nodePaths:process.env.PEARLY_BUILD_MODULES?[path.join(path.dirname(process.env.PEARLY_BUILD_MODULES),'node_modules')]:[]});
await writeFile(path.join(root,'game.css'),await readFile(path.join(root,'game.css'),'utf8')+'\n'+await readFile(path.join(root,'source/pearly.css'),'utf8'));
for(const name of ['pixel.ttf','FONT-LICENSE.txt','mascot.svg'])await copyFile(path.join(root,'source/assets',name),path.join(root,name));

const general=compileBank(await readFile(path.join(root,'source/categories.txt'),'utf8'));
const raw=(await readFile(path.join(root,'source/pack-minecraft.ts'),'utf8')).replace(/import type[^;]+;/,'').replace('export const minecraftPack: Prompt[]','const minecraftPack');
const prompts=vm.runInNewContext(raw+';minecraftPack',{}, {timeout:1000});
// Exclude subjective or over-broad categories from the imported fan bank.
const excluded=new Set(['mc-boss','mc-illager','mc-nether-mob','mc-fly','mc-farm','mc-job','mc-difficulty','mc-portal','mc-raw','mc-sniffer']);
const groups={
 nature:'hostile passive neutral undead ocean arthropod breed ride tame bucket head drop spawn',
 science:'jobsite redstone rail minecart brew fuel gravity firework beacon beacon-block furnace command gamerule',
 culture:'tool weapon armor armor-mat potion enchant disc book compass trim horn template helmet-ench sword-ench bow-ench trident-ench pick-ench',
 food:'food dye frog axolotl parrot cat panda sheep bed concrete glass candle shulker rabbit horse-color',
 world:'biome cold-biome ocean-biome nether-biome end-biome wood flower crop ore stone structure light nether-block end-block sculk copper amethyst mud slab stair',
 everyday:'mode update chest sherd trial banner instrument status advancement boat sign villager-type',
};
const tiers=[['surface','plankton',10],['sunlit','schooler',30],['twilight','rare',60],['midnight','deep',85],['abyss','krillion',100]];
const minecraft={version:1,count:0,categories:6,generatedFrom:'Independent curated Java Edition fan bank through Tricky Trials and Garden Awakens. Editorial fixed rarity; not exhaustive.',questions:prompts.filter(q=>!excluded.has(q.id)).map(q=>{
 const pack=Object.entries(groups).find(([,ids])=>ids.split(' ').includes(q.id.slice(3)))?.[0]||'everyday';
 const answers=tiers.flatMap(([key,tier,score])=>(q.answers[key]||[]).map((text,i)=>{const [label,...aliases]=text.split('|');return {id:q.id+'-'+key+'-'+i,text:label,aliases,tier,score};}));
 return {id:q.id,category:q.id,pack,prompt:q.text+'.',promptZh:q.text+'.',rule:{kind:'any'},answers};
})};
minecraft.count=minecraft.questions.length;
function compact(bank){const dictionary=[],indices=new Map();return {...bank,format:'compact',dictionary,questions:bank.questions.map(q=>({...q,answers:q.answers.map(({id,text,aliases,score})=>{if(!indices.has(id)){indices.set(id,dictionary.length);dictionary.push({id,text,aliases});}return [indices.get(id),score];})}))};}
const kit='<script src="../../game-save.js?v=22" data-game="ID"></script><script src="../krillion/bridge.js?v=22"></script><script src="../../input-profile.js?v=17"></script><script src="../../game-kit.js?v=17" data-game="ID" data-ready="runtime"></script>';
for(const [id,bank,name] of [['krillion',general,'Krillion'],['minellion',minecraft,'Minellion']]){
 const dir=path.join(root,'..',id);await mkdir(dir,{recursive:true});
 for(const group of Object.keys(groups)){if(bank.questions.filter(q=>q.pack===group).length<7)throw Error('Insufficient questions in '+id+':'+group);}
 await writeFile(path.join(dir,'bank.json'),JSON.stringify(compact(bank)));
 await writeFile(path.join(dir,'index.html'),`<!doctype html><html lang="en" data-edition="${id}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#071322"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'"><title>${name} · édition indépendante</title><link rel="icon" href="${id==='minellion'?'./mascot.svg':'../krillion/mascot.svg'}" type="image/svg+xml"><link rel="stylesheet" href="../krillion/game.css?v=22">${kit.replaceAll('ID',id)}</head><body><div id="root"><p style="color:#dce9f8;font-family:system-ui;text-align:center;padding:25vh 20px">Préparation des questions…</p></div><script src="../krillion/game.js?v=22" defer></script><noscript>Active JavaScript pour jouer.</noscript></body></html>`);
}
const runtime=['react','react-dom','scheduler','loose-envify','js-tokens'];
let notices=await readFile(path.join(root,'LICENSE'),'utf8');
for(const pkg of runtime){const dir=path.dirname(require.resolve(pkg+'/package.json'));let text;for(const name of ['LICENSE','LICENSE.txt']){try{text=await readFile(path.join(dir,name),'utf8');break}catch{}}if(!text)throw Error('Missing license '+pkg);notices+='\n\n'+pkg+'\n'+text;}
await writeFile(path.join(root,'RUNTIME-NOTICES.txt'),notices);
console.log(JSON.stringify({general:general.count,minecraft:minecraft.count,minecraftGroups:Object.fromEntries(Object.keys(groups).map(k=>[k,minecraft.questions.filter(q=>q.pack===k).length]))}));
