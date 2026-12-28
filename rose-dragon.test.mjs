import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile,stages} from './src/engine.mjs';
import {lateTelegraph} from './src/late-dungeons.mjs';
import {ritualZones} from './src/advanced-expedition.mjs';
import {roomGeometry,blocked,ritualCorePositions} from './src/dungeon.mjs';
import {ROSE_DRAGON,isRoseDragon,roseHitAssist,roseMoveTarget} from './src/rose-dragon.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const previous=Object.fromEntries(stages.map(s=>[s.id,1]));
function scene(stage='rose',job='warrior'){
 const g=createGame(stage,false,true,()=>.01,{advanced:true,difficulty:'normal',graph:false}),p=addPlayer(g,'p',job,{...freshProfile(),level:50,clears:previous});
 tick(g);g.discoveryPlan=null;g.walls=[];g.terrain=null;g.wave=g.totalWaves;
 const b={id:'boss',kind:'boss',x:480,y:270,hp:10000,maxHp:10000,cd:999,slow:0,armor:0,frozen:0,pattern:0,phase2:false,phase3:false};
 g.enemies=[b];return {g,p,b};
}
const within=(t,x,y)=>[t,...(t.extra||[])].some(z=>Math.hypot(x-z.x,y-z.y)<z.radius&&Math.hypot(x-z.x,y-z.y)>=(z.inner||0));
test('dragon footprint and ring geometry are local to rose, with intact safe gaps',()=>{
 const b={kind:'boss',x:480,y:270,hp:900,maxHp:1000,pattern:3},p={x:480,y:410};
 assert.equal(ROSE_DRAGON.width,210);assert.equal(roseHitAssist('rose',b),38);
 assert.equal(roseHitAssist('volcano',b),0);assert(!isRoseDragon('rose',{...b,secretGuardian:true}));
 const q=lateTelegraph('rose',b,p);assert.equal(q.radius,282);assert.equal(q.inner,112);assert(q.remaining>=1.8);
 assert(within(q,735,270));assert(!within(q,480,320));assert(!within(q,795,270));
 for(const pattern of [1,2]){const t=lateTelegraph('rose',{...b,pattern,phase3:true},p);assert(t.radius>=84);assert(t.remaining>=1.7);assert(t.extra.length===4);assert(pattern===1?!within(t,480,265):!within(t,580,510));}
 assert.equal(ritualZones(b,'rose')[0].radius,300);assert.equal(ritualZones(b,'temple')[0].radius,235);
});
test('new actual mark telegraph locks ground and damages player only inside',()=>{
 const {g,p,b}=scene();p.x=480;p.y=530;b.cd=0;b.pattern=2;tick(g);const q=b.telegraph;assert(q&&q.pattern==='薔薇印記・凋零');assert.equal(q.radius,90);tick(g,11);assert(b.telegraph.locked);
 const hp=p.hp;tick(g,28);assert(p.hp<hp);const fx=g.fx.find(f=>f.pattern==='薔薇印記・凋零');assert(fx);assert.equal(fx.radius,q.radius);
 const safe=scene();safe.p.x=480;safe.p.y=345;safe.b.cd=0;safe.b.pattern=2;tick(safe.g);tick(safe.g,11);safe.p.x=700;safe.p.y=510;const h=safe.p.hp;tick(safe.g,28);assert.equal(safe.p.hp,h);
});
test('warrior can hit enlarged ground footprint without standing inside dragon',()=>{
 const wide=scene();Object.assign(wide.p,{x:480,y:400});const hp=wide.b.hp;setInput(wide.g,'p',{action:'attack',aimX:480,aimY:270});tick(wide.g,5);assert(wide.b.hp<hp);
 const other=scene('roots');Object.assign(other.p,{x:480,y:400});const old=other.b.hp;setInput(other.g,'p',{action:'attack',aimX:480,aimY:270});tick(other.g,5);assert.equal(other.b.hp,old);
});
test('large dragon keeps ritual targets in accessible lane, and can stay within visible arena',()=>{
 for(let v=0;v<3;v++)for(const boss of [{x:480,y:230},{x:340,y:410},{x:620,y:500}]){
  const walls=roomGeometry('rose',v);const cores=ritualCorePositions(boss,walls,true);assert.equal(cores.length,2);assert(cores.every(c=>!blocked(c.x,c.y,walls,45)&&Math.hypot(c.x-boss.x,c.y-boss.y)>=145));
 }
 assert.deepEqual(roseMoveTarget(0,0),{x:150,y:205});assert.deepEqual(roseMoveTarget(960,640),{x:810,y:568});
 const {g,p,b}=scene();p.x=50;p.y=50;tick(g,100);assert(b.x>=ROSE_DRAGON.minX&&b.y>=ROSE_DRAGON.minY);
});
test('rose phase 3 ritual uses enlarged real ring, inner safety remains available',()=>{
 const {g,p,b}=scene();Object.assign(b,{phase2:true,phase3:true,ritual:{type:'channel',ids:['anchor'],remaining:.01,heal:false}});g.enemies.push({id:'anchor',kind:'sentry',ritualAnchor:true,hp:100,maxHp:100,x:320,y:300,cd:999});
 p.x=480;p.y=555;const hp=p.hp;tick(g);assert(p.hp<hp);assert(g.fx.some(f=>f.pattern==='封印崩裂'&&f.radius===300&&f.inner===105));
});
