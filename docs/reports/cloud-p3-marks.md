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
| L4 token | white clay stripes (dots on the Pelt Rager and the Cave Bear) | 7-13 lu | the largest camera-facing surface the troop does not already decorate |
| L7 crest | mammoth-ivory crescent (pins on the Hide Shield, three antler caps on the Elk Chieftain) | 11-26 lu | tied in the hair or strapped on the brow, behind the head where it changes the silhouette |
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
- **Levies wear their infantry's marks.** The War Camp's levies draw with their infantry's sheet, so a levy at L7
  wears the Bonker's crest. See the questions below.
- **No save change.** Nothing new is stored; save version v20 (assigned in the feedback file) is unused.
- **No age sting yet.** The design's per-age sting is an audio line of its own (`src/audio` belongs to WP6, and the
  design budgets "eight age stings" separately). The moment plays without it; the look beats are done.

## Measurements

The browser numbers are from headless Chromium with software GL in the cloud container, so the frame times are
CPU-bound and only good for comparing on with off.

| What | Marks off | Marks on | Note |
|---|---|---|---|
| Texture memory, 24 Stone troops on the field (1280 x 720, DPR 2, `__agebornDev.memory()`) | 267.57 MB | 267.95 MB | +0.38 MB: the HD kit page (in `other`) |
| Heap of the Stone marks bundle (parsed, packed) | | 0.37 MB | Node, `--expose-gc`, mean of 10 copies |
| Marks in a war in total | | about 0.75 MB | under the design's 1-2 MB |
| Frame time, 24 troops at L4/L7/L10 fighting, 12 s of rAF (DPR 2) | mean 50.5 ms, p95 66.7 | mean 49.9 ms, p95 66.7 | no regression (software GL caps it near 20 fps) |
| CPU of the marks alone: 48 L10 troops, update + layout | | 0.043 ms a frame | Node, 2,000 frames |
| Peak texture memory over a fast-forwarded Short War | 496 MB | 474 MB | run-to-run noise from the sheet governor; the marks add the 0.38 MB above |

Draw calls: the kit is one small page, so a marked troop adds at most one texture to its batch; Pixi 8 batches several
textures per draw, so most frames add none to 2.

## Screenshots

In `docs/reports/img/p3-marks/`:

- `sheet-1x-a.webp`, `sheet-1x-b.webp`: the contact sheet at an 844 x 390 phone's 1x density, all troops, L1/L4/L7/L10.
- `sheet-dpr2.webp`: six troops at DPR 2 density.
- `battle-844.webp`, `battle-1280.webp`: a battle with four Bonkers (L10, L7, L4, L1) against four Spear Hunters.
- `before-paying-844.webp`: the first tap names the L4 mark.
- `moment-l4-strip.webp`: the L3 -> L4 moment on the card stage, 150 ms apart.
- `moment-l7-1280.webp`: the L7 crest just after its moment, on the Bonker's Pumpkin Head skin.

## Review (art and AI tells)

What works: the L7 crescent changes every troop's silhouette and reads at 1x as a light ivory shape on the head, on
both teams; on the beasts it reads well; the moment is lively; nothing covers the HP bar, which lifts over the crest.

What is not good enough yet (honest list):

- **L4 tokens barely read.** At DPR 2 they show as small white bands; at 1x they are mostly lost. The design asks
  only "seen close up" for L4, but on the Bonker the stripes sit next to his fist and can read as knuckles. Moving
  them was tried; the other team surfaces are covered by his arm in the idle (visibility 40%), so they stayed.
- **The Elk Chieftain's antler caps** are visible but weak at 1x.
- **The L10 tassel** is small at 1x; it is visible as a moving tuft at DPR 2 and on the card stage.
- **The Bonker's crescent** sits just above the bone already in his hair, so the two ivory shapes read as one
  ornament.
- The moment's per-age sting sound is missing (above).

These need the owner's and REVIEW's eyes at game scale before the switch goes on.

## Not done

- The age sting sound (an audio request for WP6).
- The L7 trick line and the trick itself (phase 2).
- Danish strings (v1.1).
- `docs/PROGRESS.md` and `docs/decisions.md` are left for the orchestrator to merge, since several builders run at once.

## Questions

1. Should the War Camp's levies wear their infantry's marks (now: yes, at the levy's own level), or none?
2. Is the L4 token's size (7-13 lu) right, given it is lost at 1x? A larger token would read in battle but would
   compete with the crest.
3. The age sting: who makes it, and should the moment wait for it before the switch goes on?

## Summary

- Phases done: phase 1's pipeline, the Stone kit on all 20 troops, the runtime, the over-head lift, the moment's look
  beats, the Before paying line, Home's island with real levels, the contact sheet, the measurements.
- Last pushed commit: see below.
- Behind the switch: everything visible (`LEVEL_MARKS_LIVE = false`; `?dev=1&marks=1` turns it on).
- What remains: the art review's open items above, the age sting, and the owner's look.

Last pushed commit: dde1ce63 (content); this line is updated in a follow-up commit.
