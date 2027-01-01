import {PULL_PATTERN,TORNADO_PATTERN} from './fenrir-human-hazards.mjs';
import {fenrirBossHidden,fenrirClawCombo,fenrirHumanCombo,fenrirGuardActive,FENRIR_GUARD,fenrirGuardTotal,fenrirFrostArmor,fenrirFrostBroken,FENRIR_GUARD_RAISE,FENRIR_GUARD_LOWER,FENRIR_WOLF} from './fenrir-boss.mjs';
// Pure presentation: no state mutation, no changes to battle rules or timing.
export function combatHudStatus(player,state){
 if(!player)return [];
 const result=[],now=state?.time||0;
 function timed(short,full,seconds){if(Number.isFinite(seconds)&&seconds>0){const t=seconds.toFixed(1)+'s';result.push({short:short+' '+t,full:full+' '+t});}}
 function value(short,full){result.push({short,full});}
 timed('冰凍','冰龍捲冰凍・無法行動剩餘',player.fenrirFrozen);timed('花粉','腐化花粉攻速下降',player.bloomPollen);timed(player.venomStacks>0?'中毒×'+player.venomStacks:'中毒','中毒剩餘',player.cleansePoison);timed('燃燒','燃燒剩餘',player.dragonBurn);timed('緩速','地形緩速剩餘',player.terrainSlow);timed(player.amberFrozen>0?'凝固':'禁錮',player.amberFrozen>0?'琥珀凝固剩餘':'禁錮剩餘',player.wardenBind);timed('怨寒','鬼火怨念緩速剩餘',player.wardenChill);
 timed('護盾','魔法護盾剩餘',player.shield);timed('護盾恢復','護盾恢復剩餘',player.shieldRecovery);
 timed('反擊','強化反擊斬可用',player.warriorCounterUntil-now);
 timed('戰意','戰意連攜剩餘',player.warriorRallyComboUntil-now);
 timed('專注','鷹眼專注剩餘',player.procs?.eagleFocus);timed('潛影','月影潛影剩餘',player.procs?.moonVeil);timed('加速','花神加速剩餘',player.procs?.springWard);
 timed('護主','召喚獸護主窗口',(player.kitProtect?.until||0)-now);
 if(player.job==='mage')timed('融合冷卻','霜炎裂變冷卻',player.procs?.frostFlame);
 const enemies=(state?.enemies||[]).filter(e=>e.hp>0),hasMark=key=>enemies.some(e=>(e.kitMarks?.[player.id]?.[key]||0)>now);
 if(hasMark('magma'))value('熔印','敵人已被本角色熔火印記標記');
 if(hasMark('iceWall'))value('冰牆印','敵人已被本角色冰晶之牆標記');
 if(player.job==='mage'&&!player.procs?.frostFlame&&enemies.some(e=>e.kind!=='boss'&&!e.ritualAnchor&&!e.ritual&&e.frozen>0&&(e.kitMarks?.[player.id]?.fusionIce||0)>now&&(e.kitMarks?.[player.id]?.magma||0)<=now))value('霜炎準備','火球可觸發霜炎裂變');
 if(player.job==='mage'&&enemies.some(e=>e.frozen>0&&!(e.trainingDummy&&e.frozen>30))) value('冰雷準備','可對冰凍目標使用雷擊');
 const b=player.boons||{};
 if(b.damage>0)value('攻擊↑','攻擊祝福 +'+Math.round(b.damage*100)+'%');
 if(b.crit>0)value('暴擊↑','暴擊祝福 +'+Math.round(b.crit*100)+'%');
 if(b.defense>0)value('減傷↑','減傷祝福 −'+Math.round(b.defense*100)+'%');
 if(b.cooldown>0)value('冷卻↓','冷卻祝福 −'+Math.round(b.cooldown*100)+'%');
 if(b.regen>0)value('回魔↑','祝福 MP/秒 +'+b.regen);
 return result;
}
// Keep the important information at the beginning of the compact phone bar.
// The details panel keeps the unabridged name, health, phase, and timers.
export function bossHudSummary(e,name,showWarning=true){
 if(!e||!(e.hp>0))return null;
 const hp=Math.max(0,Math.min(100,Math.ceil(e.hp/Math.max(1,e.maxHp)*100)));
 const phase=e.phase3?3:e.phase2||e.c5Form===2||e.fenrirForm==='wolf'||e.fenrirForm==='transform'?2:1,parts=[hp+'%', 'P'+phase];
 let action='';
 if(fenrirBossHidden(e)){parts.push('無法攻擊');const q=e.telegraph,c=e.fenrirCast;action='連環踏碎 '+((q?.segment??c?.segment??0)+1)+'/3 · '+(showWarning&&q?(q.stompLocked?'鎖定':'追蹤')+' · '+Math.max(0,q.remaining).toFixed(1)+' 秒 · ':'')+(showWarning&&e.fenrirRocks?.length?'飛石 '+e.fenrirRocks.length+' 顆 · ':'')+'無法攻擊';}
 else if(e.c5Transform>0){parts.push('變身');action='型態轉換中';}
 else if(e.c5Shield){const shield=e.c5Shield;parts.push('護盾 '+Math.ceil(shield.hp/Math.max(1,shield.maxHp)*100)+'%');action='擊破護盾 · '+Math.max(0,shield.left).toFixed(1)+' 秒';}
 else if(e.ritual)parts.push(e.ritual.type==='channel'?'中斷儀式':'護盾核心');
 else if(e.amberCocoon)parts.push('聖繭 '+Math.ceil(e.amberCocoon.hp/Math.max(1,e.amberCocoon.maxHp)*100)+'%');
 else if(e.awakenTime>0)parts.push('覺醒');
 else if(e.fenrirBoss&&e.fenrirReactiveDodge){parts.push('閃避');action='霜步閃避 · 準備反擊';}
 else if(e.fenrirBoss&&e.fenrirHowl){action='凍原狼嘯 '+(e.fenrirHowl.segment+1)+'/3 · 震波擴散';}
 else if(e.fenrirBoss&&e.fenrirGuard){
  const age=e.fenrirGuard.age,active=fenrirGuardActive(e),total=fenrirGuardTotal(e),left=active?total-FENRIR_GUARD_LOWER-age:age<FENRIR_GUARD_RAISE?FENRIR_GUARD_RAISE-age:total-age;
  parts.push(active?'護首・無敵':'護首');action=FENRIR_GUARD+' · '+(active?'攻擊無效':age<FENRIR_GUARD_RAISE?'抬爪防禦':'放下前爪')+' · '+Math.max(0,left).toFixed(1)+' 秒';
 }
 else if(e.recovery>0){const core=fenrirFrostBroken(e);if(!core)parts.push('破綻 '+e.recovery.toFixed(1)+'s');action=(core?'霜核破綻':'破綻')+'剩餘 '+e.recovery.toFixed(1)+' 秒 · 傷害 +15%';}
 const frost=fenrirFrostArmor(e),fracture=fenrirFrostBroken(e);
 if(fracture){parts.push('霜核破綻 '+fracture.toFixed(1)+'s');}
 else if(frost){parts.push((frost.type==='physical'?'物傷':'魔傷')+'−40% '+frost.remaining.toFixed(1)+'s');}
 if(e.fenrirBoss&&e.fenrirForm==='human'&&e.fenrirSiphon>0)parts.push('嗜血 '+Math.ceil(e.fenrirSiphon)+'s');
 if(showWarning&&e.telegraph&&!e.ritual&&!fenrirBossHidden(e)){const q=e.telegraph;const count=e.fenrirBoss&&(fenrirClawCombo(q.pattern)||fenrirHumanCombo(q.pattern)||[FENRIR_WOLF[6],FENRIR_WOLF[7]].includes(q.pattern))?' '+(q.segment+1)+'/'+(q.segments||3):'';action=(q.comboBreak?'斷招追擊 · ':q.teamHunt?'主動追獵 · ':'')+q.pattern+(q.pursuit?(q.pursuitLocked?' · 追獵鎖定':' · 追獵追蹤'):'')+count+(e.fenrirBoss&&fenrirClawCombo(q.pattern)?(q.clawLocked?' · 鎖定':' · 追蹤'):q.pattern===FENRIR_WOLF[5]?(q.biteLocked?' · 鎖定':' · 追蹤'):'')+' · '+Math.max(0,Number(q.remaining)||0).toFixed(1)+' 秒';}
 else if(showWarning&&e.fenrirBoss&&(fenrirClawCombo(e.fenrirCast?.pattern)||fenrirHumanCombo(e.fenrirCast?.pattern)||e.fenrirCast?.pattern===FENRIR_WOLF[7]))action=e.fenrirCast.pattern+' '+(e.fenrirCast.segment+1)+'/'+(e.fenrirCast.segments||3);
 if(showWarning&&e.fenrirBoss&&e.telegraph?.pattern===FENRIR_WOLF[3])action=(e.iceCover?.side===-1?'左側':'右側')+'全域冰息 · 躲到冰塊後方 · '+e.telegraph.remaining.toFixed(1)+' 秒';
 else if(showWarning&&e.fenrirBoss&&e.telegraph?.pattern===PULL_PATTERN)action='冰核坍縮 · 向外跑或閃避 · '+e.telegraph.remaining.toFixed(1)+' 秒';
 else if(showWarning&&e.fenrirBoss&&e.iceCover?.blocks?.some(b=>!b.landed))action+=(action?' · ':'')+'巨冰落墜 '+(e.iceCover.blocks.filter(b=>b.landed).length)+'/2 · '+(e.iceCover.side===-1?'左':'右')+'側冰息準備';
 else if(showWarning&&e.fenrirBoss&&e.iceCover?.ready)action+=(action?' · ':'')+'冰塊後方可躲避冰息';
 if(e.fenrirBoss&&e.fenrirTornadoes?.length)action+=(action?' · ':'')+'冰龍捲 '+e.fenrirTornadoes.length+' 道';
 if(e.fenrirBoss&&e.teamTornadoes?.length)action+=(action?' · ':'')+'寒獵追封・巨型冰龍捲 '+e.teamTornadoes.length+' 道';
 return {compact:parts.join(' · '),full:name+' · '+parts.join(' · ')+(e.fenrirBoss&&e.fenrirForm==='wolf'?' · 物防/魔防 +50%':'')+(action?' · '+action:''),action};
}
export function shortCombatStatus(status,max=2){
 if(!status.length)return '無特殊狀態';
 return status.slice(0,max).map(x=>x.short).join(' · ')+(status.length>max?' +'+(status.length-max):'');
}
