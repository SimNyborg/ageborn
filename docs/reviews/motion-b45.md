# Review: motion-b45 (item 57 batches 4 and 5)

Reviewer: REV-MOTION (cloud). Each push gets its own section, appended. Evidence lives in `docs/reviews/rev-motion/`.

## motion-b45 push 1 (e293ab23) (REV-MOTION): FIX

Batch 4a, Medieval: Friar, Herald, Alchemist, Yeoman Archer, Warhammer Sergeant, Kennel Master, Ursa Paladin (and
Panda), Battering Ram, Mangonel Cart, Siege Belfry, Lindworm (and Bone Wyrm, hit only).

What I checked:

- Scope. Only the 11 Medieval troops' sheets and scripts, `deaths_v3.py`, six new die tables, the fall-table branch in
  `check_contract_v2`, the Medieval marks and damage files, the generated tables, the scenarios file and docs. No sim,
  content or src code beyond the generated tables. Footman, Pikeman and Greatsword Knight are untouched. Merges
  cleanly into main-ipy06f.
- Clip contract, per clip against main-ipy06f. No clip removed. Every walk is byte-identical in meta. Every attack keeps
  durationMs, impactAt, its sequence and its anchors, with one exception (F1). The Friar's attacks (and the five
  aimed variants) were retimed onto `attack.sling.small`; durationMs 680, impactAt 0.4265 and the impact step are
  unchanged, so this is allowed. `ready` was added to the Warhammer Sergeant and the Kennel Master.
- check_timing passes (888 sheets, 962 clips on the v2 tables). typecheck 0, lint 0. vitest `src/visuals
  tests/integrity`: 91 files, 4384 pass, 1 skipped (the level-mark tests included).
- Motion. Die and hit strips at 1:1 and x2 for all 11, and scripted battles at 844x390 (the builder's
  `b45_medieval_phone` plus my own death scenario) and 1280x720. Every death has a clear read and ends on the ground:
  the Herald reels round and drops on his side, the Friar sits hard and rocks back, the Alchemist is blown up off her
  feet and lands on her seat, the Yeoman sags over his bow, the Warhammer Sergeant goes over stiff with the hammer
  falling flat beside him, the Kennel Master heaps straight down. The bear drops onto its knees and chest with real
  weight. The three engines each break their own way (the Ram tips back, the Mangonel drops flat, the Belfry pitches
  forward onto its nose and the bridge crashes open). No two Medieval troops share a death. Hits on the heavy table
  land a step late and read as mass. At game scale the Warhammer Sergeant's fall and corpse read well in a crowd. No AI
  tells: each death is told with the troop's own prop.

### Fixes

