import test from 'node:test';
import assert from 'node:assert/strict';
import {FENRIR_TORNADO,makeFenrirTornado,tickFenrirTornado,fenrirTornadoVisual} from './src/fenrir-tornado.mjs';
import {freshProfile,sanitizeProfile,skillCatalog,step,setInput,skillRuntime} from './src/engine.mjs';
import {skillPreviewArena,guideEntry} from './src/skill-guide.mjs';
import {kitIds,kitLoadout,kitSetTrial,validKitLoadout} from './src/class-kits.mjs';
import {evolutionOptions} from './src/builds.mjs';
const player={id:'p',x:100,y:200};
const almost=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('tornado travel, hit pulses and expiry independent of step size',()=>{
 for(const dt of [.01,.05,.16,.5,3]){
  const q=makeFenrirTornado(player,1,0,44,12),hits=[];
  for(let n=0;n<300&&!q.done;n++)tickFenrirTornado(q,dt,()=>true,t=>hits.push({x:t.x,time:t.age}));
  assert.equal(q.pulseIndex,4);assert.equal(q.done,true);assert.equal(hits.length,4);
  for(let i=0;i<4;i++){almost(hits[i].time,FENRIR_TORNADO.pulses[i]);almost(hits[i].x,100+78*hits[i].time);}
  almost(q.x,287.2);assert.equal(q.remaining,0);
 }
});
test('wall collision stops the funnel before wall, while all four local pulses remain bounded',()=>{
 const q=makeFenrirTornado(player,1,0,44,12),hits=[];
 tickFenrirTornado(q,2.4,x=>x<130,t=>hits.push(t.x));assert(q.stopped);
 assert(q.x<130);assert.equal(hits.length,4);assert(hits.slice(1).every(x=>x===q.x));
 const l=fenrirTornadoVisual({...q,age:1,remaining:1.4});assert.equal(l.radius,44);almost(l.width,44*2.34);assert(l.frame>=0&&l.frame<8);
});
function fixture(wolf=false,boss=false){
 const d=skillPreviewArena('fenrir',5,{...freshProfile(),fenrirUnlocked:true});
 const e=d.e,p=d.p,g=d.g;p.mp=p.maxMp;p.fenrirPower=0;
 if(wolf){p.fenrirForm=7;p.fenrirFormMax=7;}
 Object.assign(e,{kind:boss?'boss':'slime',trainingDummy:true,frozen:999,cd:999,hp:100000,maxHp:100000,x:p.x+30,y:p.y});
 return d;
}
function run(d,enemies=[d.e]){
 const {g,p,e}=d;g.enemies=enemies;
 const hp=p.hp,mp=p.mp;
 setInput(g,p.id,{action:d.action,aimX:p.x+190,aimY:p.y});step(g,.05);setInput(g,p.id,{});
 const shot=g.projectiles.find(q=>q.type==='fenrirTornado');assert(shot);assert(p.mp<mp);
 let maxSlow=0;
 for(let i=0;i<60;i++){const q=g.projectiles.find(q=>q.type==='fenrirTornado');if(q)for(const a of enemies){a.x=q.x+4;a.y=q.y;}
  step(g,.05);maxSlow=Math.max(maxSlow,...enemies.map(a=>a.slow||0));
 }
 assert(!g.projectiles.some(q=>q.type==='fenrirTornado'));assert.equal(p.hp,hp);assert.equal(p.fenrirPower,0);assert.equal(p.shield,0);
 return {maxSlow,shot,damage:100000-e.hp};
}
test('actual cast hits at most four times, does not grant Hunt or lifesteal, and only slows mobs',()=>{
 const regular=fixture();const human=run(regular);
 assert.equal(human.damage,48);assert(human.maxSlow>0);assert.equal(human.shot.pulseIndex,4);
 const boss=run(fixture(false,true));assert.equal(boss.damage,48);assert.equal(boss.maxSlow,0);
 const wolf=run(fixture(true));assert(wolf.damage>human.damage&&wolf.damage<=human.damage*1.25);
});
test('maximum three unique targets, no friendly fire, no damage beyond radius',()=>{
 const d=fixture(),near=Array.from({length:5},(_,i)=>({...d.e,id:'mob'+i}));d.e=near[0];
 const r=run(d,near);assert.equal(r.shot.targetIds.length,3);
 assert.equal(near.filter(e=>e.hp<e.maxHp).length,3);
 assert(near.every(e=>e.maxHp-e.hp<=48));
 const x=fixture();x.e.x=x.p.x;x.e.y=x.p.y+200;const hp=x.e.hp;
 setInput(x.g,x.p.id,{action:x.action,aimX:x.p.x+190,aimY:x.p.y});step(x.g,.05);setInput(x.g,x.p.id,{});
 for(let i=0;i<60;i++)step(x.g,.05);assert.equal(x.e.hp,hp);
});
test('skill 6 unlock, older equipped slot and ranks/evolution survive migration',()=>{
 const loadout=['fenrirClaw','fenrirWard','fenrirMark','fenrirTransform'],evo=Array(8).fill('');evo[5]='fen_wardtime';
 const p=sanitizeProfile({...freshProfile(),level:60,fenrirUnlocked:true,classKitJob:'fenrir',classLoadout:loadout,classExtraRanks:[0,3,0,0],evolutions:evo},'fenrir');
 assert.equal(skillCatalog('fenrir')[5].kind,'fenrirTornado');assert.equal(kitIds('fenrir').length,8);
 assert.equal(p.classLoadout[1],'fenrirTornado');assert.equal(p.classExtraRanks[1],3);assert.equal(p.evolutions[5],'fen_wardtime');
 assert(validKitLoadout(loadout,p,'fenrir'));assert(!validKitLoadout(['fenrirWard','fenrirTornado','fenrirClaw','fenrirMark'],p,'fenrir'));
 const d=skillPreviewArena('fenrir',5,p);assert.equal(skillRuntime(d.g,d.p,0).r,54);
 assert.equal(evolutionOptions('fenrir')[5][0].mods.r,10);assert(guideEntry('fenrir',5,p).damage.includes('48'));
});

