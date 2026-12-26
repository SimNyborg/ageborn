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
