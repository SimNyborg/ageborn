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
a tipped helmet; before, it read as a helmet stacked on the head. It still lands on its rim behind his head. Only
`die_01`-`die_05` changed; die meta byte-identical.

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
- `medic-death-844-before-above-after.jpg`, `medic-death-1280-before-above-after.jpg`: game-scale battle frames.
- `bulldozer-infantry-844-after.jpg`: the new scenario, six frames through the death.
- `herald-die-keys4-6-sheet.jpg`, `medic-die-keys0-6-sheet.jpg`: preview strips (2x, 1x both teams, silhouette).
- The Herald's changed frame is a single step and the every-3 capture does not land on it; judged on the sheet.

## AI-tells pass
Both fixes come from the troop's own story (a medic losing his helmet on the spin, a herald's trumpet laid down beside
her); no new generic asset, string or effect. No copy changed.

## Not done / questions
- Nothing open from the brief. The Bulldozer's own sheets are not this package's (no change there).

Merges only after R7 ships.

READY FOR REVIEW 272a86fc
