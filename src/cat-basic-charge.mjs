// The charge attack uses the regular basic attack's damage pipeline, but it
// does not repeat a passive hit trigger, skill cast, or skill evolution.
// The release is a short forward ink slash (instant impact, lingering art).
export const CAT_CHARGE=Object.freeze({
 first:Object.freeze({range:175,halfAngle:Math.PI/12,maxTargets:1,factor:1.5,name:'凝月刃'}),
 second:Object.freeze({range:160,halfAngle:Math.PI/4,maxTargets:3,factor:1,name:'月痕散華'}),
 marks:1,markSeconds:9
});
export const catChargeSpec=tier=>tier===1?CAT_CHARGE.first:tier===2?CAT_CHARGE.second:null;
export function catChargeContains(origin,enemy,angle,spec,assist=0){
 if(!spec)return false;
 const x=enemy.x-origin.x,y=enemy.y-origin.y,d=Math.hypot(x,y),r=Math.max(0,assist);
 // The existing dragon collider assistance is a target selection allowance,
 // not a larger attack effect or another target.
 const forward=x*Math.cos(angle)+y*Math.sin(angle),side=Math.abs(-x*Math.sin(angle)+y*Math.cos(angle));
 return forward>=0&&d<=spec.range+r+1e-8&&side<=forward*Math.tan(spec.halfAngle)+r+1e-8;
}
export function catChargeTargets(p,enemies,angle,tier,visible=()=>true,assist=()=>0){
 const spec=catChargeSpec(tier);if(!spec)return [];
 return enemies.filter(e=>e.hp>0&&!e.ritual&&!e.ritualAnchor&&!e.awakenTime&&catChargeContains(p,e,angle,spec,assist(e))&&visible(e)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)||String(a.id).localeCompare(String(b.id))).slice(0,spec.maxTargets);
}
export function catChargeOutline(f,steps=24){
 const s=catChargeSpec(f.tier);if(!s)return [];
 const a=f.facing||0;
 return [{x:f.x,y:f.y},...Array.from({length:steps+1},(_,i)=>{const b=a+s.halfAngle*(2*i/steps-1);return {x:f.x+Math.cos(b)*s.range,y:f.y+Math.sin(b)*s.range};})];
}
// Atlas cells use a left-center anchor. A common rectangular envelope is
// clipped to the exact sector at build time, so paint cannot promise more
// reach or a rear hit (the target cap remains independent of the visual).
export function catChargeVisual(f,progress,reduced=false){
 if(f?.kind!=='catChargeRelease')return null;const s=catChargeSpec(f.tier);if(!s)return null;
 const a=f.facing||0,p=Math.max(0,Math.min(1,progress)),i=reduced?1:Math.min(3,Math.floor(p*4)),opacity=reduced?.9:Math.min(1,(1-p)*3.4);
 const main={art:(f.tier===1?'catChargeBlade':'catChargeFan')+'ABCD'[i],x:f.x+Math.cos(a)*s.range/2,y:f.y+Math.sin(a)*s.range/2,width:s.range,height:2*s.range*Math.sin(s.halfAngle),angle:a,opacity,layer:'ground',role:'slash'};
 const mark=(f.contacts||[]).slice(0,s.maxTargets).filter(c=>Number.isFinite(c.x)&&Number.isFinite(c.y)).map(c=>({art:'catTwinMark'+'ABCD'[i],x:c.x,y:c.y+5,width:38,height:38,angle:0,opacity:opacity*.92,layer:'impact',role:'mark'}));
 return [main,...mark];
}
export function catChargeFallback(f,l){
 if(l.role==='mark')return [{color:0xe4c7ff,width:2,points:Array.from({length:11},(_,i)=>({x:l.x+Math.cos(.4+i*.46)*10,y:l.y+Math.sin(.4+i*.46)*10}))}];
 const s=catChargeSpec(f.tier),a=f.facing||0;
 return (f.tier===1?[0]:[-.58,0,.58]).map((b,i)=>({color:i%2?0xf3f3ff:f.tier===1?0xd0e5ff:0xe0c2ff,width:4,points:[.18,.42,.68,.9].map((r,j)=>{const ang=a+b*s.halfAngle+(j-1.5)*.07;return {x:f.x+Math.cos(ang)*s.range*r,y:f.y+Math.sin(ang)*s.range*r}})}));
}
