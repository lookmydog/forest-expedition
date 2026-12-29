import test from 'node:test';
import assert from 'node:assert/strict';
import {catSlashVisual,catSlashFallback} from './src/cat-slash-visual.mjs';
import {fxFrame,effectProgress} from './src/vfx.mjs';
import {freshProfile,step,setInput,skillRuntime} from './src/engine.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {addMoonMarks,moonCount} from './src/moon-marks.mjs';
const profile=()=>({...freshProfile(),level:60,clears:{forest:1,marsh:1,ruins:1,temple:1},catUnlocked:true});
const scene=(kind,off,marks=0)=>{
 const g=createTrainingGame('cat','dummy',profile(),[kind,'moonBlade','moonStep','moonBurst']),p=g.players[0],e=g.enemies[0];
 Object.assign(p,{x:400,y:320,facing:0,mp:p.maxMp});g.walls=[];
 g.enemies=off.map(([x,y],i)=>({...e,id:'e'+i,x:p.x+x,y:p.y+y,hp:10000,maxHp:10000,cd:999,frozen:999,trainingDummy:true}));
 for(const e of g.enemies)if(marks)addMoonMarks(e,p,marks,3,9);
 setInput(g,p.id,{action:'skill',aimX:600,aimY:320});step(g,.025);setInput(g,p.id,{});
 let f;for(let i=0;i<30&&!f;i++){f=g.fx.find(f=>f.kind===kind);if(!f)step(g,.025);}
 assert(f);return {g,p,f};
};
test('twin strokes are 0.12 seconds apart; contacts only follow real hit and mark',()=>{
 const {g,p,f}=scene('moonTwin',[[55,-25],[75,25],[100,0],[120,0]]);
 assert.deepEqual(g.enemies.map(e=>moonCount(e,p)),[2,2,0,0]);
 assert.deepEqual(g.enemies.map(e=>e.hp<10000),[true,true,false,false]);assert.equal(f.moonContacts.length,2);
 const first=catSlashVisual(f,'cat',.05),second=catSlashVisual(f,'cat',.20),end=catSlashVisual(f,'cat',.85);
 assert.equal(first[0].art,'catTwinInkA');assert.equal(second[0].art,'catTwinInkB');assert.equal(end[0].art,'catTwinInkD');
 assert.equal(first[0].width,110);assert.equal(first[0].height,120);
 assert.equal(first.filter(l=>l.role==='mark').length,2);
 assert(first.every(l=>fxFrame(l.art)?.atlas===36));
 const miss=scene('moonTwin',[[200,0]]);assert.equal(catSlashVisual(miss.f,'cat',.1).length,1);assert.equal(miss.g.enemies[0].hp,10000);
});
test('reap keeps nearest-only damage, emits original forward stroke on miss, shatters only consumed marks',()=>{
 for(const n of [0,1,2,3]){
  const {g,p,f}=scene('moonReap',[[65,0],[90,20]],n);
  assert.equal(g.enemies[1].hp,10000);assert(g.enemies[0].hp<10000);
  assert.equal(moonCount(g.enemies[0],p),0);assert.equal(moonCount(g.enemies[1],p),n);
  assert.equal(f.moonConsumed,n);const l=catSlashVisual(f,'cat',effectProgress(f));assert.equal(l[0].art,'catReapInkA');assert.equal(l[0].width,145);assert.equal(l[0].height,150);
  assert.equal(l.length,n?2:1);if(n){assert.equal(l[1].width,44+8*n);assert.equal(l[1].x,f.hitX);}
 }
 const {f,g}=scene('moonReap',[[200,0]],3);assert(f.miss);assert.equal(g.enemies[0].hp,10000);assert.equal(catSlashVisual(f,'cat',.12).length,1);
 assert.equal(catSlashVisual(f,'mage',.1),null);
 assert.equal(catSlashVisual(f,'cat',.1,true)[0].art,'catReapInkA');
});
test('painting is bounded by recorded casting strip, including reduced motion and fallback strokes',()=>{
 for(const kind of ['moonTwin','moonReap'])for(const a of [0,.7,2,3.1])for(const p of [0,.12,.24,.5,.9]){
  const f={kind,x:400,y:300,radius:155,halfWidth:80,facing:a,visualDuration:.64,miss:true};
  for(const rm of [false,true]){const [l]=catSlashVisual(f,'cat',p,rm);assert.equal(l.width,155);assert.equal(l.height,160);assert(fxFrame(l.art));
   for(const st of catSlashFallback(l))for(const q of st.points){const x=q.x-f.x,y=q.y-f.y,along=x*Math.cos(a)+y*Math.sin(a),side=x*Math.sin(a)-y*Math.cos(a);assert(along>=0&&along<=155);assert(Math.abs(side)<=80);}}
 }
});
