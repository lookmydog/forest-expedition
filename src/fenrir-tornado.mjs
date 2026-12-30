// Playable Fenrir's ice tornado, independent of the stage-20 boss hazards.
// Four clocked pulses, three distinct targets max, ordinary-enemy soft slow.
export const FENRIR_TORNADO=Object.freeze({radius:44,speed:78,life:2.4,pulses:[.25,.85,1.45,2.05],targets:3,slow:.65,acquire:230,turnRate:2.8,standOff:16});
export const FENRIR_TORNADO_TYPE='fenrirTornado';
export function makeFenrirTornado(p,dx,dy,radius,damage){
 const len=Math.hypot(dx,dy)||1;
 return {type:FENRIR_TORNADO_TYPE,kind:FENRIR_TORNADO_TYPE,owner:p.id,x:p.x,y:p.y,dx:dx/len,dy:dy/len,radius,damage,age:0,remaining:FENRIR_TORNADO.life,pulseIndex:0,targetIds:[],targetId:null,stopped:false};
}
export function fenrirTornadoTarget(q,enemies,visible=()=>true,eligible=()=>true){
 const live=enemies.find(e=>e.id===q.targetId&&e.hp>0);
 // A temporarily hidden or obstructed enemy keeps its lock; do not replace it
 // merely because a second enemy is closer or briefly easier to reach.
 if(live)return eligible(live)&&visible(live)?live:null;
 q.targetId=null;
 const nearest=enemies.filter(e=>e.hp>0&&eligible(e)&&visible(e)&&Math.hypot(e.x-q.x,e.y-q.y)<=FENRIR_TORNADO.acquire)
 .sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y)||String(a.id).localeCompare(String(b.id)))[0];
 if(nearest)q.targetId=nearest.id;
 return nearest||null;
}
function steer(q,target,dt){
 if(!target)return Infinity;
 const dx=target.x-q.x,dy=target.y-q.y,d=Math.hypot(dx,dy);
 if(d<=FENRIR_TORNADO.standOff)return 0;
 const old=Math.atan2(q.dy,q.dx),wanted=Math.atan2(dy,dx),diff=Math.atan2(Math.sin(wanted-old),Math.cos(wanted-old));
 const bound=FENRIR_TORNADO.turnRate*dt,angle=old+Math.max(-bound,Math.min(bound,diff));
 q.dx=Math.cos(angle);q.dy=Math.sin(angle);
 // Don't orbit in tiny circles once the funnel catches the target.
 return Math.abs(diff)<.35?Math.max(0,d-FENRIR_TORNADO.standOff):Infinity;
}
export function tickFenrirTornado(q,dt,canMove,pulse,findTarget=()=>null){
 const next=q.age+Math.max(0,dt),end=next>=FENRIR_TORNADO.life-1e-8?FENRIR_TORNADO.life:next;
 // Advance to each exact pulse time, independent of frame rate.
 const travel=until=>{
  let seconds=Math.max(0,until-q.age);
  if(!q.stopped){while(seconds>1e-8){
   const h=Math.min(1/30,seconds),target=findTarget(q),cap=steer(q,target,h),step=Math.min(cap,FENRIR_TORNADO.speed*h),x=q.x+q.dx*step,y=q.y+q.dy*step;
   if(step>0&&!canMove(x,y)){q.stopped=true;break;}
   q.x=x;q.y=y;seconds-=h;
  }}
  q.age=until;
 };
 while(q.pulseIndex<FENRIR_TORNADO.pulses.length&&FENRIR_TORNADO.pulses[q.pulseIndex]<=end+1e-8){
  travel(FENRIR_TORNADO.pulses[q.pulseIndex++]);pulse(q);
 }
 travel(end);q.remaining=Math.max(0,FENRIR_TORNADO.life-q.age);q.done=q.remaining<=1e-8;
}
export function fenrirTornadoVisual(q,reduced=false){
 const r=q.radius;
 return {frame:reduced?3:Math.floor(q.age*16)%8,x:q.x,y:q.y-r*1.38,width:r*2.34,height:r*3.05,alpha:Math.max(0,Math.min(.92,.68+q.age/.16,q.remaining/.22)),radius:r};
}
