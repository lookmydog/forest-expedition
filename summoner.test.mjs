import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,skills,freshProfile,sanitizeProfile,summonerIsUnlocked,withRosterUnlocks,continueStory} from './src/engine.mjs';
import {SUMMONS,summonActors,summonReady,MAX_SUMMONS} from './src/summoner.mjs';
import {talentTrees} from './src/talents.mjs';
import {evolutions} from './src/builds.mjs';
import {makeBackup,parseBackup,restoreBackup,profileKey,jobs} from './src/save.mjs';
import {readFileSync} from 'node:fs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
function arena(profile={},expedition=true){
 const g=createGame('forest',false,expedition,()=>.1,{classKit:false}),p=addPlayer(g,'p','summoner',{...freshProfile(),level:15,...profile});tick(g);g.walls=[];p.x=240;p.y=320;g.terrain=null;
 const e=g.enemies[0];Object.assign(e,{x:580,y:320,hp:2000,maxHp:2000,cd:999,frozen:999});g.enemies=[e];return {g,p,e};
}
function cast(g,p,action,aimX=p.x,aimY=p.y){setInput(g,p.id,{action,aimX,aimY});tick(g);setInput(g,p.id,{});}
test('summon base MP costs, capacity, replacement, no duplicate charge and no upkeep',()=>{
 assert.deepEqual(skills.summoner.map(s=>s.cost),[18,22,28,30]);assert.equal(MAX_SUMMONS,2);
 const {g,p}=arena();p.mp=80;cast(g,p,'skill');assert.equal(p.summons.length,1);
 assert.equal(p.summons[0].summonKind,'summonWolf');assert(Math.abs(p.mp-(80-18))<1);const original=p.summons[0].id;
 p.cooldowns.skill=0;const mp=p.mp;cast(g,p,'skill');assert.equal(p.summons[0].id,original);assert(p.mp>=mp);assert(!summonReady(p,'summonWolf'));
 cast(g,p,'skill1');assert.deepEqual(p.summons.map(s=>s.summonKind),['summonWolf','summonBird']);
 p.mp=100;cast(g,p,'skill2');assert.deepEqual(p.summons.map(s=>s.summonKind),['summonBird','summonGolem']);assert(!p.summons.some(s=>s.id===original));
 const before=p.mp;tick(g,60);assert(p.mp>=before);assert.equal(p.summons.length,2);
});
test('summoner can independently fire, deal damage and mark with no summoned creatures or MP',()=>{
 const {g,p,e}=arena();p.mp=0;const hp=e.hp;cast(g,p,'attack',e.x,e.y);tick(g,18);
 assert(e.hp<hp);assert.equal(p.summonTarget,e.id);assert(p.summonMark>0);assert.equal(p.summons.length,0);assert(p.mp>=0);assert(!summonReady(p,'summonResonance'));
});
test('wolf really walks and attacks autonomously, bird fires its own actual projectile',()=>{
 const {g,p,e}=arena();cast(g,p,'skill');cast(g,p,'skill1');const w=p.summons[0],b=p.summons[1],x=w.x,initial=e.hp;let sawShot=false,sawAttack=false;
 for(let i=0;i<130;i++){tick(g);sawShot||=g.projectiles.some(q=>q.kind==='summonFeather');sawAttack||=w.attackPose>0;}
 assert(w.x>x+50);assert(sawShot);assert(sawAttack);assert(e.hp<initial);assert.equal(p.summons[0],w);assert(b.hp>0);
});
test('no summon attack through solid wall, marked target gets actual priority',()=>{
 const {g,p,e}=arena();g.walls=[{x:400,y:38,w:30,h:564}];cast(g,p,'skill');cast(g,p,'skill1');const hp=e.hp;tick(g,90);assert.equal(e.hp,hp);
 const a=arena();const other={...a.e,id:'other',x:330,y:320};a.g.enemies.push(other);cast(a.g,a.p,'attack',a.e.x,a.e.y); // closest blocks projectile; explicitly aim the farther enemy after moving the closer one off the line
 other.y=510;a.p.cooldowns.attack=0;tick(a.g,15);cast(a.g,a.p,'attack',a.e.x,a.e.y);tick(a.g,20);assert.equal(a.p.summonTarget,a.e.id);
 cast(a.g,a.p,'skill1');const bhp=a.e.hp,ohp=other.hp;tick(a.g,65);assert(a.e.hp<bhp);assert.equal(other.hp,ohp);
});
test('golem taunts real monsters, takes damage and can die; no equipment or XP awarded on allied death',()=>{
 const {g,p,e}=arena();cast(g,p,'skill2');const pet=p.summons[0];p.x=460;p.y=340;pet.x=560;pet.y=340;e.x=505;e.y=340;e.frozen=0;e.cd=0;e.kind='sentry';e.pattern=0;tick(g);
 assert(e.telegraph);assert(Math.abs(e.telegraph.x-pet.x)<3);assert(Math.abs(e.telegraph.y-pet.y)<3);
 pet.hp=1;p.x=280;p.y=450;const kills=p.profile.kills;const count=p.profile.inventory.length;e.telegraph.remaining=.01;tick(g);
 assert.equal(p.summons.length,0);assert.equal(p.profile.kills,kills);assert.equal(p.profile.inventory.length,count);
 p.skillFloorUntil={};p.cooldowns.skill2=0;p.mp=100;cast(g,p,'skill2');assert.equal(p.summons.length,1);assert.notEqual(p.summons[0].id,pet.id);
});
test('resonance consumes 30 MP only with live creatures, increases real strike power and resets their cooldown',()=>{
 const {g,p,e}=arena();p.mp=90;cast(g,p,'skill3');assert(p.mp>=90);assert.equal(p.cooldowns.skill3,0);
 cast(g,p,'skill');cast(g,p,'skill1');p.mp=100;
 for(const pet of p.summons)pet.cd=8;
 cast(g,p,'skill3');assert(Math.abs(p.mp-70)<1);assert(p.summons.every(s=>s.boost>4.8&&s.cd<1&&s.boostValue>=.35));
 assert(p.cooldowns.skill3>0);assert.equal(p.summonTarget,e.id);tick(g,80);assert(e.hp<e.maxHp);
});
test('connected room entrance preserves living summons HP, never respawns fallen or deducts more MP',()=>{
 const g=createGame('forest',false,true,()=>.01,{advanced:true,difficulty:'normal',graph:true}),p=addPlayer(g,'p','summoner',{level:20});tick(g);g.discoveryPlan=null;
 cast(g,p,'skill');cast(g,p,'skill1');p.summons[0].hp-=9;const pet=p.summons[0];p.summons[1].hp=0;
 g.enemies.forEach(e=>e.hp=0);tick(g);assert.equal(g.phase,'passage');
 const go=g.graph.gates.find(q=>q.to==='hall');p.x=go.x;p.y=go.y;tick(g);assert.equal(g.graph.current,'hall');assert.equal(p.summons.length,1);assert.equal(p.summons[0].id,pet.id);assert.equal(p.summons[0].hp,pet.hp);assert(Math.hypot(p.x-pet.x,p.y-pet.y)<150);
});
test('stage 15 victory unlocks summoner globally only once, supports old rose clear and v4 save without deleting existing summon slot',()=>{
 const profile={...freshProfile(),level:50,clears:{roots:1}};
 const run=(p0)=>{const g=createGame('rose',false,true,()=>.01,{advanced:true,difficulty:'normal'}),p=addPlayer(g,'p','mage',p0);tick(g);g.wave=g.totalWaves;g.enemies.forEach(e=>e.hp=0);tick(g);return p;};
 const p=run(profile);assert(p.newUnlocks.summoner);assert(p.profile.summonerUnlocked);assert(summonerIsUnlocked({mage:p.profile}));assert(withRosterUnlocks(freshProfile(),{mage:p.profile}).summonerUnlocked);
 const retry=run(p.profile);assert(!retry.newUnlocks.summoner);assert(summonerIsUnlocked({warrior:sanitizeProfile({level:50,clears:{'rose:hard':1}})}));assert(!summonerIsUnlocked({mage:{clears:{roots:1}}}));
 const current=parseBackup(makeBackup({mage:p.profile,summoner:{level:8,summonerUnlocked:true}}));assert.equal(current.version,6);assert.equal(current.profiles.summoner.level,8);
 const map=new Map([[profileKey('summoner'),JSON.stringify({level:12,summonerUnlocked:true})]]),store={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const payload={version:4,date:123,profiles:Object.fromEntries(jobs.slice(0,6).map(j=>[j,{level:5,clears:j==='mage'?{rose:1}:{}}]))};let h=2166136261;for(const c of JSON.stringify(payload)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}const raw=JSON.stringify({app:'forest-expedition',checksum:(h>>>0).toString(16).padStart(8,'0'),payload});
 restoreBackup(store,raw);assert.equal(JSON.parse(map.get(profileKey('summoner'))).level,12);assert.equal(JSON.parse(map.get(profileKey('mage'))).summonerUnlocked,true);
});
test('artwork poses, 30 talents and 16 evolutions are bundled',()=>{
 assert.equal(talentTrees.summoner.flatMap(b=>b.nodes).length,30);assert.equal(evolutions.summoner.flat().length,16);
 for(const k of ['summoner',...Object.keys(SUMMONS)])for(const postfix of ['','-move','-attack']){const f=readFileSync(new URL('./public/art/battle/'+k+postfix+'.webp',import.meta.url));assert.equal(f.toString('ascii',8,12),'WEBP');assert(f.length>1000);}
});
