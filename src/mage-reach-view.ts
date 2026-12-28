import {effectProgress} from './vfx.mjs';
// Underlay uses the actual ground coordinate, not a raised sprite center.
// Keep full radius visible at reduced quality, even if painted FX are pooled out.
export function mageGround(g:any,z:any,opacity=1,aim=false){
 const col=z.role==='field'?0x9be7d5:z.element==='fire'?0xffbc80:z.element==='ice'?0xa8e4ff:z.element==='ward'?0xa2efdf:0xcdbdff;
 g.fillStyle(col,(aim?.09:.045)*opacity).fillCircle(z.x,z.y,z.radius);
 g.lineStyle(aim?2.4:2.2,col,(aim?.88:.60)*opacity).strokeCircle(z.x,z.y,z.radius);
 if(!aim)for(let i=0;i<6;i++){const a=i*Math.PI/3;
  g.lineStyle(1.4,0xf1eaff,.65*opacity).beginPath().arc(z.x,z.y,Math.max(1,z.radius-1),a,a+.17).strokePath();
 }
}
export function mageSpiritOrbFallback(g:any,q:any){
 const {x,y}=q,dx=q.dx||0,dy=q.dy||0;
 g.fillStyle(0x9684ef,.16).fillCircle(x,y,20);g.fillStyle(0xaaa2ff,.78).fillCircle(x,y,13);
 g.fillStyle(0xbde6ff,.95).fillCircle(x,y,8);g.fillStyle(0xf6f7ff,1).fillCircle(x,y,4);
 g.lineStyle(3,0xc4b1ef,.48).lineBetween(x-dx*19,y-dy*19,x-dx*8,y-dy*8);
 g.lineStyle(1.5,0xdceaff,.8).beginPath().arc(x,y,14,-1.5,1.7).strokePath();
}
export function mageShiftTrail(g:any,f:any){
 if(!Number.isFinite(f.fromX))return;
 const alpha=(1-effectProgress(f))*.68;
 g.lineStyle(4,0xa9b6f4,alpha*.30).lineBetween(f.fromX,f.fromY,f.x,f.y);
 g.lineStyle(1.5,0xe5eaff,alpha).lineBetween(f.fromX,f.fromY,f.x,f.y);
}
