import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,changeLoadout,freshProfile,sanitizeProfile,skillPointLedger,reconcileSkillPoints,xpNeed} from './src/engine.mjs';
import {talentSpent,talentTrees} from './src/talents.mjs';
import {kitExtraSpent,kitIds,classHasKit} from './src/class-kits.mjs';
import {capturePreset,applyPreset} from './src/build-presets.mjs';
import {makeBackup,parseBackup,restoreBackup,profileKey,jobs} from './src/save.mjs';
import {makeRunCheckpoint,parseRunCheckpoint,restoreRunCheckpoint,readRunCheckpoint,writeRunCheckpoint,RUN_CHECKPOINT_KEY} from './src/run-checkpoint.mjs';
const roster=[...jobs,'fenrir'],clears={forest:1,marsh:1,ruins:1,temple:1};
const profile=(level=60)=>({...freshProfile(),level,points:level-1,clears});
const ledger=(p,j)=>skillPointLedger(p,j);
const invariant=(p,j)=>{const l=ledger(p,j);assert.equal(p.points,l.free);assert.equal(p.points+l.skill+l.talent,l.earned);assert(p.points>=0&&p.points<=59);};
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const camp=(job,pr)=>{const g=createGame('forest',false,true,()=>.2,{fenrirLab:job==='fenrir'});g.camp=true;return {g,p:addPlayer(g,'solo',job,pr)}};
const allocate=(g,p,cmd)=>{assert(changeLoadout(g,p.id,cmd),JSON.stringify(cmd));invariant(p.profile,p.job);};
const mageAllocated={...profile(),points:0,upgrades:[3,3,3,0],classKitJob:'mage',classExtraRanks:[3,0,0,0],
 talents:{m_fire:3,m_blast:2,m_inferno:2,m_ignite:3,m_flamekill:3,m_flare:3,m_phoenix:3,m_ice:3,m_storm:2,m_chain:2,m_chill:3,m_shatter:3,m_coldshock:3,m_blizzard:3,m_kit_mark:2,m_kit_flare:2,m_kit_phoenix:1,m_kit_wall:2,m_kit_conduct:2}};
