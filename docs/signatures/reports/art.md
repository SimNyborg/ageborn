# Track SIG-ART, job 1: drop 1's pose clips and the Legion's model (report)

Brief: `docs/signatures/art-1.md`. Worktree `S/wt-sig-art` (branch `sig-art`, from main-ipy06f abbe8b5), ports
8203-8205, scratch `S/sig-art/`, lock tag SIG-ART. `AGEBORN_LOOK_REF=abbe8b5` for every render.

## State (kept current; read this first after a restart)

- 2026-12-08 21:20 UTC: read the brief, PLAN, DESIGN A18.17.6/.10, item 45 4.1/5.6, COMMON, the README sections,
  ai-tells (art). Survey done (below). Authoring the W1 `shield_lock` clips first.
- 21:50 UTC: all eight W1 clips authored in their unit scripts (WIP backup commit, no sheets installed yet);
  previews iterated for the three `shield_lock`s and the Spear Hunter. Blender is blocked by HD's `e2e` lock until
  about 22:30; then: previews of the Phalangite, Tuskback and War Chariot, then the full renders with `--install`
  (units with skins: `--skins`). The manifest registration (generator + `manifest.units.ts` + a test) is written and
  green, **uncommitted until the orchestrator approves the diff** (`S/sig-art/registration.diff`).
- 22:20 UTC: the Legion's model script `art/blender/units/legion.py` written (build, idle, walk, attacks A/B/C, hit,
  die, the formation clips in three roles, the portrait composer); a first full render (not installed) in
  `S/sig-art/legion_r/` passed its checks (colour rule worst 1.44%, team fill min 22.1%, no clipped frame). The art
  spike's first composite (`S/sig-art/evidence/legion_spike1.png`) did NOT yet read as a shell: the far-row roof
  slabs sat behind the near row's helmets. Fixed in the script (the near row crouches deeper with the crests hidden,
  the roof slab rides 8 lu above the raised hand); re-check pending (Blender waits on RUNTIME's `quiet` until 22:33).
- 22:55 UTC: **the Legion's art spike passes** (section "The Legion", below): composed the way SIG-VIEW's
  `shellLayout` stages a closed squad, the four read as one shell at phone size, on the condition that the view draws
  the near row's side member over its front member. The W1 full renders with `--install` are running one unit at a
  time (Hide Shield and Shield Bearer installed: core sheets byte for byte; in both extras sheets three existing
  `attack_b` frames re-render with a small shading drift, under investigation with a control render of the base
  revision, so nothing is committed yet).
- 23:05 UTC: the drift is the extras sheet's palette, not the render (section "Every shipped frame kept"); fixed by
  `keep_palette.py` after each install: Hide Shield, Shield Bearer, Hoplite (+ Marble), Spear Hunter installed with
  every shipped frame kept; the Phalangite rendering, then the Tuskback, War Chariot (with skins) and Belly Bowman.
  The shared diff for the registration and the Legion's install (`S/sig-art/shared_all.diff`) waits for the
  orchestrator. The Legion's front role now turns its scutum 45 degrees (was 70) so that it covers its own flank:
  the shell then holds whichever near member the view draws on top (re-check queued).
- 23:45 UTC: **W1 milestone committed** (83aee06) (seven cards and their three skins installed, every shipped frame kept,
  timing unchanged, tests green; scores below). The sheets carry their pose clips, but the manifest registration and
  the Legion's install wait for the orchestrator's approval of the shared diff, so the committed summaries do not name
  the poses yet. The Belly Bowman's optional `aim` and the Legion's render wait for HD's `e2e` lock (until about 00:16).
- 2026-12-09 00:15 UTC: the Belly Bowman's `aim` committed (7648e1c). The Legion rendered and installed in the worktree
  (no check failures; the crest now folds through the lock and the break); its evidence built. Then the container went
  down for about six days.
- 2026-12-15 09:10 UTC: resumed. On the orchestrator's instruction the shared changes (pose registration, the Legion's
  pipeline rows, the portrait hook) go into a WIP backup with the Legion's sheets; they were consistent (generator
  check, the pose, sheet and pixel tests, timing all green).

