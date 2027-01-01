import assert from 'node:assert/strict';
import test from 'node:test';
import {addPlayer,createGame,freshProfile,foxIsUnlocked,stageAvailable,step,setInput,skills,specialties,changeLoadout,monsterCards,classSets,sanitizeProfile} from './src/engine.mjs';
import {evolutions,cardPowers} from './src/builds.mjs';
import {makeBackup,parseBackup,restoreBackup,profileKey} from './src/save.mjs';
import {talentTrees,talentSpent} from './src/talents.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const enter=(g,p,gate)=>{p.x=gate.x;p.y=gate.y;setInput(g,p.id,{});step(g,.05)};
const forceClear=(g)=>{g.enemies.forEach(e=>e.hp=0);tick(g)};
test('shrine requires temple clear, and fox unlock is earned on shrine victory, across profiles',()=>{
 const pr={...freshProfile(),level:22,clears:{forest:1,marsh:1,ruins:1,temple:1}};
 assert(!stageAvailable(freshProfile(),'shrine'));assert(stageAvailable(pr,'shrine'));assert(!foxIsUnlocked({warrior:pr}));
 const g=createGame('shrine',false,true,()=>.1),p=addPlayer(g,'p','warrior',pr);tick(g);assert.equal(g.wave,1);
 for(let room=1;room<=2;room++){forceClear(g);assert(!foxIsUnlocked({warrior:p.profile}));enter(g,p,g.portal);if(g.room.type==='corridor')enter(g,p,g.portal);}
 assert.equal(g.wave,3);assert(g.enemies.some(e=>e.kind==='boss'));
 forceClear(g);assert(foxIsUnlocked({warrior:p.profile,fox:freshProfile()}));assert.equal(p.profile.clears.shrine,1);assert(p.profile.foxUnlocked);assert(p.newUnlocks.fox);assert.equal(g.portal.kind,'victory');enter(g,p,g.portal);assert.equal(g.phase,'won');
});
test('fox boss announces spiral and charm, then phase-two summons after current attack',()=>{
 const g=createGame('shrine',false,true,()=>.1),p=addPlayer(g,'p','warrior',{level:20});g.wave=2; // advance via normal fights
 g.wave=0;tick(g);for(let room=1;room<=2;room++){forceClear(g);enter(g,p,g.portal);if(g.room.type==='corridor')enter(g,p,g.portal)}
 const b=g.enemies.find(e=>e.kind==='boss');g.enemies=[b];g.walls=[];b.x=480;b.y=245;p.x=480;p.y=370;b.cd=0;tick(g);assert.equal(b.telegraph.pattern,'狐火亂舞');assert(b.telegraph.shots.length>=6);assert(b.telegraph.remaining>0);
 delete b.telegraph;b.cd=0; b.pattern=1;tick(g);assert.equal(b.telegraph.pattern,'楓影魅惑');assert.equal(b.telegraph.orbs.length,9);
 b.hp=Math.ceil(b.maxHp*.46);p.inv=9;tick(g);assert(!b.phase2);for(let i=0;i<100&&!b.phase2;i++)tick(g);assert(b.phase2);assert(g.enemies.some(e=>e.id.includes('reinforce')));
});
test('unlocked fox supports distinct skills, builds, card and talent setup',()=>{
 assert.equal(skills.fox.length,4);assert.equal(evolutions.fox.flat().length,16);assert.equal(specialties.fox.length,2);assert.equal(talentTrees.fox.flatMap(b=>b.nodes).length,30);assert(classSets.fox);assert(monsterCards.shrine_boss&&cardPowers.shrine_boss);
 const g=createGame('forest',false,true);g.camp=true;const p=addPlayer(g,'p','fox',{level:15,points:14,foxUnlocked:true});
 assert(changeLoadout(g,'p',{type:'talent',id:'f_bolt'}));assert.equal(talentSpent(p.profile,'fox'),1);assert(changeLoadout(g,'p',{type:'specialty',specialty:'foxfire'}));assert(changeLoadout(g,'p',{type:'evolution',index:0,evolution:'fox_embers'}));
});
function arena(){
 const g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'p','fox',{level:9,foxUnlocked:true});tick(g);g.walls=[];g.terrain=null;
 p.x=480;p.y=420;const e=g.enemies[0];g.enemies=[e];Object.assign(e,{hp:9999,maxHp:9999,cd:999,frozen:999,x:480,y:350});return {g,p,e};
}
function cast(g,p,action,x=p.x,y=p.y-70,n=1){p.mp=p.maxMp;p.skillFloorUntil={};p.cooldowns[action]=0;setInput(g,p.id,{action,aimX:x,aimY:y});tick(g,n);}
test('fox bolts and orbiting flames automatically seek visible enemies and charge power',()=>{
 const {g,p,e}=arena();const initial=e.hp;cast(g,p,'attack',e.x,e.y,12);assert(e.hp<initial);assert(p.foxPower>0);
 const after=e.hp;cast(g,p,'skill',e.x,e.y);assert.equal(p.foxOrbs.count,3);assert.equal(e.hp,after);tick(g,50);assert(e.hp<after);assert.equal(p.foxOrbs,null);assert(p.foxPower>=19);
});
test('fox fold moves in selected direction, no attack, returns for free and does not reset cooldown',()=>{
 const {g,p,e}=arena(),y=p.y,hp=e.hp;cast(g,p,'skill1',e.x,e.y);assert(p.foxFold);assert(!p.foxClone);tick(g,8);assert(p.y<y-100);assert(p.foxFold.until-g.time>1.8);
 const mp=p.mp,cd=p.cooldowns.skill1;setInput(g,p.id,{action:'skill1'});tick(g);assert(p.foxFoldReturning);tick(g,6);assert(Math.abs(p.y-y)<1);assert(p.cooldowns.skill1<cd&&p.cooldowns.skill1>4);assert(p.mp>=mp);assert.equal(e.hp,hp);assert(!p.foxFold);
});
test('fox charged illusion is independent, tier one lures without damage, tier two bursts once',()=>{
 for(const tier of [1,2]){
 const {g,p,e}=arena();const hp=e.hp;setInput(g,p.id,{action:'basicStart',aimX:e.x,aimY:e.y});tick(g,1+tier*20);setInput(g,p.id,{action:'basicRelease',aimX:e.x,aimY:e.y});tick(g);assert.equal(p.foxClone?.chargeTier,tier);assert(!p.foxFold);const c=p.foxClone;assert.equal(e.hp,hp);
 if(tier===1){Object.assign(e,{frozen:0,cd:0,x:c.x,y:c.y-20});tick(g);assert(e.telegraph);assert.equal(e.telegraph.y,c.y);delete e.telegraph;e.cd=999;e.frozen=999;}
 tick(g,65);assert(!p.foxClone);assert.equal(e.hp<hp,tier===2);assert.equal(p.foxPower,0);
 }
});
test('charm cancels attacks, turns ordinary monsters against enemies, and leaves boss vulnerable',()=>{
 const {g,p,e}=arena();e.frozen=0;e.telegraph={x:p.x,y:p.y,radius:70,remaining:1,pattern:'突襲'};const other={...e,id:'other',x:610,y:350,telegraph:null,cd:999};g.enemies.push(other);
 cast(g,p,'skill2',e.x,e.y);assert(e.foxCharm>0);assert(!e.telegraph);assert(!other.foxCharm);const hp=other.hp;tick(g,20);assert(other.hp<hp);
 const b={...e,id:'boss',kind:'boss',x:p.x,y:p.y-70,foxCharm:0,phase2:true,cd:999,frozen:999};g.enemies=[b];cast(g,p,'skill2',b.x,b.y);assert(!b.foxCharm);assert(b.foxVulnerable>0);const before=b.hp;cast(g,p,'attack',b.x,b.y,12);assert(b.hp<before);
});
test('release requires full power, consumes it, resets cooldowns, empowers all skills, and expires',()=>{
 const {g,p,e}=arena();cast(g,p,'skill3');assert.equal(p.foxRelease,0);p.foxPower=100;p.cooldowns.skill=4;p.cooldowns.skill1=4;p.cooldowns.skill2=4;
 cast(g,p,'skill3');assert(p.foxRelease>=9);assert.equal(p.foxPower,0);assert.equal(p.cooldowns.skill,0);assert.equal(p.cooldowns.skill1,0);assert.equal(p.cooldowns.skill2,0);
 cast(g,p,'skill',e.x,e.y);assert.equal(p.foxOrbs.count,5);tick(g,17);assert.equal(p.foxPower,0);cast(g,p,'skill1',e.x,e.y);assert(p.foxFold.window>=2.5);assert(!p.foxClone);tick(g,8);e.x=p.x;e.y=p.y-45;cast(g,p,'skill2',e.x,e.y);assert(e.foxCharm>4.9);tick(g,200);assert.equal(p.foxRelease,0);
});
test('a real dodge away from a telegraphed strike earns妖力 once; empty dodges do not',()=>{
 const {g,p,e}=arena();e.frozen=0;const point={x:p.x,y:p.y};setInput(g,p.id,{action:'dash',dx:1,dy:0});tick(g,8);assert.equal(p.foxPower,0);
 p.x=point.x;p.y=point.y;p.cooldowns.dash=0;e.telegraph={...point,radius:55,remaining:.19,pattern:'突襲'};setInput(g,p.id,{action:'dash',dx:1,dy:0});tick(g,6);assert.equal(p.foxPower,14);assert.equal(p.hp,p.maxHp);
});
test('room exits remove transient clone and orb effects without removing power',()=>{
 const {g,p,e}=arena();p.foxPower=33;cast(g,p,'skill',e.x,e.y);cast(g,p,'skill1',e.x,e.y);assert(p.foxFold&&p.foxOrbs);forceClear(g);assert(!p.foxFold);assert.equal(p.foxOrbs,null);assert.equal(p.foxPower,33);
});
test('legacy v1 save remains valid and does not overwrite existing fox, v4 saves unlock and talent',()=>{
 const base={warrior:{...freshProfile(),level:10},mage:freshProfile(),archer:freshProfile()};
 let h=2166136261;const payload={version:1,date:12,profiles:base};for(const ch of JSON.stringify(payload)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}
 const old=JSON.stringify({app:'forest-expedition',checksum:(h>>>0).toString(16).padStart(8,'0'),payload});
 assert.equal(parseBackup(old).version,1);
 const saved={...freshProfile(),level:6,foxUnlocked:true,points:4,talents:{f_bolt:1}};
 const store=new Map([[profileKey('fox'),JSON.stringify(saved)]]),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 restoreBackup(storage,old);assert.equal(JSON.parse(store.get(profileKey('fox'))).level,6);
 const parsed=parseBackup(makeBackup({...base,fox:saved}));assert.equal(parsed.version,8);assert(foxIsUnlocked(parsed.profiles));assert.equal(parsed.profiles.fox.talents.f_bolt,1);assert.equal(sanitizeProfile(saved,'warrior').talents.f_bolt,undefined);
});
