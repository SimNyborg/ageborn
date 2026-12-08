# Track SIG-VIEW report: the tells, effects and view hooks of drop 1 (queue items 51 and 52)

Brief: `docs/signatures/view-1.md`. Worktree `S/wt-sig-view` (branch `sig-view`), ports 8197-8199, lock tag SIGV,
scratch and evidence `S/sig-view/` (S = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (keep current)

- **Task 1, the effects:** done in a first pass and unit-tested. The code is `src/visuals/effects/signatureRecipes.ts`,
  registered in `recipes.ts`, with the test `src/render/test/signaturesFx.test.ts`. Not yet judged on screen: the
  quiet and e2e locks were held by other tracks.
- **Task 2, the mapper and feel:** done and unit-tested. The code is in `render/eventMapper.ts`,
  `render/signatureFeel.ts` and `render/feel.config.json` (the `sig.*` rules and `tuning.signatures`). The tests are
  `src/render/test/signatures.test.ts` (22) and `src/render/test/signaturesView.test.ts` (8).
- **Task 3, staging:** partly done.
  - Done: the raider's weave, and the Cover and Phalanx poses through a duck-typed `setPoses` hook.
  - Waiting: neighbouring depth rows for formation members, and the Legion's roles and gather.
- **Task 4, icons on units:** done through the overlay. The pips are a `fx.state_icon` effect at the left end of the
  HP bar, in the bars layer at a constant screen size. `healthbars.ts` is unchanged.
- **Task 5, real battles:** waits for SIM M1 (`?dev=1&sig=1`).
- **Waiting on:**
  - the orchestrator's approval of two shared-file diffs (see below)
  - SIM M1 for real events
  - AUDIO's sound ids (stand-ins until then)
  - CONTENT C1 for `contentFor({ signatures: 1 })`; tests use `src/render/test/drop1Content.ts` until then
  - the machine locks, for the G10 boards and the G9 timing

## Design of the view side

- **One-shot tells** go through the feel config (`sig.*` rules) and the event mapper, like every A12 event.
- **Persistent tells** are state that the view draws every frame. They are:
  - the charge's trail, pip and lean or pose
  - the aim's sight line and pip
  - the formation band and glyph
  - the stances
  - the raider's weave and glyph

  The mapper keeps a small per-match tracker, `SignatureState` (`mapper.sig`), fed by the drop-1 events.
  `SignatureOverlay` reads it each frame through a narrow host interface. No new `ViewAction` kinds were needed.
- **Gating (the release switch, A18.17.13):** every new tell acts only on drop-1 events or on content fields that only
  the drop-1 overlay carries.
  - Events: `charged`, `formed`, `unformed`, `glanced`, `raidPast`, `plundered`, `testudo`.
  - Content fields: `attackStarted.charge` and `.shove`, `AttackDef.aim` and `.shatter`, the `hardened`, `cover`,
    `testudo` and `raider` abilities, `signature.family`, `periodicShieldAura.statuses`.

  Live content maps and draws exactly as before. Both the mapper and the battle view are unit-tested on a live stream.
- **Glyphs and icons** are visuals parts: a white glyph on a team disc, like `icon.role.*`.
  - On the lane they are two loop effects (`fx.formation_glyph`, `fx.state_icon`). The view places them at a constant
    screen size and plays `out: 1` when they leave.
  - The same shapes are the manifest's `icon.formation.<glyph>`, `icon.state.*` and `icon.raid`, for the gallery and
    the UI. These wait for request 1.
- **Lite and Reduce motion:** the recipes read `lite` and `reduce` from their options, like the combat recipes.
  - With Reduce motion, the overlay emits no trail.
  - The lean stays with Reduce motion: it is a pose, and together with the pip it carries the tell.
  - The raider's weave is halved with Reduce motion.
  - The sight line stops marching with Reduce motion.

## The mapping (task 2)

| Event or field | Effects | Sound (stand-in until AUDIO) | Clips, state |
|---|---|---|---|
| `charged` on | `fx.land_dust` at the feet | `swing_whoosh` | the charging state: trail every 240 ms, pip, `charge` pose or a 7° lean |
| `attackStarted.charge`, then its hit | `fx.charge_hit` with `fx.land_dust`; hit-stop 110 ms (victim) and 70 ms (attacker); kick 4 px | `clash_crash` | the swing waits for its own hit (±1 tick, same target) |
| `attackStarted.shove`, then its hit | `fx.shove_dust` along the push | `leap_land` | the knockback is drawn as a slide (low lift, no tumble); the heavier attack variant plays |
| `glanced` (cover, shield wall) | `fx.cover_glance` at the shield; `fx.cover_arc` over the covered troops (at most once per 650 ms per shield) | `mat_wood` (hide, wood) or `mat_armour` (bronze, metal) | the troop's own shield: no body spark, hit sound or stuck arrow |
| `glanced` (testudo) | `fx.shield_glance`; deterministically, one arrow in three sticks in the shield (`fx.stuck`) | `mat_armour` | none |
| hit on a `hardened` troop (light or medium, not a Shatter hit) | `fx.hardened_clink` in place of the contact spark | `mat_armour` | none |
| hit by a `shatter` attack | `fx.shatter` when there is a shield, a hide or a shield bubble (`pop`) to break | `hit_armor_crack` | none |
| `attackStarted` with `aim` | `fx.aim_line` (the reticle) on the target | `power_lock` | the sight line and the aiming pip, until `projectileFired`; a stun or knockback spoils it with `fx.puff_resisted` |
| a War Cry (`abilityUsed` by a `warCry` crier) | `fx.war_cry_ring` by its boons (damage > speed > shield) | the age's horn (stone `escalate_horn`, bronze `aulos_note`, medieval `trumpet_toot`) | the `ability` clip; the allies it reached flash once |
| `raidPast` | `fx.raider_trail` | `swing_whoosh` | the 200 ms duck-and-weave (14 lu, crouch) |
| `plundered` | `fx.plunder_coins` toward the raider's side; for our raider, coins fly to the gold counter with the number | `coin_gain` | none |
| `formed` / `unformed` | `fx.land_dust` (Shield Wall, Phalanx), `fx.roar_ring` (Pack) | `stance_hold` / `brace_clank` | band and glyph; Cover, Shove and Reach poses |
| `testudo` closing / opening | `fx.tortoise_lock`, rippled from the front (40 ms a rank); `fx.dust_poof` ×2 on the break | `stance_hold` / `swing_whoosh` | the shell state |

## Effects (task 1)

| Id | Look | Lite | Reduce motion |
|---|---|---|---|
| `fx.momentum_trail` | dust kicked from the feet that stays on the ground, speed lines off the back, a clod now and then | speed lines only | none (the pose and the icon tell it) |
| `fx.charge_hit` | an impact star, burst lines, two rings, dust and pebbles along the blow | star, lines, a ring, half the dust | slower, no pebbles |
| `fx.cover_glance` | a lit shield face, a tick, the shot flipping back up toward the shooter; sparks (bronze, steel) or chips | no sparks or chips | slower flip, no spin |
| `fx.cover_arc` | a faint team dome sweeping from the shield top back over the covered troops | the core line only | no sweep |
| `fx.hardened_clink` | a small grey tink and ring, a few slow sparks or a hide tuft (replaces the contact spark of small hits) | tink and ring | slower |
| `fx.shatter` | a crack star, shield shards along the blow; with `pop`, a bubble bursting into pale shards | half the shards | little spin |
| `fx.aim_line` | the target's reticle closing in over the aim (the line itself is the view's) | same | no turn |
| `fx.shove_dust` | dust skating along the push, two furrows growing along the slide | furrows, half the dust | no clods |
| `fx.war_cry_ring` | a shout at the head, a ground ring out to the radius, motes by variant (shield pips, chevrons, sparks) | rings and shout | slower |
| `fx.raider_trail` | speed streaks and dust kicks for the duck-and-weave | streaks | none |
| `fx.plunder_coins` | coins leaping out of the base toward the raider's side, with a glint | same | same |
| `fx.formation_band` | a faint team band the view stretches under the members | same | fade-in |
| `fx.shield_glance` | the Legion's glance (bronze, larger); `stick` keeps the arrow in the shield | as cover | as cover |
| `fx.tortoise_lock` | a clack along the shield tops and the slam's dust, rippled by `delayMs` | clack and ring | slower |
| `fx.formation_glyph`, `fx.state_icon` | a white glyph on a team disc, popping in; `out: 1` exits | same | fade |

