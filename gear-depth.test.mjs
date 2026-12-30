import test from 'node:test';
import assert from 'node:assert/strict';
import {addPlayer,createGame,changeLoadout,freshProfile,sanitizeProfile,step,setInput,combatBonuses,setCount} from './src/engine.mjs';
import {MIXED_SETS,SPECIAL_AFFIXES,SET_CRAFT_COST,REFORGE_COST,mixedSetCount,specialAffixAmount,conditionalGearDamage,reforgeReason,chooseDropAffix} from './src/gear-depth.mjs';
import {RELICS,relicKeys,activeRelic,itemRelic,RELIC_COST} from './src/relics.mjs';
import {makeBackup,parseBackup,jobs} from './src/save.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const gear=(id,slot,{affix='',set='',relic,rarity=3,rank=0}={})=>({id,slot,affix,set,relic,rarity,rank});
const build=(relic,items=[])=>{const inv=[...(relic?[gear('relic','weapon',{relic})]:[]),...items];return {...freshProfile(),level:15,inventory:inv,equipped:Object.fromEntries(inv.map(i=>[i.slot,i.id]))};};
function arena(job='warrior',relic='',items=[],other={}){
 const g=createGame('forest',false,true,()=>.9),p=addPlayer(g,'p',job,{...build(relic,items),...other});tick(g);g.walls=[];g.terrain=null;Object.assign(p,{x:440,y:450,facing:0});const e=g.enemies[0];g.enemies=[e];Object.assign(e,{x:520,y:450,hp:10000,maxHp:10000,cd:999,frozen:999});return {g,p,e};
}
function cast(g,p,action,x=p.x+80,y=p.y,n=1){p.mp=p.maxMp;p.cooldowns[action]=0;setInput(g,p.id,{action,aimX:x,aimY:y});tick(g,n);setInput(g,p.id,{});}
test('deterministic workshop craft and special reforge are stage/camp/cost checked, never replace relic or gear rank',()=>{
 const g=createGame('forest',false,true);g.camp=true;const p=addPlayer(g,'p','mage',{...build('ember_echo'),materials:900,clears:{}});
 const cmd={type:'craftMixedSet',set:'moon_spring',slot:'armor'};assert(!changeLoadout(g,'p',cmd));p.profile.clears.temple=1;assert(changeLoadout(g,'p',cmd));assert.equal(p.profile.materials,900-SET_CRAFT_COST);assert(!changeLoadout(g,'p',cmd));
 const item=p.profile.inventory.find(i=>i.set==='moon_spring');assert.equal(item.rarity,3);assert.equal(item.name,MIXED_SETS.moon_spring.pieces.armor);assert.equal(item.affix,'');assert(changeLoadout(g,'p',{type:'craftMixedSet',set:'moon_spring',slot:'accessory'}));
 const accessory=p.profile.inventory.find(i=>i.slot==='accessory');assert(changeLoadout(g,'p',{type:'equip',item:item.id}));assert(changeLoadout(g,'p',{type:'equip',item:accessory.id}));assert.equal(mixedSetCount(p,'moon_spring'),2);assert.equal(setCount(p),1);assert.equal(combatBonuses(p).regen,2);assert.equal(activeRelic(p),'ember_echo');
 const w=p.profile.inventory.find(i=>i.relic==='ember_echo'),before=p.profile.materials;assert(changeLoadout(g,'p',{type:'reforgeSpecial',item:w.id,affix:'execution'}));assert.equal(w.affix,'execution');assert.equal(w.relic,'ember_echo');assert.equal(w.power,22);assert.equal(p.profile.materials,before-REFORGE_COST);assert(!changeLoadout(g,'p',{type:'reforgeSpecial',item:w.id,affix:'execution'}));g.wave=1;assert(!changeLoadout(g,'p',{type:'reforgeSpecial',item:w.id,affix:'resolve'}));assert(!changeLoadout(g,'p',{type:'craftMixedSet',set:'iron_roots',slot:'armor'}));
});
test('existing seven jobs and all new affix/set/relic IDs survive v5 round-trip, invalid low-rarity affix stripped',()=>{
 const source=Object.fromEntries(jobs.map(job=>[job,{...build(relicKeys(job)[2],[gear('a','armor',{set:'iron_roots',affix:'resolve',rank:2}),gear('b','accessory',{set:'iron_roots',affix:'soulwell'})]),relicBook:{[relicKeys(job)[0]]:true}}]));
 const v=parseBackup(makeBackup(source));assert.equal(v.version,7);
 for(const job of jobs.filter(job=>job!=='fenrir')){const p=v.profiles[job];assert.equal(p.inventory[0].relic,relicKeys(job)[2]);assert(p.relicBook[relicKeys(job)[0]]);assert.equal(p.inventory[1].set,'iron_roots');assert.equal(p.inventory[1].affix,'resolve');assert.equal(p.inventory[1].rank,2);assert.equal(p.inventory[1].power,28);}
 assert.equal(sanitizeProfile(build('',[gear('bad','weapon',{rarity:1,affix:'opening'})]),'mage').inventory[0].affix,'');
 const old=sanitizeProfile(build('',[gear('legacy','armor',{set:'mage',affix:'ward'})]),'mage');assert.equal(old.inventory[0].name,'星火法袍');assert.equal(old.inventory[0].affix,'ward');
});
test('conditional execution/opening/hunting affixes affect actual hit, and inactive thresholds do not',()=>{
 for(const [key,condition] of [['execution',.20],['opening',.90],['control',.50]]){
  const a=arena('warrior','',[gear('a','armor',{affix:key})]),b=arena('warrior','',[gear('a','armor')]);
  for(const x of [a,b]){x.e.hp=Math.round(x.e.maxHp*condition);x.e.frozen=key==='control'?999:0;x.e.slow=key==='control'?999:0;const before=x.e.hp;cast(x.g,x.p,'skill');x.damage=before-x.e.hp;}
  assert(a.damage>b.damage,key);a.e.hp=5000;a.e.frozen=0;a.e.slow=0;assert.equal(conditionalGearDamage(a.p,a.e,'spin'),1,key);
 }
});
test('soul/life skill procs are actual and bounded; mixed hunter set adds only non-basic damage',()=>{
 const items=[gear('a','armor',{set:'briar_hunter',affix:'bloodroot'}),gear('b','accessory',{set:'briar_hunter',affix:'soulwell'})];
 const a=arena('warrior','thorn_sweep',items),b=arena('warrior','thorn_sweep',[gear('a','armor'),gear('b','accessory')]);
 a.p.hp-=60;b.p.hp-=60;const before=a.p.hp,plain=b.e.hp;cast(a.g,a.p,'skill');cast(b.g,b.p,'skill');assert(a.p.hp>before);assert(a.p.mp>b.p.mp);assert(10000-a.e.hp>plain-b.e.hp);assert.equal(combatBonuses(a.p).speed,.06);assert.equal(conditionalGearDamage(a.p,a.e,'attack'),1);
 const hp=a.p.hp;tick(a.g,8);assert.equal(a.p.hp,hp,'echo may not re-proc life within 4 seconds');
 assert(a.p.procs.gearSoul>0);assert(a.p.procs.gearLife>0);
});
test('tank split set and low-life resolve trigger real mitigation/ward; support split set amplifies flower healing',()=>{
 const a=arena('warrior','oath_charge',[gear('a','armor',{set:'iron_roots',affix:'resolve'}),gear('b','accessory',{set:'iron_roots'})]);const high=combatBonuses(a.p).defense;a.p.hp=Math.round(a.p.maxHp*.2);assert(combatBonuses(a.p).defense<high);tick(a.g);assert(a.p.shield>=1.5);assert(a.p.procs.gearWard>15);a.p.shield=0;tick(a.g);assert.equal(a.p.shield,0);
 const b=arena('flower','flower_haven',[gear('a','armor',{set:'moon_spring'}),gear('b','accessory',{set:'moon_spring'})]),c=arena('flower','flower_haven',[gear('a','armor'),gear('b','accessory')]);for(const x of [b,c]){x.p.hp=Math.round(x.p.maxHp*.2);let hp=x.p.hp;cast(x.g,x.p,'skill1',x.p.x,x.p.y);x.heal=x.p.hp-hp;}assert(b.heal>c.heal);
});
test('regular high-rarity loot can produce mixed gear and specialty affix on actual kill',()=>{
 const old=Math.random;let r=0;try{Math.random=()=>r;const g=createGame('marsh',false,true,()=>.9),p=addPlayer(g,'p','warrior',{...freshProfile(),level:15,kills:1});tick(g);const enemy=g.enemies[0];enemy.hp=0;tick(g);assert(p.profile.inventory.some(i=>Object.hasOwn(MIXED_SETS,i.set)&&i.rarity===3));
 r=.91;const h=createGame('forest',false,true,()=>.9);h.camp=true;const q=addPlayer(h,'q','warrior',{...freshProfile(),level:15,clears:{temple:1},materials:300});assert(changeLoadout(h,'q',{type:'craftRelic',relic:'iron_bastion'}));assert(Object.hasOwn(SPECIAL_AFFIXES,q.profile.inventory[0].affix));}finally{Math.random=old;}
});
test('new warrior guard, mage chain and archer rain relics modify real skills and stack with evolution',()=>{
 const a=arena('warrior','iron_bastion');const hp=a.e.hp;cast(a.g,a.p,'skill3');assert(a.p.shield<=3.5&&a.p.shield>3);assert(a.e.hp<hp);
 const b=arena('mage','thunder_relay');b.e.frozen=0;const others=[{...b.e,id:'other1',x:650},{...b.e,id:'other2',x:660,y:470}];b.g.enemies.push(...others);cast(b.g,b.p,'skill2',b.e.x,b.e.y);assert(others.every(e=>e.hp<10000));
 const c=arena('archer','rain_bind');c.e.frozen=0;c.e.x=650;const target={...c.e,id:'other',x:775};c.g.enemies.push(target);cast(c.g,c.p,'skill1',650,450,15);assert(target.hp<10000);assert(target.frozen>0);
});
test('new fox charm, cat break, flower haven and summon bird weapons affect actual mechanics',()=>{
 const a=arena('fox','fox_siren');a.g.enemies.push(...[1,2,3].map(i=>({...a.e,id:'other'+i,x:530,y:440+i*15})));cast(a.g,a.p,'skill2');assert.equal(a.g.enemies.filter(e=>e.foxCharm>0).length,3);assert(a.e.foxCharm>5);
 const b=arena('cat','cat_eclipse'),c=arena('cat','cat_shadow');for(const x of [b,c]){x.e.moonMarks=3;x.e.moonOwner='p';x.e.moonMarkTime=9;const before=x.e.hp;cast(x.g,x.p,'skill3');x.damage=before-x.e.hp;}assert(b.damage>c.damage);assert(b.p.mp>c.p.mp);
 const d=arena('flower','flower_haven'),e=arena('flower','flower_mercy');for(const x of [d,e]){x.p.hp-=80;const before=x.p.hp;cast(x.g,x.p,'skill3',x.p.x,x.p.y);x.heal=x.p.hp-before;}assert(d.heal>e.heal);assert(d.p.shield>0);assert.equal(e.p.shield,0);
 const f=arena('summoner','dream_vigil');cast(f.g,f.p,'skill1');const pet=f.p.summons[0];assert.equal(pet.summonKind,'summonBird');assert.equal(pet.mods.interval,.8);assert.equal(pet.mods.pierce,1);tick(f.g,10);assert(pet.cd<=.84);
});

test("LAN loot never rolls inactive solo-only special affixes",()=>{assert.equal(chooseDropAffix(["fierce","ward"],3,()=>.99,false),"ward");assert(Object.hasOwn(SPECIAL_AFFIXES,chooseDropAffix(["fierce","ward"],3,()=>.99,true)));});
