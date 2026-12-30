import {fenrirHumanPoseSequence} from './fenrir-boss.mjs';
import {FENRIR_HUMAN_SMOOTH_PAIRS} from './fenrir-human-smooth-assets.mjs';
// Retain the first contact cel, and show the between-cel only during the
// outgoing second half of each original phase. No change to any pose clock.
export function fenrirHumanSmoothPose(e,reduced=false){
 const {frames,progress}=fenrirHumanPoseSequence(e);
 const p=progress*frames.length,i=Math.min(frames.length-1,Math.floor(p)),a=frames[i],b=frames[i+1];
 if(!reduced&&b!==undefined&&p-i>=.5&&!(e.fenrirCast&&i===0)){
  const f=FENRIR_HUMAN_SMOOTH_PAIRS[Math.min(a,b)+':'+Math.max(a,b)];
  if(f!==undefined)return {key:'fenrir-boss-human-smooth',frame:f};
 }
 return {key:'fenrir-boss-human',frame:a};
}
