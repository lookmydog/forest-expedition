import test from 'node:test';
import assert from 'node:assert/strict';
import {createFenrirBossPreview,step,setInput,stages,autoBasicTarget} from './src/engine.mjs';
import {chooseCombatTarget} from './src/dungeon.mjs';
import {bossHudSummary} from './src/combat-hud.mjs';
import {attackContains} from './src/attack-geometry.mjs';
import {FENRIR_HUMAN,FENRIR_WOLF,FENRIR_TRANSFORM,makeFenrirBoss,tickFenrirBoss,fenrirBossCameraCenter,fenrirPawPose,fenrirBossHidden,fenrirStompFootPose,FENRIR_STOMP_SIZE,FENRIR_STOMP_CONTACT} from './src/fenrir-boss.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05);};
const jobs=['warrior','mage','archer','fox','cat','flower','summoner'];
test('preview only, no public stage or reinforcements; intro truly pauses',()=>{
 const g=createFenrirBossPreview();assert.equal(stages.length,15);assert.equal(g.enemies.length,1);assert.equal(g.wave,1);assert.equal(g.terrain,null);
 const before=JSON.stringify(g);tick(g,20);assert.equal(JSON.stringify(g),before);
 g.fenrirIntro=false;g.players[0].inv=100;tick(g,400);assert.equal(g.enemies.length,1);
});
test('all five human patterns and five giant wolf patterns scheduled, exact strike zones',()=>{
 const e=makeFenrirBoss(),p={x:480,y:420,facing:-Math.PI/2};const observed=new Set(),strikes=[];const flash=()=>{};const strike=(boss,z,p,opt)=>{strikes.push({p,z,opt});return 0;};
 for(let i=0;i<800;i++){tickFenrirBoss(e,.05,p,strike,flash);if(e.telegraph)observed.add(e.telegraph.pattern);}
 for(const a of FENRIR_HUMAN){assert(observed.has(a),a);assert(strikes.some(s=>s.p===a),a);}
 e.hp=Math.ceil(e.maxHp*.30);tickFenrirBoss(e,.05,p,strike,flash);assert.equal(e.fenrirForm,'transform');assert.equal(e.fenrirSiphon,0);assert.equal(e.telegraph,null);
 const hp=e.hp;for(let i=0;i<Math.ceil(FENRIR_TRANSFORM/.05)+1;i++)tickFenrirBoss(e,.05,p,strike,flash);assert.equal(e.fenrirForm,'wolf');assert.equal(e.hp,hp);assert.equal(e.phase2,true);
 for(let i=0;i<850;i++){tickFenrirBoss(e,.05,p,strike,flash);if(e.telegraph)observed.add(e.telegraph.pattern);}
 for(const a of FENRIR_WOLF){assert(observed.has(a),a);assert(strikes.some(s=>s.p===a),a);}
 const x=strikes.find(s=>s.p===FENRIR_WOLF[2]);assert.equal(x.z.length,6);assert(x.z.every(z=>z.shape==='strip'));
 const horizontal=strikes.find(s=>s.p===FENRIR_WOLF[3]).z[0];assert(attackContains({x:80,y:320},horizontal));assert(!attackContains({x:80,y:500},horizontal));
 const stomp=strikes.filter(s=>s.p===FENRIR_WOLF[4]).slice(0,3);assert.equal(stomp.length,3);assert.equal(stomp[0].z[0].x,stomp[2].z[0].x);assert.notEqual(stomp[0].z[0].x,stomp[1].z[0].x);
});
test('phase threshold cannot be skipped, no healing on transform, all 7 roles hit head not paws',()=>{
 for(const job of jobs){const g=createFenrirBossPreview(job);g.fenrirIntro=false;const p=g.players[0],e=g.enemies[0];Object.assign(e,{hp:Math.ceil(e.maxHp*.3)+1,x:480,y:155,cd:999});Object.assign(p,{x:480,y:235,facing:-Math.PI/2});
  setInput(g,p.id,{action:'attack',aimX:480,aimY:155});tick(g,20);assert.equal(e.hp,1260,job);assert.equal(e.fenrirForm,'transform',job);
  const hp=e.hp;tick(g,55);assert.equal(e.fenrirForm,'wolf');assert.equal(e.hp,hp);
  e.cd=999;Object.assign(p,{x:675,y:200,facing:-Math.PI/2});p.cooldowns.attack=0;setInput(g,p.id,{action:'attack',aimX:675,aimY:100});tick(g,20);assert.equal(e.hp,hp,job+' paw');
  Object.assign(p,{x:480,y:235,facing:-Math.PI/2});p.cooldowns.attack=0;setInput(g,p.id,{action:'attack',aimX:480,aimY:155});tick(g,20);assert(e.hp<hp,job+' head');
 }
});
test('bounded lifesteal only from real damage, never on miss',()=>{
 const e=makeFenrirBoss(1000);e.hp=700;e.fenrirCycle=4;e.cd=0;const p={x:480,y:230};let hit=0;
 for(let i=0;i<25;i++)tickFenrirBoss(e,.05,p,()=>hit,()=>{});assert.equal(e.hp,700);
 e.fenrirCycle=4;e.cd=0;e.recovery=0;e.fenrirCast=null;hit=200;
 for(let i=0;i<25;i++)tickFenrirBoss(e,.05,p,()=>hit,()=>{});assert.equal(e.hp,750);assert.equal(e.fenrirHealed,50);
 e.fenrirCycle=4;e.cd=0;e.recovery=0;e.fenrirCast=null;
 for(let i=0;i<25;i++)tickFenrirBoss(e,.05,p,()=>hit,()=>{});assert.equal(e.hp,750);
});
test('defeating the development preview gives no story credit or loot',()=>{
 const g=createFenrirBossPreview();g.fenrirIntro=false;const p=g.players[0],profile=JSON.stringify(p.profile);g.enemies[0].hp=0;tick(g);assert.equal(g.phase,'won');assert.equal(JSON.stringify(p.profile),profile);assert.deepEqual(g.enemies,[]);
});
test('status timers expire; recovery lasts its authored time',()=>{
 const g=createFenrirBossPreview();g.fenrirIntro=false;const e=g.enemies[0];Object.assign(e,{recovery:1.5,cd:1.5,armor:.5,frozen:.5,slow:.5,foxVulnerable:.5,hit:.1});tick(g,10);
 assert(e.recovery>.98&&e.recovery<1.02);assert(e.armor<1e-8);assert(e.frozen<1e-8);assert(e.slow<1e-8);assert(e.foxVulnerable<1e-8);assert.equal(e.hit,0);
});

