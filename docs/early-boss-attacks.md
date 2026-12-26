# 暮色森林與幽光沼澤｜首領攻擊重製

第一關暮林守衛：
- 食人花種植：先顯示生長位置，普通 2 株、困難／覺醒 3 株；固定根部、可擊破、短時間後枯萎，靠近時有獨立咬擊預警。無額外戰利品或經驗，首領死亡時清除。
- 種子砲彈：一發一發拋射，共三發；每發於施放時鎖定落點，1.55 秒後中等圓形範圍爆炸，不跟蹤已移動的角色。單發為一般首領傷害的 52%。
- 雙側藤蔓夾擊：左右兩束沿出招方向直線延伸的連續藤蔓，使用獨立透明木質纏繞藤蔓貼圖，中央保留 120 世界單位的安全通道；預警和傷害共用矩形幾何，不額外增加隱藏圓形傷害。
- 原有覺醒、核心與其他難度規則不變。普通地形障礙仍維持移除。

第二關腐蕈王：
- 保留毒圈，命中或接觸毒霧附加中毒狀態：持續 3 秒，每秒一次，離開毒霧仍持續，重複接觸只刷新不疊加。淨化可解除。
- 跳砸：升空消失、空中不可命中；固定紅圈內的透明紅色填充逐漸擴大，落地瞬間判定一次範圍炸裂傷害。
- 死亡分裂成兩隻約 70% 體型的小腐蕈王，均保留毒圈及跳砸；不再次分裂，兩隻都擊敗才完成首領戰。母體與分身共用原有 HP 預算（72% / 14% / 14%，整數四捨五入），舊暫存的本體保持原 HP 百分比；分身單次傷害為本體基礎值的 45%，無額外掉落。
- 單人與區域連線共用權威判定、預警座標、閃避與碰撞。首領本身原有戰利品只發一次。

測試：以實際引擎預警、位置、命中、生命、分裂及通關狀態驗證；七職業 × 四難度 × 兩種種子、建議等級與一般裝備的獨立首領房探測，不等同完整關卡或實體手機測試。

第三關星晶守衛：
- 晶甲衝鋒：固定衝撞預警方向後實際高速移動，沿已經過的路徑埋下晶雷，每顆獨立倒數 1 秒後爆裂。衝撞與晶雷的範圍由同一引擎判定，碰撞同一角色不會每幀重複計算。
- 星晶光束：兩條紅色線從固定攻擊寬度外側往中央收合，交疊便立刻射出光束，超出紅線原始預警範圍不受傷。
- 五晶旋散：同步產生 5 顆小水晶，邊旋轉邊向外擴散；各自具移動碰撞判定，每顆對同一對象只判定一次，不使用隱形整圈攻擊。
- 保留原始 HP、覺醒與封印儀式，新增效果不掉落戰利品；首領死亡後剩餘晶雷與碎晶清除。

## Second pass (player feedback)
- Tree: two thorn bundles open outward by 60° and close inward in 0.86s (was 1.72s), with the 120-unit center escape lane still safe on impact. Preview shows final collision strips as well as animated bundles. Stationary summoned flowers have independent visible red HP bars and live until defeated or their owner dies. Replant only vacant slots (normal 2, awakening/hard 3); no additional loot or XP.
- Mushroom: parent jump radius 101/110 → 202/220; warn 1.65 → 1.20s. Child radius 78 unchanged, warn 1.50 → 1.05s. Poison and split health budget unchanged.
- Crystal: charge half-width 40 → 60 (full width 80 → 120); mines remain 1s. Beam tracks the original live target for .725s (half former convergence), locks at overlap, holds for 1.0s, then fires once to arena boundary. Five shards cover the arena with reflecting edges; angular speed 1.35 → 1.755 rad/s, total life 5.4s, swept substeps and per-shard target deduplication. No added damage or HP. Multiplayer charge actor and trail share the same snap pose.
- Validation: 585 automated tests passed; built offline cache forest-rpg-c5c595b7c31a. 168 matched before/after isolated boss room pairs (7 professions × 4 difficulties × 2 seeds × 3 stages), fixed reaction/dodge controller, all 168 updated rooms cleared within 60s with no deaths. Initial boss HP unchanged; isolated test profiles untouched. Minimum remaining HP ratio by lowest sample: Tree .515, Mushroom .286, Crystal .373. This is a seeded engine probe, not full manual dungeon/device verification.
