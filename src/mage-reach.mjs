// Mage spell display geometry is based on resolved engine events, not the
// button icon size or an arbitrary sprite cap. No balance values are changed.
export const MAGE_REACH=Object.freeze({aim:430,markRange:430,markSelect:150,groundAim:360,frostStorm:120,spiritBasicRange:335});
export const MAGE_SPIRIT_ORB='mage-spirit-orb';
export const isMageSpiritOrb=(q,job)=>job==='mage'&&q.type==='bolt'&&q.kind==='attack';
export const mageCircle=(x,y,radius,role='damage',element='arcane')=>({x,y,radius,shape:'circle',role,element});
const element=k=>k==='fire'?'fire':['ice','iceWall'].includes(k)?'ice':k==='guard'?'ward':k==='mageFrostFlame'?'steam':'arcane';
const areas=new Set(['fire','ice','lightning','iceWall','blindMist','mageFrostStorm','mageFrostFlame']);
export function mageImpactGeometry(f,job){
 if(job!=='mage'||!(f.radius>0))return null;
 if(f.kind==='guard')return f.rangeEffect==='burst'?mageCircle(f.x,f.y,f.radius,'damage','ward'):null;
 // Chain bolts and talent splinters each strike an identified target only.
 if(f.kind==='lightning'&&Number.isFinite(f.fromX)&&!Number.isFinite(f.toX)||f.kind==='ice'&&f.text==='冰晶連鎖')return null;
 if(!areas.has(f.kind))return null;
 return mageCircle(f.x,f.y,f.radius,f.kind==='mageFrostFlame'?'field':'damage',element(f.kind));
}
const envelope={fire:.459,ice:.538,lightning:.582,guard:.506,iceWall:.483,blindMist:.484,mageFrostStorm:.422,mageFrostFlame:.432};
export const mageContactKind=f=>['magmaMark','mageMagmaIgnition','magePhoenixFlare','mageIceLightning','mageStarGate','starShift'].includes(f.kind)||f.kind==='ice'&&f.text==='冰晶連鎖';
// The first old fire cell is a compact projectile-like fireball. The actual
// damage already resolved at flash time, so display the expanded bloom first.
export const magePoseProgress=(kind,p)=>kind==='fire'?.20+.80*p:kind==='blindMist'?.25+.75*p:p;
export function magePaintLayout(f,job,progress=0,reduced=false){
 const z=mageImpactGeometry(f,job);
 if(z){
  let bound=envelope[f.kind];const i=reduced?1:Math.min(3,Math.floor(magePoseProgress(f.kind,progress)*4));
  if(f.kind==='iceWall')bound=[.480,.482,.483,.481][i];
  if(f.kind==='blindMist')bound=[.481,.484,.484,.481][i];
  if(f.kind==='fire'&&!reduced&&magePoseProgress('fire',progress)>=.76)bound=.424;
  return {x:z.x,y:z.y,size:z.radius/bound,angle:0,area:true};
 }
 if(job!=='mage'||!mageContactKind(f))return null;
 const size=({magmaMark:58,mageMagmaIgnition:68,magePhoenixFlare:86,mageIceLightning:68,mageStarGate:62,starShift:64,ice:52})[f.kind]||58;
 return {x:f.x,y:f.y-8,size,angle:0,area:false};
}
export const magePersistentSize=(kind,r)=>kind==='iceWall'?r/envelope.iceWall:r*1.95;
export function mageAimGeometry(p,rt,point,{resolved,valid=true,wallTalent=0,visible=()=>true,firePoint=null,markTarget=null}={}){
 if(!rt?.base||p?.job!=='mage'||!point||!valid)return {areas:[]};
 const k=rt.base.kind,r=rt.r,m=rt.m||{},dx=point.x-p.x,dy=point.y-p.y,d=Math.hypot(dx,dy),a=d?Math.atan2(dy,dx):p.facing||0,dist=Math.min(d,MAGE_REACH.aim),end={x:p.x+Math.cos(a)*dist,y:p.y+Math.sin(a)*dist};
 if(k==='magmaMark')return {areas:[],target:markTarget};
 if(k==='starShift')return {areas:[],target:resolved,move:true};
 if(k==='guard')return {areas:m.burst?[mageCircle(p.x,p.y,r,'damage','ward')]:[]};
 if(k==='iceWall'||k==='blindMist'){const q=resolved||end;return {areas:[mageCircle(q.x,q.y,r+(k==='iceWall'?wallTalent:0),'damage',element(k))]};}
 if(k==='fire'){const q=firePoint||end;return {areas:[mageCircle(q.x,q.y,r,'damage','fire')],target:q};}
 if((k==='ice'||k==='lightning')&&visible(p.x,p.y,end.x,end.y))return {areas:[mageCircle(end.x,end.y,r,'damage',element(k))],target:end};
 return {areas:[]};
}
// Nominal trajectory preview based on current scene; final impact always
// uses the authoritative projectile sample, since targets can move in combat.
export function mageFirePreview(p,point,{blocked=()=>false,contact=()=>false}={}){
 const dx=point.x-p.x,dy=point.y-p.y,d=Math.hypot(dx,dy),a=d?Math.atan2(dy,dx):p.facing||0,l=Math.max(24,Math.min(MAGE_REACH.aim,d)),c=Math.cos(a),s=Math.sin(a),n=Math.max(1,Math.ceil(l/4));let x=p.x,y=p.y;
 for(let i=1;i<=n;i++){const nx=p.x+c*l*i/n,ny=p.y+s*l*i/n;if(nx<38||nx>(p.arenaWidth||960)-38||ny<38||ny>602||blocked(nx,ny,4))break;x=nx;y=ny;if(contact(x,y))break;}
 return {x,y};
}
