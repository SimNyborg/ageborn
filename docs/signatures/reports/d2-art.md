# Track SIG-ART, job ART-2: drop 2's pose clips (report)

Brief: `docs/signatures/PLAN-2.md` sections 1-5 and 6.8, done the way drop 1 was (`docs/signatures/art-1.md`, report
`docs/signatures/reports/art.md`). Worktree `S/wt-sig-art`, branch `d2-art` from `orch-check` b1349a3 (round 8: FACES'
re-dealt faces and Q5 stills, drop 2's sim and VIEW-2's tells). Scratch `S/d2-art/`, lock tag ART2, ports 8221-8223
(8203-8205 are SIG-SIMB's in `jobs-2.md`). `AGEBORN_LOOK_REF=b1349a3` for every render.

## State (kept current; read this first after a restart)

- 2026-12-23 21:42 UTC: brief read; survey of the installed drop-2 clips (below). The Fusilier's `kneel_fire` did not
  fit the view: the view holds it as a stand pose (a loop) while it was the old one-shot kneel-fire-reload-stand shot.
  Asked the coordinator.
- 22:23 UTC: the Voltigeurs' `hop_back` installed and committed (2f5c982).
- 22:30 UTC: the coordinator's decision: `kneel_fire` becomes a stance and a new `kneel_shot` takes the attack's
  timing (option 1); the stronger Square (a braced lunge) is approved. The three shared lists and the clip switch are
  this track's to change (atlas.ts, not `signatureFeel.ts`, which AUDIO is editing).
- 22:46 UTC: the Fusilier's three clips previewed and rendering with the Toy Soldier; the atlas switch and its test
  written and green.
- 22:50 UTC: the coordinator: a shot aimed up at a flyer must kneel too (aimed `kneel_shot` variants, `kneel_shot` in
  the aimed bases), after the five Gunpowder clips are judged at game scale and only within the byte budget, with
  the bytes it costs reported. Industrial still waits for the coordinator's go.
- 23:15 UTC: the coordinator: go for Industrial once Gunpowder's five clips are judged (REVIEW job 10 passed FACES'
  Industrial faces). Blender now runs at nice 10.
- 23:46 UTC: the Fusilier and the Toy Soldier installed and committed (d174979; the skin's pixel-check exception
  below). The five Gunpowder clips judged at phone size on the sigfx page (section "Game scale").
- 00:05 UTC: the aimed kneeling shots measured the level kneel's drawn musket at -12 degrees (the lean tipped it down,
  so the shot left 20 degrees off its musket): the kneeling aim raised to about level (-0.7 drawn, as attack B), the
  head along it; the aimed kneeling shots (45 and 70) keep their cloud up where the shot left. Re-rendering the
  Fusilier and the Toy Soldier with both.
- 01:00 UTC: the five Gunpowder clips judged at desktop size too; the aimed kneeling shots and the levelled kneel
  installed and committed (cece778).
- 01:30 UTC: Industrial installed and committed (6318554): the Carbineer's stance, kneeling shot and its aimed
  variants, the Iron Mantlet's lock before its hold; the Steam Golem's `charge` and the Sapper's `burrow` and
  `surface` judged at game scale and kept; a surfacing Sapper's walk ghost removed in `atlas.ts`. The Mammoth
  Matriarch's optional `stomp_walk` not made (below).
- 2026-12-24 08:10 UTC: the container restarted overnight; the orchestrator committed the report as left (42cf7fb).
  Nothing else was lost: every install and code change was in 6318554 and before, the tree was clean. The full
  suite (interrupted by the restart) re-run on the final tree: green apart from the two failures that are not this
  track's (section "Tests and checks"). **The brief is done**; open items below.
- 08:19 UTC: the coordinator: the Toy Soldier's exception is approved (recorded in `docs/decisions.md`); make the
  Carbineer's Square (the Fusilier's braced lunge in his own kit, with the same checks and a test that a Carbineer in
  a Square never shows its guard); `stomp_walk` waits. `orch-check` 459fd75 (round 8, F1 final) merged first
  (77aad60; `docs/decisions.md` keeps both appended sections, the main line's first).
- 08:26 UTC: the Carbineer's Square previewed two ways at game scale: hip-braced (the Fusilier's carriage) hid the
  short carbines behind the bodies; shouldered and aimed up at the rider reads. The shouldered one installed at 08:40.
- 08:35 UTC: a Square member takes its hits braced (`atlas.ts`), with the tests. 08:57 UTC: the Square judged in the
  real sim at phone and desktop size. **Done**: everything is in the commit that carries this entry.
- 08:55 UTC: the coordinator's next requirement: drop-only frames must cost live players nothing (Open 5). The design
  and an estimate go to the coordinator first.
- 09:20 UTC: the coordinator's go, as designed: (a) poses no drop owns go to `<slug>.sig.x` and load on first use only;
  (b) the damage bundles' pose rows stay; (c) gate by the content's drop number. Leave for `atlas.ts`, `provider.ts`,
  `sheetBudget.ts`, `render/matchArt.ts` and `app/services.ts`; each runtime change in its own commit with tests;
  every cross-track hunk listed; three proofs at the end.
- 09:40 to 10:00 UTC: the runtime in three commits (b1c9152 the atlas tier, 9ed47e1 the provider and the memory plan,
  ef5dcde the app). 10:30 UTC: the pipeline, the split tool and the installed sheets split (8bb7331). 10:35 to 12:50
  UTC: the three proofs (section "Drop-only pose sheets"): a live war requests no pose sheet, memory.spec's three DPR-2
  wars are no worse (one better), drop 1 and drop 2 poses play at game scale. **Done**: everything is in the commit
  that carries this entry; the servers are stopped.
- 12:45 UTC: the coordinator's follow-up: the sigfx dev page passes its drop to the provider (ae3f8b1, with its test),
  checked on the page (the first charge shows on the first pass). **Done** until REVIEW's notes come back.

## For FACES: no core sheet or idle frame changed

