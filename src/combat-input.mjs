// Keep physical contacts separate from cooldown/animation state. iOS touch IDs
// are authoritative; mouse/pen use pointer IDs with global release fallback.
export function createCombatContacts(buttons,win,doc,{touchCapable=false,enabled=()=>true,onAttack=()=>{},onAction=()=>{},chargeAttack=()=>false,onCharge=()=>{}}={}){
 const active=new Map();
 const key=(kind,id)=>kind+':'+id;
 const isSkill=a=>a.startsWith('skill');
 const hold=()=>onAttack([...active.values()].some(c=>c.action==='attack'));
 function finish(k,point,commit=false){
  const c=active.get(k);if(!c)return;
  active.delete(k);
  if(c.action==='attack'){hold();if(c.charge)onCharge(commit&&enabled(c.action)?'basicRelease':'basicCancel');}
  if(isSkill(c.action)){
   if(![...active.values()].some(t=>t.button===c.button))c.button.classList.remove('aiming');
   if(commit&&enabled(c.action)){const x=point?.clientX??c.currentX,y=point?.clientY??c.currentY;onAction(c.action,{x:x-c.x,y:y-c.y},c.mouse?{x,y}:undefined);}
  }
 }
 function begin(button,kind,id,point){
  const action=button.dataset.action,k=key(kind,id);
  if(!enabled(action)||active.has(k)||[...active.values()].some(c=>c.button===button))return;
  active.set(k,{button,action,x:point.clientX,y:point.clientY,currentX:point.clientX,currentY:point.clientY,kind,id,mouse:kind==='pointer'&&point.pointerType==='mouse',charge:action==='attack'&&chargeAttack()});
  if(action==='attack'){hold();if(active.get(k).charge)onCharge('basicStart');else onAction(action);}
  else if(isSkill(action))button.classList.add('aiming');
  else onAction(action);
 }
 function reset(){for(const k of [...active.keys()])finish(k,null);hold();}
 const reconcile=e=>{
  const live=new Set(Array.from(e.touches||[],t=>t.identifier));
  const changed=new Map(Array.from(e.changedTouches||[],t=>[t.identifier,t]));
  for(const c of active.values())if(c.kind==='touch'&&changed.has(c.id)){const t=changed.get(c.id);c.currentX=t.clientX;c.currentY=t.clientY;}
  for(const [k,c] of active)if(c.kind==='touch'&&!live.has(c.id))finish(k,changed.get(c.id),e.type==='touchend'&&changed.has(c.id));
 };
 if(touchCapable)for(const t of ['touchstart','touchmove','touchend','touchcancel'])win.addEventListener(t,reconcile,{capture:true,passive:true});
 for(const b of buttons){
  if(touchCapable)b.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();for(const t of Array.from(e.changedTouches||[])){const target=t.target||e.target;if(target===b||b.contains?.(target))begin(b,'touch',t.identifier,t);}},{passive:false});
  b.addEventListener('pointerdown',e=>{
   if(touchCapable&&e.pointerType==='touch'||e.pointerType==='mouse'&&e.button!==0)return;
   if(e.cancelable)e.preventDefault();begin(b,'pointer',e.pointerId,e);try{b.setPointerCapture(e.pointerId)}catch{}
  });
  b.addEventListener('lostpointercapture',e=>finish(key('pointer',e.pointerId),null));
  b.addEventListener('click',e=>{if(e.detail===0&&enabled(b.dataset.action))onAction(b.dataset.action);});
 }
 win.addEventListener('pointerup',e=>finish(key('pointer',e.pointerId),e,true),true);
 win.addEventListener('pointercancel',e=>finish(key('pointer',e.pointerId),null),true);
 win.addEventListener('pointermove',e=>{const k=key('pointer',e.pointerId),c=active.get(k);if(e.pointerType==='mouse'&&e.buttons===0){finish(k,null);return;}if(c){c.currentX=e.clientX;c.currentY=e.clientY;}},true);
 for(const t of ['blur','pagehide','orientationchange'])win.addEventListener(t,reset);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)reset()});
 return {reset,get aim(){const c=[...active.values()].find(c=>isSkill(c.action));return c?{action:c.action,delta:{x:c.currentX-c.x,y:c.currentY-c.y},...(c.mouse?{mouse:{x:c.currentX,y:c.currentY}}:{})}:null;}};
}


// A short, bounded pre-input window prevents missed taps during the final
// fraction of a cooldown, cast, or dodge without saving stale actions.
export const actionWindow=action=>action==='dash'?320:action==='attack'?220:action==='potion'?180:action==='revive'?220:380;
export const bufferable=(action,wait)=>Number.isFinite(wait)&&wait>=0&&wait*1000<=actionWindow(action);
export function createActionBuffer(now=()=>performance.now()){
 let pending=[];
 const prune=()=>{const t=now();pending=pending.filter(q=>q.expiry>=t);};
 const priority=q=>q.action==='dash'?0:q.action==='potion'?1:q.action==='attack'?3:2;
 function add(action,point,wait=0){
  prune();if(!bufferable(action,wait))return false;
  // Give a near-boundary press at most one extra slow mobile frame to run.
  const expiry=now()+Math.max(actionWindow(action),wait*1000+40);
  pending=pending.filter(q=>q.action!==action);
  pending.push({action,point,expiry});return true;
 }
 function take(ready){
  prune();const dash=pending.some(q=>q.action==='dash'),manual=pending.some(q=>priority(q)===2);
  const candidates=pending.filter(q=>ready(q.action)&&(!dash||priority(q)<=1)&&(!manual||q.action!=='attack')).sort((a,b)=>priority(a)-priority(b));
  const q=candidates[0];if(q)pending=pending.filter(t=>t!==q);
  return q;
 }
 return {add,take,has:action=>{prune();return pending.some(q=>q.action===action);},hasPriority:()=>{prune();return pending.some(q=>q.action!=='attack');},reset:()=>{pending=[]}};
}
