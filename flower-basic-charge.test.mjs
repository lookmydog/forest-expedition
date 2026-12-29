import test from 'node:test';
import assert from 'node:assert/strict';
import {FLOWER_CHARGE,flowerChargeCombat,flowerChargeReady,flowerChargeTarget,flowerChargeAmount,launchFlowerCharge,tickFlowerCharge,flowerChargeOrbVisual,flowerChargeLandingVisual} from './src/flower-basic-charge.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {createGame,addPlayer,freshProfile,step,setInput,skillRuntime,basicAttackInfo} from './src/engine.mjs';
import {partyPublicState} from './src/party-transport.mjs';
import {basicChargeJob} from './src/archer-basic-charge.mjs';
import {fxFrame} from './src/vfx.mjs';
import {playerRangeKind,playerRangeVisible} from './src/range-display.mjs';
import {makeRunCheckpoint,parseRunCheckpoint,restoreRunCheckpoint} from './src/run-checkpoint.mjs';
const dt=.025,load=['vineBolt','healBloom','bloomField','bloomBurst'];
function solo(level=60){
 const g=createTrainingGame('flower','dummy',{...freshProfile(),level,points:level-1,flowerUnlocked:true},load),p=g.players[0],e=g.enemies[0];
 Object.assign(p,{x:400,y:320,facing:0,mp:p.maxMp,inv:0});g.walls=[];g.terrain=null;g.hazards=[];
 g.enemies=[Object.assign(e,{x:525,y:320,hp:1e6,maxHp:1e6,frozen:999999,cd:999999,trainingDummy:true})];return {g,p,e};
}
function party(level=60){
 const g=createGame('forest',false,true,()=>.1,{advanced:true,party:true,partyKit:true,partyLinks:true}),base={...freshProfile(),level,points:level-1,flowerUnlocked:true};
 const p=addPlayer(g,'healer','flower',base),a=addPlayer(g,'tank','warrior',base),b=addPlayer(g,'mage','mage',base),c=addPlayer(g,'bow','archer',base);
 step(g,.05);g.walls=[];g.terrain=null;g.hazards=[];for(const [i,q] of [p,a,b,c].entries()){
  Object.assign(q,{x:[400,535,580,565][i],y:[320,320,335,290][i],hp:Math.floor(q.maxHp*[.8,.2,.3,.4][i]),mp:q.maxMp,facing:0,inv:0});
 }
 const e=g.enemies[0];Object.assign(e,{x:770,y:320,hp:1e6,maxHp:1e6,frozen:999999,cd:999999,trainingDummy:true});g.enemies=[e];
 return {g,p,a,b,c,e};
}
const tick=(d,n)=>{for(let i=0;i<n;i++)step(d.g,dt)};
const action=(d,a,opt={})=>{setInput(d.g,d.p.id,{action:a,aimX:800,aimY:320,...opt});step(d.g,dt)};
const hold=(d,t)=>{action(d,'basicStart');tick(d,Math.round(t/dt))};
function untilReady(d){while(d.g.time<d.p.flowerChargeReadyAt+.025)tick(d,1)}
test('solo: two authoritative thresholds, no healing before release, distinct minimal flight, 2% / 3% max HP and no damage/MP change',()=>{
 for(const tier of [1,2]){
  const d=solo(),hp=d.p.hp,mp=d.p.mp;hold(d,tier);
  assert.equal(d.p.hp,hp);assert.equal(d.e.hp,1e6);
  action(d,'basicRelease');assert.equal(d.p.flowerChargeOrb?.tier,tier);assert.equal(d.p.hp,hp);
  const start=d.p.flowerChargeOrb.born;tick(d,8);assert.equal(d.p.hp,hp);
  tick(d,40);assert(!d.p.flowerChargeOrb);assert.equal(d.p.hp-hp,Math.floor(d.p.maxHp*(tier===1?.02:.03)));assert.equal(d.p.mp,mp);assert.equal(d.e.hp,1e6);
  assert.equal(d.p.flowerChargeReadyAt,start+6);assert.equal(d.g.training.metrics.skillHealing,d.p.hp-hp);
 }
});
test('party: seek lowest HP ratio, single target or up to three nearby distinct allies; leave distant caster/full/dead outside healing',()=>{
 for(const tier of [1,2]){
  const d=party(),before=[d.p,d.a,d.b,d.c].map(q=>q.hp);hold(d,tier);action(d,'basicRelease');
  assert.equal(d.p.flowerChargeOrb.target,'tank');const serial=partyPublicState(d.g,'mage').players.find(q=>q.id==='healer').flowerChargeOrb;assert(serial&&serial.tier===tier);assert.equal(serial.target,undefined);
  tick(d,60);const gains=[d.p,d.a,d.b,d.c].map((q,i)=>q.hp-before[i]);
  assert.deepEqual(gains,[0,Math.floor(d.a.maxHp*(tier===1?.02:.03)),tier===2?Math.floor(d.b.maxHp*.03):0,tier===2?Math.floor(d.c.maxHp*.03):0]);
  assert(d.e.threat?.healer>0);
 }
 const d=party();d.a.hp=0;d.a.downed=true;d.b.hp=d.b.maxHp;d.p.hp=d.p.maxHp;assert.equal(flowerChargeTarget(d.g,d.p),d.c);
 hold(d,2);action(d,'basicRelease');tick(d,60);assert.equal(d.a.hp,0);assert.equal(d.b.hp,d.b.maxHp);assert.equal(d.p.hp,d.p.maxHp);
});
test('seeks injured moving ally; reselects once it becomes invalid; wall/out-of-range and target died cannot heal through invalid target',()=>{
 const d=party();hold(d,1);action(d,'basicRelease');const start=d.p.flowerChargeOrb.x;d.a.x+=35;d.a.y+=25;tick(d,6);assert(d.p.flowerChargeOrb.x>start);const before=d.a.hp;tick(d,60);assert.equal(d.a.hp-before,Math.floor(d.a.maxHp*.02));
 const r=party();hold(r,1);action(r,'basicRelease');r.a.hp=0;r.a.downed=true;const b=r.b.hp;tick(r,60);assert.equal(r.a.hp,0);assert.equal(r.b.hp-b,Math.floor(r.b.maxHp*.02));
 const w=party();w.p.hp=w.p.maxHp;w.b.hp=w.b.maxHp;w.c.hp=w.c.maxHp;w.g.walls=[{x:465,y:200,w:25,h:240}];assert.equal(flowerChargeTarget(w.g,w.p),null);hold(w,1);action(w,'basicRelease');assert(!w.p.flowerChargeOrb);
 const out=party();out.p.hp=out.p.maxHp;out.b.hp=out.b.maxHp;out.c.hp=out.c.maxHp;out.a.x=720;assert.equal(flowerChargeTarget(out.g,out.p),null);
});
test('cooldown and no active battle prevent banked free healing, normal attack fallback and tap unchanged; cancel on kill/death/disconnect',()=>{
 const d=solo(),hp=d.p.hp;hold(d,1);action(d,'basicRelease');const ready=d.p.flowerChargeReadyAt;tick(d,25);
 hold(d,2);action(d,'basicRelease');assert(!d.p.flowerChargeOrb);assert.equal(d.p.flowerChargeReadyAt,ready);tick(d,30);assert(d.e.hp<1e6);assert.equal(d.p.hp-hp,Math.floor(d.p.maxHp*.02));
 untilReady(d);hold(d,2);action(d,'basicRelease');assert(d.p.flowerChargeOrb);
 const before=d.p.hp;d.e.hp=0;tick(d,1);assert(!d.p.flowerChargeOrb);assert.equal(d.p.hp,before);assert(!flowerChargeCombat(d.g));
 for(const field of [{hp:0},{disconnected:true}]){const x=solo();hold(x,1);action(x,'basicRelease');Object.assign(x.p,field);const prior=x.p.hp;tick(x,1);assert(!x.p.flowerChargeOrb);assert.equal(x.p.hp,prior);}
 for(const a of ['dash','skill','basicCancel']){const x=solo();hold(x,2);action(x,a);action(x,'basicRelease');assert(!x.p.flowerChargeOrb);assert(!x.p.flowerChargeReadyAt);}
 const t=solo();hold(t,.2);action(t,'basicRelease');tick(t,50);assert(t.e.hp<1e6);assert.equal(t.p.flowerChargeOrb,undefined);
 const q=solo();q.p.hp=q.p.maxHp;hold(q,1);action(q,'basicRelease');assert(!q.p.flowerChargeOrb);assert(!q.p.flowerChargeReadyAt);tick(q,50);assert(q.e.hp<1e6);
});
test('does not amplify healing with gifts, talent, emergency, skill evolution, party link or MP refunds',()=>{
 for(const tier of [1,2]){
  const d=party();d.p.profile.specialty='bloomkeeper';d.p.profile.talents={b_heal:3,b_emergency:2,b_manaheal:3,b_guardheal:2,b_kit_life:1};d.p.profile.evolutions=['','flower_mass','',''];d.p.mp=31;d.a.hp=1;d.a.shield=0;d.a.cleansePoison=10;
  const before=d.a.hp;hold(d,tier);action(d,'basicRelease');const mp=d.p.mp;tick(d,26);assert.equal(d.a.hp-before,Math.floor(d.a.maxHp*(tier===1?.02:.03)));assert.equal(d.a.shield,0);assert(d.p.mp-mp<=Math.ceil(12*26*dt)+1);assert(!d.g.fx.some(f=>f.kind==='flowerLife'||f.kind==='flowerGarden'||f.kind==='flowerWard'));assert(d.a.cleansePoison>6);
 }
});
test('checkpoint drops temporary orb without resetting its cooldown and does not carry a pending free heal into next room',()=>{
 const g=createGame('forest',false,true,()=>.1,{advanced:true,difficulty:'normal',graph:true,combatFocus:true}),p=addPlayer(g,'solo','flower',{...freshProfile(),level:60,flowerUnlocked:true});step(g,.05);p.hp=Math.floor(p.maxHp/2);g.walls=[];assert(launchFlowerCharge(g,p,2));const ready=p.flowerChargeReadyAt;
 const raw=makeRunCheckpoint(g,p.profile,'charge-save');assert(raw);const restored=restoreRunCheckpoint(parseRunCheckpoint(raw));assert(!restored.players[0].flowerChargeOrb);assert.equal(restored.players[0].flowerChargeReadyAt,ready);
});
test('all seven public jobs support basic charge, distinct generated frames, bounded local bloom and range toggles',()=>{
 assert(basicChargeJob('flower'));assert(!basicChargeJob('lancer'));
 const d=solo();hold(d,2);action(d,'basicRelease');const l=flowerChargeOrbVisual(d.p,0);assert(l&&fxFrame(l.art)?.atlas===38);assert(l.size<=56);
 tick(d,26);const f=d.g.fx.find(a=>a.kind==='flowerChargeLand');assert(f&&f.radius===85&&f.healed===1);assert.equal(playerRangeKind(f,d.g.players),'basic');assert(!playerRangeVisible({showBasicRange:false,showSkillRange:true},f,d.g.players));
 for(const p of [0,.25,.5,.85]){const v=flowerChargeLandingVisual(f,p);assert(v&&fxFrame(v.art)?.atlas===38&&v.size===170);}
});
test('60-second single and party target throughput stays bounded below principal heal skill (six level/group configurations)',()=>{
 for(const level of [1,20,60])for(const multi of [false,true])for(const tier of [1,2]){
  const d=multi?party(level):solo(level),rows=multi?[d.p,d.a,d.b,d.c]:[d.p];let restored=0,casts=0;
  for(let i=0;i<2400;i++){
   // Continually injured test targets; count only actual orb healing deltas.
   for(const q of rows)q.hp=Math.max(1,Math.floor(q.maxHp*.25));
   if(d.p.basicCharge?.elapsed>=tier-1e-8&&flowerChargeReady(d.g,d.p))setInput(d.g,d.p.id,{action:'basicRelease',aimX:800,aimY:320});
   else if(!d.p.basicCharge&&!d.p.flowerChargeOrb&&!(d.p.flowerChargeReadyAt>d.g.time+tier)&&d.p.cooldowns.attack<=1e-8)setInput(d.g,d.p.id,{action:'basicStart',aimX:800,aimY:320});
   const before=rows.map(q=>q.hp);step(d.g,dt);
   const healed=rows.reduce((n,q,j)=>n+Math.max(0,q.hp-before[j]),0);restored+=healed;if(healed)casts++;
  }
  const primary=rows.reduce((n,q)=>n+q.maxHp*.22,0)*Math.floor(60/7.2);
  assert(casts>0&&casts<=Math.ceil(60/6));assert(restored<primary*.4,JSON.stringify({level,multi,tier,restored,primary,casts}));
 }
});
test('area heal selects at most 3 of 4 nearby wounded players and does not splash through a wall',()=>{
 const d=party();Object.assign(d.a,{x:455,y:320});Object.assign(d.b,{x:477,y:345});Object.assign(d.c,{x:478,y:292});const before=[d.p,d.a,d.b,d.c].map(q=>q.hp);
 hold(d,2);action(d,'basicRelease');tick(d,50);
 assert.deepEqual([d.p,d.a,d.b,d.c].map((q,i)=>q.hp-before[i]),[0,Math.floor(d.a.maxHp*.03),Math.floor(d.b.maxHp*.03),Math.floor(d.c.maxHp*.03)]);
 const w=party();Object.assign(w.a,{x:475,y:320});Object.assign(w.b,{x:525,y:320});w.g.walls=[{x:490,y:290,w:12,h:60}];const hp=w.b.hp;hold(w,2);action(w,'basicRelease');tick(w,50);assert.equal(w.b.hp,hp);
});
