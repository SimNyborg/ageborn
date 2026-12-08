# Track SIG-VIEW report: the tells, effects and view hooks of drop 1 (queue items 51 and 52)

Brief: `docs/signatures/view-1.md`. Worktree `S/wt-sig-view` (branch `sig-view`), ports 8197-8199, lock tag SIGV,
scratch and evidence `S/sig-view/` (S = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (keep current)

- **Task 1, the effects:** done and unit-tested. The code is `src/visuals/effects/signatureRecipes.ts`, with the test
  `signaturesFx.test.ts`.
  - Lite keeps the tells as sprites without particles.
  - The keyword glyphs of all 46 families are drawn (`src/visuals/effects/keywordGlyphs.ts`, contact sheet
    `S/sig-view/board-keyword-glyphs.png`). Where they should live for the UI is asked; see request 5.
- **Task 2, the mapper and feel:** done and unit-tested. The code is in `render/eventMapper.ts`,
  `render/signatureFeel.ts` and `render/feel.config.json`.
- **Task 3, staging:** done.
  - Formation members stand in neighbouring depth rows.
  - The raider weaves past shooters.
  - A testudo group fills two rows with front, side and roof roles; its closed members gather toward the middle; role
    poses and the lock and break one-shots play when the art has them.
  - The Legion's own clips wait for ART.
- **Task 4, icons on units:** done through the overlay (a `fx.state_icon` at the HP bar's left end). `healthbars.ts`
  is unchanged.
- **Task 5, real battles:** waits for SIM M1 and the UI's `?dev=1&sig=1`.
- **G10:** done on the scripted stream (see Evidence). A local dev page, `src/dev/sigfx/page.tsx` with `scenes.ts`
  (not committed; request 4), runs the real art and battle view on drop-1 content and events.
  - It covers 10 scenes, plus the stress pair.
  - Every scene is captured at 844 × 390 and 1280 × 720, in High, Lite and Reduce motion.
  - The one-shot tells are also captured as frame sequences.
  - Real battles wait for SIM M1.
- **G9:** passes on the stress battle (see Evidence). It compares 80 troops with every tell running against the same
  troops on live content: +0.06 ms a frame at 1280 × 720 and +0.30 ms at 844 × 390 (High), with draw calls +2 and
  particles far under the cap.
- **Waiting on:**
  - the orchestrator: requests 1-5
  - SIM M1 for real events
  - AUDIO's sound ids (stand-ins until then)
  - CONTENT C1 for `contentFor({ signatures: 1 })`; tests and the dev page use `src/render/test/drop1Content.ts`
    until then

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
- **Tests:** `signatures.test.ts` (the mapper), `signaturesView.test.ts` (the overlay in BattleView),
  `signaturesStaging.test.ts` (rows, the shell, the gather), `signaturesFx.test.ts` (the effects) and
  `signaturesGlyphs.test.ts` (the keyword glyphs). `signaturesPoses.test.ts` (the atlas pose loops) waits for request 2.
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
| `glanced` (cover, shield wall) | `fx.cover_glance` at the shield; `fx.cover_arc` over the covered troops (at most once per 650 ms per shield) | `mat_wood` (hide, wood) or `mat_armour` (bronze, metal) | the troop's own shield: no body spark, hit sound, stuck arrow, body flash or flinch |
| `glanced` (testudo) | `fx.shield_glance`; deterministically, one arrow in three sticks in the shield (`fx.stuck`) | `mat_armour` | none |
| hit on a `hardened` troop (light or medium, not a Shatter hit) | `fx.hardened_clink` in place of the contact spark | `mat_armour` | no body flash, no flinch (a kill still falls) |
| hit by a `shatter` attack | `fx.shatter` when there is a shield, a hide or a shield bubble (`pop`) to break | `hit_armor_crack` | none |
| `attackStarted` with `aim` | the reticle (`fx.aim_line`, one per aim) and the sight line, both drawn by the overlay and following the target | `power_lock` | the aiming pip until `projectileFired`; a stun or knockback spoils the aim: the line goes, the reticle breaks (`out: 1`) and `fx.puff_resisted` plays |
| a War Cry (`abilityUsed` by a `warCry` crier) | `fx.war_cry_ring` by its boons (damage > speed > shield) | the age's horn (stone `escalate_horn`, bronze `aulos_note`, medieval `trumpet_toot`) | the `ability` clip; the allies it reached flash once |
| `raidPast` | `fx.raider_trail` | `swing_whoosh` | the 200 ms duck-and-weave (14 lu, crouch) |
| `plundered` | `fx.plunder_coins` toward the raider's side; for our raider, coins fly to the gold counter with the number | `coin_gain` | none |
| `formed` / `unformed` | `fx.land_dust` (Shield Wall, Phalanx), `fx.roar_ring` (Pack) | `stance_hold` / `brace_clank` | band and glyph; Cover, Shove and Reach poses |
| `testudo` closing / opening | `fx.tortoise_lock`, rippled from the front (40 ms a rank); the break as `fx.tortoise_lock` with `break: 1` | `stance_hold` / `swing_whoosh` | the shell state; roles, gather, poses |

## Effects (task 1)

| Id | Look | Lite | Reduce motion |
|---|---|---|---|
| `fx.momentum_trail` | dust kicked from the feet that stays on the ground, speed lines off the back, a clod now and then | speed lines only | none (the pose and the icon tell it) |
| `fx.charge_hit` | an impact star, burst lines, two rings, dust and pebbles along the blow | star, lines, a ring, half the dust | slower, no pebbles |
| `fx.cover_glance` | a lit shield face, a tick, the shot flipping back up toward the shooter; sparks (bronze, steel) or chips | no sparks or chips | slower flip, no spin |
| `fx.cover_arc` | a faint team dome sweeping from the shield top back over the covered troops | the core line only | no sweep |
| `fx.hardened_clink` | a small grey tink and ring, a few slow sparks or a hide tuft (replaces the contact spark of small hits) | tink and ring | slower |
| `fx.shatter` | a crack star, shield shards along the blow; with `pop`, a bubble bursting into pale shards | half the shards | little spin |
| `fx.aim_line` | the target's reticle closing in over the aim and locking as the shot leaves; `out: 1` (a spoiled aim) springs the brackets apart and fades them in 160 ms | same | no turn |
| `fx.shove_dust` | dust skating along the push, two furrows growing along the slide | furrows, half the dust | no clods |
| `fx.war_cry_ring` | a shout at the head, a ground ring out to the radius, motes by variant (shield pips, chevrons, sparks) | rings and shout | slower |
| `fx.raider_trail` | speed streaks and dust kicks for the duck-and-weave | streaks | none |
| `fx.plunder_coins` | coins leaping out of the base toward the raider's side, with a glint | same | same |
| `fx.formation_band` | a faint team band the view stretches under the members | same | fade-in |
| `fx.shield_glance` | the Legion's glance (bronze, larger); `stick` keeps the arrow in the shield | no flipping arrow (item 45 4.1) | as cover |
| `fx.tortoise_lock` | a clack along the shield tops and the slam's dust, rippled by `delayMs`; `break: 1` the shields swinging out with dust off both sides | clack and ring; the break a ring | no dust; the break nothing (the pose's cross-fade) |
| `fx.formation_glyph`, `fx.state_icon` | a white glyph on a team disc, popping in; `out: 1` exits | same | fade |

## Requests and coordination

1. **`src/visuals/library.ts` (2 lines, additive).**
   - The diff: import `SIGNATURE_ICON_PUPPETS` and add it to `ALL`.
   - It goes with 3 lines in `manifest.ts` (mine) that register `icon.formation.*`, `icon.state.*` and `icon.raid`.
   - It is held back until approved. The diff is at `S/sig-view/library-icons.diff`.
2. **`src/visuals/adapters/atlas.ts` (pose loops, about 60 lines).**
   - The pose clips ART installs loop as the base clip while the view asks for them: `charge`, `shield_lock`,
     `spear_set`, `pike_set`, `aim`, `kneel_fire`, `square`, and the Legion's `hold_*` and `walk_*`.
   - The view asks through `setPoses({ stand, move })` and `hasPose`.
   - A charge is retimed at its own `gaitSpeedLuPerS`.
   - A view nobody asks plays exactly as before.
   - The test is `signaturesPoses.test.ts`. The diff is at `S/sig-view/atlas-poses.diff`, with all of it in
     `S/sig-view/pending/`.
3. **A smaller, muted number** for a clinked hit and for a hit the troop's own shield covered (A18.17.3: "the clink
   and a smaller number"; item 45 4.1: small grey numbers under the shell).
   - `src/render/types.ts` gets a `small?` field on the `number` action.
   - `src/render/feel/numbers.ts` draws such a label at 0.76 × its size, in a muted grey.
   - The rest is in my own files.
   - The diff is at `S/sig-view/small-number.diff` (it applies cleanly; tests included).
4. **The dev page `src/dev/sigfx/page.tsx`** (commit or keep local?). It runs the real art and battle view on a
   scripted drop-1 stream: 10 scenes, frame-exact `window.__sigfx`, and the G9 stress scenes with a `measure()`.
5. **Where the keyword glyph data lives.** UI may import only contracts, core, content and i18n. I propose a pure-data
   `src/core/keywordGlyphs.ts`, in the `GlyphPart` style of `core/cardClass.ts`.
6. **Sounds.** None of PLAN section 6's sound ids exists yet. The feel rules use the A13 stand-ins in the mapping table
   and switch to the PLAN ids as AUDIO lands them.

## Evidence

All of it is under `S/sig-view/` (S = `/tmp/claude-0/s/448263306536/scratchpad`).

- **G10 boards:** `boards/board-<scene>-<phone|desktop>.png` (the middle of the frame) and
  `boards/board-<scene>-<phone|desktop>-zoom.png` (the action, about 3×).
  - Rows are High, Lite and Reduce motion; columns are the beats.
  - Scenes: `wall` (Cover, the Shield Wall, glances, the arc), `phalanx`, `charge` (Momentum, the Wedge), `aim`,
    `hard` (Hardened, Shatter), `shove`, `warcry`, `raid` (Raider, Plunder), `testudo` (Hoplites stand in for the
    Legion), `live` (live content: nothing new), and the G9 pair `stress` and `stressLive`.
  - The captures are in `shots2/`. The script is `cap.mjs` through `run-cap.sh` and `S/bin/capture.sh`.
- **Frame sequences:** `seq/` and `seq2/`, `<scene>-<tick>-<tell>-desktop-high.png`. Each is 12 frames, 33 ms
  apart, from the beat on: the glance and the arc, the own-shield glance, the clink, both Shatters, the shove, the
  charge hit, the testudo's lock, glance and break, the War Cry and the weave.
- **Keyword glyphs:** `board-keyword-glyphs.png` (glyphs/sheet3.png), at 72, 28, 20, 18 and 14 px, beside the class
  glyphs.
- **G9:** `g9.json` from `g9.mjs` through `run-g9.sh` and `S/bin/quiet.sh`. The view's own CPU time a frame (event
  mapping and `render`, not Pixi's draw) was measured over 300 frames after a 120-frame warm-up, in two alternating
  rounds:

  | Viewport | Live content | Drop 1, every tell | Δ | p95 live / drop 1 | Draw calls live / drop 1 (max) | Particles (cap 1,500) |
  |---|---|---|---|---|---|---|
  | 1280 × 720 | 1.82 ms | 1.88 ms | +0.06 ms | 3.15 / 3.25 ms | 25.2 / 27.3 (40) | max 96, none dropped |
  | 844 × 390 | 1.33 ms | 1.63 ms | +0.30 ms | 2.30 / 2.85 ms | 25.1 / 27.5 (40) | max 96, none dropped |

  A Node proxy with the real visuals provider (`g9-node.json`, no GPU) gave +0.48 ms (9.35 → 9.83 ms) while the
  machine was under e2e load.
- **What the boards showed, and what changed because of them:**
  - The aim reticle was a few pixels on a phone. It now has a constant screen size.
  - A spoiled aim's reticle kept closing. It now breaks.
  - The body flash drowned the clink. A blocked blow no longer flashes or flinches the body.
  - The glance is now brighter, and its shot flips higher.
  - The testudo's break played dust in every mode. It now has its own effect, with no dust in Lite or Reduce motion.

## Commits

- `618fb1e`: the drop-1 signature effects, glyphs and state icons (first pass, unit-tested).
- `1cbe8d0`: merge main-ipy06f (0667358).
- `9db4e7a`: the signature tells in the mapper and the battle view (state, overlay, feel rules, 30 tests).
- `42d5940`: report.
- `64fd6b8`: formation staging: neighbouring rows, the Legion's shell and gather.
- `8237299`: the keyword glyphs of all 46 families.
- `ccae508`: Lite tells without particles; three keyword glyphs redrawn.
- `729dbea`: report and decisions.
- `fccfb60`: a legionary that falls in the shell stays where it fell.
- `7e195a1`: the Firing Line's kneel and the Square's levelled bayonets.
- `a355baa`: the aim reticle follows its aim; a spoiled aim breaks it.
- `fb056a5`: Lite flips no arrow off the Legion's shields.
- `0b8f1e0`: the aim reticle at a constant size on screen.
- `b1698fc`: the shell's break as its own beat; no dust on the lock with Reduce motion.
- `a0e8d0e`: a blocked blow reads as blocked: no body flash or flinch; a brighter glance.
- `0acc318`, `40515c9`: report (G9, G10) and decisions.
- Final check on the committed set (the gated files and the dev page set aside): render, integrity and visuals suites,
  97 files and 4,720 tests green; `tsc` (app and node) and eslint clean.
