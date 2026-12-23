# Track F1-VIEW report: the stagger, Hardened, the Cover zone, glyph contrast, steady formations, the War Cry

Worktree `S/wt-sig-view`, branch `f1-view` (from `2d0da75`), lock tag `SIGV`. Brief: `docs/signatures/PLAN.md` 10.3,
F1-VIEW, items 1-7, with sections 10 and 2. Scratch and evidence: `S/sig-view/f1/` (S =
`/tmp/claude-0/s/448263306536/scratchpad`).

## Status (newest first)

- 2026-12-23: **F1-VIEW done.** All seven items are in, with tests.
  - Every drop-1 tell was checked on the dev page's real scenes in High, Lite and Reduce motion at 844 × 390, and the
    F1 tells also at 1280 × 720. One real `?dev=1&sig=1` battle was played in the app at both sizes.
  - The live game does not change: every new path starts from a signature event, a signature effect id or a
    signature part.
  - Commits:
    - 7370504: the first round;
    - 3a9eb2f: the fizzle, the daze, a brighter zone, a steel-grey flash, and the dev page's `&team=` and `r.stagger`;
    - 85ec420: the daze, the fizzle and the clink sized and placed for phone scale;
    - 61ed7b5: the fizzle on a pushing shove too;
    - 122dbdf: the daze drawn over the bars;
    - the report.
  - F1-SIM's `spoiled` flag is not merged into f1-view. The mapper reads it with an `in` check, and the spoiled path was
    checked on a preview tree (see 1).

## What changed (for the other tracks)

| Piece | Where | Notes |
|---|---|---|
| ViewAction `unitStagger { id, dir, spoiled? }` | `src/render/types.ts`; `battleView.ts` (`CombatView.stagger?`) | The mapper emits it for a shove's zero-length knockback. A view without `stagger` plays `react('medium')`. |
| `fx` ViewAction `over?: true` | `types.ts`; `battleView.ts` (`case 'fx'`) | The battle view moves such an effect into the bars layer after the pool emits it. Only the daze uses it. Views without bars may ignore it. |
| The stagger pose | `src/visuals/adapters/atlasCombat.ts` `STAGGER`, `STAGGER_HOLD_MS`, `staggerShape`; `atlas.ts` `stagger()` | A 190-200 ms reel back by mass, with the head snapped back. |
| `fx.stagger_daze` | `src/visuals/effects/signatureRecipes.ts` `dazeRecipe`, part `fx.sig.p.dazeStar` | Three daze stars over the HP bar (430 ms). |
| `fx.swing_fizzle` | `signatureRecipes.ts` `fizzleRecipe`, part `fx.sig.p.arcSeg` | A spoiled swing's arc in front of the face (the `head` anchor), breaking into shards, on any `knockback.spoiled`. |
| The Hardened clink and flash | `eventMapper.ts` (hit case); `clinkRecipe`, part `fx.sig.p.clinkStar`; `feel.config.json` `sig.hardenedFlash` | A steel-grey star the impact star's size on an ink rim, and a 120 ms grey flash (`0x9aa1a8`). A big hit stays a normal impact. |
| `fx.cover_zone` | `signatureRecipes.ts` `CoverZoneFx`, parts `fx.sig.p.zone`, `zoneRim`, `zoneEdge`; `signatureFeel.ts` `updateCoverZones` | The zone on the ground behind a Cover troop or a Shield Wall, while a friendly shooter stands in it. |
| Ink-rimmed glyphs | `signatureRecipes.ts` `inkedGlyph`, `GLYPH_RIM_LU` 2, `PIP_RIM_LU` 2.8 | Lane glyphs, state pips, and the manifest icons `icon.formation.*`, `icon.state.*` and `icon.raid`. |
| Steady formations | `feel.config.json` `sig.formationShow` `{ afterMs: 250, lingerMs: 500 }`; `signatureFeel.ts` `RELOCK_TICKS` 10 | The glyph and band stay 500 ms after `unformed`. The same troops forming again inside that time neither pop nor lock again. |
| The War Cry's note | `eventMapper.ts` `cryMuteUntil`, `cryMuted`; `feel.config.json` `sig.warCryMuteMs` 600 | After a crier's War Cry, its swing and shot sounds stay silent for 600 ms. |
| No pushing fallback | `eventMapper.ts` `sigAttack` | `knockback: atk.shove.knockback ?? 0` (was `?? 20`): drop 1's shoves push 0. |
| Dev page | `src/dev/sigfx/page.tsx` `&team=blueYellow\|highContrast`; `src/dev/sigfx/real.ts` scene `r.stagger` | The preset reaches both the view and the art provider. `r.stagger` is a 1 v 1 Bonker scene. |

