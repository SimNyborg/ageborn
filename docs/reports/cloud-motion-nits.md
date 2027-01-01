# Cloud report: MOTION-NITS (item 57, REV-MOTION's open nits)

Branch `motion-nits`, from origin/main-ipy06f f3e0b07c. **Live art: merge only after R7 ships.** No switch.

## What was done

**fallFromStep (Drum Shaman, Drummer Boy, Aulos Piper).** Already on main: motion-b45 R5-MARKS push B wrote
`c.extra["fallFromStep"] = 2` after `D3.die_clip` in all three scripts (and in Friar, Flare Spotter and Radio Operator),
and the base and HD sheets carry it (6 of 6 sheet files checked). The motion-lib push 21 nit was written before that
push merged. Nothing to change; `timing_tables.json` untouched. The three are not re-rendered.

**Combat Medic helmet tip** (REV-MOTION push B nit 2). The helmet now pops on key 1, clears the head by key 2 and flies
out to the side of his head: new `HAT_Y` (0, -3, -7, -11, -12, -5, 0, 0; screen left on this facing), `HAT_Z` raised
(0, 7, 14, 15, 7, 1, -1, -1) and `HAT_RZ` raised to 22, 55, 72, 50 on keys 1-4. On keys 2-4 the bare head shows under
a tipped helmet; before, it read as a helmet stacked on the head. (Round 1 claimed it then lands behind his head;
it did not: from die_05 it was back on the crown. Fixed in round 2 below.)

**Herald die_05 horn bell** (push B nit 3). On key 5 ("over") the trumpet swings on past her hip toward the viewer,
bell low by her knees (`D_TPT[5]` (8, 24, -40) -> (10, 30, -130)), instead of pointing straight down off the canvas.
The render report's `clippedFrames` is now empty (was `["die_05"]`). Only change in the meta: the die `muzzle` anchor
of frame 5 ((-16.6, -12.3) -> (-13.3, 2.4)).

**Scenarios.** `tools/art/scenarios/motion-b45.json`: `mn_bulldozer_infantry_*` (a level 1 Bulldozer killed by four
level 10 ranged infantry: riflemen, SMG squad, rifle grenadier; no tank covers it), and single-troop deaths
`mn_combat_medic_*`, `mn_radio_operator_*` (push B nit 4: these two now die inside the range), `mn_herald_*`,
`mn_drum_shaman_*`, `mn_drummer_boy_*`, `mn_aulos_piper_*`. `motion-lib.json`: per-troop deaths
`ml_pt_void_skimmer_*` and `ml_pt_photon_knight_*` (push 21 nit 2). Every one has a phone and a desktop twin, tags
before and after, and a range found by probing the death frame with a tracked run.

**Restamp.** `anchors_only.py --units combat_medic,herald --bundles --marks` (2 of 2 pass the self-check); only the
`herald` and `combat_medic` entries of the medieval and modern marks and damage files change. `unitSheetPixels.gen.ts`
regenerated (two rows); `gen_unit_manifest.mjs` leaves `unitSheets.gen.ts` unchanged. Neither unit has a `.sig*` or
skin sheet.

## Decisions
- fallFromStep not re-done: it is already shipped, and re-rendering the three would only add render variance.
- The Medic fix uses a sideways offset (`y`) as well as a bigger tip: at game scale the tip alone did not separate the
  helmet from the head (the reviewer's "or an earlier lift" option, plus the offset).
- The Bulldozer scenario uses ranged infantry only. With melee troops (commando, trench raider) they stood in front of
  the hull for the whole death. The riflemen still crowd it while it dies, but walk past the wreck afterwards, and the
  last frames show the nose-down hull with its smoke unobscured.

## Measured
- Contract sweep against HEAD on all 8 sheet JSONs of both units: `animations` identical; clip meta identical except
  the Herald die muzzle above; `.x` sheets byte-identical (PNG and JSON).
- Frame pixels: outside `die` no frame differs (0 px over 40). Herald die_04/06/07 differ by 2-17 px (render noise).
- `check_timing.mjs`: timing unchanged against HEAD (168 units), impact steps agree in 900 sheets.
- Render report: `clippedFrames` [] for both, `failures` [], `hdSheetPxVsRef` 1.011 (Medic) and 1.0 (Herald).
- typecheck 0, lint 0, vitest src/visuals src/render tests/integrity 157 files 5,677 passed (levelMarksStale and the
  damage bundle tests included); whole suite after merging main-ipy06f 631 files 12,118 passed; `npm run build` ok.

## Evidence (docs/art-round/motion-nits/, 344 KB)
- `bulldozer-infantry-844-after.jpg`: the new scenario, six frames through the death.
- `herald-die-keys4-6-sheet.jpg`, `medic-die-keys0-7-sheet.jpg` (round 2): preview strips (2x, 1x both teams, silhouette).
- The Herald's changed frame is a single step and the every-3 capture does not land on it; judged on the sheet.

## AI-tells pass
Both fixes come from the troop's own story (a medic losing his helmet on the spin, a herald's trumpet laid down beside
her); no new generic asset, string or effect. No copy changed.

