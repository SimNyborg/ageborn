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
