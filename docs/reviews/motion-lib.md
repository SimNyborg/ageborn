# Reviews: motion-lib (MOTION-LIB, owner item 57, batches 2 and 3)

Reviewer: REV-MOTION (cloud). Sections are added newest last. The earlier verdicts (batches 0 and 1) are in docs/feedback/motion-lib.md.

## motion-lib batch 2 push 11 (dc8829da) (REV-MOTION): PASS

Reviewed: dc8829da (report f2a391ab), the Future and Cosmic machines' death dust. Compared against origin/main-ipy06f in a worktree.

**Scope.**
- The six unit scripts each change only the frame key of their `ground_dust` overlay. The Hover Bike's second puff moves from frame 8, which its clip does not have, to frame 6.
- The sheets of those six units change (plus the Walker Mech's Kaiju skin), and so does `unitSheetPixels.gen.ts`.
- No other live sheet changed. No sim, content or src code changed. It merges cleanly into main-ipy06f 6b8839a3.

**Clip contract.**
- Sheet JSON is valid. Only the Walker Mech's two JSONs moved, and only in atlas positions: 52 `x`/`y` changes and 4 frame widths of the dust frames. Every clip's `sequence`, `durationsMs`, anchors and `fx` match main.
- `check_timing.mjs`: the motion-lib units are unchanged. The only lines it lists are ART-3's three pose clips, which main-ipy06f merged after this branch was cut.
- I compared every frame's pixels against main. Only die frames 4 and 6 change in content. The other frames differ by at most a few dozen palette pixels, which is re-encode noise you cannot see.

**Motion.** The baked dust now sits on the contact frame. On all six units it starts at exactly the runtime `fx.dust_poof` time in each die clip's `fx`:

| Unit | Dust starts |
|---|---|
| Walker Mech | 607 ms |
| Crab Mech | 542 ms |
| Hover Bike | 455 ms and 637 ms |
| Hover Tank | 392 ms |
| Swarmling | 384 ms |
| Void Skimmer | 441 ms |

- Die strips before and after (`docs/reviews/rev-motion/ml-p11-die-strips-future.jpg`, `...-cosmic.jpg`; main on top, branch below in each pair): the puff now lands with the knees, belly or hull on the ground, not on the settle.
- Live capture at 844x390 and 1280x720, the same seed on both builds (three machines per side, Future and Cosmic): the Hover Tank's dust now shows on the step the hull lands, one step earlier than on main. Evidence: `docs/reviews/rev-motion/ml-p11-hover-tank-dust-844.jpg` (main on top). Everything outside the dust is identical frame for frame.

**Checks on dc8829da.** typecheck 0, lint 0. `vitest run src/visuals tests/integrity`: 91 files, 4,384 passed, 1 skipped.

**Nits:**
1. Void Skimmer `die` (pre-existing, not this push): after the sit on frame 4 (441 ms), frame 5 lifts him back to almost his standing height before he pitches forward. This is the same rock-back as the Harpoon Gunner nit of batch 1. Keep the rise to a few lu, or spread it over two steps, when the Cosmic Rares and the other batch 2 notes come round.
2. The `ground_dust` puffs read as a row of near-equal beige discs drawn in front of the body: Walker Mech frame 4, Hover Tank frame 4 over its skirt. At game scale it passes. On the card stage it looks generic. When the library next moves, vary the puff sizes and let some puffs sit behind the feet or hull.

ART-3 can render the Hover Tank's drop clips from this script once it is merged.

## motion-lib batch 2 push 12 (efb007a2) (REV-MOTION): FIX

Reviewed: efb007a2 (report 9b8b4806), the C8 march for Bronze and Medieval. Compared against origin/main-ipy06f in a worktree. It merges cleanly.

**What passes.**
- **Scope:**
  - `moves.py` adds the opt-in `march_gait`/`march_v1`. `check_walk.py` classes the five troops G2.
  - Five unit scripts, and the sheets of the Hoplite (and Marble), Phalangite, Shield Bearer, Footman (and Tin Can) and Pikeman, plus their damage and mark rows.
  - No other troop, sim, content or src code changed. A troop on `jog_gait` keeps the old path.
- **Contract:**
  - Parsing the meta of all seven sheets, only `walk` changed. Frames, cycle, `gaitSpeedLuPerS`, height, feet and anchors are the same.
  - Every other clip's pixels match main apart from re-encode noise (under 50 px a frame).
  - `check_timing.mjs`: unchanged on all 168 units.
  - typecheck 0, lint 0. `vitest run src/visuals tests/integrity`: 92 files, 4,387 passed, 1 skipped, the level-mark tests included.
- **`check_walk.py` on the branch:**
  - All five pass G2 with drift 0.00-0.05 lu, down from 0.12 on main.
  - The Footman's G1 gap failure on main (4.0 under 5.0) is gone.
  - The Greatsword Knight, kept as is, still passes G3.
- **The weight lands on the plant.** Measured on the sheets, each troop's body is lowest on the walk's new contact steps (1 and 5).
- **At game scale** (844x390, each troop tracked alone, every frame against main):
  - The Hoplite now walks steady. The aspis no longer swings 18 degrees with each step, and the bob is smaller and heavier. It reads as a hoplite on the march, not a jogger with a shield. Evidence: `docs/reviews/rev-motion/ml-p12-hoplite-march-844.jpg` (main on top).
  - The pike carriage is calmer too.

**FIX.**
1. **(S2) Pikeman: the feet merge into one blob for most of the cycle, so he glides.**
   - Where: `art/blender/units/pikeman.py` (the march gait), sheets `medieval/pikeman.*`.
   - Problem: `check_walk.py` gives him `apart 2/8, gap 0.0` (main: 4/8, 6.0). At phone scale the two boots read as one dark shape in about two thirds of the frames. Under the long tunic and the diagonal pike, the feet are the only thing that says he is stepping. Without them he slides along the ground, which is exactly what the march was meant to cure.
   - Evidence: `docs/reviews/rev-motion/ml-p12-pikeman-feet-844.jpg` (2.5x crop of his lower body, every second frame of one cycle at 844x390; main on top) and `ml-p12-pikeman-march-844.jpg`.
   - Fix: keep the march's stance and bob, but give him a visible stride at double support: the front heel ahead and the back toe behind. For example, keep more of the heel kick (`kick` about 0.7 instead of 0.4) or spread his `LEGS` stance for the march. Aim for at least main's `apart 4/8` and a gap of 5 or more. Check the feet frame by frame at 1x.

**Nits.**
1. The Footman measures `apart 3/8` (main 4/8). It reads at game scale because his shield and tabard hide less, but check him with the same change if it is cheap.
2. The report says the march keeps "the touchdown frames". The sheets' measured `contacts` moved from steps 0 and 4 to 1 and 5. `naturalSpeedLuPerS` rose about 1% (86.7 to 87.7; Shield Bearer 81.2 to 81.8), and `strideLu` with it. The sim reads neither, and the view uses both consistently (gait rate, footfalls and the step-and-stop's contact frame now land where the body is lowest), so I accept it. Correct the report, and say so when MOTION-B45 copies the pattern.

