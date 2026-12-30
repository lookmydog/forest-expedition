import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile,sanitizeProfile,changeLoadout} from './src/engine.mjs';
import {RELICS,relicKeys,itemRelic,activeRelic,rollRelic,chooseRelic,craftRelicReason,RELIC_COST} from './src/relics.mjs';
import {makeBackup,parseBackup,jobs} from './src/save.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const gear=(key,id='relic')=>({id,slot:'weapon',rarity:3,rank:0,affix:'',relic:key});
function profile(job,key){return {...freshProfile(),level:15,inventory:key?[gear(key)]:[],equipped:key?{weapon:'relic'}:{}}}
function arena(job,key){
 const g=createGame('forest',false,true,()=>.9),p=addPlayer(g,'p',job,profile(job,key));tick(g);g.walls=[];g.terrain=null;Object.assign(p,{x:440,y:450,facing:0});const e=g.enemies[0];g.enemies=[e];Object.assign(e,{x:520,y:450,hp:5000,maxHp:5000,cd:999,frozen:999});return {g,p,e};
}
function cast(g,p,action,x=p.x+80,y=p.y,n=1){p.mp=p.maxMp;p.cooldowns[action]=0;setInput(g,p.id,{action,aimX:x,aimY:y});tick(g,n);setInput(g,p.id,{});}
test('twenty-one named weapons are mutually exclusive within each of seven classes, canonical on save, legacy unchanged',()=>{
 assert.equal(Object.keys(RELICS).length,24);
 for(const job of jobs.filter(job=>job!=='fenrir')){assert.equal(relicKeys(job).length,3);const key=relicKeys(job)[0];const p=sanitizeProfile(profile(job,key),job);assert.equal(p.inventory[0].name,RELICS[key].name);assert.equal(p.inventory[0].power,22);assert(p.relicBook[key]);
  const bad=sanitizeProfile({...profile(job,key),inventory:[{...gear(key),slot:'armor'}]},job);assert.equal(itemRelic(bad.inventory[0],job),'');
 }
 const restored=parseBackup(makeBackup(Object.fromEntries(jobs.map(j=>[j,profile(j,relicKeys(j)[0])]))));assert.equal(restored.version,7);assert.equal(restored.profiles.fox.inventory[0].relic,'fox_split');assert(restored.profiles.cat.relicBook.cat_shadow);
 const old=sanitizeProfile({...freshProfile(),inventory:[{id:'old',slot:'weapon',rarity:3,rank:5,affix:'fierce',set:'warrior'}],equipped:{weapon:'old'}},'warrior');assert.equal(old.inventory[0].name,'誓約之刃');assert.equal(old.inventory[0].power,37);assert.equal(old.inventory[0].relic,undefined);
});
test('ordinary eligible bosses have 6-clear pity, deep 4-clear pity, guardian guarantees missing option',()=>{
 const a=freshProfile();for(let i=0;i<5;i++)assert.equal(rollRelic(a,'fox',{stage:'shrine'},()=>.99),'');assert.equal(a.relicPity,5);assert.equal(rollRelic(a,'fox',{stage:'shrine'},()=>.99),'fox_siren');assert.equal(a.relicPity,0);
 const b=freshProfile();for(let i=0;i<3;i++)assert.equal(rollRelic(b,'cat',{stage:'ruins',hard:true},()=>.99),'');assert(rollRelic(b,'cat',{stage:'ruins',hard:true},()=>.99));
 assert.equal(rollRelic(b,'cat',{stage:'forest'},()=>0),'');b.inventory=[gear('cat_shadow')];assert.equal(chooseRelic(b,'cat',()=>0),'cat_ward');assert.equal(rollRelic(b,'cat',{guardian:true},()=>0),'cat_ward');
});
test('camp only targeted crafting consumes exact cost, refuses repeats and wrong class; swapping midfight blocked',()=>{
 const g=createGame('forest',false,true);g.camp=true;const p=addPlayer(g,'p','warrior',{...freshProfile(),level:20,materials:500,clears:{temple:1}});
 assert.equal(craftRelicReason(g,p,'thorn_sweep'),'');assert(changeLoadout(g,'p',{type:'craftRelic',relic:'thorn_sweep'}));assert.equal(p.profile.materials,500-RELIC_COST);assert(p.profile.relicBook.thorn_sweep);
 assert(!changeLoadout(g,'p',{type:'craftRelic',relic:'thorn_sweep'}));assert(!changeLoadout(g,'p',{type:'craftRelic',relic:'fox_split'}));
 assert(changeLoadout(g,'p',{type:'craftRelic',relic:'oath_charge'}));assert.equal(p.profile.materials,60);
 const [a,b]=p.profile.inventory;assert(changeLoadout(g,'p',{type:'equip',item:a.id}));g.wave=1;g.camp=false;assert(!changeLoadout(g,'p',{type:'equip',item:b.id}));g.phase='won';assert(changeLoadout(g,'p',{type:'equip',item:b.id}));assert.equal(activeRelic(p),'oath_charge');
});
test('warrior sweep creates actual delayed damage; charge guard is granted at end',()=>{
 const {g,p,e}=arena('warrior','thorn_sweep');cast(g,p,'skill');assert(p.relicEffects.some(x=>x.kind==='spin'));const after=e.hp;tick(g,9);assert(e.hp<after);assert.equal(p.relicEffects.length,0);
 const a=arena('warrior','oath_charge');cast(a.g,a.p,'skill1',a.e.x,a.e.y);assert(a.p.chargeMotion);tick(a.g,12);assert(a.p.shield>1);
});
test('mage fire echoes at impact, and frost domain pulses three actual times',()=>{
 const a=arena('mage','ember_echo');cast(a.g,a.p,'skill',a.e.x,a.e.y,7);assert(a.p.relicEffects.some(f=>f.kind==='fire'));const hp=a.e.hp;tick(a.g,10);assert(a.e.hp<hp);
 const {g,p,e}=arena('mage','frost_domain');cast(g,p,'skill1');assert(p.relicEffects[0].field);let after=e.hp;tick(g,21);assert(e.hp<after);after=e.hp;tick(g,21);assert(e.hp<after);after=e.hp;tick(g,21);assert(e.hp<after);assert(!p.relicEffects.length);
});
test('archer five-arrow volley and trap echo change combat',()=>{
 const {g,p,e}=arena('archer','five_wind');e.x=p.x+380;cast(g,p,'skill',e.x,e.y,4);assert.equal(g.projectiles.filter(q=>q.type==='arrow').length,5);
 const a=arena('archer','hunter_echo');a.e.x=a.p.x+20;cast(a.g,a.p,'skill2');tick(a.g,2);assert(a.p.relicEffects.some(f=>f.kind==='trap'));const hp=a.e.hp;tick(a.g,10);assert(a.e.hp<hp);
});
test('foxfire splits to another visible target exactly once, fold echo refunds MP after return',()=>{
 const {g,p,e}=arena('fox','fox_split');e.x=p.x+40;const other={...e,id:'other',x:p.x+200};g.enemies.push(other);
 g.projectiles.push({type:'foxfire',owner:p.id,x:p.x,y:p.y,dx:1,dy:0,target:e.id,speed:510,left:450,delay:0,radius:40,damage:30,statScale:.4,kind:'foxOrbit',mods:{},pierce:1,hitIds:[]});tick(g,2);assert(g.projectiles.some(q=>q.splitChild&&q.target===other.id));const hp=other.hp;tick(g,15);assert(other.hp<hp);assert(!g.projectiles.length);
 const a=arena('fox','fox_echo');a.e.x=a.p.x+35;cast(a.g,a.p,'skill1');assert(a.p.foxFold);tick(a.g,8);a.p.mp=0;setInput(a.g,a.p.id,{action:'skill1'});tick(a.g,7);assert(a.p.mp>=3);assert(!a.p.relicEffects.some(f=>f.kind==='foxClone'));
});
test('cat ordinary dodge leaves a damaging moonmark afterimage; lunar field heals only with relic',()=>{
 const {g,p,e}=arena('cat','cat_shadow');e.x=p.x+30;const hp=e.hp;setInput(g,p.id,{action:'dash',dx:-1,dy:0});tick(g);assert(p.relicEffects[0].shadow);assert.equal(e.hp,hp);tick(g,8);assert(e.hp<hp);assert(e.moonMarks>0);
 const a=arena('cat','cat_ward');a.p.hp-=50;const before=a.p.hp;cast(a.g,a.p,'skill2',a.p.x,a.p.y,2);assert(a.p.hp>before);
 const b=arena('cat',null);b.p.hp-=50;const old=b.p.hp;cast(b.g,b.p,'skill2',b.p.x,b.p.y,2);assert.equal(b.p.hp,old);
});

