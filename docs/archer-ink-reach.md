# Archer ink effects and hit-range review

No damage, resource, cooldown, target limit, movement speed, talent or evolution values were increased. Snipe uses the actual hit endpoint; Wind Pierce uses its real range and half-width, including evolution and talent bonuses. The hit effects remain synchronous, and the two directional ink textures are rendered at their semantic aspect ratio.

- Arrow rain uses the engine's wall-limited landing point and full evolved radius; Trap is always placed at the caster's feet; Thorn Volley uses the actual talent/gear-adjusted radius. Ground outlines do not infer additional hits.
- Backshot shows forward projectile tracks and the backward floor-constrained movement destination; the flying arrow is separate from the character and the existing dodge trail.
- Eagle Focus's ground-only feather halo follows the player while the actual focus timer is positive.
- Starfall Snipe, Chasing Volley and Thorn Arrow Rain use distinct hit-point art without implying a new damage area. Combo triggers and damage remain unchanged.
- Generated jade/gold ink watercolor sprite sheet, transparent raster, four animation phases per existing atlas ID (28 replacements in vfx-11, vfx-16 and vfx-24). Directional brush aspect is restored at runtime; contrast adjusted against the light forest floor. All atlases remain below the existing 180 KB budget.
- Tests: 822 node tests, including effect boundaries with both evolutions, focus timer, wall-limited rain, retreat and all three combo demos. Seeded before/after comparison: 76 matching archer training and boss trials with exactly equal simulation windows. Build/offline cache passed. Desktop Chromium test uses disposable frozen-target checkpoints, not a physical device or player save.

## Follow-up: Starfall Snipe visual identity
Replaced the common arrow presentation during the actual 星墜狙擊 trigger with an independent four-frame gold comet-star arrow and four-frame central starburst. The underlying normal snipe and all non-trigger / miss scenarios retain their original art. The shot chooses its art from the authoritative same-cast combo event (no re-evaluation of the skill rules), and the burst is target-only, not a damage area. No new projectile, damage, target, or timing was introduced. Existing atlas 24 extended by one row, all previous IDs unchanged.
