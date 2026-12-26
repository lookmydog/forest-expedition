import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stageAvailable,freshProfile,sanitizeProfile,catIsUnlocked,monsterCards,classSets,skills} from './src/engine.mjs';
import {parseBackup,makeBackup,restoreBackup,profileKey} from './src/save.mjs';
import {evolutions,cardPowers} from './src/builds.mjs';
import {talentTrees} from './src/talents.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const clear=g=>{g.enemies.forEach(e=>e.hp=0);tick(g)};
const enter=(g,p,gate)=>{Object.assign(p,{x:gate.x,y:gate.y});setInput(g,p.id,{});tick(g)};
const cast=(g,p,a,x,y,n=1)=>{setInput(g,p.id,{action:a,aimX:x,aimY:y});tick(g,n);setInput(g,p.id,{})};
test('rescue is locked until castle clear and only awarded with boss room victory',()=>{
 const pr=sanitizeProfile({level:25,clears:{castle:1}});assert(stageAvailable(pr,'moonprison'));assert(!stageAvailable(freshProfile(),'moonprison'));
 const g=createGame('moonprison',false,true,()=>.1),p=addPlayer(g,'p','warrior',pr);tick(g);assert(!g.rescue);clear(g);assert(!catIsUnlocked({warrior:p.profile}));enter(g,p,g.portal);enter(g,p,g.portal);clear(g);enter(g,p,g.portal);
 assert(g.rescue&&!g.rescue.freed);assert(g.enemies.some(e=>e.kind==='boss'));assert(!p.profile.catUnlocked);
 const boss=g.enemies.find(e=>e.kind==='boss');boss.hp=0;tick(g);assert(!p.profile.catUnlocked);p.profile.cardPity.moonprison_boss=2;clear(g);assert(g.rescue.freed);assert(p.profile.catUnlocked);assert(g.portal.kind==='victory');assert(catIsUnlocked({warrior:p.profile}));enter(g,p,g.portal);assert.equal(g.phase,'won');
 assert.equal(p.profile.clears.moonprison,1);assert(stageAvailable(p.profile,'moonprison',true));assert.equal(parseBackup(makeBackup({warrior:p.profile})).profiles.warrior.catUnlocked,true);
});
test('cat replay has no duplicate captive self; all new cards and class systems exist',()=>{
 const g=createGame('moonprison',false,true,()=>.1),p=addPlayer(g,'p','cat',{level:30,catUnlocked:true});
 tick(g);clear(g);enter(g,p,g.portal);enter(g,p,g.portal);clear(g);enter(g,p,g.portal);assert(!g.rescue);
 assert.equal(skills.cat.length,4);assert.equal(evolutions.cat.flat().length,16);assert.equal(talentTrees.cat.flatMap(x=>x.nodes).length,30);assert(classSets.cat);
 for(const key of ['shadowbat','locksentinel','moonprison_boss'])assert(monsterCards[key]&&cardPowers[key])
});
function arena(){const g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'p','cat',{level:9,catUnlocked:true});tick(g);g.walls=[];g.terrain=null;p.x=480;p.y=470;g.enemies.forEach((e,i)=>Object.assign(e,{x:480,y:370-i*50,hp:1500,maxHp:1500,frozen:999,cd:999}));return {g,p,e:g.enemies[0]};}
test('crescent projectile pierces and marks, then moonstep moves gradually and marks',()=>{
 const {g,p,e}=arena();const hp=e.hp;cast(g,p,'skill',480,300);assert.equal(e.hp,hp);assert(g.projectiles.some(q=>q.type==='moonBlade'));tick(g,12);assert(e.hp<hp);assert.equal(e.moonMarks,1);assert(g.enemies[1].moonMarks>=1);
 const y=p.y;cast(g,p,'skill1',480,270);assert(p.chargeMotion);assert(p.y<y&&p.y>y-80);tick(g,10);assert(!p.chargeMotion);assert(p.y<y-90);assert.equal(e.moonMarks,3);
});
test('moonfield really pulses, protects within, consumes marks for damage and recovers MP',()=>{
 const {g,p,e}=arena();p.y=400;cast(g,p,'skill2',480,400);assert(p.moonField);tick(g,2);assert(e.moonMarks===1);assert(p.shield>0);tick(g,45);assert(e.moonMarks===3);p.moonField=null;p.mp=70;const hp=e.hp,mp=p.mp;cast(g,p,'skill3',480,370);assert.equal(e.moonMarks,0);assert(hp-e.hp>=120&&hp-e.hp<180);assert(p.mp>mp-23);tick(g,190);assert(!e.moonMarks);
});
test('v2 backup imports without erasing an existing cat profile, v5 roundtrip keeps all seven',()=>{
 const profiles={warrior:{level:5},mage:{level:1},archer:{level:1},fox:{level:3,foxUnlocked:true}};
 const payload={version:2,date:12,profiles};let h=2166136261;for(const ch of JSON.stringify(payload)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}
 const legacy=JSON.stringify({app:'forest-expedition',payload,checksum:(h>>>0).toString(16).padStart(8,'0')});
 const map=new Map([[profileKey('cat'),JSON.stringify({level:10,catUnlocked:true})]]);
 restoreBackup({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)},legacy);
 assert.equal(JSON.parse(map.get(profileKey('cat'))).level,10);
 const result=parseBackup(makeBackup({...profiles,cat:{level:10,catUnlocked:true}}));assert.equal(result.version,6);assert.equal(result.profiles.cat.level,10);assert(catIsUnlocked(result.profiles));
});