## Survey (2026-12-08)

- **W1 units have no pose clips yet** (tuskback, war_chariot, hide_shield, shield_bearer, hoplite, spear_hunter,
  phalangite, belly_bowman): their extras sheets hold `attack_b`/`attack_c` only. The War Chariot's script has no
  `charge`.
- **Skins re-render with their unit** (the skin sheet must list the unit's extras clips, `gen_unit_manifest.mjs`
  `skinProblems`): `tuskback@woolly_tuskback`, `war_chariot@sun_chariot`, `hoplite@marble_hoplite`.
- **W2 Medieval clips are installed** in the extras sheets: `pikeman.x` `pike_set` (760 ms loop), `footman.x`
  `shield_lock` (800 ms loop), `destrier_knight.x` `charge` (520 ms loop, gait `rider`, 150 lu/s), `crossbowman.x`
  `aim` (320 ms loop, reuses attack frames 3-4). Their skins (`footman@tin_can`, `destrier_knight@chess_knight`) carry
  them too.
- **No pose clip is registered in the manifest.** `gen_unit_manifest.mjs` keeps only `attack_b`, `attack_c`,
  `attack_alt` and the aimed variants from an extras sheet, so `unitSheets.gen.ts` and the `manifest.units.ts`
  entries do not list `shield_lock`, `pike_set`, `charge` or `aim` for any unit (W2-W4 alike).
