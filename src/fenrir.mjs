// Fenrir playable class and shared development lab definitions.
// All motion and effect timers are battle state, never persistent unlock data.
export const FENRIR_JOB='fenrir';
export const FENRIR_SETTINGS=[128,84,232,104,28,.42];
export const FENRIR_POWER_MAX=100;
export const FENRIR_FORM_SECONDS=7;
export const FENRIR_SKILLS=[
 {name:'霜牙裂爪',wolfName:'霜爪連撕',icon:'❄',cost:14,cd:3.2,damage:54,r:112,kind:'fenrirClaw'},
 {name:'雪狼撲擊',wolfName:'狼影突襲',icon:'➶',cost:16,cd:5,damage:57,r:84,kind:'fenrirPounce'},
 {name:'噬血狼牙',wolfName:'霜牙噬血',icon:'◆',cost:20,cd:7,damage:72,r:112,kind:'fenrirBite'},
 {name:'銀狼狂獵・獸化',wolfName:'銀狼狂獵・獸化',icon:'☾',cost:0,cd:1,damage:0,r:72,kind:'fenrirTransform'}
];
const opt=(id,name,desc,mods)=>({id,name,desc,mods});
export const FENRIR_EVOLUTIONS=[
 [opt('fen_wide','裂冰爪','雙爪斬擊範圍 +27。',{r:27}),opt('fen_rend','深霜撕裂','流血持續 +2 秒、每跳傷害 +4。',{bleedTime:2,bleed:4})],
 [opt('fen_long','雪原追獵','最大撲擊距離 +50。',{charge:50}),opt('fen_guard','霜甲落地','撲擊落地獲得 1.2 秒護盾。',{guard:1.2})],
 [opt('fen_lifebite','雪狼回生','嗜血咬擊對流血目標的回血 +3% 最大 HP。',{heal:.03}),opt('fen_ferocious','破膽狼牙','咬擊傷害 +30%。',{damage:1.3})],
 [opt('fen_longform','長夜狂獵','獸化持續時間 +1.5 秒。',{duration:1.5}),opt('fen_bastion','銀霜之身','獸化額外承傷 −6%。',{formDefense:.06})],
 [opt('fen_far','長牙寒風','射程 +35。',{r:35}),opt('fen_fangcheap','凝霜節制','MP −3。',{cost:-3})],
 [opt('fen_wardtime','寒流擴張','冰龍捲半徑 +10，不增加脈衝次數。',{r:10}),opt('fen_wardcheap','冰息','MP −3。',{cost:-3})],
 [opt('fen_marktime','長獵','刻痕延長 1 秒。',{duration:1}),opt('fen_markcheap','靜獵','MP −3。',{cost:-3})],
 [opt('fen_sweeprange','霜環','範圍 +15。',{r:15}),opt('fen_sweepslow','霜足','普通敵人緩速延長 0.5 秒。',{slow:.5})]
];
export const FENRIR_SPECIALTIES=[
 {id:'fen_ravager',name:'霜牙狂獵',icon:'❄',desc:'裂爪與撲擊傷害 +15%。'},
 {id:'fen_warden',name:'雪原守獵',icon:'☾',desc:'常態承傷 −6%，噬血狼牙回血 +2% 最大 HP。'}
];
export const FENRIR_SET={name:'銀狼之約',pieces:{weapon:'霜牙利爪',armor:'銀狼披肩',accessory:'月霜銀線'},two:'移速 +8%',three:'傷害 +10%、承傷 −6%',effects2:{speed:8},effects3:{fierce:10,ward:6}};
const n=(id,name,description,max,perRank,unit,requires=null,level=5,sign='+')=>({id,name,description,max,perRank,unit,requires,level,sign,advanced:level>5});
export const FENRIR_TALENT_TREES=[
 {id:'frostclaw',name:'霜牙之道',icon:'❄',description:'連擊與流血',nodes:[
  n('fn_edge','霜爪精進','普攻傷害',3,6,'%'),
  n('fn_claw','裂爪熟練','霜牙裂爪傷害',2,8,'%','fn_edge'),
  n('fn_bleed','凍裂創痕','流血每跳傷害',2,3,' 傷害','fn_claw'),
  n('fn_reach','冰爪伸展','裂爪攻擊距離',3,8,' 距離','fn_bleed',15),
  n('fn_bite','利牙精通','噬血狼牙傷害',3,8,'%','fn_reach',30),
  n('fn_bleedlife','深層獵痕','流血持續時間',3,.4,' 秒','fn_reach',30),
  n('fn_combo','三重獵殺','第三段普攻額外傷害',3,8,'%','fn_bite',45)
 ]},
 {id:'hunt',name:'追獵之道',icon:'➶',description:'移動、躲閃、追擊',nodes:[
  n('fn_dodge','雪地輕步','閃避冷卻',3,6,'%',null,5,'−'),
  n('fn_speed','追雪步法','移動速度',2,4,'%','fn_dodge'),
  n('fn_pounce','長牙飛撲','最大撲擊距離',2,18,' 距離','fn_speed'),
  n('fn_pouncedmg','獵殺衝擊','撲擊傷害',3,8,'%','fn_pounce',15),
  n('fn_perfect','凌霜迴避','完美閃避獵意',3,2,' 獵意','fn_pouncedmg',30),
  n('fn_rage','獵意升騰','直接命中獵意',3,1,' 獵意','fn_pouncedmg',30),
  n('fn_pouncecd','疾風獵殺','撲擊冷卻',3,5,'%','fn_perfect',45,'−')
 ]},
 {id:'wolf',name:'銀狼之道',icon:'☾',description:'變身與近戰續航',nodes:[
  n('fn_heal','嗜血復元','噬血狼牙回血量',3,1,'% HP'),
  n('fn_ward','雪狼韌性','承受傷害',2,3,'%','fn_heal',5,'−'),
  n('fn_formtime','月下狼魂','獸化持續時間',2,.35,' 秒','fn_ward'),
  n('fn_regen','雪地吐納','每秒 MP 回復',3,1,' MP/秒','fn_formtime',15),
  n('fn_wolfheal','銀狼生息','獸化命中回血量',3,.5,'% HP','fn_regen',30),
  n('fn_formward','銀霜護體','獸化額外承傷',3,2,'%','fn_regen',30,'−'),
  n('fn_awakening','狼魂復生','獸化啟動立即回血',3,2,'% HP','fn_wolfheal',45)
 ]}
];
export const isFenrir=p=>p?.job===FENRIR_JOB;
export const wolfForm=p=>isFenrir(p)&&(p.fenrirForm||0)>0;
export const fenrirModifiers=(p,tv=()=>0,evo=null)=>({speed:wolfForm(p)?1.10:1,attackCd:wolfForm(p)?1/1.20:1,defense:isFenrir(p)?(1-tv(p,'fn_ward')/100)*(p.profile.specialty==='fen_warden'?.94:1)*(wolfForm(p)?Math.max(.55,.88-tv(p,'fn_formward')/100-(evo?.mods?.formDefense||0)):1):1});
export function initFenrir(p){p.fenrirPower=0;p.fenrirForm=0;p.fenrirFormMax=FENRIR_FORM_SECONDS;p.fenrirTransition=0;p.fenrirRevert=0;p.fenrirHealCd=0;p.fenrirGainAt=-1;return p;}
export function fenrirGain(p,n){if(!isFenrir(p)||wolfForm(p)||p.hp<=0)return false;const before=p.fenrirPower||0;p.fenrirPower=Math.min(FENRIR_POWER_MAX,Math.max(0,before+n));return p.fenrirPower>before;}
export function fenrirTick(p,dt){
 if(!isFenrir(p))return false;
 const was=wolfForm(p);p.fenrirForm=Math.max(0,(p.fenrirForm||0)-dt);p.fenrirTransition=Math.max(0,(p.fenrirTransition||0)-dt);p.fenrirRevert=Math.max(0,(p.fenrirRevert||0)-dt);p.fenrirHealCd=Math.max(0,(p.fenrirHealCd||0)-dt);
 if(was&&!wolfForm(p)){p.fenrirRevert=.24;return true;}return false;
}
export function fenrirReady(p){return isFenrir(p)&&p.hp>0&&!wolfForm(p)&&(p.fenrirPower||0)>=FENRIR_POWER_MAX;}
export function fenrirActivate(p,rank=0,mods={},tv=()=>0){
 if(!fenrirReady(p))return false;
 p.fenrirFormMax=FENRIR_FORM_SECONDS+rank*.25+(mods.duration||0)+tv(p,'fn_formtime');
 p.fenrirForm=p.fenrirFormMax;p.fenrirPower=0;p.fenrirTransition=.32;p.fenrirRevert=0;
 p.hp=Math.min(p.maxHp,p.hp+Math.round(p.maxHp*tv(p,'fn_awakening')/100));return true;
}
export function fenrirDirectHit(p,time,kind,tv=()=>0){
 if(!isFenrir(p)||!['attack','fenrirClaw','fenrirPounce','fenrirBite','fenrirFang','fenrirMark','fenrirSweep'].includes(kind))return 0;
 if(!wolfForm(p)){if(p.fenrirGainAt!==time){p.fenrirGainAt=time;fenrirGain(p,(kind==='attack'?7:10)+tv(p,'fn_rage'));}return 0;}
 if(p.fenrirHealCd>0||p.hp<=0)return 0;
 p.fenrirHealCd=.8;const before=p.hp;p.hp=Math.min(p.maxHp,p.hp+Math.max(1,Math.round(p.maxHp*(.02+tv(p,'fn_wolfheal')/100))));return p.hp-before;
}
export function fenrirApplyBleed(e,p,damage,duration){
 if(e.hp<=0||e.ritualAnchor)return false;
 e.fenrirBleed={owner:p.id,damage:Math.max(damage,e.fenrirBleed?.owner===p.id?e.fenrirBleed.damage:0),remaining:duration,tick:e.fenrirBleed?.owner===p.id?Math.min(.8,e.fenrirBleed.tick):.8};return true;
}
export function fenrirBleeding(e,p){return e.fenrirBleed?.owner===p.id&&e.fenrirBleed.remaining>0;}
export function fenrirBleedTicks(e,dt){
 const b=e.fenrirBleed;if(!b)return 0;const elapsed=Math.min(dt,b.remaining);b.remaining=Math.max(0,b.remaining-dt);b.tick-=elapsed;
 let ticks=0;while(b.tick<=1e-8&&ticks<2){b.tick+=.8;ticks++;}
 const damage=b.damage*ticks;if(b.remaining<=1e-8)delete e.fenrirBleed;return damage;
}
// Sprite atlas rows retain consistent human/wolf registration. No gameplay
// effect reads frame progress, so low frame rate cannot alter hit timing.
export function fenrirSpriteFrame(p,time=0){
 const f=wolfForm(p),atlas=f||p.fenrirRevert>0?'wolf':'human';
 if(p.fenrirRevert>0)return {atlas:'wolf',index:p.fenrirRevert>.12?15:2};
 if(p.fenrirTransition>0)return {atlas:'wolf',index:p.fenrirTransition>.21?1:p.fenrirTransition>.10?2:3};
 if(p.dodge)return {atlas,index:f?14:8};
 if(p.chargeMotion?.kind==='fenrirPounce'){
  const progress=p.chargeMotion.elapsed/p.chargeMotion.duration;return {atlas,index:f?progress<.16?5:progress<.78?10:11:progress<.16?8:progress<.78?9:10};
 }
 const q=p.pose;if(q){const t=1-q.left/q.duration;
  if(['fenrirClaw','fenrirFang','fenrirSweep','fenrirMark'].includes(q.kind))return {atlas,index:f?t<.22?5:8:t<.2?4:t<.56?5:7};
  if(q.kind==='fenrirBite')return {atlas,index:f?t<.20?5:9:t<.24?12:13};
  if(q.kind==='fenrirPounce')return {atlas,index:f?11:10};
  if(q.kind==='slash')return {atlas,index:f?q.chain===3?9:8:q.chain===3?7:q.chain===2?6:5};
 }
 if(p.walk>.05)return {atlas,index:(f?6:2)+(Math.floor(time*10)%2)};
 return {atlas,index:f?Math.floor(time*3)%2?4:13:Math.floor(time*2)%2?0:1};
}