1. **Siege Belfry, `attack_alt` (and `_up45`, `_up70`): the anchors and the frames changed.** `_alt_pose` builds on
   `_idle(0)`, and the new idle key 0 tilts the tower the other way (body r +0.6 to -0.7, the hull squash and the
   archers' z flipped). So all 12 attack_alt frames re-rendered, the muzzle anchors moved by about (+2.6, -3.0) lu,
   and the release moved from (16.8, 100.2) to (19.5, 98.0) with aimDeg 12.9 to 10.9 (`unitSheets.gen.ts`). The
   whole tower now leans back a little while the archers shoot. The contract says attacks keep their anchors, and the
   report says "anchors_only 11 of 11", which this contradicts. Evidence:
   `docs/reviews/rev-motion/b45-p1-belfry-alt-shift.jpg` (main above, push 1 below). Fix: give `_alt_pose` its own
   base pose that equals the old `_idle(0)` (keep the old key-0 values in a `_alt_rest()`), re-render, and confirm
   the attack_alt frames and the release are byte-identical to main. Keep `reuse={0: ("idle", 0)}` only if idle key 0
   still matches that rest pose; otherwise render frame 0 from the rest pose too.

### Nits

- The report does not mention the Friar's attack retiming. Please list it under the Friar in the next report.
- Ursa Paladin death: the rider lies along the bear's back but his banner stays bolt upright above him in the last
  four frames. It reads a bit like a pole planted in a corpse. A small lean of the pole with the body (say 30 to 40
  degrees) would sell the slump. Not blocking.
- The landing dust under the bear and the Battering Ram is still the row of equal round discs noted on motion-lib push
  11. It reads generic next to the hand-shaped prop work. Shared tool, so not this batch's to fix.
- The engines' deaths were hidden behind the Ursa Paladins in my game-scale runs, so I judged them from the strips.

Evidence: `b45-p1-belfry-alt-shift.jpg`, `b45-p1-die-strips-a.jpg` (Friar, Herald, Alchemist, Yeoman Archer, Warhammer
Sergeant; die then hit), `b45-p1-die-strips-b.jpg` (Kennel Master, Ursa Paladin, Battering Ram, Mangonel Cart, Siege
Belfry), `b45-p1-deaths-844.jpg` (deaths in a crowd at 844x390).

## motion-b45 push 2 (d47aeb8d) (REV-MOTION): PASS

Gunpowder (8344ae90: Drummer Boy, Bagpiper, Mesmerist, Hussar, Grand Marshal, Bronze Cannon, Rocket Cart, Balloon
Admiral and the Pufferfish skin) and the fix for push 1 (d47aeb8d).

Push 1 F1 is fixed. The Siege Belfry's `attack_alt` clip meta (muzzle anchors, release, aimDeg) is identical to main
again, and the frames differ from main only by render noise (8 or 9 pixels a frame, less than the untouched
`attack_b` frames of the same render). The Ursa Paladin's banner now leans with the slump, and the Friar's retiming
is listed in the report.

What I checked:

- Scope. Only the Gunpowder and Medieval troops of batch 4, their marks and damage files, the generated tables and
  the scenarios file. No sim, content or src code beyond the generated tables.
- Clip contract, per clip against main-ipy06f, on all 38 base and `.x` sheets: no clip removed, every walk unchanged,
  every attack keeps durationMs, impactAt, its sequence and its anchors. The Rocket Cart keeps its death, as the
  report says.
- Checks. typecheck 0, lint 0, check_timing passes, vitest `src/visuals tests/integrity`: 91 files, 4384 pass, 1
  skipped.
- Motion. Die and hit strips for all eight, and every death played at 844x390 in a scratch `sigfx` scene (seven
  Gunpowder troops killed 100 ms apart; my scene was local only and is not committed). The Balloon Admiral is the one
  to watch: the runtime drops it for about 1.4 s, the envelope tilts and sags on the way, and the basket lands in dust
  on the ground with the envelope over it. No float, and it ends on the ground. The Drummer Boy rocks back behind his
  drum, the Bagpiper sags as the bag empties, the Mesmerist heaps down with the hat over his eyes, the Bronze Cannon
  hops and drops nose down while the gunner is thrown on his back. The Hussar's horse rolls onto its side with the
  rider pitched over the neck; the Grand Marshal is thrown off backwards. Heavy hits land a step late. No AI tells:
  each death uses the troop's own prop (drum, bag, watch and hat, wheel, envelope).

Nits:

1. **Merge before it can land.** d47aeb8d no longer merges cleanly into main-ipy06f, because motion-lib push 13 is
   merged there now. The conflicts are in `public/art/marks/{gunpowder,medieval}.json`,
   `public/art/damage/{gunpowder,medieval}.json` and `src/visuals/unitSheetPixels.gen.ts`, all adjacent one-line
   entries in generated files. Merge main-ipy06f, rerun `anchors_only.py --marks` for both ages and regenerate the
   pixel table, then check that the Fusilier's, Grenadier's, Footman's and Pikeman's entries are motion-lib's.
2. The Hussar and the Grand Marshal both end with a white horse flat on its side. The riders fall in opposite
   directions, so it passes the variety rule, but two of them dying next to each other look close at game scale. If
   there is room, let the Grand Marshal's charger end on its chest with the legs folded (as the bear does) instead.
3. The balloon's landing dust is the row of equal discs again (shared tool).

Evidence: `docs/reviews/rev-motion/b45-p2-die-strips-a.jpg` (Drummer Boy, Bagpiper, Mesmerist, Rocket Cart; die then
hit), `b45-p2-die-strips-b.jpg` (Hussar, Grand Marshal, Bronze Cannon, Balloon Admiral, and the Ursa Paladin's new
banner lean), `b45-p2-gunpowder-deaths-844.jpg` (the deaths at game scale, 133 ms apart).

## motion-b45 push 3 (6693bdab) (REV-MOTION): PASS

Industrial (Sapper, Spark Scientist, Trench Mortar, Clockwork Tinker, Alpine Climber, Armoured Car, Armoured Train and
Circus Train, Land Dreadnought), the merge of main-ipy06f (a6e2af05) and push 2's nits.

What I checked:

- Merge. 6693bdab merges cleanly into main-ipy06f. The marks and damage entries of motion-lib's march troops (Footman,
  Pikeman, Fusilier, Grenadier, Carbineer) are identical to main-ipy06f in all six files, so push 2's nit 1 is done.
