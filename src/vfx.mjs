// The paint atlases are fixed GPU textures. No procedural emitter or texture
// upload per frame. Effects don't change combat hit time, position or radius.
export const FX_ATLASES=[
 ['slash','spin','charge','break','guardWarrior','arrow','rain','trap','backshot'],
 ['fireShot','fireBlast','ice','lightning','guardMage','bolt','poison','heal','hit'],
 ['foxFire','foxClone','foxCharm','foxRelease','moonBlade','moonStep','moonField','moonBurst','moonMark'],
 ['enemyFire','enemyIce','enemyPoison','enemyHeavy','enemyClaw','enemyGhost','enemyChain','enemyRing','enemyWing'],
 ['spin1','spin2','spin3','blast1','blast2','blast3','moon1','moon2','moon3'],
 ['rain1','rain2','rain3','release1','release2','release3','chain1','chain2','chain3'],
 ['sweepA','sweepB','sweepC','sweepD','clawA','clawB','clawC','clawD','frostA','frostB','frostC','frostD','wardA','wardB','wardC','wardD'],
 ['foxFlameA','foxFlameB','foxFlameC','foxFlameD','charmA','charmB','charmC','charmD','cloneA','cloneB','cloneC','cloneD','crescentA','crescentB','crescentC','crescentD'],
 ['lanceThrustA','lanceThrustB','lanceThrustC','lanceThrustD','lanceSweepA','lanceSweepB','lanceSweepC','lanceSweepD','lanceRetreatA','lanceRetreatB','lanceRetreatC','lanceRetreatD','lanceParryA','lanceParryB','lanceParryC','lanceParryD'],
 ['vineA','vineB','vineC','vineD','healBloomA','healBloomB','healBloomC','healBloomD','bloomFieldA','bloomFieldB','bloomFieldC','bloomFieldD','bloomBurstA','bloomBurstB','bloomBurstC','bloomBurstD']
];
export const atlasCellSize=i=>i===9?144:i===8?128:i===7?112:i===6?160:192;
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
 if(/熔岩蜥撲擊/.test(pattern))return 'enemyClaw';
 if(/火|熔|燼/.test(pattern))return 'fireBlast';
 if(/星墜|星環裁決/.test(pattern))return ring?'enemyRing':'enemyGhost';
 if(/冰|霜|寒極/.test(pattern))return 'enemyIce';
 if(/荊棘刺擊|薔薇斬擊|甲蟲衝撞|古根狼撲擊/.test(pattern))return 'enemyClaw';
 if(/腐化藤環/.test(pattern))return 'enemyRing';
 if(/幽蘭|種燈|花粉星落|蜜晶/.test(pattern))return 'enemyGhost';
 if(/深根束縛|根脈束縛/.test(pattern))return 'enemyChain';
 if(/黑薔薇|花龍|古根震環/.test(pattern))return ring?'enemyRing':'enemyGhost';
 if(/枯花連爆|枯根侵蝕/.test(pattern))return 'enemyPoison';
 if(/毒|孢/.test(pattern)||monster==='spore')return 'enemyPoison';
 if(/狼牙|撲擊/.test(pattern)||monster==='wolf')return 'enemyClaw';
 if(/影翼/.test(pattern)||monster==='shadowbat')return 'enemyWing';
 if(/環刃|火環|月刃|地脈|印記/.test(pattern))return 'enemyRing';
 if(/幻|鏡|星靈/.test(pattern)||['phantom','wisp','mirror'].includes(monster))return 'enemyGhost';
 if(monster==='slime'||pattern==='彈跳撞擊')return 'hit';
 return 'enemyHeavy';
}
export function projectileArt(q,job){
 if(q.type==='vineBolt'||job==='flower'&&['bolt','vine'].includes(q.type))return 'vineA';
 if(q.type==='summonFeather')return 'arrow';
 if(q.type==='fire')return 'fireShot';
 if(q.type==='foxfire'||q.type==='bolt'&&job==='fox')return 'foxFire';
 if(q.type==='bolt')return 'bolt';
 if(q.type==='moonBlade')return 'moonBlade';
 if(q.type==='rain')return 'rain';
 if(q.type==='arrow')return q.kind==='backshot'?'backshot':'arrow';
 return null;
}
const types={lanceThrust:'lanceThrustA',lanceSweep:'lanceSweepA',lanceRetreat:'lanceRetreatA',lanceParry:'lanceParryA',summonWolf:'foxClone',summonBird:'foxClone',summonGolem:'foxClone',summonAppear:'foxClone',summonFade:'foxClone',summonResonance:'moonBurst',summonBite:'enemyClaw',summonSmash:'enemyHeavy',summonFeather:'arrow',vineBolt:'vineA',vineImpact:'bloomBurstA',healBloom:'healBloomA',bloomField:'bloomFieldA',bloomBurst:'bloomBurstA',spin:'spin',charge:'charge',break:'break',fire:'fireBlast',ice:'ice',lightning:'lightning',rain:'rain',triple:'arrow',trap:'trap',backshot:'backshot',foxOrbit:'foxFire',foxClone:'foxClone',foxCharm:'foxCharm',foxRelease:'foxRelease',foxfire:'foxFire',moonBlade:'moonBlade',moonStep:'moonStep',moonField:'moonField',moonBurst:'moonBurst',heal:'heal',level:'heal',combo:'hit',hitSpark:'hit',playerImpact:'hit'};
export function effectArt(f,job){
 if(f.kind==='enemy'&&!f.text)return enemyArt(f.pattern,f.monster,!!f.inner);
 if(f.kind==='guard')return job==='mage'?'guardMage':'guardWarrior';
 if(f.kind==='slash')return job==='cat'?'moonBlade':'slash';
 if(f.kind==='attack')return job==='lancer'?'lanceThrustA':job==='warrior'?'slash':job==='cat'?'moonBlade':job==='fox'?'foxFire':job==='flower'?'vineA':['mage','summoner'].includes(job)?'bolt':'arrow';
 return types[f.kind]||null;
}
const animated={vineA:['vineA','vineB','vineC','vineD'],healBloomA:['healBloomA','healBloomB','healBloomC','healBloomD'],bloomFieldA:['bloomFieldA','bloomFieldB','bloomFieldC','bloomFieldD'],bloomBurstA:['bloomBurstA','bloomBurstB','bloomBurstC','bloomBurstD'],lanceThrustA:['lanceThrustA','lanceThrustB','lanceThrustC','lanceThrustD'],lanceSweepA:['lanceSweepA','lanceSweepB','lanceSweepC','lanceSweepD'],lanceRetreatA:['lanceRetreatA','lanceRetreatB','lanceRetreatC','lanceRetreatD'],lanceParryA:['lanceParryA','lanceParryB','lanceParryC','lanceParryD'],slash:['sweepA','sweepB','sweepC','sweepD'],charge:['sweepA','sweepB','sweepC','sweepD'],enemyClaw:['clawA','clawB','clawC','clawD'],ice:['frostA','frostB','frostC','frostD'],enemyIce:['frostA','frostB','frostC','frostD'],moonField:['wardA','wardB','wardC','wardD'],foxFire:['foxFlameA','foxFlameB','foxFlameC','foxFlameD'],foxCharm:['charmA','charmB','charmC','charmD'],foxClone:['cloneA','cloneB','cloneC','cloneD'],moonBlade:['crescentA','crescentB','crescentC','crescentD'],moonStep:['crescentA','crescentB','crescentC','crescentD'],spin:['spin1','spin2','spin3'],fireBlast:['blast1','blast2','blast3'],moonBurst:['moon1','moon2','moon3'],rain:['rain1','rain2','rain3'],foxRelease:['release1','release2','release3'],enemyChain:['chain1','chain2','chain3']};
const directional=new Set(['vineA','lanceThrustA','lanceRetreatA','slash','charge','arrow','backshot','fireShot','bolt','foxFire','moonBlade','moonStep','enemyClaw','enemyWing','enemyGhost']);
export const directionAware=art=>directional.has(art);
// Shared placement for the Phaser and skill guide canvas. Directional art
// extends forward from the caster rather than a misleading centered AoE.
export function lancerFxLayout(f){
 const kind=f.kind;if(!['lanceThrust','lanceSweep','lanceRetreat','lanceParry'].includes(kind))return null;
 const r=Math.max(16,safe(f.radius,35)),angle=safe(f.facing);
 if(kind==='lanceThrust'||kind==='lanceRetreat')return {x:f.x+Math.cos(angle)*r*.48,y:f.y+Math.sin(angle)*r*.48-10,size:Math.min(320,r*1.24),angle};
 return {x:f.x,y:f.y-(kind==='lanceParry'?18:3),size:Math.min(340,r*(kind==='lanceParry'?2.5:2.35)),angle:0};
}
// Match the real healing/attack area while avoiding large opaque foreground discs.
export function flowerFxLayout(f){
 const kind=f.kind,r=Math.max(16,safe(f.radius,28)),a=safe(f.facing);
 if(kind==='vineBolt')return {x:f.x+Math.cos(a)*22,y:f.y+Math.sin(a)*22-14,size:Math.max(65,r*1.85),angle:a,opacity:.92};
 if(kind==='vineImpact')return {x:f.x,y:f.y-8,size:r*1.9,angle:0,opacity:.82};
 if(kind==='healBloom')return {x:f.x,y:f.y,size:r*2.12,angle:0,opacity:.88};
 if(kind==='bloomField')return {x:f.x,y:f.y,size:r*1.55,angle:0,opacity:.52};
 if(kind==='bloomBurst')return {x:f.x,y:f.y,size:r*2.13,angle:0,opacity:.91};
 return null;
}
export function effectPose(art,progress,reduced=false){
 const p=clamp(safe(progress),0,1),seq=animated[art],idx=seq?.length===4?Math.min(3,Math.floor(p*4)):p<.20?0:p<.76?1:2,key=seq?seq[reduced?1:idx]:art;
 // The first visible impact must be immediate; its following frames dissipate rather than
 // sitting on the terrain. Four-frame brush strokes keep their proportions and anchor.
 const size=reduced?1:seq?.length===4?1:seq?.length===3?.86+.18*p:.78+.22*Math.sin(p*Math.PI);
 const alpha=reduced?.72:clamp((1-p)*2.6,.02,1);
 const angle=reduced?0:art==='spin'?p*2.5:art==='slash'?(p-.4)*.7:art==='foxRelease'?p*.8:art==='enemyClaw'?(p-.5)*.16:0;
 return {frame:fxFrame(key),key,size,alpha,angle};
}
const groundLoops={bloomFieldA:['bloomFieldA','bloomFieldB','bloomFieldC','bloomFieldD'],moonField:['wardA','wardB','wardC','wardD']};
export function sustainPose(art,t,ttl=Infinity,reduced=false){
 const seconds=Math.max(0,safe(t))/1000,cycle=seconds*(art==='moonField'?5:art==='bloomFieldA'?3.5:art==='foxFire'?8:3),p=cycle%1,seq=groundLoops[art];
 const fade=Number.isFinite(ttl)?clamp(ttl/.45,0,1):1;
 const key=seq?seq[reduced?1:Math.floor(cycle)%seq.length]:art;
 return {frame:fxFrame(key),key,size:reduced?1:.96+.04*Math.sin(seconds*4.6),alpha:fade*(reduced?.78:.72+.20*Math.sin(p*Math.PI)),angle:reduced?0:art==='foxRelease'?seconds*.9:art==='trap'||art==='moonField'||art==='bloomFieldA'?0:art==='foxFire'?Math.sin(seconds*4)*.13:Math.sin(seconds*2)*.10};
}
// Visual-only motion: directional windup, strike, settle. Timing comes from simulation.
export function playerCastPose(o,reduced=false){
 if(reduced||!o.pose)return {lean:0,squash:0,rotation:0,facing:o.facing||0};
 const q=o.pose;
 if(['warrior','cat'].includes(o.job)&&q.kind==='slash'&&q.windup===0){
  const p=clamp((q.duration-q.left)/q.duration,0,1),sweep=Math.sin(Math.PI*p);
  return {facing:q.facing??o.facing??0,lean:0,squash:0,rotation:(q.chain===2?-.22:q.chain===3?.31:.22)*sweep};
 }
 const elapsed=clamp(q.duration-q.left,0,q.duration),wind=clamp(q.windup||.05,.01,q.duration*.75),p=elapsed<wind?elapsed/wind:clamp((elapsed-wind)/(q.duration-wind),0,1);
 const melee=['slash','spin','charge','break','moonStep','moonBlade','lanceThrust','lanceRetreat','lanceSweep'].includes(q.kind),drawing=['draw','triple','rain','backshot'].includes(q.kind);
 const pull=elapsed<wind,release=Math.sin(p*Math.PI),facing=q.facing??o.facing??0;
 if(o.job==='warrior'&&o.walk>0&&['spin','break','guard'].includes(q.kind))return {facing,lean:0,squash:0,rotation:pull?-.10*p:.20*release};
 return {facing,lean:pull?-4*p:(melee?13:drawing?6:4)*(1-p),squash:pull?.12*p:-.10*release,rotation:pull?(melee?-.25:-.10)*p:(melee?.36:drawing?.14:.10)*(1-p)};
}
export function projectilePose(art,t,reduced=false){
 const seq=animated[art];if(!['vineA','foxFire','moonBlade'].includes(art)||!seq)return null;
 const key=seq[reduced?1:art==='vineA'?Math.floor(Math.max(0,safe(t))/115)%4:1+Math.floor(Math.max(0,safe(t))/110)%2];
 return {frame:fxFrame(key),key,size:1,alpha:1,angle:0};
}
export function effectProgress(f){const fallback=f.kind==='hitSpark'||f.kind==='playerImpact'?.2:f.kind==='slash'?.26:f.kind==='enemy'||f.kind==='fire'||f.kind==='rain'?.42:f.kind==='moonBurst'?.7:.45;return clamp(1-safe(f.ttl)/Math.max(.05,safe(f.visualDuration,fallback)),0,1)}
export function actorAttackPose(o,reduced=false){
 const facing=o.telegraph?safe(Math.atan2(o.telegraph.y-o.y,o.telegraph.x-o.x),safe(o.facing)):safe(o.attackFacing,safe(o.facing));
 if(reduced)return {lean:0,squash:0,rotation:0,facing};
 if(o.telegraph){const q=o.telegraph,p=clamp(1-safe(q.remaining)/Math.max(.1,safe(q.total,1)),0,1),melee=!['wisp','phantom','spore','ember','mirror'].includes(o.kind);return {lean:-(melee?7:3)*p,squash:.04+.16*p,rotation:-.10-.18*p,facing};}
 const r=clamp(safe(o.attackPose)/.26,0,1);
 return {lean:14*r,squash:-.11*r,rotation:.26*r,facing};
}
