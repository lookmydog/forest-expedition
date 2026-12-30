import test from 'node:test';
import assert from 'node:assert/strict';
import {createFenrirBossPreview,step,setInput,actionWait,characterEngineStats} from './src/engine.mjs';
import {makeFenrirBoss,tickFenrirBoss,FENRIR_HUMAN,FENRIR_HUMAN_ORDER,FENRIR_WOLF,FENRIR_THRESHOLD,FENRIR_BOSS_HP,FENRIR_BREATH_WARNING} from './src/fenrir-boss.mjs';
import {prepareIceCover,iceCoverReady,iceCoverSafePoint,FENRIR_ICE_DROP} from './src/fenrir-ice-cover.mjs';
import {TORNADO_PATTERN,TORNADO_COUNT,TORNADO_LIFE,PULL_PATTERN,PULL_WARNING,PULL_RADIUS,TORNADO_FREEZE_TIME,TORNADO_HIT_COOLDOWN} from './src/fenrir-human-hazards.mjs';
import {attackContains} from './src/attack-geometry.mjs';
const jobs=['warrior','mage','archer','fox','cat','flower','summoner'];
const tick=g=>step(g,.05);
test('real previous wolf move drops BOTH crystals before next side breath even in shuffled rotation',()=>{
 for(const sideRoll of [.1,.9]){
  const e=makeFenrirBoss(),p={id:'p',hp:100,x:480,y:320};Object.assign(e,{fenrirForm:'wolf',phase2:true,fenrirCycle:0,fenrirWolfOrder:[0,3,1,2,4,5,6,7],cd:0,hp:4800});
  let land=0,first=null;for(let i=0;i<260;i++){tickFenrirBoss(e,.05,p,(_,z,pattern)=>{if(pattern===FENRIR_ICE_DROP)land++;return 0;},()=>{},()=>sideRoll);if(e.telegraph&&!first){first=e.telegraph.pattern;assert(!e.iceCover);assert.equal(e.fenrirCoverSide,sideRoll<.5?-1:1);}if(e.telegraph?.pattern===FENRIR_WOLF[3])break;}
  assert.equal(first,FENRIR_WOLF[0]);assert.equal(e.telegraph.pattern,FENRIR_WOLF[3]);assert(iceCoverReady(e));assert.equal(land,2);assert.equal(e.iceCover.side,sideRoll<.5?-1:1);assert.equal(e.telegraph.total,FENRIR_BREATH_WARNING);
 }
});
test('all seven real public classes survive full-map breath IF behind an ice block and take actual HP damage from uncovered position',()=>{
 for(const job of jobs)for(const side of [-1,1]){
  const outcomes=[];
  for(const shelter of [true,false]){
   const g=createFenrirBossPreview(job,{level:1}),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
   Object.assign(e,{fenrirForm:'wolf',phase2:true,fenrirCycle:3,fenrirWolfOrder:[3,0,1,2,4,5,6,7],cd:0,hp:4800});
   let seed=123456+jobs.indexOf(job)*137;prepareIceCover(e,side,()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));Object.assign(p,{x:480,y:320,inv:0,shield:0});
   for(let i=0;i<100&&e.telegraph?.pattern!==FENRIR_WOLF[3];i++)tick(g);
   assert(iceCoverReady(e));assert.equal(e.telegraph.pattern,FENRIR_WOLF[3]);Object.assign(p,{x:side===1?922:38,y:shelter?(jobs.indexOf(job)%2?38:602):320,inv:0,shield:0});const hp=p.hp;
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
test('two real tornadoes launch immediately with no telegraph, freeze for one second on HP damage, and obey shared cooldown',()=>{
 for(const job of jobs){const g=createFenrirBossPreview(job,{level:60}),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
 Object.assign(e,{x:480,y:220,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(1),cd:0});Object.assign(p,{x:480,y:380,inv:0,shield:0});const initialHp=p.hp;
 tick(g);assert(!e.telegraph);assert.equal(e.fenrirCast.pattern,TORNADO_PATTERN);assert.equal(p.hp,initialHp);assert.equal(e.fenrirTornadoes.length,TORNADO_COUNT);assert(e.fenrirTornadoes.every(t=>t.remaining===TORNADO_LIFE));
 const t=e.fenrirTornadoes[0];Object.assign(p,{x:t.x,y:t.y});const before=p.hp;tick(g);assert(p.hp<before);assert.equal(p.fenrirFrozen,TORNADO_FREEZE_TIME);assert.equal(characterEngineStats(g,p).currentMove,0);assert.equal(actionWait(g,p,'dash'),Infinity);
 const once=p.hp,origin={x:p.x,y:p.y},mp=p.mp; e.cd=999;e.fenrirCast=null;e.recovery=0;
 for(let i=0;i<19;i++){setInput(g,p.id,{dx:1,dy:0,action:i%2?'attack':'dash',aimX:e.x,aimY:e.y});tick(g);assert.equal(p.x,origin.x);assert.equal(p.y,origin.y);assert.equal(p.hp,once);assert(!p.dodge&&!p.cast);}
 assert(p.fenrirFrozen>0);setInput(g,p.id,{dx:1,dy:0,action:'dash'});tick(g);assert(p.fenrirFrozen<1e-8);assert(p.x>origin.x||p.dodge);assert(TORNADO_HIT_COOLDOWN>TORNADO_FREEZE_TIME);
 e.hp=Math.ceil(FENRIR_BOSS_HP*FENRIR_THRESHOLD);tick(g);assert.equal(e.fenrirForm,'transform');assert(!e.fenrirTornadoes);}
});
test('invulnerable dash contact causes neither damage nor freeze',()=>{
 const g=createFenrirBossPreview('warrior',{level:60}),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;Object.assign(e,{x:480,y:220,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(1),cd:0});tick(g);const t=e.fenrirTornadoes[0];Object.assign(p,{x:t.x,y:t.y,inv:5});const hp=p.hp;tick(g);assert.equal(p.hp,hp);assert(!p.fenrirFrozen);
});

test('every random falling ice block causes real HP loss at its own landing, not outside or before impact',()=>{
 for(const side of [-1,1])for(const index of [0,1])for(const inside of [true,false]){
  const g=createFenrirBossPreview('warrior',{level:60}),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{fenrirForm:'wolf',phase2:true,fenrirCycle:0,cd:30,hp:4800});
  prepareIceCover(e,side,()=>.7);const block=e.iceCover.blocks[index];
  Object.assign(p,{x:inside?block.x:side===1?38:922,y:inside?block.y:320,inv:0,shield:0});const hp=p.hp;
  for(let i=0;i<30&&!block.landed;i++){assert.equal(p.hp,hp,'no damage before its landing');tick(g);}
  assert(block.landed);assert.equal(p.hp<hp,inside,'HP changes only inside the falling ice footprint');
  const after=p.hp;for(let i=0;i<18;i++)tick(g);assert.equal(p.hp,after,'landed cover is not a continuing damage field');
 }
});
test('every preceding wolf pattern yields a separate two-drop finale, left and right, and no guard interrupts the breath',()=>{
 for(const prev of [0,1,2,4,5,6,7])for(const side of [-1,1]){
  const e=makeFenrirBoss(),p={id:'p',hp:100,x:480,y:320};
  Object.assign(e,{fenrirForm:'wolf',phase2:true,fenrirCycle:prev,fenrirWolfOrder:[prev,3,...[0,1,2,4,5,6,7].filter(i=>i!==prev)],cd:0,hp:4800});
  let landed=0,breaths=0,dropTime=null,bothReadyAt=null,firstBreath=null,guardBeforeBreath=false;
  for(let i=0;i<800;i++){
   tickFenrirBoss(e,.05,p,(_,z,pattern)=>{if(pattern===FENRIR_ICE_DROP)landed++;if(pattern===FENRIR_WOLF[3])breaths++;return 0;},()=>{},()=>side===1?.9:.1);
   if(e.iceCover&&dropTime===null){dropTime=i;assert(!e.telegraph&&!e.fenrirCast&&!e.fenrirHowl,'drop start cannot be obscured by previous impact');}
   if(iceCoverReady(e)&&bothReadyAt===null)bothReadyAt=i;
   if(dropTime!==null&&e.fenrirGuard&&firstBreath===null)guardBeforeBreath=true;
   if(e.telegraph?.pattern===FENRIR_WOLF[3]&&firstBreath===null){firstBreath=i;assert.equal(e.fenrirSide,side===1?'right':'left');assert(iceCoverReady(e));assert.equal(e.telegraph.total,1.90);}
   if(breaths){assert.equal(landed,2);assert.equal(breaths,1);break;}
  }
  assert(dropTime!==null&&bothReadyAt!==null&&firstBreath!==null,prev+' '+side);
  assert(firstBreath>=bothReadyAt&&firstBreath-bothReadyAt<=5,'ready immediately followed by breath warning');assert(!guardBeforeBreath);
  assert.equal(landed,2);assert.equal(breaths,1);
 }
});