- Clip contract, per clip against main-ipy06f on every changed base and `.x` sheet (batch 4 included): no clip removed,
  every walk unchanged, every attack keeps durationMs, impactAt, its frames and its anchors. The Armoured Train's and the
  Land Dreadnought's aimed gunners now build on the old idle, so their attack meta is identical to main. The one attack
  change is the Clockwork Tinker's sequence (step 3 shows frame 2 instead of frame 1): the same steps, durationMs,
  impactAt, impact step and anchors, and the report names it. It removes a 30 ms raise-tap-raise flicker, so I accept
  it. The Armoured Car's and the Dreadnought's deaths are kept; only their crew poses and dust scale moved with the new
  idle.
- Checks. typecheck 0, lint 0, check_timing passes, vitest `src/visuals tests/integrity`: 94 files, 4403 pass, 1
  skipped.
- Motion. Die and hit strips for all, and the five biped deaths at 844x390 in a scratch `sigfx` scene (local only, not
  committed). Each death is the troop's own: the Sapper's charge goes off and he lands sooty on his seat, the Spark
  Scientist is blown back with the goggles flying, the mortar crew slump over the tube and keel over, the Tinker runs
  down like a toy and the key drops, the Alpine Climber topples back rigid with the axe at his boots. All end on the
  ground, and no Industrial troop shares a death. The Tinker's `ready` loop is quiet and readable. Push 2's nit 2: the
  Grand Marshal's charger now goes down on its chest, so it reads apart from the Hussar's horse on its side.

Nits:

1. The Land Dreadnought's death is only smoke and a gunner who ducks: the hull never sags. It is kept from main and the
   audit does not list it, but next to the new deaths it now reads as the one heavy that does not die. Worth a later
   look (a track coming off and the hull settling on one side would do).
2. In the crowd at game scale the Sapper's blast flash and the Spark Scientist's spark are both small white bursts.
   They read fine on their own; side by side they are close. Not blocking.

Evidence: `docs/reviews/rev-motion/b45-p3-die-strips-a.jpg` (Sapper, Spark Scientist, Trench Mortar, Clockwork Tinker,
Alpine Climber; die then hit), `b45-p3-die-strips-b.jpg` (Armoured Car, Land Dreadnought, the Grand Marshal's new
death), `b45-p3-industrial-deaths-844.jpg` (the deaths at game scale, 133 ms apart).

## motion-b45 push 4 (24984155) (REV-MOTION): FIX

Modern: Mortar Team, Sticky Bomber, Bulldog Sergeant, Ghillie Sniper, Gyrocopter (and Shark Mouth), Dive Bomber,
Behemoth Tank, Bulldozer, Sky Fortress (and Origami Fortress), merged with main-ipy06f in dff7bf13.

What I checked:

