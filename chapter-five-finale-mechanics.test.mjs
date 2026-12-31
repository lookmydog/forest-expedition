import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {chapter5Start,c5SafeWedge} from './src/chapter-five-boss.mjs';
import {attackContains,attackZones} from './src/attack-geometry.mjs';
import {c5ImpactInk,c5BossActorInk} from './src/chapter-five-boss-fx.mjs';
const clears={...Object.fromEntries(stages.map(s=>[s.id,1])),fenrir20:1};
const dt=1/60,tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,dt)};
function make(stage,form=1){
 const g=createGame(stage,false,true,()=>.2,{advanced:true,difficulty:'normal'});
 g.totalWaves=1;const p=addPlayer(g,'solo','warrior',{level:60,clears});tick(g);
 const e=g.enemies.find(v=>v.kind==='boss');g.enemies=[e];g.walls=[];
 Object.assign(e,{x:480,y:285,cd:999,c5Cycle:0,c5Form:form});
 if(form===2)e.hp=Math.floor(e.maxHp*.45);
 Object.assign(p,{x:640,y:350,inv:0});return {g,p,e};
}
const point=(e,a,r=120)=>({x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r});
const safeFraction=(q)=>Array.from({length:360},(_,i)=>point(q,(i+.5)*Math.PI/180)).filter(p=>!attackZones(q).some(z=>attackContains(p,z))).length;
for(const [roll,dir] of [[.499,1],[.5,-1]])test('Eclipse '+(dir===1?'clockwise':'counterclockwise')+' 60/90 degrees; real strike and 2 s opening',()=>{
 const {g,e,p}=make('suncrown',2);chapter5Start(g,e,p,4,()=>roll);const a=e.telegraph.safeAngle;
 assert.equal(e.c5EclipseDir,dir);assert.equal(e.telegraph.safeHalf,Math.PI/6);assert.equal(safeFraction(e.telegraph),60);
 assert(c5BossActorInk(e,0).every(x=>x.frame===34));
 // Actual first strike: standing in the 60-degree safe sector is harmless.
 Object.assign(p,point(e,a),{inv:0});const hp=p.hp;
 while(e.telegraph?.part===0)tick(g);assert.equal(p.hp,hp);
 while(!e.telegraph)tick(g);
 assert.equal(e.telegraph.part,1);assert.equal(safeFraction(e.telegraph),90);assert.equal(e.telegraph.safeTurn.dir,dir);
 const first=e.telegraph.safeAngle;tick(g,40);const mid=e.telegraph.safeAngle;
 assert((mid-first)*dir>0&&Math.abs(mid-first)<Math.PI);assert.equal(safeFraction(e.telegraph),90);
 while(e.telegraph.remaining>e.telegraph.safeTurn.lock*.95)tick(g);
 const final=e.telegraph.safeAngle;
 assert(Math.abs(final-a-dir*Math.PI)<1e-8);assert.equal(safeFraction(e.telegraph),90);
 tick(g,8);assert.equal(e.telegraph.safeAngle,final);Object.assign(p,point(e,final),{inv:0});
 while(e.telegraph)tick(g);assert.equal(p.hp,hp);assert.equal(e.recovery,2);
 assert(g.fx.filter(x=>x.kind==='chapter5Strike'&&x.pattern==='日蝕終焉').length>=3);
});
test('Eclipse second strike damages actual unsafe region with either direction',()=>{
 for(const roll of [0,.99]){
  const {g,e,p}=make('suncrown',2);chapter5Start(g,e,p,4,()=>roll);
  Object.assign(p,point(e,e.telegraph.safeAngle));p.inv=0;
  while(e.telegraph?.part===0)tick(g);while(!e.telegraph)tick(g);
  while(e.telegraph.remaining>.2)tick(g);
  Object.assign(p,point(e,e.telegraph.safeAngle+Math.PI),{inv:0});const hp=p.hp;
  while(e.telegraph)tick(g);assert(p.hp<hp);
 }
});
test('50-degree masked danger sectors use one contiguous eclipse; 45-degree sector unchanged',()=>{
 for(const [half,frame] of [[Math.PI/6,34],[Math.PI/4,33]]){
  const zones=c5SafeWedge({x:480,y:285},0,1100,half);
  assert.equal(zones.length,3);
  for(const z of zones)assert.equal(c5ImpactInk({...z,pattern:'日蝕終焉'},.1)[0].frame,frame);
 }
});
function spawnShell(){
 const {g,p,e}=make('quicksand');chapter5Start(g,e,p,4);const before=p.hp;
 let decoy;for(let j=0;j<180&&!decoy;j++){Object.assign(p,{x:480,y:285,inv:0});tick(g);decoy=g.enemies.find(v=>v.c5Decoy&&v.hp>0);}
 assert(decoy);assert.equal(p.hp,before,'shed no instant phantom attack');assert.equal(decoy.hp,250);assert.equal(decoy.telegraph.radius,90);
 return {g,p,e,decoy};
}
test('Live decoy explodes once at exactly 2 seconds, applies real damage and poison; outside is safe',()=>{
 for(const near of [true,false]){
  const {g,p,e,decoy}=spawnShell(),start=p.hp;Object.assign(p,{x:decoy.x+(near?0:105),y:decoy.y,inv:0});
  // Disable unrelated boss casts for isolated test.
  e.recovery=9;e.cd=9;
  while(g.time<decoy.c5DecoyAt-.035){tick(g);assert.equal(p.hp,start);assert(decoy.hp>0);}
  while(decoy.hp>0)tick(g);
  assert(g.time>=decoy.c5DecoyAt-1e-7&&g.time<decoy.c5DecoyAt+dt*2);assert.equal(g.fx.filter(x=>x.kind==='chapter5Strike'&&x.pattern==='蛻皮毒霧').length,1);
  if(near){assert(p.hp<start);assert(p.cleansePoison>0);}else assert.equal(p.hp,start);
  tick(g,15);assert.equal(g.fx.filter(x=>x.kind==='chapter5Strike'&&x.pattern==='蛻皮毒霧').length,1);
 }
});
test('Destroying decoy or boss before fuse prevents poison; no loot farming',()=>{
 for(const owner of [false,true]){
  const {g,p,e,decoy}=spawnShell(),start=p.hp;
  Object.assign(p,{x:decoy.x,y:decoy.y,inv:0});e.recovery=9;e.cd=9;
  (owner?e:decoy).hp=0;tick(g,150);
  assert(p.hp>=start);assert(!g.fx.some(x=>x.kind==='chapter5Strike'&&x.pattern==='蛻皮毒霧'));
  assert(!g.enemies.some(x=>x.c5Decoy&&x.hp>0));assert(decoy.summoned);
 }
});