import {fenrirTornadoTarget} from './src/fenrir-tornado.mjs';
test('homing locks nearest visible enemy until death; temporary occlusion does not retarget',()=>{
 const q=makeFenrirTornado(player,1,0,44,12),a={id:'a',x:160,y:225,hp:100},b={id:'b',x:210,y:220,hp:100};
 assert.equal(fenrirTornadoTarget(q,[a,b]).id,'a');
 b.x=110;b.y=200;
 assert.equal(fenrirTornadoTarget(q,[a,b]).id,'a');
 assert.equal(fenrirTornadoTarget(q,[a,b],e=>e.id!=='a'),null);assert.equal(q.targetId,'a');
 a.hp=0;assert.equal(fenrirTornadoTarget(q,[a,b]).id,'b');b.hp=0;
 assert.equal(fenrirTornadoTarget(q,[a,b]),null);assert.equal(q.targetId,null);
 assert.equal(fenrirTornadoTarget(q,[{id:'far',hp:100,x:500,y:200}]),null);
});
test('homing bends toward moving enemy without exceeding speed or teleporting through wall',()=>{
 const q=makeFenrirTornado(player,1,0,44,12),e={id:'a',x:190,y:300,hp:100};let last={x:q.x,y:q.y},pulses=0;
 for(let i=0;i<48;i++){
  e.y+=.8;tickFenrirTornado(q,.05,(x,y)=>x<170,()=>pulses++,t=>fenrirTornadoTarget(t,[e]));
  assert(Math.hypot(q.x-last.x,q.y-last.y)<=78*.05+1e-7);assert(q.x<170);last={x:q.x,y:q.y};
 }
 assert(q.y>player.y+10);assert.equal(pulses,4);assert(q.done);
});
test('actual engine chooses off-axis enemy and bends toward it',()=>{
 const d=fixture();d.e.x=d.p.x+75;d.e.y=d.p.y+65;
 setInput(d.g,d.p.id,{action:d.action,aimX:d.p.x+190,aimY:d.p.y});step(d.g,.05);setInput(d.g,d.p.id,{});
 const q=d.g.projectiles.find(q=>q.type==='fenrirTornado');assert(q);
 const oldY=q.y;
 for(let i=0;i<20;i++)step(d.g,.05);
 assert.equal(q.targetId,d.e.id);assert(q.y>oldY+15);assert(q.age<=2.4);
});
