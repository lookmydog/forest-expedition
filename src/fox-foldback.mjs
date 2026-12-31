// Stable persisted skill ID foxClone now maps to a movement-only skill;
// the basic-charge decoy has its own tier, lifetime and independent cooldown.
import {blocked} from './dungeon.mjs';
export const FOX_FOLD=Object.freeze({distance:115,window:2,returnRange:230,maxWindow:3.2,maxReturn:270,maxDistance:210,outTime:.30,backTime:.22,inv:.34});
export const FOX_CHARGE_DECOY=Object.freeze({ttl:3,cooldown:4.5,distance:80,radius:85,targets:3,damageFactor:1.05});
export function foxFoldSettings(p,rank=0,m={},talent=()=>0){
 return {distance:Math.min(FOX_FOLD.maxDistance,FOX_FOLD.distance+(m.back||0)+talent('f_back')),
  window:Math.min(FOX_FOLD.maxWindow,FOX_FOLD.window+.1*rank+talent('f_clonelife')+(m.returnWindow||0)+(p.foxRelease>0?.5:0)+(p.profile?.specialty==='foxfire'?.2:0)),
  returnRange:Math.min(FOX_FOLD.maxReturn,FOX_FOLD.returnRange+(m.returnRange||0)),inv:Math.min(.49,FOX_FOLD.inv+(m.inv||0))};
}
export function foxFoldDestination(p,ax,ay,distance,walls=[]){
 const q={x:p.x,y:p.y},n=Math.max(1,Math.ceil(distance/4));for(let i=1;i<=n;i++){const x=p.x+ax*distance*i/n,y=p.y+ay*distance*i/n;if(x<38||x>(p.arenaWidth||960)-38||y<38||y>602||blocked(x,y,walls,14))break;q.x=x;q.y=y;}return q;
}
export function foxFoldPathClear(p,anchor,walls=[]){
 const d=Math.hypot(anchor.x-p.x,anchor.y-p.y);
 if(d>(anchor.returnRange||FOX_FOLD.returnRange)+1e-8||d<1)return false;
 const n=Math.max(1,Math.ceil(d/4));
 for(let i=0;i<=n;i++){const x=p.x+(anchor.x-p.x)*i/n,y=p.y+(anchor.y-p.y)*i/n;if(x<38||x>(p.arenaWidth||960)-38||y<38||y>602||blocked(x,y,walls,14))return false;}
 return true;
}
export const foxFoldWindow=(p,time)=>!!p?.foxFold&&p.foxFold.until>time;
// Shared reason for the actual return gate and the button. A temporary
// out-of-range condition does not consume the remaining return window.
export function foxFoldReturnReason(g,p){
 const a=p?.foxFold;
 if(!a)return 'expired';
 if(!a.until)return 'outbound';
 if(!foxFoldWindow(p,g.time))return 'expired';
 if(p.hp<=0||p.disconnected)return 'inactive';
 if(p.amberFrozen||p.wardenBind)return 'bound';
 const d=Math.hypot(a.x-p.x,a.y-p.y);
 if(d>(a.returnRange||FOX_FOLD.returnRange)+1e-8)return 'distance';
 if(d<1)return 'origin';
 if(!foxFoldPathClear(p,a,g.walls||[]))return 'path';
 return 'ready';
}
export function foxFoldReturnReady(g,p){return foxFoldReturnReason(g,p)==='ready';}
export function foxFoldFeedback(g,p){
 if(p.foxFoldReturning)return {left:0,returning:true,ready:false,reason:'returning'};
 if(!p.foxFold)return null;
 const a=p.foxFold,reason=foxFoldReturnReason(g,p),busy=reason==='ready'&&!!(p.dodge||p.cast||p.chargeMotion||p.rescueCast);
 return {left:Math.max(0,(a.until||0)-g.time),pending:!a.until,ready:reason==='ready'&&!busy,reason:busy?'busy':reason,distance:Math.hypot(a.x-p.x,a.y-p.y),limit:a.returnRange||FOX_FOLD.returnRange};
}
export function foxDecoySpawn(p,ax,ay,walls=[]){
 // A grounded non-moving lure, offset from the caster and never across walls.
 for(const side of [0,.85,-.85,Math.PI]){
  const a=Math.atan2(ay,ax)+side,q=foxFoldDestination(p,Math.cos(a),Math.sin(a),FOX_CHARGE_DECOY.distance,walls);
  if(Math.hypot(q.x-p.x,q.y-p.y)>=32)return q;
 }
 return null;
}
export const foxDecoyReady=(p,time)=>!p.foxClone&&!(p.foxDecoyReadyAt>time);
