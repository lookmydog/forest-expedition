import {extraEvolutionMods} from './builds.mjs';
// UI-only view of actual Warrior 2.0 marks and player windows. The engine
// remains authoritative: this never creates, consumes, or refreshes effects.
import {warriorKitEnabled,warriorLoadout,warriorCounterReady,warriorRallyDefense} from './warrior-kit.mjs';
import {talentValue} from './talents.mjs';
import {skillRuntime} from './engine.mjs';
import {sight} from './dungeon.mjs';
import {roseHitAssist} from './rose-dragon.mjs';

const COMBOS={
 woundBreak:{name:'裂傷接破甲',color:'steel',priority:15,stage:'break'},
 woundSpin:{name:'裂傷連攜',color:'steel',priority:25,stage:'hit'},
 cleave:{name:'裂風斬',color:'steel',priority:30,stage:'hit'},
 riposte:{name:'強化反擊斬',color:'guard',priority:20,stage:'counter'},
 counter:{name:'守護反震',color:'guard',priority:30,stage:'counter'},
 rallyCharge:{name:'戰意領域內突進',color:'gold',priority:10,stage:'charge'},
 rallySpin:{name:'戰意連攜',color:'gold',priority:15,stage:'rally'},
};
export function warriorComboHints(p,g,preferredId=null){
 const out={};if(!warriorKitEnabled(p)||p.hp<=0||g?.phase!=='playing'||g.partyLobby)return out;
 const now=g.time||0,skills=warriorLoadout(p),has=k=>skills.includes(k),talent=k=>talentValue(p,k),candidates={};
 const add=(kind,key,seconds,duration,targetId=null)=>{
  if(!has(kind)||!(seconds>0)||!Number.isFinite(seconds))return;
  (candidates[kind]??=[]).push({key,...COMBOS[key],seconds,fraction:Math.min(1,seconds/Math.max(seconds,duration)),targetId});
 };
 const spinR=has('spin')?skillRuntime(g,p,skills.indexOf('spin')).r:0,breakR=has('break')?skillRuntime(g,p,skills.indexOf('break')).r:0;
 // Break lands at up to 85 from the player then affects its own radius.
 // Spin is centered on the player; a mark outside that radius isn't ready yet.
 for(const e of g.enemies||[]){
  if(e.hp<=0||e.ritual||e.ritualAnchor||e.awakenTime>0||e.warriorWoundOwner!==p.id||!(e.warriorWoundUntil>now)||!sight(p.x,p.y,e.x,e.y,g.walls||[]))continue;
  const time=e.warriorWoundUntil-now,duration=4+talent('w_kit_bleed')+(extraEvolutionMods(p,'warriorRend').markTime||0),distance=Math.hypot(p.x-e.x,p.y-e.y),assist=roseHitAssist(g.stage,e);
  if(has('spin')&&(!e.warriorWoundBroken||!(e.armor>0))&&distance<breakR+85+assist)add('break','woundBreak',time,duration,e.id);
  if(e.warriorWoundBroken&&e.armor>0&&distance<spinR+assist)
   add('spin',talent('w_kit_blade')?'cleave':'woundSpin',Math.min(time,e.armor),duration,e.id);
 }
 if(warriorCounterReady(p,now))
  add('warriorRiposte',talent('w_kit_guardian')?'counter':'riposte',p.warriorCounterUntil-now,4+talent('w_kit_bash')+(extraEvolutionMods(p,'warriorBash').counterTime||0));
 if(warriorRallyDefense(p)>0&&has('spin')){
  const left=p.warriorRally.ttl;
  if((talent('w_kit_rallyward')||talent('w_kit_vanguard'))&&!(p.warriorRallyComboUntil>now))
   add('charge','rallyCharge',left,4+(has('warriorRally')?skillRuntime(g,p,skills.indexOf('warriorRally')).up.guardBonus:0)+(extraEvolutionMods(p,'warriorRally').duration||0));
  if(talent('w_kit_vanguard')&&p.warriorRallyComboUntil>now)add('spin','rallySpin',Math.min(left,p.warriorRallyComboUntil-now),3);
 }
 for(const [kind,list] of Object.entries(candidates)){
  list.sort((a,b)=>Number(preferredId!=null&&b.targetId===preferredId)-Number(preferredId!=null&&a.targetId===preferredId)||b.priority-a.priority||b.seconds-a.seconds);
  const best=list[0];out[kind]={...best,also:[...new Set(list.filter(x=>x.key!==best.key).map(x=>x.name))]};
 }
 return out;
}
