import {recordPatrolTravel} from './patrol-motion.mjs';
import {BAG_LIMIT} from './inventory-management.mjs';
import {runeQuest} from './rune-quest.mjs';
// Optional encounters are per expedition, never part of the persisted save schema.
export const discoveries={
 secret:{name:'隱密寶庫',hint:'牆面隱約有一道裂縫',label:'裂縫石門',art:'wall'},
 merchant:{name:'旅商的歇腳處',hint:'聽見微弱的鈴聲',label:'旅商小徑',art:'merchant'},
 traveler:{name:'迷途旅人',hint:'遠處傳來求助聲',label:'求助聲',art:'traveler'},
 altar:{name:'遺忘的祭壇',hint:'地面浮現微光',label:'神秘刻印',art:'altar'}
};
export const HOLD_SECONDS=.72;
export function discoveryPlan(random=Math.random,waves=3){
 const r=random();if(!Number.isFinite(r)||r>=.76)return null;
 const kind=r<.24?'secret':r<.42?'merchant':r<.60?'traveler':'altar';
 const at=1+Math.floor(Math.max(0,Math.min(.999999,random()))*Math.max(1,waves-1));
 return {kind,at};
}
export function discoveryRoom(kind){
 const def=discoveries[kind],base={type:'discovery',event:kind,name:def.name,variant:0,clock:0,claimed:false,hold:0,selected:'',notice:'',object:null};
 if(kind==='secret'){const q=runeQuest(0,0,2);return {...base,puzzle:q,tablet:{x:480,y:135,id:'tablet',kind:'tablet'},console:{x:480,y:285,id:'roomMechanism',kind:'mechanism'},chest:{x:480,y:445,opened:false},notice:'閱讀石碑，再調查精靈機關'};}
 if(kind==='merchant')return {...base,npc:{x:480,y:110,art:'merchant'},options:[
  {id:'merchantGear',x:260,y:245,art:'chest',label:'史詩裝備',detail:'18 鍛造石 · 1 件'},
  {id:'merchantPotion',x:700,y:245,art:'supply',label:'藥水補給',detail:'6 鍛造石 · 補至 3 瓶'}]};
 if(kind==='traveler')return {...base,npc:{x:480,y:110,art:'traveler'},options:[
  {id:'travelerPotion',x:260,y:245,art:'supply',label:'分享藥水',detail:'消耗 1 瓶 · 稀有裝備＋鍛造石'},
  {id:'travelerGuide',x:700,y:245,art:'key',label:'指引出口',detail:'無消耗 · 6 鍛造石'}]};
 return {...base,npc:{x:480,y:110,art:'altar'},options:[
  {id:'altarBless',x:260,y:245,art:'seal',label:'接受庇護',detail:'本次承傷 −15%'},
  {id:'altarBoss',x:700,y:245,art:'wall',label:'解除古老封印',detail:'隱藏首領 · 傳說裝備'}]};
}
export function canRetreat(g,id){return !!(g?.expedition&&g.players?.length===1&&g.players[0].id===id&&g.players[0].hp>0&&['passage','explore'].includes(g.phase)&&!g.enemies?.some(e=>e.hp>0)&&g.portal?.kind!=='victory');}
export function nearby(p,o,r=44){return !!o&&Math.hypot(p.x-o.x,p.y-o.y)<r}
export function optionAffordability(p,id,g){
 if(id==='curseTrial'&&g?.graph&&Object.values(g.graph.nodes).some(n=>n.type==='boss'&&n.cleared))return '首領已擊敗，契約不再有效';
 if(id==='merchantRelief'&&p.hp>=p.maxHp)return '生命已滿';
 if(id==='merchantRelief'&&p.profile.materials<10)return '鍛造石不足';
 if(id==='curseTrial'&&p.hp<=Math.ceil(p.maxHp*.20))return '生命不足以締約';
 if(id==='merchantGear'&&p.profile.inventory.length>=BAG_LIMIT)return '背包已滿，請先整理';
 if(id==='merchantGear'&&p.profile.materials<18)return '鍛造石不足';
 if(id==='merchantPotion'&&p.potions>=3)return '藥水已滿';
 if(id==='merchantPotion'&&p.profile.materials<6)return '鍛造石不足';
 if(id==='travelerPotion'&&p.potions<1)return '沒有可分享的藥水';
 return '';
}

