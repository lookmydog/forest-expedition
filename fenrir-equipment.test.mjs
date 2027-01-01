import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,changeLoadout,freshProfile,sanitizeProfile,skillRuntime,step,setInput,skillCatalog,combatBonuses} from './src/engine.mjs';
import {relicKeys,RELICS,RELIC_COST,rollRelic,activeRelic} from './src/relics.mjs';
import {activeVariant} from './src/gear-variants.mjs';
import {evolutionOptions} from './src/builds.mjs';
import {capturePreset,applyPreset} from './src/build-presets.mjs';
import {talentTrees,talentState,talentSpent} from './src/talents.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {existsSync} from 'node:fs';
const pr=(extra={})=>({...freshProfile(),fenrirUnlocked:true,level:60,materials:999,clears:{forest:1,temple:1},...extra});
const keys=['fenrir_rend','fenrir_hunt','fenrir_vortex'];
function camp(key='',variant=false,extra={}){
 const g=createGame('forest',false,true),p=addPlayer(g,'solo','fenrir',pr({...extra,...(key?{inventory:[{id:'weapon',slot:'weapon',rarity:3,relic:key,variantUnlocked:variant,variantMode:variant}],equipped:{weapon:'weapon'}}:{})}));g.camp=true;return {g,p};
}
test('Fenrir has 8 independent skill evolutions, 21 talents, and working presets including the exact selected skill/evolution',()=>{
 const {g,p}=camp();
 assert.equal(skillCatalog('fenrir').length,8);
 assert.equal(evolutionOptions('fenrir').length,8);assert(evolutionOptions('fenrir').flat().every(x=>x.id.startsWith('fen_')));
 assert(talentTrees.fenrir.every(b=>b.nodes.length===7&&b.nodes.every(n=>n.id.startsWith('fn_'))));
 for(let i=0;i<8;i++)assert(changeLoadout(g,p.id,{type:'evolution',index:i,evolution:evolutionOptions('fenrir')[i][0].id}));
 assert(changeLoadout(g,p.id,{type:'classLoadout',skills:['fenrirClaw','fenrirPounce','fenrirBite','fenrirTornado']}));
 assert(changeLoadout(g,p.id,{type:'talent',id:'fn_edge'}));assert.equal(talentSpent(p.profile,'fenrir'),1);
 const preset=capturePreset(p.profile,'fenrir'),restored=applyPreset(pr(),'fenrir',preset);
 assert(restored.ok,restored.reason);assert.deepEqual(restored.profile.evolutions,p.profile.evolutions);assert.equal(restored.profile.talents.fn_edge,1);
});
test('three independent painted legendary weapons, crafting/drop/save and wrong class restrictions',()=>{
 const {g,p}=camp();assert.deepEqual(relicKeys('fenrir'),keys);
 for(const key of keys){
  assert(existsSync('public/art/battle/'+RELICS[key].art+'.webp'));
  assert(changeLoadout(g,p.id,{type:'craftRelic',relic:key}));assert(!changeLoadout(g,p.id,{type:'craftRelic',relic:key}));
 }
 assert.equal(p.profile.materials,999-3*RELIC_COST);assert(!changeLoadout(g,p.id,{type:'craftRelic',relic:'thorn_sweep'}));
 const saved=parseBackup(makeBackup({fenrir:p.profile})).profiles.fenrir;assert.deepEqual(saved.inventory.map(x=>x.relic),keys);
 for(const [i,key] of keys.entries())assert.equal(saved.inventory[i].power,22);
 for(const stage of ['frostwood','glacier','blizzard','permafrost','redsand','quicksand','suntemple','goldentomb','suncrown'])assert.equal(rollRelic(pr(),'fenrir',{stage},()=>0),keys[0]);
 assert.equal(rollRelic(pr(),'fenrir',{stage:'forest'},()=>0),'');
 const legacy=sanitizeProfile(pr({inventory:[{id:'old',slot:'weapon',rank:5,rarity:3,relic:'thorn_sweep',affix:'fierce'}],equipped:{weapon:'old'}}),'fenrir');
 assert.equal(legacy.inventory[0].name,'極北銀爪');assert.equal(legacy.inventory[0].rank,5);assert.equal(legacy.inventory[0].relic,undefined);
});
function runtime(key,variant=false,loadout=['fenrirClaw','fenrirPounce','fenrirBite','fenrirTornado']){
 const {g,p}=camp(key,variant);assert(changeLoadout(g,p.id,{type:'classLoadout',skills:loadout}));return {g,p,skills:()=>[0,1,2,3].map(i=>skillRuntime(g,p,i))};
}
test('original and modified Fenrir weapon effects apply exactly once with no raw-stat or extra damage multiplier inflation',()=>{
 const a=runtime(keys[0]),b=runtime(keys[0],true);assert.equal(activeRelic(a.p),keys[0]);assert.equal(activeVariant(b.p),keys[0]);
 assert.equal(a.skills()[0].m.bleed,2);assert.equal(a.skills()[0].m.bleedTime,.8);assert.equal(b.skills()[0].m.bleed,undefined);assert.equal(b.skills()[0].r-a.skills()[0].r,18);
 const c=runtime(keys[1]),d=runtime(keys[1],true);assert.equal(c.skills()[1].m.charge,30);assert.equal(c.skills()[1].m.guard,.6);assert.equal(d.skills()[1].m.guard,undefined);assert.equal(d.skills()[2].m.heal,.02);
 const e=runtime(keys[2]),f=runtime(keys[2],true,['fenrirClaw','fenrirPounce','fenrirTornado','fenrirSweep']);
 assert.equal(e.skills()[3].cost,15);assert.equal(e.skills()[3].r,52);assert.equal(f.skills()[2].cost,17);assert.equal(f.skills()[2].r,44);assert.equal(f.skills()[3].r,138);
 for(const key of keys){const x=runtime(key),y=runtime(key,true);assert.deepEqual(combatBonuses(x.p),combatBonuses(y.p));assert.deepEqual(x.skills().map(s=>s.damage),y.skills().map(s=>s.damage));}
});
test('equipped frost claws change real claw bleed and wolf pounce guard; tornado has the same hit cap',()=>{
 const arena=key=>{const {g,p}=runtime(key);g.camp=false;step(g,.05);g.walls=[];g.terrain=null;Object.assign(p,{x:440,y:450,facing:0});const e=g.enemies[0];g.enemies=[e];Object.assign(e,{x:515,y:450,hp:10000,maxHp:10000,cd:999,frozen:999});return {g,p,e};};
 const cast=(x,action,n=1)=>{setInput(x.g,x.p.id,{action,aimX:x.e.x,aimY:x.e.y});step(x.g,.05);setInput(x.g,x.p.id,{});for(let i=1;i<n;i++)step(x.g,.05);};
 const a=arena(keys[0]),b=arena(keys[1]);cast(a,'skill');cast(b,'skill');assert(a.e.fenrirBleed&&b.e.fenrirBleed);assert.equal(a.e.fenrirBleed.damage-b.e.fenrirBleed.damage,2);assert(Math.abs(a.e.fenrirBleed.remaining-b.e.fenrirBleed.remaining-.8)<1e-7);
 const c=arena(keys[1]);cast(c,'skill1',8);assert(c.p.shield>0);
 const d=arena(keys[2]);cast(d,'skill3');const tornado=d.g.projectiles.find(q=>q.type==='fenrirTornado');assert(tornado);assert.equal(tornado.radius,52);
});
