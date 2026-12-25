// Per-owner moon marks; retain the legacy visual fields for old saves/renderer.
export function moonCount(e,p){return e.moonByOwner?.[p.id]?.count??(e.moonOwner===p.id?e.moonMarks||0:0);}
function visual(e,pid){const m=e.moonByOwner?.[pid];if(m){e.moonOwner=pid;e.moonMarks=m.count;e.moonMarkTime=m.ttl;}else{const id=Object.keys(e.moonByOwner||{})[0];if(id)return visual(e,id);e.moonMarks=0;e.moonMarkTime=0;e.moonOwner='';}}
export function addMoonMarks(e,p,count,cap,ttl=9){const n=Math.min(cap,moonCount(e,p)+count);if(p.classKit){(e.moonByOwner??={})[p.id]={count:n,ttl};visual(e,p.id);}else{e.moonOwner=p.id;e.moonMarks=n;e.moonMarkTime=ttl;}return n;}
export function consumeMoonMarks(e,p){const n=moonCount(e,p);if(e.moonByOwner){delete e.moonByOwner[p.id];visual(e,e.moonOwner);}else if(e.moonOwner===p.id){e.moonMarks=0;e.moonMarkTime=0;}return n;}
export function tickMoonMarks(e,dt){if(e.moonByOwner){for(const [id,m] of Object.entries(e.moonByOwner)){m.ttl=Math.max(0,m.ttl-dt);if(!m.ttl)delete e.moonByOwner[id];}visual(e,e.moonOwner);}else {e.moonMarkTime=Math.max(0,(e.moonMarkTime||0)-dt);if(!e.moonMarkTime)e.moonMarks=0;}}