- Scope and merge. Only the Modern sheets and scripts, three new opt-in idle tables, the Modern marks and damage
  files, the generated tables and the scenarios file. No existing timing table changed. No drop 3 `sig3` file changed
  (ART-3's `dive` and `detonate` sheets are as on main). Merges cleanly into main-ipy06f.
- Clip contract, per clip against main-ipy06f on all 21 base and `.x` sheets: no clip removed, every walk unchanged,
  every attack keeps durationMs, impactAt, its frames and its anchors. The Behemoth keeps its death.
- The rotor idle replays pose 3 on its last step. I checked the rotor: four blade phases on 45 degree steps, so the
  phases still run 0 1 2 3 0 1 2 3 and the blade never steps back. Only the blur arc repeats once, which does not show.
- Checks. typecheck 0, lint 0, check_timing passes, vitest `src/visuals tests/integrity`: 94 files, 4403 pass, 1
  skipped.
- Motion. Die strips for all nine, and every death at 1280x720 in a scratch `sigfx` scene (local only, not committed).
  The three aircraft fall well with the runtime drop and end on the ground: the Gyrocopter noses over and sheds its
  rotor, the Dive Bomber pancakes and ploughs in, the Sky Fortress belly-lands and the tail slams down. Moving the skid
  dust off the held last pose was right. The bipeds each die their own way (sag, blast, fell, heap) and end on the
  ground.

### Fixes

1. **Bulldozer, `die`: it repeats the Behemoth Tank's death.** Both end the same way: the hull settles with a track
   trailing out at the back, a dark smoke cloud rises from the top, and one crewman stands beside the rear on the left.
   Side by side at the strip scale, the last four frames of the two are the same beat with a different hull. That breaks
   the brief's variety rule (no two troops of one age with the same death), and the Behemoth's bail was there first.
   Evidence: `docs/reviews/rev-motion/b45-p4-bulldozer-vs-behemoth.jpg` (Bulldozer above, Behemoth below, x2). Fix:
   give the Bulldozer a death that uses its own kit and does not end on a standing driver. For example the blade digs
   into the ground, the rear rears up and drops back hard, the stack coughs one puff and dies, and the driver slumps
   over the levers in the cab. Keep the dust on a pose before the last one.

### Nits

1. The Bulldog Sergeant's `d1.fell` and the Alpine Climber's (Industrial) are the same table. Different ages, so it is
   allowed; I mention it because both fall back stiff and might meet in a Conquest mix.
2. The Mortar Team's sag folds both men forward at the same time. One beat of offset between them would make two
   people read as two people.

Evidence: `docs/reviews/rev-motion/b45-p4-bulldozer-vs-behemoth.jpg`, `b45-p4-die-strips-a.jpg` (Mortar Team, Sticky
Bomber, Bulldog Sergeant, Ghillie Sniper, Bulldozer), `b45-p4-die-strips-b.jpg` (Gyrocopter, Dive Bomber, Sky
Fortress, Behemoth Tank), `b45-p4-modern-deaths-1280.jpg` (the deaths at game scale, 167 ms apart).

## motion-b45 push 5 (8247a1dd) (REV-MOTION): PASS

Push 4's FIX, push 3's and push 4's nits, and the six batch 2 deferrals (Field Surgeon, Coehorn Crew, Wall Gunner,
Flare Spotter, Steam Driller, Bandmaster). Reviewed at the branch head 19424c9b (main-ipy06f merged in 7180480a, Modern
bundles rebuilt in 43bc2955).

What I checked:

- Scope and merge. Only batch 4 and 5 troops' scripts and sheets, their marks and damage files, the generated tables,
  the timing tables and the scenarios file. No `.sig*` file. Merges cleanly into main-ipy06f, so the Modern conflict with
  motion-lib from push 4 is resolved.
- Clip contract, per clip against main-ipy06f on all 32 changed base and `.x` sheets: no clip removed, walks unchanged,
  every attack keeps durationMs, impactAt, its frames and its anchors. The Sapper changed in pixels only (the new
  blast colour inside `die`).
- Checks. typecheck 0, lint 0, check_timing passes, vitest `src/visuals tests/integrity`: 94 files, 4405 pass, 1
  skipped.
- FIX 1, the Bulldozer: fixed. The blade bites, the rear rears up and drops back hard, one last puff, the driver slumps
  over his levers. No smoke cloud, no snapped track, nobody bails, so it no longer reads like the Behemoth. Dust sits on
  the bite and the contact, not on the held last pose.
- The nits: the Mortar Team's mate now folds a beat after the gunner; the Land Dreadnought heaves up and drops back
  listing on its side instead of hanging; the Sapper's sooty orange burst reads apart from the Spark Scientist's white
  spark. All done.
- The six new deaths, in strips and at 844x390 in scratch `sigfx` scenes (local only, not committed). Each uses the
  troop's own kit (the bag, the mortar bed, the long gun, the binoculars, the drill, the baton) and ends on the ground.
  No two troops of one age share a death family now. The Bandmaster's belly flop is a welcome new shape.

Nit:

1. The Field Surgeon (Gunpowder) and the Steam Driller (Industrial) both run `d1.reel`, and both spin to face the camera
   before going over on their side. Different ages, so it is allowed; the Driller's drill makes the reason clear.