// Guardian-specific warnings, telegraph positions and actual hit radii use
// the same event payload, so the central safe area remains honest.
export function guardianTelegraph(e,target){
 const x=Math.max(55,Math.min(905,target.x)),y=Math.max(55,Math.min(585,target.y)),awake=e.phase2===true;
 if(e.pattern%3===0)return {x:e.x,y:e.y,radius:awake?136:115,inner:awake?53:44,remaining:1.05,pattern:'古印環震'};
 if(awake&&e.pattern%2===0)return {x,y,radius:72,remaining:.94,pattern:'雙重石印',extra:[{x:Math.max(55,Math.min(905,x+(x<480?120:-120))),y,radius:62}]};
 return {x,y,radius:awake?94:78,remaining:awake?.89:1.10,pattern:'古印震地'};
}

// The connected event rooms are separate from the legacy single-use detours.
// A run chooses just one; all event state lives on the graph node.
export const graphEvents={
 rescue:{name:'受困旅人的避難處',art:'traveler',hint:'救出旅人，護送至下一間主線房的安全撤離點'},
 curse:{name:'詛咒契約祭壇',art:'altar',hint:'衡量代價再決定是否締約'},
 shop:{name:'隱密旅商',art:'merchant',hint:'裂隙後傳來鈴聲，靠近停留探查'},
 puzzle:{name:'精靈星印殿',art:'seal',hint:'先在外側魔物廳閱讀古文，再調查精靈機關'},
 patrol:{name:'巡邏守衛廳',art:'guardian',hint:'保持距離可安全返回；靠近守衛進入戰鬥'}
};
export function graphEventPlan(random=Math.random,waves=3){
 const keys=Object.keys(graphEvents),index=Math.max(0,Math.min(keys.length-1,Math.floor(random()*keys.length))),at=2+Math.floor(Math.max(0,Math.min(.999999,random()))*Math.max(1,waves-2));
 return {kind:keys[index],at:Math.min(waves-1,at)};
}
export function graphEventRoom(kind){
 const def=graphEvents[kind],r={type:'discovery',event:kind,graphEvent:true,name:def.name,variant:0,clock:0,claimed:false,hold:0,selected:'',notice:def.hint,options:[]};
 if(kind==='shop')return {...r,npc:{x:480,y:110,art:'merchant'},options:[
  {id:'merchantGear',x:260,y:245,art:'chest',label:'史詩裝備',detail:'18 鍛造石 · 1 件'},
  {id:'merchantPotion',x:700,y:245,art:'supply',label:'藥水補給',detail:'6 鍛造石 · 補至 3 瓶'},
  {id:'merchantRelief',x:480,y:375,art:'supply',label:'修整補給',detail:'10 鍛造石 · 恢復 50% 最大HP'}]};
 if(kind==='curse')return {...r,npc:{x:480,y:110,art:'altar'},options:[
  {id:'altarBless',x:260,y:285,art:'seal',label:'淨化祭壇',detail:'無消耗 · 承傷 −15%'},
  {id:'curseTrial',x:700,y:285,art:'wall',label:'簽訂詛咒契約',detail:'消耗20%最大HP · 傷害+15% · 首領HP+30%／額外獎勵'}]};
 if(kind==='rescue')return {...r,npc:{x:480,y:120,art:'traveler'},rescue:{started:false},notice:'靠近旅人停留，開始跨房護送'};
 if(kind==='puzzle')return {...r,puzzle:runeQuest(0,0,1),console:{x:480,y:260,id:'roomMechanism',kind:'mechanism'},chest:{x:480,y:435,opened:false},notice:def.hint};
 return {...r,patrol:{x:280,y:190,points:[{x:280,y:190},{x:680,y:190},{x:680,y:355},{x:280,y:355}],next:1,speed:74,engaged:false,radius:100},notice:'守衛正在巡邏，靠近 100 範圍會開戰'};
}
export function advanceGraphPatrol(q,dt){
 const oldX=q.x,oldY=q.y,target=q.points[q.next],dx=target.x-q.x,dy=target.y-q.y,d=Math.hypot(dx,dy),s=Math.min(d,q.speed*dt);
 if(d<=s||d<.001){q.x=target.x;q.y=target.y;q.next=(q.next+1)%q.points.length;}else{q.x+=dx/d*s;q.y+=dy/d*s;}
 recordPatrolTravel(q,oldX,oldY);
}
