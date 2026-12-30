import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
if(!process.argv[2])throw Error('Usage: node scripts/fenrir-tornado-balance.mjs /path/to/PR125-checkout');
const root=fileURLToPath(new URL('..',import.meta.url));
const load=async dir=>{
 const i=p=>import(pathToFileURL(dir+'/'+p));
 const [e,h,t,k,tele]=await Promise.all([i('src/engine.mjs'),i('scripts/balance-harness.mjs'),i('src/training-room.mjs'),i('src/class-kits.mjs'),i('src/training-telemetry.mjs')]);
 const job='fenrir',slot=k.kitIds(job)[5],slots=['fenrirClaw','fenrirPounce','fenrirBite',slot];
 function run(seed,build,scenario,diff){
  return h.seeded(seed,()=>{
   const profile=h.fixture(job,60,build);for(const s of e.stages)for(const diff of ['normal','hard','nightmare','abyss'])profile.clears[diff==='normal'?s.id:s.id+':'+diff]=1;let g;
   if(['single','dummy'].includes(scenario)){
    g=t.createTrainingGame(job,'dummy',profile,slots);if(scenario==='single')g.enemies=g.enemies.slice(0,1);else for(const [i,a] of g.enemies.entries()){a.x=480+(i-1)*18;a.y=338;}
    for(const a of g.enemies){a.hp=1e7;a.maxHp=1e7;}
   }else {
    g=e.createGame(scenario,false,true,Math.random,{advanced:true,difficulty:diff});
    g.totalWaves=1;g.training={scenario:'stageBoss',metrics:tele.freshTrainingMetrics()};const p=e.addPlayer(g,'solo',job,profile);k.kitSetTrial(p,slots);e.step(g,.05);
   }
   const p=g.players[0],c={requests:{},manaLimitedTicks:0};let ticks=0;
   for(let n=0;n<(diff?2400:1200)&&g.phase==='playing';n++){h.drive(g,p,diff?'evade':'rotation',c);e.step(g,.05);ticks++;}
   const z=tele.trainingSummary(g);return {outcome:g.phase,hp:p.hp,ticks,dps:z.totalDamage/Math.max(.05,ticks*.05),skill:z.byKind[slot]||0,total:z.totalDamage,casts:c.requests.skill3||0};
  });
 }
 return {slot,run};
};
const A=await load(resolve(process.argv[2])),B=await load(root);
const rows=[];
for(const build of ['naked','regular'])for(const scenario of ['single','dummy'])for(const seed of [311,701,991])rows.push({scenario,build,seed,old:A.run(seed,build,scenario),new:B.run(seed,build,scenario)});
for(const scenario of ['frostwood','glacier','blizzard','permafrost'])for(const diff of ['normal','hard','nightmare','abyss'])rows.push({scenario,diff,old:A.run(311,'normal',scenario,diff),new:B.run(311,'normal',scenario,diff)});
for(const s of ['single','dummy']){const r=rows.filter(z=>z.scenario===s),mean=k=>r.reduce((a,b)=>a+b[k].dps,0)/r.length;console.log(s,mean('old'),mean('new'),(mean('new')/mean('old')-1)*100)}
const boss=rows.filter(x=>x.diff);console.log('boss clears',boss.filter(x=>x.old.outcome==='won').length,boss.filter(x=>x.new.outcome==='won').length,'/',boss.length);
console.log('new boss outcomes',boss.map(x=>[x.scenario,x.diff,x.new.outcome,x.new.hp,x.new.ticks*.05]));
console.log(JSON.stringify(rows));
