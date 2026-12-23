import Phaser from 'phaser';
const outline=0x182529,shadow=0x111b22;
const palettes:Record<string,number[]>={warrior:[0xb66c4b,0xf1cd92,0x643b39],mage:[0x8979c8,0xd9d2fc,0x474374],archer:[0x67906b,0xe4d599,0x345c4d],fox:[0xd48665,0xffd6a8,0x623a45],cat:[0xab9ed5,0xf3dcff,0x55436e],flower:[0x70a978,0xf7d1d1,0x426a50],summoner:[0x9975c5,0xe9d5ff,0x52406e]};
type G=Phaser.GameObjects.Graphics;
const ell=(g:G,c:number,x:number,y:number,w:number,h:number)=>g.fillStyle(c).fillEllipse(x,y,w,h);
const box=(g:G,c:number,x:number,y:number,w:number,h:number,r=4)=>g.fillStyle(c).fillRoundedRect(x,y,w,h,r);
const tri=(g:G,c:number,x:number,y:number,a:number,b:number,m:number,n:number)=>g.fillStyle(c).fillTriangle(x,y,a,b,m,n);
export function avatar(g:G,o:any,t:number){
 const roll=o.dodge,motion=o.chargeMotion||roll,phase=motion?motion.elapsed/motion.duration:0,crouch=motion?Math.sin(Math.PI*Math.min(1,phase)):0,charge=!!o.chargeMotion;
 const [base,light,dark]=(palettes[o.job]||palettes.warrior),get=(slot:string)=>o.profile?.inventory?.find((i:any)=>i.id===o.profile?.equipped?.[slot]),armor=get('armor'),weapon=get('weapon'),acc=get('accessory'),rarity=armor?.rarity||0,spec=o.profile?.specialty,rank=weapon?.rank||0;
 const accents=[0xc9b890,0x9ed0ac,0xd0a3f1,0xffd17f],trim=accents[rarity],blade=accents[weapon?.rarity||0],c=spec==='guardian'?0x647f8d:spec==='vanguard'?0xb55042:spec==='pyromancer'?0x955f54:spec==='storm'?0x6d84c9:spec==='marksman'?0x49796d:spec==='ranger'?0x648955:base;
 const pose=o.pose,p=pose?1-pose.left/pose.duration:0,wind=pose?pose.windup/pose.duration:0,cast=!!pose&&!motion,pre=cast&&p<wind,swipe=cast?Math.max(0,Math.min(1,(p-wind)/Math.max(.01,1-wind))):0;
 const face=pose?.facing??o.facing??0,fx=Math.cos(face),fy=Math.sin(face),f=fx>=0?1:-1;
 const x=o.x+(motion?.dx||0)*crouch*(charge?10:6)+(cast?fx*2*Math.sin(p*Math.PI):0),y=o.y+(charge?3:7)*crouch,[l,d]=[light,dark],walk=motion?(charge?Math.sin(t*.040):crouch*.92):Math.sin(t*.019)*Math.min(1,o.walk??0),b=motion?crouch*(charge?1:4):Math.sin(t*.005)*.8;
 ell(g,0x142724,o.x,o.y+9,43,15);
 // Boots, flowing cape, layered sleeves and leggings. Every class has a defined palette.
 const flutter=Math.sin(t*.013)*((o.walk||0)*3+1);
 tri(g,outline,x-16,y-20,x+13,y-18,x-f*7+flutter,y+13);tri(g,d,x-13,y-18,x+10,y-16,x-f*7+flutter,y+9);
 if(rarity>=1)g.lineStyle(2,trim,.85).lineBetween(x-12,y-17,x-f*7+flutter,y+9);
 box(g,outline,x-11,y-2+walk*5,10,15,3);box(g,outline,x+1,y-2-walk*5,10,15,3);
 box(g,0x82715d,x-8,y+2+walk*5,6,8,2);box(g,0x82715d,x+3,y+2-walk*5,6,8,2);
 box(g,outline,x-14,y-25+b,28,28,7);box(g,c,x-11,y-23+b,22,23,6);
 box(g,l,x-9,y-20+b,5,14,2);box(g,0x483b33,x-11,y-5+b,22,5,1);box(g,trim,x-3,y-6+b,6,7,1);
 if(rarity>=1){box(g,outline,x-18,y-24+b,10,13,4);box(g,outline,x+8,y-24+b,10,13,4);box(g,trim,x-16,y-23+b,7,9,3);box(g,trim,x+9,y-23+b,7,9,3);}
 if(rarity>=2){g.lineStyle(2,trim,.85).strokeRoundedRect(x-10,y-20+b,20,13,4);tri(g,trim,x-4,y-17+b,x+4,y-17+b,x,y-9+b);}
 // Hair and face are recognizable even at a small phone scale.
 const hair=o.job==='mage'?0xc5afd9:o.job==='archer'?0x69503b:0x7d5038;
 ell(g,outline,x,y-25+b,29,28);ell(g,hair,x,y-27+b,26,25);ell(g,0xe8c8a2,x+f*1,y-22+b,21,18);
 if(o.job!=='warrior'){box(g,hair,x-12,y-26+b,6,17,3);box(g,hair,x+8,y-26+b,6,17,3);}
 tri(g,hair,x-12,y-29+b,x+2,y-35+b,x-2,y-19+b);tri(g,hair,x+3,y-34+b,x+13,y-28+b,x+9,y-21+b);
 ell(g,0x372f30,x-4+f,y-23+b,3.6,4);ell(g,0x372f30,x+5+f,y-23+b,3.6,4);ell(g,0xffe0b9,x+f,y-18+b,4,2);
 if(o.job==='warrior'){
   // Steel breastplate, scarf and weapon tier.
   box(g,0x777f82,x-9,y-20+b,18,12,4);g.lineStyle(2,0xbfc8c3,.75).lineBetween(x-7,y-18+b,x+7,y-18+b);box(g,0xd5bf91,x-12,y-16+b,24,5,2);
   if(spec==='guardian'){box(g,outline,x-f*16-7,y-17+b,15,24,5);box(g,0x708990,x-f*16-5,y-15+b,11,20,4);tri(g,trim,x-f*16-4,y-8+b,x-f*16+4,y-8+b,x-f*16,y+1+b);}
   if(rarity>=2||spec==='guardian'){box(g,0x7d8a8d,x-13,y-35+b,26,7,4);box(g,trim,x-9,y-36+b,18,4,2);}
   if(rarity===3)tri(g,trim,x-4,y-39+b,x+4,y-39+b,x,y-48+b);
   const swinging=cast&&['slash','spin','break'].includes(pose.kind),swingAngle=charge?face:swinging?face+(pre?-1.22:1.5*swipe-.95):Math.atan2(-25,f*13);
   const hx=x+Math.cos(swingAngle)*11,hy=y-13+Math.sin(swingAngle)*10,tipX=hx+Math.cos(swingAngle)*(38+rank*1.3),tipY=hy+Math.sin(swingAngle)*(38+rank*1.3);
   ell(g,0xd6b79b,hx,hy,8,8);g.lineStyle(6,outline).lineBetween(hx,hy,tipX,tipY);g.lineStyle(3,blade).lineBetween(hx,hy,tipX,tipY);g.lineStyle(1,0xfff3d4,.95).lineBetween(hx,hy,tipX,tipY);g.lineStyle(3,trim).lineBetween(hx-Math.sin(swingAngle)*6,hy+Math.cos(swingAngle)*6,hx+Math.sin(swingAngle)*6,hy-Math.cos(swingAngle)*6);
 }else if(o.job==='mage'||o.job==='flower'||o.job==='summoner'){
   tri(g,outline,x-18,y-29+b,x+18,y-29+b,x+4,y-51+b);tri(g,c,x-14,y-31+b,x+14,y-31+b,x+4,y-47+b);box(g,trim,x-18,y-31+b,36,4,2);
   const staffX=x+f*(cast?21+6*Math.sin(p*Math.PI):19),staffY=y-(cast?42+5*Math.sin(p*Math.PI):36);
   g.lineStyle(5,outline).lineBetween(staffX,y+8,staffX,staffY);g.lineStyle(3,0x846848).lineBetween(staffX,y+8,staffX,staffY);tri(g,blade,staffX-7,staffY,staffX+7,staffY,staffX,staffY-13-rank);ell(g,0xf5e8ff,staffX,staffY-4,6,7);
   if(cast){const col=pose.kind==='fire'?0xff9c56:pose.kind==='ice'?0xa8e5ff:0xd0bbff;g.lineStyle(2,col,.5+.4*Math.sin(p*Math.PI)).strokeCircle(x+fx*24,y-19+fy*12,11+9*p);g.fillStyle(col,.24).fillCircle(x+fx*24,y-19+fy*12,11+9*p);}
 }else{
   tri(g,outline,x-16,y-27+b,x+16,y-27+b,x-5,y-43+b);tri(g,c,x-12,y-28+b,x+13,y-28+b,x-5,y-40+b);box(g,trim,x-14,y-28+b,28,3,2);
   // Quiver and bow stretch on the draw animation.
   box(g,0x75563b,x-f*14-3,y-28+b,9,30,3);for(let k=0;k<3;k++)g.lineStyle(2,0xdac397).lineBetween(x-f*13+k,y-25+b,x-f*14+k,y-38+b);
   const bx=x+fx*17,by=y-11+fy*10,bow=16+rank;g.lineStyle(3,blade).beginPath().arc(bx,by,bow,face-1.0,face+1.0).strokePath();
   const a1=face-1,a2=face+1,draw=cast&&pre?10:0;g.lineStyle(1.5,0xf4e5b4).lineBetween(bx+Math.cos(a1)*bow,by+Math.sin(a1)*bow,bx-fx*draw,by-fy*draw).lineBetween(bx-fx*draw,by-fy*draw,bx+Math.cos(a2)*bow,by+Math.sin(a2)*bow);
   if(cast&&pre)g.lineStyle(2,0xf9d7a0).lineBetween(bx-fx*20,by-fy*20,bx+fx*24,by+fy*24);
 }
 if(acc){g.fillStyle(accents[acc.rarity]||trim).fillCircle(x+f*4,y-9+b,3);if(acc.rarity>=2)g.lineStyle(1.5,accents[acc.rarity],.5).strokeEllipse(o.x,o.y+9,33,12);}
 if(o.hurtTime>0)g.fillStyle(0xff806a,.20).fillEllipse(x,y-12,28,36);
}
const mobs:Record<string,[number,number,number]>={slime:[0x6da55b,0xd8eaa3,0x326e54],wolf:[0x82929b,0xe2d8bd,0x3d505d],spore:[0xac77bf,0xf2d4c9,0x674466],wisp:[0x70b2cb,0xe1f6fb,0x4a6592],sentry:[0x8c959a,0xe3decc,0x515866],phantom:[0x9b88cf,0xe4dafb,0x554673],boss:[0xad8066,0xf0cca4,0x584a46],forest_boss:[0x7c9b60,0xe1d4a0,0x4d6146],marsh_boss:[0xad77b6,0xf4c9ab,0x604768],ruins_boss:[0x92b9e5,0xe2f1ff,0x53698f],temple_boss:[0x9b80c9,0xe2c8f3,0x553f72],thornling:[0x72834c,0xcdd5a0,0x475944],blight_sprite:[0x9d748f,0xf0c9d8,0x674d62],bloom_boss:[0x736447,0xe9cb97,0x424c37]};
export function monster(g:G,o:any,t:number,stage:string){
 const boss=o.kind==='boss',id=boss?stage+'_boss':o.kind,[c,l,d]=mobs[id]||mobs.slime,x=o.x,y=o.y,r=boss?30:17,b=Math.sin(t*.007+x*.06)*(o.walk?2.2:1.1),hop=o.hopHeight||0,cy=y-r*.55+b-hop;
 ell(g,shadow,x,y+r*.45,r*2.7*(1-hop/110),r*.72*(1-hop/100));
 if(id==='slime'){
  const squash=o.telegraph?.pattern==='彈跳撞擊'?1.24:hop?0.84:1;ell(g,outline,x,cy,r*2.3*squash,r*1.63/squash);ell(g,c,x,cy-1,r*2.05*squash,r*1.45/squash);ell(g,l,x-r*.35,cy-r*.35,r*.75,r*.39);ell(g,d,x,cy+r*.42,r*1.65,r*.25);
 }else if(id==='wolf'){
  ell(g,outline,x-8,cy+8,r*2.15,r*.86);ell(g,d,x-8,cy+6,r*1.88,r*.68);const leg=Math.sin(t*.025)*(o.walk?3:0);box(g,outline,x-15,cy+8+leg,7,11,2);box(g,outline,x+6,cy+8-leg,7,11,2);box(g,c,x-14,cy+8+leg,5,9,2);box(g,c,x+7,cy+8-leg,5,9,2);tri(g,d,x-r*.8,cy+r*.35,x-r*1.65,cy+r*.05,x-r*.9,cy-r*.45);
  tri(g,outline,x-r,cy-r*.15,x-r*.8,cy-r*1.6,x-r*.28,cy-r*.72);tri(g,outline,x+r,cy-r*.15,x+r*.8,cy-r*1.6,x+r*.28,cy-r*.72);tri(g,c,x-r*.82,cy-r*.35,x-r*.68,cy-r*1.35,x-r*.25,cy-r*.65);tri(g,c,x+r*.82,cy-r*.35,x+r*.68,cy-r*1.35,x+r*.25,cy-r*.65);
  ell(g,outline,x,cy,r*2.3,r*1.75);ell(g,c,x,cy,r*2.05,r*1.5);ell(g,l,x,cy+r*.35,r*1.4,r*.78);ell(g,outline,x,cy+r*.43,r*.35,r*.25);
 }else if(id.includes('marsh')||id==='spore'){
  box(g,outline,x-r*.6,cy-r*.1,r*1.2,r*1.25,7);box(g,l,x-r*.46,cy,r*.92,r*.92,5);ell(g,outline,x,cy-r*.5,r*2.7,r*1.3);ell(g,c,x,cy-r*.55,r*2.45,r*1.13);for(const k of [-.64,0,.59])ell(g,l,x+k*r,cy-r*.65,r*.35,r*.26);if(boss)ell(g,d,x,cy-r*1.14,r*1.55,r*.6);
 }else if(id==='wisp'||id==='ruins_boss'){
  tri(g,outline,x-r*1.05,cy+r*.6,x,cy-r*1.65,x+r*1.05,cy+r*.6);tri(g,c,x-r*.9,cy+r*.5,x,cy-r*1.42,x+r*.9,cy+r*.5);tri(g,l,x-r*.75,cy+r*.3,x,cy-r*1.3,x+r*.05,cy+r*.45);g.lineStyle(2,0xe4f9f4,.75).strokeCircle(x,cy,r*1.21);
 }else if(id==='phantom'){
  ell(g,d,x,cy,r*2.2,r*2.5);ell(g,c,x,cy-r*.2,r*1.9,r*1.85);tri(g,c,x-r*.9,cy+.1*r,x+r*.9,cy+.1*r,x-r*.4,cy+r*1.6);ell(g,l,x,cy-r*.4,r*.85,r*.60);
 }else { // Armored sentry / ancient forest guardian / eclipse knight.
  box(g,outline,x-r,cy-r*1.1,r*2,r*2.1,6);box(g,d,x-r*.86,cy-r*.95,r*1.72,r*1.83,5);box(g,c,x-r*.72,cy-r*.90,r*1.44,r*1.1,4);box(g,l,x-r*.65,cy-r*.72,r*1.3,r*.17,2);
  box(g,c,x-r*1.26,cy-r*.25,r*.47,r*.95,4);box(g,c,x+r*.79,cy-r*.25,r*.47,r*.95,4);ell(g,l,x,cy+r*.35,r*.43,r*.43);
  if(id==='forest_boss'){tri(g,d,x-r,cy-r*.8,x-r*.75,cy-r*1.7,x-r*.2,cy-r*.9);tri(g,d,x+r,cy-r*.8,x+r*.75,cy-r*1.7,x+r*.2,cy-r*.9);}
  if(id==='temple_boss'){g.lineStyle(3,l,.9).strokeCircle(x,cy-r*1.03,r*.4);}
 }
 if(o.kind!=='wisp'&&id!=='ruins_boss'){ell(g,outline,x-r*.32,cy,r*.19,r*.26);ell(g,outline,x+r*.32,cy,r*.19,r*.26);}
 if(o.hit>0)g.fillStyle(0xffe5bc,Math.min(.68,o.hit/.18*.65)).fillEllipse(x,cy,r*2.1,r*1.45);
 if(o.frozen>0)g.lineStyle(2,0xc6f6ff,.85).strokeCircle(x,cy,r*1.12);
 if(o.dotUntil>0)g.fillStyle(0xe4a56d,.85).fillCircle(x+r,cy-r*.5,4);
 if(o.elite||o.phase2){g.lineStyle(3,o.phase2?0xff716d:0xeab06a,.85).strokeEllipse(x,y+10,r*2.7,18);if(o.phase2)g.lineStyle(2,0xffa18c,.5).strokeCircle(x,cy,r*1.4);}
}
export function wallArt(g:G,w:any,stage:string){
 const pal:Record<string,number[]>={forest:[0x2a3330,0x64715c,0x8b8b72,0x789353,0x45583d],marsh:[0x1d3239,0x435e60,0x78948c,0x6aafa5,0x315854],ruins:[0x2b354a,0x576a84,0x95abc1,0x85c4e9,0x3a506a],temple:[0x30283d,0x63566d,0xa28aa6,0xbca2d4,0x51435d],shrine:[0x352c34,0x7d645d,0xb7a08c,0xd78b52,0x57443d],volcano:[0x322425,0x65403a,0xa46c55,0xff973e,0x482f30],castle:[0x28263e,0x4a4b6a,0x9e9dc4,0xbaa8f7,0x393852],moonprison:[0x23283e,0x484568,0x998eb8,0xdec1ff,0x38334f],frost:[0x273c49,0x66868f,0xb1e8f2,0xc2f3ff,0x475c72],astral:[0x252b43,0x575b79,0xb39d76,0xe4ca8d,0x363e59]};
 const [dark,mid,light,accent,shade]=pal[stage]||pal.forest;
 const {x,y}=w,ww=w.w,hh=w.h,depth=Math.min(12,hh*.2);
 g.fillStyle(0x0c1719,.44).fillRoundedRect(x-3,y+depth*.5,ww+6,hh+depth*.75,6);
 g.fillStyle(dark).fillRoundedRect(x,y,ww,hh,6);
 g.fillStyle(mid).fillRoundedRect(x+2,y+2,ww-4,Math.max(4,hh-depth-3),5);
 const jitter=(i:number)=>{const r=Math.sin(i*43.77+x*1.8+y*.7)*48728.14;return r-Math.floor(r)};
 let n=0;
 for(let yy=y+4;yy<y+hh-depth-3;yy+=22){
   for(let xx=x+4;xx<x+ww-4;){const sw=Math.min(27+jitter(n)*16,x+ww-4-xx),sh=Math.min(19,y+hh-depth-3-yy);if(sw<3||sh<3)break;
    g.fillStyle(n%3===0?shade:mid,.85).fillRoundedRect(xx,yy,sw-1,sh,3);
    g.lineStyle(1.1,light,.48).lineBetween(xx+2,yy+1,xx+sw-3,yy+1).lineBetween(xx+1,yy+2,xx+1,yy+sh-3);
    g.lineStyle(1,dark,.8).lineBetween(xx+2,yy+sh-1,xx+sw-2,yy+sh-1);
    if(n%3===0){const fx=xx+sw*.55,fy=yy+sh*.55;g.lineStyle(1,dark,.55).lineBetween(fx-4,fy-4,fx+2,fy).lineBetween(fx+2,fy,fx-1,fy+5);}
    xx+=sw+1;n++;
   }
 }
 g.lineStyle(1.4,light,.5).strokeRoundedRect(x+2,y+2,ww-4,Math.max(4,hh-depth-3),4);
 for(let xx=x+6;xx<x+ww-4;xx+=Math.min(24,ww/3)){
   const yy=y+4+jitter(xx)*Math.max(2,Math.min(15,hh*.28)),size=Math.min(13,ww*.32);
   if(stage==='forest'||stage==='marsh'){ell(g,shade,xx,yy,size*1.6,10);ell(g,accent,xx-2,yy-2,size,.45*size);ell(g,light,xx+1,yy-3,size*.38,2);}
   else {g.fillStyle(accent,.75).fillTriangle(xx-4,yy+6,xx,yy-7,xx+5,yy+6);g.lineStyle(1,0xe3e9e1,.72).lineBetween(xx,yy-7,xx,yy+5);}
 }
}
