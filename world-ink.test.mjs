import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync,existsSync} from 'node:fs';
import {stages,createGame,addPlayer,step,setInput,freshProfile} from './src/engine.mjs';
import {WORLD_STAGES,WORLD_HEROES,WORLD_MOBS,WORLD_HERO_CELL,WORLD_BOSS_CELL,WORLD_MOB_CELL,worldActorArt,worldBossSize,inkFloorFile,worldFloatEvents} from './src/world-ink.mjs';
import {PLAYER_GAIT_STEP,forestHeroFrame} from './src/forest-showcase.mjs';
import {ActorMotionTracker,visualMotionScope} from './src/actor-motion.mjs';
function checkWebp(name,w,h){const b=readFileSync('public/art/battle/'+name);assert.equal(b.toString('ascii',8,12),'WEBP',name);const t=b.toString('ascii',12,16);const actual=t==='VP8X'?[b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]:[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];assert.deepEqual(actual,[w,h],name);assert(b.length<450000,name);}
test('all stage floors, hero, boss, normal mob and summon atlases are complete and bounded',()=>{
 assert.deepEqual(WORLD_STAGES,[...stages.map(s=>s.id),'training']);
 for(const id of WORLD_STAGES)checkWebp(inkFloorFile(id),id==='forest'?1152:960,id==='forest'?768:640);
 for(const id of WORLD_HEROES)checkWebp('world-hero-'+id+'.webp',WORLD_HERO_CELL*4,WORLD_HERO_CELL*2);
 for(const id of WORLD_STAGES.filter(k=>!['forest','training','redsand','quicksand','suntemple','goldentomb','suncrown','tidecoast','shipgrave','thundertrench','abysscity','seathrone','cloudroad','mirrorhall','clocktower','skytemple','skythrone','lavavein','magnetcave','deepchasm','silknest'].includes(k)))checkWebp('world-boss-'+id+'.webp',WORLD_BOSS_CELL*2,WORLD_BOSS_CELL*2);
 for(const id of WORLD_MOBS)checkWebp('world-mob-'+id+'.webp',WORLD_MOB_CELL*2,WORLD_MOB_CELL*2);
 const normal=[...new Set(stages.flatMap(s=>s.waves.flat()).filter(x=>x!=='boss'))];
 assert.equal(normal.length,95);
 for(const kind of normal)assert(worldActorArt({kind,hp:1},'forest',null));
});
test('slower gait advances only after 28 distance, stays still when stopped and does not change speed',()=>{
 assert.equal(PLAYER_GAIT_STEP,28);
 assert.equal(forestHeroFrame({}, {moving:true,distance:0}),1);
 assert.equal(forestHeroFrame({}, {moving:true,distance:27.9}),1);
 assert.equal(forestHeroFrame({}, {moving:true,distance:28}),2);
 assert.equal(forestHeroFrame({}, {moving:true,distance:56}),3);
 assert.equal(forestHeroFrame({}, {moving:true,distance:84}),1);
 assert.equal(forestHeroFrame({}, {moving:false,distance:56}),0);
 const g=createGame('forest',false,true,()=>.15,{advanced:true,difficulty:'normal'}),p=addPlayer(g,'solo','warrior',freshProfile());step(g,.05);
 const tracks=new ActorMotionTracker(),frames=new Set();
 for(let i=0;i<60;i++){setInput(g,'solo',{dx:1,dy:0});step(g,1/60);tracks.begin(visualMotionScope(g),i*16.7);const before=JSON.stringify(g);const a=worldActorArt(p,'forest',tracks.observe(p));frames.add(a.frame);assert.equal(JSON.stringify(g),before);}
 assert(frames.size>=3);
});
test('the approved forest art is preserved, giant and split boss sizes keep the original hierarchy',()=>{
 assert.equal(worldActorArt({job:'warrior'},'forest',null).key,'forest-showcase-hero');
 assert.equal(worldActorArt({kind:'boss'},'forest',null).key,'forest-showcase-boss');
 assert.equal(worldBossSize('temple',{kind:'boss',moonKnightEnhanced:true}),2*worldBossSize('temple',{kind:'boss'}));
 assert.equal(worldBossSize('marsh',{kind:'boss',mushroomChild:true}),.7*worldBossSize('marsh',{kind:'boss'}));
 assert(worldBossSize('rose',{kind:'boss'})>worldBossSize('forest',{kind:'boss'}));
 assert.equal(worldActorArt({kind:'boss',secretGuardian:true},'forest',null),null);
 const event={kind:'damage',x:300,y:300,text:'248',ttl:.6,crit:true};const before=structuredClone(event);
 const [out]=worldFloatEvents([event],[{kind:'boss',x:300,y:320}], 'rose');assert.equal(out.text,event.text);assert.equal(out.ttl,event.ttl);assert.deepEqual(event,before);
});
