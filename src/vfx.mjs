// The paint atlases are fixed GPU textures. No procedural emitter or texture
// upload per frame. Effects don't change combat hit time, position or radius.
export const FX_ATLASES=[
 ['slash','spin','charge','break','guardWarrior','arrow','rain','trap','backshot'],
 ['fireShot','fireBlast','ice','lightning','guardMage','bolt','poison','heal','hit'],
 ['foxFire','foxClone','foxCharm','foxRelease','moonBlade','moonStep','moonField','moonBurst','moonMark'],
 ['enemyFire','enemyIce','enemyPoison','enemyHeavy','enemyClaw','enemyGhost','enemyChain','enemyRing','enemyWing'],
 ['spin1','spin2','spin3','blast1','blast2','blast3','moon1','moon2','moon3'],
 ['rain1','rain2','rain3','release1','release2','release3','chain1','chain2','chain3']
];
const frames=Object.fromEntries(FX_ATLASES.flatMap((list,atlas)=>list.map((key,frame)=>[key,{atlas,frame}])));
export const fxFrame=key=>frames[key]||null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const safe=(n,f=0)=>Number.isFinite(n)?n:f;
export function fxLimits({cheap=false,animations=true}={}){
 return cheap?{shot:7,ground:4,impact:8,windup:3,total:22}:{shot:15,ground:8,impact:15,windup:6,total:44};
}
export function claimFx(count,limits,layer){if(!Object.hasOwn(limits,layer)||layer==='total'||count.total>=limits.total||count[layer]>=limits[layer])return false;count[layer]++;count.total++;return true;}
export function enemyArt(pattern='',monster='',ring=false){
 if(/鎖|囚籠/.test(pattern))return 'enemyChain';
 if(ring)return 'enemyRing';
 if(/龍息|熔龍/.test(pattern))return 'enemyFire';
 if(/狐火|九尾幻火/.test(pattern))return 'foxFire';
 if(/火|熔|燼/.test(pattern))return 'fireBlast';
 if(/冰|霜/.test(pattern))return 'enemyIce';
 if(/毒|孢/.test(pattern)||monster==='spore')return 'enemyPoison';
 if(/熔岩蜥撲擊/.test(pattern))return 'fireBlast';
 if(/狼牙|撲擊/.test(pattern)||monster==='wolf')return 'enemyClaw';
 if(/影翼/.test(pattern)||monster==='shadowbat')return 'enemyWing';
 if(/環刃|火環|月刃|地脈|印記/.test(pattern))return 'enemyRing';
 if(/幻|鏡|星靈/.test(pattern)||['phantom','wisp','mirror'].includes(monster))return 'enemyGhost';
 if(monster==='slime'||pattern==='彈跳撞擊')return 'hit';
 return 'enemyHeavy';
}
export function projectileArt(q,job){
 if(q.type==='fire')return 'fireShot';
 if(q.type==='foxfire'||q.type==='bolt'&&job==='fox')return 'foxFire';
 if(q.type==='bolt')return 'bolt';
 if(q.type==='moonBlade')return 'moonBlade';
 if(q.type==='rain')return 'rain';
 if(q.type==='arrow')return q.kind==='backshot'?'backshot':'arrow';
 return null;
}
const types={spin:'spin',charge:'charge',break:'break',fire:'fireBlast',ice:'ice',lightning:'lightning',rain:'rain',triple:'arrow',trap:'trap',backshot:'backshot',foxOrbit:'foxFire',foxClone:'foxClone',foxCharm:'foxCharm',foxRelease:'foxRelease',foxfire:'foxFire',moonBlade:'moonBlade',moonStep:'moonStep',moonField:'moonField',moonBurst:'moonBurst',heal:'heal',level:'heal',combo:'hit',hitSpark:'hit',playerImpact:'hit'};
export function effectArt(f,job){
 if(f.kind==='enemy'&&!f.text)return enemyArt(f.pattern,f.monster,!!f.inner);
 if(f.kind==='guard')return job==='mage'?'guardMage':'guardWarrior';
 if(f.kind==='slash')return job==='cat'?'moonBlade':'slash';
 if(f.kind==='attack')return job==='warrior'?'slash':job==='cat'?'moonBlade':job==='fox'?'foxFire':job==='mage'?'bolt':'arrow';
 return types[f.kind]||null;
}
const animated={spin:['spin1','spin2','spin3'],fireBlast:['blast1','blast2','blast3'],moonBurst:['moon1','moon2','moon3'],rain:['rain1','rain2','rain3'],foxRelease:['release1','release2','release3'],enemyChain:['chain1','chain2','chain3']};
const directional=new Set(['slash','charge','arrow','backshot','fireShot','bolt','moonBlade','moonStep','enemyClaw','enemyWing','enemyGhost']);
export const directionAware=art=>directional.has(art);
export function effectPose(art,progress,reduced=false){
 const p=clamp(safe(progress),0,1),seq=animated[art],key=seq?seq[reduced?1:p<.20?0:p<.76?1:2]:art;
 // A holdable, nonflashing middle pose is used for reduced motion.
 const size=reduced?1:seq ? .86+.18*p : .68+.35*Math.sin(p*Math.PI*.8);
 const alpha=reduced?.72:clamp((1-p)*3,.03,1);
 return {frame:fxFrame(key),key,size,alpha,angle:reduced||directionAware(art)?0:(art==='spin'?p*1.4:art==='foxRelease'||art==='moonField'?p*.7:0)};
}
export function effectProgress(f){const fallback=f.kind==='hitSpark'||f.kind==='playerImpact'?.2:f.kind==='slash'?.26:f.kind==='enemy'||f.kind==='fire'||f.kind==='rain'?.42:f.kind==='moonBurst'?.7:.45;return clamp(1-safe(f.ttl)/Math.max(.05,safe(f.visualDuration,fallback)),0,1)}
export function actorAttackPose(o,reduced=false){
 if(reduced)return {lean:0,squash:0,rotation:0};
 if(o.telegraph){const q=o.telegraph,p=clamp(1-safe(q.remaining)/Math.max(.1,safe(q.total,1)),0,1);return {lean:-2-4*p,squash:.05+.12*p,rotation:-.12-.18*p};}
 const r=clamp(safe(o.attackPose)/.26,0,1);
 return {lean:14*r,squash:-.11*r,rotation:.26*r};
}
