# Playable Fenrir skill 6: 冰龍捲

Replaces 霜狼之護 (Lv.18), with skill slot, ranks, preset and evolution IDs preserved via a legacy loadout migration. No boss tornado or other skill mechanics are modified.

- Cost 17 MP, 9 s base cooldown, 2.4 s duration, one moving funnel per caster. Aim via the existing controls, 78 world units/s (187.2 maximum travel); stops at obstacles/map edge.
- Radius 44; 4 pulses at 0.25, 0.85, 1.45 and 2.05 s, 12 base damage/pulse, at most 3 different eligible enemies across the cast. Four hits on one enemy = 48 before player growth, talent, gear and defense. Normal foes slow 0.65 s on actual damage; bosses and ritual anchors do not slow. No hard freeze, new Hunt gain, lifesteal or recursive secondary procs from the pulses; standard damage scaling/crit and form modifier still apply. No shield remains.
- Evolution (previous ID fen_wardtime) expands radius by 10; alternate keeps MP -3. Existing skill ranks remain valid.
- Eight-frame approved ink-wash tornado art shared between the actual battle and guide. Ally teal tint, optional exact ground radius, under actors. Six distinct motion cels from the previous animation atlas plus a new wind/ice cast SFX. No copied boss damage/hostile hazard logic.
- Player skill-guide preview demonstrates actual time-based hits; desktop Chromium gameplay cast and guide captured without browser errors. No physical iPhone test.

## Balance
Compared the exact PR #125 checkout and new branch using the same seeded engine input controller, Lv.60 naked/regular gear, 3 seeds, 60 s per dummy run; 6 paired single-target and 6 paired clustered 3-target trials. Average single DPS 267.36 → 272.34 (+1.86%), clustered 752.07 → 764.32 (+1.63%). Fourth chapter 16–19 story boss rooms × 4 difficulties: 16/16 clears before and after, legal seeded Lv.60 regular profile with evade controller. This is automated simulation, not a guarantee of a player's DPS or all builds.
Reproduce: `node scripts/fenrir-tornado-balance.mjs /path/to/PR125-checkout`.
