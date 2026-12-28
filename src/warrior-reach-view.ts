import {warriorOutline} from './warrior-reach.mjs';
// A fine ground-ink edge supplements the painted attack, rather than a large
// warning box. Render even when the mobile bitmap pool is exhausted.
export function warriorGround(g:any,z:any,opacity=1,aim=false){
 const p=warriorOutline(z),color=z.role==='field'?0xa4e3cf:0xffd49b;
 if(!p.length||opacity<=0)return;
 g.fillStyle(color,(aim?.09:.045)*opacity).fillPoints(p,true);
 g.lineStyle(aim?2.4:2.2,color,(aim?.85:.53)*opacity).strokePoints(p,true);
 if(!aim&&z.role==='damage'){
  // Sparse, painted glints along the real boundary, never beyond the area.
  for(let i=0;i<p.length;i+=Math.max(1,Math.floor(p.length/7))){
   const a=p[i],b=p[(i+1)%p.length],f=.28;
   g.lineStyle(1.3,0xfff2d0,.8*opacity).lineBetween(a.x,a.y,a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f);
  }
 }
}
