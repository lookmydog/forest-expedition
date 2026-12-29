// All 15 Bosses x four difficulties x three legal Lv60 builds x two seeds.
// Uses live engine and existing fixed-rule evade controller, not human play.
import {createGame,addPlayer,step,stages,sanitizeProfile} from '../src/engine.mjs';
import {kitIds,kitSetTrial} from '../src/class-kits.mjs';
import {DIFFICULTY_IDS,difficultyKey} from '../src/difficulty.mjs';
import {freshTrainingMetrics} from '../src/training-telemetry.mjs';
import {talentState,talentTrees} from '../src/talents.mjs';
import {seeded,fixture,drive} from './balance-harness.mjs';
// Optional controller uses optional fold only for approach / actual combo,
// and refuses to return into a current telegraph. Both policies are reported.
import {attackContains} from '../src/attack-geometry.mjs';
const tactical=process.argv.includes('--tactical');
import {writeFileSync} from 'node:fs';
const DT=.05,builds=[
 ['狐火折返',['foxOrbit','foxClone','foxCharm','foxRelease']],
 ['妖焰控制',['foxTail','foxSoul','foxBind','foxRelease']],
 ['雙身狐舞',['foxDouble','foxClone','foxTail','foxSoul']]
];
function profile(route,loadout){
 const p=fixture('fox',60,'general',route%2);p.points=59;p.upgrades=[0,0,0,0];p.classExtraRanks=[0,0,0,0];p.talents={};p.classKitJob='fox';p.classLoadout=loadout;
 p.clears=Object.fromEntries(stages.flatMap(s=>DIFFICULTY_IDS.map(d=>[difficultyKey(s.id,d),1])));
 p.foxUnlocked=true;
 for(const kind of loadout){const i=kitIds('fox').indexOf(kind);(i<4?p.upgrades:p.classExtraRanks)[i%4]=3;p.points-=3;}
 for(const i of [route,(route+1)%3,(route+2)%3])for(const n of talentTrees.fox[i].nodes)while(talentState(p,'fox',n.id).canBuy){p.talents[n.id]=(p.talents[n.id]||0)+1;p.points--;}
 return sanitizeProfile(p,'fox');
}
function run(stage,difficulty,route,seed){
 return seeded(seed,()=>{
 const [name,loadout]=builds[route],pr=profile(route,loadout),g=createGame(stage.id,false,true,Math.random,{advanced:true,difficulty});
 g.totalWaves=1;g.training={scenario:'stageBoss',metrics:freshTrainingMetrics()};
 const p=addPlayer(g,'solo','fox',pr);kitSetTrial(p,loadout);step(g,DT);
 if(g.phase!=='playing'||!g.enemies.some(e=>e.kind==='boss'))throw Error('invalid fixture '+stage.id);
 const counts={requests:{},manaLimitedTicks:0};
 let minHp=p.hp;for(let frame=0;frame<1800&&g.phase==='playing'&&p.hp>0;frame++){drive(g,p,'evade',counts,tactical?{allowSkill:(rt,e,d)=>{if(rt.base.kind!=='foxClone')return true;if(p.foxFold)return !!p.foxFold.tailTarget&&!g.enemies.some(q=>q.telegraph&&attackContains(p.foxFold,q.telegraph,8));return p.foxDouble?d>=95:d>=180;}}:undefined);step(g,DT);minHp=Math.min(minHp,p.hp);}
 return {stage:stage.id,difficulty,route:name,seed,phase:g.phase,playerHp:p.hp,minHp,time:g.time,bossHp:g.enemies.filter(e=>e.kind==='boss').reduce((s,e)=>s+e.hp,0),damage:g.training.metrics.byKind,requests:counts.requests};
 });
}
const rows=[];
for(const stage of stages)for(const d of DIFFICULTY_IDS)for(let route=0;route<builds.length;route++)for(const seed of [123,987])rows.push(run(stage,d,route,seed));
const out=process.argv.slice(2).find(a=>!a.startsWith('--'));if(out)writeFileSync(out,JSON.stringify(rows,null,2));
for(const d of DIFFICULTY_IDS){const r=rows.filter(x=>x.difficulty===d);console.log(d,r.length,'clear',r.filter(x=>x.phase==='won').length,'deaths',r.filter(x=>x.playerHp<=0).length,'mean sec',r.reduce((s,x)=>s+x.time,0)/r.length);}
console.log('total',rows.length,'clear',rows.filter(x=>x.phase==='won').length,'deaths',rows.filter(x=>x.playerHp<=0).length);
