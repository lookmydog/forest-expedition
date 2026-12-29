import test from 'node:test';
import assert from 'node:assert/strict';
import {CAT_CHARGE,catChargeSpec,catChargeContains,catChargeTargets,catChargeOutline,catChargeVisual,catChargeFallback} from './src/cat-basic-charge.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput,basicAttackInfo,combatBonuses} from './src/engine.mjs';
import {addMoonMarks,moonCount} from './src/moon-marks.mjs';
import {moonMarkCap} from './src/talent-combat.mjs';
import {playerRangeKind,playerRangeVisible} from './src/range-display.mjs';
import {basicChargeJob} from './src/archer-basic-charge.mjs';
import {fxFrame} from './src/vfx.mjs';
import {partyPublicState} from './src/party-transport.mjs';
const dt=.025;
const points=[[100,0],[112,-45],[120,45],[145,15],[-55,0],[110,110],[181,0]];
function fixture(level=60,positions=points){
 const g=createTrainingGame('cat','dummy',{...freshProfile(),level,points:level-1,clears:{forest:1,marsh:1,ruins:1,temple:1}},['moonTwin','moonReap','moonBlade','moonBurst']),p=g.players[0],e=g.enemies[0];
 Object.assign(p,{x:400,y:320,facing:0,mp:p.maxMp,inv:0});g.walls=[];g.terrain=null;g.hazards=[];
 const targets=positions.map(([x,y],i)=>({...e,id:'t'+i,x:p.x+x,y:p.y+y,hp:1e6,maxHp:1e6,cd:999999,frozen:999999,trainingDummy:true}));
 g.enemies=targets.slice();
 return {g,p,targets};
}
const tick=(d,n)=>{for(let i=0;i<n;i++)step(d.g,dt)};
const action=(d,a,params={})=>{setInput(d.g,d.p.id,{action:a,aimX:d.p.x+200,aimY:d.p.y,...params});step(d.g,dt)};
const hold=(d,seconds)=>{action(d,'basicStart');tick(d,Math.round(seconds/dt))};
const damage=d=>d.targets.map(e=>1e6-e.hp);
const counts=d=>d.targets.map(e=>moonCount(e,d.p));
const release=d=>{action(d,'basicRelease');return d.g.fx.findLast(f=>f.kind==='catChargeRelease')};
const noCrit=()=>{const orig=Math.random;Math.random=()=>.99;return ()=>Math.random=orig};
test('1s single target and 2s nearest three, charge timing, one mark, no MP cost or early damage',()=>{
 const restore=noCrit();try{
 for(const tier of [1,2]){
  const d=fixture(),mp=d.p.mp;d.g.enemies.reverse();hold(d,tier);assert.deepEqual(damage(d),Array(7).fill(0));assert.deepEqual(counts(d),Array(7).fill(0));const f=release(d);
  assert(f&&f.tier===tier);assert.equal(f.contacts.length,tier===1?1:3);assert.equal(d.p.mp,mp);assert.equal(d.p.basicCharge,null);assert.equal(d.p.inv,0);
  assert.deepEqual(damage(d).map(x=>x>0),[true,tier===2,tier===2,false,false,false,false]);
  assert.deepEqual(counts(d),[1,tier===2?1:0,tier===2?1:0,0,0,0,0]);
  assert.equal(d.g.training.metrics.skillDamage,0);assert(d.g.training.metrics.basicDamage>0);
  if(tier===2)assert.equal(damage(d)[0],damage(d)[1]);
  const ordinary=fixture(60,[[100,0]]);action(ordinary,'attack');const base=damage(ordinary)[0];
  assert(Math.abs(damage(d)[0]-base*catChargeSpec(tier).factor)<=1);
 }
 }finally{restore()}
});
test('range, sector, walls, hidden/ritual targets, original target cap and actual miss',()=>{
 for(const tier of [1,2]){
  const s=catChargeSpec(tier),d=fixture(60,[[s.range+1,0],[80,81],[-10,0]]);hold(d,tier);assert.equal(release(d).contacts.length,0);assert.deepEqual(damage(d),[0,0,0]);
  const x=fixture(60,[[100,0]]);x.g.walls=[{x:440,y:250,w:20,h:150}];hold(x,tier);assert.equal(release(x).contacts.length,0);assert.equal(x.targets[0].hp,1e6);
  for(const field of [{ritual:true},{ritualAnchor:true},{awakenTime:100}]){const z=fixture(60,[[100,0]]);Object.assign(z.targets[0],field);assert.equal(catChargeTargets(z.p,z.targets,0,tier).length,0);}
  const z=fixture(60,[[100,0]]);z.targets[0].awakenTime=100;hold(z,tier);assert.equal(release(z).contacts.length,0);
 }
 assert(catChargeContains({x:0,y:0},{x:175,y:0},0,CAT_CHARGE.first));assert(!catChargeContains({x:0,y:0},{x:0,y:1},0,CAT_CHARGE.second));
});
test('critical hit, extra-mark talent, foreign mark, cap and existing skill consumption never multiply charged mark',()=>{
 const orig=Math.random;Math.random=()=>0;try{
 const d=fixture(60,[[100,0]]);d.p.profile.talents.c_markcrit=2;d.p.profile.talents.c_markcap=2;
 const e=d.targets[0],foreign={id:'ally',classKit:true};addMoonMarks(e,foreign,2,6,9);addMoonMarks(e,d.p,moonMarkCap(d.p)-1,moonMarkCap(d.p),9);
 hold(d,1);const f=release(d);assert.equal(f.contacts.length,1);assert.equal(moonCount(e,d.p),moonMarkCap(d.p));assert.equal(moonCount(e,foreign),2);
 // Reap consumes only this owner's marks and only its ordinary skill MP.
 tick(d,18);const before=d.p.mp;action(d,'skill1');tick(d,6);
 assert.equal(moonCount(e,d.p),0);assert.equal(moonCount(e,foreign),2);assert(d.p.mp<before);
 const x=fixture(60,[[100,0]]);x.p.profile.talents.c_markcrit=2;hold(x,2);release(x);assert.equal(moonCount(x.targets[0],x.p),1);
 }finally{Math.random=orig}
});
test('tap/auto input and cancellation preserve original attack; hold moves/turns; no forged release',()=>{
 const d=fixture(60,[[100,0]]);action(d,'basicRelease');assert.equal(damage(d)[0],0);hold(d,.12);assert.equal(release(d),undefined);assert(damage(d)[0]>0&&counts(d)[0]===1);
 for(const a of ['skill','dash','basicCancel']){const x=fixture(60,[[220,0]]);hold(x,2);action(x,a);assert.equal(release(x),undefined);assert.equal(x.p.basicCharge,null);}
 const m=fixture(60,[[220,0]]);action(m,'basicStart',{dx:1});tick(m,44);assert(m.p.x>440&&m.p.basicCharge.elapsed>=1);setInput(m.g,m.p.id,{dx:0,dy:1});tick(m,4);assert(m.p.facing>1);
 const q=fixture();hold(q,2);q.p.hp=0;tick(q,1);assert.equal(q.p.basicCharge,null);
});
test('basic range switch, bounded presentation, real event contacts, party render and reduced motion',()=>{
 assert(basicChargeJob('cat'));assert(!basicChargeJob('flower'));
 for(const tier of [1,2]){
  const d=fixture();hold(d,tier);const f=release(d),s=catChargeSpec(tier);
  assert.equal(playerRangeKind(f,d.g.players),'basic');assert(!playerRangeVisible({showBasicRange:false,showSkillRange:true},f,d.g.players));
  assert.equal(partyPublicState(d.g,'ally').fx.findLast(x=>x.kind===f.kind).tier,tier);
  for(const p of [0,.24,.5,.8])for(const rm of [true,false]){
   const [l,...marks]=catChargeVisual(f,p,rm);assert.equal(l.width,s.range);assert.equal(l.height,2*s.range*Math.sin(s.halfAngle));assert.equal(marks.length,f.contacts.length);assert(fxFrame(l.art)?.atlas===37);
   for(const stroke of catChargeFallback(f,l))for(const point of stroke.points)assert(catChargeContains(f,point,f.facing,s));
  }
  assert(catChargeOutline(f).every(q=>catChargeContains(f,q,f.facing,s)));
 }
});
test('60-second charge damage and mark opportunities remain below repeated basic; 9 level/target setups',()=>{
 const restore=noCrit();try{
 for(const level of [1,20,60])for(const n of [1,2,3]){
  const positions=[[70,0],[82,-22],[95,22]].slice(0,n);
  const run=tier=>{
   const d=fixture(level,positions);let marks=0,casts=0,hits=0;
   for(let i=0;i<2400;i++){
    const ready=d.p.cooldowns.attack<=1e-8;
    if(!tier&&ready){setInput(d.g,d.p.id,{action:'attack',aimX:600,aimY:320});casts++;}
    else if(tier&&ready&&!d.p.basicCharge)setInput(d.g,d.p.id,{action:'basicStart',aimX:600,aimY:320});
    else if(tier&&d.p.basicCharge?.elapsed>=tier-1e-8){setInput(d.g,d.p.id,{action:'basicRelease',aimX:600,aimY:320});casts++;}
    const hp=d.targets.map(e=>e.hp);step(d.g,dt);for(let j=0;j<n;j++){if(d.targets[j].hp<hp[j]){hits++;marks+=moonCount(d.targets[j],d.p)>0?1:0;}}
   }
   return {damage:damage(d).reduce((a,b)=>a+b,0),marks,hits,casts};
  };
  const normal=run(0);for(const tier of [1,2]){const c=run(tier);assert(c.damage<normal.damage,JSON.stringify({level,n,tier,c,normal}));assert(c.marks<normal.marks);}
 }
 }finally{restore()}
});
test('fixed Boss and group rotations using real twin/reap and moonburst skills do not inflate damage under a high-end attack-speed/crit budget',()=>{
 const orig=Math.random;
 try{
 for(const level of [20,60])for(const n of [1,3])for(const high of [false,true]){
  // Same seeded room, same skills/loadout, only the basic input policy changes.
  const run=tier=>{
   let seed=849;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const d=fixture(level,[[70,0],[82,-22],[95,22]].slice(0,n));if(n===1){d.targets[0].kind='boss';d.targets[0].maxHp=d.targets[0].hp=1e6;d.targets[0].trainingDummy=true;}
   if(high){Object.assign(d.p.boons,{cooldown:.30,damage:.25,crit:.40});Object.assign(d.p.profile.talents,{c_edge:3,c_markcap:2,c_markcrit:1,c_kit_reap:2,c_kit_soul:1});}
   let releases=0,used=0;
   for(let i=0;i<2400;i++){
    const m=Math.max(...d.targets.map(e=>moonCount(e,d.p))),cd=d.p.cooldowns;
    const press=x=>setInput(d.g,d.p.id,{action:x,aimX:600,aimY:320});
    if(d.p.basicCharge){
     if(d.p.basicCharge.elapsed>=tier-1e-8){press('basicRelease');releases++;}
    }else if(m>=2&&cd[n===1?'skill1':'skill3']<=1e-8&&d.p.mp>=23){press(n===1?'skill1':'skill3');used++;}
    else if(cd.skill<=1e-8&&d.p.mp>=12){press('skill');}
    else if(cd.attack<=1e-8)press(tier?'basicStart':'attack');
    step(d.g,dt);
   }
   return {damage:damage(d).reduce((a,b)=>a+b,0),releases,used};
  };
  const normal=run(0);
  for(const tier of [1,2]){
   const current=run(tier);
   assert(current.damage<=normal.damage*1.04,JSON.stringify({level,n,high,tier,normal,current}));
   assert(current.releases>0&&current.used>0);
  }
 }
 }finally{Math.random=orig}
});