test('hidden guardian guarantees new relic or duplicate conversion without main clear',()=>{
 function fight(inventory){
  const g=createGame('forest',false,true,()=>.9),p=addPlayer(g,'p','fox',{...freshProfile(),level:20,materials:0,inventory});tick(g);
  g.detour={};g.room={type:'hiddenGuardian',name:'古印守衛之殿'};g.enemies=[{...g.enemies[0],kind:'boss',secretGuardian:true,hp:0,phase2:true}];
  tick(g);assert.equal(g.phase,'explore');assert.equal(p.profile.wins,0);assert.equal(p.profile.clears.forest,undefined);return p.profile;
 }
 const first=fight([gear('fox_split','already')]);assert(first.inventory.some(i=>['fox_echo','fox_siren'].includes(i.relic)));assert(first.relicBook.fox_echo||first.relicBook.fox_siren);
 const third=fight([gear('fox_split','one'),gear('fox_echo','two')]);assert(third.inventory.some(i=>i.relic==='fox_siren'));const all=fight([gear('fox_split','one'),gear('fox_echo','two'),gear('fox_siren','three')]);assert.equal(all.inventory.length,3);assert.equal(all.materials,53);assert(all.relicBook.fox_split&&all.relicBook.fox_echo&&all.relicBook.fox_siren);
});
test('full bag refuses crafting without deleting any owned item; collection persists after deliberate dismantle',()=>{
 const entries=[gear('thorn_sweep','precious'),...Array.from({length:59},(_,i)=>({id:'ordinary'+i,slot:'weapon',rarity:0,rank:0}))];
 const g=createGame('forest',false,true,()=>.9),p=addPlayer(g,'p','warrior',{...freshProfile(),level:20,materials:300,clears:{temple:1},inventory:entries});
 g.camp=true;assert(!changeLoadout(g,'p',{type:'craftRelic',relic:'oath_charge'}));assert.equal(p.profile.materials,300);assert.equal(p.profile.inventory.length,60);assert(changeLoadout(g,'p',{type:'salvage',item:'ordinary0'}));assert(changeLoadout(g,'p',{type:'craftRelic',relic:'oath_charge'}));assert.equal(p.profile.inventory.length,60);assert(p.profile.inventory.some(i=>i.id==='precious'));assert(changeLoadout(g,'p',{type:'salvage',item:'precious'}));assert(p.profile.relicBook.thorn_sweep);
});
