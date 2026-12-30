import test from 'node:test';
import assert from 'node:assert/strict';
import {createFenrirBossPreview,step,setInput} from './src/engine.mjs';
import {makeFenrirBoss,tickFenrirBoss,FENRIR_HUMAN,FENRIR_HUMAN_ORDER,FENRIR_WOLF,FENRIR_THRESHOLD,FENRIR_BOSS_HP,FENRIR_BREATH_WARNING} from './src/fenrir-boss.mjs';
import {prepareIceCover,iceCoverReady,iceCoverSafePoint,FENRIR_ICE_DROP} from './src/fenrir-ice-cover.mjs';
import {TORNADO_PATTERN,TORNADO_COUNT,TORNADO_LIFE,PULL_PATTERN,PULL_WARNING,PULL_RADIUS} from './src/fenrir-human-hazards.mjs';
import {attackContains} from './src/attack-geometry.mjs';
const jobs=['warrior','mage','archer','fox','cat','flower','summoner'];
const tick=g=>step(g,.05);
test('real previous wolf move drops BOTH crystals before next side breath even in shuffled rotation',()=>{
 for(const sideRoll of [.1,.9]){
  const e=makeFenrirBoss(),p={id:'p',hp:100,x:480,y:320};Object.assign(e,{fenrirForm:'wolf',phase2:true,fenrirCycle:0,fenrirWolfOrder:[0,3,1,2,4,5,6,7],cd:0,hp:4800});
  let land=0,first=null;for(let i=0;i<260;i++){tickFenrirBoss(e,.05,p,(_,z,pattern)=>{if(pattern===FENRIR_ICE_DROP)land++;return 0;},()=>{},()=>sideRoll);if(e.telegraph&&!first){first=e.telegraph.pattern;assert(e.iceCover&&!iceCoverReady(e));}if(e.telegraph?.pattern===FENRIR_WOLF[3])break;}
  assert.equal(first,FENRIR_WOLF[0]);assert.equal(e.telegraph.pattern,FENRIR_WOLF[3]);assert(iceCoverReady(e));assert.equal(land,2);assert.equal(e.iceCover.side,sideRoll<.5?-1:1);assert.equal(e.telegraph.total,FENRIR_BREATH_WARNING);
 }
});
test('all seven real public classes survive full-map breath IF behind an ice block and take actual HP damage from uncovered position',()=>{
 for(const job of jobs)for(const side of [-1,1]){
  const outcomes=[];
  for(const shelter of [true,false]){
   const g=createFenrirBossPreview(job,{level:1}),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
   Object.assign(e,{fenrirForm:'wolf',phase2:true,fenrirCycle:3,fenrirWolfOrder:[3,0,1,2,4,5,6,7],cd:0,hp:4800});
   prepareIceCover(e,side);Object.assign(p,{x:480,y:320,inv:0,shield:0});
   for(let i=0;i<100&&e.telegraph?.pattern!==FENRIR_WOLF[3];i++)tick(g);
   assert(iceCoverReady(e));assert.equal(e.telegraph.pattern,FENRIR_WOLF[3]);const hp=p.hp;
   let goal=iceCoverSafePoint(e,p);
   for(let i=0;i<70&&e.telegraph;i++){
    if(shelter){const d=Math.hypot(goal.x-p.x,goal.y-p.y);setInput(g,p.id,d>5?{dx:(goal.x-p.x)/d,dy:(goal.y-p.y)/d}:{dx:0,dy:0});}else setInput(g,p.id,{dx:0,dy:0});
    tick(g);
   }
   outcomes.push(hp-p.hp);assert(e.fenrirCast?.pattern===FENRIR_WOLF[3]);
  }
  assert.equal(outcomes[0],0,job+' safe '+side);assert(outcomes[1]>0,job+' unsafe '+side);
 }
});
test('actual engine medium pull never teleports and every unbuffed public role can run from the center before the single blast',()=>{
 for(const job of jobs){
  const g=createFenrirBossPreview(job,{level:1}),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;Object.assign(e,{x:480,y:230,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(5),cd:0});
  Object.assign(p,{x:480,y:400,inv:0,shield:0});tick(g);const q=e.telegraph;assert.equal(q.radius,PULL_RADIUS);assert.equal(q.total,PULL_WARNING);assert.equal(q.pattern,PULL_PATTERN);
  Object.assign(p,{x:q.x,y:q.y});const hp=p.hp;let maxStep=0;
  while(e.telegraph){const old=p.x;setInput(g,p.id,{dx:1,dy:0});tick(g);maxStep=Math.max(maxStep,Math.abs(p.x-old));}
  assert(p.x>=q.x+q.radius,job+' escapes');assert(maxStep<16,job+' no teleport');assert.equal(p.hp,hp,job+' avoids blast');
 }
});
test('four real ice tornadoes pursue, contact damages at most once in shared window, 40% transform clears them',()=>{
 const g=createFenrirBossPreview('warrior',{level:60}),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
 Object.assign(e,{x:480,y:220,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(1),cd:0});Object.assign(p,{x:480,y:380,inv:0,shield:0});
 tick(g);assert.equal(e.telegraph.pattern,TORNADO_PATTERN);const initialHp=p.hp;
 while(e.telegraph)tick(g);assert.equal(p.hp,initialHp);assert.equal(e.fenrirTornadoes.length,TORNADO_COUNT);assert(e.fenrirTornadoes.every(t=>t.remaining===TORNADO_LIFE));
 const t=e.fenrirTornadoes[0];Object.assign(p,{x:t.x,y:t.y});const before=p.hp;tick(g);assert(p.hp<before);
 const once=p.hp;for(let i=0;i<5;i++)tick(g);assert.equal(p.hp,once);
 e.hp=Math.ceil(FENRIR_BOSS_HP*FENRIR_THRESHOLD);tick(g);assert.equal(e.fenrirForm,'transform');assert(!e.fenrirTornadoes);
});
