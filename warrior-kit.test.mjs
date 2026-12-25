import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,changeLoadout,skillRuntime,skillCatalog,step,setInput,freshProfile,sanitizeProfile,combatBonuses,actionWait} from './src/engine.mjs';
import {warriorLoadout,WARRIOR_IDS,WARRIOR_DEFAULT,warriorSkillLearned,warriorExtraSpent,slotSwap,warriorCounterReady} from './src/warrior-kit.mjs';
import {talentTrees,talentState,talentSpent,talentValue} from './src/talents.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {capturePreset,applyPreset} from './src/build-presets.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {guideEntry,skillPreviewArena,tickSkillPreview} from './src/skill-guide.mjs';
import {makeRunCheckpoint,parseRunCheckpoint} from './src/run-checkpoint.mjs';
import {fxFrame,effectArt,effectPose} from './src/vfx.mjs';
const clears={forest:1,marsh:1,ruins:1,temple:1};
const prof=(level=60)=>({...freshProfile(),level,points:level-1,clears});
const camp=(profile=prof())=>{const g=createGame('forest',false,true);g.camp=true;const p=addPlayer(g,'solo','warrior',profile);return{g,p}};
const cmd=(g,p,c)=>changeLoadout(g,p.id,c);
const invest=(g,p,branch,cap=true)=>{for(const n of talentTrees.warrior[branch].nodes){if(n.choiceGroup&&!cap)continue;for(let i=0;i<n.max;i++)assert(cmd(g,p,{type:'talent',id:n.id}),n.id)}};
function arena(loadout,profile=prof(),scenario='dummy'){const g=createTrainingGame('warrior',scenario,profile,loadout),p=g.players[0],e=g.enemies[0];p.x=480;p.y=430;Object.assign(e,{x:480,y:365,hp:100000,maxHp:100000,frozen:999,cd:999});g.enemies=[e];return{g,p,e};}
function cast(g,p,kind,e){const i=warriorLoadout(p).indexOf(kind);assert(i>=0);const a=i?'skill'+i:'skill';setInput(g,p.id,{action:a,aimX:e?.x??p.x,aimY:e?.y??p.y-40});step(g,.05);setInput(g,p.id,{});return a}
const advance=(g,seconds)=>{for(let i=0;i<Math.round(seconds/.05);i++)step(g,.05)};
test('eight identities, unlock by actual clear, reorder and reject locked/duplicate/LAN/combat',()=>{
 assert.equal(skillCatalog('warrior').length,8);const {g,p}=camp({...prof(),clears:{'forest:hard':1}});
 assert(warriorSkillLearned(p.profile,'warriorRend'));assert(!warriorSkillLearned(p.profile,'warriorBash'));
 const l=['warriorRend','charge','break','guard'];assert(cmd(g,p,{type:'warriorLoadout',skills:l}));assert.deepEqual(warriorLoadout(p),l);assert.deepEqual(slotSwap(l,2,'charge'),['warriorRend','break','charge','guard']);
 assert(!cmd(g,p,{type:'warriorLoadout',skills:['warriorRend','charge','break','break']}));
 assert(!cmd(g,p,{type:'warriorLoadout',skills:['warriorBash','charge','break','guard']}));
 assert(cmd(g,p,{type:'warriorUpgrade',index:4}));assert.equal(skillRuntime(g,p,0).up.level,2);
 g.camp=false;assert(!cmd(g,p,{type:'warriorLoadout',skills:WARRIOR_DEFAULT}));assert(!cmd(g,p,{type:'warriorUpgrade',index:4}));
 const h=createGame('forest',false,true,()=>.1,{party:true}),q=addPlayer(h,'q','warrior',{...prof(),warriorLoadout:l});assert.deepEqual(warriorLoadout(q),WARRIOR_DEFAULT);assert(!cmd(h,q,{type:'warriorLoadout',skills:l}));
});
test('59 shared points: two almost-complete branches and four rank-4 skills; one keystone only',()=>{
 const {g,p}=camp();assert.equal(talentTrees.warrior.flatMap(b=>b.nodes).length,30);assert(talentTrees.warrior.every(b=>b.nodes.reduce((a,n)=>a+n.max,0)===24));
 invest(g,p,0);assert.equal(p.profile.points,35);invest(g,p,1,false);assert.equal(p.profile.points,12);assert.match(talentState(p.profile,'warrior','w_kit_guardian').reason,/擇一/);
 for(const i of [0,1,4,5])for(let r=0;r<3;r++)assert(cmd(g,p,{type:i<4?'upgrade':'warriorUpgrade',index:i}));
 assert.equal(p.profile.points,0);assert.equal(talentSpent(p.profile,'warrior'),47);assert.equal(warriorExtraSpent(p.profile),6);
 assert(!cmd(g,p,{type:'upgrade',index:2}));assert(!cmd(g,p,{type:'warriorUpgrade',index:6}));assert(!cmd(g,p,{type:'talent',id:'w_dodge'}));
 const restored=parseBackup(makeBackup({warrior:p.profile})).profiles.warrior;assert.deepEqual(restored,p.profile);
 assert(cmd(g,p,{type:'warriorSkillReset'}));assert.equal(p.profile.points,12);assert.equal(talentSpent(p.profile,'warrior'),47);
 assert(cmd(g,p,{type:'talentReset'}));assert.equal(p.profile.points,59);
});
test('two prerequisites, rank gating and forged conflicting keystones rejected',()=>{
 const {g,p}=camp();const b=talentTrees.warrior[0];for(const n of b.nodes.filter(n=>!n.choiceGroup&&n.id!=='w_swordstorm'))for(let i=0;i<n.max;i++)assert(cmd(g,p,{type:'talent',id:n.id}));
 assert.match(talentState(p.profile,'warrior','w_kit_blade').reason,/劍氣風暴/);
 const raw={...prof(),points:0,talents:Object.fromEntries(talentTrees.warrior.flatMap(b=>b.nodes).map(n=>[n.id,n.max]))};const clean=sanitizeProfile(raw,'warrior');
 assert(talentSpent(clean,'warrior')<=59);assert(talentTrees.warrior.flatMap(b=>b.nodes).filter(n=>n.choiceGroup&&clean.talents[n.id]).length<=1);
});
test('preset restores actual 8 ranks, talents and loadout transactionally without granting points',()=>{
 const {g,p}=camp();const list=['warriorRend','charge','break','spin'];assert(cmd(g,p,{type:'warriorLoadout',skills:list}));assert(cmd(g,p,{type:'warriorUpgrade',index:4}));invest(g,p,0);
 const preset=capturePreset(p.profile,'warrior');assert(cmd(g,p,{type:'warriorSkillReset'}));assert(cmd(g,p,{type:'talentReset'}));const r=applyPreset(p.profile,'warrior',preset);assert(r.ok,r.reason);assert.equal(r.profile.points,34);assert.deepEqual(r.profile.warriorLoadout,list);assert.equal(r.profile.warriorExtraRanks[0],1);assert.equal(talentSpent(r.profile,'warrior'),24);
 assert(!applyPreset({...p.profile,clears:{}},'warrior',preset).ok);assert(!applyPreset(p.profile,'warrior',{...preset,warriorRanks:[4,0,0,0,0,0,0,0]}).ok);
});
test('mark sequence requires break after rend, consumes once, optional capstone distinct visual',()=>{
 const {g:cg,p:cp}=camp();invest(cg,cp,0);const {g,p,e}=arena(['warriorRend','break','spin','guard'],cp.profile);
 cast(g,p,'warriorRend',e);assert(e.warriorWoundUntil>g.time);assert(e.dot>0);assert(!e.warriorWoundBroken);
 cast(g,p,'spin',e);assert(e.warriorWoundUntil>g.time);assert(!g.fx.some(f=>f.kind==='warriorCleave'));
 // Separate real arena for successful 3-action sequence, no cooldown tampering.
 const a=arena(['warriorRend','break','spin','guard'],cp.profile);cast(a.g,a.p,'warriorRend',a.e);cast(a.g,a.p,'break',a.e);assert(a.e.warriorWoundBroken);cast(a.g,a.p,'spin',a.e);assert.equal(a.e.warriorWoundUntil,0);assert(a.g.fx.some(f=>f.kind==='warriorCleave'));
});
test('shield bash interrupts actual normal telegraph; charged riposte consumes chance, boss immune',()=>{
 const {g,p,e}=arena(['warriorBash','warriorRiposte','guard','spin']);
 e.frozen=0;e.telegraph={remaining:1,x:p.x,y:p.y,radius:80,pattern:'突襲'};cast(g,p,'warriorBash',e);assert(!e.telegraph);assert(warriorCounterReady(p,g.time));const before=e.hp;cast(g,p,'warriorRiposte',e);assert(e.hp<before);assert(!warriorCounterReady(p,g.time));assert(g.fx.some(f=>f.text==='強化反擊斬'));
 const b=arena(['warriorBash','warriorRiposte','guard','spin'],prof(),'boss');b.e.frozen=0;b.e.telegraph={remaining:1,x:b.p.x,y:b.p.y,radius:80,pattern:'震地'};cast(b.g,b.p,'warriorBash',b.e);assert(b.e.telegraph);assert(!warriorCounterReady(b.p,b.g.time));
});
test('field anchored, ten percent ward in range, floor cooldown, no effects outside field',()=>{
 const {g,p,e}=arena(['warriorRally','charge','spin','break']);cast(g,p,'warriorRally',e);assert.equal(p.warriorRally.ward,.1);assert.equal(combatBonuses(p).defense,.9);p.x+=200;assert.equal(combatBonuses(p).defense,1);p.x-=200;advance(g,4.1);assert.equal(p.warriorRally,null);assert.equal(combatBonuses(p).defense,1);
});
test('trial demonstrates all eight without altering unlock profile; active checkpoint keeps configured skills',()=>{
 const base=freshProfile();const list=['warriorRend','warriorBash','warriorRiposte','warriorRally'];const {g,p}=arena(list,base);assert.deepEqual(warriorLoadout(p),list);assert.deepEqual(p.profile,base);
 for(let i=4;i<8;i++){const d=skillPreviewArena('warrior',i);assert(d);assert(guideEntry('warrior',i).description.includes('未習得'));for(let k=0;k<65;k++)tickSkillPreview(d,.05);assert(d.g.fx.length||d.p.mp<d.p.maxMp||d.e.hp<100000||i===7);}
 const h=createGame('forest',false,true,()=>.1),q=addPlayer(h,'solo','warrior',{...prof(),warriorLoadout:list});step(h,.05);const raw=makeRunCheckpoint(h,q.profile,'test');assert(raw);const saved=parseRunCheckpoint(raw);assert.deepEqual(warriorLoadout(saved.state.players[0]),list);
 const old=createGame('forest',false,true,()=>.1,{balanceVersion:1}),r=addPlayer(old,'solo','warrior',{...prof(),warriorLoadout:list});assert.deepEqual(warriorLoadout(r),WARRIOR_DEFAULT);
});
test('dedicated painted frame assets for each added skill and derived strike',()=>{
 for(const kind of ['warriorRend','warriorBash','warriorRiposte','warriorRally','warriorCleave','warriorCounter']){const art=effectArt({kind},'warrior');assert(art);assert.equal(fxFrame(art).atlas,14);assert.notEqual(effectPose(art,.1).key,effectPose(art,.8).key);}
});
test('precise guard opens one counter window and guard keystone makes a genuine area strike',()=>{
 const {g:cg,p:cp}=camp();invest(cg,cp,1);const {g,p,e}=arena(['warriorRiposte','spin','guard','warriorBash'],cp.profile);
 e.trainingDummy=false;e.frozen=0;e.telegraph={remaining:.01,total:.5,x:p.x,y:p.y,radius:90,pattern:'突襲'};cast(g,p,'guard',e);assert(g.fx.some(f=>f.text==='精準格擋'));assert(warriorCounterReady(p,g.time));
 const other={...e,id:'behind',x:p.x,y:p.y+50,hp:100000,maxHp:100000,telegraph:null,frozen:999};g.enemies.push(other);const before=other.hp;cast(g,p,'warriorRiposte',e);assert(other.hp<before);assert(g.fx.some(f=>f.kind==='warriorCounter'));assert(!warriorCounterReady(p,g.time));
});
test('rally capstone triggers after real charge landing and one subsequent spin, honoring recast floor',()=>{
 const {g:cg,p:cp}=camp();invest(cg,cp,2);const {g,p,e}=arena(['warriorRally','spin','charge','break'],cp.profile);cast(g,p,'warriorRally',e);assert.equal(p.warriorRally.r,152);
 cast(g,p,'charge',e);advance(g,.3);assert(p.warriorRallyComboUntil>g.time);cast(g,p,'spin',e);assert.equal(p.warriorRallyComboUntil,0);assert(g.fx.some(f=>f.text==='戰意連攜'));assert(actionWait(g,p,'skill1')>=3*.55-.001);
});
test('new talents cannot bypass legacy mode and new casts respect solid walls',()=>{
 const {g,p,e}=arena(['warriorRend','warriorBash','warriorRiposte','warriorRally']);g.walls=[{x:450,y:390,w:60,h:20}];const hp=e.hp;cast(g,p,'warriorRend',e);assert.equal(e.hp,hp);assert(!e.warriorWoundUntil);
 const legacy=createGame('forest',false,true,()=>.1,{balanceVersion:1});legacy.camp=true;const q=addPlayer(legacy,'solo','warrior',prof());for(const n of talentTrees.warrior[0].nodes.filter(n=>!n.kit))for(let i=0;i<n.max;i++)assert(cmd(legacy,q,{type:'talent',id:n.id}));assert(!cmd(legacy,q,{type:'talent',id:'w_kit_bleed'}));
});
