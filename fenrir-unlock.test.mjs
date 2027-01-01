import test from 'node:test';
import assert from 'node:assert/strict';
import {freshProfile,sanitizeProfile,withRosterUnlocks,createGame,addPlayer} from './src/engine.mjs';
import {fenrirPactEligible,beginFenrirPact,completeFenrirPact,fenrirIsUnlocked,fenrirPactPending,FENRIR_VICTORY_DIALOGUE} from './src/fenrir-unlock.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
const clear={...freshProfile(),clears:{permafrost:1,fenrir20:1}};
const win={fenrirBossPreview:true,fenrirOfficial:true,difficulty:'normal',phase:'won',players:[{hp:20}]};
test('chapter four victory only, not practice and not fixture',()=>{
 assert.equal(fenrirPactEligible(win,clear),true);
 for(const g of [{...win,fenrirDevFixture:true},{...win,phase:'lost'},{...win,party:true,trialMode:'practice'},{...win,players:[{hp:0}]}])assert.equal(fenrirPactEligible(g,clear),false);
 assert.equal(fenrirPactEligible(win,freshProfile()),false);
 assert.equal(fenrirPactEligible({...win,party:true,trialMode:'challenge'},clear),false);
 assert.equal(fenrirPactEligible({...win,fenrirOfficial:false},clear),false);
});
test('pact persists pending, is claimed once and shares roster',()=>{
 const pending=beginFenrirPact(win,clear,{warrior:clear});assert.ok(pending.fenrirPactPending);assert.equal(fenrirIsUnlocked({warrior:pending}),false);
 const p=sanitizeProfile(pending,'warrior');assert.ok(fenrirPactPending({warrior:p}));
 const claimed=completeFenrirPact(p,{warrior:p});assert.ok(claimed.fenrirUnlocked);assert.equal(claimed.fenrirPactPending,false);
 assert.equal(completeFenrirPact(claimed,{warrior:claimed}),null);
 assert.equal(beginFenrirPact(win,clear,{warrior:claimed}),null);
 assert.equal(withRosterUnlocks(freshProfile(),{warrior:claimed}).fenrirUnlocked,true);
 assert.equal(FENRIR_VICTORY_DIALOGUE.length,2);
 const imported=parseBackup(makeBackup({warrior:claimed,fenrir:{...freshProfile(),level:10}}));assert.equal(imported.version,8);assert.equal(imported.profiles.fenrir.level,10);assert.ok(imported.profiles.warrior.fenrirUnlocked);
});
test('engine rejects locked player outside lab but permits unlocked player',()=>{
 let g=createGame('forest',false,true);assert.equal(addPlayer(g,'a','fenrir',freshProfile()).job,'warrior');
 g=createGame('forest',false,true);assert.equal(addPlayer(g,'a','fenrir',{...freshProfile(),fenrirUnlocked:true}).job,'fenrir');
});
import {skillPreviewArena,tickSkillPreview} from './src/skill-guide.mjs';
import {skillCatalog,skillAtSlot,skillRuntime,step,setInput,changeLoadout} from './src/engine.mjs';
import {kitLearned,kitSetTrial} from './src/class-kits.mjs';
import {evolutionOptions} from './src/builds.mjs';
import {readFileSync} from 'node:fs';
test('all eight Fenrir casts use actual engine and proper form resources, with dedicated existing art',()=>{
 const catalog=skillCatalog('fenrir');assert.equal(catalog.length,8);assert.equal(evolutionOptions('fenrir').flat().length,16);
 for(const [i,s] of catalog.entries()){
  const d=skillPreviewArena('fenrir',i);let effect=false,transform=false;
  for(let n=0;n<90;n++){tickSkillPreview(d,.05);effect||=d.g.fx.some(f=>f.kind===s.kind);transform||=d.p.fenrirForm>0;}
  assert(d.started,s.kind);if(i===3)assert(transform);else assert(d.e.hp<d.e.maxHp,s.kind+' actual HP change');
  if(![1,3].includes(i))assert(effect,s.kind+' actual effect event');
  assert(kitLearned({level:60},'fenrir',s.kind));
 }
 for(const name of ['human-atlas','wolf-atlas','claw-vfx','skill-0','skill-1','skill-2','skill-3'])assert(readFileSync(new URL('./public/art/fenrir-player/'+name+'.webp',import.meta.url)).length>1000);
});
test('extra skills earn level gates, rearrange only valid unlocked identities, and evolution works',()=>{
 const g=createGame('forest',false,true);g.camp=true;const p=addPlayer(g,'p','fenrir',{...freshProfile(),level:60,fenrirUnlocked:true});
 assert(!kitLearned({level:13},'fenrir','fenrirFang'));assert(kitLearned({level:14},'fenrir','fenrirFang'));
 kitSetTrial(p,['fenrirFang','fenrirTornado','fenrirMark','fenrirSweep']);
 for(let i=0;i<4;i++){const evo=evolutionOptions('fenrir')[i+4][0];assert(changeLoadout(g,p.id,{type:'evolution',index:i+4,evolution:evo.id}));assert.equal(skillRuntime(g,p,i).evo.id,evo.id);}
});
test('v6 restore retains a previously unlocked Fenrir profile',async()=>{
 const {jobs,restoreBackup,profileKey}=await import('./src/save.mjs');
 const payload={version:6,date:1,profiles:Object.fromEntries(jobs.filter(j=>j!=='fenrir').map(j=>[j,{level:1}]))};let h=2166136261;for(const c of JSON.stringify(payload)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
 const raw=JSON.stringify({app:'forest-expedition',checksum:(h>>>0).toString(16).padStart(8,'0'),payload});
 const old=JSON.stringify({...freshProfile(),level:36,fenrirUnlocked:true,fenrirPactSeen:true});
 const data=new Map([[profileKey('fenrir'),old]]),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 restoreBackup(storage,raw);assert.equal(storage.getItem(profileKey('fenrir')),old);
});
