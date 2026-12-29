import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,setInput,step,skillCatalog} from './src/engine.mjs';
import {warriorLoadout} from './src/warrior-kit.mjs';
import {worldActorArt} from './src/world-ink.mjs';
import {warriorSkillPose,warriorSkillFx,warriorVfxArt,warriorVfxLoop,warriorWaveArt,WARRIOR_SKILL_KEY,WARRIOR_VFX_KEYS} from './src/warrior-skill-motion.mjs';
import {warriorImpactGeometry} from './src/warrior-reach.mjs';
import {FX_ATLASES,fxFrame,sustainPose} from './src/vfx.mjs';
const track={distance:0,moving:false,flip:false};
const types=skillCatalog('warrior').map(s=>s.kind);
const fresh=()=>({...freshProfile(),level:60,clears:{forest:1,marsh:1,ruins:1,temple:1}});
function arena(k){const g=createTrainingGame('warrior','dummy',fresh(),[k,...types.filter(x=>x!==k)].slice(0,4)),p=g.players[0],e=g.enemies[0];Object.assign(p,{x:400,y:320,facing:0});Object.assign(e,{x:470,y:320,hp:100000,maxHp:100000,cd:999,frozen:999});g.enemies=[e];return{g,p,e}}
test('each skill has its own painted character motion and 8 distinct VFX cels',()=>{
 for(let i=0;i<types.length;i++){
  const kind=types[i],o={job:'warrior',hp:100,facing:Math.PI,pose:{kind,left:.32,duration:.32,facing:Math.PI}};
  const seen=new Set();
  for(let j=0;j<4;j++){
   o.pose.left=.32-(j+.01)*.08;const a=warriorSkillPose(o,track);assert.equal(a.key,WARRIOR_SKILL_KEY);assert.equal(Math.floor(a.frame/4),i);assert(a.flip);seen.add(a.frame);
  }
  if(kind!=='guard')assert.equal(seen.size,4);else{o.hurtTime=.1;assert.equal(warriorSkillPose(o,track).frame,14)}
  const refs=new Set(Array.from({length:8},(_,j)=>warriorSkillFx({kind,x:400,y:320,radius:100,facing:0},(j+.01)/8).art));
  assert.equal(refs.size,8);for(const key of refs)assert(fxFrame(key));
  assert.equal(warriorSkillPose(o,track,true),null);
 }
 assert.equal(FX_ATLASES.at(-1).length,112);assert.equal(new Set(WARRIOR_VFX_KEYS).size,112);
});
test('actual skills keep immediate hits, guard/field state, charge motion and do not mutate game when rendered',()=>{
 for(const kind of types){
  const {g,p,e}=arena(kind);const hp=e.hp;setInput(g,p.id,{action:'skill',aimX:e.x,aimY:e.y});step(g,1/60);setInput(g,p.id,{});
  assert(worldActorArt(p,'forest',track).key===WARRIOR_SKILL_KEY);
  if(kind==='charge'){assert(p.chargeMotion);while(p.chargeMotion)step(g,1/60)}
  if(kind==='guard')assert(p.shield>0);else if(kind==='warriorRally')assert(p.warriorRally);else assert(e.hp<hp,kind);
  const before=JSON.stringify(g);for(const f of g.fx)warriorSkillFx(f,0);worldActorArt(p,'forest',track);assert.equal(JSON.stringify(g),before);
  const hit=g.fx.find(f=>f.kind===kind);assert(hit,kind);const l=warriorSkillFx(hit,0);assert(l);const z=warriorImpactGeometry(hit,'warrior');
  if(z?.shape==='strip'){assert.equal(l.width,z.radius+(z.back||0));assert.equal(l.height,z.halfWidth*2)}
  if(z?.shape==='circle'){assert.equal(l.width,z.radius*2);assert.equal(l.height,z.radius*2);assert.equal(l.x,z.x);assert.equal(l.y,z.y)}
  const x=p.x;setInput(g,p.id,{dx:1,dy:0});step(g,1/60);assert(p.x>x,kind);setInput(g,p.id,{dx:1,dy:0,action:'dash'});step(g,1/60);assert(p.dodge,kind);
 }
});
test('combo paint uses only real hit events; no synthetic area of damage',()=>{
 for(const f of [{kind:'warriorCleave',text:'裂風斬',radius:52},{kind:'warriorCounter',text:'守護反震',radius:137},{kind:'combo',text:'戰意連攜',radius:0}]){
  const e={...f,x:50,y:60};assert.equal(new Set(Array.from({length:8},(_,i)=>warriorSkillFx(e,(i+.01)/8).art)).size,8);
 }
 assert.equal(warriorSkillFx({kind:'combo',text:'精準格擋',x:1,y:2},0),null);
 assert.equal(warriorSkillFx({kind:'damage',text:'55',x:1,y:2},0),null);
});
test('sustain loop uses eight cells, keeps duration and radius; two charge waves stay distinct',()=>{
 for(const art of ['warriorRallyA','warriorSkillWard0']){
  let keys=new Set(Array.from({length:8},(_,i)=>sustainPose(art,(i+.01)*625/8,4).key));assert.equal(keys.size,8);
  assert.equal(sustainPose(art,500,.01).size,1);assert(sustainPose(art,500,.01).alpha<.03);
 }
 for(const t of [0,120,230,430])assert.notEqual(warriorWaveArt({chargeTier:1},t),warriorWaveArt({chargeTier:2},t));
});
test('both new WebP atlases contain correct frame dimensions and remain bounded',()=>{
 for(const [name,w,h,max] of [['warrior-skill-motion',896,1792,500000],['vfx-39',896,1568,850000]]){
  const b=readFileSync(new URL('./public/art/battle/'+name+'.webp',import.meta.url));assert.equal(b.subarray(8,12).toString(),'WEBP');assert.equal(b.subarray(12,16).toString(),'VP8X');assert.equal(b.readUIntLE(24,3)+1,w);assert.equal(b.readUIntLE(27,3)+1,h);assert(b.length<max);
 }
});
