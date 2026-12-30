// Production-only animation atlas. The original fenrir-lab atlas is independent.
// All selections read existing combat state; no gameplay timers are modified.
import {FENRIR_HUMAN_SIZE,FENRIR_WOLF_SIZE} from './fenrir-wolf-form.mjs';
import {wolfForm} from './fenrir.mjs';
export const FENRIR_MOTION_CELL=144;
export const FENRIR_MOTION_COLS=8;
export const FENRIR_MOTION_SEQUENCES=Object.freeze({
 idle:[0,4], walk:[4,8], dodge:[12,6], slash:[18,6],
 fenrirClaw:[24,8], fenrirPounce:[32,8], fenrirBite:[40,6],
 fenrirFang:[46,6], fenrirTornado:[52,6], fenrirMark:[58,6],
 fenrirSweep:[64,8], hurt:[72,4]
});
export const FENRIR_MOTION_COUNT=76;
const clamp=x=>Math.max(0,Math.min(1,x));
const fraction=(n,d)=>clamp(n/Math.max(.001,d));
function sample(kind,t,reduced=false,wolf=false){
 const [start,count]=FENRIR_MOTION_SEQUENCES[kind];
 const i=Math.min(count-1,Math.floor((reduced&&kind!=='idle' ? .45 : clamp(t))*count));
 return kind==='fenrirTornado'?(wolf?[52,53,41,43,45,58]:[52,54,65,66,58,0])[i]:start+i;
}
export function fenrirMotionFrame(p,time=0,track=null,reduced=false){
 const wolf=wolfForm(p),atlas=wolf?'wolf':'human',size=wolf?FENRIR_WOLF_SIZE:FENRIR_HUMAN_SIZE;
 const frame=(kind,t,extra={})=>({atlas,index:sample(kind,t,reduced,wolf),size,kind,...extra});
 if(p.fenrirRevert>0||p.fenrirTransition>0){
  const reverting=p.fenrirRevert>0,t=reverting?fraction(p.fenrirRevert,.24):1-fraction(p.fenrirTransition,.32);
  return {atlas:'transition',index:Math.min(7,Math.floor(t*8)),size:FENRIR_HUMAN_SIZE+(FENRIR_WOLF_SIZE-FENRIR_HUMAN_SIZE)*t,kind:reverting?'revert':'transform'};
 }
 if(p.dodge)return frame('dodge',fraction(p.dodge.elapsed,p.dodge.duration));
 if(p.chargeMotion?.kind==='fenrirPounce'||p.chargeMotion?.fenrirBasicPounce){
  // Airborne cels follow the real movement, then stop on the landing pose.
  const t=fraction(p.chargeMotion.elapsed,p.chargeMotion.duration);
  return frame('fenrirPounce',t*.75);
 }
 const q=p.pose;
 if(q&&Object.hasOwn(FENRIR_MOTION_SEQUENCES,q.kind)){
  let t=1-fraction(q.left,q.duration);
  if(q.kind==='fenrirPounce')t=.75+.25*fraction(.12-q.left,.12);
  return frame(q.kind,t,{flip:Math.cos(q.facing??p.facing??0)<0});
 }
 if(p.hurtTime>0)return frame('hurt',1-fraction(p.hurtTime,.19));
 if(p.walk>.05&&(track?.moving??true)){
  const t=track?((track.distance%(wolf?104:88))/(wolf?104:88)):((time*1.45)%1);
  return frame('walk',t);
 }
 if(p.basicCharge&&!p.basicCharge.release){const tier=p.basicCharge.elapsed>=1.98?'fenrirPounce':'fenrirClaw';return frame(tier,Math.min(.20,(p.basicCharge.elapsed||0)*.14),{kind:'chargeHold'});}
 return frame('idle',((time*.85)%1));
}