Evidence: `docs/reviews/rev-motion/b45-p5-fix-strips.jpg` (Bulldozer, Behemoth, Land Dreadnought, Mortar Team, Sapper,
Spark Scientist), `b45-p5-new-strips.jpg` (the six deferrals), `b45-p5-deaths-844.jpg` (Industrial, Gunpowder and
Modern deaths at game scale).

## motion-b45 push 6 (0046f1cb) (REV-MOTION): PASS

The last two batch 2 deferrals, the Radio Operator and the Combat Medic, and the merge of main-ipy06f (bde41d05).
Reviewed at the branch head 978b7096.

What I checked:

- Scope and merge. Only batch 4 and 5 troops' scripts and sheets, their marks and damage files, the generated tables,
  the timing tables and the scenarios file. No `.sig*` sheet differs from main-ipy06f, and `sticky_bomber.py` keeps
  ART-3's `detonate` code (the same five mentions as on main) next to the new hit, death and ready loop. Merges cleanly
  into main-ipy06f.
- Clip contract, per clip against main-ipy06f on every changed base and `.x` sheet: no clip removed, walks unchanged,
  every attack keeps durationMs, impactAt, its frames and its anchors.
- Checks. typecheck 0, lint 0, check_timing passes, vitest `src/visuals tests/integrity`: 97 files, 4415 pass, 1
  skipped.
- Motion. Idle, hit and death strips, and both deaths at 1280x720 in a scratch `sigfx` scene (local only) next to the
  Bulldog Sergeant. The Radio Operator's idle chat is alive and his rock onto the set, with the antenna whipping up,
  is his own. The Medic's reel reads clearly. Both end on the ground, and no Modern biped shares a death family now.

Nit:

1. The Combat Medic's helmet pops up on the spin and rides above his head as a block for two frames (poses 3 and 4)
   before it tips back. It reads as a deliberate gag, not a lost helmet, so I accept it. A little tilt on the lift
   would make it look less like a hat stacked on top.

Evidence: `docs/reviews/rev-motion/b45-p6-support-strips.jpg` (Radio Operator and Combat Medic; idle, hit, die),
`b45-p6-support-1280.jpg` (the deaths at game scale).

## motion-b45 R5-MARKS push B (b5c2703a) (REV-MOTION): PASS

The R5 death notes on Stone to Modern: soft landing dust on all 121 baked die `ground_dust` calls (and the Alchemist's
puff), the Bulldozer's wreck, the Friar 3 lu lower, the Combat Medic's helmet tip and `fallFromStep: 2` on the six
d3.rock troops. Reviewed at the report head 2f791ad7.

- Scope. Stone to Modern unit scripts and sheets (304 sheet files), their marks and damage entries,
  `unitSheetPixels.gen.ts`, the scenario file and evidence. No library file. No `.sig*` file is in the diff, so the
  sig3 sheets are byte-identical to main.
- Contract sweep, every changed sheet JSON (62). Only `die` meta changes, on exactly seven troops: Aulos Piper,
  Drummer Boy, Flare Spotter, Friar, Bulldozer, Radio Operator and Drum Shaman. The other 48 have no clip meta
  change. `check_timing.mjs` against the merge base 06f69d26: timing unchanged (168 units), and impact steps agree.
  Against the current main-ipy06f tip it stops at `warp_stalker.ready: clip missing`. That clip is new on main
  (motion-lib push 21, merged after this branch forked) and is not this branch's doing. The branch merges cleanly.
- Render variance. I compared the Bulldozer's attack on main and on the branch, frame by frame
  (`b45-pB-bulldozer-attack-main-vs-branch.jpg`, main on top). `attack_07`'s burst has the same rays, length and
  centre, turned a few degrees, and the two read the same at game scale. I did not open the other 40 frames one by
  one. None of them has a script change.
- Checks. typecheck 0, lint 0, vitest `src/visuals src/render tests/integrity` (with `levelMarksStale`): 155 files,
  5632 pass, 1 skipped.
