// Touch ownership is independent of skill buttons and of Pointer Capture.
export function createJoystick(pad,win,doc,onChange,{touchCapable=false}={}) {
 let active=null, vector={x:0,y:0};
 const report=(v,travel)=>{vector=v;onChange(v,travel)};
 const release=()=>{active=null;report({x:0,y:0},0)};
 const update=(x,y)=>{
  const r=pad.getBoundingClientRect(),travel=r.width*.30;
  if(!travel||!Number.isFinite(x)||!Number.isFinite(y)){release();return;}
  const rawX=(x-r.left-r.width/2)/travel,rawY=(y-r.top-r.height/2)/travel,len=Math.hypot(rawX,rawY);
  if(len<.10){report({x:0,y:0},travel);return;}
  const amount=Math.min(1,(len-.10)/.90);
  report({x:rawX/len*amount,y:rawY/len*amount},travel);
 };
 const contact=(kind,id,x,y)=>{active={kind,id};update(x,y)};
 const matches=(kind,id)=>active?.kind===kind&&active.id===id;
 const touches=e=>Array.from(e.touches||[]);
 const changed=e=>Array.from(e.changedTouches||[]);
 // iOS can lose pointer capture; native Touch Events track the true touch ID.
 function reconcile(e,{end=false}={}){
  if(active?.kind!=='touch')return;
  const t=touches(e).find(t=>t.identifier===active.id);
  if(!t||(end&&changed(e).some(t=>t.identifier===active.id))){release();return;}
  update(t.clientX,t.clientY);
 }
 if(touchCapable){
  pad.addEventListener('touchstart',e=>{
   reconcile(e);
   if(active)return;
   const t=changed(e)[0];if(!t)return;
   contact('touch',t.identifier,t.clientX,t.clientY);
  },{passive:true});
  win.addEventListener('touchstart',e=>reconcile(e),{capture:true,passive:true});
  win.addEventListener('touchmove',e=>reconcile(e),{capture:true,passive:true});
  win.addEventListener('touchend',e=>reconcile(e,{end:true}),{capture:true,passive:true});
  win.addEventListener('touchcancel',e=>reconcile(e,{end:true}),{capture:true,passive:true});
 }
 pad.addEventListener('pointerdown',e=>{
  if((touchCapable&&e.pointerType==='touch')||active||(e.pointerType==='mouse'&&e.button!==0))return;
  contact('pointer',e.pointerId,e.clientX,e.clientY);
  // Capture is optional: global listeners still clear movement if it fails.
  try{pad.setPointerCapture(e.pointerId)}catch{}
 });
 win.addEventListener('pointermove',e=>{
  if(!matches('pointer',e.pointerId))return;
  if(e.pointerType==='mouse'&&e.buttons===0){release();return;}
  update(e.clientX,e.clientY);
 },true);
 for(const type of ['pointerup','pointercancel'])win.addEventListener(type,e=>{if(matches('pointer',e.pointerId))release()},true);
 pad.addEventListener('lostpointercapture',e=>{if(matches('pointer',e.pointerId))release()});
 for(const type of ['blur','pagehide','orientationchange'])win.addEventListener(type,release);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)release()});
 return {reset:release,get value(){return vector},get active(){return active!==null}};
}