test('portrait: fixed camera zoom fits giant head at entry and during a side breath when player is nearby',()=>{
 const e=makeFenrirBoss();e.fenrirForm='wolf';e.x=480;e.y=155;assert.equal(fenrirBossCameraCenter({x:480},e),480);
 e.fenrirSide='right';e.x=785;e.y=320;const x=fenrirBossCameraCenter({x:480},e);
 assert(x+240>=820+112);assert(x-240<=480-24);assert(x<=720);
});

test('giant wolf claw attacks preserve the same rigid paw artwork and uniform size throughout all poses',()=>{
 const e=makeFenrirBoss();Object.assign(e,{fenrirForm:'wolf',fenrirSide:'top',x:480,y:155});
 for(const paw of [-1,1]){
  const idle=fenrirPawPose(e,paw);
  for(const pattern of FENRIR_WOLF){
   for(const attackPaw of [-1,1]){
    for(let i=0;i<=65;i++){
     e.fenrirCast={pattern,paw:attackPaw,left:.65-i*.01,total:.65};
     const pose=fenrirPawPose(e,paw);
     assert.equal(pose.size,idle.size);assert.equal(pose.frame,idle.frame);
     assert(Number.isFinite(pose.angle));assert(Math.abs(pose.y-idle.y)<=66);
     if(i===65)assert.deepEqual(pose,idle);
    }
    delete e.fenrirCast;
    e.telegraph={pattern,paw:attackPaw,remaining:.2,total:1};
    const lifted=fenrirPawPose(e,paw);assert.equal(lifted.size,idle.size);assert.equal(lifted.frame,idle.frame);
    delete e.telegraph;
   }
  }
 }
});

test('crossing claw has four reachable diamond safe pockets; a stationary player takes zero damage there',()=>{
 const pockets=[{x:480,y:320},{x:400,y:400},{x:560,y:400},{x:480,y:480}];
 const danger={x:480,y:400};
 for(const [i,point] of [...pockets,danger].entries()){
  const g=createFenrirBossPreview();g.fenrirIntro=false;
  const e=g.enemies[0],p=g.players[0];
  Object.assign(e,{fenrirForm:'wolf',fenrirSide:'top',phase2:true,hp:1260,x:480,y:155,fenrirCycle:2,cd:0,recovery:0});
  Object.assign(p,{...point,inv:0,hp:p.maxHp,shield:0,dodge:null});
  tick(g);
  assert.equal(e.telegraph.pattern,FENRIR_WOLF[2]);const q=e.telegraph,zones=[q,...q.extra];
  assert.equal(zones.length,6);
  for(const pocket of pockets)assert(zones.every(z=>!attackContains(pocket,z,35)),JSON.stringify(pocket));
  assert(zones.some(z=>attackContains(danger,z)));
  const before=p.hp;tick(g,25);
  assert.equal(e.fenrirCast?.pattern,FENRIR_WOLF[2]);
  if(i<4)assert.equal(p.hp,before,'safe pocket '+i);else assert(p.hp<before,'claw lane deals actual damage');
  assert.equal(p.x,point.x);assert.equal(p.y,point.y);
 }
});

