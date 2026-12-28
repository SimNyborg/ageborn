READY FOR REVIEW f0db059a (R5-MARKS push C: the ten older-age marks onto the body, and N5)

# Cloud builder MOTION-B45: owner item 57, batches 4 and 5

Rares, Epics and Legendaries of Medieval and Gunpowder (batch 4) and Industrial and Modern (batch 5) on the motion
library v2: idle (C4), hit (C3) and death (C1, C2, C10, C11, C12), the C5 beat where the weapon family fits, and a
rendered `ready` loop (C6) for the melee troops. One push per age, Medieval first.

## R5-MARKS push C: the ten older-age marks off the body, and N5

The ten troops of the p3-marks.md "FOLLOW-UP (S2)" list (mark roots 1.5 to 15 lu off the body), N5 (the Amazon
Rider's crest at 1.5 lu) and one more I found on the same sweep, the Belly Bowman's crest at 2.1 lu. Spots only: marks are empties, so no sheet is re-rendered and no
pixel changes. Measured with `seat4.py` from the handoff over all six ages, a root's largest gap over every clip and
frame before and after:

| Troop | Mark | Before | After | Where it sits now |
|---|---|---|---|---|
| Scorpion | motion | 15.4 | 0.0 | on the front bow arm's tip (`TIPS["f"]`), not in the air above it |
| Scorpion | crest | 6.1 | 0.0 | on the housing frame |
| Bulldozer | crest | 9.9 | 0.0 | the back of the driver's seat (`mark_spot_at`, free piece) |
| Siege Belfry | crest, motion | 8.8, 8.9 | 0.0, 0.0 | the front planks under the parapet (see below) |
| Minotaur | motion | 5.8 | 0.0 | on the head, a little further forward and lower |
| Lindworm | crest | 5.0 | 0.0 | on the neck crest |
| Boulder Hurler | motion | 3.9 | 0.5 | on the head |
| Behemoth Tank | crest | 3.4 | 0.0 | on the turret (free piece) |
| Grand Marshal | crest | 3.4 | 0.0 | on the horse's head |
| Herbalist | crest, motion | 1.8, 2.8 | 0.0, 0.0 | on the head |
| Belly Bowman | crest | 2.1 | 0.0 | on the torso |
| Tankette | crest | 1.9 | 0.0 | on the hull (free piece) |
| Amazon Rider (N5) | crest | 1.5 | 0.0 | on the horse's head |

After the change no root in Stone to Modern is more than 1.4 lu off its body, except the Bronze Colossus's motion
ribbons on two die frames at 1.53 lu (unchanged, not on the list). Moving its point along the blade brings that down
(93 lu: 1.14), but then the ribbons hide behind the body in idle and walk and fail the 70 % visibility floor, so I kept it.

**Visibility.** The first try at the Siege Belfry put the spots at (18, 104) and (14, 103), right behind the crew's
helmets: seated, but covered in most frames (crest 36 %, motion 0 %). On the front planks just under the crew, at
(20, 94) and (16, 93), both are seated and seen in every idle and walk frame. The Minotaur's first point (-6, -4, 58)
was covered by the horns in idle (56 %). (-7, -4, 62) has a 0 lu gap and is seen in 88 % of idle and walk frames. The
Belfry's docstring says where the marks sit now. The Bronze review's earlier S2 asked for the Minotaur's ribbons to stay off the face. At the new
point they hang from the crown and the back of the head in walk and through the attack, and never cross the eyes or the
muzzle (`r5c-minotaur-ribbons-attack.jpg`, L10, game scale, zoomed).

**Checks.** `anchors_only --marks --bundles` for the twelve, then seat4 over the six ages (above). levelMarksAges and
levelMarksStale: 87 passed. Before this final push: typecheck 0, `npm run lint` clean, the whole vitest suite 619
files, 11,929 passed, 3 skipped, and `npm run build` rc 0. The damage bundles are unchanged. Clip meta, timing and
sheets are unchanged, because no sheet was re-rendered.

**Game scale** (`r5c-marks-L10-phone.jpg`, `r5c-marks-L10-desktop.jpg`: the `r5c_*` scenarios at L10 with
`LEVEL_MARKS_LIVE` flipped locally and put back): Bronze (Scorpion, Minotaur, Amazon Rider, Belly Bowman), Medieval
(Siege Belfry, Lindworm), Modern (Bulldozer, Tankette, Behemoth), Stone (Boulder Hurler, Herbalist) and Gunpowder
(Grand Marshal). Every mark reads as worn by its troop: the foliage on the Bulldozer's seat back and the Behemoth's
turret, the bear paw and mantling on the Belfry's planks. None floats.

**AI-tells pass.** A mark hanging in the air beside a troop read as a sticker laid over the art. Now each one sits on
a part that would plausibly carry it: a seat back, a turret, a neck crest or a bow tip. No new names or strings.

## R5-MARKS push B: the R5 death notes, Stone to Modern

The R5 review's death notes on the Stone to Modern troops. Only unit scripts changed; no library edit.

**Soft landing dust.** All 121 baked die `ground_dust` calls in 99 Stone to Modern scripts now pass `soft=True`, the
heap motion-lib push 20 added (three or four puffs of clearly different sizes, lit tops, a light rim). The old row of equal
beads read as eggs. The new heap is a little smaller: a size of 14 lu or more drops to 78 % with 4 puffs, and
smaller ones lose half a lu (or 20 % above 10 lu) with 3 puffs. The spread drops to 1.2 to 1.6, so the heap stays under
the body and does not run along the ground. This covers the batch 4 and 5 deaths, the Commons and also the Stone and
Bronze Rares, which used the same call. The Alchemist's green landing puff (a hand-written dust overlay, not
`ground_dust`) gets the same treatment. Attack and walk dust was left alone because it is not a landing.

