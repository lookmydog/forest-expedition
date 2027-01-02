# 第七章・浮空失落天城（31–35）
Chapter VII extends the existing combat-focus route: same four difficulty multipliers, Lv.60 ceiling, existing monster budgets, same-difficulty previous-stage gate, no new job. Every encounter supports ordinary solo and LAN party progression. The six rune socket keys retain native element priority, the original one-slot restriction and free transfers.

| Stage | Boss | Normal HP | Mechanic |
|---|---|---:|---|
| 31 雲海古道 | 蒼羽獅鷲 | 10500 | Tracked dives, resistible wind push, curved returning blades, moving wind eye |
| 32 幻鏡迴廊 | 幽鏡魔女 | 10000 | Reflected beam segments, recorded player trail, sequential clones, mirror teleport and destructible prisms |
| 33 永動鐘樓 | 時輪機神 | 11000 | Returning gears, slowing field, fast/slow slashes, actual previous geometry replay, interruptible sequential gear blasts |
| 34 天光聖殿 | 光翼審判者 | 10500 | Alternating light/dark, wing marks, moving wall gap, directional guard and pillar shadow |
| 35 天穹王座 | 天穹守望者・阿斯特拉 | 12000 | Two forms at 40%; directional guard at 72%, breakable cores at 22%, phased wing lanes, rotating rays, reversible gravity, three safe lanes |

Boss HP floor at 72%/22% on stage 35 ensures the designated guard/core encounter happens even with very high burst; floor is removed when the actual timed/breakable mechanic starts, and the phase change waits until the directional guard or its counter is resolved. Form change remains 40%; no permanent immunities, no forced element. Stage 31/32 give independent light/dark rune pair; native status code and ±10% resistance continue. Stage 33/34/35 offer first-clear fixed pieces of the alternative 天穹守望 set, with full inventory reservation; no higher raw weapon attack than existing fixed treasure pieces. Weapon's +8% on shield only, armor's 4% reduction, accessory +1 MP/s, set movement 3% and healing 5%.

## Art and test notes
Generated 4 key poses per boss form, 2 per small mob. Bounded local-flow in-betweens between painted key poses provide 172 cels per form, 42 per small mob, 18 effect cels per mob, 30 distinct painted boss effects. These are interpolations, not 1032 independently hand-painted poses. New atlas/floor assets are loaded by selected stage; boss scale is compensated from measured opacity area and uses existing stage size policy. Impact stamps and warning geometry use the authoritative strip/sector/ring; isolated demo GIFs are actual engine traces rendered with sprites, not device recordings.

Seed128 regular Lv60 solo benchmark, nine roles, 5 bosses, all four difficulties: Normal 45/45; Hard 45/45; Nightmare 43/45; Abyss 45/45 (178/180). The two losses were Water on 31 and 35 Nightmare; this is an outcome for a fixed scripted controller, not proof of impossibility. Ordinary boss median times 48.1/37.7/41.8/41.4/56s; the Stage35 water run took 110.5s. The provisional plan target 75–110s / 110–150s is not yet reached by most builds. Further tuning should use player-sample performance and pressure/opening mechanics, not HP inflation. Actual four WebSocket clients passed Stage35 entry and lobby gate, not a full multiplayer clear nor physical Wi-Fi test.

## V2 distinct mechanics
- Wind eye radius 112 moves across a reachable path for 3.5s. Wind and gravity force are below normal running speed, and dodge/invulnerability can bypass pushes. Active zones use actual hit geometry; follow a gap or stay within the eye.
- Mirror trail stores only the last 14 samples per player, and excludes the most recent 0.65 seconds. Two clones act individually and their destroyed cast is skipped.
- Directional shields block direct attacks in the frontal arc; side/rear damage still works. The knight retaliates only after one frontal attack and has a separate warning; ongoing damage is not erased.
- The pillar shadow widens in five bounded segments. Alternating wing lanes and terminal lanes retain a traversable gap at each step, with longer move warnings. Gravity changes direction mid-cast. The small monster count, boss base health, difficulty scaling, rune and treasure rules are unchanged.
- No new art is loaded at startup. Existing painted atlas frames are reassigned to matching skills, with distinct live zone/wind/guard/safe-eye/portal visual cues. This is not a new hand-drawn sprite sheet.

V2 seeded regression (same fixture as the original benchmark): 180/180 solo wins (45/45 for each difficulty), 1,481 tests passed, production build passed. Normal median clear times 42.2/38.3/39.4/41.1/43.5s. These are simulated boss-only results, not device timings or proof of target clear duration. Stage35 remains shorter than the initial target; avoid stretching with HP inflation. LAN gate test continues to pass. Actual browser smoke check could not be completed in this environment because the browser binary was absent and its download was blocked.