- On the sheets (`b45-pB-die-strips.jpg`: Bulldozer, Friar, Combat Medic, Herald, Ursa Paladin, Pikeman). The
  Bulldozer's smoke curls out of the hood and grows, and the driver ends slumped over the levers. It reads as a
  wreck. The Friar rocks back and rests on the ground. The heaps are small and sit under the body. Their puff sizes
  and spread vary with the troop, and they read as dust, not as one stamped asset.
- Game scale, on both sides. At 844x390: the Bulldozer dying on the left against a Behemoth
  (`b45-pB-bulldozer-844.jpg`), and the Friar on the left beside the Ursa Paladin on the right
  (`b45-pB-friar-ursa-844.jpg`). At 1280x720: the Bulldozer (`b45-pB-bulldozer-1280.jpg`), and the Ursa Paladin
  dying on the right (`b45-pB-ursa-1280.jpg`). Bodies land and stay on the ground. The Bulldozer's smoke shows above
  the Behemoth while it dies.

Nits:

1. The Behemoth covers most of the Bulldozer's hull in this scenario, so at game scale you see mainly the smoke and
   the driver. A scenario with the Bulldozer killed by infantry would show the nose-down sag.
2. Combat Medic: the helmet's tip in the screen plane is small at game scale. For two frames it still reads as a
   helmet stacked on the head, the nit from push 6. A larger `rz` (about 25 degrees on keys 2-3) or an earlier lift
   would separate it.
3. Herald `die_05`: the horn's bell touches the bottom of the canvas and is clipped for one frame. This predates the
   push, as the report says. Fix it when the Herald is next rendered.
4. My own scenario with the Combat Medic and Radio Operator dying on the right did not produce their deaths at
   level 1 inside 900 frames. I judged them on the sheets only.

Evidence: `docs/reviews/rev-motion/b45-pB-*.jpg` (six files, 0.7 MB).

## motion-b45 R5-MARKS push C (f0db059a) (REV-MOTION): PASS

The level-mark roots of the ten troops on the p3-marks follow-up list, N5 (the Amazon Rider) and the Belly Bowman are
moved onto the body. Reviewed at the report head 0cec71cc.

- Scope. Twelve unit scripts, five `public/art/marks/*.json` files, the scenario file, the report and its evidence.
  No sheet and no `src` file is in the diff, so no pixel, clip meta or timing can change.
- Checks. typecheck 0, lint 0, vitest `src/visuals src/render tests/integrity` (with `levelMarksStale`): 155 files,
  5632 pass, 1 skipped. Merges cleanly into main-ipy06f.
- `seat4.py` is a handoff scratch tool and is not in the repository, so I could not rerun the measurement over the
  six ages. I checked the result at game scale instead.
- Game scale, with the dev switch (`?dev=1&marks=1`) and every troop at level 10, on both sides. The `r5c_*`
  scenarios over four moments from frame 60 to 240, which cover walk, idle and attack, at 844x390 and 1280x720
  (`b45-pC-marks-L10-844.jpg`, `b45-pC-marks-L10-1280.jpg`). A zoomed crop is in `b45-pC-marks-zoom-844.jpg`.
  Every mark sits on its troop and moves with it, and none floats beside the body:
  - the Grand Marshal's plume on the horse's head;
  - the Minotaur's leaves on the crown, clear of the eyes and muzzle;
  - the Amazon Rider's crest on the horse's head;
  - the Scorpion's crest on the housing and its ribbon on the bow arm;
  - the Belly Bowman's crest on his torso;
  - the Belfry's marks on its front planks below the crew, in view;
  - the Lindworm's crest on its neck;
  - the foliage on the Bulldozer's seat back and the Behemoth's turret;
  - the Stone troops' marks on their heads.
  They read as worn. They do not read as stickers.
- The Bronze Colossus's ribbons, 1.53 lu off on two die frames, are acceptable. They sit on a falling body for two
  frames, and the closer point fails the visibility floor.
- Can the Stone level marks switch on? As far as placement goes, yes. Stone's two follow-up troops, the Boulder
  Hurler and the Herbalist, are on the body. No level-mark sound or visual is still tagged `placeholder`, so the
  release test would not block. Note that `LEVEL_MARKS_LIVE` is one switch for every age, not one per age. Turning
  it on releases all six ages at once, and the brief leaves that to the owner's look.

No nits.

Evidence: `docs/reviews/rev-motion/b45-pC-*.jpg` (three files).
