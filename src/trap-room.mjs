// The room geometry and the trap telegraphs use exactly the same shapes.
export function mechanismLayout(variant=0,treasure={x:480,y:150}){
 const v=((variant%3)+3)%3,mirror=v===1;
 const px=x=>mirror?960-x:x;
 const traps=[
  {kind:'spikes',name:'碎石地刺',x:px(325),y:350,radius:65,offset:0,period:3.2,warningTime:.8,activeTime:.42},
  {kind:'beam',name:'幻光橫掃',x:v===2?480:px(480),y:v===2?315:270,w:v===2?54:770,h:v===2?490:48,offset:.65,period:3.7,warningTime:1,activeTime:.45},
  {kind:'ring',name:'環形咒印',x:px(635),y:335,radius:92,inner:34,offset:1.4,period:4.1,warningTime:.95,activeTime:.48},
  {kind:'beam',name:'交錯光刃',x:px(v===2?480:treasure.x),y:v===2?190:325,w:v===2?720:46,h:v===2?44:435,offset:2.2,period:4.5,warningTime:.9,activeTime:.42}
 ];
 const seals=[{x:px(205),y:v===2?390:310,lit:false},{x:px(755),y:v===2?310:385,lit:false}];
 return {traps,seals};
}
export function mechanismPhase(tr,clock){
 const cycle=((clock+tr.offset)%tr.period+tr.period)%tr.period;
 const warning=cycle<tr.warningTime,active=cycle>=tr.warningTime&&cycle<tr.warningTime+tr.activeTime;
 return {warning,active,progress:warning?cycle/tr.warningTime:active?(cycle-tr.warningTime)/tr.activeTime:0};
}
export function mechanismContains(tr,x,y){
 if(tr.kind==='beam')return Math.abs(x-tr.x)<tr.w/2&&Math.abs(y-tr.y)<tr.h/2;
 const d=Math.hypot(x-tr.x,y-tr.y);
 return d<tr.radius&&(tr.kind!=='ring'||d>=tr.inner);
}
export function mechanismReady(room){return room.type!=='trap'||(room.seals?.length===2&&room.seals.every(s=>s.lit));}
export const mechanismSealCount=room=>room?.seals?.filter(s=>s.lit).length||0;
