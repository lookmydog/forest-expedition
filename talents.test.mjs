import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,changeLoadout,freshProfile,sanitizeProfile,combatBonuses,setInput,step} from './src/engine.mjs';
import {talentTrees,talentSpent,talentState,talentValue} from './src/talents.mjs';
import {makeBackup,parseBackup,restoreBackup,profileKey,jobs} from './src/save.mjs';
const prep=(job,profile={...freshProfile(),level:30,points:29})=>{const g=createGame('forest',false,true);g.camp=true;const p=addPlayer(g,'p',job,profile);return[g,p]};
const learn=(g,p,node,ranks)=>{for(let i=0;i<ranks;i++)assert.equal(changeLoadout(g,p.id,{type:'talent',id:node}),true,node)};
function build(job,ranks){const [g,p]=prep(job);for(const [id,n] of Object.entries(ranks))learn(g,p,id,n);return p.profile}
function battle(job,profile=build(job,{})){
 const g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'p',job,profile);step(g,.05);g.walls=[];p.x=480;p.y=430;
 for(const [i,e] of g.enemies.entries())Object.assign(e,{x:700+i*30,y:330,hp:500,maxHp:500,cd:999,frozen:999});
 return[g,p];
}
const action=(g,p,a,x=p.x,y=p.y)=>{setInput(g,p.id,{action:a,aimX:x,aimY:y});step(g,.05);setInput(g,p.id,{})};
const wait=(g,n)=>{for(let i=0;i<n;i++)step(g,.05)};
test('all 147 talent nodes can be learned in linked order at Lv60, gated and capped',()=>{
 assert.equal(Object.values(talentTrees).flatMap(branches=>branches.flatMap(b=>b.nodes)).filter(n=>!n.kit).length,210);
 for(const job of jobs.filter(j=>j!=="water")){
  const [g,p]=prep(job,{level:60,points:59,fenrirUnlocked:job==='fenrir'});
  for(const b of talentTrees[job]){
   for(const n of b.nodes.filter(n=>!n.kit)){learn(g,p,n.id,n.max);assert.equal(talentState(p.profile,job,n.id).rank,n.max);assert.equal(changeLoadout(g,p.id,{type:'talent',id:n.id}),false);}
  }
  assert.equal(talentSpent(p.profile,job),57);assert.equal(p.profile.points,2);
 }
 const [g,p]=prep('warrior',{level:4,points:3});assert.equal(changeLoadout(g,p.id,{type:'talent',id:'w_edge'}),false);assert.match(talentState(p.profile,'warrior','w_edge').reason,/Lv.5/);
});
test('legacy level 30 and 12 active skill ranks preserve 17 spare points, reset refunds talent points only',()=>{
 const [g,p]=prep('warrior',{level:30,points:17,upgrades:[3,3,3,3]});
 assert.equal(changeLoadout(g,p.id,{type:'talent',id:'w_whirl'}),false);
 assert.equal(changeLoadout(g,p.id,{type:'talent',id:'m_fire'}),false);
 for(const node of talentTrees.warrior.flatMap(b=>b.nodes).filter(n=>!n.advanced)){
  let n=0;while(n<node.max&&p.profile.points>0){learn(g,p,node.id,1);n++;}
 }
 assert.equal(p.profile.points,0);assert.equal(talentSpent(p.profile,'warrior'),17);
 assert.equal(changeLoadout(g,p.id,{type:'talent',id:'w_charge'}),false);
 assert.equal(changeLoadout(g,p.id,{type:'talentReset'}),true);assert.equal(p.profile.points,17);assert.equal(talentSpent(p.profile,'warrior'),0);assert.deepEqual(p.profile.upgrades,[3,3,3,3]);
 assert.equal(changeLoadout(g,p.id,{type:'talentReset'}),false);assert.equal(p.profile.points,17);
});
test('only camp can spend or refund, LAN retains previous combat rules',()=>{
 const profile=build('warrior',{w_armor:3});const g=createGame('forest',false,true),p=addPlayer(g,'p','warrior',profile);
 assert.equal(changeLoadout(g,p.id,{type:'talent',id:'w_guard'}),false);
 assert.equal(changeLoadout(g,p.id,{type:'talentReset'}),false);g.camp=true;step(g,.05);assert.equal(changeLoadout(g,p.id,{type:'talentReset'}),false);
 assert.equal(combatBonuses(p).defense,.91);
 const h=createGame(),q=addPlayer(h,'q','warrior',profile);h.camp=true;assert.equal(combatBonuses(q).defense,1);assert.equal(changeLoadout(h,q.id,{type:'talentReset'}),false);
});
test('migration, job isolation, prerequisites and backup roundtrip preserve valid talent allocation',()=>{
 const old=sanitizeProfile({level:30,points:17,upgrades:[3,3,3,3]},'mage');assert.deepEqual(old.talents,{});assert.equal(old.points,17);
 const valid=build('mage',{m_ice:3,m_storm:2,m_chain:2});const malformed={...valid,talents:{...valid.talents,w_armor:3,a_aim:3,unknown:99,m_guard:2}};
 const cleaned=sanitizeProfile(malformed,'mage');assert.deepEqual(cleaned.talents,valid.talents);assert.equal(cleaned.points,valid.points);
 assert.deepEqual(sanitizeProfile({...valid,level:4},'mage').talents,{});
 // An inflated free-point field is discarded rather than deleting valid purchases.
 const reconciled=sanitizeProfile({...valid,points:29},'mage');assert.deepEqual(reconciled.talents,valid.talents);assert.equal(reconciled.points,valid.points);
 assert.deepEqual(sanitizeProfile({...valid,talents:{m_chain:2}},'mage').talents,{});
 const profiles=Object.fromEntries(jobs.map(j=>[j,j==='mage'?valid:build(j,{})]));const raw=makeBackup(profiles,1234),decoded=parseBackup(raw);assert.deepEqual(decoded.profiles.mage.talents,valid.talents);assert.equal(decoded.profiles.mage.points,valid.points);
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 restoreBackup(storage,raw);assert.deepEqual(JSON.parse(data.get(profileKey('mage'))).talents,valid.talents);
});
test('warrior attack/whirl damage, faster dodge, movement and farther charge affect real combat',()=>{
 const profile=build('warrior',{w_edge:3,w_whirl:2,w_dodge:3,w_speed:2,w_charge:2});
 const [g,p]=battle('warrior',profile),[h,q]=battle('warrior');const e=g.enemies[0],f=h.enemies[0];e.x=f.x=480;e.y=f.y=370;
 action(g,p,'attack',e.x,e.y);action(h,q,'attack',f.x,f.y);wait(g,3);wait(h,3);assert.ok(e.hp<f.hp);
 action(g,p,'skill');action(h,q,'skill');assert.ok(e.hp<f.hp-5);
 setInput(g,p.id,{dx:1});step(g,.05);setInput(h,q.id,{dx:1});step(h,.05);assert.ok(p.x>q.x);
 const moveStart=p.x,controlStart=q.x;action(g,p,'dash',p.x+100,p.y);action(h,q,'dash',q.x+100,q.y);assert.ok(p.cooldowns.dash<q.cooldowns.dash);wait(g,8);wait(h,8);
 const before=p.x,ctrl=q.x;action(g,p,'skill1',p.x+100,p.y);action(h,q,'skill1',q.x+100,q.y);wait(g,12);wait(h,12);assert.ok(p.x-before>q.x-ctrl+25);
});
test('warrior guard duration, damage mitigation and counter trigger once per 2s',()=>{
 const profile=build('warrior',{w_armor:3,w_guard:2,w_counter:2});const [g,p]=battle('warrior',profile);const e=g.enemies[0];Object.assign(e,{x:p.x+50,y:p.y,frozen:0,cd:999});
 action(g,p,'skill3');assert.ok(Math.abs(p.shield-3.3)<1e-8);const hp=e.hp;
 e.telegraph={x:p.x,y:p.y,radius:80,remaining:.01,pattern:'重擊'};step(g,.05);
 assert.ok(e.hp<hp);assert.ok(p.procs.counter>1.9);assert.ok(g.fx.some(fx=>fx.text==='格擋反擊'));
 const after=e.hp;p.inv=0;e.telegraph={x:p.x,y:p.y,radius:80,remaining:.01,pattern:'重擊'};step(g,.05);assert.equal(e.hp,after);
 // Simulate a slime's actual leap landing, which shares the direct enemy strike path.
 p.procs.counter=0;p.inv=0;p.shield=2;Object.assign(e,{x:p.x+50,y:p.y,frozen:0,cd:999,stagger:0,recoil:null,leap:{ox:p.x+50,oy:p.y,tx:p.x+20,ty:p.y,duration:.05,elapsed:0,radius:65,pattern:'彈跳撞擊'}});step(g,.05);
 assert.ok(e.hp<after);assert.ok(p.procs.counter>1.9);

});
test('mage fire radius, actual fire damage and skill cooldown plus mana regen',()=>{
 const profile=build('mage',{m_fire:3,m_blast:2,m_inferno:2,m_regen:3,m_cooldown:2,m_guard:2});
 const [g,p]=battle('mage',profile),[h,q]=battle('mage');const e=g.enemies[0],f=h.enemies[0];e.x=f.x=480;e.y=f.y=330;
 action(g,p,'skill',e.x,e.y);action(h,q,'skill',f.x,f.y);
 assert.ok(p.cast.radius>q.cast.radius);assert.ok(p.cooldowns.skill<q.cooldowns.skill);
 wait(g,8);wait(h,8);assert.ok(e.hp<f.hp);assert.ok(p.mp>q.mp);p.cooldowns.skill3=q.cooldowns.skill3=0;
 action(g,p,'skill3');action(h,q,'skill3');assert.ok(p.shield>q.shield+.7);
});
test('mage frost duration and chained lightning gain additional enemies and real damage',()=>{
 const profile=build('mage',{m_ice:3,m_storm:2,m_chain:2});
 const [g,p]=battle('mage',profile),[h,q]=battle('mage');for(const game of [g,h]){const es=game.enemies;Object.assign(es[0],{x:480,y:330,frozen:0});Object.assign(es[1],{x:600,y:330,frozen:0});Object.assign(es[2],{x:360,y:330,frozen:0});}
 action(g,p,'skill1',480,330);action(h,q,'skill1',480,330);assert.ok(g.enemies[0].frozen>h.enemies[0].frozen+.7);
 action(g,p,'skill2',480,330);action(h,q,'skill2',480,330);assert.ok(g.enemies[0].hp<h.enemies[0].hp);
 assert.ok(g.enemies.slice(1).every(e=>e.hp<500));assert.ok(h.enemies.slice(1).every(e=>e.hp===500));
});
test('archer ordinary arrow pierces up to three enemies and crit bonus is applied',()=>{
 const profile=build('archer',{a_aim:3,a_crit:2,a_pierce:2});const [g,p]=battle('archer',profile);
 assert.equal(combatBonuses(p).crit,.06);
 for(const [i,e] of g.enemies.entries())Object.assign(e,{x:480,y:370-i*70});
 action(g,p,'attack',480,230);wait(g,14);assert.ok(g.enemies.every(e=>e.hp<500));
});
test('archer trap radius/freeze, arrow rain damage, movement and longer backshot',()=>{
 const profile=build('archer',{a_trap:3,a_rain:2,a_bind:2,a_dodge:3,a_speed:2,a_back:2});
 const [g,p]=battle('archer',profile),[h,q]=battle('archer');const e=g.enemies[0],f=h.enemies[0];Object.assign(e,{x:p.x+96,y:p.y,frozen:0});Object.assign(f,{x:q.x+96,y:q.y,frozen:0});
 action(g,p,'skill2');action(h,q,'skill2');assert.ok(p.traps[0].r>q.traps[0].r);wait(g,1);wait(h,1);assert.ok(e.hp<500);assert.equal(f.hp,500);assert.ok(e.frozen>0);
 const e2=g.enemies[1],f2=h.enemies[1];e2.x=f2.x=480;e2.y=f2.y=330;action(g,p,'skill1',480,330);action(h,q,'skill1',480,330);wait(g,12);wait(h,12);assert.ok(e2.hp<f2.hp);
 const before=p.y,ctrl=q.y;action(g,p,'skill3',p.x,p.y-80);action(h,q,'skill3',q.x,q.y-80);wait(g,7);wait(h,7);assert.ok(p.y-before>q.y-ctrl+30);
});