## Requests and coordination

1. **`src/visuals/library.ts` (2 lines, additive).**
   - The diff: import `SIGNATURE_ICON_PUPPETS` and add it to `ALL`.
   - It goes with 3 lines in `manifest.ts` (mine) that register `icon.formation.*`, `icon.state.*` and `icon.raid`.
   - It is held back until approved. The diff is at `S/sig-view/library-icons.diff`.
2. **`src/visuals/adapters/atlas.ts` (pose loops, about 60 lines).**
   - The pose clips ART installs (`charge`, `shield_lock`, `spear_set`, `pike_set`, `aim`, `kneel_fire`, `square`)
     loop as the base clip while the view asks for them. The view asks through `setPoses({ stand, move })` and
     `hasPose(name)`.
   - A charge is retimed at its own `gaitSpeedLuPerS`.
   - A view nobody asks plays exactly as before.
   - The test is `src/render/test/signaturesPoses.test.ts` (4 cases).
   - It is held back until approved. The diff is at `S/sig-view/atlas-poses.diff`, and the whole pending set is in
     `S/sig-view/pending/`.
   - Until it lands, the view uses the brief's fallback: the walk with a lean.
3. **Sounds.**
   - None of PLAN section 6's sound ids exists yet. The feel rules use the A13 stand-ins in the mapping table.
   - They switch to the PLAN ids as AUDIO lands them: `charge_rise`, `shield_glance`, `armour_clink`,
     `shield_shatter`, `aim_draw`, `warcry_*`, `raid_dash`, `plunder_coins`, `shield_lock`, `pike_set`,
     `legion_*`, `gladius_thrust`.

## Evidence

(Boards in `S/sig-view/` once the captures run.)

## Commits

- `618fb1e`: the drop-1 signature effects, glyphs and state icons (first pass, unit-tested).
- `1cbe8d0`: merge main-ipy06f (0667358).
- `9db4e7a`: the signature tells in the mapper and the battle view (state, overlay, feel rules, 30 tests).
