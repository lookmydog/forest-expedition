import {C7_FX} from './chapter-seven.mjs';
const cap=n=>Math.max(0,Math.min(1,n)),key='chapter7-boss-ink';
// Render one painted effect contained inside each authoritative danger zone.
// The separate wash/annular stroke provides its full readable outline.
export function c7ImpactInk(z,progress){
 const fx=C7_FX[z.pattern];if(!fx||!z.radius)return [];
 const p=cap(progress??1-z.ttl/(z.visualDuration||.52)),alpha=z.active?.87:Math.min(.98,Math.sin(Math.PI*(.12+.86*p))+.18),a=z.angle||0;
 let x=z.x,y=z.y,w=z.radius*1.4,h=w,angle=0;
 if(z.shape==='strip'){x+=Math.cos(a)*z.radius*.5;y+=Math.sin(a)*z.radius*.5;w=z.radius;h=2*z.halfWidth;angle=a;}
 else if(z.shape==='sector'){const d=z.radius*.59,k=Math.min(z.radius-d,d*Math.sin(z.halfAngle));x+=Math.cos(a)*d;y+=Math.sin(a)*d;w=h=k*1.35;angle=a;}
 else if(z.inner){const r=(z.inner+z.radius)/2;return Array.from({length:6},(_,i)=>{const t=i*Math.PI/3+p*.2;return {key,frame:fx.frame,x:x+Math.cos(t)*r,y:y+Math.sin(t)*r,w:(z.radius-z.inner)*.68,h:(z.radius-z.inner)*.68,angle:t,alpha};});}
 return [{key,frame:fx.frame,x,y,w,h,angle,alpha}];
}
export function c7ShotInk(q,time=0){const fx=C7_FX[q.pattern];if(!fx)return [];const r=q.radius||15;return [{key,frame:fx.frame,x:q.x,y:q.y,w:r*2.5,h:r*2,angle:q.angle||0,alpha:.95}];}
export function c7ActorInk(e,time){const pattern=e.c5Shield?.pattern;if(pattern&&C7_FX[pattern])return [{key,frame:C7_FX[pattern].frame,x:e.x,y:e.y-38,w:213,h:190,angle:Math.sin(time*2)*.05,alpha:.85}];if(e.c5Transform>0)return [{key,frame:29,x:e.x,y:e.y,w:215,h:170,angle:time*.3,alpha:.65}];return [];}
