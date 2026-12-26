import {attackContains} from './attack-geometry.mjs';
import {balanced,stageHP} from './combat-balance.mjs';
// Optional expedition objectives. All state belongs to the room/expedition;
// no permanent profile changes beyond the single bounded objective reward.
export const OBJECTIVES=Object.freeze({
 ritualGuard:{name:'精靈祭壇防衛',start:'停留啟動祭壇 · 防守兩波魔物',reward:'保護成功・取得史詩裝備'},
 summoningNest:{name:'魔物召喚巢穴',start:'停留挑戰巢穴 · 優先摧毀召喚源',reward:'巢穴已摧毀・取得史詩裝備'},
 weakeningSeal:{name:'首領力量封印',start:'停留破壞封印 · 削弱本次主線首領',reward:'封印破壞・主線首領最大 HP −15%'}
});
const keys=Object.keys(OBJECTIVES);
export const BOSS_WEAKEN_FACTOR=.85;
export const OBJECTIVE_HOLD=.72;
export function attachDungeonObjective(graph,stageIndex,random=Math.random){
 // Leave the introductory first map unchanged on all difficulties. The new
 // optional branch is accessible before the first main boss, never required.
 if(!graph||stageIndex<1||!graph.nodes.battle1||graph.nodes.objective1)return false;
 const roll=Math.max(0,Math.min(.999999,Number(random())||0));
 const kind=keys[Math.floor(roll*keys.length)],id='objective1';
 graph.nodes[id]={id,type:'event',wave:1,x:1,y:0,name:OBJECTIVES[kind].name,route:kind,visited:false,cleared:false};
 graph.edges.push({id:'battle1>'+id,a:'battle1',b:id,aDoor:'southeast',bDoor:'south',objective:true});
 return true;
}
export function objectiveRoom(kind){
 const def=OBJECTIVES[kind];
 if(!def)return null;
 return {type:'discovery',graphEvent:true,event:kind,name:def.name,variant:0,clock:0,claimed:false,hold:0,selected:'',notice:def.start,options:[],
  objective:{kind,status:'ready',x:480,y:260,trigger:{x:480,y:385},hp:100,maxHp:100,wave:0,waves:kind==='ritualGuard'?2:1,summoned:0,maxSummoned:3,nextSummon:5,failed:false}};
}
export const objectiveInProgress=g=>g?.room?.objective?.status==='active'&&g.phase==='playing';
export function objectiveText(g){
 const r=g?.room,q=r?.objective;if(!q)return '';
 if(q.status!=='active')return r.notice;
 if(q.kind==='ritualGuard')return '防衛第 '+q.wave+'/'+q.waves+' 波 · 祭壇 '+Math.ceil(q.hp)+'/'+q.maxHp+' · 擊倒 '+g.enemies.filter(e=>e.hp>0).length+' 隻';
 if(q.kind==='summoningNest'){const nest=g.enemies.find(e=>e.objectiveKind==='summoningNest'&&e.hp>0);
  return nest?'摧毀巢穴 '+nest.hp+'/'+nest.maxHp+' · 援軍 '+q.summoned+'/'+q.maxSummoned+(q.summoned<q.maxSummoned?' · 下次 '+Math.max(0,Math.ceil(q.nextSummon))+'s':'・援軍已用盡'):'巢穴已破壞 · 清除剩餘魔物';}
 const seal=g.enemies.find(e=>e.objectiveKind==='weakeningSeal'&&e.hp>0);
 return seal?'破壞封印 '+seal.hp+'/'+seal.maxHp+' · 主線首領 HP −15%':'封印已破壞 · 擊退守衛';
}
export function objectiveBossFactor(g,e){
 if(!g?.graph||g.detour||!g.bossWeakened||g.graph.nodes[g.graph.current]?.type!=='boss'||e?.kind!=='boss')return 1;
 return BOSS_WEAKEN_FACTOR;
}
export function objectiveEligible(g){
 return !!(g?.graph&&!g.detour&&g.room?.objective?.kind&&g.players.length===1&&!g.party);
}
const pos=[{x:155,y:120},{x:805,y:120},{x:155,y:505},{x:805,y:505},{x:480,y:95},{x:480,y:545}];
function spawnMob(g,p,stage,index,tierHP,kind,n){
 const q=g.room.objective,s=pos.slice().sort((a,b)=>Math.hypot(b.x-p.x,b.y-p.y)-Math.hypot(a.x-p.x,a.y-p.y)).find(o=>g.enemies.every(e=>e.hp<=0||Math.hypot(e.x-o.x,e.y-o.y)>98))||pos[n%pos.length];
 const base=(balanced(g)?55*stageHP(index):(55+index*17)*(1+Math.min(.7,Math.max(0,p.profile.level-stage.level)*.025)))*tierHP;
 const hp=Math.max(25,Math.round(base));
 return {id:'objective-'+q.kind+'-'+q.wave+'-'+n,kind,...s,hp,maxHp:hp,cd:.75+(n%3)*.25,slow:0,armor:0,frozen:0,pattern:0,dot:0,dotTick:0,summoned:true,objectiveEnemy:true};
}
function spawnWave(g,p,stage,index,tierHP){
 const q=g.room.objective;q.wave++;
 const count=q.wave===1?2:3;
 for(let i=0;i<count;i++)g.enemies.push(spawnMob(g,p,stage,index,tierHP,stage.waves[q.wave===1?0:1][i%stage.waves[q.wave===1?0:1].length],i));
}
export function activateObjective(g,p,stage,index,tierHP){
 if(!objectiveEligible(g)||g.room.claimed||g.room.objective.status!=='ready'||g.phase!=='explore')return false;
 const r=g.room,q=r.objective;
 if(q.kind==='weakeningSeal'&&Object.values(g.graph.nodes).some(n=>n.type==='boss'&&n.cleared)){
  r.notice='首領已擊敗，力量封印已失效 · 可返回';return false;
 }
 q.status='active';g.phase='playing';g.graph.gates=[];g.projectiles=[];g.hazards=[];g.enemies=[];r.hold=0;
 const hp=Math.max(110,Math.round((balanced(g)?160*stageHP(index):160+index*34)*tierHP));
 if(q.kind==='ritualGuard')spawnWave(g,p,stage,index,tierHP);
 else{
  q.wave=1;
  g.enemies.push({id:'objective-target-'+q.kind,kind:'sentry',ritualAnchor:true,objectiveKind:q.kind,x:q.x,y:145,hp,maxHp:hp,cd:999,slow:0,armor:0,frozen:0,pattern:0,dot:0,dotTick:0});
  for(let i=0;i<2;i++)g.enemies.push(spawnMob(g,p,stage,index,tierHP,stage.waves[0][i],i));
 }
 r.notice=objectiveText(g);return true;
}
export function objectiveTarget(g,e,living){
 const q=g.room?.objective;if(!objectiveInProgress(g)||q.kind!=='ritualGuard'||!e.objectiveEnemy)return null;
 // Standing close to a monster pulls its attention away from the altar.
 // It remains possible for attacks aimed at a player next to the altar to hit both.
 if(living.some(p=>Math.hypot(p.x-e.x,p.y-e.y)<110))return null;
 return q;
}
export function strikeObjective(g,e,zones){
 const q=g.room?.objective;
 if(!objectiveInProgress(g)||q.kind!=='ritualGuard'||!e.objectiveEnemy||q.hp<=0)return 0;
 if(!zones.some(z=>attackContains(q,z)))return 0;
 const damage=g.difficulty==='abyss'?12:g.difficulty==='nightmare'?10:g.hard?9:7;
 q.hp=Math.max(0,q.hp-damage);return damage;
}
export function advanceObjective(g,p,stage,index,tierHP,dt){
 if(!objectiveInProgress(g))return null;
 const q=g.room.objective;
 if(q.kind==='ritualGuard'){
  if(q.hp<=0)return 'failed';
  if(!g.enemies.some(e=>e.hp>0)){if(q.wave>=q.waves)return 'success';spawnWave(g,p,stage,index,tierHP);}
 }else if(q.kind==='summoningNest'){
  const nest=g.enemies.find(e=>e.objectiveKind==='summoningNest'&&e.hp>0);
  if(nest&&q.summoned<q.maxSummoned){
   q.nextSummon-=dt;
   if(q.nextSummon<=0){q.summoned++;q.nextSummon=5;g.enemies.push(spawnMob(g,p,stage,index,tierHP,stage.waves[1][q.summoned%stage.waves[1].length],2+q.summoned));}
  }
  if(!g.enemies.some(e=>e.hp>0))return 'success';
 }else if(!g.enemies.some(e=>e.hp>0))return 'success';
 g.room.notice=objectiveText(g);return null;
}
