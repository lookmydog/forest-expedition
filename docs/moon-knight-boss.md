# 1-4 月蝕神殿・月蝕騎士
The chapter-I major boss now has twice the body presentation (width, height, shadow, HP bar and defeat pose) and twice the original maximum HP at every difficulty. Existing active room checkpoints migrate once, retaining the existing HP fraction. Other bosses, endgame copies, secret guardians, reinforcement HP, and ritual core HP are not inflated.

| Attack | Behavior |
|---|---|
| 半月斬 | Fan warning 120°, 1.05s. Three real crescent projectiles, left/right/center Z formation with alternating weave; 0.19s stagger; each travels 1.42/1.5 ≈ 0.947s (+50% speed, same path and damage). |
| 迴旋月牙 | Simultaneous paired rotating crescent blades travel outward up to ~315 units before returning to their launch point; 2.25s round trip. |
| 弦月地伏斬 | Three successive crescents under the current target, each with independent randomly chosen direction, fixed after warning, 1.0s fill, then sweeping slash. No gap before next warning. |
| 崩月 | 270-unit-radius disk (about 46% of the 884×564 playable arena before edge clipping; +65.3% area versus the original 210-unit radius). Full red circle first; randomly oriented reachable crescent refuge appears; 1.45s first stage. The exact same disk persists, former refuge becomes second-stage red crescent and the former danger becomes safe; 0.95s before second attack. The two regions partition the disk exactly. |

The moving waves use swept substeps of at most 12.5ms, independent hit IDs, and authoritative crescent/lens geometry shared by warnings, player, summons, objective and dodge checks. No extra invisible full-circle hit. Damage multipliers per impact: 65%, 63%, 70%, 100%, 86% of existing boss strike base respectively (intentionally avoid multiplying total damage just because HP and hit count increase). Existing difficulty scaling, guard and dodge protections remain. The new two-part collapse suspends temple terrain warnings to avoid unrelated hazard overlap. Awakening waits until the current chained crescent/collapse finishes. 
   
Validation: 592 automated tests passed; production build passed. 56 matching isolated boss-room probes (7 public professions × 4 difficulties × 2 fixed seeds) at stage recommended level, regular equipment, scripted dodge/potion controller with crescent geometry recognition. Boss initial HP exactly 2× in all 56 relations. 52/56 within 60s; all 56/56 within 90s, zero deaths, four Abyss mage/flower runs took 63–67.95s; minimum remaining HP ratio 32.4%. This is a headless engine benchmark, not a human playthrough or physical device verification. 