Next push: the Pikeman fix can ride with Gunpowder and Industrial, or come alone.

## motion-lib batch 2 push 13 (f199577c) (REV-MOTION): PASS

Push 12 F1 (the Pikeman's feet) is fixed, and the C8 march now covers the Fusilier, Grenadier and Carbineer. The Iron
Mantlet keeps his push walk, which I agree with: he is hidden behind the cart and his files are as on main.

What I checked:

- Scope. Only the march troops' scripts and sheets (with their skins), `march_gait`'s new `toe_off` and `heel_strike`,
  `check_walk.py`, the re-measured marks and damage files and `unitSheetPixels.gen.ts`. No sim, content or src code.
  Merges cleanly into main-ipy06f.
- Clip contract. Only `walk` changed on all 12 sheets. Every walk keeps its sequence and durationMs. The contacts move
  from steps 0 and 4 to 1 and 5, and speed and stride rise about 1%. The report now says so (push 12 nit), and the
  view uses both consistently. No attack, idle, hit or die changed. No clip removed.
- check_walk at 1x: Pikeman apart 4/8, gap 5.0 (push 12: 2/8, 0.0; main 4/8, 6.0). Footman 3/8, gap 7.0. Fusilier
  4/8, Grenadier 4/8, Carbineer 3/8, all pass G2. On main the three Gunpowder and Industrial troops fail G1 (apart 2
  or 3 of 8), so the feet read better than before. The Iron Mantlet still fails on main and here (apart 1/8, gap 0);
  that is pre-existing and not touched.
- Checks. typecheck 0, lint 0, check_timing passes, vitest `src/visuals tests/integrity`: 92 files, 4390 pass, 1
  skipped (level marks included).
- Motion. Walk strips at x2 next to main, and tracked battles at 844x390 (Fusilier, Grenadier, Carbineer) and
  1280x720 (Pikeman, Footman), main beside the branch. The march reads: upright, the weight drops onto the planted
  foot, the musket and pike stay steady at the port, and both boots show as two shapes on every plant. No sliding and
  no float at game scale. The Grenadier keeps his waddle, which keeps him apart from the Fusilier.

Nits:

1. Merge note for the orchestrator: `public/art/marks/medieval.json` and `public/art/damage/medieval.json` conflict
   with motion-b45 push 1 (adjacent one-line entries: footman and pikeman here, friar, mangonel_cart and siege_belfry
   there). Take each branch's own lines, or rerun `anchors_only.py --marks` for Medieval after merging both.
2. The Pikeman's bob is 6.0 px against 4.2 to 4.4 for the other march troops. It reads as a heavier step with the pike,
   which suits him, but keep an eye on it beside a Footman in the same column.

Evidence: `docs/reviews/rev-motion/ml-p13-walk-strips.jpg` (main then branch, Fusilier, Grenadier, Carbineer,
Pikeman), `ml-p13-march-844.jpg` and `ml-p13-march-1280.jpg` (main left, branch right).

## motion-lib push 14 (f416dcad) (REV-MOTION): PASS

The C8 march for Modern (Rifleman, Bazooka Trooper, SMG Squad, Rifle Grenadier) and Future (Photon Knight, Pulse
Trooper, Barrier Trooper, Plasma Lancer), and the other batch 2 notes (Asteroid Golem, Cuirassier, Destrier Knight,
Sandbag Carrier, Nova Thrower, Cave Pup). Reviewed at the branch head af2b7a51, where the report commit puts the
unrendered Cosmic march scripts back to main's version.

What I checked:

- Scope and merge. Only those troops' scripts and sheets, `moves.py` (opt-in `bob_scale` and the `unhorsed*2` helpers,
  defaults unchanged), their marks and damage entries, the generated tables and `src/render/hardlightScreens.ts`
  (regenerated with its own tool from the Barrier Trooper's walk; only the walk rows changed, and its test passes). No
  `.sig*` file changed, so ART-3's drop 3 clips are untouched. Merges cleanly into main-ipy06f.
- Clip contract, per clip against main-ipy06f on every changed base and `.x` sheet: no clip removed, every attack keeps
  durationMs, impactAt, its frames and its anchors. The eight walks keep durationMs and sequence; contacts move to steps
  1 and 5 and speed rises 0.7 to 2.8 %, as with the march troops already judged. The deaths keep durationMs, contactStep
  and groundAtMs.
- check_walk at 1x on the eight: all G2 ok. Against main the feet read apart more often (Rifleman 3/8 to 5/8, SMG Squad
  3/8 to 5/8, Pulse Trooper 3/8 to 5/8) and the Bazooka Trooper's merged feet are fixed (2/8 gap 4 on main, now 3/8 gap
  5). Planted drift falls to 0.0 or 0.05 everywhere.
