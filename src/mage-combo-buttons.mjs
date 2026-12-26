import {extraEvolutionMods} from './builds.mjs';
// Read-only view of authoritative combat state. Never cast, reserve a target,
// change a cooldown, consume a mark or alter the simulation from HUD code.
import {kitEnabled,kitLoadout} from './class-kits.mjs';
import {talentValue} from './talents.mjs';
import {MAGE_FUSION} from './mage-fusion.mjs';
import {sight} from './dungeon.mjs';

const GATE_SKILLS=new Set(['fire','ice','lightning','magmaMark','iceWall','blindMist']);
const COMBO={
 ignition:{name:'熔印引爆',color:'fire',priority:30},phoenix:{name:'鳳凰爆炎',color:'fire',priority:31},
 frostFlame:{name:'霜炎裂變',color:'steam',priority:20},iceLightning:{name:'冰雷連攜',color:'ice',priority:20},
 storm:{name:'霜雷風暴',color:'ice',priority:30},starGate:{name:'星門',color:'star',priority:10},
};
export function mageComboHints(player,state,preferredId=null){
 const out={};
 if(player?.job!=='mage'||!kitEnabled(player)||player.hp<=0||state?.phase!=='playing'||state.partyLobby)return out;
 const now=state.time||0,skills=kitLoadout(player),has=k=>skills.includes(k),talent=k=>talentValue(player,k);
 const enemies=(state.enemies||[]).filter(e=>e.hp>0&&!e.ritual&&!e.ritualAnchor&&!(e.awakenTime>0)&&sight(player.x,player.y,e.x,e.y,state.walls||[]));
 const candidates={};
 const add=(kind,key,seconds,duration,id=null,stage='hit')=>{
  if(!has(kind)||!(seconds>0)||!Number.isFinite(seconds))return;
  (candidates[kind]??=[]).push({key,...COMBO[key],seconds,fraction:Math.min(1,seconds/Math.max(seconds,duration)),targetId:id,stage});
 };
 for(const e of enemies){
  const marks=e.kitMarks?.[player.id]||{},mag=(marks.magma||0)-now,ice=(marks.fusionIce||0)-now,wall=(marks.iceWall||0)-now,
   // Practice-room stationary dummies have an internal 999999s freeze
   // sentinel before any skill; it is not a player combo-preparation window.
   frozen=e.trainingDummy&&e.frozen>30?0:Math.max(0,e.frozen||0),freezeWindow=(player.profile?.specialty==='storm'?3.5:2.5)+talent('m_ice')+talent('m_chill');
  // Exactly match ignition's precedence on each target. A different monster's
  // mark does not suppress a valid frost/flame opportunity on this monster.
  if(mag>0)add('fire',talent('m_kit_phoenix')?'phoenix':'ignition',mag,4+.5*talent('m_kit_mark')+(extraEvolutionMods(player,'magmaMark').markTime||0),e.id);
  else if(state.mageFusion!==false&&e.kind!=='boss'&&!player.procs?.frostFlame&&has('ice')&&frozen>0&&ice>0)
   add('fire','frostFlame',Math.min(ice,frozen),MAGE_FUSION.frostFlame.window,e.id);
  if(frozen>0){
   // Normal ice-lightning also works with another role's actual freeze in LAN.
   if(wall>0&&talent('m_kit_storm')&&!player.procs?.kitStorm)add('lightning','storm',Math.min(frozen,wall),Math.min(4,freezeWindow),e.id);
   else add('lightning','iceLightning',frozen,freezeWindow,e.id);
  }
 }
 if(talent('m_kit_gate')){
  add('starShift','starGate',(player.kitTimes?.guard||0)-now,4,null,'shift');
  if(enemies.length)for(const kind of skills)if(GATE_SKILLS.has(kind))add(kind,'starGate',(player.kitTimes?.starGate||0)-now,4,null);
 }
 // In auto aim prefer a valid combo on the actual aimed target; otherwise
 // show a field opportunity, not a guarantee of where the next cast will hit.
 for(const [kind,list] of Object.entries(candidates)){
  list.sort((a,b)=>Number(preferredId!=null&&b.targetId===preferredId)-Number(preferredId!=null&&a.targetId===preferredId)||b.priority-a.priority||b.seconds-a.seconds);
  const best=list[0],also=[...new Set(list.filter(x=>x.key!==best.key).map(x=>x.name))];
  out[kind]={...best,also};
 }
 return out;
}
