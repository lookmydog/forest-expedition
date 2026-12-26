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
test('a manually picked +0 rare set, upgraded and legendary gear can share one explicit safe batch',()=>{
 const {p,cmd}=game([item('normal',{rarity:1}),item('set-1',{slot:'armor',rarity:1,set:'warrior'}),item('set-2',{slot:'armor',rarity:1,set:'warrior'}),item('forge',{rank:2}),item('legend',{rarity:3})]);
 const ids=['normal','set-1','set-2','forge','legend'],valuableItems=['set-1','set-2','forge','legend'];
 assert.deepEqual(inventoryItems(p.profile,'all','salvageable').map(i=>i.id),['normal']);
 assert.equal(inventoryItems(p.profile,'all','manualSalvage').length,5);
 const quote=salvageQuote(p.profile,ids,true,valuableItems);
 assert.equal(quote.count,5);assert.deepEqual(quote.valuableIds,valuableItems);assert.equal(quote.stones,49);
 const before=JSON.stringify(p.profile);
 assert(!cmd({type:'salvageBatch',items:ids}));assert(!cmd({type:'salvageBatch',items:ids,valuableItems:['set-1']}));
 assert(!cmd({type:'salvageBatch',items:ids,valuableItems:[...valuableItems,'normal']}));assert(!cmd({type:'salvageBatch',items:ids,valuableItems:[...valuableItems,'set-1']}));assert(!cmd({type:'salvageBatch',items:ids,valuableItems:true}));
 assert.equal(JSON.stringify(p.profile),before);
 assert(cmd({type:'salvageBatch',items:ids,valuableItems}));assert.equal(p.profile.inventory.length,0);assert.equal(p.profile.materials,49);
 assert(!cmd({type:'salvageBatch',items:ids,valuableItems}));assert.equal(p.profile.materials,49);
});
test('explicit precious acknowledgements never bypass lock, favorite, equipped or stale missing item protection',()=>{
 const {p,cmd}=game([item('safe',{rarity:1}),item('set',{slot:'armor',set:'warrior',rarity:1}),item('lock',{rarity:3,locked:true}),item('fav',{rarity:3,favorite:true}),item('eq',{rarity:3})],'warrior',{equipped:{weapon:'eq'}});
 const before=JSON.stringify(p.profile);
 for(const id of ['lock','fav','eq','missing'])assert(!cmd({type:'salvageBatch',items:['safe','set',id],valuableItems:['set',id]}));
 assert.equal(JSON.stringify(p.profile),before);
 const q=salvageQuote(p.profile,['safe','set'],true,['set']);assert(q);
 assert(cmd({type:'gearLock',item:'set',value:true}));const locked=JSON.stringify(p.profile);
 assert(!cmd({type:'salvageBatch',items:q.ids,valuableItems:q.valuableIds}));assert.equal(JSON.stringify(p.profile),locked);
 assert(!inventoryItems(p.profile,'all','manualSalvage').some(i=>['set','lock','fav','eq'].includes(i.id)));
});