Every unit this job re-rendered (Voltigeurs, Fusilier, Toy Soldier, Carbineer, Iron Mantlet) has its core sheets (1x
and HD, JSON and PNG: idle, walk, attack, hit, die) byte for byte as at b1349a3 (`git diff b1349a3` lists only `.x`
extras sheets and the damage bundles), so FACES' faces and every idle frame are as they were. In the unit scripts
`build()`, `_idle()`, the walk, the hit, the die and the attack poses are unchanged (an AST comparison against
b1349a3: only the pose clips' functions, their tables and `clips()` changed), so card stills rendered from today's
idle poses come out as before. The Carbineer's re-render for its Square (2026-12-24) keeps this: its core sheets are
byte for byte, and every extras frame but the five new `square` frames is pixel for pixel as in 6318554. The split of
the poses into their pose sheets (8bb7331) touches no core sheet: it re-files extras frames only, pixel for pixel.

## Survey (2026-12-23, orch-check b1349a3)

| Card | Clip | As installed | Drop 2 needs |
|---|---|---|---|
| Fusilier (and Toy Soldier) | `kneel_fire` | 11 frames, 790 ms, one shot: kneel, fire, reload, stand (the attack A until W2) | a stance the view holds while the unit is the Firing Line's front member |
| Fusilier (and Toy Soldier) | `square` | 2 frames, 460 + 460 ms loop: the bayonet levelled at chest height | the Square against cavalry |
| Cuirassier (and Parade Cuirassier) | `charge` | 8 frames, 560 ms loop, gait `rider` 150 lu/s | judged at game scale |
| Wall Gunner | `aim` | 2 frames, 920 ms loop | optional; judged at game scale |
| Voltigeurs | (none) | | optional `hop_back` for the Backstep |

Industrial (waits for the coordinator): `carbineer.x` `kneel_fire` (6 frames, 765 ms, one shot: the same mismatch as
the Fusilier's), `steam_golem.x` `charge` (8 frames, 560 ms), `iron_mantlet.x` `shield_lock` (4 frames, 800 ms loop),
`sapper.x` `burrow` (6 frames, 1000 ms) and `surface` (6 frames, 1500 ms); the Mammoth Matriarch has no `stomp_walk`.

## Decisions (the coordinator's, 2026-12-23)

1. **The kneel is a stance and a shot** (option 1). `kneel_fire` kneels in once (about 200 ms) and then holds a
   kneeling aim, breathing (`loopFrom`); the new `kneel_shot` has the attack's timing exactly and starts and ends in
   that aim, never rising. The atlas view plays `kneel_shot` instead of the attack while the stand pose is
   `kneel_fire` (the switch lives in `atlas.ts`, where clips are chosen, not in `signatureFeel.ts`, which AUDIO is
   editing). The Carbineer gets the same.
2. **The stronger Square:** a braced lunge with the bayonet angled up at a rider's chest, with a short brace-in before
   the held loop. It must still read as the Square at phone scale beside Fusiliers who are not in it.
3. **Flyers from the knee too:** aimed `kneel_shot` variants and `kneel_shot` in the aimed bases (a front rank that
   stands for every anti-air volley would be the blinking tell REVIEW 9 flagged on drop 1; item 44's rule stays kept),
   after the five Gunpowder clips are judged at game scale and only within the byte budget, with its bytes reported.
4. **Industrial** goes once Gunpowder's five clips are judged (REVIEW job 10 passed FACES' Industrial faces, so those
   sheets are final; their faces stay byte for byte).

The coordinator's, 2026-12-24:

5. **The Toy Soldier's pixel-check exception is approved** on drop 1's Woolly Tuskback precedent (below).
6. **The Carbineer's Square:** a line troop that forms a Square in the sim must show it. The same braced lunge as the
   Fusilier's in his own Industrial kit, with the same checks (bytes, timing, the atlas rules) and a test that a
   Carbineer in a Square never shows its guard.
7. **`stomp_walk` waits** for a view that plays it.

## Shared code changed by this track (every cross-track hunk)

The coordinator allowed these small changes (nobody else was in those files):

| File | Owner | Hunk |
|---|---|---|
| `art/blender/ageborn_art/pipeline.py` | art pipeline | `"kneel_shot"` added to `POSE_CLIPS` |
| `art/blender/gen_unit_manifest.mjs` | art pipeline | `'kneel_shot'` added to `POSE_CLIPS` and to `AIMED_BASES` |
| `src/visuals/test/unitSheets.test.ts` | visuals | `'kneel_shot'` added to `POSE_CLIPS` (`tests/integrity/poseClips.test.ts` keeps the three lists equal) |
| `art/blender/ageborn_art/aimdata.py` | AIM (item 44) | `"kneel_shot"` added to `ATTACKS`, so the kneeling shot and its aimed variants carry aim data |
| `src/visuals/adapters/atlasAim.ts` | AIM (item 44) | `'kneel_shot'` added to `AIMED_BASES` |
| `tests/integrity/aimData.test.ts` | AIM / CONTENT | `'kneel_shot'` added to `BASES`, and its header names it |
| `src/visuals/adapters/atlas.ts` | visuals (VIEW's poses) | the kneel and the Square's hits (below) |
| `src/visuals/test/poseClipsManifest.test.ts` | this track (drop 1) | a pose that shoots (the kneeling shot) may carry its aim data in the summary |
| `src/visuals/test/kneelShot.test.ts` | new, this track | the kneel's behaviour, the Square's hits, a Carbineer in a Square (its installed sheets), the one-shot poses' cut-in, the installed kneel and every line troop's installed stances |
| `art/blender/check_timing.mjs` | art pipeline (W0) | its aimed-variant pattern and its "aim keys on an attack" check accept `kneel_shot` |

The `atlas.ts` hunks, all on the visuals side:

- `KNEEL_STANCE`, `KNEEL_SHOT` and `isKneelShot` (the kneeling shot or one of its aimed variants); `isAttackAnim` counts
  `kneel_shot`, so the R5 timeline (the held aim stretching with the wind-up), the impact and the release apply.
- `kneels()`: the stand pose is `kneel_fire` and the sheet has loaded `kneel_fire` and `kneel_shot`.
- `play('attack')`: while the unit kneels, the shot is the kneeling shot, aimed like any shot (C2: its aimed clip
  drawn closest to the launch angle). A shot aimed up that the kneeling shot has no aimed clip for (a sheet without
  them) keeps its standing aimed clip, so it leaves along the drawn musket (item 44), and the kneel locks again after.
- `react()` and `braced()`: a kneeling unit, and (since 2026-12-24) a unit standing in its Square's brace, takes its
  hits as the reaction alone (push, tilt, squash, flash). The hit clip and its insert start from the standing guard,
  so they would stand the front member up every time it is shot, and stand a Square's member up into its guard at
  every blow of the charger it braces against (the brace then locked in again, yell and dust, every 1.5 s). A Square
  member walking on at the Square's slowed pace is not in its brace and shows the walk's hit pose as before.
- `RELOCK_STANCES` (`kneel_fire`, `square`) and `lockMs`: a stance whose lock is the move into it from the guard holds
  its lock's start while an action covers it and locks once that action ends; an action that starts from the guard (a
  standing shot, the Square's shots among them) makes it lock again after. The line forms while its members shoot, so
  without this the kneel-in played hidden under the shot in flight and the front member popped down when it ended;
  the Square braces in again after each of its shots. The kneeling shot does not re-lock the kneel (it ends kneeling).
  Drop 1's stances keep their behaviour (they are not in the set).
- `show()`: a kneeling shot that ends after the line broke dissolves back to the guard, as every pose swap does.
- `CUT_IN_POSES` (`burrow`, `surface`, `hop_back`): drop 2's one-shot poses that start their own motion cut straight
  in, as an attack does. The walk's dissolve showed a ghost of the last walk frame over them: a Sapper surfacing from
  its hidden walk underground stood up for about 100 ms before it burst out (seen at game scale on the `tunnel` scene).

### The drop-only pose sheets (2026-12-24): every cross-track hunk

The coordinator granted `atlas.ts`, `provider.ts`, `sheetBudget.ts`, `render/matchArt.ts` and `app/services.ts`
(`matchArt.ts` needed no change: the provider's memory plan knows the drop). Runtime commits: b1c9152, 9ed47e1, ef5dcde;
the art side: 8bb7331.

| File | Owner | Hunk |
|---|---|---|
| `src/visuals/adapters/atlas.ts` | visuals | `AtlasOptions.signatureDrop` and `poseSheets`; `PoseSheet`, `poseSheetUrl`; `SheetSet.poses`; `loadExtras` loads the pose sheets the drop owns after the extras sheet (an aimed pose clip no longer triggers the extras sheet); `fetchSheet` (HD, falling back to 1x), `mergeLoaded` (the merged sheet keeps every file's frame names, so a pose frame can name an extras frame), `trackExtras` (unloads, leases and the HD switch wait for pose loads), `wantPose` (first use); `unloadNow` forgets the pose loads; `createUnit` hands the view `wantPose`. The view: `AtlasUnitOptions.wantPose`, `hasPose` and `setPoses` ask for a missing pose's sheet once (`askedPoses`, cleared by `swapSheet`), `posesArrived` takes the pose once it merged |
| `src/visuals/provider.ts` | visuals | `ArtProviderOptions.signatureDrop`, the public `signatureDrop`, passed to the adapter with `poseSheets: poseSheetsFor`; the memory plan's `unitSheetBytes(source, this.signatureDrop)` |
| `src/visuals/sheetBudget.ts` | visuals (memory governor) | `unitSheetBytes(source, drop, tables)`: a sheet's pose sheets count for drops up to `drop` (none on live) |
| `src/visuals/manifest.units.ts` | visuals (this track's entries) | `SheetClipSummary.sheet`; `poseSheetsOf`, `buildPoseSheets`, `poseSheetsFor` |
| `src/visuals/unitSheetPixels.gen.ts`, `src/visuals/test/unitSheetPixels.test.ts` | visuals (memory governor) | the new `SIG_SHEET_PIXELS` table, generated with the unit table |
| `src/app/services.ts` | app | `ArtOptions.signatureDrop`; the real art factory passes it; `buildServices` gives every art provider the built content's drop (`LIVE_SIGNATURE_DROP`, a preview's drop, the live drop when a preview asks for a drop the build lacks, 0 on fake content) |
| `src/visuals/test/unitSheets.test.ts` | visuals | a pose sheet (`<slug>.sig<N>.x.json`) belongs to its core sheet as an extras sheet does |
| `tests/integrity/aimData.test.ts` | AIM / CONTENT | reads the pose sheets with the extras sheet (the kneeling shot's aim data) |
| `tests/integrity/damageBundles.test.ts` | DATA (W0) | reads the pose sheets with the extras sheet (the bundle keeps the poses' rows) |
| `art/blender/ageborn_art/pipeline.py` | art pipeline | the pack step files each pose into its pose sheet (`_check_reuse`: a pose frame may name a core or extras frame, never the other way round) |
| `art/blender/ageborn_art/look.py` | art pipeline (W0) | the colour rule reads the pose sheets; their pixels are reported with the poses, outside the +2% |
| `art/blender/ageborn_art/aimdata.py` | AIM (item 44) | the JSON-only aim rewrite covers the pose sheets |
| `art/blender/render_all.py` | art pipeline | install copies the pose sheets (and removes stale ones); skin parity compares them |
| `art/blender/anchors_only.py` | art pipeline (W0) | its self-check reads the pose sheets with the extras sheet |
| `art/blender/check_timing.mjs` | art pipeline (W0) | its aim checks read the pose sheets |
| `art/blender/gen_unit_manifest.mjs` | art pipeline | pose sheets in the summaries (`sheet`), in the skin pairs, and a pose left in an extras sheet fails the run |
| new: `art/blender/ageborn_art/pose_sheets.py`, `art/blender/split_pose_sheets.py`, `art/blender/pose_drops.gen.json`, `tests/integrity/poseDrops.test.ts`, `src/visuals/test/poseSheets.test.ts`, `src/app/test/artDrop.test.ts` | this track | the rule, the split tool, the owner table and the tests |
| `src/dev/sigfx/page.tsx` (follow-up, ae3f8b1) and new `src/dev/sigfx/test/artDrop.test.ts` | dev page (the coordinator's leave) | `sigfxArtOptions`: the page's provider gets `signatureDrop` (the newest drop, which its content carries) |
| `src/visuals/test/kneelShot.test.ts`, `src/visuals/test/poseClipsManifest.test.ts` | this track | read the installed poses from the pose sheets |

## Game scale (`?dev=1&sig=2`)

Judged on the sigfx page (the real art and battle view on drop 2's content) at 844 x 390 and 1280 x 720, DPR 2: the
scripted scenes `firingLine`, `square` and `backstep`, and two real-sim scenes added to the page's `REAL_SCENES` at
runtime by the capture script (`S/d2-art/judge.mjs`; nothing in the repository changes): `r.art2line`, four Fusiliers,
a Voltigeur squad and a Wall Gunner against Highlanders and a Corsair on `w1.gunpowder`, and `r.art2square`, four
Fusiliers against two charging Cuirassiers. Full frames at the beats and frame runs (every other 60 fps frame) cropped
around the unit, in `S/d2-art/judge/`.

- **Firing Line.** The real sim forms the line while its members shoot; the front member kneels in (the 110 ms pose
  dissolve over the drop, then the land) and holds its aim, its shots stay on the knee, and the hits it takes in the
  melee never stand it up. When the front member dies the next one kneels (`unformed` [1], then [2], [3]). In a
  crowded line the kneel reads as the front soldier a head lower with its musket level under the others', with the
  Firing Line pip over the group.
- **Square.** Four Fusiliers brace in with dust and hold a low lunge, the bayonets a row of diagonals at the charging
  horse: a hedge of bayonets, unlike the port-arms guard (the musket high and steep) and the sloped walk. A Firing
  Line that turns into a Square changes pose with the usual dissolve.
- **Backstep.** `hop_back` over the view's leap: the spring, the tuck in the air, the landing crouch, the Bonker left
  behind.
- **Cuirassier `charge`.** The sabre levelled at the point and the gallop read beside the walk (sword upright, trot),
  with the charge pip and VIEW's trail; unchanged.
- **Wall Gunner `aim`.** The wall gun levelled on its rest, as the attack's held aim; unchanged. Nothing in the view
  plays `aim` yet (the aimed shot is the attack's held wind-up with the reticle and the pip).

## Installs and proofs (against b1349a3)

Every install is followed by `S/d2-art/tools/keep_palette.py b1349a3 <age>/<slug> --redo <clips>` (the extras PNG
rewritten on the shipped palette: every shipped frame gets its shipped indices back, the new frames their nearest
colour) and proved with `S/d2-art/tools/same_frames.py` (the core sheets byte for byte; every shipped extras frame
pixel for pixel with its size, anchor and clip meta) and `S/d2-art/tools/damage_diff.py` (the damage bundle only gains
rows). `--redo` names the clips this job re-authors (their frames may change; every other one may not). These are
drop 1's tools (`S/sig-art/tools/`) with that one option added.

| Card | Sheet | Core | Shipped extras frames | Re-authored / new clips | Damage bundle | Checks |
|---|---|---|---|---|---|---|
| Voltigeurs | `gunpowder/voltigeurs.x` | byte for byte | all 70 kept | `hop_back` (6 frames, 350 ms) new | `hop_back` rows added | no failures (colour 8.95%, shipped `attack_b_up70_03`; team 18.8%, shipped) |
| Fusilier | `gunpowder/fusilier.x` | byte for byte | all 70 kept | `kneel_fire` (5 frames, 1080 ms loop, `loopFrom` 2), `square` (5 frames, 1140 ms loop, `loopFrom` 2) re-authored; `kneel_shot` (11 unique, 790 ms, frame 0 the stance's) and `kneel_shot_up45`/`_up70` (7 new frames each) new | the two re-authored clips' rows, the three new clips' rows | no failures (colour 8.59%, shipped core; 8.1% on a new frame; team 18.8%; HD pixels 0.999 of the reference) |
| Toy Soldier | `gunpowder/fusilier@toy_soldier.x` | byte for byte | all 70 kept | as the Fusilier | (a skin uses its unit's entry) | the +2% pixel check fails against its unit, as before this job (below); colour 1.39%, team 18.0%; parity with the unit clean |
| Carbineer | `industrial/carbineer.x` | byte for byte | all 76 kept | `kneel_fire` (4 frames, 760 ms loop, `loopFrom` 2: one new) re-authored; `kneel_shot` (all attack B's) and `kneel_shot_up45`/`_up70` (2 new frames each) new | re-authored and new rows only | no failures (colour 0.26%; team 19.1%; HD pixels 0.997) |
| Carbineer (2026-12-24) | `industrial/carbineer.x` | byte for byte | all 86 of 6318554 kept (`keep_palette.py 6318554`: the 76 shipped and the previous install's new ones) | `square` (5 frames, 1140 ms loop, `loopFrom` 2) new | `square` rows added | no failures (colour 1.45% RGBA, 0.14% encoded; team 19.1%; HD pixels 0.999) |
| Iron Mantlet | `industrial/iron_mantlet.x` | byte for byte | all 38 kept (the four held `shield_lock` frames among them) | `shield_lock` re-authored: three lock frames before the held loop (1060 ms, `loopFrom` 3) | `shield_lock` rows re-authored | no failures (colour 0.32%; team 36.9%; HD pixels 0.998) |

New frames are mapped to the shipped palette: at most 9-23/255 on any channel, on 4-16% of their pixels.
`check_timing.mjs` against b1349a3: every clip's timing unchanged except the four re-authored pose clips
(`fusilier.kneel_fire` 790 to 1080 ms, now a stance without an impact; `fusilier.square` 920 to 1140 ms;
`carbineer.kneel_fire` 765 to 760 ms, now a stance; `iron_mantlet.shield_lock` 800 to 1060 ms, its 800 ms hold
unchanged after the 260 ms lock); impact steps agree with `impactAt` everywhere and the aim data is well formed.
Against 6318554 after the Carbineer's Square: timing unchanged on all 168 units (the Square is a new clip).

**One recorded exception: the Toy Soldier's pixel check** (as drop 1's Woolly Tuskback). The pipeline checks a skin's
HD sheet pixels against its unit's reference sheet. The shipped Toy Soldier is already 3.85% over the shipped Fusilier
(his wind-up key), so any re-render of it fails the +2% check. This one is 0.4% under its own shipped sheet; its parity
with the unit is clean (IoU min 0.936) and every other check passes. Installed with the pipeline's own
`render_all.install` after the render. **Approved by the coordinator (2026-12-24)** on the Woolly Tuskback precedent;
recorded in `docs/decisions.md`.

### Bytes (against b1349a3)

| Sheet | PNG 1x | PNG HD | Decoded pixels 1x | Decoded pixels HD |
|---|---|---|---|---|
| `fusilier.x` | 205.4 to 270.3 KB (+64.9) | 573.0 to 813.0 KB (+240.0) | 0.88 to 1.18 M (+0.31 M) | 3.28 to 4.54 M (+1.26 M) |
| `fusilier@toy_soldier.x` | 210.5 to 291.9 KB (+81.4) | 591.8 to 845.3 KB (+253.4) | 0.91 to 1.25 M (+0.33 M) | 3.44 to 4.67 M (+1.23 M) |
| `voltigeurs.x` | 149.3 to 150.9 KB (+1.6) | 390.9 to 423.2 KB (+32.2) | 0.63 to 0.71 M (+0.09 M) | 2.35 to 2.62 M (+0.27 M) |
| `carbineer.x` (6318554) | 143.1 to 148.5 KB (+5.3) | 380.0 to 390.9 KB (+10.9) | 0.51 to 0.58 M (+0.07 M) | 1.91 to 2.12 M (+0.21 M) |
| `carbineer.x` with the Square | 143.1 to 178.0 KB (+34.9; the Square +29.6) | 380.0 to 496.4 KB (+116.4; the Square +105.5) | 0.51 to 0.65 M (+0.13 M; the Square +0.07 M) | 1.91 to 2.38 M (+0.47 M; the Square +0.26 M) |
| `iron_mantlet.x` | 72.7 to 76.1 KB (+3.5) | 203.1 to 199.0 KB (-4.1) | 0.28 to 0.31 M (+0.04 M) | 1.05 to 1.20 M (+0.15 M) |

Of the Fusilier's, the aimed kneeling shots alone are +65 KB (1x) and +157 KB (HD) of PNG and +0.24 M / +0.91 M
decoded pixels (about 1 MB and 3.65 MB RGBA); the Carbineer's cost little because they reuse attack B's aimed frames.
The +2% check budgets aimed and pose frames apart (audit 6.5): every sheet's other pixels stay within 1.02 of the
reference (0.997-1.002). No test caps an extras sheet's bytes; the memory governor plans with the regenerated table
(`unitSheetPixels.gen.ts`). The damage bundles: Gunpowder 44.8 to 45.8 KB gzip, Industrial 54.1 to 54.5 KB gzip, and
54.7 KB with the Carbineer's Square. The Carbineer's Square costs more than its kneel because none of its frames is
reused (the kneel and its shots are attack B's frames); it is the same five frames as the Fusilier's Square.

### Industrial at game scale

The same page and method (`S/d2-art/judge2.mjs`, `S/d2-art/judge2/`): the scripted `tunnel` and `firingLine` (its
middle member is a Carbineer) scenes, and two real-sim scenes on `w1.industrial`: `r.art2ind`, an Iron Mantlet before
three Carbineers against a charging Steam Golem and Coal Miners, and `r.art2cover`, two Iron Mantlets (a Shield Wall)
before a Carbineer against two Carbineers and a Bomb Bowler.

- **Carbineer.** The real sim forms the line (ids 2-4) and the front one kneels in and holds; under the wide hats the
  kneel reads at once (the front hat a head lower, the carbine level under the others'). The enemy's line kneels the
  same way. Its kneeling shot is attack B's kneeling shot, so its aim stays attack B's (-9.1 degrees drawn, as shipped).
- **Iron Mantlet.** The lock reads: the dip, the SLAM low behind the plate with the yell and the dust, the rebound
  into the held hunch, under the Shield Wall's pip. Before, the stance only sank a few pixels from the guard.
- **Steam Golem `charge`.** Kept: the hull pitched into the run, the plume blowing on every step, the pennant streaming,
  with the charge pip and VIEW's trail it reads against the upright walk.
- **Sapper `burrow` and `surface`.** Kept: the dig (kneel, claw, head down, curl into the hole) and the breakout
  (curled in the dirt, the burst, arms high, landing) read and fit `digMs` 1000 and `telegraphMs` 1500. The ghost
  of its hidden walk over the first surfacing frames is gone (`CUT_IN_POSES`).
- **Mammoth Matriarch `stomp_walk` (optional): not made.** Nothing plays it: Overrun's tell is the trampled troops'
  tumble and dust, and the view sets no move pose for an overrunning troop. It is worth a clip only once VIEW plays
  one; then a W1 re-render of her and the Frost Matriarch.
- **Carbineer `square` (2026-12-24).** Two looks were previewed side by side at game scale, four Carbineers in the
  Square beside two at port arms (`S/d2-art/strips/carb_sq_compare.png`). Hip-braced, the Fusilier's carriage, the
  short carbines hid behind the bodies and the group read as a crouch. Shouldered, the carbines stand out in a row of
  barrels aimed up past the brims. A carbine has no bayonet to present, so his hedge is the held aim: the cheek on the
  stock, about 32 degrees up at a rider's chest, in the Fusilier's lunge (the step, the plant with a yell and dust,
  the far boot driven back, the breathing hold). On the board (`evidence/ind3_board.png`) the Square sits a head
  lower than the port-arms guard (the carbine steep across the chest there), aims its barrels at a charging Steam
  Golem's chest, and reads as the Fusiliers' Square in another kit. In the real sim (`r.art2ind`, `S/d2-art/judge3/`,
  phone and desktop) the three Carbineers turn from the Firing Line into the Square at tick 148 under the Square pip
  and brace in with the dust. The Steam Golem is on top of them, so it is a crowded read, but they hold the brace
  through its blows (the hit flash shows on the braced pose), stand for their shots and brace in again after each, and
  their base pose stays the Square until it ends (tick 209, the page's log of base clips).

## Scores (rubric 1-5: SS, MAT, SHD, OUT, READ, MOT)

SS, MAT, SHD and OUT are the model's (a pose on the shipped rig changes none of them; judged on the new frames); READ
and MOT judge the clip at game scale (the boards, the strips and the sigfx captures). Before = b1349a3.

| Card | Clip | Before (mean) | After (mean) | Note |
|---|---|---|---|---|
| Fusilier (+ Toy Soldier) | `kneel_fire` | 3.8 3.7 3.7 3.8 2.0 2.5 (3.25): a one-shot shot the view looped as a stance | 3.8 3.7 3.7 3.8 4.0 3.8 (3.80) | kneel-in with a squash and dust, a level breathing aim; the front of a crowded line a head lower |
| Fusilier (+ Toy Soldier) | `kneel_shot` (+ aimed) | (none: the standing attack stood him up every shot) | 3.8 3.7 3.7 3.8 4.0 4.0 (3.83) | shot, kick, cloud and reload all on the knee; flyers from the knee, the cloud staying up |
| Fusilier (+ Toy Soldier) | `square` | 3.8 3.7 3.7 3.8 2.5 2.5 (3.33): a bayonet levelled at chest height, two frames | 3.8 3.7 3.7 3.8 4.0 3.8 (3.80) | a brace-in, then a low lunge, the bayonets a row of diagonals at the horse |
| Voltigeurs | `hop_back` | (none: the leap arc alone) | 3.7 3.7 3.7 3.8 3.8 3.8 (3.75) | spring, tuck, landing crouch over the view's leap |
| Carbineer | `kneel_fire`, `kneel_shot` (+ aimed) | 3.8 3.7 3.7 3.8 2.0 2.5 (3.25): a looped shot (its impact on the kick) | 3.8 3.7 3.7 3.8 4.0 3.8 (3.80) | attack B's kneel as a stance and a shot; the landing frame new |
| Iron Mantlet | `shield_lock` | 3.7 3.7 3.7 3.8 3.0 3.0 (3.48) | 3.7 3.7 3.7 3.8 3.8 4.0 (3.78) | the lock (dip, slam, rebound) before the shipped hold |
| Carbineer | `square` (2026-12-24) | (none: a Carbineer in a Square showed its guard) | 3.8 3.7 3.7 3.8 3.8 3.8 (3.77) | the Fusilier's brace-in and lunge, the carbine shouldered at the rider; braced through the hits it takes |
| Cuirassier, Wall Gunner, Steam Golem, Sapper | `charge`, `aim`, `charge`, `burrow`/`surface` | as shipped | unchanged | judged and kept |

## Tests and checks

- typecheck and eslint clean; `gen_unit_manifest.mjs --check` up to date; the sheet pixel table regenerated.
- `tests/integrity`, `src/visuals` and `src/render` (110 files, 5,010 tests; re-run on the final tree after the
  restart: 5,007 passed, 1 skipped): green apart from two failures that are not this track's:
  `tests/integrity/copyLint.test.ts` (eight content strings spell "Armoured"; this branch does not touch `src/i18n`
  or `src/content`) and `src/render/showcase/test/signature.test.ts` "the stagger reels a view that has one once"
  (the preview's stagger is called twice when the mapper also staggers; it fails the same with b1349a3's `atlas.ts`
  and `atlasAim.ts`).
  Under the machine's load (40+) some integrity files time out at their own limits; they pass alone.
- `check_timing.mjs`: as above (only the re-authored pose clips).
- The Carbineer's Square (2026-12-24), in `src/visuals/test/kneelShot.test.ts`: a Square member standing in its brace
  takes its hits as the reaction alone, and one walking on takes the walk's hit pose (it fails with the old rule: the
  hit clip on every blow); a Carbineer in a Square, on its installed sheets, never shows its guard (neither the idle
  nor the hit clip, nor a dissolve ghost of them) through ten seconds of shots at the Square's half rate, a shot at a
  flyer, a hit every 700 ms and the guard asked for between shots, and braces in again after each shot; every line
  troop of the latest drop (the Fusilier, the Carbineer) has the Square, the kneel and the kneeling shot in every
  installed extras sheet, its skins' included (both Carbineer tests failed before the install). typecheck and eslint
  clean; `gen_unit_manifest.mjs --check` up to date; the pixel table regenerated.
- The full run on the final tree (with `orch-check` 459fd75 merged): `tests/integrity`, `src/visuals` and
  `src/render`, 110 files, 5,014 passed and 1 skipped, no failures (round 8 fixed the two above).
- The drop-only pose sheets (2026-12-24): `src/visuals/test/poseSheets.test.ts` (a live battle loads the core and
  extras sheets only; an aimed pose clip is no reason to load the extras sheet; drop 2's content loads the drop-1 and
  drop-2 pose sheets after the extras sheet and never the unowned one, and a pose frame that names an extras frame
  resolves; HD with its fallback; a pose's first use loads its sheet and the view takes the pose; an adapter without
  pose sheets asks for none; a sheet that unloads lets go of its pose sheets and loads them again with it; summaries
  to pose sheets; the memory plan by drop; the provider's wiring), `src/app/test/artDrop.test.ts` (the provider gets
  the built content's drop: live, a preview's, a missing drop's fallback), `tests/integrity/poseDrops.test.ts` (the
  owner table follows the content; no extras sheet holds a pose and each pose sits in its drop's sheet) and the pose
  table in `unitSheetPixels.test.ts`. The tests that read installed poses read them from the pose sheets
  (`kneelShot`, `poseClipsManifest`, `unitSheets`, `aimData`, `damageBundles`; only where the frames live changed).
  `tests/integrity`, `src/visuals` and `src/render` after the split: 112 files, 5,025 passed and 1 skipped; three files
  timed out at the machine's load of 30 (`animator`, `hard-rules`, and `damageBundles` before it read the pose sheets)
  and pass alone. `src/app` passes (three sim-heavy files time out at that load and pass with longer timeouts).
  typecheck and eslint clean; `gen_unit_manifest.mjs --check` up to date; `check_timing.mjs` unchanged against HEAD
  (888 sheet files, aim data well formed on 850 clips, as before the split).

## Evidence (scratchpad `S/d2-art/`)

- `judge/` and `judge2/`: the sigfx captures, phone and desktop (full frames at the beats; `*-run*.png` frame runs).
- `evidence/gp_board.png`, `evidence/ind_board.png`, `evidence/ind2_board.png`: game-scale boards (1.83 px/lu, x2)
  of the Firing Line, the kneeling shots, the Square beside Fusiliers not in it, the Square against the charge, the
  hop, the Cuirassier and the Wall Gunner, the Carbineers' line and shots and the Iron Mantlet's lock.
- `evidence/strips/final_*.png`: game-scale strips of every new and re-authored clip from the installed sheets.
- `strips/`: the look-dev previews (including `fus_aim.png`, the -12 degree droop that led to the levelled aim, and
  `carb_sq_compare.png`, the Carbineer's Square hip-braced and shouldered).
- `evidence/ind3_board.png`: the Carbineer's Square at game scale (beside the guard, against a charging Steam Golem,
  beside the Fusiliers' Square); `judge3/`: the real-sim captures of it, phone and desktop.
- Drop-only pose sheets: `tools/split_proof.py` (the independent proof of the split), `e2e/` (the network proof spec,
  its config and `net_*.json` results; `mem_runs.sh` for memory.spec before and after), `logs/mem_*.log`, `judge4/`
  (drop-1 and drop-2 poses at game scale on the sigfx page, with the pose files it requested) and `judge4w/` (the drop-1
  charges with the pose sheets in).

## Drop-only pose sheets (2026-12-24)

The coordinator's requirement: frames that only a signature drop can play must cost live players nothing. Every pose
clip rode in its unit's extras sheet (`.x`), which live battles load for attack B and the aimed shots. The design went
to the coordinator first (estimate about 12 hours, no Blender) and was approved as designed, with three decisions: (a)
poses no drop owns yet go to `<slug>.sig.x` and load only on first use, and the split tool re-files them once a drop
claims them; (b) the damage bundles' 9.6 KB gzip of pose rows stays; (c) the gate is the content's drop number.

**How it works.**

1. *Which drop owns a pose:* `art/blender/pose_drops.gen.json`, written from the content by
   `tests/integrity/poseDrops.test.ts` (`UPDATE_POSE_DROPS=1`; stale fails): a unit's poses belong to the first drop
   whose content gives it a signature, skins follow their unit, and a per-clip list names a pose a later drop adds
   (the Mammoth Matriarch's `stomp_walk`: her riders are drop 1's, Overrun drop 2's).
2. *The files:* drop N's poses (and their aimed variants) in `<slug>.sig<N>.x.json/png` and `.x.hd`, next to the
   extras sheet; poses no drop owns in `<slug>.sig.x`. A pose sheet's meta names it (`poseSheet`, `drop`). A pose
   frame may name a core or extras frame (the Carbineer's kneel is attack B's frames); an extras or core frame never
   names a pose sheet's, and one pose sheet never names another's.
3. *The pipeline* files a render's poses itself (`ageborn_art/pose_sheets.py`, `pipeline.py`), and the tools that read
   extras sheets read the pose sheets too (install, look checks, skin parity, the aim rewrite, `anchors_only.py`,
   `check_timing.mjs`). `gen_unit_manifest.mjs` lists each pose with its `sheet` and fails on a pose left in an extras
   sheet. `art/blender/split_pose_sheets.py` files installed sheets without a render (and re-files them when a drop
   claims poses): each file is re-packed from the installed PNG's palette indices, so every frame keeps its pixels,
   proved before and after writing.
4. *The runtime:* the app gives the art provider the built content's drop (`LIVE_SIGNATURE_DROP` on live, the preview's
   drop on `?dev=1&sig=N`, 0 on fake content). A unit sheet's pose sheets owned by that drop or an earlier one load
   with its extras sheet and merge after it; any other pose sheet loads on a pose's first use (`hasPose`,
   `setPoses`: a dev page, a showcase), and the view takes the pose once it has merged. The memory governor counts a
   sheet's pose sheets only for drops the content carries. The atlas rules, their tests and `signatureFeel.ts` are
   unchanged.

**The split (8bb7331).** 38 installed sheets (units and skins) had poses: 18 now have a drop-1 pose sheet, 12 a drop-2
one, and 8 a `.sig.x` (Crystal Guard, Graviton Halberdier, Hover Tank, Barrier Trooper, Ghillie Sniper, Sandbag
Carrier, Tankette and its Tin Tankette). Three of them (Belly Bowman, Crossbowman, Ghillie Sniper) have an aim pose
made of attack frames only, so their pose sheet is a 1x1 placeholder that names those frames. Every frame, animation
and clip meta is unchanged: proved by the tool, and again by an independent script against HEAD
(`S/d2-art/tools/split_proof.py`: 76 sheet files re-filed, no difference). Core sheets are untouched.

**What live battles load now** on those 38 sheets (the extras sheets; a pose sheet never loads on live):

| | Before | After | Change |
|---|---|---|---|
| HD extras pixels | 87.10 M | 57.32 M | -29.78 M (-34%; about 119 MB RGBA over all 38, each only while its unit is held) |
| HD extras PNG | 13.1 MB | 8.6 MB | -4.5 MB |
| 1x extras pixels | 22.81 M | 15.07 M | -7.75 M (-34%) |
| 1x extras PNG | 4.8 MB | 3.2 MB | -1.6 MB |

The Fusilier's HD extras go from 4.54 to 2.44 M pixels (about 8.4 MB less RGBA while one is held), the Toy Soldier's
from 4.67 to 2.52 M, the Legion's from 1.96 to 0.55 M. Part of the saving is a denser pack (the split re-packs with
the detail standard's MaxRects packer); the frames are the same. A battle on a drop's content loads about what it
loaded before (the extras plus the pose sheets: HD 88.0 M pixels against 87.1 M, 12.9 MB PNG against 13.1 MB). All
figures against 68ab82c, the tree before the split.

**Proofs** (production builds of 68ab82c, before the split, and of 8bb7331, after it, served by `vite preview`; the dev
server for a drop's content; Chromium headless at DPR 2; scripts and results in `S/d2-art/e2e/`):

1. *A live battle requests no pose sheet.* The memory spec's first war (the mirror Standard War, your side skinned,
   fast-forwarded through the evolves to Industrial, age index 4) on the live build, with every request logged
   (`e2e/net.spec.ts`, `e2e/net_live.json`): 192 unit sheet files, 48 extras sheets, 23 of them of units that have pose
   sheets installed (Hoplite, Phalangite, Shield Bearer, War Chariot, Destrier Knight, Footman, Pikeman, Spear Hunter,
   Tuskback, Cuirassier, Fusilier, Carbineer, Iron Mantlet, Steam Golem and their skins), and **no pose sheet file**.
   The same war on drop 2's content (`?dev=1&sig=2`, `e2e/net_sig2.json`) loads those units' 22 pose sheets with them
   (54 files, drops 1 and 2, 1x and HD as the governor plans), and no `.sig.x`.
2. *memory.spec's DPR-2 wars on live, before and after* (peak decoded images; the unit sheets' HD share; the memory
   governor's plan; `logs/mem_*.log`):

   | War | Before (68ab82c) | After (8bb7331) |
   |---|---|---|
   | Standard War (mirror, your side skinned) | 448 MB peak; unit HD 309 MB; planned 16 HD (309 MB); 13 copy changes, 59 HD + 7 1x loads | **431 MB** peak; unit HD 298 MB; planned 13 HD (263 MB); 2 copy changes, 58 HD + 1 1x loads |
   | The test profile (every card owned) | 448 MB peak; 16 HD + 3 on 1x (273 MB planned); 45 copy changes, 62 HD + 26 1x loads | **445 MB** peak; all 16 in HD, none on 1x (317 MB planned); 41 copy changes, 62 HD + 25 1x loads |
   | Customize browsed, then a Standard War | 472 MB peak; unit HD 303 MB + 1x 10 MB; planned 14 HD (280 MB); 9 copy changes, 40 HD + 3 1x loads (its first two runs failed at the opening: one and three units drawn by their stand-ins before their sheets were in, at load 30) | 471 MB peak; unit HD 312 MB; planned 16 HD + 1 1x (292 MB); 4 copy changes, 40 HD + 1 1x loads |

   No war got worse: the mirror war's peak fell 17 MB and its plan 46 MB, with 2 copy changes instead of 13; in the
   test profile's war, where the budget binds, the same memory now holds every sheet in HD (before, three were held on
   their 1x copies); the Customize war is level (471 against 472 MB) with 4 copy changes instead of 9 and one 1x load
   instead of three. One run each on a machine at load 25 to 30.
3. *Drop 1 and drop 2 poses still play at game scale* (the sigfx page at phone size, `judge4/`; the page builds its own
   art provider without the content's drop, so every pose sheet loads on its first use there, and the page requested
   13 of them): the real sim's Shield Wall (`r.wall`, the Hide Shields' `shield_lock`), the Bronze Phalanx
   (`r.phalanx`: `shield_lock`, `spear_set`), the Knights against Footmen and Pikemen (`r.knight`: `pike_set`,
   `shield_lock`), the Legion's shell (`r.legion`: `walk_front`, `walk_roof`, `walk_side`, `hold_roof`), drop 2's Firing
   Line and Square (`r.art2line`, `r.art2square`: `kneel_fire`, `square`, and the Cuirassiers' `charge`) and the
   Industrial scene (`r.art2ind`: the Iron Mantlet's `shield_lock`, the Carbineers' `kneel_fire` and `square`, the Steam
   Golem's `charge`) all switch their troops' base clip to the pose (the page's log of base clips) and show it in the
   frame runs. Only a charge that starts before its sheet arrives can miss it on this page (the Knights' run-up in
   `r.knight`); in a battle the sheets load with the units, so a second pass with the sheets in (`judge4w/`, `--warm`)
   shows the drop-1 charges: the Destrier Knights' (`r.knight`), the War Chariots' (`r.chariot`) and the Tuskbacks'
   (`r.charge`, with the Spear Hunter's `spear_set`).

## Open

1. Closed: the Toy Soldier's pixel-check exception is approved (2026-12-24).
2. Closed: the Carbineer's `square` is made (2026-12-24, above).
3. `stomp_walk` waits for a view that plays it (the coordinator agreed).
4. VIEW: a Firing Line that turns into a Square changes pose with the 110 ms dissolve (kneel to the brace), as any
   pose swap; fine at game scale.
5. Closed: drop-only frames cost live players nothing (2026-12-24, section "Drop-only pose sheets").
6. When a drop claims the poses of a `.sig.x` sheet (Modern to Cosmic), regenerate the owner table and run
   `art/blender/split_pose_sheets.py`, then the generators: the sheets re-file without a render.
7. Closed (the coordinator's follow-up, ae3f8b1): the sigfx dev page passes its content's drop to its art provider
   (`sigfxArtOptions`), so the page preloads every pose sheet of its ages with the units' sheets (60 pose files on its
   preload) and a scene's first charge shows on the first pass: the Destrier Knights' at tick 43 in `r.knight` and the
   War Chariots' at tick 30 in `r.chariot` (`S/d2-art/judge4p/`). Test: `src/dev/sigfx/test/artDrop.test.ts`.
