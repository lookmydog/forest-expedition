import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {runeQuest} from './src/rune-quest.mjs';
import {graphEventRoom,discoveryRoom,advanceGraphPatrol} from './src/exploration.mjs';
import {PATROL_MOTION,PATROL_ATLASES,patrolPose} from './src/patrol-motion.mjs';
import {travelerFrame,recordTravelerTravel} from './src/traveler-motion.mjs';
import {worldPatrolArt,worldActorArt,WORLD_MOB_ORIGIN_Y,WORLD_MOB_FOOT_OFFSET} from './src/world-ink.mjs';
import {stages} from './src/engine.mjs';
import {PROP_DISPLAY} from './src/world-prop-layout.mjs';
const source=fs.readFileSync(new URL('./src/discovery-art.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source.replace("from './world-prop-layout.mjs'",'from '+JSON.stringify(new URL('./src/world-prop-layout.mjs',import.meta.url).href)).replace("from './exploration.mjs'",'from '+JSON.stringify(new URL('./src/exploration.mjs',import.meta.url).href)).replace("from './patrol-motion.mjs'",'from '+JSON.stringify(new URL('./src/patrol-motion.mjs',import.meta.url).href)).replace("from './traveler-motion.mjs'",'from '+JSON.stringify(new URL('./src/traveler-motion.mjs',import.meta.url).href)).replace("from './world-ink.mjs'",'from '+JSON.stringify(new URL('./src/world-ink.mjs',import.meta.url).href)),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {DiscoveryArt,loadDiscoveryArt}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
function sceneMock(){
 const loaded=[],sprites=[];
 const g=new Proxy({}, {get:()=>()=>g});
 const scene={load:{image:(key,path)=>loaded.push({key,path}),spritesheet:(key,path)=>loaded.push({key,path})},textures:{exists:()=>true},add:{image(x,y,key,frame){
  const s={x,y,key,frame,texture:{key},visible:true,setOrigin(x,y){this.ox=x;this.oy=y;return this;},setDepth(){return this;},setPosition(x,y){this.x=x;this.y=y;return this;},setDisplaySize(w,h){this.w=w;this.h=h;return this;},setAlpha(alpha){this.alpha=alpha;return this;},setFlipX(flip){this.flip=flip;return this;},setAngle(angle){this.angle=angle;return this;},setVisible(v){this.visible=v;return this;},setFrame(f){this.frame=f;return this;},setTexture(k,f){this.key=k;this.texture.key=k;this.frame=f;return this;}};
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

test('merchant NPC uses new painted texture in legacy and connected shops, remains visible after purchase',()=>{
 const {scene,loaded,sprites,g}=sceneMock(),label=()=>{},p={profile:{materials:30,inventory:[]},hp:20,maxHp:100,potions:1};loadDiscoveryArt(scene);
 assert(loaded.some(x=>x.key==='merchant-npc'&&x.path==='/art/battle/merchant-npc.webp'));
 const art=new DiscoveryArt(scene);
 for(const room of [discoveryRoom('merchant'),graphEventRoom('shop')]){
  for(const claimed of [false,true]){room.claimed=claimed;art.begin();art.render(g,{room},p,0,label);art.end();
   const npc=sprites.find(s=>s.visible&&s.key==='merchant-npc');assert(npc);assert.equal(npc.alpha,1);assert.equal(npc.w,PROP_DISPLAY.merchant);assert.equal(npc.x,room.npc.x);assert.equal(npc.y,room.npc.y+7);
   assert.equal(sprites.filter(s=>s.visible&&s.key==='discovery-props').length,room.options.length);
  }
 }
});
test('every patrol guard renders distinct atlas frames during actual movement and flips when reversing',()=>{
 const {scene,loaded,sprites,g}=sceneMock(),label=()=>{},art=new DiscoveryArt(scene);loadDiscoveryArt(scene);
 for(let i=0;i<PATROL_ATLASES.length;i++)assert(loaded.some(x=>x.key==='patrol-'+i&&x.path==='/art/battle/patrol-'+i+'.webp'));
 for(const kind of Object.keys(PATROL_MOTION)){
  const room=graphEventRoom('patrol'),q=room.patrol;q.kind=kind;const seen=new Set();
  for(let i=0;i<20;i++){advanceGraphPatrol(q,.05);art.begin();art.render(g,{room},null,0,label);art.end();const s=sprites.find(x=>x.visible&&x.key===PATROL_MOTION[kind].key);assert(s);seen.add(s.frame);assert.equal(s.x,q.x);assert.equal(s.flip,kind==='wolf');}
  assert.equal(seen.size,4,kind);
  q.next=0;advanceGraphPatrol(q,.05);art.begin();art.render(g,{room},null,0,label);art.end();assert.equal(sprites.find(s=>s.visible&&s.key===PATROL_MOTION[kind].key).flip,kind!=='wolf',kind);
  room.patrol.engaged=true;art.begin();art.render(g,{room},null,0,label);art.end();assert(!sprites.some(s=>s.visible&&s.key===PATROL_MOTION[kind].key));
 }
});

test('rescue traveler uses painted waiting, walking and safe idle sprites without affecting other pooled art',()=>{
 const {scene,loaded,sprites,g}=sceneMock(),label=()=>{},art=new DiscoveryArt(scene);loadDiscoveryArt(scene);
 assert(loaded.some(x=>x.key==='traveler-npc'));
 const room=graphEventRoom('rescue');art.begin();art.render(g,{room},null,0,label);art.end();
 assert(sprites.some(s=>s.visible&&s.key==='traveler-npc'&&s.frame===0));
 room.rescue.started=true;const n={...room.npc,walking:false},graph={current:'event2'},escort={room:'event2',target:'battle3',npc:n,completed:false};
 const frames=new Set();for(let i=0;i<8;i++){const x=n.x;n.x-=10;recordTravelerTravel(n,x,n.y);art.begin();art.render(g,{room,graph,escort},null,0,label);art.end();
  const s=sprites.find(s=>s.visible&&s.key==='traveler-npc');assert(s.flip);frames.add(s.frame);}
 assert.deepEqual([...frames].sort(),[2,3,4,5]);n.walking=false;escort.completed=true;
 art.begin();art.render(g,{room,graph,escort},null,0,label);art.end();assert(sprites.some(s=>s.visible&&s.key==='traveler-npc'&&s.frame===1));
 const shop=graphEventRoom('shop');art.begin();art.render(g,{room:shop}, {hp:10,maxHp:20,potions:1,profile:{materials:30,inventory:[]}},0,label);art.end();
 assert(sprites.some(s=>s.visible&&s.key==='merchant-npc'&&!s.flip));assert(!sprites.some(s=>s.visible&&s.key==='traveler-npc'));assert.equal(travelerFrame({walking:true,traveled:60},false,true),1);
});

test('every stage patrol uses exactly the V3 combat atlas, walk cadence, facing, ground pivot and size before detection',()=>{
 const {scene,sprites,g}=sceneMock(),label=()=>{},art=new DiscoveryArt(scene);
 for(const stage of stages.slice(0,15)){
  const room=graphEventRoom('patrol'),q=room.patrol;q.kind=stage.waves[1][0];const seen=new Set();
  let last;
  for(let i=0;i<20;i++){
   advanceGraphPatrol(q,.05);
   const before=structuredClone(q),descriptor=worldPatrolArt(q,stage.id),combat=worldActorArt({...q,patrolGuard:true,hp:50},stage.id,{distance:q.patrolDistance,moving:q.patrolMoving,flip:q.patrolFlip});
   assert.equal(descriptor.key,combat.key,stage.id);assert.equal(descriptor.size,combat.size);assert.equal(descriptor.frame,combat.frame);
   art.begin();art.render(g,{stage:stage.id,room},null,0,label);art.end();
   const s=sprites.find(x=>x.visible&&x.key===descriptor.key);assert(s,stage.id);assert.equal(s.w,combat.size);assert.equal(s.h,combat.size);assert.equal(s.frame,combat.frame);assert.equal(s.x,q.x);assert.equal(s.y,q.y+WORLD_MOB_FOOT_OFFSET);assert.equal(s.oy,WORLD_MOB_ORIGIN_Y);assert.equal(s.flip,false);assert.deepEqual(q,before);seen.add(s.frame);last=descriptor;
  }
  assert.equal(seen.size,8,stage.id);
  q.next=0;advanceGraphPatrol(q,.05);art.begin();art.render(g,{stage:stage.id,room},null,0,label);art.end();assert.equal(sprites.find(s=>s.visible&&s.key===last.key).flip,true,stage.id);
  const idle=worldPatrolArt({...q,patrolMoving:false},stage.id),reduced=worldPatrolArt(q,stage.id,null,true);
  assert.notEqual(idle.key,last.key);assert.equal(reduced.key,idle.key);assert.equal(reduced.size,last.size);
  const attack=worldPatrolArt({...q,patrolGuard:true,attackPose:.3,attackFacing:0},stage.id);assert.equal(attack.key,last.key);assert.equal(attack.size,last.size);assert.equal(attack.flip,false);assert.notEqual(attack.frame,idle.frame);
  q.engaged=true;art.begin();art.render(g,{stage:stage.id,room},null,0,label);art.end();assert(!sprites.some(s=>s.visible&&s.key===last.key));
 }
});
test('V3 traveler waiting, walking and safe arrival share a one-person-scale sprite and name anchor follows the feet',()=>{
 const {scene,sprites,g}=sceneMock(),art=new DiscoveryArt(scene),room=graphEventRoom('rescue'),labels=[],label=(x,y,text)=>labels.push({x,y,text});
 art.begin();art.render(g,{stage:'forest',room},null,0,label);art.end();let s=sprites.find(q=>q.visible&&q.key==='traveler-npc');assert.equal(s.w,128);assert.equal(s.h,128);assert.equal(s.frame,0);assert.equal(labels[0].y,room.npc.y);
 room.rescue.started=true;const n={...room.npc,walking:true,traveled:50},graph={current:'event2'},escort={npc:n,room:'event2',target:'battle3',completed:false};
 art.begin();art.render(g,{stage:'forest',room,graph,escort},null,0,label);art.end();s=sprites.find(q=>q.visible&&q.key==='traveler-npc');assert.equal(s.w,128);assert(s.frame>=2);assert.equal(labels.at(-1).y,n.y);
 n.walking=false;escort.completed=true;art.begin();art.render(g,{stage:'forest',room,graph,escort},null,0,label);art.end();s=sprites.find(q=>q.visible&&q.key==='traveler-npc');assert.equal(s.w,128);assert.equal(s.frame,1);
});
