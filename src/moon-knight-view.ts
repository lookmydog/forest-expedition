import {crescentBrush} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import type Phaser from 'phaser';
import {attackOutline} from './attack-geometry.mjs';
import {collapseWarningArt,collapseImpact,MoonCollapseArt} from './moon-collapse-view';
import {MOON_PATTERNS,MOON_COLLAPSE_RETURN,moonShape,moonOutline} from './moon-knight.mjs';
type G=Phaser.GameObjects.Graphics;
type P={x:number,y:number};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function path(g:G,pts:P[]){
 if(pts.length<3)return false;
 g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();return true;
}
function fill(g:G,pts:P[],color:number,alpha:number){if(path(g,pts))g.fillStyle(color,alpha).fillPath();}
function edge(g:G,pts:P[],color:number,alpha:number,width=2){if(path(g,pts))g.lineStyle(width,color,alpha).strokePath();}
const transform=(z:any,pts:P[],scale:number)=>pts.map(p=>({x:z.x+(p.x-z.x)*scale,y:z.y+(p.y-z.y)*scale}));
// Clip a concave crescent to a moving straight half-plane, revealing it in
// the slash direction instead of displaying a generic filled circle.
function sweep(pts:P[],z:any,p:number):P[]{
 const dx=Math.cos(z.angle),dy=Math.sin(z.angle),limit=z.radius*(2*clamp(p)-1),side=(q:P)=>(q.x-z.x)*dx+(q.y-z.y)*dy-limit,out:P[]=[];
 for(let i=0;i<pts.length;i++){
  const a=pts[i],b=pts[(i+1)%pts.length],x=side(a),y=side(b);
  if(x<=0)out.push(a);if((x<=0)!==(y<=0)){const t=x/(x-y);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}
 }
 return out;
}
function blade(g:G,z:any,alpha:number,cheap:boolean,progress=1,paint?:WorldPaint){
 const pts=moonOutline(z,cheap?24:44),p=sweep(pts,z,progress);
 const frame=crescentBrush(progress),inkShape=z.shape==='moonCrescent'&&Math.abs(z.shift/z.radius-.87)<.025;
 if(inkShape&&paint&&frame===null){fill(g,p,0x7552a0,.10*alpha);edge(g,p,0xdcc5ff,.76*alpha,1.5);return;}
 if(frame!==null&&inkShape&&paint?.(frame,z.x,z.y,z.radius*2,z.radius*2,alpha,z.angle,true)){
  // A delicate edge preserves exact damage silhouette and the brush is masked to its crescent.
  fill(g,p,0x7552a0,.16*alpha);edge(g,p,0xb7a4e9,.65*alpha,1.5);return;
 }
 // Transparent lavender glow, violet body, silver-gold edge and cutting trail.
 fill(g,transform(z,p,1.08),0x9c60fd,.12*alpha);
 fill(g,transform(z,p,1.035),0xc19aff,.22*alpha);fill(g,p,0x44226f,.86*alpha);
 // Nested crescent bevels stay within the true blade silhouette, producing a
 // luminous silver outer edge rather than a solid flat purple icon.
 const bands=cheap?[[.70,0x8051c4],[.32,0xc1a1f7],[.075,0xffe8c9]]:[[.86,0x6135a0],[.66,0x9568e1],[.42,0xc5a9ff],[.22,0xe6d9ff],[.07,0xfff0d6]];
 for(const [width,color] of bands)fill(g,sweep(moonOutline({...z,shift:z.shift*width},cheap?24:44),z,progress),color,.92*alpha);
 edge(g,p,0x654492,.72*alpha,4);edge(g,p,0xdcc5ff,.9*alpha,1.8);
 const theta=Math.acos(z.shift/(2*z.radius));
 const rim:P[]=Array.from({length:cheap?16:32},(_,i)=>{const v=theta+(Math.PI*2-2*theta)*i/((cheap?16:32)-1),a=z.angle+v;return {x:z.x+Math.cos(a)*z.radius*.99,y:z.y+Math.sin(a)*z.radius*.99};});
 const shown=rim.filter(q=>(q.x-z.x)*Math.cos(z.angle)+(q.y-z.y)*Math.sin(z.angle)<=z.radius*(2*progress-1));
 if(shown.length>1){g.lineStyle(5,0xf8d0ff,.32*alpha).beginPath();shown.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.strokePath();g.lineStyle(1.7,0xfff2d8,.96*alpha).beginPath();shown.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.strokePath();}
 const n=cheap?5:10;
 for(let i=0;i<n;i++){const theta=z.angle+Math.PI+(i/(n-1)-.5)*2.0,r=z.radius*(.84+(i%3)*.045),x=z.x+Math.cos(theta)*r,y=z.y+Math.sin(theta)*r;
  if((x-z.x)*Math.cos(z.angle)+(y-z.y)*Math.sin(z.angle)>z.radius*(2*progress-1))continue;
  g.fillStyle(i%2?0xf8dcab:0xe8d9ff,.85*alpha).fillCircle(x,y,1.4+i%2);
 }
}
export function moonWarning(g:G,over:G,e:any,q:any,p:number,cheap:boolean,art?:MoonCollapseArt,paint?:WorldPaint){
 p=clamp(p);
 if(!moonShape(q)){
  const pts=attackOutline(q);fill(g,pts,0xc43231,.13+.12*p);edge(over,pts,0xff7560,.96,2.5);
  const count=q.pattern===MOON_PATTERNS[0]?3:2;
  for(let i=0;i<count;i++){
   const angle=q.angle+(i-(count-1)/2)*.46,dist=65+60*p;
   blade(over,{x:q.x+Math.cos(angle)*dist,y:q.y+Math.sin(angle)*dist,angle:angle+Math.PI,shape:'moonCrescent',radius:24+9*p,shift:(24+9*p)*.88},.35+.5*p,cheap,1,paint);
  }return;
 }
 const pts=moonOutline(q,64),collapse=q.pattern===MOON_PATTERNS[3]||q.pattern===MOON_COLLAPSE_RETURN;
 if(collapse)collapseWarningArt(over,q,p,art);
 if(q.pattern===MOON_PATTERNS[3]&&p<.19){
  g.fillStyle(0xe94b53,.22+.45*p).fillCircle(q.x,q.y,q.radius);over.lineStyle(3,0xff625f,.99).strokeCircle(q.x,q.y,q.radius);return;
 }
 if(collapse){
  // The first safe crescent and second danger share the identical outline.
  over.lineStyle(3,0xff625f,.99).strokeCircle(q.x,q.y,q.radius);
  const other=moonOutline({...q,shape:q.shape==='moonLens'?'moonCrescent':'moonLens'},64);
  fill(g,other,0x74b68d,.12);edge(over,other,0xabe8b1,.85,2.4);
 }
 fill(g,pts,0xbb303d,.16);fill(g,sweep(pts,q,p),0xfb555e,.44);
 edge(over,pts,0xff7972,.97,3);
 if(collapse){over.lineStyle(2.5,0xff625f,.99).strokeCircle(q.x,q.y,q.radius);}
}
export function moonHazardView(g:G,h:any,cheap:boolean,paint?:WorldPaint){
 if(h.delay>0)return;
 const alpha=Math.min(1,h.ttl/.18);
 blade(g,h,alpha,cheap,1,paint);
 // Streaks accentuate speed without exceeding the warning/hit silhouette.
 const n=cheap?3:5;
 for(let i=0;i<n;i++){const a=h.angle+Math.PI+(i-(n-1)/2)*.26,r=h.radius*.80,x=h.x+Math.cos(a)*r,y=h.y+Math.sin(a)*r;
  g.lineStyle(1.7,0xf0d9ff,.52*alpha).lineBetween(x,y,x+Math.cos(a)*9,y+Math.sin(a)*9);
 }
}
export function moonImpact(g:G,f:any,cheap:boolean,ground:G=g,art?:MoonCollapseArt,paint?:WorldPaint){
 const p=clamp(1-f.ttl/(f.visualDuration||.72)),alpha=clamp(1-p);
 if(collapseImpact(ground,g,f,p,cheap,art))return;
 blade(g,f,alpha,cheap,clamp(p*4+.12),paint);
}
