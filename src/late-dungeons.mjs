// Late-game dungeon behavior is separate from the original five stages.
// Circles use the same authoritative damage/telegraph geometry seen by players.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const circle=(x,y,radius,inner=0)=>({x:clamp(x,40,920),y:clamp(y,40,600),radius,inner});
export const lateStage=(stage)=>['volcano','castle','moonprison','frost','astral','bloom'].includes(stage);
export const rangedMonster=(kind)=>['spore','wisp','phantom','ember','mirror','shadowbat','ice_sprite','astrolabe','blight_sprite'].includes(kind);
export const armoredMonster=(kind)=>['sentry','haunted','locksentinel','star_knight','thornling'].includes(kind);
export const leapingMonster=(kind)=>['wolf','slime','lava_lizard','frost_wolf'].includes(kind);
export function lateTelegraph(stage,e,target){
 const angry=e.hp<e.maxHp*.48,n=e.pattern;
 if(e.kind==='lava_lizard')return {...circle(target.x,target.y,62),remaining:.72,pattern:'熔岩蜥撲擊'};
 if(e.kind==='ember')return {...circle(target.x,target.y,63),remaining:1.05,pattern:'餘燼落火'};
 if(e.kind==='haunted')return {...circle(target.x,target.y,70),remaining:.88,pattern:'幽甲重斬'};
 if(e.kind==='mirror')return {...circle(target.x,target.y,50),remaining:1.1,pattern:'鏡光雙擊',extra:[circle(target.x+(n%2?92:-92),target.y,48)]};
 if(e.kind==='shadowbat')return {...circle(target.x,target.y,55),remaining:.78,pattern:'影翼俯擊'};
 if(e.kind==='locksentinel')return {...circle(target.x,target.y,65),remaining:1.12,pattern:'月鎖束縛'};
 if(e.kind==='frost_wolf')return {...circle(target.x,target.y,64),remaining:.82,pattern:'霜牙撲擊'};
 if(e.kind==='ice_sprite')return {...circle(target.x,target.y,55),remaining:1.1,pattern:'冰晶寒刺',extra:[circle(target.x+(n%2?96:-96),target.y,44)]};
 if(e.kind==='astrolabe')return {...circle(target.x,target.y,53),remaining:1.15,pattern:'星墜雙擊',extra:[circle(target.x,target.y+(n%2?105:-105),48)]};
 if(e.kind==='star_knight')return {...circle(target.x,target.y,76),remaining:.95,pattern:'星庭斬擊'};
 if(e.kind==='thornling')return {...circle(target.x,target.y,73),remaining:.94,pattern:'荊棘刺擊'};
 if(e.kind==='blight_sprite')return {...circle(target.x,target.y,60),remaining:1.12,pattern:'枯萎毒花',extra:[circle(target.x+(n%2?98:-98),target.y,48)]};
 if(e.kind!=='boss'||!lateStage(stage))return null;
 if(stage==='bloom'){
  if(n%2===0)return {...circle(e.x,e.y,218,83),remaining:1.45,pattern:'腐化藤環',extra:angry?[circle(target.x,target.y,48)]:[]};
  const x=target.x,y=target.y;return {...circle(x,y,68),remaining:1.4,pattern:'枯花連爆',extra:[circle(x-112,y-65,52),circle(x+112,y+65,52),...(angry?[circle(x+112,y-65,48)]:[])]};
 }
 if(stage==='frost'){
  if(n%2===0)return {...circle(e.x,e.y,195,82),remaining:1.35,pattern:'寒極震波',extra:angry?[circle(target.x,target.y,47)]:[]};
  return {...circle(target.x,target.y,73),remaining:1.3,pattern:'冰魄裂晶',extra:[circle(target.x-105,target.y-70,52),circle(target.x+105,target.y+70,52),...(angry?[circle(target.x+105,target.y-70,49)]:[])]};
 }
 if(stage==='astral'){
  if(n%2===0)return {...circle(e.x,e.y,208,78),remaining:1.45,pattern:'星環裁決',extra:angry?[circle(target.x,target.y,51)]:[]};
  const x=target.x,y=target.y;
  return {...circle(x,y,65),remaining:1.4,pattern:'星墜交錯',extra:[circle(x-116,y,50),circle(x+116,y,50),...(angry?[circle(x,y-110,50),circle(x,y+110,50)]:[])]};
 }
 if(stage==='moonprison'){
   if(n%2===0)return {...circle(e.x,e.y,190,76),remaining:1.35,pattern:'鎖月囚籠',extra:angry?[circle(target.x,target.y,48)]:[]};
   return {...circle(target.x,target.y,62),remaining:1.15,pattern:'幽鎖追擊',extra:[circle(target.x-115,target.y,50),...(angry?[circle(target.x+115,target.y,50)]:[])]};
 }
 if(stage==='volcano'){
  if(n%2===0){return {...circle(e.x,e.y,188,80),remaining:1.35,pattern:'熔龍火環',extra:angry?[circle(target.x,target.y,55)]:[]};}
  return {...circle(target.x,target.y,78),remaining:1.3,pattern:'龍息熔流',extra:[circle(target.x+90,target.y+50,55),...(angry?[circle(target.x-90,target.y-50,55)]:[])]};
 }
 if(n%2===0){
  // Alternating cross-room sweep: there is always a clear gap perpendicular
  // to the announced line; phase two adds a delayed-looking third mirror.
  const dx=n%4===0?100:0,dy=n%4===0?0:100;
  return {...circle(target.x,target.y,64),remaining:1.4,pattern:'幻鏡列陣',extra:[circle(target.x-dx,target.y-dy,58),circle(target.x+dx,target.y+dy,58)]};
 }
 return {...circle(e.x,e.y,176,72),remaining:1.2,pattern:'幻王月刃',extra:angry?[circle(target.x,target.y,48)]:[]};
}
export function lateGround(stage,position,hard){
 if(stage==='volcano')return [{...circle(position.x,position.y,70),remaining:1.35,kind:'熔岩地裂'},...(hard?[{...circle(position.x+125,position.y-75,52),remaining:1.85,kind:'熔岩地裂'}]:[])];
 if(stage==='moonprison')return [{...circle(position.x,position.y,100,38),remaining:1.4,kind:'鎖月印記'},...(hard?[{...circle(position.x+112,position.y-65,54),remaining:1.75,kind:'鎖月印記'}]:[])];
 if(stage==='frost')return [{...circle(position.x,position.y,82),remaining:1.45,kind:'霜晶裂隙'},...(hard?[{...circle(position.x-115,position.y+72,55),remaining:1.8,kind:'霜晶裂隙'}]:[])];
 if(stage==='astral')return [{...circle(position.x,position.y,115,44),remaining:1.5,kind:'星墜印記'},...(hard?[{...circle(position.x+115,position.y-80,55),remaining:1.9,kind:'星墜印記'}]:[])];
 if(stage==='bloom')return [{...circle(position.x,position.y,105,39),remaining:1.4,kind:'枯根侵蝕'},...(hard?[{...circle(position.x+110,position.y-65,56),remaining:1.8,kind:'枯根侵蝕'}]:[])];
 if(stage==='castle')return [{...circle(position.x,position.y,112,44),remaining:1.45,kind:'幻鏡裂隙'},...(hard?[{...circle(position.x-115,position.y+65,52),remaining:1.85,kind:'幻鏡裂隙'}]:[])];
 return null;
}