- Checks. typecheck 0, lint 0, check_timing passes, vitest `src/visuals src/render tests/integrity`: 150 files, 5567
  pass, 1 skipped.
- Motion. Walk strips for the eight, and real battles at 844x390 (Modern vs Future) and 1280x720 (Future vs Modern).
  The march reads as a march: a weighted drop on the contact, no float, feet stay planted in the crowd, helmets stay on.
  The Barrier Trooper's bigger bob is right; the shield no longer hides the step. Before and after strips of the notes:
  the golem's rebound now stays seated, the thrown riders no longer hang at the top of the arc, the crumple bounce
  stays flat, and the Cave Pup's belly flop is its own and no longer the wolves' fall.

Nits:

1. Merging with motion-b45 push 4 conflicts in `public/art/marks/modern.json`, `public/art/damage/modern.json` and
   `src/visuals/unitSheetPixels.gen.ts`. Whoever merges second must take both sides of the marks and damage entries
   and regenerate the pixels table, as in push 13.
2. The SMG Squad's bob (4.2) and the Bazooka Trooper's (4.0) sit at the low end next to the Rifleman (5.1). It reads fine
   at game scale; mention only because both carry heavy kit and could sink a little more.

Evidence: `docs/reviews/rev-motion/ml-p14-walk-strips.jpg` (the eight walks), `ml-p14-march-844.jpg`,
`ml-p14-march-1280.jpg` (battle frames), `ml-p14-notes-a.jpg` (Asteroid Golem, Nova Thrower, Sandbag Carrier; main
above, branch below), `ml-p14-notes-b.jpg` (Cuirassier, Destrier Knight, Cave Pup; same order).

