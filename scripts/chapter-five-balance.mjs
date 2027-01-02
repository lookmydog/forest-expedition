import {createGame,addPlayer,step,setInput,actionWait,stages,sanitizeProfile} from '../src/engine.mjs';
import {CHAPTER_FIVE_STAGES} from '../src/chapter-five.mjs';
import {attackContains,attackZones} from '../src/attack-geometry.mjs';
import {DIFFICULTY_IDS,difficultyKey} from '../src/difficulty.mjs';
import {fixture,drive,seeded,JOBS} from './balance-harness.mjs';
import fs from 'node:fs';
const dt=.05,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function c5Control(g,p,policy,counts,preview=false){
 if(p.hp<=0)return;
 if(p.hp/p.maxHp<.38&&p.potions>0){setInput(g,p.id,{action:'potion',dx:0,dy:0});return;}
 const eye=g.enemies.find(e=>e.c7Field?.kind==='eye')?.c7Field;
 if(eye){const q=eye.current[0],dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy);if(len>45){setInput(g,p.id,{dx:dx/len,dy:dy/len});return;}}
 const hazards=g.enemies.flatMap(e=>[
  ...(e.telegraph?.c5&&!e.telegraph.c7Harmless&&e.telegraph.remaining<=((e.telegraph.safeAngle!==undefined||e.telegraph.safeMove||e.telegraph.pattern==='光影交替')?9:.68)?attackZones(e.telegraph):[]),
  ...(e.c5Rotate?.current||[]),
  ...(e.c7Field?.current||[]),
  ...(e.c7Physical?.warnings||[]),...(e.c7Physical?.current||[]),
  ...(e.c5Pools||[]),
  ...(e.c8Lava||[]).map(q=>({...q,radius:33})),
  ...(e.c5Shots||[]).map(s=>({...s,radius:s.radius+10})),
  ...(e.c5MobCast?.elapsed>e.c5MobCast?.total*.5?attackZones(e.c5MobCast.q):[])
 ]);
 if(hazards.some(z=>attackContains(p,z,6))){
  let goal=null,best=Infinity;
  // Find a reachable location in the actual arena, not a fabricated safe zone.
  for(let r=24;r<=650;r+=24){for(let i=0;i<36;i++){let a=i/36*Math.PI*2,x=p.x+r*Math.cos(a),y=p.y+r*Math.sin(a);if(x<40||x>920||y<42||y>598)continue;const q={x,y};if(hazards.some(z=>attackContains(q,z,11)))continue;const score=dist(p,q);if(score<best){best=score;goal=q;}}if(goal)break;}
  if(goal){const d=dist(p,goal)||1;const dash=policy==='evade'&&d>85&&actionWait(g,p,'dash')<=dt;
   setInput(g,p.id,{dx:(goal.x-p.x)/d,dy:(goal.y-p.y)/d,...(dash?{action:'dash'}:{})});return;
  }
 }
 if(preview){setInput(g,p.id,{dx:0,dy:0});return;}
 drive(g,p,'rotation',counts);
}
export function trial(stage,job,build,rune,seed,policy,difficulty='normal',limit=240){
 return seeded(seed,()=>{
  let pr=fixture(job,60,'regular',seed%2);if(build==='low'){for(const i of pr.inventory){i.rarity=1;i.rank=1;delete i.relic;}pr.cardSlots={};pr=sanitizeProfile(pr,job);}
  for(const s of [...stages,{id:'fenrir20'}])for(const d of DIFFICULTY_IDS)pr.clears[difficultyKey(s.id,d)]=1;
  if(rune!=='none'){pr.elementRuneProgress=['light','dark'].includes(rune)?{stage31:true,stage32:true,choice31:rune}:['ice','lightning'].includes(rune)?{stage26:true,stage27:true,choice26:rune}:{stage21:true,stage22:true,choice:rune};pr.inventory.find(i=>i.slot==='weapon').elementRune=rune;}
  const g=createGame(stage,difficulty!=='normal',true,Math.random,{advanced:true,difficulty});g.totalWaves=1;g.chapter4DevPreview=true;const p=addPlayer(g,'solo',job,pr);step(g,dt);
  const boss=g.enemies.find(e=>e.kind==='boss');let phase2=false;const counts={requests:{},manaLimitedTicks:0};let tick=0;
  for(;tick<Math.round(limit/dt)&&g.phase==='playing';tick++){c5Control(g,p,policy,counts);step(g,dt);phase2||=boss.c5Form===2;}
  const seconds=+g.time.toFixed(1);
  // Finish real movement to the exit. A one-tick teleport can be moved
  // off the portal by the last active dodge, giving a false passage failure.
  for(let i=0;i<240&&g.phase==='passage'&&g.portal?.kind==='victory'&&boss.hp<=0;i++){
   const dx=g.portal.x-p.x,dy=g.portal.y-p.y,len=Math.hypot(dx,dy)||1;
   setInput(g,p.id,{dx:dx/len,dy:dy/len});step(g,dt);
  }
  return {stage,job,build,rune,seed,policy,difficulty,outcome:g.phase,seconds,hp:p.hp,bossHp:boss.hp,phase2};
 });
}
if(process.argv[1]?.endsWith('chapter-five-balance.mjs')){
 const rows=[],full=process.argv.includes('--full'),seeds=full?[128,129,130]:[128],policies=full?['walk','evade']:['evade'];
 for(const stage of CHAPTER_FIVE_STAGES)for(const job of JOBS)for(const build of ['low','regular'])for(const rune of ['none','fire','earth'])for(const seed of seeds)for(const policy of policies){rows.push(trial(stage.id,job,build,rune,seed,policy));}
 const out=process.argv[2]||'chapter-five-balance.json';fs.writeFileSync(out,JSON.stringify(rows,null,2));console.log('total',rows.length,'wins',rows.filter(r=>r.outcome==='won').length);for(const s of CHAPTER_FIVE_STAGES)for(const b of ['low','regular']){const a=rows.filter(r=>r.stage===s.id&&r.build===b),w=a.filter(r=>r.outcome==='won');console.log(s.id,b,w.length+'/'+a.length,Math.round(w.reduce((x,r)=>x+r.seconds,0)/Math.max(1,w.length)), 'failures',a.filter(r=>r.outcome!=='won').map(r=>r.job+':'+r.rune+':'+r.outcome).join(','));}
}
