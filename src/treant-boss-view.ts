import type Phaser from 'phaser';
import {attackOutline,attackZones} from './attack-geometry.mjs';
import {TREANT_PATTERNS,TREANT_BITE} from './treant-boss.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;
type P={x:number,y:number};
const cap=(n:number)=>Math.max(0,Math.min(1,n));
function poly(g:G,points:P[],color:number,alpha:number,stroke=0){
 g.beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();if(stroke)g.lineStyle(stroke,color,alpha).strokePath();else g.fillStyle(color,alpha).fillPath();
}
function line(g:G,points:P[],c:number,w:number,a:number){g.lineStyle(w,c,a).beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.strokePath();}
function leaf(g:G,x:number,y:number,angle:number,len:number,width:number,alpha=1){
 const at=(a:number,b:number)=>({x:x+Math.cos(angle)*a-Math.sin(angle)*b,y:y+Math.sin(angle)*a+Math.cos(angle)*b});
 poly(g,[at(0,0),at(len*.38,width),at(len,0),at(len*.5,-width)],0x294d29,alpha);
 poly(g,[at(0,0),at(len*.38,width*.65),at(len*.94,0),at(len*.5,-width*.63)],0x6c9e47,alpha);
 poly(g,[at(0,0),at(len*.38,width*.42),at(len*.94,0)],0xa6c35e,alpha*.8);
 line(g,[at(0,0),at(len*.85,0)],0xc7d88b,1.2,alpha*.8);
}
function seed(g:G,x:number,y:number,r:number,angle=0,a=1){
 g.fillStyle(0x392819,a).fillEllipse(x,y,r*2.2,r*1.7);
 g.fillStyle(0x9e632f,a).fillEllipse(x-1,y-1,r*1.95,r*1.43);
 g.fillStyle(0xe9b970,a*.9).fillEllipse(x-r*.35,y-r*.35,r*.72,r*.45);
 g.lineStyle(2,0x5f4028,a).lineBetween(x-r*.75,y+r*.2,x+r*.7,y-r*.28);
 leaf(g,x,y-r*.45,angle-1.3,r*1.4,r*.38,a);
}
function vine(g:G,z:any,progress:number,alpha:number,cheap:boolean){
 const dx=Math.cos(z.angle),dy=Math.sin(z.angle),sx=-dy,sy=dx;
 // Every thorn and branch stays inside its announced lane (central passage never filled).
 const to=(along:number,side:number)=>({x:z.x+dx*along+sx*side,y:z.y+dy*along+sy*side});
 const count=cheap?4:6,reach=cap(progress);
 for(let k=0;k<count;k++){
  const d=z.radius*(k+.48)/count,innerDir=z.sideSign??(k%2?1:-1),points:P[]=[];
  for(let i=0;i<=9;i++){const u=i/9*reach;points.push(to(d+Math.sin(u*Math.PI)*Math.min(20,z.radius/count*.35),innerDir*(z.halfWidth-8)*(1-2*u)));}
  line(g,points,0x283c25,15,alpha);line(g,points,0x567c34,10,alpha);line(g,points.map(p=>({x:p.x-2,y:p.y-2})),0x9bb65a,3,alpha);
  for(let j=2;j<8;j+=2){const p=points[j];if(reach>.3)leaf(g,p.x,p.y,z.angle+(j%4?-.8:.75),12,4,alpha);}
  const tip=points.at(-1)!;g.fillStyle(0xc5d68b,alpha).fillTriangle(tip.x-4,tip.y+4,tip.x+4,tip.y-4,tip.x+sx*innerDir*7,tip.y+sy*innerDir*7);
 }
}
export function treantWarning(g:G,over:G,e:any,q:any,progress:number,cheap:boolean){
 const p=cap(progress),zones=attackZones(q);
 for(const [i,z] of zones.entries()){
  const planting=q.pattern===TREANT_PATTERNS[0];
  if(z.shape==='strip'){
   const outline=attackOutline(z);poly(g,outline,0x9c542c,.20+.12*p);poly(over,outline,0xff9d69,.94,3);
   vine(g,{...z,sideSign:i?1:-1},Math.max(.15,p*.78),.52,cheap);continue;
  }
  g.fillStyle(planting?0xa2c85b:0xc75b36,.13+.18*p).fillCircle(z.x,z.y,z.radius);
  over.lineStyle(3,planting?0xe3d887:0xff9a6e,.96).strokeCircle(z.x,z.y,z.radius);
  if(planting){seed(g,z.x,z.y,11,0,.96);continue;}
  over.fillStyle(0xff785a,.20).fillCircle(z.x,z.y,z.radius*p);
 }
 if(q.pattern===TREANT_PATTERNS[1]){
  const dx=q.x-e.x,dy=q.y-e.y,flight=cap(p*1.1),x=e.x+dx*flight,y=e.y+dy*flight-65*Math.sin(flight*Math.PI)-28*(1-flight);
  const trail=(u:number)=>({x:e.x+dx*u,y:e.y+dy*u-65*Math.sin(u*Math.PI)-28*(1-u)});
  line(over,[trail(Math.max(0,flight-.22)),trail(Math.max(0,flight-.12)),{x,y}],0xffd48e,3,.55);
  seed(over,x,y,13,Math.atan2(dy,dx),1);
 }
}
export function treantImpact(g:G,f:any,cheap:boolean){
 const p=effectProgress(f),a=cap(1-p);
 if(f.shape==='strip'){poly(g,attackOutline(f),0x88ad51,.12*a);vine(g,{...f,sideSign:((f.x-f.fromX)*(-Math.sin(f.angle))+(f.y-f.fromY)*Math.cos(f.angle))>0?1:-1},cap(.9+p*1.5),Math.min(1,a*2.5),cheap);return;}
 if(f.pattern===TREANT_PATTERNS[0]){for(let i=0;i<6;i++){const angle=i*Math.PI/3;leaf(g,f.x+Math.cos(angle)*10,f.y+Math.sin(angle)*10,angle,18+16*p,5,a);}return;}
 const r=f.radius,pulse=Math.sin(Math.PI*Math.min(1,p+.12));
 g.fillStyle(0xf7c773,.24*a).fillCircle(f.x,f.y,r*Math.min(1,.25+p*2));
 g.lineStyle(6,0xdca35c,.72*a).strokeEllipse(f.x,f.y,r*1.9*(.5+.5*p),r*1.9*(.5+.5*p));
 for(let i=0;i<(cheap?8:14);i++){const angle=i*2.399,dist=r*(.2+.74*p),x=f.x+Math.cos(angle)*dist,y=f.y+Math.sin(angle)*dist-30*pulse;seed(g,x,y,3+(i%3),angle,a);if(!cheap)leaf(g,x,y,angle,10,3,a*.7);}
}
// Rooted, tooth-bearing flower. Fixed roots; only head, jaw, and leaves animate.
export function treantFlower(g:G,e:any,t:number){
 const x=e.x,y=e.y,age=Math.min(1,(e.plantAge??1)/.42),wind=e.telegraph?cap(1-e.telegraph.remaining/e.telegraph.total):0,bite=e.attackPose>0;
 const sway=Math.sin(t*.004+x*.031)*2.5,side=Math.cos(e.facing||0)>=0?1:-1,h=48*age,cy=y-h,headX=x+sway+side*(bite?8:wind*4),open=4+wind*9+(bite?7:0);
 g.fillStyle(0x18261b,.65).fillEllipse(x,y+5,47,15);
 for(let j=0;j<5;j++){const a=j*Math.PI*2/5;leaf(g,x,y,a,21,5,age);}
 line(g,[{x,y:y+4},{x:x-5,y:y-h*.35},{x:headX-4*side,y:cy+9}],0x243c24,12,age);
 line(g,[{x,y:y+3},{x:x-4,y:y-h*.35},{x:headX-4*side,y:cy+9}],0x6e9b40,6,age);
 leaf(g,x,y-h*.35,-2.85,24,7,age);leaf(g,x,y-h*.6,-.22,22,7,age);
 g.fillStyle(0x352327,age).fillEllipse(headX,cy,48,35+open);
 const petal=(cx:number,yy:number,w:number,h:number,c:number)=>g.fillStyle(c,age).fillEllipse(cx,yy,w,h);
 petal(headX-side*5,cy-9-open*.2,45,26,0x792c39);petal(headX-side*4,cy-12-open*.2,39,19,0xb54e4c);petal(headX-side*8,cy-17-open*.2,22,6,0xe99c72);
 petal(headX,cy+7+open*.22,43,21,0x783e43);petal(headX+side*2,cy+9+open*.2,36,13,0xad6754);
 petal(headX+side*7,cy,31,open+8,0x392022);
 for(let i=0;i<5;i++){const tx=headX-9+i*6;g.fillStyle(0xffe7b3,age).fillTriangle(tx-2.5,cy-open*.45-4,tx+2.5,cy-open*.45-4,tx,cy-open*.45+4);g.fillTriangle(tx-2.5,cy+open*.45+4,tx+2.5,cy+open*.45+4,tx,cy+open*.45-3);}
 g.fillStyle(0xffd392,.95*age).fillEllipse(headX-side*10,cy-13,4,3);
 if(e.hit>0)g.fillStyle(0xffe0ac,.25).fillEllipse(headX,cy,48,35);
}
