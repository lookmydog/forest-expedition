import {archerOutline} from './archer-reach.mjs';
export function archerGround(g:any,z:any,alpha=1,aim=false){
 const col=z.role==='move'?0x9de9da:0xc5e6a5;
 if(z.shape==='circle'){g.fillStyle(col,(aim?.09:.04)*alpha).fillCircle(z.x,z.y,z.radius);g.lineStyle(aim?2.4:1.8,col,(aim?.85:.55)*alpha).strokeCircle(z.x,z.y,z.radius);return;}
 if(z.shape==='move'){g.lineStyle(2.5,0x9de9da,.85*alpha).lineBetween(z.x,z.y,z.toX,z.toY).strokeCircle(z.toX,z.toY,12);return;}
 const end={x:z.x+Math.cos(z.angle)*z.range,y:z.y+Math.sin(z.angle)*z.range};
 if(!z.halfWidth){g.lineStyle(1.8,col,.72*alpha).lineBetween(z.x,z.y,end.x,end.y);return;}
 const points=archerOutline(z);g.fillStyle(col,.08*alpha).fillPoints(points,true);g.lineStyle(2,col,.76*alpha).strokePoints(points,true,true);
}
