// Chapter 2 room 9: three distinct attacks with fixed, visible warning shapes.
export const FROST_BEAR_PATTERNS=Object.freeze(['寒霧扇息','冰柱直擊','冰錐亂降']);
export const frostBearPattern=p=>FROST_BEAR_PATTERNS.includes(p);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const circle=(x,y,radius)=>({x:clamp(x,42+radius,918-radius),y:clamp(y,42+radius,598-radius),radius,inner:0});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function frostBearTelegraph(e,target,random=Math.random){
 const angry=e.hp<e.maxHp*.48,phase3=!!e.phase3,n=Math.max(1,e.pattern||1),type=(n-1)%3,
  angle=dist(e,target)>.001?Math.atan2(target.y-e.y,target.x-e.x):Number.isFinite(e.facing)?e.facing:Math.PI/2;
 if(type===0)return {shape:'sector',x:e.x,y:e.y,angle,halfAngle:angry?.92:.84,radius:phase3?290:angry?278:260,remaining:1.48,pattern:FROST_BEAR_PATTERNS[0]};
 if(type===1)return {shape:'strip',x:e.x,y:e.y,angle,halfWidth:phase3?53:angry?48:43,radius:phase3?410:angry?390:360,remaining:1.42,pattern:FROST_BEAR_PATTERNS[1]};
 const radius=phase3?48:angry?46:44,count=phase3?9:angry?8:6;
 // One bounded target-area icicle, the rest in distinct random map cells.
 // Set all positions at warning time; no tracking after the telegraph.
 const zones=[circle(target.x+(random()-.5)*62,target.y+(random()-.5)*62,radius)],cells=[];
 for(let y=0;y<3;y++)for(let x=0;x<4;x++)cells.push({x:150+x*220,y:135+y*184});
 for(let i=cells.length-1;i>0;i--){const j=Math.floor(clamp(random(),0,.999999)*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
 const admit=z=>{if(zones.length<count&&zones.every(a=>dist(a,z)>=a.radius+z.radius+18))zones.push(z);};
 for(const c of cells)admit(circle(c.x+(random()-.5)*90,c.y+(random()-.5)*70,radius));
 for(const c of cells)admit(circle(c.x,c.y,radius));
 return {...zones[0],remaining:1.65,pattern:FROST_BEAR_PATTERNS[2],extra:zones.slice(1)};
}