## motion-lib push 15 (58b065f6) (REV-MOTION): PASS

The C8 march for Cosmic: Star Legionnaire (and Starlight), Graviton Halberdier, Crystal Guard. Reviewed at the branch
head 51dd12e0.

What I checked:

- Scope and merge. Only the three scripts and their sheets, the Cosmic damage entries and the generated pixel table.
  No `.sig*` file changed. Merges cleanly into main-ipy06f.
- Clip contract, per clip against main-ipy06f on all changed sheets: only `walk` changed. durationMs and sequence are
  kept, contacts move to steps 1 and 5, speed moves by -0.7 to +2.8 %, as with every march troop so far.
- check_walk at 1x: all G2 ok. Feet apart 5/8 on all three (main: 3/8, 3/8 and 4/8), planted drift 0.05.
- Checks. typecheck 0, lint 0, check_timing passes, vitest `src/visuals src/render tests/integrity`: 150 files, 5567
  pass, 1 skipped.
- Motion. Walk strips, and real battles at 844x390 (Cosmic vs Future) and 1280x720 (Cosmic vs Modern). The three
  march in step without floating, the feet hold in the crowd, and the Halberdier's larger bob suits his height.

Nit:

1. The Crystal Guard's bob drops from 6.0 on main to 4.0 even with `bob_scale` 1.35. It still reads as a march, but he
   is the heaviest-looking of the three; a touch more sink would match his shield.

Evidence: `docs/reviews/rev-motion/ml-p15-walk-strips.jpg`, `ml-p15-march-844.jpg`, `ml-p15-march-1280.jpg`.

## motion-lib push 16 (482c7bbc) (REV-MOTION): FIX

Batch 3, Stone: Drum Shaman, Atlatl Thrower, Boulder Hurler, Herbalist, Pelt Rager, Beast Caller, Rockfall Shaman,
Sabertooth, Cave Bear, Elk Chieftain, Mammoth Matriarch (and skins). Reviewed at the branch head e29ecd3d.

What I checked:

- Scope and merge. Only Stone scripts and sheets, the Stone marks and damage files and the generated tables. No `.sig*`
  file. Merges cleanly into main-ipy06f.
