# Moon Eclipse Knight — 崩月 visual revision

- First hit: a falling painted violet crater moon with an upward plume; at impact a masked, painted bed of radiant fractured slate and flying stone fragments. The complementary crescent stays unfractured.
- Second hit: the original crescent refuge becomes the warned area; at impact a textured lunar cutting ribbon sweeps along the outside arc with tapered lavender-white brush streaks, darker broken slate and debris.
- The red outer perimeter persists during both phases. The original lens/crescent collision geometry, timing, damage, attack order, HP and movement are untouched. Both effects share the existing story / Ten King Rush / abyss renderer; ground texture is masked to authoritative geometry below actors. Visual pools are bounded, with simple fallback art if a texture or WebGL rope is unavailable.
- Three new compressed WebP art assets; no changes to saves or reward rules.
- `moon-collapse-art.test.mjs` checks deterministic, bounded decoration and both silhouettes. `scripts/record-moon-collapse.mjs` records the real built game from an isolated stage-four checkpoint. FRAME_STEP=1 uses a controlled browser clock and takes actual game frames; no player save is accessed.

## Motion revision from the supplied 4.6-second reference
The visual sequence adds flickering sky lightning during descent, fracture propagation from impact center, two independent expanding painted violet shockwaves, a bounded pool of expanding ink-smoke puffs, an irregular white-hot implosion and a brighter sweeping crescent with trailing energy filaments. The second fracture and its debris progress along the blade rather than switching on simultaneously. Damage, timings, cooldowns and safe-area reversal remain exactly as before. All ground textures and smoke are clipped to the correct attack footprint. The supplied reference video is not embedded in the game, and its audio is not copied.
