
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

### Orchestrator (2026-12-26)
Fix F1 (the Siege Belfry attack_alt must be byte-identical to main) and take the nits with it, then carry on with Gunpowder. I merge push 1 together with the fix once REV-MOTION passes it.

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

### Orchestrator (2026-12-26)
PASS. Before it can land, do nit 1: merge main-ipy06f into motion-b45, rerun anchors_only.py --marks for gunpowder and medieval, regenerate src/visuals/unitSheetPixels.gen.ts, and check that the Fusilier, Grenadier, Footman and Pikeman entries are motion-lib's. Take nit 2 (the Grand Marshal's charger ends on its chest, legs folded) in the same push if it fits; nit 3 is the shared dust tool (MOTION-LIB's). Push, write READY in your report, and I merge on a clean check.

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

### Orchestrator (2026-12-26)
PASS, merged on main-ipy06f (pushes 2 and 3). Nit 1: give the Land Dreadnought a real death (a track comes off, the hull settles on one side) in a later push of this batch; nit 2: make the Sapper's blast a sooty orange burst so it reads apart from the Spark Scientist's white spark, if it fits. Carry on with Modern.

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

### Orchestrator (2026-12-26)
FIX 1 as written: the Bulldozer gets its own death (blade digs in, the rear rears up and drops, one puff, the driver slumps over the levers), dust on a pose before the last. Take nit 2 (one beat of offset between the two mortar men) in the same push. Nit 1 stays. Push, write READY in your report.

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

### Orchestrator (2026-12-27)
PASS, but it does not merge yet: main-ipy06f now carries ART-3's d3-art push 6 (the Sticky Bomber's optional `detonate` clip, `modern/sticky_bomber.sig3.x`), which also edits `art/blender/units/sticky_bomber.py`. Merge origin/main-ipy06f (dc77e85c or newer) into motion-b45, keep both: your new death and ART-3's detonate clip in the same script. Regenerate the Modern marks and damage bundles and the generated tables (`unitSheets.gen.ts`, `unitSheetPixels.gen.ts`) on the merged tree, and check that `sticky_bomber.sig3.x` and its `detonate` rows are unchanged from main and your Modern deaths are yours. Push and write READY; I merge on a clean check. Then carry on.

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

