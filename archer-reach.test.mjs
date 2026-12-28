import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput,skillRuntime,skillCatalog} from './src/engine.mjs';
import {evolutions} from './src/builds.mjs';
import {kitAim} from './src/class-kit-combat.mjs';
import {talentValue} from './src/talents.mjs';
import {comboTalentProfile,OTHER_COMBO_PREVIEWS} from './src/combo-guide.mjs';
import {comboPreviewArena,tickSkillPreview} from './src/skill-guide.mjs';
import {archerAimGeometry,archerImpactGeometry,archerPaintLayout,archerBackPoint,windGeometry,ARCHER_REACH,archerShotLayout,archerVisualTint,archerRainVisible,archerGroundLayer,archerCastVisible} from './src/archer-reach.mjs';
import {blocked} from './src/dungeon.mjs';
import {persistentFx,fxFrame,sustainPose,effectArt,effectPose,projectileArt,projectilePose,archerFlashPose} from './src/vfx.mjs';
const catalog=skillCatalog('archer');
const base=()=>({...freshProfile(),level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1},evolutions:Array(8).fill('')});
function arena(kind,branch,offset,{aim=[330,0],profile=base(),walls=[]}={}){
 const i=catalog.findIndex(k=>k.kind===kind);
 const load=[kind,...catalog.map(s=>s.kind).filter(k=>k!==kind)].filter(k=>k!=='attack').slice(0,4);
 if(branch!==null)profile.evolutions[i]=evolutions.archer[i][branch].id;
 const g=createTrainingGame('archer','dummy',profile,load),p=g.players[0],e=g.enemies[0];
 Object.assign(p,{x:220,y:320,facing:0,mp:p.maxMp});Object.assign(e,{x:p.x+offset[0],y:p.y+offset[1]});g.walls=walls;g.enemies=[e];
 const q={x:p.x+aim[0],y:p.y+aim[1]},rt=kind==='attack'?null:skillRuntime(g,p,0),check=rt?kitAim(g,p,kind,q,rt.up.level-1,rt.m):{};
 const guide=archerAimGeometry(p,rt,q,{resolved:check.loc,valid:check.valid,windTalent:talentValue(p,'a_kit_wind'),briarTalent:talentValue(p,'a_kit_briar'),backTalent:talentValue(p,'a_back'),arrowCount:3+talentValue(p,'a_morearrow'),blocked:(x,y,r)=>blocked(x,y,walls,r),backPoint:(a,d)=>archerBackPoint(p,a,d,walls)});
 const before=e.hp,origin={x:p.x,y:p.y},fx=[],seen=new Set(),shots=[];
 setInput(g,p.id,{action:kind==='attack'?'attack':'skill',aimX:q.x,aimY:q.y});step(g,.025);setInput(g,p.id,{});
 for(let n=0;n<44;n++){for(const f of g.fx)if(!seen.has(f)){seen.add(f);fx.push({...f});}shots.push(...g.projectiles.map(q=>({...q})));step(g,.025);}
 return {g,p,e,rt,fx,shots,guide,hit:e.hp<before,origin,damage:before-e.hp};
}
test('precision snipe and wind piercing use exact talent/evolution ranges, widths and visual endpoints',()=>{
 for(const kind of ['snipe','windPierce'])for(const branch of [null,0,1]){
  const make=()=>kind==='windPierce'?comboTalentProfile('archer','a_kit_chase'):base();
  const a=arena(kind,branch,[200,0],{profile:make()}),z=a.guide[0];
  assert.equal(z.shape,'strip');assert.equal(z.range,kind==='snipe'?a.rt.r:windGeometry(talentValue(a.p,'a_kit_wind'),a.rt.m).range);
  for(const xy of [[z.range-2,0],[z.range+2,0],[200,z.halfWidth-2],[200,z.halfWidth+2]]){
   const d=arena(kind,branch,xy,{profile:make()}),f=d.fx.find(f=>f.kind===kind),l=archerPaintLayout(f,'archer');assert(f&&l);
   const expected=xy[0]<z.range&&Math.abs(xy[1])<z.halfWidth;
   assert.equal(d.hit,expected,kind+' '+branch+' '+xy);
   assert.equal(f.pathRange,z.range);
   if(kind==='snipe'&&d.hit){assert.equal(f.toX,d.origin.x+xy[0]);assert.equal(f.toY,d.origin.y+xy[1]);assert(Math.abs(l.width*.96-Math.hypot(...xy))<1e-6);}
   if(kind==='windPierce'){assert.equal(l.width*.96,z.range);assert.equal(l.height*.96,z.halfWidth*2);}
  }
 }
});
test('rain, trap and thorn volley: base and evolved ground circles match real damage boundaries',()=>{
 for(const kind of ['rain','trap','thornVolley'])for(const branch of [null,0,1]){
  const make=()=>kind==='thornVolley'?comboTalentProfile('archer','a_kit_rain'):base();
  const probe=arena(kind,branch,[300,0],{profile:make()}),z=probe.guide[0];
  assert.equal(z.shape,'circle');assert.equal(z.x,kind==='trap'?220:550);
  for(const delta of [-2,2]){
   const d=arena(kind,branch,[z.x-220,z.radius+delta],{profile:make()}),hitFx=d.fx.map(f=>archerImpactGeometry(f,'archer')).filter(Boolean);
   assert.equal(d.hit,delta<0,kind+' '+branch+' '+delta);
   if(kind==='trap'&&delta>0)assert(!hitFx.length);
   else assert(hitFx.some(x=>x.radius===z.radius&&x.x===z.x&&x.y===z.y),kind);
  }
 }
});
test('rain landing guide and engine stop on same obstruction; retreat target respects floor boundary',()=>{
 const walls=[{x:410,y:240,w:40,h:160}],d=arena('rain',0,[175,0],{aim:[600,0],walls});
 const f=d.fx.find(f=>f.kind==='rainMark');assert(f);assert.equal(d.guide[0].x,f.x);assert.equal(d.guide[0].y,f.y);assert(f.x<410);
 const back=arena('backshot',0,[300,0]);assert(back.shots.length);assert(back.shots.every(q=>q.kind==='backshot'));
 const end=back.guide.find(x=>x.shape==='move');assert.equal(Math.round(back.p.x),Math.round(end.toX));assert.equal(Math.round(back.p.y),Math.round(end.toY));
});
test('focus aura follows player for actual remaining duration and vanishes on expiry',()=>{
 for(const branch of [null,0,1]){
  const d=arena('eagleFocus',branch,[300,0]);assert(!d.hit);assert.equal(d.guide.length,0);assert(d.p.procs.eagleFocus>0);
  const aura=persistentFx([d.p],[],1000,d.p.id).find(x=>x.art==='eagleFocusA');assert(aura);assert.equal(aura.ttl,d.p.procs.eagleFocus);assert.equal(aura.x,d.p.x);
  assert(!persistentFx([{...d.p,procs:{eagleFocus:0}}],[],1000,d.p.id).some(x=>x.art==='eagleFocusA'));
 }
});
test('three archer linked skills emit only per-target effects; the actual demo triggers each recipe',()=>{
 for(const c of OTHER_COMBO_PREVIEWS.archer){
  const demo=comboPreviewArena('archer',c.id),events=[],seen=new Set();
  for(let i=0;i<300;i++){const more=tickSkillPreview(demo,.025);for(const f of demo.g.fx)if(!seen.has(f)){seen.add(f);events.push({...f});}if(!more)break;}
  assert(demo.triggered,c.id);
  const f=events.find(f=>['archerStar','archerChase','archerBriar'].includes(f.kind));assert(f&&f.target);assert(!archerImpactGeometry(f,'archer'));assert.equal(archerPaintLayout(f,'archer').width,f.kind==='archerStar'?112:f.kind==='archerChase'?104:100);
  if(c.id==='star'){const shot=events.find(f=>f.kind==='snipe');assert(shot.starLinked);assert.equal(effectArt(shot,'archer'),'archerStarShotA');assert.equal(shot.toX,f.x);assert.equal(shot.toY,f.y+15);}
 }
});
test('all seven redrawn animations keep their four existing atlas IDs and mobile texture budget',()=>{
 for(const art of ['snipe','windPierce','eagleFocus','archerBack','archerStar','archerChase','archerBriar']){
  const refs=['A','B','C','D'].map(s=>fxFrame(art+s));assert.equal(new Set(refs.map(r=>r.frame)).size,4);
  const path='public/art/battle/vfx-'+refs[0].atlas+'.webp',img=readFileSync(path);assert(img.length<180000);assert.equal(img.toString('ascii',8,12),'WEBP');
 }
 assert.notEqual(sustainPose('eagleFocusA',0,5).key,sustainPose('eagleFocusA',400,5).key);
});