- **Runtime notes for VIEW** (not this track's files): the atlas view plays a clip outside `LOOP_CLIPS` as a one-shot
  (`play()` forces `loop: false`), and loads an extras sheet only for `EXTRA_CLIPS` and aimed variants
  (`atlasMotion.EXTRA_CLIPS`); every drop-1 pose unit also has `attack_b` in its extras sheet, so the sheet loads and
  `mergeExtras` brings the pose frames in.

## The W1 clips (installed: see "W1 installs")

Every clip is a pose on the unit's existing rig, no new parts, in the extras sheet (`pipeline.POSE_CLIPS`).

| Card | Clip | What it shows | Unique frames | Steps (ms) |
|---|---|---|---|---|
| Hide Shield | `shield_lock` | dip (knees give, shield drawn in, axe cocked up), SLAM (shield driven onto the planted near foot, squash 0.9/1.1, dust and three impact lines), rebound, then a held brace: eyes over the rim, axe cocked over the shoulder, far leg back on the ball of its foot | 6 | 80 90 90 \| 220 180 220 180 |
| Shield Bearer | `shield_lock` | the same lock; the thureos is planted low (its foot near the ground), he crouches behind it with the pilos and eyes over the rim, the kopis cocked high behind | 6 | same |
| Hoplite | `shield_lock` | the same lock as the Phalanx front: the aspis planted, the spear swung from the ear down level over the rim (under the eyes), point a little down | 6 | same |
| Spear Hunter | `spear_set` | cocks the spear up, swings it down past level as he lunges (squash 0.94/1.06, a streak), then holds it level at shoulder height in both hands over the shield in front | 5 | 80 90 90 \| 220 180 220 180 |
| Phalangite | `spear_set` | lifts the sarissa to the port, lowers it in one stroke as he sets, then holds it level at chest height, braced wide | 5 | same |
| Tuskback | `charge` | a bounding gallop at 103 lu/s (the trot x 1.5), head down with the tusks levelled, ears pinned, tail up, dirt kicked back; gait meta `quad` | 8 | 8 x 65 |
| War Chariot | `charge` | the horse flat out at 121.9 lu/s (x 1.5), head stretched, the car bouncing a frame late with dirt off the wheels (22.5 degrees a frame, as the walk), the driver leaning in with the khopesh raised; gait meta `rider` | 8 | 8 x 48 |
| Belly Bowman | `aim` (optional) | attack A's HOLD and its squint-wobble partner, reused (no new pixels), like the Crossbowman's | 0 new | 160 160 |

**`loopFrom` (new clip meta, for VIEW).** The W1 `shield_lock` and `spear_set` clips start with a 260 ms lock that
plays once (steps 0-2), then loop the held part: `meta.ageborn.clips.<clip>.loopFrom = 3` (the first step of the
held loop), `loop: true`. The W2-W4 held poses have no `loopFrom` (they loop from step 0). The atlas view today plays
a clip outside `LOOP_CLIPS` as a one-shot and wraps a loop to step 0; to show these clips right it must loop pose
clips and wrap a `loopFrom` clip to that step (`t = intro + (t - intro) mod (duration - intro)`, intro = the steps
before `loopFrom`). A player that ignores `loopFrom` would replay the slam every 1.06 s. The charges are plain loops
with `gait`, `gaitSpeedLuPerS` and `cycleMs` like the Destrier Knight's (VIEW frame-locks them like the walk).

## W2 Medieval clips: verified

| Card | Clip | Installed | Read at game scale (`S/sig-art/evidence/w2_board.png`, strips `S/sig-art/w2/`) |
|---|---|---|---|
| Pikeman | `pike_set` (760 ms loop, 4 frames) | `medieval/pikeman.x` | down on the far knee, the pike set at a horse's chest: a new silhouette (the pike low and long), reads |
| Footman (and Tin Can) | `shield_lock` (800 ms loop, 4 frames) | `footman.x`, `footman@tin_can.x` | the kite shield raised to the eyes, the sword cocked back over the shoulder: reads |
| Destrier Knight (and Chess Knight) | `charge` (520 ms, gait `rider` 150 lu/s) | `destrier_knight.x`, `@chess_knight.x` | the lance couched level, a gathered gallop: reads (no dust in the clip; VIEW's `fx.momentum_trail` adds the trail) |
| Crossbowman | `aim` (320 ms loop, attack frames 3-4 reused) | `crossbowman.x` | the crossbow shouldered and held: reads |

All four were installed but **not registered** (see the survey); the registration change covers them.

## The Legion

### The art spike (item 45 5.6 point 9): passes

Four legionary sprites, closed and gathered, composed from the model's own outlined frames (`hold_<role>` step 0)
the way the battle view stages a closed squad in SIG-VIEW's `shellLayout` (`src/render/depth.ts` on `sig-view`,
commit 64fd6b8): the near row (front and side) and the far row (two roofs) 12 lu apart in depth, the far row drawn
behind; the sim's single-file spacing for small units (`(24 + 24) x spacingBp 0.3` = 14.4 lu) gathered up to 12 lu
toward the group's middle, which puts the near row's front member 9.6 lu ahead of the side member and the roofs 9.6
lu apart. Shown at game scale, at 32 px per legionary, as a silhouette, in both team colours, and pasted at the
capture's own scale (2.08 device px/lu, measured on the Hoplite) into a real 844 x 390 Bronze Age battle capture
beside the live Bronze infantry, with the same four open for comparison.

| Check | Result |
|---|---|
| Reads as one shell at phone size | yes: a compact block, a roof of team-coloured scuta over a wall of them, the helmets and eyes peeking between; the open squad (four crested soldiers) is unmistakably different |
| Silhouette (game scale and 32 px) | one solid block with the gladius's point as its only spike; no gaps between the members |
| Team colour, both presets | the roof and the wall carry it; team share of the closed shell 24.0% (needs 18%) |
| Colour rule | 3.39% (limit 10%) |
| 32 px strip | the Legion's rectangular scutum and banded steel separate it from the Hoplite (round aspis), the Shield Bearer (oval thureos) and the Phalangite (sarissa) |

**Conditions for the view (SIG-VIEW):**

1. In the near row, draw the side member(s) over the front member (a fraction of a lu nearer, or by role): drawn the
   other way the front member's bare flank (shoulder hoop, sword arm) covers part of the side member's scutum and the
   wall breaks up (`legion_spike3_variants.png`, V2). The model softens it (the front role's scutum now turns 45
   degrees, not 70, and covers more of his own flank: `legion_spike4_variants.png`), and SIG-VIEW's present tie-break
   (the higher id on top) probably already gives this order, since a squad's frontmost member is its first spawned.
2. Keep the far row 12-16 lu up the screen (the composite holds at 12, 14 and 16); the roof slabs then sit on the
   near row's helmets.
3. Members at the same sim x (the army's three-wide front stands side by side) would draw on top of each other:
   the gather alone cannot spread them. A closed squad needs about 10 lu between its members' drawn x.

**Evidence** (`S/sig-art/evidence/`): `legion_spike3.png` (game scale x2 blue/orange, silhouette, the open squad, 32
px strip, the Bronze infantry at 32 px, the numbers), `legion_spike3_variants.png` (the staging variants),
`legion_spike3_phone.png` and `legion_spike3_phone_css.png` (the phone capture at device and CSS size),
`legion_spike3_phone_css_x3.png` (a 3x crop); earlier rounds `legion_spike1.png` (failed: the roof hid behind the
helmets) and `legion_spike2.png`.

### The model (`art/blender/units/legion.py`)

The Bronze biped (`skeleton_v3`, `sandal_legs_v3` as caligae, no greaves), 68 lu, at the detail standard
(`DETAIL_STANDARD`, material kinds, the damage family `armoured`). Desaturated steel lorica in bands over a wine-plum
tunic and studded apron, a team scarf; a steel galea with a bronze brow band, cheek guards, neck guard and a team
crest; a tall curved scutum (team face, team-dark border bands, aged bronze rim and boss plate, a bronze boss, a cream
wing-and-thunderbolt emblem); a short gladius. Trackers: `gladiusTip`, and `shieldFront`, `shieldSide`, `shieldRoof`
at the boss (per frame, for VIEW's sparks and stuck arrows). Damage spots: the scutum's face, the galea, the lorica,
the hem.

| Clip | What it shows | Unique frames | Steps (ms) |
|---|---|---|---|
| idle | peeks over the rim, taps the gladius on the boss | 6 | 153 154 153 153 154 153 |
| walk | a march at 81.25 lu/s (the jog gait), the scutum on the near forearm swinging a frame late, the gladius low | 8 | the gait's |
| attack A | boss punch (burst at the boss, dust), the gladius cocked back over the shoulder, a level thrust past the rim | 11 | SMALL_MELEE |
| attack B | low stab: crouched behind the scutum, stabs under the rim | (extras) | A's timing |
| attack C | step and stab: steps in, the scutum high, stabs over the rim | (extras) | A's timing |
| hit | armoured: ducks behind the scutum, the galea clanks | 5 | HIT_MS |
| die | kneels, falls forward onto the scutum, the galea rolls away | 8 | DIE_MS |
| `hold_<role>` | the closed idle: grip shifts, a breath, the front member's helmet peeks over the rim | 3 a role | 220 200 220 200 180 180 |
| `lock_<role>` | 0.4 s: the dip (shared), the swing into the role, the SLAM (0.9 / 1.1 squash, dust except on the roof), the settle (the hold's first frame) | 2-3 a role | 120 80 100 100 |
| `walk_<role>` | the covered shuffle at 40.6 lu/s (the closed pace), feet planted most of the cycle, shields steady with a 1.4 lu bob | 6 a role | 720 ms cycle |
| `break_<role>` | 0.3 s: out of the role, the shield swung down and out with the gladius up (shared), the open guard (idle 0) | 1-2 a role | 100 100 100 |
| `glance_<role>` | a 2 lu shudder of the scutum alone (knocked back, a small rebound), no body flinch | 2 a role | 60 70 |

The portrait: the four in a tortoise, composed by the script (`legion.portrait`, called by `gen_portraits.py` for the
Legion) from its outlined formation frames, staged as the view stages them, the front member peeking.

The crest folds flat as a legionary ducks into the shell (the lock's dip), is hidden while closed (so the near row's
brushes never cover the roof) and springs back half up, then nearly full, as the shell breaks: no pop at either end.
The view's other clip names match SIG-VIEW's (`hold_`, `walk_`, `lock_`, `break_<role>`); the `glance_<role>` shudders
are there for a view that wants the shield to move under its glance effect (SIG-VIEW plays an effect today).

## Work log

### Every shipped frame kept: the extras sheet's palette

Each sheet ships as one 256-colour palette PNG quantised over the whole atlas (`sheet.build_atlas`). Adding the pose
frames to an extras sheet therefore re-quantises the frames already in it: after the Hide Shield's install, its
shipped `attack_b`/`attack_c` frames came back a few levels off (at most 24/255), although the render is unchanged
(checked: each shipped frame's old palette index maps to one new index, all but 1-5 pixels a frame). W2's pose pass
did the same (the Footman's 30 shipped extras frames all moved, at most 35/255). To keep this job's promise that
every existing frame stays byte for byte, each W1 install is followed by `S/sig-art/tools/keep_palette.py abbe8b5
<age>/<slug>`: it rewrites the installed extras PNG on the shipped sheet's palette, puts every shipped frame's own
indices back and maps only the new pose frames to their nearest palette colour (a visible change of at most 10-33
levels on a few pixels, invisible at game scale; the JSON is the pipeline's). `same_frames.py` then proves the core
sheets byte for byte and every shipped extras frame pixel for pixel, with its size, anchor and clip meta.

### W1 installs

| Unit | Installed | Core sheets | Shipped extras frames | Damage atlas | Checks (colour rule worst, team fill min) |
|---|---|---|---|---|---|
| Hide Shield | `stone/hide_shield.x` | byte for byte | all 20 kept | `shield_lock` rows added only | 1.14% (die_05, shipped), 24.7% (attack_c_04, shipped); no failures |
| Shield Bearer | `bronze/shield_bearer.x` | byte for byte | all 24 kept | `shield_lock` rows added only | 4.36% (attack_03, shipped), 19.8% (die_06, shipped); no failures |
| Hoplite (+ Marble Hoplite) | `bronze/hoplite.x`, `@marble_hoplite.x` | byte for byte | all 24 kept (each) | `shield_lock` rows added only | 8.9% (die_05, shipped), 31.6% (shield_lock_02); no failures |
| Spear Hunter | `stone/spear_hunter.x` | byte for byte | all 18 kept | `spear_set` rows added only | 2.18% (attack_02, shipped), 18.6% (attack_b_03, shipped); no failures |
| Phalangite | `bronze/phalangite.x` | byte for byte | all 20 kept | `spear_set` rows added only | 6.64% (attack_b_03, shipped), 19.9% (die_03, shipped); no failures |
| Tuskback (+ Woolly Tuskback) | `stone/tuskback.x`, `@woolly_tuskback.x` | byte for byte | all 18 kept (each) | `charge` rows added only | 0.04% (die_02), 18.5% (die_04, shipped); the skin: one exception, below |
| War Chariot (+ Sun Chariot) | `bronze/war_chariot.x`, `@sun_chariot.x` | byte for byte | all 24 kept (each) | `charge` rows added only | 4.41% (attack_b_02, shipped), 20.0% (die_05, shipped); the skin 5.6% and 19.5%, its pixels 1.018 x the unit's (limit 1.02); no failures |
| Belly Bowman | `bronze/belly_bowman.x` (JSON only: `aim` names attack A's frames 4-5 in the core sheet) | byte for byte | all 10 kept, both PNGs byte for byte | `aim` rows added only | 5.08% (attack_b_03, shipped), 23.9% (walk_07, shipped); no failures |

**One recorded exception: the Woolly Tuskback's pixel check.** The pipeline checks a skin's HD sheet pixels against
its unit's reference sheet (`SKIN_OF`), not against the skin's own. The shipped Woolly Tuskback (rendered 11-01) is
already 5.7% over the shipped Tuskback, so any re-render of it fails the +2% check, pose clip or not. With the charge
(budgeted apart like every pose) it comes to 4.5% over the Tuskback and 1.2% under its own shipped sheet; its frame
parity with the unit is clean and every other check passes (colour rule 0.04%, team fill 20.2%). The skin was installed
with the pipeline's own `render_all.install` after the render, every shipped frame kept; the orchestrator decides
whether the exception stands.

### Scores (rubric 1-5: SS, MAT, SHD, OUT, READ, MOT)

Before = abbe8b5, where a drop-1 event finds no clip and VIEW's code fallback plays (the guard held for a lock or a
set, the walk with a lean for a charge, the attack held for an aim); after = this branch. SS, MAT, SHD and OUT are the
model's (a pose on the shipped rig changes none of them; judged on the new frames); READ and MOT judge the clip, at
game scale on the boards (`w1_board.png`, x2) and in the strips.

| Card | Clip | Before: SS MAT SHD OUT READ MOT (mean) | After (mean) | Note |
|---|---|---|---|---|
| Hide Shield | `shield_lock` | 3.6 3.6 3.7 3.8 2.5 2.5 (3.28) | 3.6 3.6 3.7 3.8 4.0 4.0 (3.78) | the slam lands on the planted foot with dust and impact lines; the axe cocked over the rim reads as the threat behind the wall |
| Shield Bearer | `shield_lock` | 3.7 3.6 3.7 3.8 2.5 2.5 (3.30) | 3.7 3.6 3.7 3.8 4.0 4.0 (3.80) | the thureos planted low, the pilos and eyes over its rim, the kopis high behind: a different shape from the Hide Shield's |
| Hoplite (+ Marble) | `shield_lock` | 3.8 3.7 3.7 3.8 2.5 2.5 (3.33) | 3.8 3.7 3.7 3.8 4.2 4.0 (3.87) | the spear swung from the ear down level over the aspis: with the Phalangite behind, the phalanx reads at a glance |
| Spear Hunter | `spear_set` | 3.5 3.5 3.6 3.7 2.5 2.5 (3.22) | 3.5 3.5 3.6 3.7 3.8 3.8 (3.65) | cock, the drop with a streak, the hold level at the shoulder over the Hide Shield's rim |
| Phalangite | `spear_set` | 3.7 3.6 3.7 3.8 2.5 2.5 (3.30) | 3.7 3.6 3.7 3.8 4.2 3.8 (3.80) | the sarissa from the port down in one stroke to a long level line: the strongest new silhouette of the wave |
| Tuskback (+ Woolly) | `charge` | 3.8 3.7 3.7 3.7 3.0 2.5 (3.40) | 3.8 3.7 3.7 3.7 4.0 4.0 (3.82) | a bounding gallop at x1.5 the trot, head down, tusks levelled, ears pinned, dirt kicked back |
| War Chariot (+ Sun) | `charge` | 3.8 3.7 3.6 3.6 3.0 2.5 (3.37) | 3.8 3.7 3.6 3.6 4.0 4.0 (3.78) | the horse flat out, the car bouncing a frame late with dust off the wheels, the driver leaning in with the khopesh up |
| Belly Bowman | `aim` | 3.6 3.6 3.6 3.7 3.0 2.5 (3.33) | 3.6 3.6 3.6 3.7 3.5 3.0 (3.50) | the gastraphetes drawn and levelled, the squint wobble: a held aim instead of a frozen attack frame |

W1 mean 3.32 before, 3.75 after (the seven cards without the optional `aim`: 3.31 and 3.79); no item under 3 in SS,
MAT, SHD, OUT or READ.

## Evidence

All under `S/sig-art/` (not committed).

- W1 game-scale scene board (before and after: the Stone and Bronze Phalanx, the Shield Wall, the two charges):
  `evidence/w1_board.png` (spec `evidence/w1a.json`); per unit, idle and the new clip at HD x2:
  `evidence/strips/<unit>_<clip>.png` (the skins too).
- W2 verification board: `evidence/w2_board.png`, strips `w2/`.
- The Legion's spike: `evidence/legion_spike3*.png` (see "The Legion").
- Proof tools (`tools/`): `same_frames.py` (core sheets byte for byte, shipped extras frames pixel for pixel, clip meta
  and animations), `keep_palette.py` (the shipped palette back on an extras sheet), `damage_diff.py` (the damage
  atlases gain rows only), `scene.py`, `shell.py`, `phone_mock.py`, `frames.py`.
