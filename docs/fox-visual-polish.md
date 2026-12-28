# Nine-tail Fox visual refinement after PR #85

Approved scope: refine seven visual issues from the eight-skill inspection. No changes to damage, hit tests, resource costs, movement, cooldowns, unlocks, or class-kit mechanics. Fox Orbit stays unchanged.

- Phantom Swap uses a stronger violet ink-and-maple burst only when the real decoy explodes, with a calm planted field until then. The phantom is more readable and its caption goes below.
- Bewitching Eye uses a new purple fox-eye cast and a small persistent eye marker on actually charmed enemies. The mutual-attack victim only gets a compact purple contact spark, never a new area circle or a persistent charm indicator.
- Nine-tail Release keeps gold/red animated tails in a cleared central opening below the actor, with real release expiry; no opaque overlay.
- Spirit Flame Tail retains the engine's exact strip hit geometry and aiming outline, but removes the post-cast rectangular box. The skill description now says forward strip instead of fan.
- Maple Bind uses a distinct crimson maple/bramble loop bound to the real 4-second zone and effective radius. It does not imply repeated damage.
- Soul Pearl renders a compact inward violet siphon at the actual single-target hit, with no invented travel time or AoE.
- Shadow Clone has a cooler, slightly smaller presentation sprite, relocated short caption only when close to its owner, and a blue ink fox streak along the actual source-to-contact path plus compact impact. Actual position, attack interval, 50% stats, six-second lifetime and 30-power cost are unchanged. No MP is consumed.

Two new 144px-cell WebP atlases retain original IDs and add 32 original generated frames; each below 180 KB. The release and bind center masks, and edge cleanup, keep the actor and background readable. Guide and battle share visual layout and art.

Validation: 846 automated tests; 76 fixed-seed paired simulations (16 dummy training, 60 normal/abyss bosses) exactly equal windows for damage, timing, and outcomes. Actual browser disposable checkpoint rendered all eight skills; repeated refined release/clone and contact charm checks; 390×844 skill guide played all eight and verified five real combo triggers, with no profile modification or asset/page error. No physical iPhone or human full run. Build and 315-asset offline cache passed.
