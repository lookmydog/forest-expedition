import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput} from './src/engine.mjs';
import {ARCHER_PIERCE,ARCHER_CHARGE_SLOW,archerSnipeOpeningBonus} from './src/archer-role-balance.mjs';
import {kitSetTrial} from './src/class-kits.mjs';
import {guideEntry,skillPreviewArena,tickSkillPreview,comboPreviews,comboPreviewArena} from './src/skill-guide.mjs';
const fixture=(opts={})=>{
 const pr={...freshProfile(),level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1},...opts.profile};
 const g=createTrainingGame('archer','dummy',pr,opts.loadout||['triple','rain','snipe','eagleFocus']),p=g.players[0],e=g.enemies[0];
 Object.assign(p,{x:400,y:320,facing:0});g.walls=[];
 g.enemies=(opts.positions||[480,550,620,690,760]).map((x,i)=>({...e,id:'t'+i,x,y:320,hp:1e6,maxHp:1e6,cd:999,frozen:999,trainingDummy:true,...opts.enemy}));
 return {g,p,targets:[...g.enemies]};
};
const tick=(g,t)=>{for(let i=0;i<Math.round(t/.025);i++)step(g,.025)};
const attack=(s,action,x=800,y=320)=>{setInput(s.g,s.p.id,{action,aimX:x,aimY:y});step(s.g,.025);setInput(s.g,s.p.id,{});};
const lost=s=>s.targets.map(e=>1e6-e.hp);
const norand=fn=>{const old=Math.random;Math.random=()=>.99;try{return fn()}finally{Math.random=old;}};
test('normal arrows keep the existing two-rank pierce talent, primary full damage, secondary 85/65%, never a fourth',()=>norand(()=>{
 const base={a_aim:3,a_crit:2};const plain=fixture({profile:{talents:base,points:54}}),pierce=fixture({profile:{talents:{...base,a_pierce:2},points:52}});
 pierce.g.enemies.reverse();attack(plain,'attack');attack(pierce,'attack');tick(plain.g,.8);tick(pierce.g,.8);
 const a=lost(plain),b=lost(pierce);assert(a[0]>0&&b[0]===a[0]);assert.deepEqual(a.slice(1),[0,0,0,0]);assert.deepEqual(b.slice(3),[0,0]);
 assert(Math.abs(b[1]/b[0]-.85)<.03);assert(Math.abs(b[2]/b[0]-.65)<.03);
}));
test('piercing triple evolution preserves first-target burst, extra contacts share 90/80% and do not hit fourth',()=>norand(()=>{
 const first=fixture({profile:{evolutions:['','','','']}});
 const d=fixture({profile:{evolutions:['pierce','','','']}});
 attack(first,'skill');attack(d,'skill');tick(first.g,.9);tick(d.g,.9);const a=lost(first),b=lost(d);
 assert(a[0]>0&&a[0]===b[0]);assert.deepEqual(a.slice(1),[0,0,0,0]);assert.deepEqual(b.slice(3),[0,0]);assert(Math.abs(b[1]/b[0]-.9)<.05);assert(Math.abs(b[2]/b[0]-.8)<.05);
}));
test('first charge slows a real ordinary enemy only, never the boss or second tier',()=>norand(()=>{
 for(const [tier,kind,should] of [[1,'slime',true],[1,'boss',false],[2,'slime',false]]){
  const d=fixture({positions:[480],enemy:{kind,trainingDummy:false,recovery:0}});attack(d,'basicStart');tick(d.g,tier);attack(d,'basicRelease');let seen=false;
  for(let i=0;i<12;i++){step(d.g,.025);seen||=d.g.fx.some(f=>f.kind==='archerChargeContact'&&f.slowed);}
  assert(lost(d)[0]>0);assert.equal(seen,should);
  if(should)assert(d.targets[0].slow>0&&d.targets[0].slow<=ARCHER_CHARGE_SLOW);
  else assert.equal(d.targets[0].slow||0,0);
 }
}));
test('precision sniper remains single target, conditional boss opening damage is an additive 10% base bonus',()=>norand(()=>{
 const shot=(kind,recovery)=>{
  const d=fixture({positions:[720,770],enemy:{kind,recovery,trainingDummy:true},loadout:['snipe','eagleFocus','triple','rain']});
  attack(d,'skill',720);const shot=d.g.fx.find(f=>f.kind==='snipe');assert(shot);assert.equal(lost(d)[1],0);return {damage:lost(d)[0],opening:!!shot.weakPoint};
 };
 const closed=shot('boss',0),open=shot('boss',3),ordinary=shot('sentry',3),ordinaryClosed=shot('sentry',0);
 assert(closed.damage>0);assert.equal(closed.opening,false);assert.equal(open.opening,true);assert(Math.abs(open.damage/closed.damage-1.15*1.10)<.025);
 assert.equal(ordinary.opening,false);assert(Math.abs(ordinary.damage/ordinaryClosed.damage-1.15)<.025);
 for(const e of [{kind:'slime',hp:100,recovery:3},{kind:'boss',hp:0,recovery:3},{kind:'boss',hp:1,recovery:3,ritual:true},{kind:'boss',hp:1,recovery:3,awakenTime:1}])assert.equal(archerSnipeOpeningBonus(e),0);
}));
test('all eight skill guide demos and all three linked techniques continue to use actual combat engine',()=>{
 for(let i=0;i<8;i++){
  const d=skillPreviewArena('archer',i);let fired=false;
  for(let j=0;j<230&&d.elapsed<d.duration;j++){tickSkillPreview(d,.05);fired||=d.g.fx.some(f=>f.kind===d.kind)||d.g.projectiles.some(q=>q.kind===d.kind)||d.p.procs.eagleFocus>0;}
  assert(fired,d.kind);
 }
 assert(guideEntry('archer',-1).description.includes('85%'));
 assert(guideEntry('archer',-1).description.includes('最多四敵'));
 for(const c of comboPreviews('archer')){
  const d=comboPreviewArena('archer',c.id);let seen=false;for(let j=0;j<350&&d.elapsed<d.duration;j++){tickSkillPreview(d,.05);seen||=d.g.fx.some(f=>f.kind===c.effect);}assert(seen,c.name);
 }
});
