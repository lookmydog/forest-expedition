// Chapter-one field trial only: no changes to HP, hit damage, loot, boss adds,
// training or the later chapters. Existing tactical support roles are reused.
const STAGES=new Set(['forest','marsh','ruins','temple']);
const defs=Object.freeze({
 slime:{role:'melee',range:118,rest:.32,label:'近戰・彈跳',color:0xb9d7a7},
 wolf:{role:'dash',range:152,rest:.44,label:'突進・側翼',color:0xf2c277},
 spore:{role:'control',range:250,rest:.30,label:'控場・毒孢',color:0xc6b2e3,retreat:145,projectile:44},
 wisp:{role:'ranged',range:290,rest:.22,label:'遠射・星光',color:0x91d5ef,retreat:155,projectile:35},
 phantom:{role:'ranged',range:285,rest:.22,label:'遠射・月影',color:0xc9b6eb,retreat:155,projectile:38},
 sentry:{role:'guard',range:110,rest:.48,label:'重擊・守衛',color:0xd7c9a9}
});
export function chapterMob(g,e){
 if(!g?.expedition||!g.tiered||g.endgameMode||g.training||g.detour||!STAGES.has(g.stage)||g.wave>=g.totalWaves||!e||e.kind==='boss'||e.ritualAnchor||e.summoned||e.patrolGuard||e.secretGuardian||e.objectiveKind)return null;
 return defs[e.kind]||null;
}
export function chapterMobLimit(g,e,target){
 const role=chapterMob(g,e);if(!role)return true;
 const other=g.enemies.filter(q=>q!==e&&q.hp>0&&chapterMob(g,q)&&!q.foxCharm&&(q.telegraph||q.leap));
 const local=other.filter(q=>Math.hypot((q.telegraph?.x??q.leap?.tx??q.x)-target.x,(q.telegraph?.y??q.leap?.ty??q.y)-target.y)<320);
 const max=g.hard?3:2;
 if(local.length>=max)return false;
 if(role.role==='control'&&(local.some(q=>chapterMob(g,q).role==='control')||(g.hazards||[]).filter(h=>h.chapterMobPoison&&h.ttl>0).length>=(g.hard?2:1)))return false;
 return true;
}
export function chapterMobRest(g,e){const m=chapterMob(g,e);if(m)e.mobRest=Math.max(e.mobRest||0,m.rest);}
export function chapterMobShot(g,e,a){const m=chapterMob(g,e);if(!m?.projectile||!a)return null;
 // This is an animated windup projectile, arriving at the locked existing
 // damage circle exactly when its warning reaches zero. No line-hit invented.
 return {fromX:e.x,fromY:e.y,x:a.x,y:a.y,frame:m.projectile,travel:Math.min(.34,a.remaining)};
}
export function chapterMobShotPose(a){const b=a?.mobShot;if(!b||a.remaining>b.travel)return null;const t=Math.max(0,Math.min(1,1-a.remaining/b.travel)),dx=b.x-b.fromX,dy=b.y-b.fromY;return {x:b.fromX+dx*t,y:b.fromY+dy*t-9*Math.sin(Math.PI*t),angle:Math.atan2(dy,dx),frame:b.frame};}
export function chapterMobRetreat(g,e,target){const m=chapterMob(g,e);if(!m?.retreat)return null;
 const dx=e.x-target.x,dy=e.y-target.y,d=Math.hypot(dx,dy)||1,side=String(e.id).charCodeAt(String(e.id).length-1)%2?1:-1;
 // Step diagonally instead of monotonically kiting in a straight line. A
 // cornered archer chooses a legal lateral route using the usual floor sweep.
 return [(dx/d*.85-dy/d*.52*side),(dy/d*.85+dx/d*.52*side)];
}
