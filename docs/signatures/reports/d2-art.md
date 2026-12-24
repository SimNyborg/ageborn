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

## For FACES: no core sheet or idle frame changed

Every unit this job re-rendered (Voltigeurs, Fusilier, Toy Soldier, Carbineer, Iron Mantlet) has its core sheets (1x
and HD, JSON and PNG: idle, walk, attack, hit, die) byte for byte as at b1349a3 (`git diff b1349a3` lists only `.x`
extras sheets and the damage bundles), so FACES' faces and every idle frame are as they were. In the unit scripts
`build()`, `_idle()`, the walk, the hit, the die and the attack poses are unchanged (an AST comparison against
b1349a3: only the pose clips' functions, their tables and `clips()` changed), so card stills rendered from today's
idle poses come out as before.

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
| `src/visuals/adapters/atlas.ts` | visuals (VIEW's poses) | the kneel (below) |
| `src/visuals/test/poseClipsManifest.test.ts` | this track (drop 1) | a pose that shoots (the kneeling shot) may carry its aim data in the summary |
| `src/visuals/test/kneelShot.test.ts` | new, this track | the kneel's behaviour, the one-shot poses' cut-in and the installed sheets |
| `art/blender/check_timing.mjs` | art pipeline (W0) | its aimed-variant pattern and its "aim keys on an attack" check accept `kneel_shot` |

The `atlas.ts` hunks, all on the visuals side:

- `KNEEL_STANCE`, `KNEEL_SHOT` and `isKneelShot` (the kneeling shot or one of its aimed variants); `isAttackAnim` counts
  `kneel_shot`, so the R5 timeline (the held aim stretching with the wind-up), the impact and the release apply.
- `kneels()`: the stand pose is `kneel_fire` and the sheet has loaded `kneel_fire` and `kneel_shot`.
- `play('attack')`: while the unit kneels, the shot is the kneeling shot, aimed like any shot (C2: its aimed clip
  drawn closest to the launch angle). A shot aimed up that the kneeling shot has no aimed clip for (a sheet without
  them) keeps its standing aimed clip, so it leaves along the drawn musket (item 44), and the kneel locks again after.
- `react()`: a kneeling unit takes its hits as the reaction alone (push, tilt, squash, flash). The hit clip and its
  insert start from the standing guard, so they would stand the front member up every time it is shot.
- `RELOCK_STANCES` (`kneel_fire`, `square`) and `lockMs`: a stance whose lock is the move into it from the guard holds
  its lock's start while an action covers it and locks once that action ends; an action that starts from the guard (a
  standing shot, the Square's shot, a hit) makes it lock again after. The line forms while its members shoot, so
  without this the kneel-in played hidden under the shot in flight and the front member popped down when it ended;
  the Square braces in again after each of its shots. The kneeling shot does not re-lock the kneel (it ends kneeling).
  Drop 1's stances keep their behaviour (they are not in the set).
- `show()`: a kneeling shot that ends after the line broke dissolves back to the guard, as every pose swap does.
- `CUT_IN_POSES` (`burrow`, `surface`, `hop_back`): drop 2's one-shot poses that start their own motion cut straight
  in, as an attack does. The walk's dissolve showed a ghost of the last walk frame over them: a Sapper surfacing from
  its hidden walk underground stood up for about 100 ms before it burst out (seen at game scale on the `tunnel` scene).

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
| Iron Mantlet | `industrial/iron_mantlet.x` | byte for byte | all 38 kept (the four held `shield_lock` frames among them) | `shield_lock` re-authored: three lock frames before the held loop (1060 ms, `loopFrom` 3) | `shield_lock` rows re-authored | no failures (colour 0.32%; team 36.9%; HD pixels 0.998) |

New frames are mapped to the shipped palette: at most 9-23/255 on any channel, on 4-16% of their pixels.
`check_timing.mjs` against b1349a3: every clip's timing unchanged except the four re-authored pose clips
(`fusilier.kneel_fire` 790 to 1080 ms, now a stance without an impact; `fusilier.square` 920 to 1140 ms;
`carbineer.kneel_fire` 765 to 760 ms, now a stance; `iron_mantlet.shield_lock` 800 to 1060 ms, its 800 ms hold
unchanged after the 260 ms lock); impact steps agree with `impactAt` everywhere and the aim data is well formed.

**One recorded exception: the Toy Soldier's pixel check** (as drop 1's Woolly Tuskback). The pipeline checks a skin's
HD sheet pixels against its unit's reference sheet. The shipped Toy Soldier is already 3.85% over the shipped Fusilier
(his wind-up key), so any re-render of it fails the +2% check. This one is 0.4% under its own shipped sheet; its parity
with the unit is clean (IoU min 0.936) and every other check passes. Installed with the pipeline's own
`render_all.install` after the render. **Needs the coordinator's approval.**

### Bytes (against b1349a3)

| Sheet | PNG 1x | PNG HD | Decoded pixels 1x | Decoded pixels HD |
|---|---|---|---|---|
| `fusilier.x` | 205.4 to 270.3 KB (+64.9) | 573.0 to 813.0 KB (+240.0) | 0.88 to 1.18 M (+0.31 M) | 3.28 to 4.54 M (+1.26 M) |
| `fusilier@toy_soldier.x` | 210.5 to 291.9 KB (+81.4) | 591.8 to 845.3 KB (+253.4) | 0.91 to 1.25 M (+0.33 M) | 3.44 to 4.67 M (+1.23 M) |
| `voltigeurs.x` | 149.3 to 150.9 KB (+1.6) | 390.9 to 423.2 KB (+32.2) | 0.63 to 0.71 M (+0.09 M) | 2.35 to 2.62 M (+0.27 M) |
| `carbineer.x` | 143.1 to 148.5 KB (+5.3) | 380.0 to 390.9 KB (+10.9) | 0.51 to 0.58 M (+0.07 M) | 1.91 to 2.12 M (+0.21 M) |
| `iron_mantlet.x` | 72.7 to 76.1 KB (+3.5) | 203.1 to 199.0 KB (-4.1) | 0.28 to 0.31 M (+0.04 M) | 1.05 to 1.20 M (+0.15 M) |

Of the Fusilier's, the aimed kneeling shots alone are +65 KB (1x) and +157 KB (HD) of PNG and +0.24 M / +0.91 M
decoded pixels (about 1 MB and 3.65 MB RGBA); the Carbineer's cost little because they reuse attack B's aimed frames.
The +2% check budgets aimed and pose frames apart (audit 6.5): every sheet's other pixels stay within 1.02 of the
reference (0.997-1.002). No test caps an extras sheet's bytes; the memory governor plans with the regenerated table
(`unitSheetPixels.gen.ts`). The damage bundles: Gunpowder 44.8 to 45.8 KB gzip, Industrial 54.1 to 54.5 KB gzip.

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

## Evidence (scratchpad `S/d2-art/`)

- `judge/` and `judge2/`: the sigfx captures, phone and desktop (full frames at the beats; `*-run*.png` frame runs).
- `evidence/gp_board.png`, `evidence/ind_board.png`, `evidence/ind2_board.png`: game-scale boards (1.83 px/lu, x2)
  of the Firing Line, the kneeling shots, the Square beside Fusiliers not in it, the Square against the charge, the
  hop, the Cuirassier and the Wall Gunner, the Carbineers' line and shots and the Iron Mantlet's lock.
- `evidence/strips/final_*.png`: game-scale strips of every new and re-authored clip from the installed sheets.
- `strips/`: the look-dev previews (including `fus_aim.png`, the -12 degree droop that led to the levelled aim).

## Open

1. The Toy Soldier's pixel-check exception (above) needs approval.
2. **The Carbineer has no `square` clip.** In the real sim Carbineers form a Square against a charger
   (`r.art2ind`, tick 148) and the view falls back to their guard. A `square` for the Carbineer (or a rule that keeps
   the Firing Line's kneel) is for the coordinator to decide.
3. `stomp_walk` waits for a view that plays it.
4. VIEW: a Firing Line that turns into a Square changes pose with the 110 ms dissolve (kneel to the brace), as any
   pose swap; fine at game scale.
