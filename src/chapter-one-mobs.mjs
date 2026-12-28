// Combat-room field tactics across all chapters: no HP, damage, loot, boss adds,
// training or endgame changes. Existing tactical support roles are reused.
const STAGES=new Set(['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose']);
const defs=Object.freeze({
 slime:{role:'melee',range:118,rest:.32,label:'近戰・彈跳',color:0xb9d7a7},
 wolf:{role:'dash',range:152,rest:.44,label:'突進・側翼',color:0xf2c277},
 spore:{role:'control',range:250,rest:.30,label:'控場・毒孢',color:0xc6b2e3,retreat:145,projectile:44},
 wisp:{role:'ranged',range:290,rest:.22,label:'遠射・星光',color:0x91d5ef,retreat:155,projectile:35},
 phantom:{role:'ranged',range:285,rest:.22,label:'遠射・月影',color:0xc9b6eb,retreat:155,projectile:38},
 sentry:{role:'guard',range:110,rest:.48,label:'重擊・守衛',color:0xd7c9a9},
 lava_lizard:{role:'dash',range:152,rest:.42,label:'突進・熔岩',color:0xffbd7a},
 ember:{role:'ranged',range:290,retreat:152,rest:.25,projectile:39,label:'遠射・火焰',color:0xffb477},
 haunted:{role:'guard',range:110,rest:.42,label:'重擊・幽甲',color:0xc6b5e5},
 mirror:{role:'ranged',range:282,retreat:148,rest:.24,projectile:38,label:'遠射・鏡光',color:0xc9b6eb},
 shadowbat:{role:'ranged',range:260,retreat:144,rest:.24,projectile:38,label:'遠射・影翼',color:0xbba6e5},
 locksentinel:{role:'guard',range:116,rest:.43,label:'控場・月鎖',color:0xd7c9a9},
 frost_wolf:{role:'dash',range:152,rest:.44,label:'突進・霜牙',color:0xa9dbe8},
 ice_sprite:{role:'ranged',range:286,retreat:155,rest:.22,projectile:35,label:'遠射・寒晶',color:0x91d5ef},
 astrolabe:{role:'ranged',range:290,retreat:156,rest:.24,projectile:35,label:'遠射・星光',color:0xe0cb87},
 star_knight:{role:'guard',range:116,rest:.43,label:'重擊・星庭',color:0xd7c9a9},
 thornling:{role:'guard',range:116,rest:.42,label:'重擊・荊棘',color:0xb7d29a},
 blight_sprite:{role:'control',range:272,retreat:148,rest:.32,projectile:44,label:'控場・腐花',color:0xc5a0cd},
 poisoncap:{role:'control',range:165,rest:.35,projectile:44,label:'控場・毒孢',color:0xc3a0d5},
 venom_moth:{role:'control',range:272,retreat:148,rest:.33,projectile:44,label:'控場・毒翼',color:0xc6b2e3},
 amber_beetle:{role:'guard',range:116,rest:.43,label:'重擊・琥珀',color:0xe7bc76},
 pollen_priest:{role:'ranged',range:286,retreat:155,rest:.25,projectile:45,label:'遠射・花粉',color:0xeac493},
 root_wolf:{role:'dash',range:152,rest:.44,label:'突進・古根',color:0xbddc9c},
 seed_wisp:{role:'ranged',range:280,retreat:148,rest:.25,projectile:43,label:'遠射・根靈',color:0xbdd498},
 rose_knight:{role:'guard',range:116,rest:.42,label:'重擊・薔薇',color:0xdb98a8},
 orchid_wisp:{role:'ranged',range:285,retreat:154,rest:.24,projectile:38,label:'遠射・幽蘭',color:0xcfafe8}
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
