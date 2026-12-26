import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {difficultyKey,DIFFICULTY_IDS} from './src/difficulty.mjs';
import {attackContains,attackZones,attackOutline,attackExit} from './src/attack-geometry.mjs';
import {MOON_PATTERNS,MOON_COLLAPSE_RETURN,MOON_GROUND_TIME,MOON_COLLAPSE_RADIUS,MOON_FAN_WAVE_LIFE,MOON_FAN_WAVE_SPEED_MULTIPLIER,allocateMoonKnight,moonKnightScale,moonTelegraph,moonWaves,moonWaveZone,collapseMoon,collapseReturn,moonOutline} from './src/moon-knight.mjs';
const clears=Object.fromEntries(stages.flatMap(s=>DIFFICULTY_IDS.map(d=>[difficultyKey(s.id,d),1])));
function arena(pattern=0,difficulty='normal',party=false,job='warrior'){
 const g=createGame('temple',false,true,()=>.15,{advanced:true,difficulty,party,partyKit:party});g.totalWaves=1;
 const p=addPlayer(g,'solo',job,{level:20,clears});g.partyLobby=false;step(g,.05);
 const boss=g.enemies.find(e=>e.kind==='boss');assert(boss?.moonKnightEnhanced);
 g.enemies=[boss];g.walls=[];g.terrain=null;g.hazards=[];
 Object.assign(boss,{x:480,y:240,cd:.01,pattern,recovery:0,frozen:0,stagger:0});Object.assign(p,{x:480,y:415,inv:0});step(g,.05);
 assert.equal(boss.telegraph.pattern,MOON_PATTERNS[pattern]);return {g,p,boss};
}
const xy=(q,a,r)=>({x:q.x+Math.cos(a)*r,y:q.y+Math.sin(a)*r});
test('2x HP and 2x visual size apply once; legacy health percent and other boss sprites preserved',()=>{
 const e={hp:25,maxHp:100,kind:'boss'};allocateMoonKnight(e);assert.equal(e.hp,50);assert.equal(e.maxHp,200);allocateMoonKnight(e);assert.equal(e.hp,50);
 assert.equal(moonKnightScale('temple',e),2);assert.equal(moonKnightScale('temple',{...e,secretGuardian:true}),1);assert.equal(moonKnightScale('shrine',e),1);
 for(const d of DIFFICULTY_IDS){const {boss}=arena(0,d);const hp=boss.maxHp;allocateMoonKnight(boss);assert.equal(boss.maxHp,hp);}
});
test('three fan waves have staggered travel and remain within the fan, not a flat area instant hit',()=>{
 const {g,p,boss}=arena(0);const q=boss.telegraph;
 const waves=moonWaves(boss,q);assert.equal(waves.length,3);assert(waves[0].delay<waves[1].delay&&waves[1].delay<waves[2].delay);
 for(const h of waves)for(let i=0;i<=20;i++){const z=moonWaveZone(h,h.life*i/20),a=Math.atan2(z.y-boss.y,z.x-boss.x);assert(Math.abs(a-q.angle)<q.halfAngle);}
 const hp=p.hp;q.remaining=.01;step(g,.05);assert.equal(g.hazards.filter(h=>h.kind==='moonWave').length,3);assert.equal(p.hp,hp);
 boss.frozen=100;
 let hit=false;
 for(let i=0;i<30;i++){const h=g.hazards.find(h=>h.kind==='moonWave'&&h.delay<=0);if(h){const z=moonWaveZone(h,Math.min(h.age+.05,h.life));Object.assign(p,xy(z,z.angle+Math.PI,z.radius*.87),{inv:0});}step(g,.05);if(p.hp<hp){hit=true;break;}}
 assert(hit);
});
test('two rotating crescent projectiles simultaneously travel out and return with independent hit IDs',()=>{
 const {g,p,boss}=arena(1),q=boss.telegraph;const pair=moonWaves(boss,q);assert.equal(pair.length,2);assert(pair.every(h=>h.delay===0));
 for(const h of pair){const a=moonWaveZone(h,0),b=moonWaveZone(h,h.life/2),c=moonWaveZone(h,h.life);assert(Math.hypot(a.x-c.x,a.y-c.y)<1e-6);assert(Math.hypot(b.x-a.x,b.y-a.y)>300);assert.notEqual(a.angle,b.angle);}
 q.remaining=.01;step(g,.05);const first=g.hazards[0];assert.equal(g.hazards.length,2);boss.frozen=100;const z=moonWaveZone(first,first.age+.05);Object.assign(p,xy(z,z.angle+Math.PI,z.radius*.8),{inv:0});const hp=p.hp;step(g,.05);assert(p.hp<hp);assert(first.hitIds.includes(p.id));
 const after=p.hp;g.hazards=[first];for(let i=0;i<8;i++){const z=moonWaveZone(first,first.age+.05);Object.assign(p,xy(z,z.angle+Math.PI,z.radius*.85),{inv:0});step(g,.05);}assert.equal(p.hp,after);
 boss.hp=0;step(g,.05);assert(!g.hazards.some(h=>h.kind==='moonWave'));
});
test('ground slash uses three sequential fixed crescents, each 1s and the next aims at current position',()=>{
 const {g,p,boss}=arena(2);let old=NaN;
 for(let i=1;i<=3;i++){const q=boss.telegraph;assert.equal(q.strike,i);assert.equal(q.total,MOON_GROUND_TIME);assert.notEqual(q.angle,old);assert(attackContains(p,q));old=q.angle;
  const hp=p.hp;q.remaining=.01;step(g,.05);assert(p.hp<hp);p.inv=0;
  if(i<3){const follow=boss.telegraph;assert.equal(follow.strike,i+1);assert.notEqual(follow.angle,old);}
 }
 assert.equal(boss.telegraph,undefined);
 assert.equal(g.fx.filter(f=>f.pattern===MOON_PATTERNS[2]).length,3);
});
test('collapse lens and crescent partition the exact same circle, including edge-safe orientation',()=>{
 for(const target of [{x:480,y:320},{x:40,y:40},{x:920,y:600},{x:42,y:590}]){
 const q=collapseMoon(target),r=collapseReturn(q);assert.equal(q.radius,MOON_COLLAPSE_RADIUS);assert.equal(r.radius,q.radius);assert.equal(r.x,q.x);assert.equal(r.y,q.y);assert.equal(r.angle,q.angle);assert.equal(r.shift,q.shift);assert.equal(r.total,.95);
 const safe=xy(q,q.angle+Math.PI,q.radius*.7);assert(safe.x>=38&&safe.x<=922&&safe.y>=38&&safe.y<=602);assert(!attackContains(safe,q));assert(attackContains(safe,r));
 for(let dx=-q.radius-20;dx<=q.radius+20;dx+=9)for(let dy=-q.radius-20;dy<=q.radius+20;dy+=9){const p={x:q.x+dx,y:q.y+dy};assert.equal(Number(attackContains(p,q))+Number(attackContains(p,r)),Math.hypot(dx,dy)<q.radius?1:0);}
 const outline=attackOutline(q);assert(outline.every(p=>Math.hypot(p.x-q.x,p.y-q.y)<=q.radius+1e-6));assert(attackZones(q)[0].shift===q.shift);
 const exit=attackExit(target,q);assert(Math.hypot(exit.x,exit.y)>0);
 }
});
test('collapse first strike spares crescent, keeps circle, second strikes only former refuge',()=>{
 for(const difficulty of DIFFICULTY_IDS){
 const {g,p,boss}=arena(3,difficulty),q=boss.telegraph;assert.equal(q.pattern,MOON_PATTERNS[3]);const safe=xy(q,q.angle+Math.PI,q.radius*.7);
 Object.assign(p,safe,{inv:0});const hp=p.hp;q.remaining=.01;step(g,.05);assert.equal(p.hp,hp);
 const r=boss.telegraph;assert.equal(r.pattern,MOON_COLLAPSE_RETURN);assert.equal(r.x,q.x);assert.equal(r.y,q.y);assert.equal(r.shift,q.shift);assert.equal(r.radius,q.radius);
 Object.assign(p,safe,{inv:0});r.remaining=.01;step(g,.05);assert(p.hp<hp);assert(!boss.telegraph);
 const f=g.fx.find(f=>f.pattern===MOON_COLLAPSE_RETURN);assert(f&&f.shape==='moonCrescent'&&f.shift===r.shift);
 }
});
test('collapse escape after first impact also works in engine: move to lens then second strike misses',()=>{
 const {g,p,boss}=arena(3),q=boss.telegraph;Object.assign(p,xy(q,q.angle+Math.PI,q.radius*.7),{inv:0});q.remaining=.01;const hp=p.hp;step(g,.05);
 Object.assign(p,{x:q.x,y:q.y,inv:0});boss.telegraph.remaining=.01;step(g,.05);assert.equal(p.hp,hp);
});

