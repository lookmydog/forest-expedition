import {C6_FX} from './chapter-six.mjs';
const cap=x=>Math.max(0,Math.min(1,x)),key='chapter6-boss-ink';
const polar=(z,r,a)=>[z.x+r*Math.cos(a),z.y+r*Math.sin(a)];
export function c6ImpactInk(z,t=cap(1-z.ttl/(z.visualDuration||.52))){
 const v=C6_FX[z.pattern];if(!v||!(z.radius>0))return [];
 const r=z.radius,head=z.angle||0,u=cap(t),a=z.active?1:cap((1-u)*2),out=[];
 const stamp=(x,y,w,h,angle=0,alpha=1)=>{if(w>0&&h>0&&a>0)out.push({key,frame:v.frame,x,y,w,h,angle,alpha:alpha*a});};
 if(z.shape==='strip'){
  const w=2*z.halfWidth;
  if([2,9,15,22,26].includes(v.style)){stamp(...polar(z,r*.5,head),r,w,head,.9);}
  else {const parts=Math.max(1,Math.min(6,Math.ceil(r/150)));for(let i=0;i<parts;i++){const f=(i+.5)/parts;stamp(...polar(z,r*f,head),r/parts,w,head,.94);}}
 }else if(z.shape==='sector'){
  const dist=r*.55,rr=Math.min(r-dist,dist*Math.sin(z.halfAngle))*.94;stamp(...polar(z,dist,head),rr*2,rr*2,head,.98);
  for(const f of [-.6,.6]){const a=head+z.halfAngle*f,dist=r*.76,rr=Math.min(r-dist,dist*Math.sin(z.halfAngle*(1-Math.abs(f))))*.93;stamp(...polar(z,dist,a),rr*2,rr*2,a,.5);}
 }else if(z.inner){
  const m=(r+z.inner)/2,w=(r-z.inner)*.94,count=Math.max(6,Math.min(18,Math.ceil(Math.PI*2*m/(w*1.4))));
  for(let i=0;i<count;i++){const a=i/count*Math.PI*2+u*.35;stamp(...polar(z,m,a),w,w,a,.9);}
 }else {const s=.70+.25*Math.sin(Math.PI*cap(u));stamp(z.x,z.y,r*2*s,r*2*s,[8,15,27].includes(v.style)?u*1.7:0,.98);}
 return out;
}
export function c6ShotInk(q,time=0){const v=C6_FX[q.pattern];if(!v)return [];const a=q.angle||0,r=q.radius;return [{key,frame:v.frame,x:q.x,y:q.y,w:r*2.35,h:r*1.8,alpha:.98,angle:a},{key,frame:v.frame,x:q.x-Math.cos(a)*r*1.6,y:q.y-Math.sin(a)*r*1.6,w:r*1.8,h:r*1.4,alpha:.35,angle:a}];}
export function c6PoolInk(p,time=0){return c6ImpactInk({...p,active:true},.2+.15*Math.sin(time*1.8)).map(x=>({...x,alpha:.52*x.alpha}));}
export function c6ActorInk(e,time=0){const p=e.c5Shield?.pattern,q=e.telegraph,out=[];
 if(p&&C6_FX[p])out.push({key,frame:C6_FX[p].frame,x:e.x,y:e.y-6,w:181,h:135,angle:0,alpha:.58});
 if(q?.pull||q?.push)for(const z of [q,...(q.extra||[])])out.push(...c6ImpactInk({...z,pattern:q.pattern,active:true},.2+Math.sin(time*1.7)*.15).map(t=>({...t,alpha:.36*t.alpha})));
 if(e.c5Transform>0)out.push({key,frame:C6_FX['終末沉潮'].frame,x:e.x,y:e.y,w:230,h:200,angle:time*.22,alpha:.62});
 return out;
}
