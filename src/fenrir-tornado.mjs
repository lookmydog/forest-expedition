// Playable Fenrir's ice tornado, independent of the stage-20 boss hazards.
// Four clocked pulses, three distinct targets max, ordinary-enemy soft slow.
export const FENRIR_TORNADO=Object.freeze({radius:44,speed:78,life:2.4,pulses:[.25,.85,1.45,2.05],targets:3,slow:.65});
export const FENRIR_TORNADO_TYPE='fenrirTornado';
export function makeFenrirTornado(p,dx,dy,radius,damage){
 const len=Math.hypot(dx,dy)||1;
 return {type:FENRIR_TORNADO_TYPE,kind:FENRIR_TORNADO_TYPE,owner:p.id,x:p.x,y:p.y,dx:dx/len,dy:dy/len,radius,damage,age:0,remaining:FENRIR_TORNADO.life,pulseIndex:0,targetIds:[],stopped:false};
}
export function tickFenrirTornado(q,dt,canMove,pulse){
 const next=q.age+Math.max(0,dt),end=next>=FENRIR_TORNADO.life-1e-8?FENRIR_TORNADO.life:next;
 // Advance to each exact pulse time, independent of frame rate.
 const travel=until=>{
  let d=(until-q.age)*FENRIR_TORNADO.speed;
  if(!q.stopped){while(d>1e-8){const step=Math.min(8,d),x=q.x+q.dx*step,y=q.y+q.dy*step;if(!canMove(x,y)){q.stopped=true;break;}q.x=x;q.y=y;d-=step;}}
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
