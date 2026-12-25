# Cloud builder P3-MARKS: report

Phase 1 of `docs/design-history/p3-levels-you-can-see.md` (section 5.1): the Stone level marks, presentation only.
Branch `p3-marks` (from `main-ipy06f`). Everything ships behind a switch that is off in the live game:
`LEVEL_MARKS_LIVE = false` in `src/visuals/levelMarks/switch.ts`, turned on for one page with `?dev=1&marks=1`.

## What was built

### 1. The art pipeline (Blender, commit 86be260e)

- **Spots.** `Rig.mark_spot` and `Rig.mark_spot_at` (`art/blender/ageborn_art/rig.py`) put a named spot on a joint,
  like item 40's damage spots; `mark_spot_at` finds the body's surface by probe and refuses a point off the part it is
  meant for (skin, team cloth, a given fill). All 20 Stone troop scripts author three spots in `_mark_spots(rig)`.
- **Per-frame placement.** `ageborn_art/levelmarks.py` tracks each spot through every frame of the bundle's clips
  (idle, walk, attack, attack_b, attack_c, hit, die): position in lu from the feet, in-plane turn, foreshortening and
  visibility (how much of the spot the body itself covers in that frame). `anchors_only.py --marks` writes
  `public/art/marks/<age>.json` (Stone: 20 units, 94 KB) without re-rendering any sheet, so unit sheets and their
  memory do not change.
- **The kit.** `art/blender/marks/kit_stone.py` models the Stone pieces in the toon pipeline (same camera tilt, yaw,
  outline and materials as the troops); `render_kit.py` renders them to one page per age, written as two Pixi
  spritesheets: `stone.kit.hd.json/png` (2.46 px/lu, 256 x 184) and `stone.kit.json/png` (1.23 px/lu, 128 x 92), 23
  frames. Each frame carries its anchor; `meta.ageborn` carries tier, piece, native size, tassel segment lengths and the
  colour of the bits a piece sheds. `mark_preview.py` previews marks offline.
- **Self-check.** All 20 units pass `anchors_only.py` (tips 0.0 lu, boxes 0.65-0.84 lu).

### 2. The Stone kit

| Tier | Piece | Size | Where |
|---|---|---|---|
| L4 token | thick white clay stripes on a darker clay rim, with a thin ink line (dots on the Bonker, the Pelt Rager, the Torch Runner and the Cave Bear) | 7.5-13 lu | a camera-facing surface the troop's own arm leaves free in every idle and walk frame |
| L7 crest | mammoth-ivory crescent (pins on the Hide Shield) | 11-26 lu | tied in the hair or strapped on the brow where it changes the silhouette; behind the back on the Drum Shaman |
| L10 piece | hide tassel with an amber bead, three segments on springs | 16-26 lu | hanging from the crest, a pouch, a quiver, a cloak or a beast's neck |

Every spot has a docstring in its unit script saying why it sits there and what it avoids (paint the troop already
wears, damage spots, the face). Colours keep the A11 rule: ivory, clay and hide are neutral; the only accent is the
small amber bead.

### 3. The runtime (commit a2fb4a24 and the next commit)

- `src/visuals/levelMarks/store.ts`: loads an age's bundle and kit once, in the background, through the manifest's new
  `marks.<age>` entries (`src/visuals/manifest.marks.ts`, the swap point); the kit page follows the unit sheets' HD rule.
  A skin falls back to its unit's marks. Loose parse: broken spots and frames drop one by one. Frames are packed into
  `Int16Array`s (0.37 MB of heap for the Stone bundle instead of 1.75 MB as plain arrays).
- `src/visuals/levelMarks/unitMarks.ts`: `UnitLevelMarks`, used by the atlas unit view. Crests go in a layer behind the
  body, tokens and the tassel in a layer right over the base frame and under the damage marks, so a wound covers a
  token. 1-3 sprites per mark (the tassel is 3), visibility as alpha, no filters, masks or render textures. The tassel
  swings on a spring per segment with follow-through, is kicked by its spot's motion and trails while the troop walks;
  Reduce motion halves the sway; Lite keeps the marks. Both layers are made on first use: a troop below L4, and every
  troop while the switch is off, adds nothing to its view.
- The over-head stack lifts by the crest: `overheadLiftLu` on the atlas view; the battle view's health bars (and their
  hit-test top) and the showcase's bar subtract it; the stun stars use it.