test('star shot uses special gold art only after legitimate same-cast star trigger',()=>{
 const ordinary=arena('snipe',null,[320,0]),normal=ordinary.fx.find(f=>f.kind==='snipe');
 assert(ordinary.hit);assert(!normal.starLinked);assert.equal(effectArt(normal,'archer'),'snipeA');
 const p=comboTalentProfile('archer','a_kit_star'),notFocused=arena('snipe',null,[320,0],{profile:p});
 assert(notFocused.hit&&!notFocused.fx.some(f=>f.kind==='archerStar'));assert(!notFocused.fx.find(f=>f.kind==='snipe').starLinked);
 const demo=comboPreviewArena('archer','star');const seen=[];for(let i=0;i<300;i++){const more=tickSkillPreview(demo,.025);seen.push(...demo.g.fx);if(!more)break;}
 const shot=seen.find(f=>f.kind==='snipe'&&f.starLinked);assert(shot);assert.equal(effectArt(shot,'archer'),'archerStarShotA');
 assert.equal(new Set([.05,.3,.55,.8].map(x=>effectPose('archerStarShotA',x).frame.frame)).size,4);
 assert.equal(effectArt({...shot,starLinked:false},'archer'),'snipeA');
 const impact=seen.find(f=>f.kind==='archerStar');assert(impact&&impact.target);assert.equal(archerImpactGeometry(impact,'archer'),null);
});

