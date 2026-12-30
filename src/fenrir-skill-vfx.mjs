import {FENRIR_HUMAN_SIZE,FENRIR_WOLF_SIZE,FENRIR_CHARGE} from './fenrir-wolf-form.mjs';
// Shared, presentation-only effect layout for live combat and skill guide.
// Each Fenrir skill has an independent ink animation. Only the engine can hit.
export const FENRIR_SKILL_FX_KEY='fenrir-player-skill-fx';
export const FENRIR_SKILL_FX_CELL=160;
export const FENRIR_WOLF_FX_KEY='fenrir-player-wolf-skill-fx';
export const FENRIR_WOLF_FX_ROWS=Object.freeze({slash:0,attack:0,fenrirClaw:1,fenrirPounce:2,fenrirBite:3,fenrirFang:4,fenrirTornado:5,fenrirMark:6,fenrirSweep:7});
export const FENRIR_SKILL_FX_COLS=8;
export const FENRIR_SKILL_FX_ROWS=Object.freeze({slash:0,attack:0,fenrirClaw:1,fenrirPounce:2,fenrirBite:3,fenrirTransform:4,fenrirRevert:4,fenrirFang:5,fenrirMark:6,fenrirMarkBurst:6,fenrirSweep:7});
const cap=x=>Math.max(0,Math.min(1,x));
const point=(f,d)=>({x:f.x+Math.cos(f.facing||0)*d,y:f.y+Math.sin(f.facing||0)*d});
const target=(f,d)=>Number.isFinite(f.toX)&&Number.isFinite(f.toY)?{x:f.toX,y:f.toY}:point(f,d);
export function fenrirSkillFx(f,progress=0,reduced=false){
 const kind=f.kind==='fenrirChargeRelease'?(f.tier===2?'fenrirPounce':'slash'):f.kind;
 const wolf=!!f.wolfCast&&Object.hasOwn(FENRIR_WOLF_FX_ROWS,kind);
 const row=wolf?FENRIR_WOLF_FX_ROWS[kind]:FENRIR_SKILL_FX_ROWS[kind];if(row===undefined)return null;
 const p=cap(progress),r=Math.max(0,f.radius||0),a=f.facing||0,alpha=Math.min(1,.80+p*3,(1-p)*3+.1);
 let x=f.x,y=f.y,width=58,height=58,angle=0,layer='impact',opacity=alpha,frame=Math.min(7,Math.floor(p*8));
 if(reduced)frame=3;
 switch(kind){
  case 'slash':case 'attack':{const q=point(f,r*.46);x=q.x;y=q.y-7;width=r;height=Math.min(r,wolf?140:85);angle=a;break;}
  case 'fenrirClaw':{const q=point(f,r*.48);x=q.x;y=q.y-5;width=r;height=Math.min(152,r*1.2);angle=a;if(wolf)layer='ground';break;}
  case 'fenrirPounce':width=r*2;height=r*2;y-=r*.55;layer='ground';break;
  case 'fenrirBite':{const q=target(f,r*.60);x=q.x;y=q.y-12;width=Math.min(wolf?104:84,r*(wolf?.90:.72));height=Math.min(wolf?96:76,r*(wolf?.79:.66));angle=a;if(wolf)layer='ground';break;}
  case 'fenrirTransform':case 'fenrirRevert':width=110;height=126;y-=48;layer='ground';if(f.kind==='fenrirRevert')frame=7-frame;break;
  case 'fenrirFang':{const q=point(f,r*.5);x=q.x;y=q.y-5;width=r;height=wolf?64:Math.min(r,124);angle=a;if(wolf)layer='ground';break;}
  case 'fenrirTornado':{const q=point(f,29);x=q.x;y=q.y-18;width=64;height=42;angle=a;layer='ground';break;}
  case 'fenrirMark':{const q=target(f,r*.48);x=q.x;y=q.y-10;width=wolf?60:46;height=wolf?60:46;opacity=alpha*(f.markApplied?1:.60);if(wolf){const dx=q.x-f.x,dy=q.y-f.y;angle=Math.atan2(dy,dx);x=f.x+dx*.52;y=f.y+dy*.52-12;width=Math.min(r,Math.max(55,Math.hypot(dx,dy)));height=48;layer='ground';}break;}
  case 'fenrirMarkBurst':width=60;height=60;y-=9;frame= Math.min(7,4+Math.floor(p*4));break;
  case 'fenrirSweep':width=r*2;height=r*2;layer='ground';break;
 }
 return {row,atlas:wolf?'wolf':'human',frame:row*FENRIR_SKILL_FX_COLS+frame,x,y,width,height,angle,layer,opacity};
}
export function fenrirMarkVisual(e,players,now,reduced=false){
 const m=e.fenrirMark;if(e.hp<=0||!m||m.until<=now||!players.some(p=>p.id===m.owner&&p.hp>0&&p.job==='fenrir'))return null;
 return {row:6,frame:6*8+(reduced?3:2+Math.floor(now*6)%3),x:e.x+(e.kind==='boss'?35:20),y:e.y-12,width:24,height:24,angle:0,layer:'impact',opacity:Math.min(.96,(m.until-now)*3)};
}
export function fenrirPounceShadow(f,reduced=false){
 if(f.kind!=='chargeTrail'||!f.fenrirPounce||reduced)return null;
 return {atlas:f.wolf?'wolf':'human',frame:34,x:f.x,y:f.y+6,size:f.wolf?FENRIR_WOLF_SIZE:FENRIR_HUMAN_SIZE,flip:(f.dirX||0)<0,opacity:Math.min(.34,(f.ttl||0)/.23*.34)};
}
export function fenrirBloodParticles(f,p){
 if(f.kind!=='fenrirBloodReturn')return [];
 return [0,1,2,3].map(i=>{const t=cap(p+i*.12),x=f.x+(f.toX-f.x)*t,y=f.y+(f.toY-f.y)*t-Math.sin(Math.PI*t)*12;return {x,y,size:4.5-i*.5,alpha:.72*(1-t)};});
}
export function fenrirSkillGeometry(f){
 const r=f.radius||0,a=f.facing||0,base={x:f.x,y:f.y,radius:r,angle:a,role:'damage'};
 if(r<=0)return null;
 if(f.kind==='fenrirChargeRelease')return f.tier===2?{...base,shape:'circle'}:{...base,shape:'strip',halfWidth:FENRIR_CHARGE.firstWidth,back:0};
 if(['fenrirPounce','fenrirSweep'].includes(f.kind))return {...base,shape:'circle'};
 if(['fenrirFang','fenrirMark'].includes(f.kind))return {...base,shape:'strip',halfWidth:f.kind==='fenrirFang'?32:55,back:0};
 if(['fenrirClaw','fenrirBite'].includes(f.kind))return {...base,shape:'melee',halfWidth:f.kind==='fenrirBite'?48:76,back:4};
 return null;
}

