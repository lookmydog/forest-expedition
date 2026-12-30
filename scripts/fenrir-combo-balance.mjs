import {createFenrirBossPreview,step,stages} from '../src/engine.mjs';
import {kitSetTrial} from '../src/class-kits.mjs';
import {seeded} from './balance-harness.mjs';
import {PARTY_LINKS} from '../src/party-links.mjs';
const base={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1])),upgrades:[3,2,1,0],materials:155,foxUnlocked:true,catUnlocked:true,flowerUnlocked:true,summonerUnlocked:true,fenrirUnlocked:true};
const builds={fenrir:['fenrirMark','fenrirClaw','fenrirBite','fenrirPounce'],mage:['ice','fire','iceWall','lightning'],archer:['triple','snipe','windPierce','trap'],flower:['healBloom','bloomField','bloomBurst','vineBolt']};
const results=[];
for(const jobs of [['fenrir','mage'],['fenrir','archer'],['fenrir','mage','archer','flower']])for(const seed of [128,129,130,131])for(const enabled of [false,true]){
 const g=createFenrirBossPreview(jobs[0],base,()=>.31,{mode:'challenge',companions:jobs.slice(1).map(job=>({job,profile:base}))});g.fenrirIntro=false;
 for(const p of g.players){kitSetTrial(p,builds[p.job]);p.trialAI=true;}
 if(!enabled)g.linkCooldowns={frostWolf:1e8,huntArrow:1e8};
 seeded(seed,()=>{for(let i=0;i<6600&&g.phase==='playing';i++)step(g,.05);});
 results.push({jobs:jobs.join('+'),seed,enabled,phase:g.phase,seconds:+g.time.toFixed(1),deaths:g.players.filter(p=>p.hp<=0).length,links:(g.linkCounts?.frostWolf||0)+(g.linkCounts?.huntArrow||0)});
}
console.log(JSON.stringify(results,null,2));
for(const jobs of [...new Set(results.map(x=>x.jobs))]){
 const a=results.filter(x=>x.jobs===jobs&&!x.enabled),b=results.filter(x=>x.jobs===jobs&&x.enabled),avg=v=>v.reduce((s,x)=>s+x.seconds,0)/v.length;
 console.log(jobs,'seconds',avg(a).toFixed(1),'->',avg(b).toFixed(1),'clears',a.filter(x=>x.phase==='won').length,'->',b.filter(x=>x.phase==='won').length,'links',b.reduce((s,x)=>s+x.links,0));
}