test('archer three-arrow and both evolutions use independently animated arrows that follow their actual projectile',()=>{
 for(const [branch,art] of [[null,'archerTripleShotA'],[0,'archerPierceShotA'],[1,'archerPoisonShotA']]){
  const d=arena('triple',branch,[300,0]),shots=d.shots.filter(q=>q.kind==='triple');assert(shots.length&&d.hit);
  for(const q of shots){const l=archerShotLayout(q,'archer');assert.equal(l.art,art);assert.equal(projectileArt(q,'archer'),art);assert(Math.abs(l.x+Math.cos(l.angle)*l.width*.46-q.x)<1e-8);assert(Math.abs(l.y+24+Math.sin(l.angle)*l.width*.46-q.y)<1e-8);}
  assert.equal(new Set([0,75,150,225].map(t=>projectilePose(art,t).key)).size,4);
  assert.equal(new Set([0,75,150,225].map(t=>projectilePose(art,t,true).key)).size,1);
 }
 assert.equal(projectileArt({type:'arrow',kind:'attack'},'archer'),'arrow');
});
test('all sixteen archer evolutions carry the intended visual distinction with actual cast and persistent state',()=>{
 for(const kind of ['rain','trap','snipe','eagleFocus','windPierce','thornVolley'])for(const branch of [0,1]){
  const offset=kind==='trap'?[40,0]:[300,0],d=arena(kind,branch,offset,{aim:[300,0]});
  const expected=archerVisualTint(kind,d.rt.m);assert.notEqual(expected,undefined,kind);
  assert(d.fx.some(f=>f.kind===kind&&f.archerTint===expected),kind+' '+branch);
  if(kind==='eagleFocus')assert(persistentFx([d.p],[],1000,d.p.id).some(e=>e.art==='eagleFocusA'&&e.tint===expected));
  if(kind==='thornVolley')assert(persistentFx([d.p],[],1000,d.p.id).some(e=>e.art==='thornVolleyA'&&e.tint===expected));
 }
 for(const branch of [0,1]){
  const d=arena('backshot',branch,[300,0]);assert(d.hit);
  assert(d.shots.every(q=>archerShotLayout(q,'archer').art===(branch===0?'archerBackA':'archerPierceShotA')));
  assert(d.fx.some(f=>f.kind==='dodgeTrail'&&f.style==='archerBack'));
 }
});
test('trap remains calm until real contact, thorn field loops, rain starts only during its actual falling interval',()=>{
 assert.equal(new Set([0,400,800,1200].map(t=>sustainPose('archerTrapA',t,4).key)).size,1);
 assert.equal(new Set([0,400,800,1200].map(t=>sustainPose('thornVolleyA',t,4).key)).size,4);
 assert.equal(archerFlashPose({kind:'trap',ttl:.2},'archerTrapA',true).key,'archerTrapA');
 assert.equal(archerFlashPose({kind:'rain',impact:true,ttl:.6},'archerRainA',true).key,'archerRainC');
 assert(archerRainVisible({type:'rain',left:.28}));
 assert(!archerRainVisible({type:'rain',left:.73}));
 assert.equal(archerImpactGeometry({kind:'archerBriar',radius:53},'archer'),null);
 for(const kind of ['trap','thornVolley','archerChase','archerBriar']){
  const f={kind,x:100,y:100,radius:80,impact:true};assert(archerGroundLayer(f,archerPaintLayout(f,'archer')));
 }
});

test('only the authoritative trap trigger remains when placement overlaps it',()=>{
 const place={kind:'trap',owner:'p',x:100,y:120},hit={...place,impact:true};assert(archerCastVisible(place,[place]));assert(!archerCastVisible(place,[place,hit]));assert(archerCastVisible(hit,[place,hit]));
 assert(archerCastVisible(place,[place,{...hit,owner:'other'}]));
});
