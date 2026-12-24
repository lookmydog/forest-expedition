import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {mechanismLayout,mechanismPhase,mechanismContains} from './src/trap-room.mjs';
import {trapArtLayout,sealArtLayout,sealGateTexture} from './src/dungeon-art-layout.mjs';
const phase=(tr,n)=>({...tr,warning:n===1,active:n===2,progress:.5});
test('every trap phase uses dedicated art aligned to the authoritative damage shape, both beam orientations',()=>{
 for(let v=0;v<3;v++){
  const {traps,seals}=mechanismLayout(v);
  for(const tr of traps)for(let n=0;n<3;n++){
   const t=phase(tr,n),parts=trapArtLayout(t);
   if(tr.kind==='beam'){
    const horizontal=tr.w>=tr.h,emitters=parts.filter(p=>p.texture==='trap-props');
    assert.equal(emitters.length,2);assert(emitters.every(p=>p.frame===6+n));
    const beam=parts.find(p=>p.texture==='trap-beam');
    if(n!==2)assert.equal(beam,undefined);
    else {assert.equal(beam.x,tr.x);assert.equal(beam.y,tr.y);assert.equal(beam.angle,horizontal?0:90);assert.equal(beam.w,horizontal?tr.w:tr.h);assert.equal(beam.h,horizontal?tr.h:tr.w);}
   }else{
    assert.equal(parts.length,1);const p=parts[0];assert.equal(p.frame,(tr.kind==='spikes'?0:3)+n);
    assert.equal(p.x,tr.x);assert.equal(p.y,tr.y);assert.equal(p.w,2*tr.radius);assert.equal(p.h,2*tr.radius);
    if(tr.kind==='ring')assert(!mechanismContains(tr,tr.x,tr.y));
   }
  }
  for(const s of seals){assert.equal(sealArtLayout(s).frame,9);assert.equal(sealArtLayout({...s,lit:true}).frame,11);}
 }
});
test('all painted door and trap assets are WebP and gate selection never changes generic portals',()=>{
 for(const n of ['seal-gate-locked','seal-gate-open','trap-props','trap-beam']){
  const asset=fs.readFileSync(new URL('./public/art/battle/'+n+'.webp',import.meta.url));assert.equal(asset.subarray(8,12).toString(),'WEBP');assert(asset.length<300000);
 }
 assert.equal(sealGateTexture({sealGate:true,locked:true}),'seal-gate-locked');
 assert.equal(sealGateTexture({sealGate:true,locked:false}),'seal-gate-open');
 assert.equal(sealGateTexture({locked:false}),null);
});
const compile=async(file,replacements={})=>{
 let source=fs.readFileSync(new URL(file,import.meta.url),'utf8');
 // Stub Phaser color/typing and the static fallback wall routine for this
 // isolated renderer test; all layout and phase computations are real.
 source=source.replace("import Phaser from 'phaser';","const Phaser={Display:{Color:{GetColor:()=>0xffffff}}};").replace("import {wallArt} from './art';","const wallArt=()=>{};");
 source=source.replace(/from '(\.\/[^']+\.mjs)'/g,(_,path)=>"from "+JSON.stringify(new URL('./src/'+path.slice(2),import.meta.url).href));
 const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
};
function sceneMock(){
 const sprites=[],loaded=[],missing=new Set(),calls=[];
 const g=new Proxy({}, {get:(_,key)=>(...args)=>{calls.push([key,...args]);return g;}});
 const scene={load:{image:(key,path)=>loaded.push({key,path}),spritesheet:(key,path)=>loaded.push({key,path})},textures:{exists:key=>!missing.has(key)},add:{image(x,y,key,frame){
  const s={x,y,texture:{key},frame,visible:true,width:144,height:144,setOrigin(){return this;},setDepth(){return this;},setPosition(x,y){this.x=x;this.y=y;return this;},setDisplaySize(w,h){this.w=w;this.h=h;return this;},setAlpha(a){this.alpha=a;return this;},setVisible(v){this.visible=v;return this;},setAngle(a){this.angle=a;return this;},setTexture(k,f){this.texture.key=k;this.frame=f;return this;},clearTint(){this.tint=null;return this;},setTint(t){this.tint=t;return this;}};
  sprites.push(s);return s;
 }}};
 return {scene,sprites,loaded,calls,g,missing};
}
test('actual renderer pools trap sprites and keeps vector danger boundaries even with painted art',async()=>{
 const {MechanismArt,loadRoomArt,drawMechanism,drawSeal}=await compile('./src/room-art.ts');
 const {scene,sprites,g,calls,loaded,missing}=sceneMock();loadRoomArt(scene);
 assert(loaded.some(p=>p.key==='trap-props'));assert(loaded.some(p=>p.key==='trap-beam'));
 const art=new MechanismArt(scene),paint={ground(){throw Error('generic effects must not replace loaded trap artwork');}};
 const {traps,seals}=mechanismLayout(2);art.begin();for(const tr of traps)drawMechanism(g,phase(tr,2),0,paint,art);drawSeal(g,seals[0],0,paint,art);art.end();
 assert.equal(sprites.filter(x=>x.visible&&x.texture.key==='trap-beam').length,2);
 assert(sprites.some(x=>x.texture.key==='trap-beam'&&x.angle===90));
 assert(sprites.some(x=>x.texture.key==='trap-props'&&x.frame===2));assert(sprites.some(x=>x.texture.key==='trap-props'&&x.frame===5));
 assert(calls.some(v=>v[0]==='strokeRect'&&v[3]===traps[1].w&&v[4]===traps[1].h));
 assert(calls.some(v=>v[0]==='strokeCircle'&&v[3]===traps[2].inner));
 art.begin();drawSeal(g,{...seals[0],lit:true},0,paint,art);art.end();
 assert.equal(sprites.filter(x=>x.visible).length,1);assert.equal(sprites[0].frame,11);
 art.begin();missing.add('trap-props');drawMechanism(g,phase(traps[0],1),0,{ground(){}},art);art.end();assert(!sprites.some(x=>x.visible));assert(calls.some(v=>v[0]==='strokeCircle'&&v[3]===traps[0].radius));
});
test('gate renderer changes sealed to open art, restores normal texture and tint without stale state',async()=>{
 const old=globalThis.window;globalThis.window={matchMedia:()=>({matches:true})};
 try{
 const {BattleVisuals,loadVisuals}=await compile('./src/visuals.ts');
 const {scene,sprites,g,loaded,missing}=sceneMock();loadVisuals(scene);
 assert(loaded.some(p=>p.key==='seal-gate-locked'));assert(loaded.some(p=>p.key==='seal-gate-open'));
 const art=new BattleVisuals(scene,{cheap:true});const gate={x:480,y:90,radius:41,sealGate:true,locked:true};
 art.begin();assert(art.gate(g,gate,0xc6a16d,0));art.end();let s=sprites[1];assert.equal(s.texture.key,'seal-gate-locked');assert.equal(s.tint,null);
 gate.locked=false;art.begin();art.gate(g,gate,0xebc481,0);art.end();assert.equal(s.texture.key,'seal-gate-open');
 art.begin();art.gate(g,{x:340,y:320,radius:41},0x9dece8,0);art.end();assert.equal(s.texture.key,'painted-gate');assert(s.tint!==null);
 missing.add('seal-gate-locked');gate.locked=true;assert.equal(art.hasSealedGateArt(gate),false);art.begin();art.gate(g,gate,0xc6a16d,0);art.end();assert.equal(s.texture.key,'painted-gate');
 }finally{globalThis.window=old;}
});
