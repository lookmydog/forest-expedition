// Visual-only poses driven by authoritative frost attack zone and event progress.
// Never adjusts the telegraph, radius, timing, damage or actor coordinates.
import {worldBossSize} from './world-ink.mjs';
export const FROST_INK_ATLAS='frost-ink-effects',FROST_INK_CELL=256;
export const FROST_INK_FRAMES=Object.freeze({mist:0,pillar:1,icicle:2,shatter:3,crack:4,breath:5});
const clamp=(n)=>Math.max(0,Math.min(1,n));
const ease=n=>1-Math.pow(1-clamp(n),3);
export function frostMouth(o,frame=2,flip=false,size=worldBossSize('frost',o)){
 // Measured mouth centers of the packed 320px atlas, not the ground pivot.
 const [x,y]=[[232,161],[229,124],[226,150],[233,161]][frame]||[226,150];
 return {x:o.x+(flip?-1:1)*(x/320-.5)*size,y:o.y+8+(y/320-.94)*size};
}
export function frostInkWarningZone(z,p){
 p=clamp(p);return {...z,radius:z.radius*p};
}
export function frostIciclePose(z,p,reduced=false){
 p=clamp((p-.57)/.43);const height=120,drop=145*(1-(reduced?1:p*p));
 return {x:z.x,y:z.y-height/2-drop,width:54,height,alpha:.98,angle:0};
}
export function frostMistPose(f,p,reduced=false){
 const a=f.angle||0,r=f.radius,reach=reduced?1:.40+.60*ease(p/.24),fade=1-clamp((p-.55)/.45),d=r*reach;
 return {x:f.x+Math.cos(a)*d*.50,y:f.y+Math.sin(a)*d*.50,width:d,height:2*d*Math.sin(f.halfAngle),angle:a,alpha:.90*fade};
}
export function frostPillarPoses(f,p,reduced=false){
 const a=f.angle||0,r=f.radius,n=Math.min(6,Math.max(3,Math.ceil(r/70))),out=[];
 for(let i=0;i<n;i++){
  const local=reduced?1:clamp((p-i*.035)/.19);if(local<=0)continue;
  const growth=.22+.78*ease(local),height=(132+((i%3)*12))*growth,d=(i+.5)*r/n,side=(i%2?1:-1)*f.halfWidth*.29;
  const fade=1-clamp((p-.62)/.38),width=Math.min(118,f.halfWidth*2.18)*(.84+.16*growth);
  out.push({x:f.x+Math.cos(a)*d-Math.sin(a)*side,y:f.y+Math.sin(a)*d+Math.cos(a)*side-height*.5,width,height,angle:0,alpha:.99*fade});
 }
 return out.sort((a,b)=>(a.y+a.height*.5)-(b.y+b.height*.5));
}
export function frostShatterPose(f,p,reduced=false){
 const spread=reduced?1:.52+.48*ease(p/.24),fade=1-clamp((p-.48)/.52);
 return {x:f.x,y:f.y-f.radius*.75*spread,width:f.radius*2.1*spread,height:f.radius*2.05*spread,angle:0,alpha:.98*fade};
}
// Link the illustrated mouth to the ground fan's near center. This is cosmetic
// and does not replace the ground telegraph or change hit geometry.
export function frostBreathPose(f,p,mouth,reduced=false){
 const a=f.angle||0,endX=f.x+Math.cos(a)*f.radius*.28,endY=f.y+Math.sin(a)*f.radius*.28;
 const dx=endX-mouth.x,dy=endY-mouth.y,len=Math.hypot(dx,dy),alpha=.95*(1-clamp((p-.24)/.36));
 return {x:mouth.x+dx*.5,y:mouth.y+dy*.5,width:len,height:48,angle:Math.atan2(dy,dx),alpha};
}
