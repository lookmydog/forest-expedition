import test from 'node:test';
import assert from 'node:assert/strict';
import {freshProfile,sanitizeProfile,createGame,addPlayer,changeLoadout,setInput,step,stages,characterEngineStats} from './src/engine.mjs';
import {awardElementRuneClear,ownsWeaponRune,equippedWeaponRune,runeChoicePending,runeSocketItem} from './src/element-runes.mjs';
import {effectiveHitElement,applyNativeStatus} from './src/native-elements.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {trainingBestCandidate} from './src/training-best.mjs';
import {compareEquipment} from './src/equipment-compare.mjs';
import {salvageReason,salvageQuote} from './src/inventory-management.mjs';
const weapon=(id,extra={})=>({id,slot:'weapon',rarity:1,rank:2,affix:'fierce',...extra});
const profile=()=>({...freshProfile(),level:60,materials:88,inventory:[weapon('one'),weapon('two'),{id:'armor',slot:'armor',rarity:1,rank:0}],equipped:{weapon:'one',armor:'armor'},cards:{wolf:{rank:3,copies:0}},cardSlots:{weapon:'wolf'},elementRuneProgress:{stage21:true,stage22:true,choice:'fire'}});
const camp=(pr=profile(),job='warrior')=>{const g=createGame('forest',false,true);g.camp=true;const p=addPlayer(g,'p',job,pr);return {g,p,cmd:m=>changeLoadout(g,p.id,m)};};
const socket=(item,rune,from='',previous='')=>({type:'elementRuneSocket',item,rune,from,previous});
test('old saves retain their byte-compatible shape and no early rune grant',()=>{
 const a=sanitizeProfile(freshProfile(),'warrior');assert.equal(Object.hasOwn(a,'elementRuneProgress'),false);assert.equal(ownsWeaponRune(a,'fire'),false);assert.deepEqual(stages.filter(s=>s.elementRuneStage).map(s=>[s.id,s.elementRuneStage]),[['redsand',21],['quicksand',22],['tidecoast',26],['shipgrave',27],['cloudroad',31],['mirrorhall',32]]);
 const {g,p,cmd}=camp({...profile(),elementRuneProgress:undefined});assert(!cmd(socket('one','fire')));assert(!cmd({type:'elementRuneClaim',rune:'fire'}));
 const before=JSON.stringify(p.profile);assert.equal(awardElementRuneClear(g,p,{id:g.stage,elementRuneStage:21}),false);assert.equal(JSON.stringify(p.profile),before);
});
test('future official milestones award the guaranteed choice exactly once; second can precede claim',()=>{
 const {g,p,cmd}=camp({...profile(),elementRuneProgress:undefined});g.stage='future-21';g.wave=g.totalWaves=5;g.camp=false;g.phase='won';
 const s={id:'future-21',elementRuneStage:21};assert.equal(awardElementRuneClear({...g,training:{}},p,s),false);
 assert(awardElementRuneClear(g,p,s));assert(!awardElementRuneClear(g,p,s));assert(runeChoicePending(p.profile));assert(!ownsWeaponRune(p.profile,'fire'));
 g.stage='future-22';const s2={id:'future-22',elementRuneStage:22};assert(awardElementRuneClear(g,p,s2));assert(!awardElementRuneClear(g,p,s2));
 g.camp=true;g.wave=0;g.phase='ready';assert(cmd({type:'elementRuneClaim',rune:'earth'}));assert(ownsWeaponRune(p.profile,'earth')&&ownsWeaponRune(p.profile,'fire'));assert(!cmd({type:'elementRuneClaim',rune:'fire'}));
});
test('socket / replace / transfer / removal preserve stats, original card, points and ownership; reject stale transfer or armor',()=>{
 const {g,p,cmd}=camp(),stats=characterEngineStats(g,p),pr=p.profile,original=structuredClone(pr);
 assert(!cmd(socket('armor','fire')));assert(!cmd(socket('one','light')));assert(cmd(socket('one','fire')));
 assert.equal(equippedWeaponRune(pr),'fire');assert.equal(runeSocketItem(pr,'fire').id,'one');assert(!cmd(socket('two','fire')));assert(cmd(socket('two','fire','one')));
 assert.equal(equippedWeaponRune(pr),'');assert.equal(runeSocketItem(pr,'fire').id,'two');
 assert(cmd(socket('one','earth')));assert(cmd(socket('one','fire','two','earth')));assert(ownsWeaponRune(pr,'earth'));assert(!runeSocketItem(pr,'earth'));
 assert.deepEqual(characterEngineStats(g,p),stats);assert.deepEqual(pr.cardSlots,original.cardSlots);assert.equal(pr.materials,original.materials);assert.equal(pr.points,original.points);
 assert(cmd({type:'elementRuneRemove',item:'one'}));assert(ownsWeaponRune(pr,'fire'));assert(!runeSocketItem(pr,'fire'));assert(!cmd({type:'elementRuneRemove',item:'one'}));
});
test('combat transactions and rune weapon swaps blocked; preview still available without mutation; modern lobby allowed',()=>{
 const {g,p,cmd}=camp();assert(cmd(socket('two','earth')));g.camp=false;g.wave=1;const before=JSON.stringify(p.profile);
 assert(!cmd(socket('one','fire')));assert(!cmd({type:'elementRuneRemove',item:'two'}));assert(!cmd({type:'equip',item:'two'}));
 const cmp=compareEquipment(g,p,'two');assert(cmp);assert(cmp.blocked);assert.equal(JSON.stringify(p.profile),before);
 g.camp=true;g.wave=0;g.party=true;g.partyKit=true;g.partyLobby=true;assert(cmd({type:'equip',item:'two'}));assert.equal(equippedWeaponRune(p.profile),'earth');
});
test('socket save/backup, duplicate sockets and salvage: one owner, no loss of rune collection',()=>{
 const raw=profile();raw.inventory[0].elementRune='fire';raw.inventory[1].elementRune='fire';raw.inventory[2].elementRune='earth';
 const p=sanitizeProfile(raw,'warrior');assert.equal(p.inventory[0].elementRune,'fire');assert(!p.inventory[1].elementRune&&!p.inventory[2].elementRune);
 const saved=parseBackup(makeBackup({warrior:p})).profiles.warrior;assert.equal(equippedWeaponRune(saved),'fire');assert(ownsWeaponRune(saved,'earth'));
 const {g,p:q,cmd}=camp(saved);assert(cmd(socket('two','earth')));assert(salvageReason(q.profile,q.profile.inventory[1],true));assert(!salvageQuote(q.profile,['two'],true));assert(cmd({type:'salvage',item:'two'}));assert(ownsWeaponRune(q.profile,'earth'));assert(!runeSocketItem(q.profile,'earth'));
});
test('damage element resolution: normal and neutral weapon attacks inherit; native, utility, summons, derived and native charge retain identity',()=>{
 const {p}=camp();p.profile.inventory[0].elementRune='earth';
 for(const k of ['attack','spin','break'])assert.equal(effectiveHitElement(p,k),'earth');
 assert.equal(effectiveHitElement(p,'spin',{derived:true}),'none');
 for(const [job,k,el] of [['mage','fire','fire'],['mage','ice','ice'],['mage','guard','utility'],['fox','foxOrbit','fire'],['fox','foxDoubleHit','fire'],['summoner','summonBite','none'],['summoner','summonFeather','light'],['fenrir','fenrirClaw','ice']])assert.equal(effectiveHitElement({...p,job},k),el);
 assert.equal(effectiveHitElement({...p,job:'fox'},'attack'),'earth');
 assert.equal(effectiveHitElement({...p,job:'cat'},'attack',{elementChargeTier:2}),'dark');
 assert.equal(effectiveHitElement({...p,job:'fenrir'},'attack',{elementChargeTier:1}),'ice');
 assert.equal(effectiveHitElement({...p,job:'fenrir'},'attack',{elementChargeTier:2}),'earth');
});
function attackTrial(rune='',job='warrior',kind='attack'){
 const pr=profile();if(rune)pr.inventory[0].elementRune=rune;
 const g=createTrainingGame(job,'dummy',pr);g.enemies=g.enemies.slice(0,1);const p=g.players[0],e=g.enemies[0];Object.assign(e,{x:p.x+65,y:p.y,frozen:0});
 setInput(g,p.id,{action:kind,aimX:e.x,aimY:e.y});step(g,.05);setInput(g,p.id,{});for(let i=0;i<110;i++)step(g,.05);
 return {g,p,e,damage:e.maxHp-e.hp,base:g.training.metrics.totalDamage-g.training.metrics.dotDamage};
}
test('real training combat fire rune adds bounded single burn without changing direct damage; existing card DOT takes precedence',()=>{
 // use an empty card slot for the first actual burn comparison
 const pr=profile();delete pr.cardSlots.weapon;pr.inventory[0].elementRune='fire';
 const run=has=>{const q=structuredClone(pr);if(!has)delete q.inventory[0].elementRune;const g=createTrainingGame('warrior','dummy',q);g.enemies=g.enemies.slice(0,1);const p=g.players[0],e=g.enemies[0];Object.assign(e,{x:p.x+65,y:p.y,frozen:0});setInput(g,p.id,{action:'attack',aimX:e.x,aimY:e.y});step(g,.05);setInput(g,p.id,{});for(let i=0;i<110;i++)step(g,.05);return g.training.metrics;};
 const base=run(false),fire=run(true);assert.equal(fire.basicDamage,base.basicDamage);assert(fire.dotDamage>0&&fire.dotDamage<=15);
 const a=attackTrial(''),b=attackTrial('fire');assert.equal(a.damage,b.damage);assert.equal(a.g.training.metrics.dotDamage,b.g.training.metrics.dotDamage);
});
test('trial rune is isolated and never creates a record or persisted ownership',()=>{
 const pr=freshProfile(),g=createTrainingGame('warrior','dummy',pr,null,'fire'),p=g.players[0];g.time=15;g.training.metrics.totalDamage=1000;
 assert.equal(effectiveHitElement(p,'attack'),'fire');assert.equal(trainingBestCandidate(g),null);assert.equal(ownsWeaponRune(p.profile,'fire'),false);assert.equal(equippedWeaponRune(p.profile),'');assert.equal(ownsWeaponRune(pr,'fire'),false);
});
test('earth control does not stack existing control or affect boss; fire evolution DOT never duplicates',()=>{
 const {g,p}=camp();p.profile.inventory[0].elementRune='earth';g.camp=false;const e={hp:500,kind:'wolf'};
 assert.equal(applyNativeStatus(g,p,e,'spin',30),'地震');
 assert.equal(applyNativeStatus(g,p,{hp:500,kind:'wolf',slow:1},'spin',30),null);
 assert.equal(applyNativeStatus(g,p,{hp:500,kind:'boss'},'spin',30),null);
 p.profile.inventory[0].elementRune='fire';
 assert.equal(applyNativeStatus(g,p,{hp:500,kind:'wolf'},'spin',30,{}, {existingDot:true}),null);
});
