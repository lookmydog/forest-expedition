import {kitEnabled,kitLoadout} from './class-kits.mjs';
import {skillRuntime} from './engine.mjs';
import {wolfForm,fenrirBleeding} from './fenrir.mjs';
import {sight} from './dungeon.mjs';
import {roseHitAssist} from './rose-dragon.mjs';
import {fenrirBossHidden,fenrirGuardActive,fenrirReactiveDodging} from './fenrir-boss.mjs';
import {chapter4Hidden} from './chapter-four-boss.mjs';
import {evaluatePartyLink,PARTY_LINKS} from './party-links.mjs';

export function fenrirComboHints(p,g,preferredId=null){
 const out={};if(!p||!['fenrir','archer'].includes(p.job)||!kitEnabled(p)||p.hp<=0||p.downed||p.disconnected||g?.phase!=='playing'||g.partyLobby)return out;
 const slots=kitLoadout(p),now=g.time||0;
 const foes=g.enemies.filter(e=>e.hp>0&&!e.ritual&&!e.ritualAnchor&&!e.awakenTime&&!fenrirBossHidden(e)&&!fenrirGuardActive(e)&&!fenrirReactiveDodging(e)&&!chapter4Hidden(e)&&sight(p.x,p.y,e.x,e.y,g.walls||[]))
 .sort((a,b)=>Number(b.id===preferredId)-Number(a.id===preferredId)||Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
 const add=(kind,key,name,color,seconds,duration,e)=>{
  if(!(seconds>0))return;
  const next={key,name,color,seconds,fraction:Math.min(1,seconds/duration),targetId:e.id,stage:'hit',also:[]};
  if(!out[kind])out[kind]=next;else if(out[kind].targetId===e.id&&!out[kind].also.includes(name))out[kind].also.push(name);
 };
 for(const kind of p.job==='fenrir'?['fenrirClaw','fenrirBite']:['snipe']){
  const slot=slots.indexOf(kind);if(slot<0)continue;
  const runtime=skillRuntime(g,p,slot),radius=runtime?.r||0;if(!radius)continue;
  for(const e of foes){
   if(Math.hypot(e.x-p.x,e.y-p.y)>radius+(wolfForm(p)?15:0)+roseHitAssist(g.stage,e))continue;
   const mark=e.fenrirMark;
   if(p.job==='fenrir'&&mark?.owner===p.id&&mark.until>now)add(kind,kind==='fenrirClaw'?'fenrirMarkClawCombo':'fenrirMarkBiteCombo',kind==='fenrirClaw'?'刻痕裂爪':'刻痕狼牙','ice',mark.until-now,4,e);
   if(kind==='fenrirBite'&&fenrirBleeding(e,p))add(kind,'fenrirBloodCombo','血牙追獵','blood',e.fenrirBleed.remaining,4,e);
   const plan=evaluatePartyLink(g,p,e,kind);
   if(plan&&PARTY_LINKS[plan.key]?.fenrir)add(kind,plan.key==='frostWolf'?'fenrirFrostLink':'fenrirArrowLink',PARTY_LINKS[plan.key].name,'ice',e.partyMarks[plan.key].until-now,4,e);
  }
 }
 return out;
}
