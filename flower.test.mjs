import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile,flowerIsUnlocked,withRosterUnlocks,stageAvailable,nextStoryStage,continueStory,sanitizeProfile,monsterCards,stages} from './src/engine.mjs';
import {makeBackup,parseBackup,restoreBackup,profileKey,jobs} from './src/save.mjs';
import {talentTrees,talentValue} from './src/talents.mjs';
import {lateTelegraph,lateGround} from './src/late-dungeons.mjs';
import {chapterSizes,stageChapters} from './src/stage-chapters.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const cast=(g,p,action,x,y,n=1)=>{setInput(g,p.id,{action,aimX:x,aimY:y});tick(g,n);setInput(g,p.id,{})};
function arena(expedition=false,profile={level:30}){
 const g=createGame('forest',false,expedition,()=>.02),p=addPlayer(g,'flower','flower',profile);
 const q=addPlayer(g,'warrior','warrior',{level:30}),r=addPlayer(g,'mage','mage',{level:30}),dead=addPlayer(g,'archer','archer',{level:30});
 tick(g);g.walls=[];g.terrain=null;g.enemies.forEach(e=>Object.assign(e,{x:800,y:120,cd:999,frozen:999,hp:2000,maxHp:2000}));Object.assign(p,{x:330,y:360});Object.assign(q,{x:530,y:360});Object.assign(r,{x:550,y:410});Object.assign(dead,{x:520,y:370,hp:0});
 return {g,p,q,r,dead};
}
test('third chapter opens at eleven and saving homeland unlocks flower once; same difficulty connection',()=>{
 assert.equal(stages.length,34);assert.equal(stages[10].id,'bloom');assert.deepEqual(chapterSizes,[4,6]);assert.equal(stageChapters(stages,freshProfile(),'bloom',stageAvailable)[2].first,11);
 const profile={...freshProfile(),level:34,clears:{astral:1}};
 assert(stageAvailable(profile,'bloom','normal'));assert(!flowerIsUnlocked({mage:profile}));
 const g=createGame('bloom',false,true,()=>.01,{advanced:true,difficulty:'normal'}),p=addPlayer(g,'p','mage',profile);tick(g);
 // Last room spawned by the ordinary combat gate in legacy testing.
 for(let i=1;i<=3;i++){g.enemies.forEach(e=>e.hp=0);tick(g);if(i<3){p.x=g.portal.x;p.y=g.portal.y;tick(g);if(g.room.type==='corridor'){p.x=g.portal.x;p.y=g.portal.y;tick(g);}}}
 assert.equal(g.rescue?.job,'flower');assert(g.rescue.freed);assert(p.profile.flowerUnlocked);assert(p.newUnlocks.flower);assert(flowerIsUnlocked({mage:p.profile}));assert(withRosterUnlocks(freshProfile(),{mage:p.profile}).flowerUnlocked);
 const healed=sanitizeProfile({...p.profile,flowerUnlocked:false},'mage');assert(healed.flowerUnlocked);assert(healed.clears.bloom);
 const retry=createGame('bloom',false,true,()=>.01,{advanced:true,difficulty:'normal'}),q=addPlayer(retry,'p','mage',p.profile);tick(retry);retry.wave=retry.totalWaves;retry.enemies.forEach(e=>e.hp=0);tick(retry);assert.equal(q.newUnlocks.flower,false);assert(!retry.rescue);
 const g2=createGame('astral',false,true,()=>.01,{advanced:true,difficulty:'hard'}),k=addPlayer(g2,'p','mage',{level:40,clears:{astral:1,frost:1,'frost:hard':1,bloom:1}});tick(g2);g2.wave=g2.totalWaves;g2.enemies.forEach(e=>e.hp=0);tick(g2);Object.assign(k,g2.portal);tick(g2);assert.equal(nextStoryStage(g2,k).difficulty,'hard');assert.equal(continueStory(g2,'p').stage,'bloom');
});
test('real LAN simulation heal selects weakest ally in sight, heals nearby teammates, never revives or exceeds HP max',()=>{
 const {g,p,q,r,dead}=arena();p.hp=p.maxHp;q.hp=50;r.hp=r.maxHp-5;const before=q.hp;
 cast(g,p,'skill1',800,120);assert(q.hp>before);assert.equal(r.hp,r.maxHp);assert.equal(p.hp,p.maxHp);assert.equal(dead.hp,0);assert(g.fx.some(f=>f.kind==='heal'&&f.x===q.x));
 const hp=q.hp,mp=p.mp;cast(g,p,'skill1',q.x,q.y);assert.equal(q.hp,hp);assert(p.mp>=mp);
});
test('walls and range prevent remote heal; single player can heal self and HP capped',()=>{
 const {g,p,q,r}=arena();q.hp=20;r.hp=30;p.hp=30;g.walls=[{x:450,y:290,w:20,h:200}];
 cast(g,p,'skill1',q.x,q.y);assert(p.hp>30);assert.equal(q.hp,20);assert.equal(r.hp,30);
 const s=createGame('forest',false,true),f=addPlayer(s,'p','flower',{level:12});tick(s);s.terrain=null;f.hp=f.maxHp-5;s.enemies.forEach(e=>e.frozen=100);cast(s,f,'skill1',f.x,f.y);assert.equal(f.hp,f.maxHp);
});
test('field heals teammates repeatedly only while inside, expires and burst is both heal and damage',()=>{
 const {g,p,q,r,dead}=arena();q.hp=40;r.hp=45;const before=q.hp;cast(g,p,'skill2',q.x,q.y);assert(p.bloomField);tick(g,25);assert(q.hp>before);assert(r.hp>45);const after=q.hp;
 q.x=870;q.y=520;tick(g,24);assert.equal(q.hp,after);assert.equal(dead.hp,0);tick(g,110);assert.equal(p.bloomField,null);
 q.x=p.x+80;q.y=p.y;q.hp=40;p.hp=50;p.mp=p.maxMp;const e=g.enemies[0];e.x=p.x+40;e.y=p.y;const eh=e.hp;cast(g,p,'skill3',p.x,p.y);assert(q.hp>40);assert(p.hp>50);assert(e.hp<eh);assert.equal(dead.hp,0);
});
test('vine is a real moving damaging and slowing projectile, healing upgrades and talent effects work',()=>{
 const base=arena(true,{level:20}),up=arena(true,{level:20,upgrades:[0,3,0,0]});for(const a of [base,up]){a.q.hp=10;cast(a.g,a.p,'skill1',a.q.x,a.q.y);}
 assert(up.q.hp>base.q.hp);
 const {g,p}=arena(true);const e=g.enemies[0];e.x=p.x+150;e.y=p.y;const old=e.hp;cast(g,p,'skill',e.x,e.y,12);assert(e.hp<old);assert(e.slow>0);
 const full={level:60,points:2,talents:Object.fromEntries(talentTrees.flower.flatMap(b=>b.nodes).map(n=>[n.id,n.max]))};const a=arena(true,full);assert.equal(talentValue(a.p,'b_heal'),6);
 a.q.hp=10;a.p.hp=a.p.maxHp;cast(a.g,a.p,'skill1',a.q.x,a.q.y);assert(a.q.hp>base.q.hp);assert(a.q.shield>0);
});
test('v3 backups preserve existing flower slot on restore; v5 roundtrip new class and all 57 cards',()=>{
 const storage=new Map(),mem={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 mem.setItem(profileKey('flower'),JSON.stringify({level:13,flowerUnlocked:true}));
 const payload={version:3,date:123,profiles:Object.fromEntries(jobs.slice(0,5).map(j=>[j,{level:5}]))};let hash=2166136261;for(const ch of JSON.stringify(payload)){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619);}
 const legacy=JSON.stringify({app:'forest-expedition',checksum:(hash>>>0).toString(16).padStart(8,'0'),payload});assert.equal(parseBackup(legacy).version,3);restoreBackup(mem,legacy);assert.equal(JSON.parse(mem.getItem(profileKey('flower'))).level,13);
 const out=parseBackup(makeBackup({flower:{level:13,flowerUnlocked:true,clears:{bloom:1}}}));assert.equal(out.version,8);assert.equal(out.profiles.flower.level,13);assert(flowerIsUnlocked(out.profiles));assert.equal(Object.keys(monsterCards).length,117);
});
test('new boss has actual safe inner ring and alternating poisonous multi-hit patterns',()=>{
 const b={kind:'boss',pattern:2,x:400,y:300,hp:300,maxHp:1000},t={x:550,y:400};const a=lateTelegraph('bloom',b,t);assert.equal(a.pattern,'腐化藤環');assert(a.inner>0&&a.radius>a.inner);b.pattern=3;const c=lateTelegraph('bloom',b,t);assert.equal(c.pattern,'枯花連爆');assert.equal(c.extra.length,3);assert.equal(lateGround('bloom',t,true).length,2);
});
test('chapter three rescue is integrated into actual graph gates and revisiting boss never duplicates unlock or rewards',()=>{
 const g=createGame('bloom',false,true,()=>.01,{advanced:true,difficulty:'normal',graph:true}),p=addPlayer(g,'p','warrior',{level:40,clears:{astral:1}});g.discoveryPlan=null;tick(g);
 const clear=()=>{g.enemies.forEach(e=>e.hp=0);tick(g);assert.equal(g.phase,'passage');};
 const enter=id=>{const gate=g.graph.gates.find(x=>x.to===id);assert(gate);p.x=gate.x;p.y=gate.y;tick(g);assert.equal(g.graph.current,id);};
 clear();enter('hall');enter('battle2');clear();enter('battle3');assert.equal(g.rescue.job,'flower');assert(!g.rescue.freed);
 clear();assert(g.rescue.freed);assert(p.newUnlocks.flower);assert(p.profile.flowerUnlocked);const wins=p.profile.wins,stones=p.profile.materials;
 enter('battle2');enter('battle3');assert(g.rescue.freed);assert.equal(p.profile.wins,wins);assert.equal(p.profile.materials,stones);
 p.x=g.portal.x;p.y=g.portal.y;tick(g);assert.equal(g.phase,'won');assert.equal(nextStoryStage(g,p).stage.id,"toxin");
});
