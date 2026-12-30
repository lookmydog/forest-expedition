# Playable Fenrir: independent skill effects and ice tornado tracking

The playable class now uses independent watercolor ink animations in both live battle and the actual engine-backed guide. 32 new painted effect key cels, packed to 64 sampled cels (eight rows × eight frames). No shared generic claw treatment between different active skills. Basic attack is also a separate narrow single crescent.

| Skill | Independent presentation |
|---|---|
| 霜牙裂爪 | Crossing X claw traces |
| 雪狼撲擊 | Actual charge-trail afterimage & radial landing ice shards |
| 噬血狼牙 | Wolf-jaw snap at real target; blood return particles only on actual heal |
| 銀狼狂獵・獸化 | Vertical frost mist and real transformation cels |
| 冰牙飛爪 | Narrow elongated ice fang across actual line |
| 冰龍捲 | Existing approved eight-frame painted funnel, now homing |
| 追獵刻痕 | Paw rune, real target mark persists until expiry/consumption, burst on actual consumption |
| 雪痕迴旋 | Hollow, rotating ink sweep ring under actor |

Common `fenrirSkillFx` supplies frame, location and geometry to both renderers. Ground effects/afterimages are behind actors. Optional exact range outlines follow existing setting, not added to default battle visuals. Guide demonstrates the same engine; tornado guide moves its disposable target to illustrate tracking. No damage, hit radius, MP, cooldown, cast clock, form or other skill mechanics changed by the cosmetic work.

Ice tornado now locks nearest visible eligible foe within 230 world units, turns at max 2.8 radians/s, travels at the original 78 units/s, rests 16 units from its target instead of orbiting, retains lock if foe temporarily hidden/occluded, reacquires only on death/removal. No target => continues in aimed direction. Walls/boundaries stop the funnel. Existing life 2.4s, four pulses, three distinct targets cap, normal-only slow, 17 MP, 9s and hit scalings are unchanged. Boss tornado untouched.

Compared PR #126 straight-line version to this branch using the same seeded real engine controller (60 s, Lv60, two legal gear fixtures, 3 seeds, 6 single/6 clustered three-target paired trials): single DPS 272.34 → 274.83 (+0.91%); clustered 764.32 → 774.50 (+1.33%). Chapter four 16–19 × 4 difficulties: 16/16 clears before and after. Automated, not physical iPhone testing.
1157 automated tests passed; production build passed. Dedicated tests execute actual eight human and seven wolf skill previews, verify unique effect identities, mark/absorption event gating, pounce afterimage and homing lock/turn/range/wall/pulse behavior. 