**Bulldozer: a wreck, not a parked dozer.** From the rock (pose 5) the base death's unused `wreck` smoke part curls out
of the hood and keeps rising and spreading to the end (scale 0.55, 0.9, 1.2, drifting back as it rises). The hull
settles nose-down onto its dug-in blade with the springs sagging (pitch -1.6 and -2.4, drop 0.03 and 0.04), and the
driver folds over the levers with his arm hanging (slump r -46, head -30, arm 30). Nobody bails. The die clip's
`bladeTip` anchor follows the sag on the last two frames (under 1 lu).

**Friar.** Poses 4 to 7 sit 3 lu lower (`DIE_OVER`, passed to `biped`, `land_x` and `die_clip`). On the sheet the
last frame's hem went from 3 px above the feet line to 1 px below it (HD: -6 to +1), the same as the Drummer Boy and
the Aulos Piper on the same death. The muzzle anchor moved down 2.9 lu on those frames.

**Combat Medic.** The helmet tips in the screen plane as it comes off (`rz` 0, 14, 32, 48, 38, 12, 0, 0). On this
death facing the viewer, `rx` did nothing visible; `rz` does.

**fallFromStep.** `c.extra["fallFromStep"] = 2` after `D3.die_clip` in drum_shaman, drummer_boy and aulos_piper, and
also in friar, flare_spotter and radio_operator: these six are every d3.rock troop, and motion-lib.md asks for it "on
every die clip where you know the fall step". The d3.rock row in `timing_tables.json` is untouched.

**Renders.** 101 units re-rendered with `--v3 --install` (skins included), all rc=0. `hdSheetPxVsRef` is 1.02 or less
on every unit. One `clippedFrames` entry: the Herald's `die_05`. That frame is unchanged (1 px differs from HEAD; this
push only touches its frame-6 dust) and touched the canvas bottom before too, so the clipping predates this push.
I did not fix it here. Signature sheets that the installs touched are restored from HEAD, so the `sig3` sheets are
byte-identical to main.

