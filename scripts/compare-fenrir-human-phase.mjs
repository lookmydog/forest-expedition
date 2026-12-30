// Matched synthetic loadouts; run against baseline and candidate commits.
// Baseline uses the original practice logic with challenge HP; the new round
// uses the revised challenge mechanics. Actual user screenshots are separate.
import {createFenrirBossPreview,step,skillRuntime,actionWait,basicAttackInfo,autoBasicTarget,characterEngineStats,stages} from '../src/engine.mjs';
import {trialSummary,trialBossHp} from '../src/fenrir-party-ai.mjs';
import {fixture} from './balance-harness.mjs';
import {kitSetTrial} from '../src/class-kits.mjs';
const clears=Object.fromEntries(stages.map(s=>[s.id,1]));
const builds={warrior:['break','guard','warriorRally','spin'],mage:['ice','fire','iceWall','lightning'],archer:['triple','snipe','windPierce','trap'],fox:['foxTail','foxSoul','foxDouble','foxOrbit'],cat:['moonStep','moonBurst','moonBlade','moonTwin'],flower:['healBloom','bloomField','bloomBurst','vineBolt'],summoner:['summonWolf','summonBird','summonGolem','dreamDeploy']};
const teams=[
 [['mage',60],['warrior',57]],
 [['mage',60],['flower',19],['warrior',57]],
 [['mage',60],['flower',19],['archer',52]],
 [['mage',60],['fox',32],['cat',28],['warrior',57]],
 [['mage',60],['warrior',57],['archer',52],['summoner',37]],
 [['warrior',60],['mage',60],['archer',60],['flower',60]],
 [['archer',52],['mage',60],['flower',19],['fox',32]],
 [['archer',52],['mage',60],['flower',19],['summoner',37]],
 [['warrior',57],['mage',60],['fox',32],['flower',19]],
 [['warrior',57],['mage',60],['flower',19],['cat',28]]
];
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const results=[];
const highEnd=process.argv.includes('--high-end');
for(const team of teams)for(const seed of [211,971,421])for(const variant of ['revised']){
 Math.random=rng(seed);
 const profiles=team.map(([job,level])=>({job,profile:highEnd?{...fixture(job,level,'fierce'),clears}:{level,clears,upgrades:[3,3,3,3],inventory:[{id:'w',slot:'weapon',name:'測試武器',rarity:3,power:22,rank:3},{id:'a',slot:'armor',name:'測試防具',rarity:3,power:22,rank:3},{id:'x',slot:'accessory',name:'測試飾品',rarity:3,power:22,rank:3}],equipped:{weapon:'w',armor:'a',accessory:'x'}}}));
 const [main,...companions]=profiles,g=createFenrirBossPreview(main.job,main.profile,Math.random,{mode:variant==='baseline'?'practice':'challenge',companions});
 for(const p of g.players){kitSetTrial(p,builds[p.job]);p.trialAI=true;}
 const e=g.enemies[0];g.trialBossHP=e.hp=e.maxHp=trialBossHp('challenge',team.length);g.fenrirIntro=false;
 const stats=g.players.map(p=>({job:p.job,level:p.profile.level,hp:p.maxHp,mp:p.maxMp,baseAttack:characterEngineStats(g,p).attack,attackCd:characterEngineStats(g,p).cd}));
 let wolf=false,targets=new Set(),guardSeconds=0,guardCount=0,lastGuard=false; 
 for(let i=0;i<10000&&g.phase==='playing';i++){step(g,.05);if(e.fenrirForm==='wolf')wolf=true;if(e.targetId)targets.add(e.targetId);if(e.fenrirGuard){guardSeconds+=.05;if(!lastGuard)guardCount++;}lastGuard=!!e.fenrirGuard;}
 const report=trialSummary(g);
 results.push({team:team.map(([j,l])=>j+l).join('+'),n:team.length,seed,variant,highEnd,bossHP:g.trialBossHP,phase:g.phase,time:Math.round(g.time*10)/10,wolf,phase1:report.phase1,phase2:report.phase2,guardSeconds,guardCount,humanHuntCount:e.teamHumanHuntCount||0,reactiveCount:e.fenrirReactiveCount||0,comboBreaks:e.fenrirComboBreakCount||0,taken:report.players.reduce((n,p)=>n+p.taken,0),damage:report.players.reduce((n,p)=>n+p.damage,0),links:report.links,down:g.players.filter(p=>p.hp<=0).length,targets:[...targets],waves:g.trialHuntWaves||0,pressureHits:g.trialHuntHits||0,burstCounters:g.trialBurstCounters||0,stats,players:report.players});
}
console.log(JSON.stringify(results,null,2));