- Clip contract, per clip against main-ipy06f on all 24 changed base and `.x` sheets: no clip removed, walks unchanged,
  and 22 of 24 sheets keep every attack's durationMs, impactAt, frames and anchors. The two Matriarch `.x` sheets do
  not (see fix 1).
- Checks. typecheck 0, lint 0, check_timing passes, vitest `src/visuals tests/integrity`: 97 files, 4415 pass, 1
  skipped.
- Motion. Die strips for all eleven, and five of them (Cave Bear, Sabertooth, Elk Chieftain, Pelt Rager, Beast Caller)
  dying at 1280x720 in a scratch `sigfx` scene (local only). Each death uses the troop's own kit and ends on the
  ground. The Matriarch's kids leaping clear first and the Elk Chieftain pitched over the antlers are strong, readable
  beats. No two Stone troops share a death family.

### Fixes

1. **Mammoth Matriarch (and Frost Matriarch), `attack_alt`, `attack_alt_up45`, `attack_alt_up70`: the anchors and the
   release point moved.** The rock throw by the front kid opens on `idle_00`, and its poses are built on the idle,
   so the new idle carried into the throw. Every `muzzle` and `riderMuzzle` key moves by 0.6 to 1.2 lu, and every
   `tuskTip` key by 0.2 lu. The release that the shot spawns from moves from (-16.7, 127.8) to (-17.4, 127.0) on
   `attack_alt`, and likewise on the two aimed variants. This is the same class of change as motion-b45 push 1
   (Siege Belfry). The brief says every attack keeps its anchors. Evidence: `contract.py` against main-ipy06f on
   `stone/mammoth_matriarch.x.json` and `@frost_matriarch.x.json`, and the `release.atLu` diff in
   `src/visuals/unitSheets.gen.ts`. Fix: build the throw's poses and its opening frame on the old idle pose
   (`_idle_v1(0)` or a frozen copy of main's idle key 0), as the Belfry did. Then confirm that the three clips' meta
   is identical to main and that their frames differ by render noise only. The base sheet's `idle_00` can stay new.
   Only the `.x` clips must not change.

### Nits

1. The report says the Cave Bear "rolls onto its side". On the strip it settles flat on its belly in profile, legs
   folded under, much like the Sabertooth's ending at game scale. The motion to get there differs (kneel versus
   plough), so it passes. A real roll onto the side, with the belly and paws toward the camera, would set it apart.
2. The Mammoth Matriarch is at 1.018 of her shipped sheet. That is within the 1.02 gate, but it is the tightest in the
   batch.

Evidence: `docs/reviews/rev-motion/ml-p16-deaths-a.jpg` (the seven bipeds), `ml-p16-deaths-b.jpg` (the four beasts),
`ml-p16-stone-deaths-1280.jpg` (game scale).

## motion-lib push 17 (22571ea9) (REV-MOTION): FIX

The push 16 FIX, the Cave Bear nit and the batch 3 Bronze troops. Reviewed at the report head df76c3eb.

What passes:

- Scope. Only the 21 batch 3 troops (Stone and Bronze, with their skins), their marks and damage files, the
  generated lists and `look2d.py`. No signature sheet changes.
- Push 16's FIX is done. Both Matriarch `.x` sheets keep main's `attack_alt` metadata exactly: anchors, release,
  timing and frame lists. The Cave Bear now lies with its belly and paws to the camera.
- Contract. Every other changed sheet keeps its attack timing, impact, frames and anchors, and its walk, against
  main-ipy06f (88 sheets). `check_timing.mjs origin/main-ipy06f`: timing unchanged, 168 units.
- Checks. typecheck 0, lint 0, vitest `src/visuals src/render tests/integrity`: 155 files, 5616 pass, 1 skipped.
- Deaths. Each Bronze troop has its own death, and none repeats another in the age. The Legion's reel, the Amazon
  Rider's fall over the horse's neck, the Minotaur's trip, the Colossus's kneeling heap and the Hydra's side roll all
  end on the ground, with weight. The Legion's helmet falls off on purpose, as the report says.

