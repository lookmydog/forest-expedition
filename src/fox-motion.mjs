// The original painted sprite stays intact. Only the tail fan's outer pixels
// are displaced; the face, kimono and feet remain pinned. Each lobe has a
// phase offset, so the fan breathes instead of rocking like a rigid board.
const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
export const FOX_FRAMES=24;
export const FOX_PERIOD=2400;
export function tailWeight(x,y,boss=false){
 const left=boss?.19:.25,right=boss?.79:.75;
 const sides=Math.max(1-smooth(left-.14,left-.015,x),smooth(right+.015,right+.14,x));
 const top=(1-smooth(.035,.145,y))*smooth(.23,.38,x)*(1-smooth(.62,.77,x));
 // No movement near the feet, and softly taper the seam at the character.
 return Math.max(sides,top)*(1-smooth(.87,.99,y));
}
export function tailOffset(x,y,phase,boss=false){
 const amount=tailWeight(x,y,boss),angle=Math.atan2(y-.56,x-.50);
 // Across the fan adjacent lobes follow each other with slight delay.
 const a=phase+angle*2.6,drift=Math.sin(a),lift=Math.sin(a+.85);
 return [amount*(.027*drift+.008*Math.sin(phase*2+angle*1.7)),amount*(.019*lift+.007*Math.sin(phase-angle*3))];
}
export function foxFrame(time,{reduced=false,offset=0,release=false}={}){
 if(reduced)return 0;
 return Math.floor((((time*(release?1.38:1)+offset)%FOX_PERIOD+FOX_PERIOD)%FOX_PERIOD)/FOX_PERIOD*FOX_FRAMES)%FOX_FRAMES;
}
// One-time atlas preparation (no per-frame Canvas updates or shader work).
// Inverse mapping with premultiplied bilinear sampling avoids dark alpha fringes.
export function bakeFoxAtlas(scene,key,boss=false){
 const src=scene.textures.get(key).getSourceImage();if(!src?.width||!src?.height)return null;
 const w=Math.round(164*src.width/src.height),h=164,pad=7,fw=w+pad*2,fh=h+pad*2,cols=6,rows=Math.ceil(FOX_FRAMES/cols);
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
 ctx.drawImage(src,0,0,w,h);const data=ctx.getImageData(0,0,w,h).data;
 const atlasKey=key+'-motion',atlas=scene.textures.createCanvas(atlasKey,fw*cols,fh*rows);
 if(!atlas)return null;
 const ac=atlas.getContext(),frame=ac.createImageData(fw,fh);
 for(let i=0;i<FOX_FRAMES;i++){
  const phase=i/FOX_FRAMES*Math.PI*2;
  for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){
   const u=(x-pad)/(w-1),v=(y-pad)/(h-1),[dx,dy]=tailOffset(u,v,phase,boss);
   const sx=x-pad-dx*w,sy=y-pad-dy*h,x0=Math.floor(sx),y0=Math.floor(sy),fx=sx-x0,fy=sy-y0;
   let a=0,r=0,g=0,b=0;
   for(let j=0;j<2;j++)for(let k=0;k<2;k++){
    const xx=x0+k,yy=y0+j;if(xx<0||yy<0||xx>=w||yy>=h)continue;
    const at=(yy*w+xx)*4,weight=(k?fx:1-fx)*(j?fy:1-fy)*data[at+3]/255;
    a+=weight;r+=data[at]*weight;g+=data[at+1]*weight;b+=data[at+2]*weight;
   }
   const out=(y*fw+x)*4;frame.data[out]=a?r/a:0;frame.data[out+1]=a?g/a:0;frame.data[out+2]=a?b/a:0;frame.data[out+3]=a*255;
  }
  const bx=(i%cols)*fw,by=Math.floor(i/cols)*fh;ac.putImageData(frame,bx,by);atlas.add(i,0,bx,by,fw,fh);
 }
 atlas.refresh();return {key:atlasKey,width:w,height:h,fw,fh,pad};
}
