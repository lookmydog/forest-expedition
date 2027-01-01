import {WATER_DEFAULT,WATER_EXTRA} from './water-spirit.mjs';
import {WARRIOR_DEFAULT,WARRIOR_EXTRA,WARRIOR_IDS,warriorKitEnabled,warriorRank,warriorLoadout,warriorExtraSpent,warriorSkillLearned,warriorSkillUnlock,SLOT_ACTIONS} from './warrior-kit.mjs';
// Profile fields are optional; old saves and old active expeditions do not change.
export const CLASS_DEFAULT=Object.freeze({
 water:WATER_DEFAULT,
 fenrir:["fenrirClaw","fenrirPounce","fenrirBite","fenrirTransform"],
 "mage": [
  "fire",
  "ice",
  "lightning",
  "guard"
 ],
 "archer": [
  "triple",
  "rain",
  "trap",
  "backshot"
 ],
 "fox": [
  "foxOrbit",
  "foxClone",
  "foxCharm",
  "foxRelease"
 ],
 "cat": [
  "moonBlade",
  "moonStep",
  "moonField",
  "moonBurst"
 ],
 "flower": [
  "vineBolt",
  "healBloom",
  "bloomField",
  "bloomBurst"
 ],
 "summoner": [
  "summonWolf",
  "summonBird",
  "summonGolem",
  "summonResonance"
 ]
});
export const CLASS_EXTRA=Object.freeze({
 water:WATER_EXTRA,
 fenrir:[
 {name:'冰牙飛爪',icon:'❄',cost:15,cd:4.8,damage:42,r:210,kind:'fenrirFang',stage:'forest',unlock:'Lv.14',description:'發出短程冰爪，最多命中兩敵，第二敵傷害70%。'},
 {name:'冰龍捲',icon:'🌪',cost:17,cd:9,damage:12,r:44,kind:'fenrirTornado',stage:'marsh',unlock:'Lv.18',description:'釋放冰龍捲緩慢追蹤最近可視敵人，持續2.4秒，最多3個目標，每個最多4次傷害；普通敵人短暫緩速。'},
 {name:'追獵刻痕',icon:'◇',cost:14,cd:6,damage:22,r:160,kind:'fenrirMark',stage:'ruins',unlock:'Lv.22',description:'標記一敵4秒，下一次裂爪或狼牙命中消耗，加12基礎傷害。'},
 {name:'雪痕迴旋',icon:'☾',cost:19,cd:6.5,damage:44,r:120,kind:'fenrirSweep',stage:'temple',unlock:'Lv.26',description:'周身橫掃最多四敵，短暫緩速普通敵人。'}
 ],
 "mage": [
  {
   "name": "熔火印記",
   "icon": "♨",
   "cost": 16,
   "cd": 5,
   "damage": 24,
   "r": 320,
   "kind": "magmaMark",
   "stage": "forest",
   "unlock": "通關暮色森林",
   "description": "對指定目標留下 4 秒熔印；下一次火球命中消耗印記，附加 16 基礎傷害。每次施放最多標記一敵。"
  },
  {
   "name": "冰晶之牆",
   "icon": "❄",
   "cost": 18,
   "cd": 7,
   "damage": 10,
   "r": 96,
   "kind": "iceWall",
   "stage": "marsh",
   "unlock": "通關幽光沼澤",
   "description": "指定位置形成冰晶防線 4 秒；敵人首次進入受傷並減速 25% 2 秒，最多 4 敵，不是實體障礙。"
  },
  {
   "name": "暗霧致盲",
   "icon": "◒",
   "cost": 18,
   "cd": 7,
   "damage": 18,
   "r": 90,
   "kind": "blindMist",
   "stage": "ruins",
   "unlock": "通關星霜遺跡",
   "description": "指定圓形範圍，普通敵人無法重新鎖定玩家 1.2 秒；不取消已開始的預警、已發射攻擊，首領僅受傷。"
  },
  {
   "name": "星移",
   "icon": "✧",
   "cost": 16,
   "cd": 8,
   "damage": 0,
   "r": 155,
   "kind": "starShift",
   "stage": "temple",
   "unlock": "通關月蝕神殿",
   "description": "點按沿移動朝向瞬移，拖曳則指定安全落點；基礎距離至多 155，不可跨封印門或穿越不可通行區域，沒有額外長時間無敵。"
  }
 ],
 "archer": [
  {
   "name": "精準狙擊",
   "icon": "➶",
   "cost": 18,
   "cd": 5,
   "damage": 58,
   "r": 510,
   "kind": "snipe",
   "stage": "forest",
   "unlock": "通關暮色森林",
   "description": "直線單體；距離 ≥250 全額，≤100 為 70%，中間線性。命中首領破綻額外 +10% 基礎傷害，仍受正常傷害與聯攜預算。受牆及射程 510 限制。"
  },
  {
   "name": "鷹眼專注",
   "icon": "◉",
   "cost": 12,
   "cd": 12,
   "damage": 0,
   "r": 0,
   "kind": "eagleFocus",
   "stage": "marsh",
   "unlock": "通關幽光沼澤",
   "description": "自身攻擊傷害 +12%，持續 5 秒；同類效果取高值而非乘算，所有傷害預算維持。"
  },
  {
   "name": "風矢穿行",
   "icon": "⇢",
   "cost": 14,
   "cd": 6,
   "damage": 42,
   "r": 425,
   "kind": "windPierce",
   "stage": "ruins",
   "unlock": "通關星霜遺跡",
   "description": "移動中射出最多貫穿 3 敵的箭；每次後續命中衰減至 70%、50%，不鎖住方向搖桿。"
  },
  {
   "name": "荊棘箭陣",
   "icon": "✥",
   "cost": 20,
   "cd": 9,
   "damage": 10,
   "r": 105,
   "kind": "thornVolley",
   "stage": "temple",
   "unlock": "通關月蝕神殿",
   "description": "指定落點維持 3 秒，每秒最多作用 4 敵；普通敵人減速 25%，首領無強制定身。"
  }
 ],
 "fox": [
  {
   "name": "靈焰狐尾",
   "icon": "🔥",
   "cost": 16,
   "cd": 4,
   "damage": 23,
   "r": 150,
   "kind": "foxTail",
   "stage": "forest",
   "unlock": "通關暮色森林",
   "description": "前方帶狀狐火最多 3 敵，附 4 秒狐焰印記。每敵僅一個本人印記。"
  },
  {
   "name": "楓葉妖縛",
   "icon": "🍁",
   "cost": 18,
   "cd": 7,
   "damage": 18,
   "r": 110,
   "kind": "foxBind",
   "stage": "marsh",
   "unlock": "通關幽光沼澤",
   "description": "指定區域 4 秒，普通敵人首次命中減速 30% 2 秒；首領只受傷，不是第二個誘敵幻影。"
  },
  {
   "name": "攝魂靈珠",
   "icon": "◉",
   "cost": 20,
   "cd": 6,
   "damage": 32,
   "r": 400,
   "kind": "foxSoul",
   "stage": "ruins",
   "unlock": "通關星霜遺跡",
   "description": "單體靈珠，消耗本人狐焰印記附傷 +12；未有印記也可正常命中。"
  },
  {
   "name": "影分身",
   "icon": "🦊",
   "cost": 0,
   "cd": 18,
   "damage": 0,
   "r": 0,
   "kind": "foxDouble",
   "stage": "temple",
   "unlock": "通關月蝕神殿",
   "description": "消耗 30 妖力（不消耗 MP），召 1 個自主走位與普攻的戰鬥分身，6 秒；50% 自身有效最大 HP、普攻基礎有效攻擊與有效減傷比例，移速維持可跟隨。角色屬性快照只計一次，不複製主動技能、裝備觸發、妖力、MP、掉落；不得生成分身。重施最短 15 秒、同時最多一個。"
  }
 ],
 "cat": [
  {
   "name": "銀月雙刃",
   "icon": "☽",
   "cost": 12,
   "cd": 3.5,
   "damage": 36,
   "r": 105,
   "kind": "moonTwin",
   "stage": "forest",
   "unlock": "通關暮色森林",
   "description": "兩段近身斬擊合計 36，實際命中最多疊兩層月印。"
  },
  {
   "name": "月影回身",
   "icon": "↶",
   "cost": 14,
   "cd": 6,
   "damage": 34,
   "r": 115,
   "kind": "moonReturn",
   "stage": "marsh",
   "unlock": "通關幽光沼澤",
   "description": "短距離斬擊後退 90，可走位退出，無額外長時間免傷。"
  },
  {
   "name": "弦月收割",
   "icon": "◈",
   "cost": 18,
   "cd": 5.5,
   "damage": 42,
   "r": 138,
   "kind": "moonReap",
   "stage": "ruins",
   "unlock": "通關星霜遺跡",
   "description": "單一敵人破印；依既有月印公式結算，與月蝕破印共用印記及附傷上限。無印也能斬擊。"
  },
  {
   "name": "月紗潛影",
   "icon": "✧",
   "cost": 16,
   "cd": 8,
   "damage": 0,
   "r": 0,
   "kind": "moonVeil",
   "stage": "temple",
   "unlock": "通關月蝕神殿",
   "description": "3 秒內額外減傷 10%、移速 +12%，不可視為無敵。同類效果取高值。"
  }
 ],
 "flower": [
  {
   "name": "荊棘之種",
   "icon": "🌱",
   "cost": 16,
   "cd": 5,
   "damage": 25,
   "r": 83,
   "kind": "thornSeed",
   "stage": "forest",
   "unlock": "通關暮色森林",
   "description": "指定落點生長 5 秒，敵人首次接觸受傷、減速 2 秒。每人僅 1 顆，舊種更換不引爆。"
  },
  {
   "name": "春芽護佑",
   "icon": "✿",
   "cost": 18,
   "cd": 7,
   "damage": 0,
   "r": 65,
   "kind": "springWard",
   "stage": "marsh",
   "unlock": "通關幽光沼澤",
   "description": "自己或選定存活隊友；0.8 秒護盾受預算限制，獨立移速 +15% 3 秒，同類取高值。"
  },
  {
   "name": "淨華花露",
   "icon": "✚",
   "cost": 20,
   "cd": 9,
   "damage": 0,
   "r": 100,
   "kind": "pureDew",
   "stage": "ruins",
   "unlock": "通關星霜遺跡",
   "description": "移除一個可解除的中毒或緩速，無負面狀態也能小幅治癒。不可解除首領機制或持續地形造成的重新施加。"
  },
  {
   "name": "花靈綻放",
   "icon": "❀",
   "cost": 22,
   "cd": 8,
   "damage": 22,
   "r": 105,
   "kind": "spiritBloom",
   "stage": "temple",
   "unlock": "通關月蝕神殿",
   "description": "無種子時在指定區域生成 2 秒小花圃（2 次治癒脈衝）；有本人荊棘種且範圍相交則消耗該種、一次基礎傷害 +14、花圃 3 秒，替代而非疊加。"
  }
 ],
 "summoner": [
  {
   "name": "夢陣部署",
   "icon": "⚑",
   "cost": 12,
   "cd": 5,
   "damage": 0,
   "r": 100,
   "kind": "dreamDeploy",
   "stage": "forest",
   "unlock": "通關暮色森林",
   "description": "命令現存夢靈移至指定安全落點，守陣 3 秒，範圍內攻擊；以正常移動速度到場，不跨牆。明確攻擊指令優先，結束後返回尚未逾時的夢陣，不重新計算守陣時間。"
  },
  {
   "name": "靈魂換位",
   "icon": "↔",
   "cost": 16,
   "cd": 7,
   "damage": 0,
   "r": 240,
   "kind": "dreamSwap",
   "stage": "marsh",
   "unlock": "通關幽光沼澤",
   "description": "與指定自己的存活夢靈交換位置，至多 240 距離，路徑及兩端均可通行；不附加無敵，無有效目標時取消。"
  },
  {
   "name": "靈契護主",
   "icon": "♜",
   "cost": 16,
   "cd": 9,
   "damage": 0,
   "r": 230,
   "kind": "dreamProtect",
   "stage": "ruins",
   "unlock": "通關星霜遺跡",
   "description": "指定自己的存活夢靈，3 秒內轉移下一次可阻擋的直接攻擊給它。夢靈按自身減傷承傷，超出生存能力的原始傷害餘額回主人；不轉移範圍、地形或首領儀式傷害，生效一次。"
  },
  {
   "name": "夢印爆裂",
   "icon": "◈",
   "cost": 22,
   "cd": 7,
   "damage": 32,
   "r": 115,
   "kind": "dreamBurst",
   "stage": "temple",
   "unlock": "通關月蝕神殿",
   "description": "主人指定目標造成範圍傷害（最多 4 敵），消耗本人夢印；夢印目標在最近 3 秒被本人召喚獸實際命中則目標 +12 基礎傷害。無夢印或無夢靈時仍能施放基礎傷害。"
  }
 ]
});
export const CLASS_TALENTS=Object.freeze({
 "mage": [
  [
   {
    "id": "m_kit_mark",
    "name": "熔印延續",
    "description": "熔印維持每級 +0.5 秒。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "m_ignite",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "m_kit_flare",
    "name": "聚炎",
    "description": "火球消耗熔印附傷每級 +3，附傷受共同預算。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "m_kit_mark",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "m_kit_phoenix",
    "name": "鳳凰爆炎",
    "description": "熔印→火球命中，衍生一次火焰爆發，附傷總額至多 28；不得再次觸發鳳焰回爆。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "m_kit_flare",
    "requiresAlso": "m_phoenix",
    "choiceGroup": "mage-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ],
  [
   {
    "id": "m_kit_wall",
    "name": "冰晶掌控",
    "description": "冰牆範圍每級增加 10。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "m_chill",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "m_kit_conduct",
    "name": "導雷",
    "description": "冰牆首次命中之敵，若再冰凍後被雷擊消耗，追加每級 3 基礎傷害。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "m_kit_wall",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "m_kit_storm",
    "name": "霜雷風暴",
    "description": "冰牆→冰凍→雷擊，消耗條件，額外冰爆最多 3 敵、每敵 8 基礎傷害；不重複觸發雷光迴響或冰晶連鎖。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "m_kit_conduct",
    "requiresAlso": "m_blizzard",
    "choiceGroup": "mage-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ],
  [
   {
    "id": "m_kit_shift",
    "name": "星移熟練",
    "description": "星移距離每級 +10，仍須安全落點。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "m_barrier",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "m_kit_blind",
    "name": "暗霧凝聚",
    "description": "致盲期限每級 +0.1 秒，最高 1.4 秒。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "m_kit_shift",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "m_kit_gate",
    "name": "星門",
    "description": "魔法護盾→星移，4 秒內下一次主動攻擊命中可返還 4 MP，一次；與舊回魔共享預算。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "m_kit_blind",
    "requiresAlso": "m_overload",
    "choiceGroup": "mage-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ]
 ],
 "archer": [
  [
   {
    "id": "a_kit_eye",
    "name": "獵眼",
    "description": "狙擊完整傷害距離門檻每級降低 10。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "a_volley",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "a_kit_focus",
    "name": "專注準備",
    "description": "鷹眼持續每級 +0.2 秒，不提高增傷百分比。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "a_kit_eye",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "a_kit_star",
    "name": "星墜狙擊",
    "description": "鷹眼專注後遠距狙擊首次命中衍生 +14 基礎傷害；一次，鷹眼增傷仍受共同上限。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "a_kit_focus",
    "requiresAlso": "a_ricochet",
    "choiceGroup": "archer-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ],
  [
   {
    "id": "a_kit_wind",
    "name": "風翼步法",
    "description": "風矢射程每級 +15。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "a_evasive",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "a_kit_flow",
    "name": "移動射擊",
    "description": "風矢命中時每級縮短已冷卻中的三連矢 0.2 秒，最多一次。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "a_kit_wind",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "a_kit_chase",
    "name": "追風連矢",
    "description": "後跳→風矢命中→三連矢，後者首次命中附傷 +10，並消耗連攜；不得重置冷卻。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "a_kit_flow",
    "requiresAlso": "a_windshot",
    "choiceGroup": "archer-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ],
  [
   {
    "id": "a_kit_briar",
    "name": "箭陣擴域",
    "description": "荊棘箭陣半徑每級 +8。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "a_snare",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "a_kit_hunt",
    "name": "獵人伏線",
    "description": "陷阱命中後，下一次箭陣首個有效脈衝每級 +3 基礎傷害，附傷一次。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "a_kit_briar",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "a_kit_rain",
    "name": "荊棘箭雨",
    "description": "陷阱→荊棘箭陣→箭雨，衍生一次 12 基礎傷害的範圍追加落箭，最多 4 敵。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "a_kit_hunt",
    "requiresAlso": "a_trapchain",
    "choiceGroup": "archer-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ]
 ],
 "fox": [
  [
   {
    "id": "f_kit_mark",
    "name": "靈焰留痕",
    "description": "狐焰印記每級延長 0.5 秒。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "f_extraorb",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "f_kit_soul",
    "name": "攝魂聚火",
    "description": "靈珠消耗印記每級增加 3 基礎傷害。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "f_kit_mark",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "f_kit_flame",
    "name": "九曜狐焰",
    "description": "狐尾→靈珠且解放中，衍生一次追加狐火，印記附傷總額至多 28。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "f_kit_soul",
    "requiresAlso": "f_nineflame",
    "choiceGroup": "fox-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ],
  [
   {
    "id": "f_kit_bind",
    "name": "月華凝聚",
    "description": "楓葉妖縛首次命中範圍每級 +8。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "f_charmtime",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "f_kit_power",
    "name": "妖力調息",
    "description": "楓葉妖縛至少命中一名敵人，每次施放每級 +2 妖力；不從分身或衍生傷害獲得。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "f_kit_bind",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "f_kit_moon",
    "name": "九尾映月",
    "description": "九尾解放後，已有影分身可立即轉向主人指定目標，並強化下一次普攻為 60% 本人普攻（一次），不得延長分身壽命或重置召喚。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "f_kit_power",
    "requiresAlso": "f_releasesurge",
    "choiceGroup": "fox-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ],
  [
   {
    "id": "f_kit_follow",
    "name": "鏡影延留",
    "description": "影分身跟隨有效距離每級 +20，不延長存活時間。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "f_clonelife",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "f_kit_mirror",
    "name": "鏡影換位",
    "description": "影分身在場，穿行後狐尾確實命中且成功折返，分身下一次有效攻擊每級 +3 基礎傷害。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "f_kit_follow",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "f_kit_dance",
    "name": "雙身狐舞",
    "description": "影分身→狐影穿行→靈焰狐尾確實命中→成功折返，分身優先攻擊被命中敵人，下一次普攻 +8 基礎傷害（與鏡影換位取高值），不生成分身。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "f_kit_mirror",
    "requiresAlso": "f_clonesync",
    "choiceGroup": "fox-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ]
 ],
 "cat": [
  [
   {
    "id": "c_kit_mark",
    "name": "銀月刻痕",
    "description": "雙刃命中留下的本人月印持續每級 +0.5 秒，不增加上限。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "c_markcap",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "c_kit_reap",
    "name": "收割節奏",
    "description": "弦月收割消耗至少兩層印時每級縮短雙刃冷卻 0.2 秒。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "c_kit_mark",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "c_kit_soul",
    "name": "殘月斷魂",
    "description": "雙刃命中→弦月收割，消耗至少兩層月印時附傷 +10，納入原月印總上限，不另疊。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "c_kit_reap",
    "requiresAlso": "c_crescentecho",
    "choiceGroup": "cat-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ],
  [
   {
    "id": "c_kit_veil",
    "name": "月紗延續",
    "description": "月紗潛影持續每級 +0.2 秒。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "c_fieldtime",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "c_kit_ward",
    "name": "結界回息",
    "description": "月紗中站於自身月華結界首次脈衝，每級返還 1 MP，一次。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "c_kit_veil",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "c_kit_moon",
    "name": "雙月庇護",
    "description": "月紗→月華結界內月蝕破印，消耗有效印記時取得 0.5 秒護盾一次，受共同護盾容量。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "c_kit_ward",
    "requiresAlso": "c_sanctuary",
    "choiceGroup": "cat-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ],
  [
   {
    "id": "c_kit_return",
    "name": "回身熟練",
    "description": "回身後退距離每級 +10。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "c_steparmor",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "c_kit_ready",
    "name": "影襲準備",
    "description": "疾步命中後接雙刃，每級縮短回身冷卻 0.2 秒一次。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "c_kit_return",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "c_kit_slash",
    "name": "幻月三斬",
    "description": "疾步→雙刃→回身命中，衍生一次額外基礎傷害 +12；不增加月印層數或刷新疾步。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "c_kit_ready",
    "requiresAlso": "c_shadowcombo",
    "choiceGroup": "cat-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ]
 ],
 "flower": [
  [
   {
    "id": "b_kit_dew",
    "name": "花露滋養",
    "description": "淨華花露治癒每級 +1% 目標最大 HP，仍受單次治癒上限。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "b_emergency",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "b_kit_clean",
    "name": "淨華調息",
    "description": "實際淨化成功後每級返還 1 MP，每次施放限一次。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "b_kit_dew",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "b_kit_life",
    "name": "生命盛放",
    "description": "淨化成功→4 秒內森羅治癒實際補血，額外 +4% 目標最大 HP 一次；共同治癒上限。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "b_kit_clean",
    "requiresAlso": "b_renew",
    "choiceGroup": "flower-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ],
  [
   {
    "id": "b_kit_seed",
    "name": "種子生長",
    "description": "荊棘之種存續每級 +0.3 秒。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "b_poison",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "b_kit_thorn",
    "name": "棘刺共鳴",
    "description": "藤刺命中被種子緩速的敵人，首次綻放每級 +3 基礎傷害。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "b_kit_seed",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "b_kit_boom",
    "name": "森羅花爆",
    "description": "藤刺→荊棘種實際命中→綻放消耗種子，追加最多 4 敵、每敵 10 基礎傷害一次。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "b_kit_thorn",
    "requiresAlso": "b_burstreset",
    "choiceGroup": "flower-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ],
  [
   {
    "id": "b_kit_spring",
    "name": "春芽延續",
    "description": "春芽移速效果持續每級 +0.2 秒，不增加百分比。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "b_fieldheal",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "b_kit_field",
    "name": "花圃共振",
    "description": "在自身百花結界內成功護佑後，下一次花圃每級 +8 半徑。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "b_kit_spring",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "b_kit_garden",
    "name": "四季花庭",
    "description": "百花結界→春芽護佑→花靈綻放，衍生額外一次 4% HP 脈衝，無須種子亦可；同時只能有一個花圃。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "b_kit_field",
    "requiresAlso": "b_fieldburst",
    "choiceGroup": "flower-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ]
 ],
 "summoner": [
  [
   {
    "id": "s_kit_wolf",
    "name": "逐夢強化",
    "description": "狼突襲有效指令允許追蹤的移動距離每級 +15；不增加移速。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "s_wolfbleed",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "s_kit_fang",
    "name": "獸牙協同",
    "description": "狼命中夢印目標後，3 秒內夢印爆裂每級 +3 附傷一次。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "s_kit_wolf",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "s_kit_pack",
    "name": "雙影圍獵",
    "description": "普攻留下夢印→狼突襲命中→夢印爆裂，狼下一次普通攻擊 +10 基礎傷害；不另生成攻擊。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "s_kit_fang",
    "requiresAlso": "s_packcleave",
    "choiceGroup": "summoner-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ],
  [
   {
    "id": "s_kit_swap",
    "name": "靈契機敏",
    "description": "靈魂換位可用最大距離每級 +10，仍不得跨牆或門。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "s_birdreach",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "s_kit_bird",
    "name": "星羽聚焦",
    "description": "完成換位後靈鳥的下一次貫穿指令後續命中衰減倍率每級 +5 個百分點。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "s_kit_swap",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "s_kit_star",
    "name": "星羽流光",
    "description": "靈魂換位→靈鳥羽刃實際命中→夢印爆裂，最多 3 敵各追加 8 基礎傷害一次，不再發射新羽刃。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "s_kit_bird",
    "requiresAlso": "s_birdslow",
    "choiceGroup": "summoner-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ],
  [
   {
    "id": "s_kit_deploy",
    "name": "古森佈陣",
    "description": "夢陣部署守陣時間每級 +0.3 秒。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "s_golemtaunt",
    "level": 15,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "s_kit_protect",
    "name": "樹靈庇護",
    "description": "靈契護主有效期限每級 +0.2 秒，不增加承傷次數。",
    "max": 2,
    "perRank": 1,
    "unit": " 階",
    "requires": "s_kit_deploy",
    "level": 30,
    "sign": "+",
    "advanced": true,
    "kit": true
   },
   {
    "id": "s_kit_forest",
    "name": "古森守陣",
    "description": "夢陣部署確實到達→樹靈震地命中→靈契護主成功承傷，主人下一次直接傷害減免 10% 一次、3 秒內，受全域常態減傷上限。",
    "max": 1,
    "perRank": 1,
    "unit": " 階",
    "requires": "s_kit_protect",
    "requiresAlso": "s_resheal",
    "choiceGroup": "summoner-keystone",
    "level": 45,
    "sign": "+",
    "advanced": true,
    "kit": true
   }
  ]
 ]
});
export const CLASS_PRESETS=Object.freeze({
 water:[{name:"怒濤輸出",ids:["waterWave","waterRain","waterBlade","waterDragon"]},{name:"潮汐輔助",ids:["waterVortex","waterShield","waterLotus","waterCage"]}],
 "mage": [
  {
   "name": "星火爆發",
   "ids": [
    "fire",
    "magmaMark",
    "lightning",
    "guard"
   ]
  },
  {
   "name": "霜雷控制",
   "ids": [
    "ice",
    "lightning",
    "iceWall",
    "blindMist"
   ]
  },
  {
   "name": "秘法機動",
   "ids": [
    "fire",
    "guard",
    "blindMist",
    "starShift"
   ]
  }
 ],
 "archer": [
  {
   "name": "神射",
   "ids": [
    "triple",
    "backshot",
    "snipe",
    "eagleFocus"
   ]
  },
  {
   "name": "疾風遊俠",
   "ids": [
    "triple",
    "rain",
    "backshot",
    "windPierce"
   ]
  },
  {
   "name": "狩獵控場",
   "ids": [
    "triple",
    "rain",
    "trap",
    "thornVolley"
   ]
  }
 ],
 "fox": [
  {
   "name": "狐火爆發",
   "ids": [
    "foxOrbit",
    "foxRelease",
    "foxTail",
    "foxSoul"
   ]
  },
  {
   "name": "月華妖術",
   "ids": [
    "foxCharm",
    "foxRelease",
    "foxBind",
    "foxDouble"
   ]
  },
  {
   "name": "楓影雙身",
   "ids": [
    "foxOrbit",
    "foxClone",
    "foxTail",
    "foxDouble"
   ]
  }
 ],
 "cat": [
  {
   "name": "單體刺客",
   "ids": [
    "moonStep",
    "moonTwin",
    "moonReturn",
    "moonReap"
   ]
  },
  {
   "name": "月華生存",
   "ids": [
    "moonBlade",
    "moonField",
    "moonBurst",
    "moonVeil"
   ]
  },
  {
   "name": "月影連斬",
   "ids": [
    "moonStep",
    "moonTwin",
    "moonReturn",
    "moonBurst"
   ]
  }
 ],
 "flower": [
  {
   "name": "治癒祭司",
   "ids": [
    "healBloom",
    "bloomField",
    "springWard",
    "pureDew"
   ]
  },
  {
   "name": "荊棘輸出",
   "ids": [
    "vineBolt",
    "bloomBurst",
    "thornSeed",
    "spiritBloom"
   ]
  },
  {
   "name": "結界守護",
   "ids": [
    "vineBolt",
    "bloomField",
    "springWard",
    "spiritBloom"
   ]
  }
 ],
 "summoner": [
  {
   "name": "夢獸追獵",
   "ids": [
    "summonWolf",
    "summonBird",
    "summonResonance",
    "dreamBurst"
   ]
  },
  {
   "name": "古森守護",
   "ids": [
    "summonWolf",
    "summonGolem",
    "dreamDeploy",
    "dreamProtect"
   ]
  },
  {
   "name": "星羽戰術",
   "ids": [
    "summonBird",
    "summonGolem",
    "dreamSwap",
    "dreamBurst"
   ]
  }
 ]
});
export const classHasKit=job=>job==='warrior'||Object.hasOwn(CLASS_DEFAULT,job);
export const defaultKit=job=>job==='warrior'?WARRIOR_DEFAULT:CLASS_DEFAULT[job]||[];
export const extraKit=job=>job==='warrior'?WARRIOR_EXTRA:CLASS_EXTRA[job]||[];
const CATALOG_IDS=Object.fromEntries(Object.keys(CLASS_DEFAULT).map(j=>[j,Object.freeze([...CLASS_DEFAULT[j],...CLASS_EXTRA[j].map(s=>s.kind)])]));
export const kitIds=job=>job==='warrior'?WARRIOR_IDS:CATALOG_IDS[job]||[];
export const kitEnabled=p=>warriorKitEnabled(p)||!!p?.classKit&&Object.hasOwn(CLASS_DEFAULT,p.job);
export const kitLearned=(profile,job,kind)=>job==='warrior'?warriorSkillLearned(profile,kind):defaultKit(job).includes(kind)||['fenrir','water'].includes(job)&&extraKit(job).some((s,i)=>s.kind===kind&&profile?.level>=[14,18,22,26][i])||!['fenrir','water'].includes(job)&&extraKit(job).some(s=>s.kind===kind&&Object.entries(profile?.clears||{}).some(([k,n])=>n>0&&(k===s.stage||k.startsWith(s.stage+':'))));
export const kitUnlock=(job,kind)=>job==='warrior'?warriorSkillUnlock(kind):extraKit(job).find(s=>s.kind===kind)?.unlock||'初始技能';
const migrateKitLoadout=(list,job)=>job==='fenrir'&&Array.isArray(list)?list.map(k=>k==='fenrirWard'?'fenrirTornado':k):list;
export function validKitLoadout(list,profile,job,trial=false){list=migrateKitLoadout(list,job);return classHasKit(job)&&Array.isArray(list)&&list.length===4&&new Set(list).size===4&&list.every(k=>kitIds(job).includes(k)&&(trial||kitLearned(profile,job,k)))&&(job!=='summoner'||list.some(k=>['summonWolf','summonBird','summonGolem'].includes(k)))}
export const sanitizeKitLoadout=(list,profile,job,trial=false)=>validKitLoadout(list,profile,job,trial)?[...migrateKitLoadout(list,job)]:[...defaultKit(job)];
export function kitSwap(list,slot,kind,job,profile,trial=false){if(!Number.isInteger(slot)||slot<0||slot>3||!kitIds(job).includes(kind))return null;const next=[...list],old=next[slot],i=next.indexOf(kind);next[slot]=kind;if(i>=0&&i!==slot)next[i]=old;return validKitLoadout(next,profile,job,trial)?next:null;}
const cache=new WeakMap();
export function kitLoadout(p){if(p?.job==='warrior')return warriorLoadout(p);if(!kitEnabled(p))return defaultKit(p?.job);const raw=p.classTrialLoadout||p.profile?.classLoadout;const c=cache.get(p);if(c?.raw===raw&&c?.profile===p.profile)return c.list;const list=raw?Object.freeze(sanitizeKitLoadout(raw,p.profile,p.job,!!p.classTrialLoadout)):defaultKit(p.job);cache.set(p,{raw,profile:p.profile,list});return list;}
export function kitIndex(p,slot){return kitEnabled(p)?kitIds(p.job).indexOf(kitLoadout(p)[slot]):slot;}
export function kitAction(p,kind){const i=kitLoadout(p).indexOf(kind);return i<0?null:SLOT_ACTIONS[i];}
export const kitRank=(profile,job,i)=>job==='warrior'?warriorRank(profile,i):Math.max(0,Math.min(3,Math.floor(Number(i<4?profile?.upgrades?.[i]:profile?.classExtraRanks?.[i-4])||0)));
export const kitExtraSpent=profile=>warriorExtraSpent(profile)+(profile?.classExtraRanks||[]).reduce((n,v)=>n+Math.max(0,Math.min(3,Math.floor(Number(v)||0))),0);
export const kitStoredLoadout=(profile,job)=>job==='warrior'?profile?.warriorLoadout:profile?.classLoadout;
export function kitSetTrial(p,list){const val=sanitizeKitLoadout(list,p.profile,p.job,true);if(p.job==='warrior')p.warriorTrialLoadout=val;else if(classHasKit(p.job))p.classTrialLoadout=val;}
export const kitTrial=p=>p?.job==='warrior'?p.warriorTrialLoadout:p?.classTrialLoadout;
export const kitUpgradeLabel=(kind,rank)=>({waterShield:'吸收HP比例 +'+rank+'%',waterLotus:'立即治癒 +'+(rank*.5).toFixed(1)+'%',waterCage:'易傷時間 +'+(rank*.1).toFixed(1)+' 秒',foxClone:'折返窗口 +'+(rank*.1).toFixed(2)+' 秒',starShift:'星移距離 +'+8*rank,eagleFocus:'專注持續 +'+(rank*.15).toFixed(2)+' 秒',foxDouble:'分身跟隨距離 +'+10*rank,moonVeil:'潛影持續 +'+(rank*.15).toFixed(2)+' 秒',springWard:'移速持續 +'+(rank*.15).toFixed(2)+' 秒',dreamDeploy:'守陣半徑 +'+8*rank,dreamSwap:'換位距離 +'+5*rank,dreamProtect:'護主窗口 +'+(rank*.15).toFixed(2)+' 秒',pureDew:'治癒量 +'+6*rank+'%',spiritBloom:'傷害／治癒量 +'+6*rank+'%'})[kind]||null;
