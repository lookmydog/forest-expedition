// Independent special stages: sparse flags preserve legacy profile checksums.
import {growth,STORY_HP,STORY_DAMAGE} from './combat-balance.mjs';
import {attackContains} from './attack-geometry.mjs';
import {hasAnyClear} from './difficulty.mjs';
export const RICE_QUEST_ID='rice-roll-family';
export const ADVENTURES=Object.freeze([{id:RICE_QUEST_ID,name:'迷途的飯香',reward:'旅途飯香驛站'}]);
export const RICE_WIDTH=4800,RICE_REST_WIDTH=960,RICE_REST_CHANCE=.10,RICE_REST_PITY=10;
export const RICE_VEHICLE_SPEED=92,RICE_VEHICLE_LEASH=250,RICE_REST_POINT=Object.freeze({x:470,y:365});
export const RICE_PACK_MARKS=Object.freeze([900,1850,2800,3750]);
export const RICE_FINISH=4650;
// Shallow meanders in the painted road (y≈200–440). Position-based so pausing
// or resuming a checkpoint cannot advance the route or randomly change lanes.
export function riceRoadY(x){
 const t=Math.max(0,Math.min(1,(x-165)/(RICE_FINISH-165)));
 const envelope=Math.min(1,t*10,(1-t)*10);
 return 320+envelope*(34*Math.sin(t*Math.PI*6)+9*Math.sin(t*Math.PI*10));
}
export const RICE_DIALOGUE=Object.freeze({
 request:[['老闆','旅人，能幫個忙嗎？這台胖卡在森林裡拋錨了，附近怪物一直靠近。我得先把車修好，能麻煩你保護我們一下嗎？'],['老闆娘','真的不好意思。等車子修好，我們請你吃飯捲！'],['小女兒','加油！我的飯捲娃娃也會替你加油！'],['玩家','放心修車吧，我會守住這裡。']],
 thanks:[['老闆','多虧你了，我們一家終於能平安離開這片森林。往後看見這輛胖卡，來挑一份餐點再出發！身上沒帶夠鍛造石也沒關係，那就由我們招待。'],['老闆娘','這份心意，就當我們一家送給你的旅途祝福。'],['小女兒','下次見！'],['玩家','一路平安，我們旅途中再見。']]
});
export const riceClears=source=>Object.fromEntries(ADVENTURES.filter(a=>source?.[a.id]===true).map(a=>[a.id,true]));
export function adventureRosterFlags(profiles){const all={};for(const p of Object.values(profiles||{}))Object.assign(all,riceClears(p?.adventureClears));return all;}
export const riceUnlocked=p=>p?.adventureClears?.[RICE_QUEST_ID]===true;
// Access and the permanent meal reward are distinct. Any character's recorded
// Stage 1 clear opens the adventure for the roster, without copying story clears.
export function riceAdventureReason(profiles,trial=false){
 return trial||Object.values(profiles||{}).some(p=>hasAnyClear(p,'forest'))?'':'通關第 1 關「暮色森林」後解鎖';
}
// Sparse account-wide ledger, carried by character profiles so existing local
// saves, checkpoints and backup formats work without a separate storage key.
export function sanitizeRicePity(value){
 const rolls=value?.rolls,misses=value?.misses;
 if(!Number.isSafeInteger(rolls)||rolls<1||!Number.isInteger(misses)||misses<0||misses>=RICE_REST_PITY||misses>rolls)return null;
 return {rolls,misses};
}
export function ricePityFromRoster(profiles){
 let latest=null;
 for(const p of Object.values(profiles||{})){
  const v=sanitizeRicePity(p?.riceRestPity);
  // A reset is a newer roll, never resurrect the old larger miss counter.
  if(v&&(!latest||v.rolls>latest.rolls||v.rolls===latest.rolls&&v.misses<latest.misses))latest=v;
 }
 return latest;
}
export function riceRestEligible(g,p,reward){
 // Only standard healing-pool rooms; no change to treasure or blessing chances.
 return !!(reward==='spring'&&g?.expedition&&!g.party&&!g.training&&!g.endgameMode&&!g.specialQuest&&!g.fenrirBossPreview&&!g.chapter4DevPreview&&!g.iceMobPreview&&!g.riceShopPreview&&riceUnlocked(p?.profile));
}
export function shouldRiceRest(g,p,reward,random=Math.random){
 return riceRestEligible(g,p,reward)&&((sanitizeRicePity(p.profile.riceRestPity)?.misses||0)>=RICE_REST_PITY-1||random()<RICE_REST_CHANCE);
}
// Called exactly once on first creation of an eligible corridor, not on
// re-entry, checkpoint restore, meal purchase or clearing the boss.
export function rollRiceRest(g,p,reward,random=Math.random){
 if(!riceRestEligible(g,p,reward))return false;
 const old=sanitizeRicePity(p.profile.riceRestPity)||{rolls:0,misses:0};
 const found=shouldRiceRest(g,p,reward,random);
 p.profile.riceRestPity={rolls:Math.min(Number.MAX_SAFE_INTEGER,old.rolls+1),misses:found?0:old.misses+1};
 return found;
}
// The existing traveling merchant uses forge stones. Do not add a second currency.
export const RICE_MENU=Object.freeze([
 Object.freeze({id:'riceRoll',name:'海苔飯捲',price:12,hp:.60,mp:0,ward:0,asset:'rice-menu-roll.webp',detail:'恢復 60% HP'}),
 Object.freeze({id:'riceTea',name:'奶綠',price:10,hp:0,mp:.60,ward:0,asset:'rice-menu-tea.webp',detail:'恢復 60% MP'}),
 Object.freeze({id:'riceSet',name:'飯捲套餐',price:18,hp:.45,mp:.45,ward:0,asset:'rice-menu-set.webp',detail:'恢復 45% HP、45% MP'}),
 Object.freeze({id:'riceDeluxe',name:'特製飯捲',price:20,hp:.30,mp:0,ward:.10,asset:'rice-menu-deluxe.webp',detail:'恢復 30% HP、下一場承傷 −10%'})
]);
export const riceRestOption=()=>({id:'rice',...RICE_REST_POINT,name:'飯香菜單',detail:'四款餐點・每次限一份・缺錢招待',color:0xefc973});
export const riceRestNear=(g,p)=>!!(g?.room?.riceRest&&g.room.rest?.reward==='rice'&&g.phase==='explore'&&!g.party&&!g.training&&p?.hp>0&&Math.hypot(p.x-RICE_REST_POINT.x,p.y-RICE_REST_POINT.y)<=105);
export const riceMenuAvailable=(g,p)=>riceRestNear(g,p)&&!g.room.rest.choice;
// One atomic transaction. Cost and benefits come exclusively from the server-side menu.
export function purchaseRiceMeal(g,id,mealId){
 const p=g?.players?.find(a=>a.id===id),meal=RICE_MENU.find(a=>a.id===mealId);
 if(!meal||!riceMenuAvailable(g,p)||!p.profile)return null;
 const r=g.room.rest,balance=Math.max(0,Math.floor(Number(p.profile.materials)||0));
 const free=balance<meal.price,paid=free?0:meal.price,hp0=p.hp,mp0=p.mp;
 if(paid)p.profile.materials=balance-paid;
 p.hp=Math.min(p.maxHp,p.hp+Math.ceil(p.maxHp*meal.hp));
 p.mp=Math.min(p.maxMp,p.mp+Math.ceil(p.maxMp*meal.mp));
 if(meal.ward)p.riceWardPending=true;
 r.choice=meal.id;r.hold=0;r.selected='';r.notice='今日售完';r.paid=paid;r.complimentary=free;r.receipt=meal.name+' · '+(free?'老闆招待':'鍛造石 −'+paid)+' · HP +'+Math.ceil(p.hp-hp0)+' · MP +'+Math.ceil(p.mp-mp0)+(meal.ward?' · 下一場承傷 −10%':'');
 return {meal:meal.id,paid,free,hp:p.hp-hp0,mp:p.mp-mp0,ward:meal.ward,text:r.receipt};
}
export function beginRiceWard(p){if(p.riceWardPending)p.riceWardActive=true;else delete p.riceWardActive;delete p.riceWardPending;}
export function endRiceWard(p){delete p.riceWardActive;}

