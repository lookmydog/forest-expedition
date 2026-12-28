import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput,skillRuntime,skillCatalog,createGame,addPlayer,changeLoadout,combatBonuses} from './src/engine.mjs';
import {evolutions} from './src/builds.mjs';
import {talentTrees,talentValue} from './src/talents.mjs';
import {warriorImpactGeometry,warriorAimGeometry,warriorPaintLayout,warriorContains,warriorOutline,WARRIOR_REACH} from './src/warrior-reach.mjs';
import {blocked,sight} from './src/dungeon.mjs';
const catalog=skillCatalog('warrior'),profile=()=>({...freshProfile(),level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1},evolutions:Array(8).fill('')});
function arena(index,branch,rel,opts={}){
 const pr=opts.profile||profile(),kind=index===-1?'attack':catalog[index].kind;
 if(branch!==null)pr.evolutions[index]=evolutions.warrior[index][branch].id;
 const load=[kind,...catalog.map(x=>x.kind).filter(k=>k!==kind)].filter(k=>k!=='attack').slice(0,4);
 const g=createTrainingGame('warrior','dummy',pr,load),p=g.players[0],e=g.enemies[0],angle=opts.angle||0,c=Math.cos(angle),s=Math.sin(angle);
 Object.assign(p,{x:400,y:320,facing:angle,mp:p.maxMp});Object.assign(e,{x:p.x+c*rel[0]-s*rel[1],y:p.y+s*rel[0]+c*rel[1]});g.enemies=[e];
 if(opts.counter)p.warriorCounterUntil=g.time+4;
 if(opts.walls)g.walls=opts.walls;
 const rt=index<0?null:skillRuntime(g,p,0),aim={x:p.x+c*140,y:p.y+s*140},before=e.hp;
 const preview=warriorAimGeometry(p,rt,aim,{counter:!!opts.counter&&talentValue(p,'w_kit_guardian')>0,chargeTalent:talentValue(p,'w_charge'),rallyTalent:talentValue(p,'w_kit_rallytime'),blocked:(x,y,r)=>blocked(x,y,g.walls,r),visible:(x,y,a,b)=>sight(x,y,a,b,g.walls)});
 const from={x:p.x,y:p.y};
 setInput(g,p.id,{action:index<0?'attack':'skill',aimX:aim.x,aimY:aim.y});step(g,.025);setInput(g,p.id,{});
 let zones=g.fx.map(f=>warriorImpactGeometry(f,'warrior')).filter(Boolean);
 if(kind==='charge')for(let n=0;n<38&&p.chargeMotion;n++){step(g,.015);zones.push(...g.fx.map(f=>warriorImpactGeometry(f,'warrior')).filter(Boolean));}
 return {g,p,e,from,zones,preview,hit:e.hp<before,rt};
}
const probes=[[0,0],[104,0],[106,0],[-7,69],[-9,0],[0,69],[0,71],[112,0],[111,64],[111,66],[111,84],[129,0],[187,0],[189,0],[0,127],[0,129],[-126,0],[205,0],[204,0],[206,0],[140,80],[140,84],[221,0],[223,0],[301,0],[303,0],[70,44],[70,46],[60,-57],[60,-59],[60,85],[88,0],[90,0]];
test('all eight base skills and sixteen evolutions: displayed shapes track the existing hit results at boundaries',()=>{
 for(let index=-1;index<8;index++)for(const branch of index<0?[null]:[null,0,1])for(const [x,y] of probes){
  const d=arena(index,branch,[x+.13,y+.17]),damageZones=d.zones.filter(z=>z.role==='damage'),inside=damageZones.some(z=>warriorContains(z,d.e.x,d.e.y));
  assert.equal(d.hit,inside,`skill ${index} evolution ${branch} at ${x},${y}`);
  if(index>=0&&index!==1&&index!==7)assert.equal(d.preview.some(z=>z.role==='damage'&&warriorContains(z,d.e.x,d.e.y)),inside,`preview ${index}:${branch}`);
  if(index===7){assert.equal(d.p.warriorRally.r,d.preview[0].radius);assert.equal(d.zones[0].radius,d.p.warriorRally.r);}
 }
});
test('rotated rectangular shapes and their watercolor placement scale by real reach, width and facing',()=>{
 for(const index of [4,5,6])for(const branch of [null,0,1])for(const angle of [0,Math.PI/2,-Math.PI/3]){
  const d=arena(index,branch,[40,30],{angle}),f=d.g.fx.find(f=>f.kind===catalog[index].kind),z=warriorImpactGeometry(f,'warrior'),l=warriorPaintLayout(f,'warrior');
  assert.equal(z.radius,d.rt.r);assert(Math.abs(z.angle-angle)<1e-7);assert(l.width>0&&l.height>0);assert(warriorOutline(z).every(v=>warriorContains(z,v.x,v.y)));
 }
 const base=arena(4,null,[100,70]),wide=arena(4,1,[100,70]);assert(!base.hit&&wide.hit);
 assert(warriorPaintLayout(wide.g.fx.find(f=>f.kind==='warriorRend'),'warrior').height>warriorPaintLayout(base.g.fx.find(f=>f.kind==='warriorRend'),'warrior').height);
});
test('break and charge are centered on the real impact, charge preview stops for a wall',()=>{
 const b=arena(2,0,[239,0]);assert.equal(b.zones[0].x,485);assert.equal(b.zones[0].radius,155);
 for(const branch of [null,0,1]){
  const d=arena(1,branch,[160,0]),z=d.zones.filter(z=>z.shape==='circle').at(-1),pre=d.preview.at(-1);assert(Math.abs(z.x-pre.x)<1e-6);assert(Math.abs(z.y-pre.y)<1e-6);assert.equal(z.radius,pre.radius);
 }
 const d=arena(1,0,[75,0],{walls:[{x:460,y:250,w:35,h:150}]}),z=d.zones.filter(z=>z.shape==='circle').at(-1);
 assert(z.x<460-14);assert(Math.abs(z.x-d.preview.at(-1).x)<6);
});
test('guard damage burst, guardian capstone and field bonus show their actual ranges, not a fixed 102-unit image',()=>{
 const g=createGame('forest',false,true);g.camp=true;const p=addPlayer(g,'solo','warrior',profile());
 for(const n of talentTrees.warrior[1].nodes)for(let i=0;i<n.max;i++)assert(changeLoadout(g,p.id,{type:'talent',id:n.id}));
 for(const branch of [null,0,1]){
  const d=arena(6,branch,[-100,0],{profile:structuredClone(p.profile),counter:true});const z=d.zones.find(z=>z.shape==='circle');assert(z);assert.equal(z.radius,d.rt.r+WARRIOR_REACH.counterBonus);assert.equal(z.radius,d.preview[0].radius);assert(d.hit);
 }
 const cast=arena(3,1,[88,0]),f=cast.g.fx.find(f=>f.kind==='guard');assert(cast.hit);assert.equal(warriorPaintLayout(f,'warrior').art,'warriorCounterA');assert.equal(warriorImpactGeometry(f,'warrior').radius,89);
 const none=arena(3,0,[10,0]);assert(!none.hit);assert(!none.zones.length);
 assert.equal(warriorImpactGeometry({kind:'guard',radius:138,x:400,y:320,text:'聖盾震波'},'warrior').radius,138);
 assert.equal(warriorImpactGeometry({kind:'warriorCleave',radius:52,x:400,y:320},'warrior'),null);
 assert.equal(warriorImpactGeometry({kind:'slash',radius:34,text:'劍氣風暴',x:400,y:320},'warrior'),null);
});