// Separate multi-stage compositions of the painted ink cels. Ground layers
// stay under actors; all layers are localized contact ornament, not hitboxes.
export const FENRIR_COMBO_KINDS=Object.freeze(['fenrirMarkClawCombo','fenrirMarkBiteCombo','fenrirBloodCombo','fenrirFrostLink','fenrirArrowLink']);
export function fenrirComboFx(f,progress=0,reduced=false){
 if(!FENRIR_COMBO_KINDS.includes(f.kind))return [];
 const p=cap(progress),a=f.facing||0,fade=Math.min(1,p*5+.35,(1-p)*3),frame=reduced?3:Math.min(7,Math.floor(p*8)),out=[];
 const paint=(row,x,y,w,h,angle,opacity,layer='ground',offset=0)=>{const useRow=f.wolfCast&&row===5?4:row;out.push({row:useRow,atlas:f.wolfCast?'wolf':'human',frame:useRow*8+Math.min(7,Math.max(0,frame+offset)),x,y,width:w,height:h,angle,opacity:fade*opacity,layer});};
 const x=f.x,y=f.y;
 if(f.kind==='fenrirMarkClawCombo'){
  paint(6,x,y,72+20*p,72+20*p,-p*.5,.9,'ground',2);
  paint(1,x,y-5,90+14*p,66,a,.8,'ground',-1);
 }else if(f.kind==='fenrirMarkBiteCombo'){
  paint(6,x,y,88,88,p*.6,.95,'ground',2);
  paint(3,x-8*Math.cos(a),y-5,104,86,a,.95,'ground',-1);
  paint(5,x+12*Math.cos(a),y-8,65,34,a+Math.PI/2,.65,'ground',1);
 }else if(f.kind==='fenrirBloodCombo'){
  paint(3,x,y-4,76,66,a,.9,'ground',1);
  // Crescent pair rises away from the body, distinct from mark burst.
  paint(0,x-23,y-13-16*p,52,36,-.8,.9,'impact');
  paint(0,x+23,y-13-16*p,52,36,.8,.9,'impact');
 }else if(f.kind==='fenrirFrostLink'){
  paint(2,x,y,108,91,0,.83,'ground');
  paint(1,x,y-6,82,67,a,.87,'ground',1);
 }else{
  paint(6,x,y,88,88,0,.9,'ground',2);
  paint(5,x,y-6,114,54,a,.92,'ground',1);
 }
 return out;
}
