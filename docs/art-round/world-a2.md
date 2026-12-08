# Track WORLD-A, job 2: the decoration pass (the reviewer's S1 on world part 2) and its nits

You are Track WORLD-A, a senior technical artist. The agent that did part 2 has ended; its brief
(`docs/art-round/world-a.md`) and its report (`docs/art-round/reports/world-a.md`) hold everything it learned. Its
scripts and look-dev tools are in `S/world-a/tools/` (not committed; reuse them). Read `docs/art-round/COMMON.md`
first.

- **Worktree:** `S/wt-world-a` (branch `world-a`). First run `git merge main-ipy06f`.
- **Ports:** 8167-8169.
- **Scratch:** `S/world-a/`.
- **Lock tag:** `WORLD-A`.
- **Look reference:** `AGEBORN_LOOK_REF=9183c2c`.
- **Report:** add a "Job 2" section to `docs/art-round/reports/world-a.md`.

## Why

The strict review of part 2 (`docs/art-round/reports/review.md`, "Job 2") scored the part 3.36 against the gate's 3.5.
The base, the six skins, the scene birds and the code flocks pass on their own (3.52). The 22 decorations, at 3.27,
hold the part under the bar. Read the review's "The decorations" and "Findings" sections in full: they name, prop by
prop, what reads at 50 px and what does not, with examples.

## Scope, in this order

1. **S1-a: the eight kept-look props to the standard, with their team share kept.** These are the three team banners
   (Royal Standard, Regiment Colours, Neon Banner) and the five props with a small team zone (Hide Banner, Star Walker,
   Mammoth Tusks, Knight Helm, Shield Rack). Pay for the lifts with team area instead of skipping them:
   - **Put the new shape in team colour where it fits.** The Knight Helm's team shield gained +10.6 points of team and
     the Knight Statue's team-dark tabard +8.1. In the same way: the tusks' leather knot in team-dark, a team plume on
     the rack's helmet or a second team shield, a team patch on the Star Walker's suit, a team-dyed strip on the Hide
     Banner's cairn.
   - **Or grow the small team zone** by the 1.6-2.5 points the lifts cost.
   - **On the three banners**, lift only what is not cloth (pole, finial, foot, plinth), and try leaving the cloth's
     material as shipped (no team kind, `team_core` 0). Measure with `look_world`.
2. **S1-b: every new shape a clear value step at 50 px in a phone battle.**
   - The step must be at least 6 lu across its short side where the prop allows, and light on a dark part or dark on
     a light one.
   - **The eight that do not read:** the Hide Banner's cairn, the Royal Standard's foot, the Regiment Colours' step,
     the Neon Banner's display, the Gas Lamp's sign, the Star Trophy's moon, the Shield Rack's helmet and the Cactus's
     pup.
   - **The five weak ones, where it is cheap:** the Fern, the Star Walker, the Plasma Brazier, the Mammoth Tusks and
     the Crystal Flower.
   - **The reviewer's examples:**
     - the Gas Lamp's sign 8 x 5 lu in cream with a dark rim;
     - the cactus pup with a pink bloom, or a pale saucer;
     - the moon in warm gold off the pale ring;
     - a pale limestone cairn with dark gaps;
     - the rack's helmet with a dark visor slot.
3. **Lift the props whose only change reads small at 50 px**: the Fern, the Lion's ball, the Owl, the Cup, the Plasma
   Brazier and the Crystal Flower. Give each a stronger top-light and shadow split, or a second clear accent.
4. **The target:** the decorations' mean 3.5 (each at least 3.3), so the part reaches the gate.
   - The contracts and checks are unchanged: `look_world` against 9183c2c (pixels, colour, team per frame and visible,
     size and glow points), and the Customize atlas at most 90 KB. Plan the atlas budget first; it was at 89.1 KB.
   - Commit in batches of four to six props.
5. **The review's nits:**
   - **Nit 1, the Stone base:** a few strata lips with a chipped or darker edge, so they read as rock ledges at desktop
     scale. Small; keep every contract.
   - **Nit 2, Glacier Valley:** fewer, longer, curved crevasses with a lit lip, so they read as ice and not as rows of
     dashes. `scenes/checks.json` stays green, and frame time is measured.
   - **Nit 3, the code flocks:** the orchestrator approves moving their band 60-100 lu lower in the drift code
     (`src/visuals/backdrops/lighting.ts`, or wherever the drift's height is set), so a desktop shows them fully under
     the HUD and a phone's sky gets some life. Check every age on a phone and a desktop, and keep the drift tests
     green.
   - **Nit 4, Home's and the War Path's birds:** the orchestrator approves replacing the side-view bird paths in
     `src/ui/screens/warPath/skyArt.tsx` (`Flock`) with the gull-wing look of the code flocks. Change the paths only,
     not the motion. Check Home and the War Path at 844 x 390 and 1280 x 720, in motion and under Reduce motion.
   - **Nit 5, the sheet sizes:** if a lower palette or dither setting brings the Bone Lodge's (85 KiB) and the
     Acropolis's (77 KiB) sheets nearer 65 KiB with no visible loss, take it.

## Rules

As in COMMON:
- Commit at least every 45 minutes, and message the orchestrator (`SendMessage` to `main`) with the commit at each
  batch and at least hourly.
- Run Blender only through `S/bin/blender_run.sh WORLD-A ...` (one slot; WORLD-B uses the other), and captures
  through `S/bin/quiet.sh`.
- Before each commit, run the tests of what you touched, the typecheck and lint.
- At the end, capture the evidence on the reviewer's scenarios (`S/review/j2/scen-j2.json` `d_*`, `screens-j2.json`
  `deco_*`, the same seeds) and give your scores.
