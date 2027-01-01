import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,changeLoadout,sanitizeProfile,skillRuntime,step,setInput,equipmentContribution} from './src/engine.mjs';
import {RELIC_VARIANTS,FUNCTION_AFFIXES,SET_VARIANTS,activeVariant,variantDodge,variantSlow,setVariant,affixActive} from './src/gear-variants.mjs';
import {RELICS,activeRelic} from './src/relics.mjs';
import {mixedSetActive,reforgeReason} from './src/gear-depth.mjs';
import {kitSetTrial,kitIds} from './src/class-kits.mjs';
test('all 24 supported weapons can be unlocked and switched, preserving raw stats and old modes',()=>{
 assert.equal(Object.keys(RELIC_VARIANTS).length,24);assert.equal(Object.keys(FUNCTION_AFFIXES).length,6);
 for(const [key,v] of Object.entries(RELIC_VARIANTS)){const r=RELICS[key],g=createGame('forest',false,true),p=addPlayer(g,'p',r.job,{fenrirUnlocked:r.job==='fenrir',level:60,points:59,materials:100,clears:{temple:1,forest:1,marsh:1,ruins:1},inventory:[{id:'a',relic:key,slot:'weapon',rarity:3,rank:5}],equipped:{weapon:'a'}});g.camp=true;
  assert.equal(activeRelic(p),key);const stats=[p.maxHp,p.maxMp];assert(changeLoadout(g,p.id,{type:'unlockVariant',item:'a'}));assert.equal(p.profile.materials,45);assert.equal(activeRelic(p),'');assert.equal(activeVariant(p),key);assert.deepEqual([p.maxHp,p.maxMp],stats);
  assert(!changeLoadout(g,p.id,{type:'unlockVariant',item:'a'}));assert(changeLoadout(g,p.id,{type:'switchVariant',item:'a',value:false}));assert.equal(activeRelic(p),key);assert.equal(activeVariant(p),'');assert.equal(p.profile.materials,45);
  assert(changeLoadout(g,p.id,{type:'switchVariant',item:'a',value:true}));g.camp=false;assert(!changeLoadout(g,p.id,{type:'switchVariant',item:'a',value:false}));const copy=sanitizeProfile(p.profile,r.job);assert.equal(copy.inventory[0].variantUnlocked,true);assert.equal(copy.inventory[0].variantMode,true);assert(v.name);
 }
});
test('functional affixes fixed to slot, one effect per item and real dodge refund with shared budget',()=>{
 const g=createGame('forest',false,true),p=addPlayer(g,'p','archer',{level:60,materials:1000,clears:{temple:1},inventory:[{id:'a',slot:'armor',rarity:3,rank:5,affix:'escape'},{id:'b',slot:'accessory',rarity:3,rank:5,affix:'breath'}],equipped:{armor:'a',accessory:'b'}});g.camp=true;assert(affixActive(p,'escape'));assert(affixActive(p,'breath'));assert(!changeLoadout(g,p.id,{type:'reforgeSpecial',item:'a',affix:'flow'}));p.mp=0;p.refundBudget=8;variantDodge(p);assert.equal(p.mp,3);assert.equal(p.procs.gearEscape,2);variantDodge(p);assert.equal(p.mp,3);assert(changeLoadout(g,p.id,{type:'reforgeSpecial',item:'a',affix:'resistSlow'}));assert(!affixActive(p,'escape'));assert.equal(variantSlow(p,2),1.6);assert.equal(variantSlow(p,2),2);
});
test('mixed sets mode replaces old effect rather than stacking, persists and changes only in camp',()=>{
 for(const key of Object.keys(SET_VARIANTS)){const g=createGame('forest',false,true),p=addPlayer(g,'p','mage',{level:60,clears:{temple:1},inventory:[{id:'a',slot:'armor',rarity:3,set:key},{id:'b',slot:'accessory',rarity:3,set:key}],equipped:{armor:'a',accessory:'b'}});g.camp=true;assert(mixedSetActive(p,key));assert(changeLoadout(g,p.id,{type:'setVariant',set:key,value:true}));assert(setVariant(p,key));assert(!mixedSetActive(p,key));assert(sanitizeProfile(p.profile,'mage').mixedModes[key]);g.camp=false;assert(!changeLoadout(g,p.id,{type:'setVariant',set:key,value:false}));}
});
