// Deterministic synthetic Lv60 builds. AI controls all slots only for the
// benchmark; ordinary gameplay never sets trialAI on the human.
import {createFenrirBossPreview,step,setInput,skillRuntime,actionWait,basicAttackInfo,autoBasicTarget,stages} from '../src/engine.mjs';
import {trialAiCommand,trialSummary} from '../src/fenrir-party-ai.mjs';
import {kitSetTrial} from '../src/class-kits.mjs';
const profiles={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1])),upgrades:[3,2,1,0]};
const builds={warrior:['break','guard','warriorRally','spin'],mage:['ice','fire','iceWall','lightning'],archer:['triple','snipe','windPierce','trap'],fox:['foxTail','foxSoul','foxDouble','foxOrbit'],cat:['moonStep','moonBurst','moonBlade','moonTwin'],flower:['healBloom','bloomField','bloomBurst','vineBolt'],summoner:['summonWolf','summonBird','summonGolem','dreamDeploy']};
const tuples=[['warrior'],['mage'],['archer'],['warrior','archer'],['mage','cat'],['fox','mage'],['flower','warrior'],['archer','summoner'],['summoner','flower'],['cat','fox'],['mage','archer'],['warrior','cat'],['warrior','mage','cat'],['archer','summoner','flower'],['warrior','archer','mage','flower'],['cat','fox','mage','summoner']];
const api={wait:actionWait,runtime:skillRuntime,reach:basicAttackInfo,basicTarget:autoBasicTarget};
const rand=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let results=[];for(const team of tuples){for(const mode of ['practice','challenge']){for(const seed of [211,971]){
 Math.random=rand(seed);
 const [job,...companions]=team,g=createFenrirBossPreview(job,profiles,Math.random,{mode,companions:companions.map(job=>({job,profile:profiles}))});
 for(const p of g.players){kitSetTrial(p,builds[p.job]);p.trialAI=true;}
 g.fenrirIntro=false;let wolf=false,next=0;
 for(let i=0;i<9000&&g.phase==='playing';i++){
  if(team.length===1&&g.time>=next){setInput(g,'solo',trialAiCommand(g,g.players[0],api));next=g.time+.13;}
  step(g,.05);if(g.enemies[0]?.fenrirForm==='wolf')wolf=true;
 }
 const s=trialSummary(g);results.push({team:team.join('+'),n:team.length,mode,seed,phase:g.phase,time:Math.round(g.time*10)/10,wolf,hp:g.enemies[0]?.hp??0,bossHP:s.bossHP,damage:s.players.reduce((n,p)=>n+p.damage,0),taken:s.players.reduce((n,p)=>n+p.taken,0),links:s.links,down:g.players.filter(p=>p.hp<=0).length});
}}}
console.log(JSON.stringify(results,null,2));