## The tells as built

### 1. The stagger

- **The pose.** The reel is a pose of its own, not a hit flicker.
  - The atlas view's `stagger(dir)` adds a recoil over the body (`staggerShape`). The head snaps back within 12% of the
    beat, holds, and settles over 190-200 ms.
  - The numbers by mass:

    | Mass | Push | Tilt | Squash |
    |---|---|---|---|
    | Light | 3.6 lu | 13° | 0.05 |
    | Medium | 2.4 lu | 9° | 0.04 |
    | Heavy | 1.1 lu | 4.5° | 0.03 |

  - A swing being wound up is cut to the hit pose.
  - A troop that is walking or busy gets the hit insert, held 130 ms longer than a plain hit's. A swing that already
    landed keeps its follow-through, with the recoil on top.
  - A stunned troop keeps its stun pose and gets only the recoil. With Reduce motion the recoil is ×0.6, like every
    reaction.
- **The daze.** This is an addition to the brief; see "Decisions".
  - Three pale daze stars (the stun's star, about 12 px at phone scale, on an ink rim with a glint) burst from the
    crown into an arc above the HP bar, hang, and drift up as they fade: 430 ms in all.
  - They are sprites, so Lite keeps them. Reduce motion pops them in place, with no burst, drift or spin.
  - They play in the bars layer (`over`), so a formation's glyph cannot hide them; on its front member the stars cross
    the glyph.
- **The fizzle.** On `knockback.spoiled` (F1-SIM), the arc that the victim's swing would have drawn appears in front of
  its face.
  - It is three cream shards on an ink rim, at the `head` anchor and facing the shover, below the HP bar.
  - It shows 35 ms after the blow, once the blow's own flash has peaked. It holds for a beat, then the shards tumble
    and fall away as they fade, with a grey puff where it broke.
  - High adds three grey sputters. Lite keeps the shards and the puff. Reduce motion fades them where they broke.
  - It plays on a shove that pushes as well as on one that staggers, because F1-SIM flags both. Only the stagger gets
    the reel and the daze; a push keeps its slide.
- **Until F1-SIM merges.** The mapper reads the flag with `'spoiled' in ev`, which compiles before and after the merge.
  The spoiled path was checked on preview trees, f1-view and f1-sim merged with `git merge-tree` and no ref changed
  (`S/sig-view/f1/simtree2`, `simtree3`). There, the 1 v 1's staggers at ticks 72 and 132 are spoiled.

### 2. Hardened

- **A hit that Hardened reduces** gets `fx.hardened_clink`:
  - The star has the impact star's shape and size (`fx.p.flash`: seven points, radius 10) and the same keys as the
    blunt impact of its tier. It is steel grey (`#C9CED4`, with a pale centre) on an ink rim, with no bloom. It holds
    150 ms, where the warm star holds 75 ms.
  - Its ring is pale grey. The chips and sputters under it are High only.
- **The flash.** The target's hide or plates flash steel grey (`0x9aa1a8`) for 120 ms, through the view's silhouette
  flash.
- **A big hit** (one that Hardened does not cut) stays the normal warm impact, with no grey flash.

### 3. The Cover zone and the Shield Wall glyph

- **When the zone shows.** It is drawn on the ground behind a Cover troop while a friendly shooter stands in the
  troop's reach (`updateCoverZones`).
  - A shooter is a ground troop whose first attack reaches at least 100 lu (the A2.7 ranks' line).
  - The reach is 60 lu for a lone troop. For a shown Shield Wall it is 100 lu behind the back member
    (`economy.formation.links.shieldWall.behindLu`), and the wall draws one zone, from its front member back.
- **How it looks.** Faint and team-coloured: six slices that fade from the shield back, a lighter rim, and a front
  edge at the shield's line.
- **Timing.** It sweeps in over 280 ms once a shooter has stood in it for 200 ms, and stays 400 ms after the last
  shooter leaves before it fades out. With Reduce motion it fades in without the sweep.
- **The Shield Wall glyph** is drawn at 20 px (`sig.glyphPx` 20; it was 17).

### 4. Glyph contrast

- **Before.** The white glyph on the enemy's disc measured 2.5:1 on the default preset, 1.7:1 on blueYellow and 2.9:1
  on highContrast.
- **The rim.** Every white glyph shape now sits on an ink rim: the same path in the warm near-black `pitch`
  (`0x3a342e`), `GLYPH_RIM_LU` 2 wide, which is about 1 px outside the shape at the 20 px the glyph is drawn. The
  smaller state pips use 2.8.
  - White against the rim: 12:1.
  - The rim against the enemy's disc: 7.3:1 on yellow, 4.9:1 on orange, 4.3:1 on the highContrast orange.
  - On the player's discs the white shape already passed (3.9:1 on blue, 5.7:1 on the highContrast blue); the rim
    adds an edge there (3.2:1 and 2.1:1).
- **The UI's chips.** The manifest icons they use get the same rim.

### 5. Formations that do not blink

- A formation's glyph and band stay `lingerMs` (500 ms) after `unformed`, and are dropped only if no `formed` for the
  same troops follows.
- A re-form inside that time neither pops the glyph nor replays the lock (`RELOCK_TICKS` 10).
- F1-SIM's formation grace (500 ms) now keeps most blinks out of the event stream. The two compose: the view's linger
  covers what is left. In f1-view without F1-SIM, the crowded Bronze lane's enemy wall blinks at ticks 24-30, and its
  glyph holds through it.

### 6. The War Cry is not its crier's attack note

- On a War Cry's `abilityUsed`, the crier's melee swing sound and its `projectile.fire` stay silent from that tick for
  `warCryMuteMs` (600 ms), so its tune or fanfare plays clear.
- The brief says "on the tick". The cry's shout lasts about 600 ms, though, and a swing that starts during it would
  still cover it. A crier swings about once a second, so it loses at most one swing sound per cry.

## Decisions made inside the brief

- **The daze is an addition.** The brief asks for a pose. Review 9 found that in a melee pile a stagger looks like any
  hit, and review 9b offered a "dazed beat" as one of its two fixes. The pose reads in a 1 v 1 but not in a pile, and
  the stars carry it there.
  - They use the stun's language in small: the same star, briefly, with no orbit. The stun's stars orbit for the whole
    stun.
- **Over the bars.** The effects layer is under the HP bars and the glyphs. The first daze sat in the bar's band and
  was hidden. Above the bar but under the layer, a Shield Wall front's glyph hid it. The stars now sit above the bar,
  in the bars layer.
- **The fizzle is at the head, not the hit centre.** At the hit centre the blow's own flash and burst covered it, and
  it was a 1.5 px hairline.
- **The clink keeps the impact's shape.** "The same blow, dulled" reads better than a new shape. The ink rim lets the
  grey star read on the grey flash: a first light-grey version vanished on a flashed rhino.
- **One zone per front.** A Cover troop or a wall draws one zone from its front back, so a wall of three draws one band,
  not three.

## Requests and notes for other tracks

- **The lead (DESIGN A18.17.3), one-line follow-ups to the tells:**
  - Shove: "Tell: the heavier variant, dust at the feet; the target reels (a 200 ms pose, head snapped back) under
    three daze stars, and a swing it spoiled breaks off in front of its face (`fx.swing_fizzle`); it slides where the
    shove has a knockback."
  - Hardened: "Tell: a dull steel-grey star as big as an impact and a 120 ms grey flash on the hide or plates
    (`fx.hardened_clink`), a dull thud or clink and a smaller number; no icon."
  - Cover: "while a friendly shooter stands in its reach, its zone shows faintly on the ground (`fx.cover_zone`)".
- **SIG-UI (F1-UI).** Nothing is left to request:
  - the Info preview's stagger beat goes through `unitStagger` (f1-ui e934e05);
  - the showcase no longer clamps the shove's push to at least 12 lu (f403241);
  - the fizzle now anchors at `head`, which the stage's anchor supports;
  - the stage may ignore `over`.
- **The art adapter.** Item 1's pose needed a hook in `src/visuals/adapters/atlas.ts` (the duck-typed `stagger()`,
  beside `react()`) and its shape in `atlasCombat.ts`. Both are outside view-1.md's paths, as job 2's pose hooks were.
  Whoever merges ART's or FACES' later edits to those files should keep the `stagger` lines (`rx.stagger`,
  `insertHoldMs`).
- **The merge with drop 2 (`orch-check`).** Expected conflicts:
  - `signatureRecipes.ts`: drop 2's new state icons should go through `inkedGlyph(..., PIP_RIM_LU)` like drop 1's.
  - `eventMapper.ts`, where drop 2 edits too: the start of `projectileFired` (the cry mute), `sigAttack` (the `?? 0`)
    and the start of the hit case (the grey flash).
  - My other edits keep clear of drop 2's sections.

## Evidence

All captures are at DPR 1, under `S/sig-view/f1/`. The scenes are the dev page's real scenes
(`?dev=1#sigfx/<scene>`: the real sim on drop-1 content, troops placed by its debug spawn). No batch logged a page or
console error.

- **Boards of every drop-1 real scene.** Rows are High, Lite and Reduce motion; tiles are about 3×; the full frames
  are in `final/<viewport>/<mode>/`.
  - Phone: `boards-final/board-<scene>-phone-zoom.png`, all 17 scenes.
  - Desktop: `boards-final/board-<scene>-desktop-zoom.png`, for the F1 scenes `r.stagger`, `r.shove`, `r.hard`,
    `r.wall`, `r.knight` and `r.bronze`.
- **Frame strips** in `seq-final/`: 12 frames 33 ms apart, 400 ms from the beat.
  - The stagger 1 v 1: `r.stagger-071-stagger-phone-{high,lite,reduce}.png` and `-desktop-{high,reduce}.png`.
  - The spoiled swing, on the F1-SIM preview tree: `r.stagger-071-spoiled-phone-{high,lite,reduce}.png` and
    `-desktop-{high,lite,reduce}.png`.
  - The stagger in a melee pile: `r.shove-071-stagger-pile-phone-{high,lite,reduce}.png`.
  - The Hardened clink: `r.hard-034-clink-phone-{high,lite,reduce}.png` and `-desktop-{high,reduce}.png`.
  - No blink: `r.bronze-023-no-blink-phone-high.png`. The enemy wall's glyph holds through the sim's `unformed` at
    tick 24 and `formed` at tick 30.
  - The daze on a formation's front: `r.bronze-074-stagger-on-glyph-phone-high.png`.
- **Enlarged crops** in `crops/`, before (the second look, 3a9eb2f) and after:
  - The stagger: `before-stagger-phone-high-3x.png` (no stars visible, hidden behind the bar), then
    `stagger-1v1-phone-{high,lite,reduce}-2.5x.png`, `stagger-pile-phone-high-2x.png` and
    `stagger-1v1-desktop-high-2x.png`.
  - The spoiled swing: `before-spoiled-phone-high-3x.png` (the old hairline arc is lost), then
    `spoiled-arc-phone-high-2.5x.png`, `spoiled-arc-phone-lite-reduce-2x.png` and `spoiled-arc-desktop-high-2x.png`.
  - The clink: `before-clink-phone-high-4x.png` (a small grey star on a grey flash), then
    `hardened-clink-phone-high-lite-reduce-3x.png`.
  - The glyphs: `enemy-glyphs-three-presets-6x.png`, the enemy Shield Wall and Phalanx glyphs on default, blueYellow
    and highContrast. The full frames are in `final-blueYellow/` and `final-highContrast/`.
  - The daze and a glyph: `daze-over-glyph-before-after-4x.png`. Before 122dbdf one star tip showed beside the glyph;
    after it, three stars cross it. The full frames are in `final-over/`.
- **A real match** (`?dev=1&sig=1&quick=short&autopilot=1`: the HUD on, the dev autopilot against an AI General, Stone
  into Bronze): `app/app-phone-*.png` and `app/app-desktop-*.png`, with the sheets
  `crops/app-battle-{phone,desktop}-sheet.png`.

### What the captures show

- **The stagger.**
  - The reel reads in a 1 v 1 at both sizes.
  - The daze stars carry it in a pile (`r.shove`), on a Hoplite that spoils a Belly Bowman's aim (`r.aim`) and on a
    Shield Wall's front (`r.bronze`).
  - The stars clear the bar in every mode. With Reduce motion they pop in place.
- **The spoiled swing.** The cream arc shows in front of the face and breaks. Lite keeps it, and Reduce motion fades it
  in place.
- **Hardened.** The grey flash and the inked steel star read on the rhino at both sizes. A boulder's big hit on it stays
  the warm impact.
- **The Cover zone.** It is faint but visible at DPR 1 behind the Shield Wall over its slingers, and reads as ground,
  not as a unit's ring.
- **The glyphs.** The white shape keeps its ink rim on all three presets. On blueYellow the white glyph on the yellow
  disc reads clearly.
- **The War Cry's note** is sound only, so tests cover it.

## Checks

- `npx tsc -p tsconfig.json --noEmit` and `npx tsc -p tsconfig.node.json --noEmit`: clean at 122dbdf. Two test casts
  that tsc rejected at 3a9eb2f are fixed in 85ec420.
- `npx eslint` on my paths: clean.
- vitest at 122dbdf:
  - `src/render` (44 files, 1,305 tests), `src/visuals/test/provider.test.ts` and `src/dev`: pass, with one exception.
    `realSim.test.ts` hit its own 30 s timeout once, at a machine load of about 46. It passed twice when run alone.
  - `src/sim/test/golden.test.ts` and `src/content/test/signatures.test.ts`: 43 pass, with `--testTimeout=180000`. At
    the default 5 s, the fort, Last Base and signature goldens time out at a load of about 72.
  - Goldens 01-17 are untouched: no sim, content or contract file changed.
