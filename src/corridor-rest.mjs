import {riceRestOption} from './rice-adventure.mjs';
// A peaceful transition, not a maze. The same coordinates serve the scene,
// collision map, minimap and both directions of the connected graph.
export const CORRIDOR_DOORS=Object.freeze({west:{x:340,y:320},east:{x:620,y:320}});
export const CORRIDOR_CHEST=Object.freeze({x:480,y:214});
export const CORRIDOR_HOLD=.72;
export const CORRIDOR_OPTIONS=Object.freeze([
 {id:'spring',x:480,y:214,name:'療癒泉',detail:'HP +35% · MP +30%',color:0x9ce4ce},
 {id:'ward',x:480,y:214,name:'守護祝福',detail:'本次承傷 −10%',color:0xa5c6ef}
]);
export function corridorWalls(){
 // Four low side pillars frame an open central refuge, never obstructing
 // the direct 280-unit passage or either reward.
 return [{x:240,y:120,w:65,h:100},{x:655,y:120,w:65,h:100},{x:240,y:420,w:65,h:100},{x:655,y:420,w:65,h:100}];
}
// Roll once per expedition, then persist with the room. The ancient book
// is a separate quest prop and is never part of this reward lottery.
export const corridorReward=roll=>roll<1/3?'chest':roll<2/3?'spring':'ward';
export function newCorridorRest(reward=corridorReward(Math.random())){
 return {reward,choice:'',hold:0,selected:'',notice:'',receipt:'',options:reward==='rice'?[riceRestOption()]:CORRIDOR_OPTIONS.filter(o=>o.id===reward).map(o=>({...o}))};
}
export function tickCorridorRest(room,p,dt){
 const r=room.rest;if(!r||r.choice||p.hp<=0)return null;
 // The food truck is an explicit purchase, never an automatic walk-over charge.
 if(r.reward==='rice'){r.hold=0;r.selected='';return null;}
 const o=r.options.find(q=>Math.hypot(q.x-p.x,q.y-p.y)<39);
 if(!o){r.hold=0;r.selected='';r.notice='';return null;}
 if(o.id==='spring'&&p.hp>=p.maxHp&&p.mp>=p.maxMp){r.hold=0;r.selected='';r.notice='HP／MP 已滿，可稍後返回補給';return null;}
 if(r.selected!==o.id){r.selected=o.id;r.hold=0;}
 r.notice='';r.hold+=dt;if(r.hold<CORRIDOR_HOLD)return null;
 r.choice=o.id;r.hold=0;r.selected='';
 if(o.id==='spring'){
  const hp=p.hp,mp=p.mp;p.hp=Math.min(p.maxHp,p.hp+Math.ceil(p.maxHp*.35));p.mp=Math.min(p.maxMp,p.mp+Math.ceil(p.maxMp*.30));
  r.receipt='HP +'+Math.ceil(p.hp-hp)+' · MP +'+Math.ceil(p.mp-mp);
 }else{p.boons.defense+=.10;r.receipt='本次承傷 −10%';}
 return {...o,text:o.name+' · '+r.receipt};
}