What must change:

1. **Wooden Horse, `attack_alt` (the hatch spearmen's jab), both `.x` sheets.** The `nose` anchor moved on every
   frame, from (52.0, 76.3) to (54.4, 72.6). This is the same cause as push 16's Matriarch: `_alt_pose` starts from
   `_idle(0)`, and the idle is now the v2 idle, so the whole throw pose moved with it. `nose` is a melee tip
   tracker (`meleeTipAt` in `atlasCombat.ts`), so the strike point moves too. Evidence: `python3 contract.py
   origin/main-ipy06f df76c3eb public/art/units/bronze/wooden_horse.x.json` reports `attack_alt.anchorsLu`
   changed. Fix: build `_alt_pose` on a frozen copy of main's idle (`_idle_v1(0)`, as the Matriarch does), and make
   frame 0 match it. Then check the `.x` anchors and frames against main again.
2. **Wooden Horse, `die`: a part floats in the final pose.** When the hatches burst, the piece thrown out at the
   back (the left hatch lid, with the emblem) stops in mid-air, about level with the bottom of the flag. It stays
   there on the held last frame, so the wreck ends with a part hanging in the air. Evidence:
   `docs/reviews/rev-motion/ml-p17-wooden-horse-die-end.jpg` (frames 4 to 8 of the installed sheet). Fix: let it
   fall and land on the ground behind the wheels, or keep it on its hinge.

Nits:

- I checked the deaths on the installed sheets, frame by frame. I did not run game-scale captures for this push, so
  I will do them on the next push.

Evidence: `docs/reviews/rev-motion/ml-p17-wooden-horse-die-end.jpg`.

## motion-lib push 18 (6dea7400) (REV-MOTION): PASS

The fix for push 17's FIX (the Wooden Horse), then a clean merge of main-ipy06f. Reviewed at the report head e8871fac.

- FIX 1 is done. The jab is built on the frozen rest pose again. All four Wooden Horse extras files (`.x.json`,
  `.x.png`, `.x.hd.json`, `.x.hd.png`) are byte-identical to main-ipy06f. My contract script finds no attack, pose
  or walk change in any sheet this branch touches. That matches the builder's own sweep of 44 sheets.
- FIX 2 is done. Both hoplites come down and lie on the ground from pose 6: the rear one behind the wheels, the near
  one ahead of the hull. Nothing hangs in the air on the held last frame.
- Game scale, which push 17 lacked. Battle captures at 844x390 (and the Wooden Horse at 1280x720): the Wooden Horse
  wreck settles on the ground and the summoned Hoplites take over, and the Amazon Rider pitches over the neck and
  lies flat. The live content has no Legion (it is a drop 1 card), so I judged it on the sheet in push 17.
- Scope unchanged since push 17. Merges cleanly into main-ipy06f. typecheck 0, lint 0, `check_timing.mjs
  origin/main-ipy06f` timing unchanged (168 units), vitest `src/visuals src/render tests/integrity`: 155 files, 5619
  pass, 1 skipped.

The builder's two notes for later batches are right. The Legion's sig1 `break_*` clips now end on the new idle key 0,
the same frame the idle starts on, so the hand-off is still seamless. The troops that build or reuse frames from
`_idle(0)` must get the frozen-idle treatment when they move to the v2 idle. MOTION-B45 should run the same
attack-and-pose meta sweep against main before each push.

No nits. Batch 3 is complete.

Evidence: `docs/reviews/rev-motion/ml-p18-wooden-horse-die-end.jpg` (sheet frames 4 to 8),
`ml-p18-wooden-horse-death-844.jpg`, `ml-p18-amazon-death-844.jpg`.

## motion-lib push 19 (09e056b3) (REV-MOTION): PASS

The R5 release review's two majors: the Wooden Horse and Matriarch deaths drew their own copies of the troops the sim
summons on death, so four showed instead of two. Reviewed at the report head 6eb04dcb. I missed this at pushes 17
and 18: I checked the deaths on the sheets and in a battle, but not against the summons that appear on the same frame.

- Scope. Only the two troops' core sheets, both Matriarch skins, their marks and damage entries, and
  `unitSheetPixels.gen.ts`. The extras sheets are byte-identical to main and not in the diff. In my contract script
  only `die` changes (on the Matriarch sheets), with no attack, pose or walk change.
- Wooden Horse. The die sheet draws no hoplites now. The hatches burst with a puff, and the pusher stumbles back and
  fades out. In the builder's battle capture (`docs/art-round/motion-lib/r5_wooden_horse_death_844.jpg`) only the
  two live Hoplites stand by the wreck.
- Matriarch and Frost Matriarch. On key 0 the two kids crouch on the ground between her legs. From key 1 on the
  howdah is empty as it falls, and nothing vanishes in mid-air. In `r5_matriarch_death_844.jpg` the two live
  Pebblers are the only kids.
- Merges cleanly into main-ipy06f. typecheck 0, lint 0, `check_timing.mjs origin/main-ipy06f` timing unchanged (168
  units), vitest `src/visuals src/render tests/integrity`: 155 files, 5619 pass, 1 skipped.

No nits. The R5 minors the report defers to the next batch are fine to defer, since none of them is a contract break.

Evidence: the builder's two captures named above. My frame strips of the three die clips matched them.

## motion-lib push 20 (1a7373dc) (REV-MOTION): PASS

The R5 review's batch 3 minors and the push 19 nits. Reviewed at the report head 3ebf69a1, as a focused pass.

- Scope. The 17 batch 3 sheet sets named in the report, their marks and damage entries, `unitSheetPixels.gen.ts`,
  the opt-in library changes (`deaths_v3.py`, `moves.py`, `smear2.py`) and a request to WP4. The Legion's sig1
  `.x` meta is the only change to a signature sheet.
- Contract. My sweep against main-ipy06f: attack, pose and walk meta is unchanged in every changed sheet. Only
  `die` changes, plus the three Legion sig1 `break_*` anchor sets, which move by 0.1 lu to the measured idle key 0.
  That matches the report. `check_timing.mjs origin/main-ipy06f`: timing unchanged, 168 units.
- Checks. typecheck 0, lint 0, vitest `src/visuals src/render tests/integrity` (with `levelMarksStale`): 155 files,
  5620 pass, 1 skipped. Merges cleanly into main-ipy06f.
- The minors, on the installed die strips (`ml-p20-die-strips.jpg`). The Cretan Archer folds at the waist and goes
  over onto his face. The Drum Shaman rolls onto his shoulders, rocks once and settles on his back, and his
  drumstick drops. The Rockfall Shaman slumps on his seat against the staff instead of tipping onto his front
  edge. The Elk Chieftain's rider dives clear of the rack before he lands, and the Amazon comes down over two steps.
  Sabertooth's dust shows on the contact pose only. The soft dust heaps read as dust, not beads.
- Game scale at 844x390, both sides (`ml-p20-stone-left-844.jpg`: Stone troops dying on the left;
  `ml-p20-bronze-right-844.jpg`: Bronze troops dying on the right). The falls land and settle, and nothing looks
  worse than at push 19.
- The Matriarch's kids. I agree with leaving them behind her near legs. Kids in front on die key 0 would show four
  kids beside the two Pebblers the sim spawns on that frame, which is the R5 major again.
- The WP4 request (start the death throw at the fall, not at the blow) is a fair, pre-existing runtime issue. It is
  not this branch's to fix.

No nits.

Evidence: `docs/reviews/rev-motion/ml-p20-die-strips.jpg`, `ml-p20-stone-left-844.jpg`,
`ml-p20-bronze-right-844.jpg`.

## motion-lib push 21 (92e4b803) (REV-MOTION): PASS

MOTION-V2-FC: motion v2 for the 43 Future and Cosmic Rares, Epics and Legendaries, soft dust on the Commons, and N2
and N4. Reviewed at the report head 34d62649.

- Scope. Only Future and Cosmic sheets (236 files with skins), their marks and damage files, the generated lists, the
  scenario file, and two opt-in library changes (`fall_from` in `moves.py` and `deaths_v3.py`). No `.sig*` file is
  in the diff, so the drop 1 to 3 pose sheets are byte-identical to main.
- Contract sweep against main-ipy06f, every changed sheet. Attack, ability and pose meta is unchanged, including
  `durationMs` and `impactAt`. `check_timing.mjs origin/main-ipy06f` reports timing unchanged (168 units) and impact
  steps in agreement. One walk changed: the Holo Decoy's (stride 56.4 to 58.0 lu, speed 91.6 to 94.2, contacts one
  step later). A finding names it: N2 asked for this sheet to be re-rendered because it predated the Photon Knight
  walk it builds from. Its walk now matches the Photon Knight's exactly (same stride, speed, contacts and drift).
  The other changes are idle, hit, die and ready on the R/E/L troops, and dust pixels only on the Commons.
