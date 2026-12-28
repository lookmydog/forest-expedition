# Archer visual follow-up (after combat quality phases 1–6)

Scope: presentation only, based on the eight-skill and three-combo review. No skill cost, cooldown, damage, hit region, projectile speed, enemy stat, or unlock condition changed.

- Triple Shot uses independent jade/gold ink arrows; poison and piercing upgrades use violet and silver-blue animated arrow textures. Basic attack remains the plain arrow. The arrow tip is anchored at the real projectile coordinate (body-height offset for presentation).
- Arrow Rain has separate descent and contact frames with more readable individual falling arrows. A queued second rain wave is invisible until its actual 0.28-second descent begins. Evolved scope and stun/slow colors follow the cast metadata.
- Trap has a calm placement sprite with a genuinely transparent center; the real hit triggers perimeter spikes and fades. The overlapping initial placement flash is suppressed when the trigger exists. Both painted and fallback ground layers preserve the actor silhouette.
- Backshot retains actual backward movement and forward arrow; a jade trail uses the actual movement segments. Scatter evolution uses piercing artwork, and longer retreat uses the respective movement and cool tint.
- Precision Snipe, Eagle Focus and Wind Pierce preserve distinct geometry and their existing artwork; respective evolution tints and true durations/ranges are shown. Focus remains a self-only indicator. Starfall Snipe retains its separate gold comet and hit-point burst.
- Thorn Volley is an animated sprouting jade thorn field, not the Arrow Rain texture; the persistent low-opacity field and real hit pulses are drawn below actors. Evolved radius and slow tint follow actual state.
- Chasing Wind Volley and Thorn Arrow Rain now have independent four-frame compact contact art (three wind feathers and gold thorn bloom respectively), grounded below the target. No extra damaging area. Target markers are not recentered as a second AoE.
- All sixteen evolutions can now be previewed in the archer skill guide with disposable unlock-level characters; nothing is written to the user's learned skills or saves.

Existing sprite indices retained, 20 replacement frames plus 12 new projectile frames. New vfx-30 atlas contains three 4-frame arrow families; 144px cells and each atlas under 180 KB. Alpha masks clear cell-edge haze and trap center. Art generated as original game sprite sheets; shared ink texture budget and reduced-motion option retained.

Verification: 842 node tests passed; 76 fixed-seed paired balance harness trials (16 training, 60 boss) had exactly equal simulation windows for damage/timings/outcomes. Build/offline cache passed. Chromium disposable checkpoint casting for all eight skills, basic attack, all three combos and five evolution variants; mobile-layout guide preview for all sixteen evolutions, three combos, no profile changes and no page or asset errors. No physical iPhone or human full-run testing.
