// Shared presentation geometry for the other four public professions.
// It reflects engine events/cast selection. It never calculates new damage.
import {warriorCircle,warriorStrip,warriorMelee,WARRIOR_REACH as WR} from './warrior-reach.mjs';
import {foxFoldSettings,foxFoldDestination,foxFoldPathClear} from './fox-foldback.mjs';
import {archerProjectileRange,archerBackPoint} from './archer-reach.mjs';
export const POLISHED_JOBS=['fox','cat','flower','summoner'];
const circles=new Set(['foxCharm','foxBind','foxfire','moonField','moonBurst','moonStep','bloomBurst','bloomField','healBloom','thornSeed','spiritBloom','dreamBurst','dreamStar','flowerGarden','flowerSeed']);
const support=new Set(['healBloom','pureDew','springWard']);
const stripKinds=new Set(['foxTail','moonTwin','moonReturn','moonStepPath']);
export function classImpactGeometry(f,job){
 if(!POLISHED_JOBS.includes(job)||!(f.radius>0))return null;
 if(job==='cat'&&f.kind==='slash'&&!f.text)return warriorMelee(f.x,f.y,f.facing||0,f.radius);
 if(stripKinds.has(f.kind)&&Number.isFinite(f.halfWidth))return warriorStrip(f.x,f.y,f.facing||0,f.radius,f.halfWidth,f.back||0);
 if(f.kind==='foxClone'&&!f.impact||f.kind==='foxCharm'&&Number.isFinite(f.fromX)&&Number.isFinite(f.fromY))return null;
 if(f.kind==='foxChargeBurst'||f.kind==='foxClone'||circles.has(f.kind)||f.kind==='pureDew'&&f.healRadius)return warriorCircle(f.x,f.y,f.healRadius||f.radius,support.has(f.kind)?'field':'damage');
 return null;
}
export function classPaintLayout(f,job){
 if(job==='cat'&&f.kind==='moonReap'&&Number.isFinite(f.hitX)&&Number.isFinite(f.hitY))return {x:f.hitX,y:f.hitY-8,width:78,height:76,angle:f.facing||0,contact:true};
 const z=classImpactGeometry(f,job);if(!z)return null;
 if(z.shape==='strip'||z.shape==='melee'){
  const c=Math.cos(z.angle),s=Math.sin(z.angle),offset=(z.radius-(z.back||0))/2;
  return {x:z.x+c*offset,y:z.y+s*offset,width:(z.radius+(z.back||0))/.96,height:z.halfWidth*2/.96,angle:z.angle};
 }
 // Keep paint below the true rim; a thin exact contour remains readable.
 return {x:z.x,y:z.y,width:z.radius*2.03,height:z.radius*2.03,angle:0};
}
const mark=(x,y,role='target')=>({shape:'target',x,y,role});
const path=(x,y,toX,toY)=>({shape:'move',x,y,toX,toY,role:'move'});
export function classAimGeometry(p,rt,point,{resolved,valid=true,pet,enemy,supportPoint,foxSoulTarget,talent=()=>0,variant=()=>false,now=0,walls=[],blocked=()=>false,visible=()=>true}={}){
 if(!POLISHED_JOBS.includes(p.job)||!rt?.base||!point||!valid)return [];
 const k=rt.base.kind,r=rt.r,m=rt.m||{},rank=rt.up.level-1,dx=point.x-p.x,dy=point.y-p.y,d=Math.hypot(dx,dy),a=d?Math.atan2(dy,dx):p.facing||0,c=Math.cos(a),s=Math.sin(a);
 const end=(range)=>({x:p.x+c*Math.min(d,range),y:p.y+s*Math.min(d,range)});
 const ground=resolved||end(p.job==='cat'?325:430),self=()=>warriorCircle(p.x,p.y,r),area=(q,rr,role='damage')=>warriorCircle(q.x,q.y,rr,role);
 const strip=(l,w,back=0)=>warriorStrip(p.x,p.y,a,l,w,back),ray=l=>({shape:'ray',x:p.x,y:p.y,toX:p.x+c*archerProjectileRange(p,a,l,blocked),toY:p.y+s*archerProjectileRange(p,a,l,blocked)});
 const retreat=dist=>{const q=archerBackPoint(p,a,dist,walls);return path(p.x,p.y,q.x,q.y)};
 const spec=p.profile?.specialty;
 if(k==='foxOrbit'||k==='foxRelease'||k==='foxDouble'||k==='moonVeil'||k==='summonResonance')return [];
 if(k==='foxClone'){if(p.foxFold?.until>now)return foxFoldPathClear(p,p.foxFold,walls)?[path(p.x,p.y,p.foxFold.x,p.foxFold.y)]:[];const f=foxFoldSettings(p,rank,m,talent),q=foxFoldDestination(p,c,s,f.distance,walls);return [path(p.x,p.y,q.x,q.y)];}
 if(k==='foxCharm')return visible(p.x,p.y,ground.x,ground.y)?[area(ground,r+(p.foxRelease>0?35:0))]:[];
 if(k==='foxTail')return [strip(165,87+(m.width||0)+(variant('fox_split')?20:0))];
 if(k==='foxSoul')return foxSoulTarget?[mark(foxSoulTarget.x,foxSoulTarget.y)]:[];
 if(k==='foxBind')return [area(ground,r+8*talent('f_kit_bind'))];
 if(k==='moonBlade')return [ray(325+(m.reach||0))];
 if(k==='moonStep'){const travel=Math.min(170+(m.charge||0)+talent('c_step'),Math.max(85,Math.min(d,325))),length=archerProjectileRange(p,a,travel,(x,y)=>blocked(x,y,14)),q={x:p.x+c*length,y:p.y+s*length};return [strip(length+WR.pierceFront,WR.pierceHalfWidth,WR.pierceBack),area(q,r),path(p.x,p.y,q.x,q.y)];}
 if(k==='moonField')return [area(visible(p.x,p.y,ground.x,ground.y)?ground:p,r+talent('c_field'))];
 if(k==='moonBurst'||k==='bloomBurst')return [self()];
 if(k==='moonTwin')return [strip(110+(m.r||0),60+(m.width||0))];
 if(k==='moonReturn')return [strip(125,58),retreat(90+(m.back||0)+10*talent('c_kit_return')+(variant('cat_shadow')?20:0))];
 if(k==='moonReap')return [strip(145+(m.r||0),75)];
 if(k==='vineBolt')return [ray(370+(m.reach||0))];
 if(k==='healBloom')return [area(supportPoint||p,r+talent('b_reach'),'field')];
 if(k==='bloomField')return [area(supportPoint||p,r+talent('b_fieldsize'))];
 if(k==='thornSeed')return [area(ground,r)];
 if(k==='springWard')return [mark((supportPoint||p).x,(supportPoint||p).y,'support')];
 if(k==='pureDew')return [area(supportPoint||p,45+(m.r||0),'field')];
 if(k==='spiritBloom'){const enhanced=p.kitZones?.some(z=>z.kind==='thornSeed'&&Math.hypot(z.x-ground.x,z.y-ground.y)<z.r+r);return [area(ground,r+(p.kitTimes?.springField>now?8*talent('b_kit_field'):0)+(enhanced&&variant('flower_seed')?20:0))];}
 if(k==='dreamBurst')return [area(point,r)];
 if(k==='dreamDeploy')return [area(ground,72+8*rank+(m.r||0),'field')];
 if(k==='dreamSwap')return pet?[path(p.x,p.y,pet.x,pet.y),mark(pet.x,pet.y,'support')]:[];
 if(k==='dreamProtect')return pet?[mark(pet.x,pet.y,'support')]:[];
 if(['summonWolf','summonBird','summonGolem'].includes(k))return pet&&enemy?[path(pet.x,pet.y,enemy.x,enemy.y),mark(enemy.x,enemy.y)]:[];
 return [];
}