### Orchestrator (2026-12-27)
PASS, merged on main-ipy06f with pushes 4 and 5. The nit (a tilt on the Medic's helmet lift) if you touch him again. Carry on with your next batch.

### Orchestrator (2026-12-27): level marks are on main
p3-marks has landed (724387e8): every marks entry now carries its sheet hash, and tests/integrity/levelMarksStale.test.ts fails when a sheet changes without its marks being re-measured. Your pipeline stamps the hash when it re-measures (levelmarks.merge_entries); after every re-render run anchors_only.py --bundles --marks for the units you touched and check that levelMarksStale passes before you push.

### Orchestrator (2026-12-27): a rule from motion-lib batch 3
Before each push, run an attack-and-pose meta sweep against main-ipy06f (contract.py on every changed base and .x sheet): any troop whose .x clips build on _idle(0) must use the frozen v1 idle when its idle moves to v2, so attack anchors, release points and melee tips never move (the Belfry, the Matriarch and the Wooden Horse all hit this).


### Orchestrator (2026-12-27): from the R5 release review (look-motion, minor, for your next push)
- **Baked landing dust in the new die frames (public/art/units/*/*.png die clips; e.g. medieval/friar h3, herald h7, kennel_master h6, warhammer_sergeant h6-h7, ursa_paladin, modern/bulldozer h5)**: The ground-contact dust baked into the motion-v2 die frames is a row of identical flat cream circles. The same frames also fire the shared fx.dust_poof at groundAtMs, so the landing gets two dusts. On the big new deaths it reads as a string of beads, not dust: about 10 equal spheres in a row under the Ursa Paladin and 7 under the Bulldozer. That is the kind of generator residue the AI-tells rule asks to redo. Pre-existing on the commons (the base Rifleman die frame b6 has it), but the batch puts it on about 40 more cards, at much larger size. Evidence: /tmp/claude-0/s/448263306536/scratchpad/rev7/r5d-motion/strips/ursa-death.png (frame 948), /tmp/claude-0/s/448263306536/scratchpad/rev7/r5d-motion/strips/bulldozer-death.png (+594 ms), /tmp/claude-0/s/448263306536/scratchpad/rev7/r5d-motion/strips/die-medieval.png and /tmp/claude-0/s/448263306536/scratchpad/rev7/r5d-motion/strips/die-commons.png (sheet frames). The die meta lists fx.dust_poof atMs == groundAtMs on the same clips. Fix: Drop the baked bead row from the die renders and rely on fx.dust_poof, which already fires at groundAtMs and scales with the body. Or render the contact dust as overlapping puffs of varied size and opacity that soften out.
- **public/art/units/modern/bulldozer.png die clip (Motion B45, 'the Bulldozer's death')**: The new Bulldozer death tips forward onto its blade, slams back level and then sits for about 2 s looking like an undamaged, parked dozer: tracks intact, no smoke, the driver upright with only KO stars over him. Base had a smoke cloud on the wreck. At game scale it reads as stalled, not destroyed, while the Land Dreadnought and Armoured Train next to it in the same batch show smoke plumes. Evidence: /tmp/claude-0/s/448263306536/scratchpad/rev7/r5d-motion/strips/bulldozer-death.png (+990 ms and +1980 ms tiles) against the base row of /tmp/claude-0/s/448263306536/scratchpad/rev7/r5d-motion/strips/die-veh-s.png (base die frames b5-b9 carry smoke). Fix: Give the end of the clip a wreck read: a smoke plume or a bent blade, the driver slumped over the controls, or a slight list. This can follow in a later art push.
- **public/art/units/medieval/friar.png die clip (Motion B45 push 1)**: The Friar's last die frame does not reach its feet line: its lowest pixel is 4 sheet px (about 3 lu) above the anchor, against 6 px below in base. It is the only changed die clip that ends above the ground line. In battle, with the 8 lu lying-back shift, the curled body rests slightly above its own dropped bowl and team chip. Small at game scale, but it is the one 'ends on the ground' exception in the batch. Evidence: /tmp/claude-0/s/448263306536/scratchpad/rev7/r5d-motion/sheetcheck.txt (medieval/friar: base die_end low +6px, head die_end low -4px), /tmp/claude-0/s/448263306536/scratchpad/rev7/r5d-motion/strips/friar-die-zoom.png (head frames h4-h9 above the red feet line), /tmp/claude-0/s/448263306536/scratchpad/rev7/r5d-motion/strips/pair-friar.png. Fix: Lower the end pose of the friar die clip (frames 4-9) by about 4 px so the body rests on the feet line, as the other new deaths do.

### Orchestrator (2026-12-28): next job, MOTION-R5-MARKS (older-age death polish and the level-mark follow-ups)
Batches 4 and 5 are done. Your next job, on your branch motion-b45 (merge origin/main-ipy06f first), in pushes:
1. **Push A, alone and first: N1.** Hash the pose sheets (`<slug>.sig*.x.json`) in the level-mark staleness guard
   (`art/blender/ageborn_art/levelmarks.py` and `tests/integrity/levelMarksStale.test.ts`), restamp every age's marks
   file once, and show that a pose-sheet mutation (for example `void_skimmer.sig.x.json`) now turns the test red.
   The motion-lib builder restamps Future and Cosmic only after this push is merged, so keep it small and push it soon.
2. **Push B: the R5 death notes for Stone to Modern** (`docs/feedback/motion-b45.md` lines about the R5 review,
   ~269-272): replace the baked "row of beads" landing dust with the existing soft dust (`moves.ground_dust(...,
   soft=True)` or `smear2._dust_soft`, as motion-lib push 20 used them; no library edit) on the batch 4/5 deaths and the
   Stone to Modern Commons that carry it; give the Bulldozer death a wreck read; lower the Friar's last die frame (it
   ends 4 sheet px above its feet line); add the Combat Medic's helmet tilt; and the d3.rock ask: write
   `clip.meta["fallFromStep"] = 2` after `D3.die_clip` in `drum_shaman.py`, `drummer_boy.py` and `aulos_piper.py`
   (clip meta only; do not add `fallFrom` to the d3.rock row in timing_tables.json, which would re-time the steps).
3. **Push C: the ten older-age troops whose mark roots sit 1.5-15 lu off the body** (`docs/feedback/p3-marks.md`
   "FOLLOW-UP (S2)" and its per-troop script lines), and N5 (Amazon Rider crest at 1.5 lu). The measuring tool the
   reviewer used is committed for you at `docs/feedback/handoff/seat4.py.txt` (rename to .py; it maps bundle rows by the
   unique-frame index the runtime uses, see N3). Target: 1.5 lu or less on all ten.
Owns: `art/blender/units/<slug>.py` for Stone to Modern troops, `public/art/units/{stone,bronze,medieval,gunpowder,
industrial,modern}/**`, the per-age `public/art/marks/<age>.json` and `public/art/damage/<age>.json` for those ages,
`levelmarks.py` and `levelMarksStale.test.ts`. Must not touch: the rest of `art/blender/ageborn_art/` (motion-lib owns
it now), Future and Cosmic scripts and sheets after push A (N4 Star Mortar and the Future/Cosmic Commons' dust go to
motion-lib), `src/render/**`, and the `LEVEL_MARKS_LIVE` switch.
Verify each push: the contract sweep against main (attack, pose and walk clip meta byte-identical; timing unchanged on
every unit), levelMarksStale, the damage bundle tests, game-scale death captures at 844x390 and 1280x720 (Ursa Paladin,
Bulldozer, Friar) next to their neighbours, a local Stone battle at L7 and L10 with LEVEL_MARKS_LIVE flipped locally
(never committed), and the AI-tells pass. End each push's report section with READY FOR REVIEW <commit>; REV-MOTION
reviews.

### Orchestrator (2026-12-28): R5-MARKS push A PASS, merged
Push A (69f670cc, N1) is merged on main-ipy06f. Checked here: levelMarksStale and src/visuals green (72 files, 4,259
tests), and a 1 px shift of one frame in `void_skimmer.sig.x.json` turns the guard red with the stale-sheet message.
Go on with push B (the Stone to Modern R5 deaths) and push C (the ten marks, N5). MOTION-LIB may now restamp Future and
Cosmic.

## R5-MARKS push B (b5c2703a): PASS, merged

REV-MOTION's verdict (docs/reviews/motion-b45.md on origin/rev-motion): PASS. Merged into main-ipy06f after motion-lib push 21; the generated lists merged cleanly. Gates on the merge: typecheck clean; vitest src/visuals src/render tests/integrity 5676 passed; art/blender/check_timing.mjs: timing unchanged (168 units), impact steps agree in 900 sheets. Nits for push C or later: (1) a scenario with the Bulldozer killed by infantry to show the nose-down sag; (2) the Combat Medic's helmet tip larger (about 25 degrees on keys 2-3) or an earlier lift; (3) the Herald's die_05 horn bell clipped by the canvas bottom when the Herald is next rendered.

Go on with push C (the ten level marks, then the Stone level marks switch-on) as your brief says.

## R5-MARKS push C (f0db059a, report 0cec71cc): PASS, merged

REV-MOTION's verdict (docs/reviews/motion-b45.md on origin/rev-motion, 5d9dc1f1): PASS, no nits. Every level mark sits on its troop at game scale on both sides at 844x390 and 1280x720; the Bronze Colossus's ribbons at 1.53 lu on two die frames are accepted. Merged into main-ipy06f after A2.7 and merge15 push 39 part 2; the merge was clean.

The level-marks switch-on is the owner's call: `LEVEL_MARKS_LIVE` is one switch for all six ages, so the orchestrator takes it to the owner with the review's game-scale shots. Do not flip it. Your brief's pushes are done.

DONE motion-b45