## Not done / questions
- Nothing open from the brief. The Bulldozer's own sheets are not this package's (no change there).

(Round 1: READY FOR REVIEW 272a86fc)

## Round 2 (answer to FIX round 1)

**1. The Medic's helmet: one arc, one landing.** The helmet no longer goes back to the crown. From die_04 it carries on
down behind his shoulder on die_05 and rests on the ground behind him on die_06 and die_07, its dome showing over his
shoulder, beside his bare head (brown hair, brow and ear read at game scale). `HAT_X/Y/Z/RZ` keys 5-7 only
(x away from the camera, z toward his feet, y up once he lies on his side). Two landings were tried and dropped: in
front of his chest, where at game scale it covered his face and merged with the head into one dome; and in front of
his belly, where it covered the blue tunic and failed the 18 % team-fill gate on die_05-07.
- Re-rendered (1x and HD, both teams come from the same render): exactly `die_05`-`die_07` and their `_team` cells
  differ from round 1; every other frame is pixel-identical. Clip meta and `animations` byte-identical to round 1
  (`impactAt`, the die timing and the fall step unchanged). `clippedFrames` [], `failures` [], team fill 25-31 % on
  die_05-07. `check_timing.mjs`: timing unchanged (168 units). `anchors_only --bundles --marks` 1 of 1; marks, damage
  and `unitSheetPixels.gen.ts` restamped.
- Marks: the level 7 scrim (`crest`, on the `hat` joint) now sits on the fallen helmet (die_05-07 at x about -37 lu,
  where round 1 had it with the helmet on the head at -58 to -61). Checked in battle at level 10 with `marks=1`
  (round 2 board, replaced in round 3); the green piece by his chin there is the level 10 cape, not the scrim.
- Game scale, every frame (every=1, 46 sim steps from the killing blow to rest): round 2 every-frame boards (replaced by the round 3 boards). The helmet leaves, flies, lands once and stays down.

**2. Herald (optional).** Not re-rendered: nothing else needed a Herald render, and the brief says not to render it
only for this.

**3. Other troops with the same fault.** None found.
- The 21 troops that drop a hat, helmet, cap or weapon as a separate part (`*_loose` shown, worn part hidden: Rifleman,
  Commando, Trench Raider, Bazooka Trooper, Fusilier, Voltigeurs, Blunderbuss, Highlander, Grenadier, Corsair, Bomb
  Bowler, Clockwork Soldier, Coal Miners, Iron Mantlet, Spark Scientist, Crossbowman, Footman, Pikeman, Legion, Squire
  Pair, Rhodian Slingers) drive it from a per-key list (`HAT_FALL`, `GUN_FALL`, `HELM_FALL`, `CAP`, `HAT_LOOSE`, ...).
  I parsed every such list in `art/blender/units/*.py`: none goes back to "worn" (None) after a loose key; all stay
  loose to the last key.
- Lists of a hat-like name (HAT, HELM, CAP, LID, ...) that return to 0 after a non-zero key: four hits, none a
  death: Assault Gun and Tankette `LID` (the hatch in the attack), Squire Pair `HELM` (the helmet's bob in its
  attack), Starwarden `SLIDE`.
- The other die poses that touch a hat (Bandmaster, Bagpiper, Coehorn Crew, Drummer Boy, Field Surgeon, Flare
  Spotter, Mesmerist, Radio Operator, Steam Driller, Sticky Bomber, Wall Gunner, Yeoman Archer) tilt or drop it on the
  head as he falls; it never leaves the head, so there is no return to fault.
- The Medic was the only troop that moved a worn part off the body by joint offsets instead of a loose part, which is
  why only he had it. Not checked: the shared kit helpers (`kit_industrial.hat_pop`, `loose`), which land behind the
  head by their own docs; their users are in the loose-part list above.

Merges only after R7 ships.
(Round 2: READY FOR REVIEW 2e11d7ea)

## Round 3 (answer to FIX round 2)

**1. The helmet stays in view on die_05.** Its die_05 key now brings it down over the top of his shoulder instead of
behind the body, and on die_06 and die_07 it rests on its rim behind his shoulder with the crown standing clear above
the body (`HAT_X/Y/Z/R` keys 5-7: x 0/-4, y 10/16, z -7/-22, r -85/-40). Team fill on die_05-07 is 23-24 % (gate 18 %).
**2. The level 7 crest stays on the helmet.** No change to the mark system was needed: with the crown clear of the
torso, the measured crest is visible (100 %) on every die frame. Its place moves one way only: x -38.1, -40.5, -45.4,
-47.8 lu and y 43.0, 37.9, 32.0, 29.0 on die_04-07 (round 2: hidden, 0-20 %, on die_05-07).
- Re-render: only `die_05`-`die_07` and their `_team` cells change; clip meta and `animations` byte-identical;
  `clippedFrames` [], `failures` []; `anchors_only --bundles --marks` 1 of 1 (marks, damage, pixel table restamped);
  `check_timing.mjs` timing unchanged (168 units); vitest src/visuals src/render tests/integrity 5,677 passed.
