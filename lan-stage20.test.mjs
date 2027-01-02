import test from 'node:test';
import assert from 'node:assert/strict';
import {createLanFenrirLobby,startLanFenrir,addPlayer,configurePartyCombat,step,stageAvailable,freshProfile,changeLoadout} from './src/engine.mjs';
import {DIFFICULTY_IDS,difficultyKey} from './src/difficulty.mjs';
import {fenrirStageHP,isFenrirOfficial} from './src/fenrir-stage20.mjs';
import {partyPublicState} from './src/party-transport.mjs';
import {resultReport} from './src/ui-flow.mjs';
import {partyRole} from './src/party-coop.mjs';
const eligible=()=>({...freshProfile(),level:40,clears:Object.fromEntries(DIFFICULTY_IDS.map(d=>[difficultyKey('permafrost',d),1]))});
for(const difficulty of DIFFICULTY_IDS)test('LAN-only Fenrir progression '+difficulty,()=>{
 const g=createLanFenrirLobby(difficulty,()=>.5),a=addPlayer(g,'a','fenrir',eligible()),b=addPlayer(g,'b','water',eligible()),c=addPlayer(g,'c','mage',eligible()),d=addPlayer(g,'d','flower',eligible());
 assert.equal(a.job,'fenrir');assert.equal(b.job,'water');assert(!a.profile.fenrirUnlocked);assert(!b.profile.waterUnlocked);assert(!isFenrirOfficial(g));assert.equal(g.wave,0);
 assert(changeLoadout(g,a.id,{type:'classLoadout',skills:['fenrirClaw','fenrirMark','fenrirTornado','fenrirTransform']}));
 for(const p of g.players)for(const tier of DIFFICULTY_IDS.slice(0,DIFFICULTY_IDS.indexOf(difficulty)))p.profile.clears[difficultyKey('fenrir20',tier)]=1;
 assert(!stageAvailable(a.profile,'redsand',difficulty));configurePartyCombat(g);assert(startLanFenrir(g));assert.equal(g.enemies.length,1);assert.equal(g.enemies[0].hp,fenrirStageHP(37200,difficulty));assert(!g.players.some(p=>p.trialAI));
 g.partyLobby=false;g.camp=false;d.disconnected=true;const before=g.players.map(p=>structuredClone(p.profile));g.enemies[0].hp=0;step(g,.05);assert.equal(g.phase,'won');assert.deepEqual(g.lanFenrirClearIds,['a','b','c']);
 for(let i=0;i<3;i++){const p=g.players[i];assert.equal(p.profile.xp,before[i].xp);assert.equal(p.profile.materials,before[i].materials);assert(!p.profile.fenrirPactPending);assert(!p.profile.fenrirUnlocked);assert(!p.profile.waterUnlocked);assert(stageAvailable(p.profile,'redsand',difficulty)=== (difficulty==='normal'||!!p.profile.clears[difficultyKey('redsand',DIFFICULTY_IDS[DIFFICULTY_IDS.indexOf(difficulty)-1])]));
 // On deeper tiers, the previous Stage 21 difficulty must also be cleared.
 if(difficulty!=='normal')p.profile.clears[difficultyKey('redsand',DIFFICULTY_IDS[DIFFICULTY_IDS.indexOf(difficulty)-1])]=1;
 assert(stageAvailable(p.profile,'redsand',difficulty));}
 assert.deepEqual(d.profile,before[3]);const settled=JSON.stringify(g.players.map(p=>p.profile));step(g,.05);assert.equal(JSON.stringify(g.players.map(p=>p.profile)),settled);
 const report=resultReport({phase:'won',profile:a.profile,bossTrial:true,lanBoss:true,lanCredited:true,difficultyName:difficulty});assert(report.notes.includes('不影響單人'));
});
test('locked lobby cannot start; no automatic stage 20 or solo rewards',()=>{
 const g=createLanFenrirLobby('normal'),a=addPlayer(g,'a','warrior',eligible()),b=addPlayer(g,'b','water',freshProfile());assert(!startLanFenrir(g));assert.equal(g.wave,0);assert.equal(g.enemies.length,0);b.profile.clears.permafrost=1;b.disconnected=true;assert(!startLanFenrir(g));b.disconnected=false;assert(startLanFenrir(g));g.partyLobby=false;for(const p of g.players)p.hp=0;g.enemies[0].hp=0;step(g,.05);assert.equal(g.phase,'lost');assert(!a.profile.clears.fenrir20);
});
test('new role public animation state and link attribution visible without private inventory',()=>{
 const g=createLanFenrirLobby(),a=addPlayer(g,'a','fenrir',eligible()),b=addPlayer(g,'b','water',eligible());a.fenrirForm=5;a.fenrirFrozen=.5;a.linkCounts={frostWolf:2};b.waterShield={hp:40,until:4};b.trialLinkAssists={waterConduct:1};const v=partyPublicState(g,'other');assert.equal(v.players[0].fenrirForm,5);assert.equal(v.players[0].fenrirFrozen,.5);assert.equal(v.players[0].linkCounts.frostWolf,2);assert.equal(v.players[1].waterShield.hp,40);assert.equal(v.players[1].trialLinkAssists.waterConduct,1);assert(!v.players.some(p=>p.profile.inventory));
 assert.equal(partyRole('water'),'輔助／輸出');
});
