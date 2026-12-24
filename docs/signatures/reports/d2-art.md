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
| `src/visuals/test/kneelShot.test.ts` | new, this track | the kneel's behaviour and the installed sheets |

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
