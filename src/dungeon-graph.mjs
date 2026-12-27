import {runeQuest} from './rune-quest.mjs';
// A bounded, bidirectional dungeon graph. Room state belongs to a node, not to
// the order the player walks through it. The story boss is always reachable by
// the main path, and the vault/shortcut are optional.
const pick=(a,r)=>a[Math.max(0,Math.min(a.length-1,Math.floor(r()*a.length)))];
export const GRAPH_ROUTE_NAMES={spring:'療癒泉',altar:'古森祭壇',hunter:'獵人石碑',ward:'守護石',flame:'靈火營地',treasure:'秘藏石室',trap:'機關藏寶室',elite:'菁英守衛廳',curse:'詛咒護符廳'};
export const GRAPH_GATE_POINTS={east:{x:870,y:320},west:{x:90,y:320},north:{x:480,y:90},south:{x:480,y:550},northwest:{x:315,y:85},southeast:{x:770,y:535}};
export function createDungeonGraph(waves,doorCounts,random=Math.random){
 const nodes={},edges=[];
 const node=(id,type,wave,x,y,name,route)=>nodes[id]={id,type,wave,x,y,name,route,visited:false,cleared:false};
 const edge=(a,b,aDoor,bDoor,extra={})=>edges.push({id:a+'>'+b,a,b,aDoor,bDoor,...extra});
 for(let n=1;n<=waves;n++)node('battle'+n,n===waves?'boss':'battle',n,(n-1)*2,1,n===waves?'首領殿':'魔物廳 '+n);
 node('hall','corridor',1,1,1,'回廊');
 edge('battle1','hall','east','west');edge('hall','battle2','east','west');
 for(let n=2;n<waves;n++)edge('battle'+n,'battle'+(n+1),'east','west');
 node('vault','vault',1,0,0,'精靈密庫','treasure');
 edge('battle1','vault','north','south',{lock:'bronze'});
 // This edge is unknown on both maps until the player inspects the crack in the vault.
 edge('vault','battle2','east','northwest',{secret:true,revealed:false});
 for(let n=1;n<waves;n++){
  const count=Math.max(1,Math.min(3,doorCounts[n-1]||1));
  if(count>=2){
   const route=pick(['spring','altar','hunter','ward','flame','treasure','trap'],random);
   node('branch'+n+'a','side',n,(n-1)*2,2,GRAPH_ROUTE_NAMES[route],route);
   edge('battle'+n,'branch'+n+'a','south','north');
  }
  if(count===3&&n!==1){
   const route=n===waves-1?'curse':pick(['elite','trap','treasure'],random);
   node('branch'+n+'b',route==='elite'||route==='curse'?'elite':'side',n,(n-1)*2,0,GRAPH_ROUTE_NAMES[route],route);
   edge('battle'+n,'branch'+n+'b','north','south');
  }
 }
 nodes.battle1.visited=true;
 return {nodes,edges,current:'battle1',states:{},runeVault:runeQuest(),runeEvent:null,runeLexicon:false,runeObjects:[],runeHold:{},vaultUnlocked:false,secretHold:0,notice:'',gates:[],crack:null,waves};
}
// Temporary combat-focused story route. Preserve the old graph generator
// and rune schemas so earlier suspended runs can finish without losing loot.
export function createCombatFocusGraph(waves){
 const nodes={},edges=[],sequence=[];
 const add=(id,type,wave,name,route)=>{nodes[id]={id,type,wave,x:sequence.length*2,y:1,name,route,visited:false,cleared:false};sequence.push(id);};
 for(let n=1;n<=waves;n++){
  if(n===waves)add('bossRest','corridor',n-1,'首領前回血池','spring');
  add('battle'+n,n===waves?'boss':'battle',n,n===waves?'首領殿':'魔物廳 '+n);
  if(n===1)add('hall','corridor',1,'寶箱回廊','chest');
 }
 for(let i=1;i<sequence.length;i++){const a=sequence[i-1],b=sequence[i];edges.push({id:a+'>'+b,a,b,aDoor:'east',bDoor:'west'});}
 nodes.battle1.visited=true;
 return {combatFocus:true,nodes,edges,current:'battle1',states:{},runeVault:runeQuest(),runeEvent:null,runeLexicon:false,runeObjects:[],runeHold:{},vaultUnlocked:false,secretHold:0,notice:'',gates:[],crack:null,waves};
}
export function linksFor(graph,id=graph.current,includeHidden=false){
 return graph.edges.filter(e=>(e.a===id||e.b===id)&&(includeHidden||!e.secret||e.revealed)).map(e=>({edge:e,to:e.a===id?e.b:e.a,door:e.a===id?e.aDoor:e.bDoor,locked:!!e.lock&&!graph.vaultUnlocked}));
}
export function discoverSecret(graph){const e=graph.edges.find(e=>e.secret&&!e.event);if(!e||e.revealed)return false;e.revealed=true;return true;}
export function graphProgress(graph){return graph?Object.values(graph.nodes).filter(n=>['battle','boss'].includes(n.type)&&n.cleared).length:0;}
export function mapModel(graph){
 if(!graph)return {rooms:[],links:[]};
 const seen=new Set(Object.values(graph.nodes).filter(n=>n.visited).map(n=>n.id));
 const known=new Set(seen);for(const n of seen)for(const l of linksFor(graph,n))known.add(l.to);
 return {rooms:Object.values(graph.nodes).filter(n=>known.has(n.id)).map(n=>({...n,name:n.visited?n.name:'未探索',type:n.visited?n.type:'unknown',current:graph.current===n.id})),
 links:graph.edges.filter(e=>known.has(e.a)&&known.has(e.b)&&(seen.has(e.a)||seen.has(e.b))&&(!e.secret||e.revealed)).map(e=>({a:e.a,b:e.b,secret:!!e.secret,locked:!!e.lock&&!graph.vaultUnlocked,walked:seen.has(e.a)&&seen.has(e.b)}))};
}

export function attachGraphEvent(graph,plan,def){
 if(!graph||!plan||!def)return graph;
 const n=graph.nodes['battle'+plan.at];if(!n||n.type!=='battle')return graph;
 const id='event'+plan.at,hidden=plan.kind==='shop';
 if(plan.kind==='puzzle')graph.runeEvent=runeQuest(0,0,1);
 graph.nodes[id]={id,type:'event',wave:n.wave,x:n.x+1,y:2,name:def.name,route:plan.kind,visited:false,cleared:false};
 graph.edges.push({id:n.id+'>'+id,a:n.id,b:id,aDoor:'southeast',bDoor:'south',event:true,secret:hidden,revealed:!hidden});
 return graph;
}