- `provider.levelMarksReady(age)` loads an age's marks next to its damage bundle (the opening ages before the clock
  starts, the next age near an evolve), only while the switch is on.

### 4. The level-up moment and the UI

- **Card detail.** The showcase hero already wore its level; it now wears its marks.
- **Before paying.** The first tap of the two-tap upgrade names the mark at L3 -> L4 and L9 -> L10, in the button's
  sub-line: "Lv 4: white clay war paint", "Lv 10: a hide tassel with an amber bead" (`marks.en.json`,
  `ui.card.newMark`). Only while the switch is on (the app hands it to the UI at boot, `levelMarksUi`).
- **The moment.** On a rise onto L4, L7 or L10 the showcase calls the view's `levelMoment()`: the troop braces
  (a 120 ms crouch), the mark pops on at 1.25 -> 1.0 with an overshoot over 120 ms and sheds five bits of its material
  (clay, ivory or hide), the release overshoots into a small stretch, the tassel swings and settles, the level trim
  sweeps in, and the cheer (`celebrate()`) follows 300 ms after the moment starts. Reduce motion: no brace and no
  sweep, the mark fades in over 150 ms. While the switch is off the cheer keeps its old timing.
- **Home's island.** `HomeStageTroop.level` (render and UI shapes); Home passes your cards' levels, so your troops
  stand on the island in their marks (the island hides the ground trim, so nothing else changes).
- **Contact sheet.** `?dev=1&marks=1#marks` (`src/dev/marks/page.tsx`): every troop of an age at L1, L4, L7 and L10,
  both teams, drawn by the real atlas views at a chosen density (`zoom=0.915`: an 844 x 390 phone at 1x; `1.83`: the
  same phone at DPR 2), with `clip`, `skins`, `only`, `levels`, `hp`, `t` (freeze) and `preset`.
- Dev screens: `#screens/card-bonker-l3`, `-l6`, `-l9` and `card-sabertooth-l9` show the line and the moment.

## Design choices

- **Marks ride on the level trims' tiers** (none, bronze L4, silver L7, gold L10), read from `UnitPose.levelTrim`,
  so no contract changed and the sim, content and gates are untouched.
- **Only the newest tier pops.** A troop made at its level (a spawn, a menu) shows its marks without a pop; only a
  rise during the view's life plays the arrival.
- **"White clay war paint"** names the L4 token, since two troops wear dots and 18 wear stripes.
- **Levies wear no marks** (round 1, N2): the atlas view skips them by manifest key (`LEVY_KEYS`); summons keep
  their summoner's marks.
- **No save change.** Nothing new is stored; save version v20 (assigned in the feedback file) is unused.
- **No age sting yet.** The design's per-age sting is an audio line of its own (`src/audio` belongs to WP6, and the
  design budgets "eight age stings" separately). The moment plays without it; the look beats are done.

## Measurements

The browser numbers are from headless Chromium with software GL in the cloud container, so the frame times are
CPU-bound and only good for comparing on with off.

| What | Marks off | Marks on | Note |
|---|---|---|---|
| Texture memory, 24 Stone troops on the field (1280 x 720, DPR 2, `__agebornDev.memory()`) | 267.57 MB | 267.95 MB | +0.38 MB: the HD kit page (in `other`). Round 1 grew the page from 256 x 184 to 256 x 200 px (+0.02 MB); not re-measured |
| Heap of the Stone marks bundle (parsed, packed) | | 0.37 MB | Node, `--expose-gc`, mean of 10 copies |
| Marks in a war in total | | about 0.75 MB | under the design's 1-2 MB |
| Frame time, 24 troops at L4/L7/L10 fighting, 12 s of rAF (DPR 2) | mean 50.5 ms, p95 66.7 | mean 49.9 ms, p95 66.7 | no regression (software GL caps it near 20 fps) |
| CPU of the marks alone: 48 L10 troops, update + layout | | 0.043 ms a frame | Node, 2,000 frames |
| Peak texture memory over a fast-forwarded Short War | 496 MB | 474 MB | run-to-run noise from the sheet governor; the marks add the 0.38 MB above |

Draw calls: the kit is one small page, so a marked troop adds at most one texture to its batch; Pixi 8 batches several
textures per draw, so most frames add none to 2.

## Screenshots

In `docs/reports/img/p3-marks/`:

- `r1-sheet-1x-a.webp`, `r1-sheet-1x-b.webp`: the contact sheet of all 20 troops after round 1, at an 844 x 390
  phone's 1x density, L1/L4/L7/L10, both teams (each image shown at 1:1).
- `r1-crests-before-1x.webp` and `r1-crests-after-1x.webp`: the five reworked crests at 1x, before and after (blown
  up 2x, nearest neighbour, so each game pixel shows).
- `r1-tokens-dpr2.webp`: the 13 humanoid troops at L1 and L4 at DPR 2 density, the new tokens.
- `battle-844.webp`, `battle-1280.webp` (before round 1): a battle with four Bonkers (L10, L7, L4, L1) against four Spear Hunters.
- `before-paying-844.webp`: the first tap names the L4 mark.
- `moment-l4-strip.webp`: the L3 -> L4 moment on the card stage, 150 ms apart.
- `moment-l7-1280.webp`: the L7 crest just after its moment, on the Bonker's Pumpkin Head skin.

## Review (art and AI tells)

What works: the L7 crescent changes the silhouette at 1x on both teams; the moment is lively; nothing covers the HP
bar, which lifts over the crest.

### Round 1 (feedback `p3-marks phase 1 round 1`)

1. **L7 on five troops.**
   - Bonker: the crescent moved off the hair bone to the back of his head, over the hair and swept back 55 degrees, so
     the bone and the crescent read as two shapes.
   - Drum Shaman: the crescent left the ivory headdress and stands behind his back, tied to the cloak strap between
     the shoulder blades (17 lu, turned 70 degrees), so it shows as an ivory horn behind each shoulder.
   - Hunting Wolves: 12 -> 16 lu, standing between the ears, its horns clear of the head.
   - Pelt Rager: 13 -> 17 lu, standing over the bear hood.
   - Elk Chieftain: the three tine caps are gone (the kit drops the cap piece); one 20 lu crescent is strapped on the
     brow, ivory on dark hide. This is the weakest of the five: the antlers above and an opposing troop's head can
     crowd it at 1x. Before and after: `r1-crests-before-1x.webp`, `r1-crests-after-1x.webp`.
2. **L4 at DPR 2.**
   - The token pieces were rebuilt thicker (strokes 1.6 -> 1.9 lu): each stroke and dot is a white clay core on a
     darker clay rim (#A89A80), with the kit's thin ink line round the whole token, so it reads on light skin and on
     team cloth.
   - Every humanoid token was moved by a search over its surfaces (per-frame visibility from the probe) and now shows
     in 100% of its idle and walk frames (it was 0-62% on nine of them). A test holds the 70% floor.
   - The Bonker's token left his fist for the team pauldron of the club arm, as dots (the second form: his forearm
     already wears painted bands, and stripes swung with the arm into slanted, claw-like strokes). The Torch Runner
     wears dots on the bare upper arm for the same reason.
3. **Levies** wear no marks (N2).

Still open:

- At 1x the tokens are small (by design: L4 is a close-up mark); at DPR 2 each one can be pointed at
  (`r1-tokens-dpr2.webp`).
- The L10 tassel is small at 1x; it reads as a moving tuft at DPR 2 and on the card stage.
- The moment's per-age sting sound is missing (above).

## Not done

- The age sting sound (an audio request for WP6).
- The L7 trick line and the trick itself (phase 2).
- Danish strings (v1.1).
- `docs/PROGRESS.md` and `docs/decisions.md` are left for the orchestrator to merge, since several builders run at once.

## Questions

1. (Answered in round 1: levies wear no marks.)
2. Is the L4 token's size (7-13 lu) right, given it is lost at 1x? A larger token would read in battle but would
   compete with the crest.
3. The age sting: who makes it, and should the moment wait for it before the switch goes on?

## Summary

- Phases done: phase 1's pipeline, the Stone kit on all 20 troops, the runtime, the over-head lift, the moment's look
  beats, the Before paying line, Home's island with real levels, the contact sheet, the measurements, and round 1's
  FIX (five crests, all humanoid tokens, no marks on levies).
- Last pushed commit: see below.
- Behind the switch: everything visible (`LEVEL_MARKS_LIVE = false`; `?dev=1&marks=1` turns it on).
- What remains: the art review's open items above, the age sting, and the owner's look.

Last pushed commit: the round-1 commit on `p3-marks` (see `git log`; 40c318bc before it).
