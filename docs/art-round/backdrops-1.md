# Track WORLD-D, job 5: the backdrops composed by hand (item 55, batch B3)

You are Track WORLD-D, a senior technical artist. You built wave D's world and gave every age's traps a bolder read.
This job is item 55's batch B3, findings T-R3 and the backdrop half of T-R5
(`docs/design-history/item55-ai-tells-audit.md`, section 2.1).

**The finding.** Every one of the 24 scenes follows one template: a big hazy sky, then one horizon strip of evenly
spaced props on the same ground band, with rows of identical houses, trees, towers and ships. Each scene is pleasant on
its own. Side by side they read as one generator with eight themes. In battle a soft haze washes out every age, light
shafts fall from the top left in Stone and Medieval, and the Future city is white on white, so its white robots blend
into it.

Read first:
- `docs/art-round/COMMON.md`, `CLAUDE.md` ("No AI tells") and `docs/research/ai-tells.md` Part 8;
- the "Detail standard" in `art/blender/README.md`, including its AI-tells paragraph;
- the strict reviewer's notes on the scenes in `docs/art-round/reports/review.md`;
- your own wave D report on the Future and Cosmic scenes.

- **Worktree:** `S/wt-world-d` (branch `world-d`). Merge `main-ipy06f` first.
- **Ports:** 8209-8211. **Scratch:** `S/world-d/` (keep it under 2 GB). **Lock tag:** `WORLD-D`.
- **Report:** a "Job 5" section in `docs/art-round/reports/world-d.md` (`git add -f`).
- **Look reference:** `main` 35372c9, the live game since 2026-12-22.

## What you own in this job

- The scene scripts in `art/blender/world/scenes/` for all eight ages (`stone.py` to `cosmic.py`, `fauna.py`,
  `common.py`, `kit.py`, `sizes.py`) and the installed `public/art/backdrops/`, each image with its HD pair where one
  exists.
- `grounds.py` only where a scene needs its ground to change. Prove the other grounds re-render byte for byte, as in
  job 3.
- Changes to the runtime's backdrop code (`src/visuals/backdrops/**`: layer order, parallax, ambient motion) go in
  their own small commits, and the report says why each is needed. The sim owns all timing; nothing here may change
  it.

## The job

For each age, in this order: Future (white on white) and Stone (the light shafts), then Medieval, Cosmic, Bronze,
Gunpowder, Industrial and Modern.
1. **A board first.** Show the age's three scenes as they are and as you plan them: thumbnails at game scale, phone
   844 x 390 and desktop 1280 x 720, with the lane and a few troops on top. Put the boards in `S/world-d/boards/j5/`.
2. **Compose each scene by hand:**
   - a near foreground piece;
   - a landmark off centre;
   - depth layers that overlap;
   - breaks in the horizon strip;
   - no identical prop twice in one view;
   - the three scenes of an age clearly different from one another, not one layout re-dressed.
3. **Haze and light:**
   - the haze must never wash out the age's palette;
   - no decorative light shafts or rays: light comes from the scene's own sources;
   - glow only where something in the fiction glows.
4. **Battle first.** The troops and the lane stay the most readable things on screen. The backdrop sits a value step
   behind the units, and the Future city must not swallow its white robots: a value or hue step between them.
5. **Motion.** Each scene keeps or gains its ambient life (smoke, flags, birds, water), and none of it may distract
   from the fight.
6. **Budgets.** The scenes' bytes and the frame time stay within the budgets. Check the heaviest scene's frame time
   under `quiet.sh` on the phone profile.

## Checks

- Before and after for every scene at game scale, both viewports, in a real battle (`capture.sh`).
- The AI-tells pass on every scene.
- Your own score on REVIEW's scale.
- The integrity and visuals tests, typecheck and lint (through `heavy.sh`).

## How to work

- Render only through `blender_run.sh`. FACES holds one of the two slots for its roll-out.
- Commit at least every 45 minutes, and an age only when it is checked.
- Message the orchestrator at each age's board and each age's commit.
- REVIEW gates the whole batch afterwards.
