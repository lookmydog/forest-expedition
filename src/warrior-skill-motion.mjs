// Render-only motion data: four unique painted actor cels per skill and eight
// precomposed, watercolor brush VFX cels. Existing simulation events remain
// the authority; no new hit, delay, target, MP or movement state is generated.
import {warriorImpactGeometry} from './warrior-reach.mjs';
export const WARRIOR_SKILL_KEY='warrior-skill-motion',WARRIOR_SKILL_CELL=224;
export const WARRIOR_VFX_NAMES=Object.freeze(['Spin','Charge','Break','Guard','Rend','Bash','Riposte','Rally','Cleave','Counter','RallyLink','Silver','Gold','Ward']);
export const WARRIOR_VFX_KEYS=Object.freeze(WARRIOR_VFX_NAMES.flatMap(name=>Array.from({length:8},(_,i)=>'warriorSkill'+name+i)));
const bodyRows={spin:0,charge:1,break:2,guard:3,warriorRend:4,warriorBash:5,warriorRiposte:6,warriorRally:7};
const fxNames={spin:'Spin',charge:'Charge',break:'Break',guard:'Guard',warriorRend:'Rend',warriorBash:'Bash',warriorRiposte:'Riposte',warriorRally:'Rally',warriorCleave:'Cleave',warriorCounter:'Counter',warriorCounterHit:'Riposte'};
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const flip=(a,f)=>Number.isFinite(a)&&Math.abs(Math.cos(a))>.15?Math.cos(a)<0:!!f;
const cel=(p,n)=>Math.min(n-1,Math.floor(clamp(p)*n));
export const warriorVfxArt=(name,p,rm=false)=>'warriorSkill'+name+(rm?1:cel(p,8));
export const warriorVfxLoop=(name,time,rm=false)=>warriorVfxArt(name,((Math.max(0,time)/1000)*1.6)%1,rm);
export function warriorSkillPose(o,track,reduced=false){
 if(o?.job!=='warrior'||!(o.hp>0)||o.dodge||!track||reduced)return null;
 const q=o.pose,c=o.chargeMotion;
 // A thrust pose follows real travel and stops immediately on interruption,
 // including when terrain shortens the actual charge.
 if(c&&!c.kind){
  const p=clamp((c.elapsed||0)/Math.max(.001,c.duration||0));
  return {key:WARRIOR_SKILL_KEY,frame:4+cel(p,4),kind:'skill-charge',flip:flip(Math.atan2(c.dy,c.dx),track.flip)};
 }
 if(!q||q.left<=0||!(q.kind in bodyRows)||o.cast)return null;
 const total=q.duration,elapsed=clamp(total-q.left,0,total);
 // All eight skills resolve immediately apart from the real charge. Display
 // contact first and return to locomotion promptly if moving.
 const span=track.moving?Math.min(.18,total):total;
 if(elapsed>=span&&track.moving)return null;
 let phase=cel(elapsed/span,4);
 if(q.kind==='warriorBash')phase=[1,2,3,0][phase]; // initial frame is actual forward shield contact
 if(q.kind==='warriorRiposte')phase=[1,2,0,3][phase]; // first cel is upward contact
 if(q.kind==='guard')phase=o.hurtTime>0?2:[0,1,3,3][phase]; // recoil only after a real incoming hit
 return {key:WARRIOR_SKILL_KEY,frame:bodyRows[q.kind]*4+phase,kind:'skill-'+q.kind,flip:flip(q.facing??o.facing,track.flip)};
}
export function warriorSkillFx(f,progress,reduced=false){
 let name=fxNames[f.kind],z=warriorImpactGeometry(f,'warrior'),p=clamp(progress);
 const contact=f.kind==='warriorCleave'||f.kind==='warriorCounterHit'||f.kind==='slash'&&f.text==='劍氣風暴';
 if(f.kind==='combo'&&f.text==='戰意連攜')name='RallyLink';
 if(f.kind==='combo'&&f.text==='裂傷連攜')name='Cleave';
 if(f.kind==='slash'&&f.text==='劍氣風暴')name='Cleave';
 if(f.kind==='warriorWaveLaunch'||f.kind==='warriorWaveHit')name=f.tier===2?'Gold':'Silver';
 if(!name)return null;
 const base={art:warriorVfxArt(name,p,reduced),name,layer:'impact',x:f.x,y:f.y,angle:f.facing||0,width:49,height:49,alpha:Math.min(1,(1-p)*2.6)*.95};
 if(contact||f.kind==='combo'||f.kind==='warriorWaveHit'||f.kind==='warriorWaveLaunch')return {...base,layer:name==='RallyLink'?'ground':'impact',y:name==='RallyLink'?f.y+32:f.y-12,width:f.kind==='combo'?72:49,height:f.kind==='combo'?72:49};
 if(f.kind==='guard'&&!z){const a=f.facing||0;return {...base,x:f.x+Math.cos(a)*19,y:f.y-17+Math.sin(a)*10,width:72,height:72,angle:0};}
 if(!z)return null;
 if(z.shape==='strip'){
  const c=Math.cos(z.angle),s=Math.sin(z.angle),along=(z.radius-(z.back||0))/2;
  return {...base,x:z.x+c*along,y:z.y+s*along,angle:z.angle,width:z.radius+(z.back||0),height:2*z.halfWidth};
 }
 if(f.kind==='guard')base.art=warriorVfxArt('Counter',p,reduced);
 return {...base,layer:f.kind==='warriorRally'?'ground':'impact',x:z.x,y:z.y,width:2*z.radius,height:2*z.radius,angle:f.kind==='break'||f.kind==='charge'?f.facing||0:0};
}
export function warriorWaveArt(q,time,rm=false){return warriorVfxLoop(q.chargeTier===2?'Gold':'Silver',time*3,rm);}
