# SCENE-AUDIT: the battle backdrops that do not add up (owner item 56)

**The owner's words (2026-12-24, translated):** "Many of the backgrounds are very AI-like, with illogical things such
as crooked roofs and things that make no sense. Fix it, so the backgrounds become beautiful and logical, not AI-like,
so you get an impressive feeling of playing the game."

You are a strict environment art director with an architect's and a naturalist's eye. Your job is the inventory that
the fix will work from: every element in Ageborn's battle backdrops that is illogical, impossible or generator-like,
and for every scene what it needs to feel impressive. You change no art and no code.

S = `/tmp/claude-0/s/448263306536/scratchpad`.

## Read first

- `CLAUDE.md` (the "No AI tells" hard rule, "Beautiful and well animated", "Art is swappable").
- `docs/research/ai-tells.md`: Part 3 (ART), especially ART-9 "Backdrops that do not add up", and Part 8 (the pass).
- `docs/art-round/backdrops-1.md` (the last job on these scenes, batch B3) and the "Job 5" section of
  `docs/art-round/reports/world-d.md` (what was changed and why).
- `art/blender/README.md` ("Detail standard"), `docs/art-style.md` and DESIGN A11 (the game's style: chunky cartoon,
  cel shading, consistent shapes and palette).

## What to audit

The 24 battle backdrop scenes: 8 ages (Stone, Bronze, Medieval, Gunpowder, Industrial, Modern, Future, Cosmic), each
with `classic` and two named scenes. They are Blender scenes (`art/blender/world/scenes/<age>.py`, with `common.py`,
`kit.py`, `fauna.py`) rendered into layers installed at `public/art/backdrops/<age>/<scene>/` (`back`, `far`, `mid`,
`props`, with `layers.json`). Players see them in every battle and choose them in Customize (Bases and Backdrops).
Also look at any other scenery a player sees often (the Home diorama's background, the War Path map) and say whether
the same problems appear there.

Trees:
- **Now:** a new worktree `S/wt-scene-audit` from branch `orch-check` (`git worktree add S/wt-scene-audit -b
  scene-audit orch-check`), the tree that becomes the next release.
- **Live:** `S/wt-review-before` (main 35372c9, what players have today), for comparison only.
- Existing material you may use: WORLD-D's renders and boards in `S/world-d/render/` and `S/world-d/boards/j5/`, and
  REVIEW's in-game frames in `S/review/j10/item4/` (read only; do not write there).

## Method

For each scene:
1. Look at it as a player does: in a battle at 844 x 390 and 1280 x 720 (the game's own capture scripts or Playwright
   through `S/bin/capture.sh AUDIT ...`; a dev server on ports 8224-8226), and as a still at full resolution (the
   composed layers, and 200% crops).
2. List every element that does not add up, each with a crop saved to `S/scene-audit/crops/<age>_<scene>_<n>.png`:
   - **architecture:** crooked or sliding roofs, roofs that do not sit on their walls, leaning walls, ridgelines that
     wobble, towers without footing, doors and windows at the wrong scale or place, structures that could not stand;
   - **function:** windmills without sails, bridges that join nothing, stairs to nowhere, ships on land, smoke without
     a source, walls with no way in, defences facing the wrong way;
   - **nature:** impossible trunks and branches, fronds or leaves detached from their plant, floating rocks or islands
     without a reason in the age's fiction, water that runs uphill or ends in the air;
   - **scale and space:** houses, trees, people and the troops on the lane at inconsistent scales; more than one
     horizon; a sea line above the land; layers that contradict each other's perspective;
   - **light:** more than one light direction, shadows that disagree;
   - **repetition and template:** identical props repeated in one view, evenly spaced rows, the same composition reused
     across scenes;
   - **period:** anything that does not belong to the age.
   For each: what it is, where (layer and position), severity (S1: wrong at game scale, a player would notice; S2:
   wrong on a closer look; nit), and the fix in the scene's own world (for example: "the windmills get four lattice
   sails that turn slowly as ambient motion", "the roofs sit square on their walls with a straight ridge and eaves").
3. **Impressiveness:** what the scene needs so that a battle in it feels big and special in Ageborn's own style: one
   clear hero landmark that tells the age's story, depth in three or more value-separated planes, a foreground that
   frames the lane, ambient life (smoke, birds, sails, waves, lights), what to remove (clutter, filler, repeats). Keep
   it concrete and achievable in the existing Blender kit, and remember the lane and troops must stay readable on top.
4. Compare with live where it helps the fix (better, worse, the same).

## Output

- `docs/art-round/scene-logic-audit.md` on branch `scene-audit` (commit it; `git add -f` if docs are ignored):
  a short summary (the patterns behind the problems, so the fix can solve them at the kit level, for example a roof
  builder that cannot slide), then one section per age with each scene's list, its impressiveness note, and a
  priority order for the fix (worst first).
- Deliver progressively: after each age's section, commit and message the orchestrator (`SendMessage` to `main`) with
  the age's S1 count and the commit, so the fix can start on the first ages while you continue. Start with the ages
  that look worst to you.
- Commit at least every 45 minutes. Never push. Do not edit anything outside the report and `S/scene-audit/`.

## The machine

4 cores and 15 GB, shared with REVIEW, FACES (Blender renders), POLISH, SIG-ART and AUDIO. Captures through
`S/bin/capture.sh AUDIT`, anything heavy through `S/bin/heavy.sh AUDIT`. Keep `S/scene-audit/` under 1 GB.
