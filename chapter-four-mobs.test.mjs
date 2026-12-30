import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createIceMobPreview,step,setInput,stages,nextStoryStage} from './src/engine.mjs';
import {iceMob,iceMobActors,iceMobWarning,iceMobArt,ICE_MOB_GROUPS,ICE_MOBS,ICE_MOB_SHEETS} from './src/chapter-four-mobs.mjs';
import {attackContains,attackZones,attackExit} from './src/attack-geometry.mjs';
import {isActiveRun} from './src/run-checkpoint.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05);};
test('four independent rooms, 12 unique mobs, six separated enemies; no story progression',()=>{
 assert.equal(stages.length,19);assert.equal(Object.keys(ICE_MOBS).length,12);
 for(const group of ICE_MOB_GROUPS){const g=createIceMobPreview(group.stage,'warrior',{level:60});const p=g.players[0],profile=structuredClone(p.profile);assert.equal(g.enemies.length,6);assert.equal(new Set(g.enemies.map(e=>e.kind)).size,3);assert(!isActiveRun(g));assert(g.enemies.every(e=>Math.hypot(e.x-p.x,e.y-p.y)>175));for(const e of g.enemies)e.hp=0;tick(g);assert.equal(g.phase,'won');assert.deepEqual(p.profile,profile);assert.equal(nextStoryStage(g,p),null);assert.equal(g.fx.filter(f=>f.kind==='iceMobDeath').length,6);}
});
for(const group of ICE_MOB_GROUPS)for(const kind of group.kinds){
 test(kind+' locked attack, actual damage, safe exit, freeze cancels, atlas',()=>{
  const make=()=>{const g=createIceMobPreview(group.stage,'warrior',{level:60});const p=g.players[0],e=g.enemies.find(e=>e.kind===kind),m=iceMob(kind);g.enemies=[e];Object.assign(e,{x:480,y:300,cd:0});Object.assign(p,{x:480+Math.min(62,m.range*.7),y:300});tick(g);assert(e.telegraph,kind);return {g,p,e,m};};
  let {g,p,e,m}=make();const q=structuredClone(e.telegraph);assert.equal(q.pattern,m.pattern);assert(attackContains(p,attackZones(q)[0]));const start=p.hp;tick(g,Math.ceil((m.wind+.35)/.05)+2);assert(p.hp<start,kind+' must damage');
  ({g,p,e,m}=make());const old=e.telegraph;const hp=p.hp;Object.assign(p,{x:150,y:510});assert(!attackContains(p,old));tick(g,Math.ceil((m.wind+.35)/.05)+2);assert.equal(p.hp,hp,kind+' no outside damage');
  ({g,p,e,m}=make());e.frozen=2;const full=p.hp;tick(g,32);assert.equal(p.hp,full);assert(!e.telegraph);
  const pose=iceMobArt(e,{moving:true,distance:14});assert(ICE_MOB_SHEETS.includes(pose.key));assert(existsSync('public/art/battle/'+pose.key+'.webp'));assert(pose.frame>=0&&pose.frame<126);
 });
}
test('room pressure is capped at two concurrent active attacks and movement stays within arena',()=>{
 for(const group of ICE_MOB_GROUPS){const g=createIceMobPreview(group.stage,'warrior',{level:60});g.players[0].hp=g.players[0].maxHp=100000;for(let i=0;i<600;i++){tick(g);assert(g.enemies.filter(e=>e.telegraph||e.iceTravel).length<=2);assert(g.enemies.every(e=>e.x>=30&&e.x<=930&&e.y>=30&&e.y<=610));}assert(g.enemies.every(e=>e.pattern>0));}
});
test('42-cel contract: distinct travel frames, touchdown recovery, flight loop, hurt and fall',()=>{
 for(const group of ICE_MOB_GROUPS)for(const [row,kind] of group.kinds.entries()){
  const d=iceMob(kind),base=row*42,pose=(o,track=null)=>iceMobArt({kind,hp:10,...o},track).frame-base;
  assert.equal(pose({telegraph:{total:1,remaining:1}}),16);assert.equal(pose({telegraph:{total:1,remaining:0}}),21);
  if(d.dash||d.jump){let frames=[];for(let i=0;i<=6;i++)frames.push(pose({attackPose:.26,iceTravel:{elapsed:i/6,duration:1}}));assert.equal(new Set(frames).size,6);assert.equal(pose({attackPose:.26}),28);}
  else assert.equal(pose({attackPose:.26}),27);
  assert.equal(pose({attackPose:.0001}),33);assert.equal(pose({hit:.18}),34);assert.equal(pose({iceDeath:true,ttl:.60}),38);assert.equal(pose({iceDeath:true,ttl:.001}),41);
  if(d.fly){const frames=Array.from({length:8},(_,i)=>pose({iceAge:(i+.1)/8/1.65}));assert.equal(new Set(frames).size,8);assert(frames.every(f=>f>=8&&f<=15));}
  else{const frames=Array.from({length:80},(_,i)=>pose({}, {moving:true,distance:i}));assert.equal(new Set(frames).size,8);}
 }
});