- Game scale, every sim step from the killing blow to rest (37 steps), at levels 1, 7 and 10 with `marks=1`, the
  Medic on the left and on the right: the helmet is visible on every step and moves one way, the crest rides it to
  the ground (`medic-death-844-every-frame-L7-right-L10-left-r3.jpg`,
  `medic-death-844-every-frame-L7-left-L1-right-r3.jpg`; the L1-left and L10-right boards looked the same and are not
  committed). In the left-side runs at L7 and L10 an enemy commando stands over him and hides part of the body; that
  is the scenario, not the sheet. I used my own spawns (death at sim steps 140-176 at L1, 160-196 at L7 and L10), so
  my step numbers differ from the reviewer's 219-250.

Merges only after R7 ships.
(Round 3: READY FOR REVIEW 13b0380b)

## Round 4 (answer to FIX round 3)

**A gap between helmet and head on every cell from die_04 on.** `HAT_*` keys 4-7 only:
- die_04: the helmet is above his head (it went up and to the left before, touching his brow).
- die_05: over and behind his shoulder, never over the crown.
- die_06 and die_07: on the ground behind his back, tipped on its side (`HAT_R` -120, `HAT_RZ` 100), about a
  head-width from his bare head.

Measured on the 1x sheet (`medic-die04-07-1x-sheet-x2.5-r4.jpg`, nearest-neighbour): at least 4 px of clear gap between
helmet and head on die_04, about 9-10 px on die_05 to die_07. The sheet is the same in both facings (the runtime
mirrors it), so the gap holds in both.
- Crest visible (100 %) on every die cell: die_04-07 at (-20.2, 67.0), (-3.6, 33.9), (-6.4, 37.6), (-8.3, 36.3) lu.
  From die_05 to die_06 it moves back 2.8 lu: that is the landing's small bounce (the helmet lands beyond its rest
  place and settles). Carrying the rest place further along his back took the HD sheet over its +2 % pixel limit
  (1.029), so I kept it. Team fill 22.6 % minimum.
- `hdSheetPxVsRef` 1.0098; `clippedFrames` []; `failures` []. Only `die_04`-`die_07` and their `_team` cells change.
  Clip meta and `animations` byte-identical. `check_timing.mjs` timing unchanged (168 units). Marks, damage and the
  pixel table restamped. vitest src/visuals src/render tests/integrity 5,677 passed.
- Game scale, every sim step at levels 1, 7 and 10, both sides: the helmet is visible and apart from the head on every
  step (`medic-death-844-every-frame-L1-L7-right-r4.jpg`). Blind check of the last cell alone at game scale
  (`medic-last-cell-game-scale-r4.jpg`): a bare-headed man lying on his side with his helmet behind his back.

Merges only after R7 ships.
(Round 4: READY FOR REVIEW 9cf77873)

## Round 5 (the round 4 ruling: the helmet stays on)

Rounds 1-4 moved the Medic's helmet off his head; the ruling ends that. The helmet now stays on his head through the
whole death, as on the other helmeted troops: it sits on the head, brim at the brow, and turns with the head as he
spins and falls. One helmet, no second crown (the round 1 fault cannot return: nothing moves the helmet). The
`HAT_*` tables and the `hat` channel in the die pose are gone; the docstring and comments say so. The Medic's
pictures from rounds 1-4 are removed from `docs/art-round/motion-nits/`; the earlier round sections above are history.

- Re-render: `die_01`-`die_07` and their `_team` cells change (1x and HD); `die_00` and every non-die frame are
  pixel-identical. Clip meta and `animations` byte-identical; `check_timing.mjs` timing unchanged (168 units).
- `clippedFrames` [], `failures` [], team fill 24.7 % minimum, `hdSheetPxVsRef` 0.9733.
- Marks, damage and the pixel table restamped. The level 7 crest is visible (100 %) on all eight die cells and rides
  the worn helmet (die_04-07 at x -35.1, -62.9, -69.5, -71.8 lu).
- vitest src/visuals src/render tests/integrity 5,677 passed; typecheck 0.
- Game scale, the whole clip at level 7 on both sides, every sim step (`medic-death-helmet-on-r5.jpg`: the sheet
  strip on top, the battle frames below): one fallen figure, helmet on, crest on it.

Merges only after R7 ships.

READY FOR REVIEW fbc69efc