test('all three stomp warnings and impacts hide the head continuously; paw stays fixed-size at the actual landing point',()=>{
 const e=makeFenrirBoss(),p={x:600,y:400};Object.assign(e,{fenrirForm:'wolf',fenrirCycle:4,cd:0,phase2:true});
 const stamps=[];let hidden=false,ended=false;
 for(let i=0;i<160;i++){
  tickFenrirBoss(e,.05,p,(boss,z,pattern)=>{
   assert(fenrirBossHidden(boss),'counterattack during impact must see hidden boss');
   assert.equal(pattern,FENRIR_WOLF[4]);
   const pose=fenrirStompFootPose(boss);assert.equal(pose.x,z[0].x);assert(Math.abs(pose.y+pose.size*FENRIR_STOMP_CONTACT-z[0].y)<1e-7);assert.equal(pose.size,FENRIR_STOMP_SIZE);assert(pose.planted);assert(pose.frame>=2);
   stamps.push(z[0].x);return 0;
  },()=>{});
  if(fenrirBossHidden(e)){hidden=true;const foot=fenrirStompFootPose(e);assert.equal(foot.size,FENRIR_STOMP_SIZE);if(e.telegraph)assert(foot.frame<2);
   assert.equal(fenrirBossCameraCenter({x:100},e),240);assert(bossHudSummary(e,'芬里爾',false).compact.includes('無法攻擊'));
  }else if(hidden){ended=true;assert.equal(stamps.length,3);assert.equal(fenrirStompFootPose(e),null);assert(e.recovery>0);break;}
 }
 assert(ended);assert.equal(stamps[0],stamps[2]);assert.notEqual(stamps[0],stamps[1]);
});
test('stomp hides target from all seven classes, attacks and skills cannot damage it, then head takes damage again',()=>{
 for(const job of jobs){
  const g=createFenrirBossPreview(job),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:1260,x:480,y:155,fenrirCycle:4,cd:0,recovery:0});
  Object.assign(p,{x:480,y:235,facing:-Math.PI/2,inv:100});
  tick(g);assert(fenrirBossHidden(e));
  const hp=e.hp;let ticks=0;
  while(fenrirBossHidden(e)&&ticks<120){
   assert.equal(autoBasicTarget(g,p),null,job);assert.equal(chooseCombatTarget(g.enemies,p,g.walls),null,job);
   const action=['attack','skill','skill1','skill2','skill3'][Math.floor(ticks/4)%5];
   p.cooldowns[action]=0;p.mp=p.maxMp;
   setInput(g,p.id,{action,aimX:480,aimY:155});tick(g);
   assert.equal(e.hp,hp,job+' '+action+' frame '+ticks);
   ticks++;
  }
  assert(ticks>50&&ticks<120,job);assert(!fenrirBossHidden(e));
  // The recovery window restores the real head target, not only its artwork.
  g.projectiles=[];p.cast=null;p.chargeMotion=null;
  Object.assign(p,{x:480,y:235,facing:-Math.PI/2});p.cooldowns.attack=0;
  assert.equal(chooseCombatTarget(g.enemies,p,g.walls),e);
  setInput(g,p.id,{action:'attack',aimX:480,aimY:155});tick(g,18);assert(e.hp<hp,job);
 }
});
test('stomp itself continues hitting players normally while the head is hidden',()=>{
 const g=createFenrirBossPreview(),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
 Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:1260,x:480,y:155,fenrirCycle:4,cd:0,recovery:0});
 Object.assign(p,{x:710,y:390,hp:p.maxHp,inv:0});
 const hp=p.hp;tick(g,20);assert(fenrirBossHidden(e));assert(p.hp<hp);assert.equal(e.hp,1260);
});

test('stomp atlas uses separately painted planted and raised poses, with uniform scale and true contact pivot',()=>{
 const e=makeFenrirBoss();Object.assign(e,{fenrirForm:'wolf',telegraph:{pattern:FENRIR_WOLF[4],paw:1,remaining:.14,total:.65}});
 const raised=fenrirStompFootPose(e);assert.equal(raised.frame,1);assert(raised.reach>0&&raised.reach<1);
 e.telegraph=null;e.fenrirCast={pattern:FENRIR_WOLF[4],paw:1,left:.65,total:.65};
 const planted=fenrirStompFootPose(e);assert.equal(planted.frame,3);assert.equal(planted.size,raised.size);assert.equal(planted.y+planted.size*FENRIR_STOMP_CONTACT,390);
 e.fenrirCast.left=.03;const lift=fenrirStompFootPose(e);assert.equal(lift.frame,1);assert.equal(lift.size,planted.size);assert(lift.y<planted.y);
});
