// Presentation only: authoritative strips and timing remain in treant-boss.mjs.
// The first curve joins the visible hand to the indicated lane, then the
// braided body undulates mildly inside the lane's center.
const clamp=x=>Math.max(0,Math.min(1,x));
export function treantVineGrowth(p){return 1-Math.pow(1-clamp(p/.76),2.3);}
export function treantVinePath(z,origin,side,baseAngle,progress=1,phase=0,count=20,hand=null){
 const dx=Math.cos(z.angle),dy=Math.sin(z.angle),sx=-dy,sy=dx;
 const bx=Math.cos(baseAngle),by=Math.sin(baseAngle);
 const root=hand||{x:origin.x-by*side*39+bx*8,y:origin.y+bx*side*39+by*8-25};
 const connector=Math.max(1,Math.hypot(root.x-z.x,root.y-z.y)),reach=Math.max(1,z.radius),length=(connector+reach)*clamp(progress);
 const control={x:z.x-dx*connector*.31,y:z.y-dy*connector*.31};
 return Array.from({length:count},(_,i)=>{
  const d=length*i/(count-1);
  if(d<connector){
   const u=d/connector,v=1-u;
   return {x:v*v*root.x+2*v*u*control.x+u*u*z.x,y:v*v*root.y+2*v*u*control.y+u*u*z.y};
  }
  const along=d-connector,u=along/reach,offset=Math.sin(u*Math.PI*3.1+phase)*Math.sin(Math.PI*u)*z.halfWidth*.125;
  return {x:z.x+dx*along+sx*offset,y:z.y+dy*along+sy*offset};
 });
}
