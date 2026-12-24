import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,changeLoadout,step,freshProfile} from './src/engine.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {BAG_LIMIT,salvageQuote,inventoryItems} from './src/inventory-management.mjs';
import {optionAffordability} from './src/exploration.mjs';
const item=(id,extra={})=>({id,slot:'weapon',rarity:0,rank:0,...extra});
function game(items,job='warrior',extra={}){
 const g=createGame('forest',false,true,()=>.9),p=addPlayer(g,'p',job,{...freshProfile(),inventory:items,...extra});return {g,p,cmd:c=>changeLoadout(g,'p',c)};
}
test('lock and favorite flags are independent, strict, saved and cannot be bypassed by either salvage command',()=>{
 const {p,cmd}=game([item('a'),item('b'),item('eq')],'warrior',{equipped:{weapon:'eq'}});
 assert(cmd({type:'gearLock',item:'a',value:true}));assert(cmd({type:'gearFavorite',item:'b',value:true}));
 assert(!cmd({type:'gearLock',item:'a',value:'false'}));
 for(const id of ['a','b','eq']){assert(!cmd({type:'salvage',item:id}));assert(!cmd({type:'salvageBatch',items:[id]}));}
 const restored=parseBackup(makeBackup({warrior:p.profile})).profiles.warrior;assert.equal(restored.inventory[0].locked,true);assert.equal(restored.inventory[1].favorite,true);
 assert(cmd({type:'gearFavorite',item:'a',value:true}));assert(cmd({type:'gearLock',item:'a',value:false}));assert(!cmd({type:'salvage',item:'a'}));
 assert(cmd({type:'gearFavorite',item:'a',value:false}));assert(cmd({type:'salvage',item:'a'}));assert.equal(p.profile.materials,3);
});
test('batch validates exact selections atomically, excludes precious gear, and gives precise stones only once',()=>{
 const {p,cmd}=game([item('a'),item('b',{rarity:2}),item('legend',{rarity:3}),item('set',{rarity:1,set:'warrior'}),item('forge',{rank:2}),item('lock',{locked:true})]);
 for(const id of ['legend','set','forge','lock','missing','a'])assert(!cmd({type:'salvageBatch',items:['a',id]}));
 assert.equal(p.profile.inventory.length,6);assert.equal(p.profile.materials,0);
 assert.deepEqual(salvageQuote(p.profile,['a','b'],true),{ids:['a','b'],count:2,stones:14});
 assert(cmd({type:'salvageBatch',items:['a','b']}));assert.equal(p.profile.materials,14);assert(!cmd({type:'salvageBatch',items:['a','b']}));assert.equal(p.profile.inventory.length,4);
 assert(cmd({type:'salvage',item:'forge'}));assert.equal(p.profile.materials,27);
});
test('filter and sort all slots, favorites, unlocked batch eligibility and newest order',()=>{
 const {p}=game([item('a'),item('b',{slot:'armor',rarity:2,favorite:true}),item('c',{locked:true}),item('d',{rarity:3})]);
 assert.deepEqual(inventoryItems(p.profile,'all','all','power').map(i=>i.id),['b','d','a','c']);
 assert.deepEqual(inventoryItems(p.profile,'all','all','new').map(i=>i.id),['d','c','b','a']);
 assert.deepEqual(inventoryItems(p.profile,'all','salvageable').map(i=>i.id),['a']);
 assert.deepEqual(inventoryItems(p.profile,'armor','favorite').map(i=>i.id),['b']);
});
test('full inventory preserves every existing item, reports new loot conversion and blocks paid merchant equipment',()=>{
 const list=Array.from({length:BAG_LIMIT},(_,i)=>item('i'+i,{locked:i===0,favorite:i===1,rank:i===2?5:0}));
 const {g,p}=game(list,'warrior',{kills:1,materials:30});step(g,.05);
 const before=JSON.stringify(p.profile.inventory);g.enemies[0].hp=0;step(g,.05);
 assert.equal(JSON.stringify(p.profile.inventory),before);assert(p.profile.materials>30);assert.match(p.lastLoot,/背包已滿.*新.*轉為/);
 assert.equal(optionAffordability(p,'merchantGear',g),'背包已滿，請先整理');
});
test('full bag hidden guardian reserves exact named relic, saves it, forbids repeat claim and grants it free after clearing space',()=>{
 const {g,p}=game(Array.from({length:BAG_LIMIT},(_,i)=>item('i'+i)));step(g,.05);
 g.detour={};g.room={type:'hiddenGuardian',name:'古印守衛之殿'};g.enemies=[{...g.enemies[0],kind:'boss',secretGuardian:true,hp:0,phase2:true}];step(g,.05);
 const keys=Object.keys(p.profile.pendingRelics);assert.equal(keys.length,1);assert.equal(p.profile.inventory.length,BAG_LIMIT);assert(p.profile.relicBook[keys[0]]);
 const restored=parseBackup(makeBackup({warrior:p.profile})).profiles.warrior;
 const {g:camp,p:q,cmd}=game(restored.inventory,'warrior',restored);camp.camp=true;const key=keys[0],before=q.profile.materials;
 assert(!cmd({type:'claimReservedRelic',relic:key}));assert(cmd({type:'salvage',item:'i0'}));assert(cmd({type:'claimReservedRelic',relic:key}));assert(q.profile.inventory.some(i=>i.relic===key));assert.equal(q.profile.materials,before+3);assert(!q.profile.pendingRelics[key]);assert(!cmd({type:'claimReservedRelic',relic:key}));
});