- Checks. typecheck 0, lint 0, vitest `src/visuals src/render tests/integrity` (with `levelMarksStale`): 156 files,
  5646 pass, 1 skipped. Merges cleanly into main-ipy06f.
- Deaths on the installed sheets, all 23 changed die clips (`ml-p21-future-die-a/b.jpg`, `ml-p21-cosmic-die-a/b.jpg`).
  Within each age no two troops share a pose set. Where a timing table repeats, the bodies do different things,
  for example the Jetpack Trooper drops flat, the Attack Drone noses in and the Repair Drone tips onto its back. The
  props behave: the Arc Lobber's tube, the Overclock Engineer's wrench and the Antimatter Rifler's cell come off and
  stay on the ground. The Star Leviathan's riders leave on step 0, so no Moonling is drawn twice, and the Void
  Skimmer's bounce stays low. As the report says, Future and Cosmic will share timing tables once item 15 merges them
  into one age. The poses still differ.
- Game scale, on both sides. At 844x390, the builder's Future-against-Cosmic scenario (`ml_fc_phone`), plus my own
  scene with Cosmic troops dying on the right (`ml-p21-cosmic-deaths-844.jpg`): Swarm Matron, Gravity Sage, Star
  Leviathan and Mothership. At 1280x720, Future troops dying on the left (`ml-p21-future-deaths-1280.jpg`): Chrono
  Titan, Overload Android, Plasma Lancer and Jetpack Trooper. Also the builder's `ml_fc_desktop`. The bodies land
  and stay on the ground. The Mothership now falls once: it breaks up, hits the ground on its rim, settles flat and
  fades (`ml-p21-mothership-844-1280.jpg`, both sizes). Nothing floats or sinks that I could see.
- Batch 2 notes. These were fixed in push 14, and this push changes only dust pixels on those Commons, so nothing
  regressed: the Asteroid Golem's rebound, the thrown riders, the crumple curls and the Cave Pup's own fall. The
  machines' dust is on the contact pose, and the timing check agrees.

Nits:

1. The Mothership lands about 40 degrees on its rim and then rocks flat over roughly 150 ms. That reads as a crash,
   so I would keep it. If a flat belly landing was the intent, the runtime's flyer drop (WP4) owns the tilt, not
   the sheet.
2. The Future-against-Cosmic battle is too crowded to judge single deaths at 844x390. The isolated scenes above did
   that job. A per-troop scenario in `tools/art/scenarios/motion-lib.json` would make the next review cheaper.
3. Drum Shaman (Stone) and Drummer Boy (Gunpowder) still need `fallFromStep` for WP4. Their owners should add it.

Evidence: `docs/reviews/rev-motion/ml-p21-*.jpg` (seven files, 1.5 MB).