test('expanded collapse has a 540-unit diameter and ordinary movement escapes both hits at center and four corners',()=>{
 assert.equal(MOON_COLLAPSE_RADIUS,270);
 for(const job of ['warrior','mage','archer','fox','cat','flower','summoner'])for(const pos of [{x:480,y:320},{x:40,y:40},{x:920,y:40},{x:40,y:600},{x:920,y:600}]){
  const {g,p,boss}=arena(3,'normal',false,job);Object.assign(p,pos,{inv:0});
  const q=collapseMoon(p);boss.telegraph=q;const hp=p.hp;
  const dx=-Math.cos(q.angle),dy=-Math.sin(q.angle);
  // Wait for the refuge to be revealed before steering toward it.
  for(let i=0;i<6;i++)step(g,.05);
  for(let i=0;i<30&&boss.telegraph===q;i++){
   const danger=attackContains(p,q,8);
   setInput(g,p.id,{dx:danger?dx:0,dy:danger?dy:0});step(g,.05);
  }
  assert.equal(p.hp,hp,job+' stage 1 '+JSON.stringify(pos));assert.equal(boss.telegraph.pattern,MOON_COLLAPSE_RETURN);
  const r=boss.telegraph;
  for(let i=0;i<25&&boss.telegraph===r;i++){
   const danger=attackContains(p,r,8);
   setInput(g,p.id,{dx:danger?-dx:0,dy:danger?-dy:0});step(g,.05);
  }
  assert.equal(p.hp,hp,job+' stage 2 '+JSON.stringify(pos));assert(!boss.telegraph);
 }
});

test('three half-moon projectiles move along the identical trajectory 50% faster without affecting the return pair',()=>{
 const {boss}=arena(0),q=boss.telegraph,waves=moonWaves(boss,q);
 assert.equal(MOON_FAN_WAVE_SPEED_MULTIPLIER,1.5);
 assert(Math.abs(MOON_FAN_WAVE_LIFE*1.5-1.42)<1e-9);
 for(const h of waves){
  assert.equal(h.life,MOON_FAN_WAVE_LIFE);assert.equal(h.delay,h.index*.19);assert.equal(h.radius,55);
  for(let i=0;i<=20;i++){
   const t=h.life*i/20,a=moonWaveZone(h,t),b=moonWaveZone({...h,life:1.42},t*1.5);
   assert(Math.hypot(a.x-b.x,a.y-b.y)<1e-7);assert(Math.abs(a.angle-b.angle)<1e-7);
  }
 }
 const pair=moonWaves(boss,{...q,pattern:MOON_PATTERNS[1]});
 assert(pair.every(h=>h.life===2.25&&h.delay===0));
});
