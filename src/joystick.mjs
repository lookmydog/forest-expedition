// Touch ownership is independent of skill buttons and of Pointer Capture.
// A floating stick anchors at the first eligible contact and keeps that ID
// until release, even when another finger presses skills or crosses the pad.
export function createJoystick(pad,win,doc,onChange,{touchCapable=false,surface=pad,floating=()=>false,accept=()=>true,onOrigin=()=>{}}={}) {
 let active=null,vector={x:0,y:0};
 const report=(v,travel)=>{vector=v;onChange(v,travel)};
 const release=()=>{active=null;onOrigin(null);report({x:0,y:0},0)};
 const update=(x,y)=>{
  if(!active)return;
  const {cx,cy,travel}=active;
  if(!travel||!Number.isFinite(x)||!Number.isFinite(y)){release();return;}
  const rawX=(x-cx)/travel,rawY=(y-cy)/travel,len=Math.hypot(rawX,rawY);
  if(len<.10){report({x:0,y:0},travel);return;}
  const amount=Math.min(1,(len-.10)/.90);
  report({x:rawX/len*amount,y:rawY/len*amount},travel);
 };
 const insidePad=target=>target===pad||!!pad.contains?.(target);
 const allowed=(target,kind,pointerType,point)=>accept(target,point,kind,pointerType)&&((floating(kind,pointerType))||insidePad(target));
 const contact=(kind,id,x,y,isFloating)=>{
  const r=pad.getBoundingClientRect(),travel=r.width*.30;
  active={kind,id,cx:isFloating?x:r.left+r.width/2,cy:isFloating?y:r.top+r.height/2,travel,floating:isFloating};
  if(isFloating)onOrigin({x,y});
  update(x,y);
 };
 const matches=(kind,id)=>active?.kind===kind&&active.id===id;
 const touches=e=>Array.from(e.touches||[]);
 const changed=e=>Array.from(e.changedTouches||[]);
 function reconcile(e,{end=false}={}){
  if(active?.kind!=='touch')return;
  const t=touches(e).find(t=>t.identifier===active.id);
  if(!t||(end&&changed(e).some(t=>t.identifier===active.id))){release();return;}
  update(t.clientX,t.clientY);
 }
 if(touchCapable){
  surface.addEventListener('touchstart',e=>{
   reconcile(e);if(active)return;
   const t=changed(e).find(t=>allowed(t.target||e.target,'touch','touch',t));if(!t)return;
   if(e.cancelable)e.preventDefault();
   contact('touch',t.identifier,t.clientX,t.clientY,floating('touch','touch'));
  },{passive:false});
  win.addEventListener('touchstart',e=>reconcile(e),{capture:true,passive:true});
  win.addEventListener('touchmove',e=>reconcile(e),{capture:true,passive:true});
  win.addEventListener('touchend',e=>reconcile(e,{end:true}),{capture:true,passive:true});
  win.addEventListener('touchcancel',e=>reconcile(e,{end:true}),{capture:true,passive:true});
 }
 surface.addEventListener('pointerdown',e=>{
  if((touchCapable&&e.pointerType==='touch')||active||(e.pointerType==='mouse'&&e.button!==0)||!allowed(e.target,'pointer',e.pointerType,e))return;
  const isFloating=floating('pointer',e.pointerType);
  if(e.cancelable)e.preventDefault();
  contact('pointer',e.pointerId,e.clientX,e.clientY,isFloating);
  try{surface.setPointerCapture(e.pointerId)}catch{}
 });
 win.addEventListener('pointermove',e=>{
  if(!matches('pointer',e.pointerId))return;
  if(e.pointerType==='mouse'&&e.buttons===0){release();return;}
  update(e.clientX,e.clientY);
 },true);
 for(const type of ['pointerup','pointercancel'])win.addEventListener(type,e=>{if(matches('pointer',e.pointerId))release()},true);
 surface.addEventListener('lostpointercapture',e=>{if(matches('pointer',e.pointerId))release()});
 for(const type of ['blur','pagehide','orientationchange'])win.addEventListener(type,release);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)release()});
 return {reset:release,get value(){return vector},get active(){return active!==null},get floating(){return !!active?.floating}};
}
