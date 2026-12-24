import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {runeQuest} from './src/rune-quest.mjs';
const source=fs.readFileSync(new URL('./src/discovery-art.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source.replace("from './exploration.mjs'",'from '+JSON.stringify(new URL('./src/exploration.mjs',import.meta.url).href)),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {DiscoveryArt,loadDiscoveryArt}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
function sceneMock(){
 const loaded=[],sprites=[];
 const g=new Proxy({}, {get:()=>()=>g});
 const scene={load:{image:(key,path)=>loaded.push({key,path}),spritesheet:(key,path)=>loaded.push({key,path})},textures:{exists:()=>true},add:{image(x,y,key,frame){
  const s={x,y,key,frame,visible:true,setOrigin(){return this;},setDepth(){return this;},setPosition(x,y){this.x=x;this.y=y;return this;},setDisplaySize(w,h){this.w=w;this.h=h;return this;},setAlpha(){return this;},setVisible(v){this.visible=v;return this;},setFrame(f){this.frame=f;return this;},setTexture(k,f){this.key=k;this.frame=f;return this;}};
  sprites.push(s);return s;
 }}};
 return {scene,loaded,sprites,g};
}
test('all map reading tablets and the ancient book have distinct textures; wall cracks stay walls',()=>{
 const {scene,loaded,sprites,g}=sceneMock(),label=()=>{},p={x:480,y:385};loadDiscoveryArt(scene);
 for(const name of ['book','tablet']){assert(loaded.some(a=>a.key==='rune-'+name&&a.path==='/art/battle/rune-'+name+'.webp'));const img=fs.readFileSync(new URL('./public/art/battle/rune-'+name+'.webp',import.meta.url));assert.equal(img.subarray(8,12).toString(),'WEBP');assert(img.length<40000);}
 const art=new DiscoveryArt(scene),q=runeQuest(0,0);
 for(const id of ['vaultClue','vaultPart','eventClueRune']){
  art.begin();art.renderGraph(g,{runeObjects:[{id,kind:'tablet',label:'石碑',x:480,y:390,inscription:'SUN'}],runeHold:{},runeVault:q},p,0,label);art.end();
  assert(sprites.some(s=>s.visible&&s.key==='rune-tablet'));assert(!sprites.some(s=>s.visible&&s.key==='rune-book'));
  const glyphs=sprites.filter(s=>s.visible&&s.key==='rune-glyphs');assert.deepEqual(glyphs.map(s=>s.frame),[18,20,13]);assert(glyphs.every(s=>s.y===364&&s.w<=21));
 }
 art.begin();art.renderGraph(g,{runeObjects:[{id:'lexicon',kind:'tablet',art:'book',label:'精靈古籍',x:480,y:385,inscription:'ELF'}],runeHold:{},runeVault:q},p,0,label);art.end();
 assert(sprites.some(s=>s.visible&&s.key==='rune-book'));assert(!sprites.some(s=>s.visible&&s.key==='rune-tablet'));
 art.begin();art.render(g,{room:{type:'discovery',puzzle:q,tablet:{id:'tablet',kind:'tablet',x:480,y:135}}},p,0,label);art.end();
 assert(sprites.some(s=>s.visible&&s.key==='rune-tablet'));
 art.begin();art.renderGraph(g,{runeObjects:[],runeHold:{},runeVault:q,crack:{x:200,y:200}},p,0,label);art.end();
 assert(sprites.some(s=>s.visible&&s.key==='discovery-props'&&s.frame===0));assert(!sprites.some(s=>s.visible&&s.key==='rune-tablet'));
});
