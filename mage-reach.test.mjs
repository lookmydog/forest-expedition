import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput,skillRuntime,skillCatalog,createGame,addPlayer,changeLoadout} from './src/engine.mjs';
import {evolutions} from './src/builds.mjs';
import {mageImpactGeometry,magePaintLayout,mageAimGeometry,isMageSpiritOrb,mageFirePreview,MAGE_REACH} from './src/mage-reach.mjs';
import {mageMarkTarget} from './src/class-kit-combat.mjs';
import {talentTrees,talentValue} from './src/talents.mjs';
import {kitAim} from './src/class-kit-combat.mjs';
import {sustainPose,fxFrame} from './src/vfx.mjs';
import {sight,blocked} from './src/dungeon.mjs';
const cat=skillCatalog('mage'),profile=()=>({...freshProfile(),level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1},evolutions:Array(8).fill('')});
function arena(index,branch,rel,opts={}){
 const pr=opts.profile||profile(),kind=index<0?'attack':cat[index].kind,load=[kind,...cat.filter(k=>k.kind!==kind).map(k=>k.kind)].filter(k=>k!=='attack').slice(0,4);
 if(branch!==null)pr.evolutions[index]=evolutions.mage[index][branch].id;
 const g=createTrainingGame('mage','dummy',pr,load),p=g.players[0],e=g.enemies[0];Object.assign(p,{x:400,y:320,facing:0,mp:p.maxMp});
 Object.assign(e,{x:p.x+rel[0],y:p.y+rel[1]});g.enemies=[e];
 if(opts.walls)g.walls=opts.walls;
 const aim={x:p.x+220,y:p.y},rt=index<0?null:skillRuntime(g,p,0),check=rt?kitAim(g,p,kind,aim,rt.up.level-1,rt.m):{},before=e.hp;
 const preview=rt?mageAimGeometry(p,rt,aim,{resolved:check.loc,valid:check.valid,markTarget:mageMarkTarget(g,p,aim,rt.m),wallTalent:10*talentValue(p,'m_kit_wall'),visible:(x,y,a,b)=>sight(x,y,a,b,g.walls)}):null;
 setInput(g,p.id,{action:index<0?'attack':'skill',aimX:aim.x,aimY:aim.y});step(g,.025);setInput(g,p.id,{});
 const fx=[],seen=new Set(),shots=[];
 for(let n=0;n<38;n++){for(const f of g.fx)if(!seen.has(f)){seen.add(f);fx.push({...f});}shots.push(...g.projectiles.map(q=>({...q})));step(g,.025);}
 return {g,p,e,rt,fx,shots,preview,hit:e.hp<before};
}
function contains(z,e){return Math.hypot(z.x-e.x,z.y-e.y)<z.radius;}
const probes=[[220,0],[220,69],[220,71],[220,91],[220,93],[220,111],[220,113],[220,135],[220,155],[220,175],[40,0],[85,0],[100,0],[102,0],[-80,0],[-102,0],[350,0],[358,0],[430,0],[440,0],[370,145],[221,-100],[21,22],[0,100],[0,102]];
test('eight mage skills and sixteen evolutions: actual impact, targeting and non-damage fields',()=>{
 for(let i=-1;i<8;i++)for(const b of i<0?[null]:[null,0,1])for(const [x,y] of probes){
  const d=arena(i,b,[x+.17,y+.29]),zones=d.fx.map(f=>mageImpactGeometry(f,'mage')).filter(z=>z?.role==='damage'),kind=i<0?'attack':cat[i].kind;
  if(i<0){assert(d.shots.length);assert(d.shots.every(q=>isMageSpiritOrb(q,'mage')));continue;}
  if(kind==='magmaMark'){const f=d.fx.find(f=>f.kind==='magmaMark');assert(f);assert.equal(!!f.target,d.hit);if(f.target){assert.equal(f.x,d.e.x);assert.equal(f.y,d.e.y);}else assert(f.miss);assert.equal(zones.length,0);assert.equal(!!d.preview.target,d.hit);continue;}
  if(kind==='starShift'){assert.equal(d.hit,false);assert.equal(zones.length,0);assert(Math.abs(d.p.x-d.preview.target.x)<1e-6);assert(Math.abs(d.p.y-d.preview.target.y)<1e-6);continue;}
  assert.equal(d.hit,zones.some(z=>contains(z,d.e)),`${kind}:${b} at ${x},${y}`);
  if(kind!=='fire')assert.equal(d.preview.areas.some(z=>contains(z,d.e)),d.hit);
  for(const f of d.fx.filter(f=>mageImpactGeometry(f,'mage'))){const l=magePaintLayout(f,'mage');assert.equal(l.x,f.x);assert.equal(l.y,f.y);assert(l.size>0);}
 }
});
test('mage normal spirit orb keeps single bolt projectile, existing max travel and collision outcomes',()=>{
 const near=arena(-1,null,[350,0]),far=arena(-1,null,[357,0]),side=arena(-1,null,[160,24]);
 assert(near.hit);assert(!far.hit);assert(!side.hit);assert.equal(near.shots[0].speed,760);
 assert(isMageSpiritOrb({type:'bolt',kind:'attack'},'mage'));assert(!isMageSpiritOrb({type:'bolt',kind:'attack'},'summoner'));
 assert(!isMageSpiritOrb({type:'fire',kind:'fire'},'mage'));assert.equal(MAGE_REACH.spiritBasicRange,335);
 const path='public/art/battle/mage-spirit-orb.webp',img=readFileSync(path);assert.equal(img.toString('ascii',8,12),'WEBP');assert(img.length<50000);
});
test('frost storm area, frost flame control and individual chain/ignition hits are distinct',()=>{
 const fire={kind:'magePhoenixFlare',x:400,y:320,radius:83};assert.equal(mageImpactGeometry(fire,'mage'),null);
 const storm={kind:'mageFrostStorm',x:400,y:320,radius:120};assert.equal(mageImpactGeometry(storm,'mage').radius,120);
 const steam={kind:'mageFrostFlame',x:400,y:320,radius:88};assert.equal(mageImpactGeometry(steam,'mage').role,'field');
 assert.equal(mageImpactGeometry({kind:'lightning',fromX:350,fromY:320,x:450,y:320,radius:30},'mage'),null);
 assert.equal(mageImpactGeometry({kind:'ice',text:'冰晶連鎖',x:450,y:320,radius:34},'mage'),null);
 assert.equal(mageImpactGeometry({kind:'guard',x:400,y:320,radius:46},'mage'),null);
 assert.equal(mageImpactGeometry({kind:'guard',x:400,y:320,radius:101,rangeEffect:'burst'},'mage').radius,101);
});
test('ice wall talent and evolution increase both persistent field and impact outline',()=>{
 const g=createGame('forest',false,true);g.camp=true;const p=addPlayer(g,'solo','mage',profile());for(const n of talentTrees.mage[1].nodes.filter(n=>!n.choiceGroup))for(let i=0;i<n.max;i++)assert(changeLoadout(g,p.id,{type:'talent',id:n.id}));
 const d=arena(5,0,[220,0],{profile:structuredClone(p.profile)});
 const z=d.g.players[0].kitZones[0],f=d.fx.find(f=>f.kind==='iceWall');assert(z);assert.equal(z.r,d.rt.r+10*talentValue(p,'m_kit_wall'));assert.equal(f.radius,z.r);assert.equal(d.preview.areas[0].radius,z.r);
});
test('fire aiming preview stops at current obstruction and tracks ground center, not screen offset',()=>{
 const p={x:400,y:320,facing:0},q={x:800,y:320},wall=[{x:530,y:260,w:40,h:120}];
 const loc=mageFirePreview(p,q,{blocked:(x,y,r)=>blocked(x,y,wall,r)});assert(loc.x<530);assert.equal(loc.y,320);
 const enemy=mageFirePreview(p,q,{contact:(x,y)=>Math.hypot(x-540,y-320)<=21});assert(enemy.x>515&&enemy.x<545);
});
test('world foreground cannot cover interactive actors, props or skill effects',()=>{
 const src=readFileSync('src/visuals.ts','utf8');assert(!src.includes('edgeLayers'));assert(!src.includes('setCrop(x,y,width,height)'));
 assert.match(src,/forest-showcase-front'\)\.setDisplaySize\(960,640\)\.setDepth\(\.6\)/);
 assert.match(src,/setOrigin\(\.5,\.91\)\.setDepth\(1\.5\)/); // unchanged gate layer
});
test('the two repainted field spells preserve every real radius and stay beneath actors in game and guide',()=>{
 const old=readFileSync('src/painted-vfx.ts','utf8'),guide=readFileSync('src/skill-guide-view.ts','utf8');
 assert.match(old,/const ground=f.kind==='iceWall'\|\|f.kind==='blindMist'/);
 assert.match(old,/this.draw\(ground\?'ground':'impact'/);
 assert(guide.indexOf("if(job==='mage')for(const f of g.fx)if(f.kind==='iceWall'||f.kind==='blindMist')mageGuideFx")<guide.indexOf('for(const e of g.enemies){if(!painted'));
 for(const kind of ['iceWall','blindMist'])for(const r of [70,90,96,120,145,170])for(let frame=0;frame<4;frame++){
  const f={kind,radius:r,x:400,y:320},z=mageImpactGeometry(f,'mage'),l=magePaintLayout(f,'mage',frame/4);
  assert.equal(z.radius,r);assert.equal(l.x,400);assert.equal(l.y,320);assert(l.size/r>2&&l.size/r<2.1);
 }
 const img=readFileSync('public/art/battle/vfx-15.webp');assert(img.length<180000);
 assert.deepEqual([sustainPose('iceWallA',0,3).key,sustainPose('iceWallA',400,3).key],['iceWallB','iceWallC']);assert.equal(sustainPose('iceWallA',10,3,true).key,'iceWallC');
 for(const k of ['iceWall','blindMist'])assert.equal(new Set(['A','B','C','D'].map(c=>fxFrame(k+c).frame)).size,4);
});
