// View-only navigation and report models. The engine owns all progression,
// rewards, training records, and checkpoint behaviour.
export const SETUP_VIEWS=['role','route','camp','adventures','modes'];
export function setupView(value){return SETUP_VIEWS.includes(value)?value:'role';}
export function resultReport({phase,profile,stageName,difficultyName,modeName='',time=0,progress='',route=[],record='',training=null,best='',bossTrial=false,officialBoss=false,lanBoss=false,lanCredited=false,earnedXP=0,mobTrial=false,specialQuest=null}) {
 const outcome=phase==='won'?'won':phase==='retreated'?'retreated':'lost';
 const symbols={won:'✦',retreated:'◇',lost:'✧'};
 const kicker=training?'TRAINING REPORT':outcome==='won'?'EXPEDITION COMPLETE':outcome==='retreated'?'SAFE RETREAT':'EXPEDITION REPORT';
 if(specialQuest)return {outcome,kicker:outcome==='won'?'ADVENTURE COMPLETE':'ADVENTURE REPORT',badge:symbols[outcome],subtitle:'旅途奇遇 · 迷途的飯香',metrics:[['任務時間',Math.ceil(time)+' 秒'],['護送結果',outcome==='won'?'平安抵達':specialQuest.failure||'未完成'],['胖卡 HP',specialQuest.vehicle?Math.ceil(specialQuest.vehicle.hp)+'/'+specialQuest.vehicle.maxHp:'尚未護送'],['永久獎勵',outcome==='won'?'旅途飯香驛站':'未解鎖本次任務']],notes:outcome==='won'?'一般回血池休息房有 10% 機率遇到飯捲一家，所有角色共用。':'失敗不會解鎖驛站；第三間可從護送起點重試。'};
 if(mobTrial)return {outcome,kicker:'MOB TRIAL',badge:symbols[outcome],subtitle:stageName,metrics:[
 ['本次時間',Math.ceil(time)+' 秒'],['目前等級','Lv. '+(profile?.level||1)],['測試結果',outcome==='won'?'清除小怪':'測試結束'],['本次經驗','0'],['本次戰利品','無'],['正式通關紀錄','不計入']
 ],notes:'此獨立測試不發放經驗、材料、裝備或正式進度；保留角色與暫存遠征。'};
 if(bossTrial&&lanBoss)return {outcome,kicker:'LAN EXPEDITION',badge:symbols[outcome],subtitle:'第四章 · 第20關 孤狼雪境（真人區網） · '+difficultyName,metrics:[['本次時間',Math.ceil(time)+' 秒'],['目前等級','Lv. '+(profile?.level||1)],['挑戰結果',outcome==='won'?'擊敗芬里爾':'未完成'],['本次經驗','0'],['區網通關紀錄',lanCredited?'已記錄':'不計入']],notes:lanCredited?'已開放同難度第21關；不影響單人經驗及銀狼之約。':'未取得區網通關紀錄；不影響單人進度。'};
 if(bossTrial&&officialBoss)return {outcome,kicker:outcome==='won'?'EXPEDITION COMPLETE':'EXPEDITION REPORT',badge:symbols[outcome],subtitle:'第四章 · 第20關 孤狼雪境 · '+difficultyName,metrics:[['本次時間',Math.ceil(time)+' 秒'],['目前等級','Lv. '+(profile?.level||1)],['挑戰結果',outcome==='won'?'擊敗芬里爾':'挑戰未完成'],['本次經驗',String(earnedXP)],['正式通關紀錄',outcome==='won'?'已記錄':'不計入']],notes:outcome==='won'?'單人正式通關，首次勝利可締結銀狼之約。':'未通關不發經驗或解鎖。'};
 if(bossTrial)return {outcome,kicker:'BOSS TRIAL',badge:symbols[outcome],subtitle:'第四章 · 第20關 孤狼雪境（AI／獨立試玩） · '+difficultyName,metrics:[
  ['本次時間',Math.ceil(time)+' 秒'],['目前等級','Lv. '+(profile?.level||1)],['挑戰結果',outcome==='won'?'擊敗芬里爾':outcome==='retreated'?'離開試玩':'挑戰失敗'],
  ['本次經驗','0'],['本次戰利品','無'],['正式通關紀錄','不計入']
 ],notes:'AI與獨立試玩不發放經驗、材料、裝備、正式通關或角色解鎖。'};
 if(training)return {outcome,kicker,badge:symbols[outcome],subtitle:'訓練場・不計經驗、戰利品與通關進度',metrics:[
  ['本次時間',training.seconds.toFixed(1)+' 秒'],['實際傷害',String(Math.round(training.totalDamage))],['平均 DPS',training.dps.toFixed(1)],
  ['直接命中暴擊率',training.critRate.toFixed(1)+'%'],['技能＋追加傷害',training.skillShare.toFixed(0)+'%'],['有效治療（非藥水）',String(Math.round(training.skillHealing))]
 ],notes:best};
 const note=[route.length?'探索路線：'+route.join('、'):'',record].filter(Boolean).join('｜');
 return {outcome,kicker,badge:symbols[outcome],subtitle:[modeName||stageName,modeName?'':difficultyName].filter(Boolean).join(' · '),metrics:profile?[
  ['遠征時間',Math.ceil(time)+' 秒'],['目前等級','Lv. '+profile.level],progress?['已清戰鬥房',progress]:['挑戰模式',modeName||difficultyName],
  ['持有鍛造石',String(profile.materials)],['背包裝備總數',profile.inventory.length+' 件'],['角色累計通關',profile.wins+' 次']
 ]:[],notes:[note,'鍛造石、背包及通關為角色目前總計，並非本次獎勵。'].filter(Boolean).join('｜')};
}