export const riceRoomDoors=Object.freeze({west:{x:110,y:320},east:{x:RICE_REST_WIDTH-110,y:320}});
// Existing suspended wide rooms remain valid until the player leaves them.
export const RICE_LEGACY_REST_WIDTH=1728;
export function riceRestDoors(g){return g?.room?.arenaWidth===RICE_LEGACY_REST_WIDTH?{west:riceRoomDoors.west,east:{x:RICE_LEGACY_REST_WIDTH-110,y:320}}:riceRoomDoors;}
export function riceEscortProgress(v){return Math.max(0,Math.min(100,Math.floor(100*(v.x-165)/(RICE_FINISH-165))));}
export function riceFamilyIdle(role,time){const loop=((time%5600)+5600)%5600;const child=role==='child',t=(loop+(child?1400:0))%5600;const frame=child?(t>=3450&&t<4050?10:t>=1200&&t<1720?9:8):(t>=3250&&t<3900?7:t>=1700&&t<2350?5:4);return {frame,scale:1+Math.sin(t/5600*Math.PI*6)*.018};}
// Cosmetic, arc-length sampled playground route. Kept below the truck, away
// from the father, menu label and both doors; never affects collision or saves.
const RICE_CHASE_POINTS=[[267,406],[359,426],[390,486],[565,490],[710,478],[752,522],[685,573],[365,558],[238,485]];
const chaseSamples=[];let chaseLength=0,childLead=0;
for(let i=0;i<RICE_CHASE_POINTS.length;i++){
 const n=RICE_CHASE_POINTS.length,p0=RICE_CHASE_POINTS[(i+n-1)%n],p1=RICE_CHASE_POINTS[i],p2=RICE_CHASE_POINTS[(i+1)%n],p3=RICE_CHASE_POINTS[(i+2)%n];
 for(let j=0;j<32;j++){
  const t=j/32,t2=t*t,t3=t2*t,axis=k=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);
  const x=axis(0),y=axis(1),previous=chaseSamples.at(-1);
  if(previous)chaseLength+=Math.hypot(x-previous.x,y-previous.y);
  if(i===1&&j===0)childLead=chaseLength;
  chaseSamples.push({x,y,d:chaseLength});
 }
}
const chaseStart=chaseSamples[0],chaseEnd=chaseSamples.at(-1);
chaseLength+=Math.hypot(chaseStart.x-chaseEnd.x,chaseStart.y-chaseEnd.y);
chaseSamples.push({...chaseStart,d:chaseLength});
export const RICE_CHASE_SPEED=87;
function chasePoint(distance){
 const d=((distance%chaseLength)+chaseLength)%chaseLength;
 let lo=0,hi=chaseSamples.length-1;while(hi-lo>1){const mid=(lo+hi)>>1;if(chaseSamples[mid].d<=d)lo=mid;else hi=mid;}
 const a=chaseSamples[lo],b=chaseSamples[hi],f=(d-a.d)/(b.d-a.d);
 return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
}
export function riceFamilyChase(elapsedMs){
 const time=Math.max(0,Number.isFinite(elapsedMs)?elapsedMs:0),distance=Math.max(0,time-480)*.001*RICE_CHASE_SPEED;
 const actor=(child,offset)=>{
  const p=chasePoint(distance+offset),before=chasePoint(distance+offset-5),after=chasePoint(distance+offset+5),stride=time/105+(child?1:0);
  // Depart the former waiting positions smoothly when the shutters close.
  if(time<480){const f=time/480,from=child?[359,391]:[267,377];p.x=from[0]+(p.x-from[0])*f;p.y=from[1]+(p.y-from[1])*f;}
  return {...p,flip:after.x<before.x,frame:(child?4:0)+Math.floor(stride)%4,bob:Math.abs(Math.sin(stride*Math.PI/2))*2};
 };
 return {mother:actor(false,0),child:actor(true,childLead)};
}
export function setArenaWidth(g,width=960){
 if(width===960)delete g.arenaWidth;else g.arenaWidth=width;
 for(const p of g.players||[]){for(const o of [p,...(p.summons||[]),p.chargeBat].filter(Boolean)){if(width===960)delete o.arenaWidth;else o.arenaWidth=width;}}
}
export function riceQuestState(level,difficulty){
 return {id:RICE_QUEST_ID,room:1,status:'fight',wave:0,level:Math.max(1,Math.min(60,level||1)),difficulty,serial:0,pack:0,vehicle:null,dialogue:null,completed:false,failure:''};
}
const qnames=['林間遭遇','故障的胖卡','漫長的歸途'];
export function riceRoom(g,room){return {type:'normal',name:qnames[room-1],variant:0,openArena:true,riceRoom:room,arenaWidth:room===3?RICE_WIDTH:960};}
export function riceMobs(g,p,pack,centerX=480){
 const q=g.specialQuest,tier=q.difficulty,scale=growth(q.level)*(STORY_HP[tier]||1);
 const repairing=q.room===2,escort=q.room===3,first=q.room===1;
 const xs=escort?[centerX+170,centerX+225,centerX+180]:repairing?[200,760,480]:[235,725,510];
 const ys=escort?[210,432,100]:repairing?[190,440,115]:[175,220,425];
 const kinds=first?['slime','wolf','slime']:pack%2?['wolf','slime','wolf']:['slime','wolf','slime'];
 return kinds.map((kind,i)=>{
  let x=Math.max(65,Math.min((g.arenaWidth||960)-65,xs[i])),y=ys[i];
  // No attacker spawns on a living player or the vehicle, even if scouting ahead.
  if(Math.hypot(x-p.x,y-p.y)<125){y=y<320?95:545;if(Math.hypot(x-p.x,y-p.y)<125)x=Math.max(65,Math.min((g.arenaWidth||960)-65,x+160));}
  const hp=Math.round((kind==='wolf'?105:85)*scale*(repairing?1.12:escort?1.18:1));
  return {id:'rice-mob-'+(++q.serial),kind,x,y,hp,maxHp:hp,cd:.45+i*.35,slow:0,armor:0,frozen:0,pattern:0,riceMob:true,riceVehicleAttacker:escort&&i!==2,...(g.arenaWidth?{arenaWidth:g.arenaWidth}:{})};
 });
}
export function makeRiceVehicle(q){
 const hp=Math.round(220*growth(q.level));return {id:'rice-truck',x:165,y:320,hp,maxHp:hp,inv:0,walk:0,distance:0,blocked:false};
}
export const riceVehicle=g=>g?.specialQuest?.room===3&&g.specialQuest.vehicle?.hp>0?g.specialQuest.vehicle:null;
export function riceTask(g){
 const q=g?.specialQuest;if(!q)return '';
 if(q.room===1)return q.status==='gate'?'前往下一間，調查求救聲':'清除魔物 '+g.enemies.length+' 隻';
 if(q.room===2){if(q.status==='request')return '靠近胖卡與老闆交談';if(q.status==='defend')return '保護修車 · 第 '+q.wave+'/3 波 · 剩餘 '+g.enemies.length+' 隻';return '修理完成 · 一家三口已上車，前往護送入口';}
 if(q.status==='thanks'||q.status==='done')return '✓ 護送成功 · 一家三口已安全抵達';
 if(q.status==='failed')return q.failure||'護送失敗';
 const v=q.vehicle,percent=riceEscortProgress(v);if(percent===100)return g.enemies.length?'已抵達終點 · 清除剩餘魔物':'已抵達終點 · 請靠近胖卡';return '護送胖卡 · '+percent+'%'+(v.blocked?' · 清除附近魔物':v.waiting?' · 等待玩家靠近':v.x>=RICE_FINISH-350?' · 終點就在前方':'');
}
// Called after the normal player skill/target pipeline and mob deaths.
export function tickRiceVehicle(g,p,dt,spawn){
 const q=g.specialQuest,v=q.vehicle;if(!v||q.status!=='escort')return false;
 v.inv=Math.max(0,(v.inv||0)-dt);
 if(v.hp<=0||p.hp<=0){q.status='failed';q.failure=v.hp<=0?'胖卡無法繼續前進':'冒險者倒下';g.phase='lost';return true;}
 v.waiting=Math.hypot(p.x-v.x,p.y-v.y)>RICE_VEHICLE_LEASH;
 v.blocked=g.enemies.some(e=>e.hp>0&&Math.hypot(e.x-v.x,e.y-v.y)<165);
 const next=RICE_PACK_MARKS[q.pack];
 if(next!==undefined&&v.x>=next){spawn(q.pack,v.x);q.pack++;v.blocked=true;}
 const before=v.x;
 if(!v.waiting&&!v.blocked){
  v.x=Math.min(RICE_FINISH,v.x+dt*RICE_VEHICLE_SPEED);
  // Follow the curve with bounded lateral speed, including legacy straight-road saves.
  const dy=riceRoadY(v.x)-v.y,limit=dt*28;
  if(v.x>before)v.y+=Math.max(-limit,Math.min(limit,dy));
 }
 v.walk=v.x>before?1:0;v.distance+=v.x-before;
 if(v.x>=RICE_FINISH&&q.pack===RICE_PACK_MARKS.length&&!g.enemies.length&&Math.hypot(p.x-v.x,p.y-v.y)<240){q.status='thanks';q.dialogue={kind:'thanks',index:0};g.phase='explore';g.projectiles=[];g.hazards=[];return true;}
 return false;
}
export function riceVehicleDamage(g,e,zones,flash){
 const v=riceVehicle(g);if(!v||v.inv>0||!zones.some(z=>attackContains(v,z,35)))return 0;
 const q=g.specialQuest,raw=Math.round((e.kind==='wolf'?13:9)*growth(q.level)*(STORY_DAMAGE[q.difficulty]||1));
 v.hp=Math.max(0,v.hp-raw);v.inv=.38;flash('hurt',v.x,v.y-22,0,v.id,{text:'胖卡 −'+raw,ttl:.65,target:v.id});
 return raw;
}
// Dedicated small-mob behavior uses the regular engine hit, recoil, spell and
// enemyStrike pipelines. Only targeting and movement are special. No hidden invulnerability.
export function riceMobTick(g,e,player,taunt,dt,move,strike,flash){
 const v=riceVehicle(g),target=taunt||(e.riceVehicleAttacker&&v?v:player);if(!target)return;
 const dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy)||.001;
 e.slow=Math.max(0,(e.slow||0)-dt);
 if(e.frozen>0||e.stagger>0||e.blindUntil>g.time){e.walk=0;delete e.telegraph;delete e.leap;e.hopHeight=0;e.cd=Math.max(e.cd||0,.35);return;}
 if(e.leap){
  const q=e.leap,prev=q.elapsed;q.elapsed=Math.min(q.duration,q.elapsed+dt);const f=(q.elapsed-prev)/q.duration;
  move(e,(q.tx-q.ox)*f,(q.ty-q.oy)*f);e.hopHeight=Math.sin(Math.PI*q.elapsed/q.duration)*18;e.walk=1;
  if(q.elapsed>=q.duration-1e-8){e.hopHeight=0;delete e.leap;e.walk=0;strike(e,[{x:q.tx,y:q.ty,radius:q.radius}],q.pattern);e.attackPose=.26;e.cd=1.5;}
  return;
 }
 if(e.telegraph){e.walk=0;const a=e.telegraph;a.remaining-=dt;if(a.remaining>0)return;delete e.telegraph;
  const dx=a.x-e.x,dy=a.y-e.y,d=Math.hypot(dx,dy)||1,dist=Math.min(d,e.kind==='wolf'?155:118);
  e.leap={ox:e.x,oy:e.y,tx:e.x+dx/d*dist,ty:e.y+dy/d*dist,elapsed:0,duration:.28,radius:a.radius,pattern:a.pattern};e.facing=Math.atan2(dy,dx);return;}
 e.cd=Math.max(0,(e.cd||0)-dt);const range=e.kind==='wolf'?145:115;e.facing=Math.atan2(dy,dx);
 const busy=g.enemies.filter(a=>a!==e&&a.hp>0&&(a.telegraph||a.leap)).length;
 if(d<=range&&e.cd<=0&&busy<2){e.telegraph={x:target.x,y:target.y,radius:e.kind==='wolf'?55:49,total:.82,remaining:.82,pattern:e.kind==='wolf'?'狼牙撲擊':'彈跳撞擊'};e.walk=0;e.pattern++;return;}
 if(d>range*.70){const speed=(e.kind==='wolf'?116:82)*(e.slow>0?.45:1);move(e,dx/d*speed*dt,dy/d*speed*dt);e.walk=1;}else e.walk=0;
}
