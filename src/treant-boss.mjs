// Stage 1: deterministic planting, four individual lobbed seeds, twin vine lanes.
import {blocked} from './dungeon.mjs';
export const TREANT_PATTERNS=Object.freeze(['食人花種植','種子砲彈','雙側藤蔓夾擊']);
export const TREANT_BITE='食人花咬擊'; // legacy checkpoint identifier
export const TREANT_SPIKES='藤刺反擊',TREANT_PELLET='食人花種彈',TREANT_SEED_COUNT=4,TREANT_SEED_TIME=.775,TREANT_RETRACT=.62,TREANT_FLOWER_CD=.5;
export const treantPattern=p=>TREANT_PATTERNS.includes(p)||p===TREANT_BITE||p===TREANT_SPIKES||p===TREANT_PELLET;
export const isTreant=(g,e)=>g.stage==='forest'&&e.kind==='boss'&&!e.secretGuardian;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const circle=(x,y,radius)=>({x:clamp(x,40+radius,920-radius),y:clamp(y,40+radius,600-radius),radius,inner:0});
export function plantingPositions(e,target,g){
 const existing=g.enemies.filter(a=>a.plantOwner===e.id&&a.hp>0&&a.kind==='treantFlower'&&e.id!=null),n=Math.max(0,(g.hard||e.phase2?3:2)-existing.length),angle=Math.atan2(target.y-e.y,target.x-e.x),positions=[];
 const candidates=[];if(!n)return [];
 for(const r of [145,195,240,295])for(const a of [-Math.PI/2,Math.PI/2,Math.PI,0,-Math.PI/3,Math.PI/3,-2*Math.PI/3,2*Math.PI/3]){
  candidates.push(circle(target.x+Math.cos(angle+a)*r,target.y+Math.sin(angle+a)*r,28));
 }
 const actors=[e,...g.players.filter(p=>p.hp>0),...g.enemies.filter(a=>a.hp>0)];
 for(const p of candidates)if(!blocked(p.x,p.y,g.walls,22)&&actors.every(a=>distance(a,p)>=82)&&[...positions,...existing].every(a=>distance(a,p)>=112)){positions.push(p);if(positions.length===n)break;}
 return positions;
}
export function treantSeed(e,target,index=1){
 return {x:clamp(target.x,38,922),y:clamp(target.y,38,602),radius:e.phase2?105:96,inner:0,pattern:TREANT_PATTERNS[1],shot:index,total:TREANT_SEED_TIME,remaining:TREANT_SEED_TIME,count:TREANT_SEED_COUNT};
}
export function treantTelegraph(e,target,g){
 const type=(Math.max(1,e.pattern)-1)%3;
 if(type===0){const zones=plantingPositions(e,target,g);if(!zones.length){e.pattern++;return treantSeed(e,target);}return {...(zones[0]||circle(e.x,e.y,28)),extra:zones.slice(1),plantCount:zones.length,pattern:TREANT_PATTERNS[0],remaining:1.05};}
 if(type===1)return treantSeed(e,target);
 const a=distance(e,target)>.001?Math.atan2(target.y-e.y,target.x-e.x):e.facing||0,sx=-Math.sin(a),sy=Math.cos(a);
 const halfWidth=e.phase2?87:77,gap=120,offset=gap/2+halfWidth;
 const lane=sign=>({shape:'strip',x:e.x+sx*offset*sign,y:e.y+sy*offset*sign,angle:a,halfWidth,radius:e.phase2?420:355});
 return {...lane(-1),extra:[lane(1)],remaining:.86,pattern:TREANT_PATTERNS[2],stage:1};
}
export function treantFlowerActors(e,zones,g){
 const hp=Math.max(10,Math.round(e.maxHp*.035));
 return zones.map((p,j)=>({id:e.id+'-flower-'+e.pattern+'-'+j,kind:'treantFlower',summoned:true,plantOwner:e.id,plantAge:0,x:p.x,y:p.y,hp,maxHp:hp,cd:1.1+j*.25,slow:0,armor:0,frozen:0,pattern:0,walk:0}));
}
export function treantDamageScale(pattern){return pattern===TREANT_PATTERNS[1]?.32:pattern===TREANT_PELLET?.15:pattern===TREANT_SPIKES?.65:pattern===TREANT_PATTERNS[2]?.82:1;}
export function treantSpikes(e,q){
 const other=q.extra?.[0],x=other?(q.x+other.x)/2:e.x,y=other?(q.y+other.y)/2:e.y;
 return {x,y,shape:'strip',angle:q.angle,halfWidth:60,radius:q.radius,pattern:TREANT_SPIKES,stage:2,remaining:TREANT_RETRACT,total:TREANT_RETRACT};
}
export const treantVineSequence=q=>q?.pattern===TREANT_PATTERNS[2]||q?.pattern===TREANT_SPIKES;
export function treantPellet(e,target){
 const a=Math.atan2(target.y-e.y,target.x-e.x),dx=Math.cos(a),dy=Math.sin(a);
 return {kind:'treantPellet',owner:e.id,bossOwner:e.plantOwner,x:e.x+dx*10,y:e.y+dy*10,angle:a,dx,dy,radius:8,ttl:1.65,hitIds:[]};
}

// Both vines are straight parallel lanes. No lateral sweep outside the warning.
export function treantVineSweep(z,side,progress){return {...z};}