test('reported missing points recover only the exact earned unallocated budget',()=>{
 const cases=[
  ['mage',{...profile(),points:47,upgrades:[0,0,0,0],classKitJob:'mage',classExtraRanks:[0,0,0,0],talents:{}},59],
  ['warrior',{...profile(53),points:8,upgrades:[3,3,3,0],warriorExtraRanks:[3,0,0,0],talents:{w_edge:3,w_whirl:2,w_breaker:2,w_rend:3,w_sunder:3,w_follow:3,w_swordstorm:3,w_kit_bleed:2,w_kit_wound:2,w_kit_blade:1}},16],
  ['fox',{...profile(29),points:8,upgrades:[3,3,3,0],talents:{f_bolt:3,f_fire:2,f_blast:2,f_extraorb:1}},11]
 ];
 for(const [j,raw,want] of cases){
  raw.inventory=[{id:'gear1',slot:'weapon',rarity:3,rank:5}];raw.equipped={weapon:'gear1'};raw.wins=42;raw.kills=1000;raw.materials=123;raw.specialty='none';raw.xp=10;
  const legacy=sanitizeProfile(raw,j,{legacyPointLedger:true}),fixed=sanitizeProfile(raw,j);assert.equal(legacy.points,raw.points);assert.equal(fixed.points,want);invariant(fixed,j);
  assert.deepEqual({...fixed,points:legacy.points},legacy,'only free points changed in valid damaged record');
  for(let n=0;n<5;n++)assert.deepEqual(sanitizeProfile(fixed,j),fixed,'no repeated bonus');
  const copy=parseBackup(makeBackup({[j]:raw},123)).profiles[j];assert.deepEqual(copy,fixed);
 }
});
test('valid ranks survive inflated or missing cached free points; malformed overallocations are capped',()=>{
 for(const j of roster)for(const level of [1,2,4,5,15,29,45,60,70]){
  const p={...profile(level),points:999,upgrades:[999,3,3,3]};
  if(j==='warrior')p.warriorExtraRanks=[3,3,3,3];
  else if(classHasKit(j)){p.classKitJob=j;p.classExtraRanks=[3,3,3,3];}
  p.talents=Object.fromEntries((talentTrees[j]||[]).flatMap(b=>b.nodes.map(n=>[n.id,n.max])));
  const fixed=sanitizeProfile(p,j);invariant(fixed,j);assert.deepEqual(sanitizeProfile(fixed,j),fixed);
 }
 const valid=sanitizeProfile(mageAllocated,'mage');
 for(const points of [0,47,59,999,-15])assert.deepEqual(sanitizeProfile({...mageAllocated,points},'mage'),valid);
 assert.equal(talentSpent(valid,'mage'),47);assert.equal(kitExtraSpent(valid),3);
 const orphan=sanitizeProfile({...profile(10),points:0,talents:{m_phoenix:3,w_edge:3}},'mage');assert.deepEqual(orphan.talents,{});assert.equal(orphan.points,9);
});
test('reset order, upgrade, level up and repeated preset application conserve the same budget',()=>{
 for(const order of [['talentReset','classSkillReset'],['classSkillReset','talentReset']]){
  const {g,p}=camp('mage',mageAllocated),preset=capturePreset(p.profile,'mage');
  invariant(p.profile,'mage');
  for(const type of order)allocate(g,p,{type});assert.equal(p.profile.points,59);
  assert(!changeLoadout(g,p.id,{type:'talentReset'}));assert(!changeLoadout(g,p.id,{type:'classSkillReset'}));assert.equal(p.profile.points,59);
  p.profile.points=47; // stale cached counter cannot reduce a preset's earned budget
  for(let n=0;n<5;n++){const r=applyPreset(p.profile,'mage',preset);assert(r.ok,r.reason);p.profile=r.profile;invariant(p.profile,'mage');assert.equal(p.profile.points,0);}
  for(const type of order)allocate(g,p,{type});assert.equal(p.profile.points,59);
  for(let i=0;i<3;i++){allocate(g,p,{type:'upgrade',index:0});allocate(g,p,{type:'classUpgrade',index:4});}assert.equal(p.profile.points,53);
  allocate(g,p,{type:'talent',id:'m_fire'});assert.equal(p.profile.points,52);
 }
 const g=createGame('forest',false,true),p=addPlayer(g,'p','mage',{...profile(29),points:1,xp:xpNeed(29)-1});step(g,.05);g.enemies[0].hp=0;step(g,.05);assert.equal(p.profile.level,30);invariant(p.profile,'mage');assert.equal(p.profile.points,29);
});
test('repairing an active v1 checkpoint does not invalidate the old identity or allow a newer profile to roll back',()=>{
 const g=createGame('forest',false,true),p=addPlayer(g,'solo','mage',profile());step(g,.05);p.profile.points=47;
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0');};
 const legacy=hash(JSON.stringify(sanitizeProfile(p.profile,'mage',{legacyPointLedger:true})));
 const payload=JSON.stringify({version:1,at:123,owner:'old',job:'mage',base:legacy,target:legacy,state:g});
 const raw=JSON.stringify({checksum:hash(payload),payload}),st=store();st.setItem(profileKey('mage'),JSON.stringify(p.profile));st.setItem(RUN_CHECKPOINT_KEY,raw);
 const record=parseRunCheckpoint(raw);assert.equal(record.state.players[0].profile.points,47);assert.equal(readRunCheckpoint(st).status,'ready');
 const restored=restoreRunCheckpoint(record);assert.equal(restored.players[0].profile.points,59);assert.deepEqual(restored.enemies,g.enemies);assert.deepEqual(restored.players[0].cooldowns,g.players[0].cooldowns);
 // Already repaired profile remains ready against an old target stamp.
 st.setItem(profileKey('mage'),JSON.stringify(restored.players[0].profile));assert.equal(readRunCheckpoint(st).status,'ready');
 const newer=structuredClone(restored.players[0].profile);newer.materials+=1;st.setItem(profileKey('mage'),JSON.stringify(newer));assert.equal(readRunCheckpoint(st).status,'stale');
 st.setItem(profileKey('mage'),JSON.stringify(restored.players[0].profile));assert(writeRunCheckpoint(st,restored,'new',{claim:true}).ok);assert.equal(readRunCheckpoint(st).status,'ready');
});
test('skill ledger correction preserves unrelated profile fields and canonicalizes restored raw backups',()=>{
 const p={...profile(),points:47,materials:32};const clone=structuredClone(p);assert.equal(reconcileSkillPoints(p,'mage'),59);assert.deepEqual(p,{...clone,points:59});
 const raw=makeBackup({mage:{...profile(),points:47}},123),s=store();restoreBackup(s,raw);assert.equal(JSON.parse(s.getItem(profileKey('mage'))).points,59);
});
