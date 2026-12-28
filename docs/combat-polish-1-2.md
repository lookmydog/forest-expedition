# Combat polish 2.1 + chapter one mob trial

## Phase 1
- All 7 public jobs, basic and 8 active skills, and their existing linked demonstrations run from the real engine. The first three classes retain their reviewed hit/aim geometry; the Fox, Cat, Flower and Summoner obtain explicit self, target, projectile, movement, strip and ground-area previews using runtime evolution, talent and equipment values. Support and summon control are not shown as fake damage circles.
- Fox Soul and Moon Reap use the actual target; Moon Return emits its attack at the pre-retreat origin. Moon Step uses the actual swept path and landing circle; paid Moon Step may be canceled into a ready dodge, with no free landing strike/CD refund. Movement and regular cast rules are unchanged.
- Circle impacts and field timers use authoritative positions/radii; kept existing watercolor art, exact ground rim and mobile pool limits. Moon Veil, Spring Ward, Dream Protect, deployment and clone area follow their real remaining lifetimes.
- Damage floats reserve actual glyph bounds, neighboring targets and linked captions, preserve original brush pop motion and distinguish shield damage in blue. Direct player-hit float reports actual HP loss after redirection rather than the pre-redirect calculated value.
- Skill guide shares the real pose and number layout. No combat stat, damage formula, enemy HP, resource cost, rank or cooldown increase.

## Phase 2 (first chapter preview)
- Only tiered expedition non-boss rooms in forest, marsh, ruins and temple. Existing boss attacks, endgame, training, legacy modes and later chapters remain unchanged.
- Slimes close to trigger deliberate bounce attacks, wolves flank/lunge and pause on landing; spore/wisp/phantom retain existing real attacks, maintain directional ranged spacing, show a painted shot traveling to the fixed damage circle during the last part of the warning. Sentry has the deliberate heavy recovery. Existing support AI and bounded heal/guard rules are reused on compatible monsters.
- Cap nearby overlapping attack windups to 2 normal / 3 hard+, and trial poison pools to 1 normal / 2 hard+. The damage zone is still the actual locked warning; the visual projectile is not a new damaging line. Existing entry spacing is retained.
- No base HP/damage, loot, enemy-count or Boss modifications.

## Verification
- 830 tests passed; build and offline cache passed. Real engine tests cover every public skill demonstration/linked recipe, multiple evolved area/strip boundaries, actual focus/veil timers, charge cancel, text collision, projectile arrival, and trial isolation.
- Fixed-seed before/after probe (scripts/combat-polish-probe.mjs): 7 jobs × 4 first-chapter stages × 4 difficulties × 2 seeds = 224 paired trials. The controller clears two real combat rooms via actual graph doors, no user saves. Both versions cleared 224/224 with zero deaths; all initial room HP totals equal. Mean combat time 9.725s → 9.671s; mean received damage 4.862 → 3.446. Disposable legal geared profiles at recommended levels; not human or physical-device testing.
- Browser: isolated actual game checkpoint desktop (chasing volley, moon return and fox bind), portrait viewport (ruins ranged shots and dodge). The damage hit numbers 32/42/32 are now separated. A separate mobile portrait input probe is used; this is emulation, not a physical iPhone.
- Follow-up verification: actual touchscreen tap in a 390×844 Chromium viewport cast Flower's Bloom Burst, consumed MP and emitted the authoritative 110 damage + area event. 420 paired isolated boss-room simulations across all 7 jobs, 15 bosses, normal/abyss and 2 seeds: unchanged clear/fail outcomes, no new deaths, identical HP and DPS across all 420; 418 also had exactly equal elapsed time. (The two elapsed-only differences do not alter the damage/HP/outcome.) Actual mobile viewport ranged shots followed the warning and the dodge displayed a real perfect-dodge event.