**Contract sweep against HEAD.** 62 changed sheet JSONs: 0 differences in the clip meta of any clip outside die, in
animations or in the top-level meta. The 7 changed die metas are exactly the ones above. `check_timing`: timing
unchanged on 168 units, impact steps agree with impactAt in 900 sheets. Pixels: of 3,768 frames outside die, 41 differ
from HEAD by more than 40 px. Nothing in their scripts changed for those clips, and they are spread across units this push
did not touch apart from the dust (Panda Paladin's idle, walk and attack, Aulos Piper, Pikeman, Trench Mortar). So I
read them as render variance between runs. The largest is the Bulldozer's `attack_07` (245 px): the impact burst's six
rays sit around the same centre turned by a few degrees. They have the same length, count and position and read the same
at game scale.

**Checks.** typecheck 0, eslint clean, vitest src/visuals and tests/integrity 98 files, 4,463 passed, 1 skipped
(levelMarksStale, the damage bundle tests and the regenerated `unitSheetPixels.gen.ts` included). `anchors_only
--marks --bundles` 101 of 101. `gen_unit_manifest` 168 unit sheets and 35 skin sheets. `pack_portrait_previews --check`
matches.

**Game scale** (`tools/art/scenarios/motion-b45.json`, the new `r5_*` scenarios; evidence in
`docs/art-round/motion-b45/r5b-*`):
- Bulldozer (`r5b-bulldozer-death-*`): alone against a Behemoth with a Rifleman behind it, so nothing covers the death.
  It rears, sags forward, the smoke rises from the hood and the driver slumps before the fade. It reads as a dead
  machine at both window sizes.
- Friar (`r5b-friar-death-*`): the heap shows under the landing for two frames and the body rests on the ground line
  next to the Herald and the Warhammer Sergeant.
- Ursa Paladin (`r5b-ursa-death-*`): the bear goes down with the soft heap under it next to the Pikeman.
- `r5b-death-frames-before-after.jpg`: the changed die frames on the sheet, before on top and after below, with the
  feet line in red.
- Stone battle at L7 and L10 with `LEVEL_MARKS_LIVE` flipped locally and put back (`r5b-stone-L*-marks-*`): silver
  chevrons at L7, gold at L10, and the crests sit on their bodies. The switch is not in the commit.

**AI-tells pass.** The heap replaces a pattern that read as generated: equal spheres in a row. The new puffs differ in size
and sit in a low pile like dust kicked up by one body. The Bulldozer's end now says what happened to it, so it is no
longer a generic parked-vehicle pose. The new strings are in docs only. No placeholder, no generator residue and no new
names.

## R5-MARKS push A: N1, the pose sheets join the level-mark staleness hash

Merged origin/main-ipy06f (423ee6eb, a fast-forward) first.

- `art/blender/ageborn_art/levelmarks.py`: `sheet_hash` now hashes, in order, `<slug>.json`, `<slug>.x.json` when
  present, then the 1x pose sheets `<slug>.sig*.x.json` sorted by file name (`sheet_files`, regex
  `^<slug>\.sig[0-9]*\.x\.json$`). HD twins (`.x.hd.json`) and skin pose sheets (`<slug>@<skin>.sig*`) stay out: the
  probe reads neither. Callers are unchanged (`merge_entries` still stamps through `sheet_hash`).
- `tests/integrity/levelMarksStale.test.ts`: mirrors the same file list and order, plus a self-test that hashes a
  mutated in-memory copy of `cosmic/void_skimmer.sig.x.json` and expects the hash to change.
- Restamp: `anchors_only.py --marks` for the 35 units that own a 1x pose sheet, across all eight ages (the units
  without one keep their hash, since their file list did not change). Spots and clip data are byte-identical for 32
  of them; only their `sheet` changed. Three were really stale, which is the gap N1 closes: ART-3's drop-only pose
  clips had never been measured, so the Moonlings' `hop_back`, the Star Fighter's `strafe` (Cosmic) and the Particle
  Cannon's `aim` (Future) had no marks. They have them now; every other clip of the three is unchanged. No damage
  bundle, sheet or script changed.
- Proof the guard catches a pose edit: shifting one frame rect in `void_skimmer.sig.x.json` by 1 px turns
  levelMarksStale red ("void_skimmer: sheet changed since its marks were measured (bd34df53c6b0975f ->
  112b8714feba21d9)"), and green again once restored. Main's test with the same mutation and main's Cosmic bundle
  stays green on Cosmic.

Checks: typecheck 0; eslint clean on the test; `npx vitest run src/visuals tests/integrity` 98 files, 4463 pass, 1
skipped. No Playwright review: nothing visible changed (marks stay behind `LEVEL_MARKS_LIVE`, and the three new clip
entries only add marks where none were). AI-tells pass: no strings, names or visuals touched.

Future and Cosmic are motion-lib's from here on; pushes B and C stay in Stone to Modern.

## Push 6: the last two batch 2 deferrals (Modern Radio Operator and Combat Medic)

MOTION-LIB's Modern march is merged on main-ipy06f (push 14, PASS). It keeps both troops on the jog on purpose, so their
walks are untouched here too (`walk`, `attack*` and `aim` compared against HEAD: no sequence or meta differs).

| Troop | Idle / hit | Death (C10) | Ready (C6) | Look gate |
|---|---|---|---|---|
| Radio Operator | idle.small: talks into the handset, nodding along, then listens head cocked and eyes up, and laughs at the answer; hit light, the handset kept at his ear | `d3.rock`: totters back, sits down hard (dust), rolls back onto the big radio set boots up, rocks forward and settles reclined against it; the handset drops onto its cord, the antenna whips up on the roll and flops | no (support) | 1.016 |
| Combat Medic | idle.small: rummages in the satchel, then glances to the front; hit light, the helmet lifts | `d1.reel`: spun round on his heels, he staggers a half turn and drops on his side (dust); the helmet pops up off his head on the spin and tips back behind it | no (support) | 0.971 |

**C10.** Modern had stagger, rock and reel left. The Radio Operator takes rock because the radio set on his back is
what he rolls onto; the Combat Medic takes reel, the heavier version of his old fling and spin. Every Modern troop now
has its own death family (the three vehicles share the `vehicle` table but each has its own poses, as REV-MOTION asked
for the Bulldozer).

**Reworked before render.** The Radio Operator's antenna dipped below the ground line on the roll (pose 5); it now
whips up instead. The Medic's helmet first spun over his face on the turn, which read as a faceless head; it now lifts
clear and tips back.

**Checks:** both look gates pass with no clipped frames, `anchors_only` 2 of 2 (check and `--marks --bundles`),
`check_timing` unchanged, `pack_portrait_previews.py --check`, typecheck 0, lint 0, `vitest src/visuals
tests/integrity` (94 files), then the whole vitest suite and `npm run build` (see below). Playwright:
`b45_modern_support_phone` and `_desktop` (844x390 and 1280x720; both sides' Radio Operator, Combat Medic and
Rifleman, the idles at game scale). No sig files were touched. AI tells pass: each death uses the troop's own kit
(the radio set and antenna, the helmet and satchel). Evidence: `docs/art-round/motion-b45/support_death_board.jpg`.

**Merge for push 5's landing** (REV-MOTION push 5 PASS note): main-ipy06f (7473cfb4) merged in bde41d05. In
`sticky_bomber.py` both are kept: my hit, `d1.blast` death and ready loop, and ART-3's `detonate` clip. The Modern marks
and damage bundles (all 20 units) and both generated tables were rebuilt on the merged tree; `sticky_bomber.sig3.x.*`
is byte-identical to main and its `detonate` row (690 ms, sig3) is unchanged. After the merge: check_timing passes,
typecheck 0, lint 0, the whole vitest suite (600 files, 11599 pass, 3 skipped) and `npm run build`.

Batches 4 and 5 are now complete: every Rare, Epic and Legendary of Medieval, Gunpowder, Industrial and Modern is done.

## Push 5: push 4's FIX, push 3's nits and the batch 2 deferrals (Gunpowder and Industrial)

### Answers to push 4 (FIX) and push 3's nits

- **FIX 1, the Bulldozer.** It no longer shares the Behemoth's ending. On its own kit now: struck, the blade drops and
  bites into the ground with a wave of dirt, the dozer pitches over the blade and its rear rears up about 20 degrees
  and hangs, the driver thrown against his levers; the rear drops back hard (contact, dust under the tracks), rocks
  once, the stack coughs one last puff on the step after and dies, and the driver slumps over the levers. No smoke
  cloud, no snapped track, nobody bails. The dust is on the blade's bite (pose 1) and the contact (pose 4), none on the
  held last pose. Still the `vehicle` table at tempo 1.3.
- **Push 4 nit 2, the Mortar Team.** The mate is now a full beat behind the gunner: he bounces up as the gunner folds
  over the tube, then folds himself on the last step.
- **Push 3 nit 1, the Land Dreadnought.** It used to hang nose down with its tail in the air and never settle. Now the
  blast heaves it up on its nose, the snapped track runs off the front, and the hull drops back down hard onto the
  bare side (contact on pose 4, a squash), rebounds a touch and settles low, nose down and listing about 9 degrees
  toward the viewer. Its smoke and the bailing gunners stay. Its steps and 1100 ms are unchanged (it is not on a v2
  table).
- **Push 3 nit 2, the Sapper.** The blast is a sooty orange burst with a ring of soot inside it, so it reads apart from
  the Spark Scientist's white spark.

### The batch 2 deferrals

MOTION-LIB's batch 2 marches for Gunpowder and Industrial are merged on main-ipy06f, so the six troops the brief held
back are done here, last. None of them marches in batch 2 for its walk, so walks are untouched (`walk`, `attack*` and
`aim` compared frame by frame against HEAD: no sequence or meta differs, render noise only).

| Troop | Idle / hit | Death (C10) | Ready (C6) | Look gate |
|---|---|---|---|---|
| Field Surgeon | idle.small: pushes his spectacles up, then peers over them down the line; hit light | `d1.reel`: reels round on his heels, the bag swinging out, drops on his side, spectacles skewed | no (support) | 0.996 |
| Coehorn Crew | idle.medium: the gunner peers at the range, the mate blows on the match; hit light | `d1.blast` timing, two men: the charge cooks off in the bed, both pop up, land on their seats and keel over | no (ranged) | 0.990 |
| Wall Gunner | idle.small: checks the pan, then settles the long gun on his shoulder; hit light | `d1.fell`: the gun's weight takes him over, rigid, his boots skidding out; slaps down with the gun across him | no (ranged) | 1.016 |
| Flare Spotter | idle.small: binoculars up and held, then lowered while he scans; hit light | `d3.rock`: totters back, sits hard, rolls onto his shoulders boots up, rocks forward and settles reclined | no (ranged) | 0.975 |
| Steam Driller | idle.small: revs the drill (a puff from the vent), then checks the gauge; hit light | `d1.reel`: the drill's torque spins him round, he sways and goes over on his side, the drill still in his hands | yes: the drill levelled low, bouncing in his guard | 0.961 |
| Bandmaster | idle.small: beats time with the baton, two beats a breath; hit light | `heavy.m` timing with his own poses: puffs up affronted, kneels a beat, topples onto his round belly, bounces once | no (support) | 0.963 |

**C10.** Gunpowder had blast, reel and fell left, one each for the three. Industrial had only rock and reel left for
three troops (the Trench Mortar already runs on the heap's timing). The Flare Spotter takes rock and the Steam Driller
reel (the drill's torque turning him is the reason). The round Bandmaster goes on `heavy.m`'s timing, which no other
Industrial troop uses: its held kneel and slow settle suit his weight, and the belly flop with a bounce is a pose no
one else in the age has. No two Industrial or Gunpowder troops share a death family now.

**Dropped idea.** The Flare Spotter was first to fire a last flare skyward as he fell; at game scale the flash sat on
his face, so it is gone.

**Checks** (rerun on all ten after the fixes)**:** `anchors_only` 10 of 10 (check and `--marks --bundles`), `check_timing` ("timing unchanged against HEAD
(168 units) ... 1172 clips follow the v2 timing tables"), `pack_portrait_previews.py --check`, typecheck 0, lint 0,
the whole vitest suite (590 files, 11535 pass, 3 skipped) and `npm run build`. Playwright: `b45_late_gunpowder_*`
and `b45_late_industrial_*` at 844x390 and 1280x720 (the Steam Drillers meet in melee and fall in their own reel), and `b45_modern_*` again after the
Bulldozer and Mortar Team fixes.
The Wall Gunner's `sig2.x` files, touched by its install, were restored from HEAD. AI tells pass: each death comes
from the troop's own kit (bag and spectacles, mortar bed, long gun, binoculars, drill and vent, belly and cornet).
Evidence: `docs/art-round/motion-b45/late_death_board.jpg`, `late_battle_phone.jpg`.

**The four fixes** (push 4 FIX 1 and nit 2, push 3's two nits) were rendered after the six above and went through
the same gates: Bulldozer 1.004, Mortar Team 1.000, Land Dreadnought 1.000, Sapper 1.000; `walk`, `attack*` and `aim`
show no sequence or meta difference against HEAD. Two first tries failed a gate and were reworked: the Mortar Team's
upright mate on pose 6 widened its sheet to 1.032 (he now starts to fold there), and the Land Dreadnought's nose and
loose track dipped below the ground line, where the canvas clipped them and `anchors_only` flagged the silhouette box
(5.3 lu); the hull now settles on its belly and the track lies on the ground. The Sapper's `sig2.x` files, touched by
its install, were restored from HEAD. Evidence: `docs/art-round/motion-b45/fixes_death_board.jpg`.

**After the merge.** main-ipy06f's `public/art/damage/modern.json` and `marks/modern.json` held stale entries for the
push 4 troops (the bundle test failed on the Bulldog Sergeant's clip list), so all 20 Modern units were rebuilt from
the installed sheets in 43bc2955. Typecheck, lint and `vitest src/visuals tests/integrity` (94 files) pass after it.

**Still open.** The Modern Radio Operator and Combat Medic wait for MOTION-LIB's Modern march; stagger, rock and reel
are free for them in Modern (the Mortar Team took sag in push 4).

## Push 4: Modern (batch 5b)

Feedback file on main-ipy06f before this push: no review of push 3 yet; main-ipy06f (d3-art push 5) is merged in, no
conflicts.

| Troop | Idle / hit | Death (C10: no two alike) | Ready (C6) | Look gate |
|---|---|---|---|---|
| Mortar Team | idle.medium: the gunner squints down the range, the mate weighs the bomb; hit light | `d3.sag` timing, two men: both slide down onto their seats, sit up on the bounce and fold forward, the gunner over the tube | no (ranged) | 0.936 |
| Sticky Bomber | idle.small: bouncing on his toes, he peeks at the charge and taps it warily; hit light | `d1.blast`: the charge goes off in his fist, popped up, on his seat, onto his back | yes | 0.978 |
| Bulldog Sergeant | idle.small: a boxer's guard, rolls his shoulders, flicks his nose; hit light | `d1.fell`: the knockout, stiff over backward like a plank | yes | 0.977 |
| Ghillie Sniper | idle.small: on one knee, scope to the eye, then he tests the wind; hit light | `d1.heap`: sags where he kneels and slumps into a heap, a bush again | no (ranged) | 0.949 |
| Gyrocopter (and Shark Mouth) | idle.flyer_rotor: two eased bobs, the pod a beat behind the rotor, the pilot leans out and scans; hit medium | `fall.d8` (C11): sputters, noses over and rolls as it drops, crashes nose first, the rotor shears off | - | 1.011 |
| Dive Bomber | idle.flyer: an eased climb and settle, the roll behind the pitch, the pilot cranes over the side; hit medium | `fall.d8` (C11): the prop stutters to a stop, stalls, pancakes on its belly and ploughs in | - | 0.992 |
| Behemoth Tank | idle.large: the hull settles behind the engine, the turret follows the commander's gaze, both stacks puff; hit heavy | kept (wreck and bail, already on the heavy table) | - | 0.999 |
| Bulldozer | idle.medium: the hull rides the idle, the driver looks round, the stack belches; hit heavy | `vehicle` (C12): hops, drops back tilted on a snapped track, the driver scrambles out | - | 0.976 |
| Sky Fortress (and Origami Fortress) | idle.flyer_heavy: a slow small rise and settle, the gunners scan the sky; hit heavy | `fall.d8` (C11): an engine bursts, a nose-low glide, a belly landing, the tail slams down | - | 1.011 |

The Modern Commons die by back, trip, slump, timber, crumple, kneel and wobble; with the four above (sag, blast, fell,
heap) no Modern biped shares a family. Stagger, rock and reel stay free for the Radio Operator and the Combat Medic,
which still wait for MOTION-LIB's Modern march.

**Flyer idle tables (shared data, opt-in).** A flyer's rotor or propeller steps round on every step, so it cannot
play the breath's back-and-forth (`idle.small/medium/large` replay poses 1 and 3). The three aircraft keep their own
uneven loops, and I added three idle tables to `timing_tables.json` with exactly those steps and tempo 1:
`flyer_rotor` (890 ms, the Gyrocopter), `flyer` (900 ms, the Dive Bomber) and `flyer_heavy` (1340 ms, the Sky
Fortress). Nothing else names them, so no other troop moves; `check_timing` now holds the three idles to a table like
every other changed idle.

**Gyrocopter, gate.** The first render was 1.029 over its reference; the idle now has seven poses (the eighth step
replays pose 3), 1.011.

**Dust on the last pose.** The runtime holds a death's last pose, so dust drawn on it hangs frozen. The Dive Bomber's
and the Sky Fortress's skid dust moved from pose 7 to pose 6.

**Attack anchors.** `walk`, `attack*` and `aim` of all nine compared against main-ipy06f frame by frame: no sequence,
frame meta or clip meta differs, and the pixels differ by render noise only (at most 216 pixels a frame off by more
than 8 of 255, the largest by 47, on the big Sky Fortress sheet). The Sky Fortress's `attack_alt` builds on
`_idle_v1(0)` since push 3.

**Checks:** `anchors_only` 9 of 9 (check and `--marks --bundles`), `check_timing` ("timing unchanged against HEAD
(168 units) ... 1134 clips follow the v2 timing tables"), `pack_portrait_previews.py --check`, typecheck 0, lint 0,
vitest `src/visuals tests/integrity` 94 files, 4403 pass, 1 skipped. Look gates in the table (all within 1.02).
Playwright: the `b45_modern_phone` and `b45_modern_desktop` battles (844x390 and 1280x720); no Modern Rare, Epic or
Legendary is on the dev card list, so no card stage shot. The drop 3 `sig3` sheets (Dive Bomber) were restored from
HEAD after each render. AI tells pass (Part 8): every idle beat and death uses the troop's own kit (mortar tube,
charge, boxer's guard, scope, rotor, prop, turret, blade, gunners). Evidence: `docs/art-round/motion-b45/modern_death_board.jpg`,
`modern_battle_phone.jpg`.

## Push 3: Industrial (batch 5a)

Feedback file on main-ipy06f before this push: push 1 FIX (answered in push 2) and push 2 PASS with three nits; nit 1 (merge main-ipy06f, re-measure marks and the pixel table) and nit 2 (the Grand Marshal's charger) are done, see below.

| Troop | Idle / hit | Death (C10: no two alike) | Ready (C6) | Look gate |
|---|---|---|---|---|
| Sapper | idle.small: juggles the charge, then blows on the fuse; hit light | `d1.blast`: his own charge goes off, he pops up splayed and sooty, lands on his seat and keels over | yes | 0.986 |
| Spark Scientist | idle.small: a stray spark twitches his hair, then he taps the bulb; hit light | `back`: blown back by his own spark, hair frizzed, the goggles fly off behind him | no (ranged) | 0.993 |
| Trench Mortar | idle.medium: the gunner shades his eyes down the range, the mate blows on the match; hit light | `d1.heap` timing, two men: the gunner slumps over the tube, the mate sits hard and keels over | no (ranged) | 0.976 |
| Clockwork Tinker | idle.small: winds the key and listens, the spring boings; hit light | `d3.sag`: runs down like a toy, sits and folds over his knees, the key drops | yes | 0.953 |
| Alpine Climber | idle.small: knocks the snow off his boot, then shades his eyes up at a peak; hit light, his own arms | `d1.fell`: loses his footing, topples back rigid reaching for a hold, slaps down; the ice axe drops at his boots | yes | 0.986 |
| Armoured Car | idle.small: the commander scans the road, the turret follows, the engine coughs; hit heavy | kept (already on the heavy die table, the audit's C12 list does not name it) | - | 0.998 |
| Armoured Train (and Circus Train) | idle.large: slow chuff, the gunner looks back, the driver leans out; hit heavy | kept, as the Armoured Car | - | 1.003 |
| Land Dreadnought | idle.large: the hull breathes on its springs, the sponson gunner pops up to look round, the barbette gunner scans; hit heavy | kept ("crew bails out"), as the Armoured Car | - | 1.004 |

The Industrial Commons die by trip, slump, timber, kneel, wobble, crumple and stagger, so no Industrial biped shares a
death family; the Steam Golem keeps `heavy.l`. Deferred to MOTION-LIB's batch 2: Flare Spotter, Steam Driller,
Bandmaster.

**The +2% gate.** The Alpine Climber failed the first render (1.025): his death frames had grown to 357 px wide with
the axe thrown far ahead. The axe now drops at his boots and the hit keeps his own arms in (0.986).

**Attack anchors.** The Armoured Train's and the Land Dreadnought's aimed gunner built on `_idle(0)`, the same slip
as the Belfry's F1; both build on `_idle_v1(0)` now, and their `attack*` clips were compared against main-ipy06f
frame by frame: no sequence, frame meta or clip meta differs, and the pixels differ by render noise only (at most 84 pixels a frame off by more than 8 of 255).

**Clockwork Tinker, C5.** The attack's raise-tap-raise flicker on 30-35 ms steps read as a twitch, so the sequence is
now one dip into the tap, held a step (`A_SEQ` 0 1 2 2 3 ...); `durationMs`, `impactAt` and the impact step are
unchanged (`check_timing`). Its attack frames re-render slightly differently because the follow-through spring reads
the new sequence.

**Dive Bomber.** ART-3's `dive` clip (drop 3, merged on main-ipy06f) is kept in the merged script; the Dive Bomber was
re-rendered on the merged library and its `dive_bomber.sig3.*` files restored from HEAD. It ships in push 4.

### Push 2 nits

- **Nit 1:** main-ipy06f is merged (a6e2af05). The conflicts were generated one-line entries; I took main's files,
  re-ran `anchors_only.py --marks --bundles` for the 19 batch 4 troops only and regenerated the pixel table and the
  manifests. The Fusilier's, Grenadier's, Footman's and Pikeman's marks and damage entries are motion-lib's
  (compared key by key with main-ipy06f).
- **Nit 2:** the Grand Marshal's charger now goes down onto its chest with all four legs folded under it, head and
  neck sinking forward last, as the Ursa Paladin's bear does; the Marshal still slides off backward and lies behind
  it. Next to the Hussar's horse on its side the two read apart. Gate 1.015.
- **Nit 3:** the dust discs are MOTION-LIB's shared tool; left alone.

**Batch 2 deferrals.** MOTION-LIB's batch 2 for Gunpowder and Industrial is merged (pushes 12-13), so the deferred
Field Surgeon, Coehorn Crew, Wall Gunner, Flare Spotter, Steam Driller and Bandmaster are now mine, last, as the
brief says; they follow in a later push. The Modern pair (Radio Operator, Combat Medic) still waits for MOTION-LIB's
Modern march.

**Checks:** `anchors_only` 8 of 8 (check and `--marks --bundles`), `check_timing` ("timing unchanged against HEAD
(168 units) ... 1066 clips follow the v2 timing tables"), `pack_portrait_previews.py --check`, typecheck 0, lint 0,
vitest `src/visuals tests/integrity` 94 files, 4403 pass, 1 skipped. Sapper's `sig2` sheets were restored from HEAD
after the install touched them. Playwright battle at 844x390 and 1280x720 (`b45_industrial_*`, seed 47); no card
stage (no Industrial Rare, Epic or Legendary in the dev card list). AI tells pass: no new strings; each death comes
from the troop's own trade (the charge, the spark, the key, the rope and axe).

Evidence: `industrial_death_board.jpg`, `industrial_battle_phone.jpg`.

## Answers to REV-MOTION on push 1 (e293ab23)

**F1, Siege Belfry `attack_alt` (and `_up45`, `_up70`): fixed.** `_alt_pose` now builds on its own `_alt_rest()`,
the old idle's first pose copied unchanged, instead of `_idle(0)`. Frame 0 can no longer reuse the idle's frame 0
(the new idle key 0 is a different pose), so it is rendered as the clip's own frame `attack_alt_00` from the rest
pose. One detail made that frame differ at first: the old frame 0 came out of the idle loop, where the pennant's
follow-through spring sat 1.28 degrees back of its keyed angle, and a clip's own first frame has no spring offset, so
the rest pose keys those 1.28 degrees in (`ALT_REST_PENNANT`, measured with the pipeline's own
`render.add_follow_through` on main's idle). Checked against main-ipy06f with a frame-by-frame compare of both
resolutions and both sheets (`.hd`/`.x.hd`, base/`.x`): every `attack_alt*` sequence is the same (with `idle_00`
read as `attack_alt_00`), every frame's trim box, source size and anchor is identical, the clip meta (muzzle
anchors, release, aimDeg) is identical, and the pixels differ only by the renderer's noise (at most 69 pixels a frame
off by more than 8 of 255, against up to 56 on the untouched walk frames of the same render). The look gate is 1.015.

The same mistake sat in three later scripts, fixed before their first push: the Armoured Train's and the Land
Dreadnought's aimed gunner (`_alt_pose`) and the Sky Fortress's waist gunner (`_alt`) built on `_idle(0)`. Each now
builds on `_idle_v1(0)`, main's idle copied unchanged, and their alt clips were compared against main the same way.

**Nits.**

- The Friar's attacks (and the five aimed variants) were retimed onto `attack.sling.small` in push 1; durationMs 680,
  impactAt 0.4265 and the impact step are unchanged. Now listed under the Friar below.
- Ursa Paladin: the banner pole now leans about 35 degrees forward with the rider's slump instead of standing bolt
  upright over the corpse (the cloth still hangs). Re-rendered with the Panda skin.
- The equal round landing-dust discs: shared tool, left alone as the review says.

## Push 2: Gunpowder (batch 4b)

Feedback file `docs/feedback/motion-b45.md` on main-ipy06f: not there when the Gunpowder work started. The FIX on
push 1 arrived before this push and is answered above.

| Troop | Idle / hit | Death (C10: no two alike) | Look gate |
|---|---|---|---|
| Drummer Boy | idle.small; hit light | `d3.rock`: totters back under the drum, rolls onto his shoulders with his knees tucked behind it, settles on his elbows | 1.015 |
| Bagpiper | idle.small; hit light | `d3.sag`: the bag wheezes out and he slides onto his seat, folds forward as it empties in his lap | 0.984 |
| Mesmerist | idle.small; hit medium (arms kept in) | `d1.heap`: spiral eyes on his own whirling watch, sinks onto his heels and slumps into a heap, the top hat knocked over his eyes | 1.018 |
| Hussar | idle.large; hit heavy | `heavy.m` "side": the horse kneels and rolls onto its side, the hussar pitched over its neck | 1.017 |
| Grand Marshal | idle.large; hit heavy | `heavy.l`: the charger sits back on its haunches while he salutes, then goes down | 1.019 |
| Bronze Cannon | idle on the v3 keys; hit heavy | `vehicle`: hops on a blast, a wheel flies off, drops nose down; the gunner is blown onto his back | 0.956 |
| Rocket Cart | idle on the v3 keys; hit heavy | kept (audit: fine) | 0.998 |
| Balloon Admiral (and Pufferfish) | idle.large; hit heavy | `fall.d8` (C11): the envelope tears and sags while the runtime drops it, the basket lands in dust | see below |

The Gunpowder Commons use slump, stagger, timber, crumple, kneel, trip and back, so no Gunpowder biped shares a death
family. No Gunpowder Rare or Epic is a melee troop on foot, so this push has no `ready` loop (the mounted Hussar and
Grand Marshal are riders, skipped as in batch 1). Deferred to MOTION-LIB's batch 2 (march gaits) as the brief says:
Field Surgeon, Coehorn Crew, Wall Gunner.

**The +2% gate again.** Drummer Boy (1.024), Mesmerist (1.100), Hussar (1.022) and the Pufferfish skin (1.035)
failed the first render. Fixes in motion:

- Drummer Boy: tucks his knees in the roll, as the Friar.
- Mesmerist: the reel's full-length fall with the hat flung far out made the death frames up to 317 px wide, so he
  now dies in a heap (`d1.heap`, unused by the Gunpowder Commons); his watch swings a little narrower in the idle and
  the hit keeps his arms in.
- Hussar: a shorter throw, so he lands just past the horse's head.
- Balloon Admiral: the envelope sags while it falls instead of streaming up (the Pufferfish envelope is taller).
  Gates after the fix: the unit 1.005, the Pufferfish 1.017.

**Checks:** one unit per process, with `--skins` for the Balloon Admiral; every attack keeps its `durationMs` and
`impactAt`; `check_timing.mjs`: "timing unchanged against HEAD (168 units) ... 1014 clips follow the v2 timing
tables"; `anchors_only.py --check-only` 8 of 8 and `--marks` (`public/art/marks/gunpowder.json`,
`public/art/damage/gunpowder.json`); `gen_unit_manifest.mjs`; `unitSheetPixels.gen.ts` regenerated;
`pack_portrait_previews.py --check`; typecheck, lint and the `src/visuals` tests. No signature sheet touched.

**Review:** Playwright at 844x390 and 1280x720 in a Gunpowder battle (`b45_gunpowder_phone`, `b45_gunpowder_desktop`,
seed 46, all eight troops; the desktop run was looked at, not committed). No card stage: the dev card list has no
Gunpowder Rare, Epic or Legendary. AI tells pass: no new strings; each death comes from the troop's own thing (the
drum, the bag, the watch, the envelope).

Evidence: `gunpowder_death_board.jpg`, `gunpowder_battle_phone.jpg`.

## Push 1: Medieval (batch 4a)

| Troop | Idle / hit | Death (C10: no two alike) | Ready | Look gate |
|---|---|---|---|---|
| Friar | idle.small; hit medium (a stout man, his own arms); attacks retimed onto `attack.sling.small` (durationMs 680, impactAt 0.4265 and the impact step kept) | `d3.rock`: sits down hard, rolls back hugging his knees, rocks forward, settles on his elbows | no (support) | 1.0196 |
| Herald | idle.small; hit light | `d1.reel`: spun round, the trumpet swinging out, topples onto her side | no | 0.950 |
| Alchemist | idle.small; hit medium (her own arms) | `d1.blast`: her vial goes off in her hand, popped up curled over her middle, lands on her seat in green smoke, keels over | no | 0.989 |
| Yeoman Archer | idle.small; hit light | `d3.sag`: slides down his great bow onto his seat, folds forward, the bow tips over | no | 1.004 |
| Warhammer Sergeant | idle.small; hit light | `d1.fell`: locks rigid and goes over backward; the planted hammer topples after him, the helmet rolls | yes | 1.010 |
| Kennel Master | idle.medium; hit light | `d1.heap`: drops onto his knees, the whip slips to the ground, slumps over into a heap | yes | 0.913 |
| Ursa Paladin (and Panda Paladin) | idle.large; hit heavy | `heavy.l` "head": the bear drops onto its knees and chest, the paladin slumps over the hump | rider: skipped, as in batch 1 | 0.969 |
| Battering Ram | idle on the v3 keys; hit heavy | `vehicle`: tips back onto its tail, a front wheel rolls away | no | 1.000 |
| Mangonel Cart | idle on the v3 keys; hit heavy | `vehicle`: the arm whips over, the axles give and the bed drops flat | no | 0.927 |
| Siege Belfry | idle on the v3 keys; hit heavy | `vehicle`: the front axle snaps and the tower pitches forward, the drawbridge crashes open | no | 1.002 |
| Lindworm (and Bone Wyrm) | idle kept; hit heavy (`hit_beast_v2`) | kept (audit: fine) | no | 0.992 |

No Medieval troop shares a biped death family with another (the Commons use crumple, wobble, stagger, timber, kneel,
slump, back and trip). The three siege engines share the `vehicle` timing table but each falls its own way.

**The +2% sheet gate.** Three renders first failed the HD sheet pixel gate (look.py rule 11) on packing, not on
frame area: the Friar (1.022), the Alchemist (1.023) and, on the next age, others. The MaxRects packer is chaotic, so
a small frame growth can move the packed sheet over the limit. Fixes, all in motion, none in the gate:

- Friar: he hugs his knees up in the roll (the legs out straight widened the wide death frames), and the hit is on
  the medium mass with his own arms.
- Alchemist: the hit keeps her arms in (medium mass), and in the air she curls forward over her middle instead of
  splaying, which keeps the tall hat over her.

**Shared changes (opt-in, listed as the brief asks):**

- `ageborn_art/deaths_v3.py` (new): the batch's biped deaths (`d1.blast`, `d3.rock`, `d1.reel`, `d1.heap`, `d3.sag`,
  `d1.fell`), `land_x`, `die_clip`, `prop_fall` and `seq`. Only units that import it change.
- `ageborn_art/timing_tables.json`: six new die tables (the ones above). No existing table changed.
- `ageborn_art/moves.py`, `check_contract_v2`: a die clip on a fall table (C11, `fallFrom`) is checked against its
  `groundAtMs` and the table's steps from the contact on. Only fall-table dies take that branch (the Balloon Admiral,
  the Gyrocopter, the Dive Bomber and the Sky Fortress, later pushes).

**Checks:** render with `--v3 --install`, one unit per process (a LookCheckError on one unit used to abort the rest of
a batch); every attack keeps its `durationMs` and `impactAt`; `check_timing.mjs`: "timing unchanged against HEAD (168
units); impact steps agree with impactAt in 888 sheets; ... 962 clips follow the v2 timing tables";
`anchors_only.py --check-only` 11 of 11; `--marks` re-measured the 11 troops (`public/art/marks/medieval.json`,
`public/art/damage/medieval.json`); `gen_unit_manifest.mjs`; `unitSheetPixels.gen.ts` regenerated;
`pack_portrait_previews.py --check` (match); `npm run typecheck`, `npm run lint` clean; vitest on the sheet, marks
and skin tests (486 pass). No signature sheet was touched. Card stills were not re-rendered: the head did not change
and the stills are P2's.

**Review:** Playwright at 844x390 and 1280x720 in a Medieval battle (`tools/art/scenarios/motion-b45.json`,
`b45_medieval_phone` and `b45_medieval_desktop`, seed 45, all 11 troops) and on the card stage (`card-friar`); no page
errors. AI tells pass (ai-tells.md Part 8): no new strings or names; each death is told by the troop's own prop (the
vial, the great bow, the planted hammer, the whip, the drawbridge); no two troops of the age die alike.

Evidence (`docs/art-round/motion-b45/`): `medieval_death_board.jpg`, `medieval_battle_phone.jpg`,
`medieval_card_stage_friar.jpg`.

main-ipy06f (3b17d355) is merged into this branch.
