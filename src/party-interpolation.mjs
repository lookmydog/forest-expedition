// Visual-only interpolation: never change authoritative positions, hitboxes,
// pointer aim, HP, MP, cooldowns or input. Snap on room changes and large moves.
const actors=g=>[...(g?.players||[]),...(g?.enemies||[]),...(g?.players||[]).flatMap(p=>p.summons||[])];
export function createPartyInterpolation(){
 let key='',frames=new Map(),at=0;
 function receive(g,now){
  const nextKey=g.runId+':'+(g.graph?.current||g.wave)+':'+g.phase;
  const reset=nextKey!==key;key=nextKey;const next=new Map();
  for(const a of actors(g)){if(!a.id||!Number.isFinite(a.x+a.y))continue;const old=frames.get(a.id),gap=old?Math.hypot(a.x-old.x,a.y-old.y):Infinity;const before=!reset&&old&&gap<80?sample(a,now,false):a;next.set(a.id,{x:a.x,y:a.y,fromX:before.x,fromY:before.y,vx:!reset&&old&&gap<50?a.x-old.x:0,vy:!reset&&old&&gap<50?a.y-old.y:0});}frames=next;at=now;
 }
 function sample(a,now,local=false){const f=frames.get(a?.id);if(!f||!a||a.hp<=0||a.dodge||a.chargeMotion||a.crystalCharge)return a;const age=Math.max(0,now-at);let x,y;
  if(local){const p=a.walk>0&&!a.disconnected?Math.min(.25,age/100):0;x=f.x+f.vx*p;y=f.y+f.vy*p;}
  else{const t=Math.min(1,age/100);x=f.fromX+(f.x-f.fromX)*t;y=f.fromY+(f.y-f.fromY)*t;}
  return {...a,x,y};
 }
 function clear(){key='';frames.clear();}
 return {receive,sample,clear};
}
