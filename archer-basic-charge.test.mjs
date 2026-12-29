import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput} from './src/engine.mjs';
import {chargeTier} from './src/warrior-basic-charge.mjs';
import {ARCHER_CHARGE,archerChargeFactor,archerChargeWeight,archerChargeRange,archerChargeShot,basicChargeJob} from './src/archer-basic-charge.mjs';
import {FX_ATLASES,fxFrame} from './src/vfx.mjs';
import {forestHeroFrame} from './src/forest-showcase.mjs';
import {readFileSync} from 'node:fs';
const make=(level=60,positions=[480,550,620,690,760])=>{
 const g=createTrainingGame('archer','dummy',{...freshProfile(),level,points:level-1}),p=g.players[0],e=g.enemies[0];Object.assign(p,{x:400,y:320,facing:0});g.walls=[];
 g.enemies=positions.map((x,i)=>({...e,id:'t'+i,x,y:320,hp:1e6,maxHp:1e6,cd:999,frozen:999,trainingDummy:true}));
 return {g,p,targets:[...g.enemies]};
};
const tick=(g,t)=>{for(let i=0;i<Math.round(t/.025);i++)step(g,.025)};
const event=(d,action,more={})=>setInput(d.g,d.p.id,{action,aimX:840,aimY:320,...more});
const hold=(d,t,more={})=>{event(d,'basicStart',more);step(d.g,.025);tick(d.g,t)};
const release=(d,more={})=>{event(d,'basicRelease',more);step(d.g,.025)};
const damage=d=>d.targets.map(e=>1e6-e.hp);
test('one-second sniping is one actual projectile, two seconds pierces at most four with descending damage, normal MP unchanged',()=>{
 const old=Math.random;Math.random=()=>.99;
 try{for(const tier of [1,2]){
  const d=make(),mp=d.p.mp;d.g.enemies.reverse();hold(d,tier);assert.equal(chargeTier(d.p.basicCharge.elapsed),tier);assert.deepEqual(damage(d),[0,0,0,0,0]);
  release(d);const q=d.g.projectiles.find(q=>q.type==='archerChargeArrow');assert(q);assert.equal(q.chargeTier,tier);assert.equal(q.pierce,tier===1?1:4);assert.equal(q.kind,'attack');
  tick(d.g,.7);const hits=damage(d);
  assert(hits[0]>0);assert.equal(hits[4],0);
  if(tier===1)assert.deepEqual(hits.slice(1),[0,0,0,0]);else{assert(hits[0]>hits[1]&&hits[1]>hits[2]&&hits[2]>hits[3]&&hits[3]>0);assert(Math.abs(hits[1]/hits[0]-.6)<.04);assert(Math.abs(hits[2]/hits[0]-.35)<.04);assert(Math.abs(hits[3]/hits[0]-.2)<.04);}
  assert.equal(d.p.mp,mp);assert(!d.g.fx.some(f=>['archerStar','snipe','windPierce','archerBriar','archerChase'].includes(f.kind)));
 }}finally{Math.random=old}
});
test('tap remains a basic arrow, canceled hold never fires and request forged without start is ignored',()=>{
 const d=make();event(d,'basicRelease');tick(d.g,.1);assert.deepEqual(damage(d),[0,0,0,0,0]);
 hold(d,.5);release(d);tick(d.g,.5);assert(damage(d)[0]>0);assert(!d.g.projectiles.some(q=>q.type==='archerChargeArrow'));
 for(const action of ['dash','skill','basicCancel']){const a=make();hold(a,1.5);event(a,action);step(a.g,.025);assert.equal(a.p.basicCharge,null);release(a);assert(!a.g.projectiles.some(q=>q.type==='archerChargeArrow'));}
});
test('sniper arrow respects walls and real trajectory; movement and facing are not frozen',()=>{
 const wall=make(60,[570]);wall.g.walls=[{x:485,y:245,w:30,h:150}];hold(wall,2);release(wall);tick(wall.g,.7);assert.deepEqual(damage(wall),[0]);
 const far=make(60,[900]);hold(far,2);release(far);tick(far.g,.7);assert.deepEqual(damage(far),[0]);
 const dir=make(60,[540,300]);hold(dir,1);release(dir,{dirX:-1,dirY:0,dirDistance:440});tick(dir.g,.7);assert.equal(damage(dir)[0],0);assert(damage(dir)[1]>0);
 const m=make();hold(m,.5,{dx:1});assert(m.p.x>500);assert(m.p.basicCharge);
});
test('shared input supports both approved classes only and secondaries never stack skill triggers',()=>{
 assert(basicChargeJob('archer')&&basicChargeJob('warrior'));for(const j of ['mage','fox','cat','flower','lancer'])assert(!basicChargeJob(j));
 assert.deepEqual([0,1,2,3,4].map(i=>archerChargeWeight(2,i)),[1,.6,.35,.2,0]);assert.deepEqual([0,1].map(i=>archerChargeWeight(1,i)),[1,0]);
 for(const cd of [.4,.4/1.3,.58]){assert(archerChargeFactor(1,cd)/(1+cd)<1/cd);assert(archerChargeFactor(2,cd)*2.15/(2+cd)<=.96/cd+1e-8);}
 const e=readFileSync('src/engine.mjs','utf8');assert(e.includes('||!!source?.chargeSecondary'));assert(e.includes('g.expedition&&!source?.chargeSecondary'));
});
test('eight distinct original-asset-derived ink arrow frames, tip location and stationary bow draw pose',()=>{
 for(const tier of [1,2]){
  for(const time of [0,68,136,204]){const q={type:'archerChargeArrow',chargeTier:tier,x:400,y:320,angle:0};const l=archerChargeShot(q,time);assert(fxFrame(l.art));assert(l.x<q.x);assert(l.width>l.height);}
  assert.equal(new Set([0,68,136,204].map(t=>archerChargeShot({type:'archerChargeArrow',chargeTier:tier,x:0,y:0,angle:0},t).art)).size,4);
 }
 assert.equal(archerChargeShot({type:'arrow'}),null);assert(archerChargeRange(400)>400);assert(archerChargeRange(999)<=ARCHER_CHARGE.rangeCap);
 const img=readFileSync('public/art/battle/vfx-34.webp');assert.equal(img.toString('ascii',8,12),'WEBP');assert(img.length<180000);
 assert.equal(forestHeroFrame({job:'archer',basicCharge:{elapsed:.6}},{moving:false}),4);assert.notEqual(forestHeroFrame({job:'archer',basicCharge:{elapsed:.6}},{moving:true,distance:50}),4);
});
