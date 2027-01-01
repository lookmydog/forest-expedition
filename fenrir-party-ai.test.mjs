import test from 'node:test';
import assert from 'node:assert/strict';
import {createFenrirBossPreview,step,setInput,stages,skillAtSlot,skillRuntime,actionWait,basicAttackInfo,autoBasicTarget,characterEngineStats,sanitizeProfile} from './src/engine.mjs';
import {kitSetTrial} from './src/class-kits.mjs';
import {trialAiCommand,trialRoster,trialBossHp,trialSummary,trialLinkAvailability,trialBossTargetable,TRIAL_JOBS} from './src/fenrir-party-ai.mjs';
import {partyThreatTarget,warriorTaunt} from './src/party-coop.mjs';
import {FENRIR_WOLF,FENRIR_GUARD_RAISE,FENRIR_BOSS_HP} from './src/fenrir-boss.mjs';
import {seeded} from './scripts/balance-harness.mjs';
import {PARTY_LINKS} from './src/party-links.mjs';
const base={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1])),upgrades:[3,2,1,0],materials:155,foxUnlocked:true,catUnlocked:true,flowerUnlocked:true,summonerUnlocked:true,fenrirUnlocked:true,waterUnlocked:true};
const api={input:setInput,wait:actionWait,runtime:skillRuntime,reach:basicAttackInfo,basicTarget:autoBasicTarget};
const builds={warrior:['break','guard','warriorRally','spin'],mage:['ice','fire','iceWall','lightning'],archer:['triple','snipe','windPierce','trap'],fox:['foxTail','foxSoul','foxDouble','foxOrbit'],cat:['moonStep','moonBurst','moonBlade','moonTwin'],flower:['healBloom','bloomField','bloomBurst','vineBolt'],summoner:['summonWolf','summonBird','summonGolem','dreamDeploy']};
const pairs=[['warrior','archer','breakStar'],['mage','cat','frostMoon'],['fox','mage','foxStar'],['flower','warrior','flowerOath'],['archer','summoner','huntDream'],['summoner','flower','forestSpring'],['cat','fox','moonFox'],['mage','archer','crystalArrow'],['warrior','cat','shieldMoon']];
function trial(a,bs,mode='practice',profile=base){const g=createFenrirBossPreview(a,profile,()=>.31,{mode,companions:bs.map(job=>({job,profile}))});g.fenrirIntro=false;return g;}
test('solo preserves original 12000 HP; selected unique companions carry saved stats and skills, no sync or progression',()=>{
 const profiles=TRIAL_JOBS.map(job=>({job,profile:{...base,level:27,materials:302,classKitJob:job,classLoadout:builds[job],warriorLoadout:builds.warrior}}));
 assert.equal(trialRoster('warrior',[...profiles,...profiles]).length,3);
 const original=JSON.stringify(profiles);for(const mode of ['practice','challenge']){
  const g=createFenrirBossPreview('warrior',base,()=>.1,{companions:profiles,mode});
  assert.equal(g.players.length,4);assert.equal(g.players.filter(p=>p.trialAI).length,3);assert.equal(g.enemies.length,1);assert(g.party&&g.partyLinks);
  assert.equal(g.enemies[0].maxHp,mode==='practice'?12000:37200);
  for(const p of g.players.slice(1)){const local=createFenrirBossPreview(p.job,profiles.find(x=>x.job===p.job).profile).players[0];assert.deepEqual(p.profile,local.profile);assert.deepEqual([p.hp,p.mp],[local.hp,local.mp]);assert.deepEqual([0,1,2,3].map(i=>skillAtSlot(p,i).kind),[0,1,2,3].map(i=>skillAtSlot(local,i).kind));assert.equal(characterEngineStats(g,p).attack,characterEngineStats(createFenrirBossPreview(p.job,p.profile),local).attack);}
  const before=JSON.stringify(g.players.map(p=>p.profile));g.fenrirIntro=false;g.enemies[0].hp=0;step(g,.05);assert.equal(g.phase,'won');assert.equal(JSON.stringify(g.players.map(p=>p.profile)),before);
 }
 assert.equal(JSON.stringify(profiles),original);
 const solo=createFenrirBossPreview('mage',base);assert(!solo.party&&!solo.partyLinks);assert.equal(solo.enemies[0].hp,FENRIR_BOSS_HP);assert.equal(solo.players.length,1);
 assert.deepEqual([1,2,3,4].map(n=>trialBossHp('challenge',n)),[12000,20400,28800,37200]);
});
test('only equipped slots can be selected; AI stops attacks during transformation, hidden giant and guard, uses standard cooldown and MP',()=>{
 for(const job of TRIAL_JOBS){const g=trial(job==='warrior'?'mage':'warrior',[job]),p=g.players[1],e=g.enemies[0];p.x=480;p.y=240;e.x=480;e.y=170;assert(p.trialAI);
  for(const state of [{fenrirForm:'transform'},{fenrirForm:'wolf',fenrirGuard:{age:FENRIR_GUARD_RAISE+.1}},{fenrirForm:'wolf',telegraph:{pattern:FENRIR_WOLF[4],x:900,y:580,radius:15,remaining:1,total:1}}]){
   delete e.fenrirGuard;delete e.telegraph;Object.assign(e,state);assert(!trialBossTargetable(e));const cmd=trialAiCommand(g,p,api);const i=['skill','skill1','skill2','skill3'].indexOf(cmd.action);assert.notEqual(cmd.action,'attack');
   if(i>=0)assert(['healBloom','bloomField','springWard','pureDew','bloomBurst','waterLotus','waterShield'].includes(skillAtSlot(p,i).kind));
  }
  Object.assign(e,{fenrirForm:'human',telegraph:null,fenrirGuard:null,cd:999});p.mp=0;for(const a of ['skill','skill1','skill2','skill3'])p.cooldowns[a]=10;p.cooldowns.attack=0;
  const cmd=trialAiCommand(g,p,api);assert(!['skill','skill1','skill2','skill3'].includes(cmd.action));assert(p.mp===0&&p.cooldowns.skill===10);
 }
});
test('danger response uses real movement/dodge and rescue uses existing two second channel',()=>{
 const g=trial('warrior',['mage','flower']),[p,q,r]=g.players,e=g.enemies[0];e.cd=999;q.x=480;q.y=300;e.x=480;e.y=160;
 e.telegraph={x:q.x,y:q.y,radius:75,remaining:.17,total:.9,pattern:FENRIR_WOLF[0]};const cmd=trialAiCommand(g,q,api);assert(cmd.action==='dash'||Math.hypot(cmd.dx,cmd.dy)>.5);
 delete e.telegraph;p.hp=0;p.x=q.x+20;p.y=q.y;r.x=750;r.y=400;
 for(let i=0;i<65;i++)step(g,.05);assert(p.hp>0);assert.equal(p.rescues,1);assert.equal(p.profile.level,60);
});
test('team taunt and threat target existing real players (not a cloned NPC damage path)',()=>{
 const g=trial('mage',['warrior']),[p,q]=g.players,e=g.enemies[0];q.x=e.x;q.y=e.y+80;e.threat={[p.id]:1000};assert.equal(partyThreatTarget(g,e,.05).id,p.id);warriorTaunt(g,q);assert.equal(partyThreatTarget(g,e,.05).id,q.id);e.cd=0;step(g,.05);assert.equal(e.targetId,q.id);
});
test('each of nine links is listed only for matching equipped role builds, and missing skills are reported',()=>{
 for(const [a,b,key] of pairs){const g=trial(a,[b]);for(const p of g.players)kitSetTrial(p,builds[p.job]);const links=trialLinkAvailability(g.players,skillAtSlot);assert(links.some(l=>l.key===key&&l.ready),key);}
 const g=trial('mage',['archer']);assert(trialLinkAvailability(g.players,skillAtSlot).some(l=>l.key==='crystalArrow'&&!l.ready));
});
test('real AI cross-class links trigger through normal engine on hits and fields across both Fenrir phases',()=>{
 for(const [a,b,key] of pairs.filter(x=>!['forestSpring','shieldMoon'].includes(x[2]))){
  const g=trial(a,[b],'challenge');for(const p of g.players){kitSetTrial(p,builds[p.job]);p.trialAI=true;}
  const previous=JSON.stringify(g.players.map(p=>p.profile));let wolf=false;
  seeded(128,()=>{for(let i=0;i<6600&&g.phase==='playing';i++){step(g,.05);if(g.enemies[0]?.fenrirForm==='wolf')wolf=true;}});
  assert.equal(g.phase,'won',key);assert(wolf,key);assert(g.linkCounts?.[key]>0,key);
  assert.equal(JSON.stringify(g.players.map(p=>p.profile)),previous);const summary=trialSummary(g);assert(summary.players.every(p=>p.damage>0));assert(summary.links.some(l=>l.name===PARTY_LINKS[key].name));
 }
});
test('forestSpring: real AI healing triggers existing linked heal on deployed wounded golem',()=>{
 const g=trial('summoner',['flower']),[s,f]=g.players,e=g.enemies[0];kitSetTrial(s,builds.summoner);kitSetTrial(f,builds.flower);
 e.cd=999;s.x=480;s.y=400;f.x=500;f.y=400;
 // Actual player summon/deploy actions. Wound the deployed pet and main in a
 // deterministic test fixture so the conditional support link is exercisable.
 setInput(g,s.id,{action:'skill2',aimX:480,aimY:400});step(g,.05);assert(s.summons.some(p=>p.summonKind==='summonGolem'));
 setInput(g,s.id,{action:'skill3',aimX:480,aimY:400});for(let i=0;i<18;i++)step(g,.05);
 const pet=s.summons.find(p=>p.summonKind==='summonGolem');assert(pet.classDeploy?.until>g.time);pet.hp=Math.floor(pet.maxHp*.4);s.hp=Math.floor(s.maxHp*.5);const hp=pet.hp;
 for(let i=0;i<12&&!(g.linkCounts?.forestSpring);i++)step(g,.05);assert(g.linkCounts?.forestSpring===1);assert(pet.hp>hp);assert(trialSummary(g).players.find(q=>q.job==='flower').healing>0);
});

test('shieldMoon: AI times real guard during actual warning and AI cat consumes it with equipped twin blades',()=>{
 const g=trial('cat',['warrior']),[cat,w]=g.players,e=g.enemies[0];kitSetTrial(cat,builds.cat);kitSetTrial(w,builds.warrior);
 cat.x=480;cat.y=250;w.x=490;w.y=240;e.x=480;e.y=170;e.cd=999;
 e.telegraph={pattern:'月弧狼爪',x:490,y:240,radius:42,remaining:.16,total:1};e.targetId=w.id;
 for(let i=0;i<6;i++)step(g,.05);
 assert(e.partyMarks?.shieldMoon?.owner===w.id,'contact produced a precise guard mark');
 // The cat is controlled by a real player in this fixture; evaluate the AI
 // decision as their next input and execute via the normal engine.
 cat.trialAI=true;cat.cooldowns.skill=cat.cooldowns.skill1=cat.cooldowns.skill2=1;cat.cooldowns.skill3=0;
 for(let i=0;i<12&&!g.linkCounts?.shieldMoon;i++)step(g,.05);
 assert.equal(g.linkCounts?.shieldMoon,1);
});
