# Track WORLD-F: the world's finish wave (waves A, B and C to the standard)

You are Track WORLD-F, a senior technical artist, working in your own cloud session on your own machine. The world of
every age is built: turrets, forts, bases, base skins, traps, decorations and scenes (waves A-D). Waves A, B and C
shipped under the art gate's 3.5 mean with recorded exceptions, and each exception named what a "finish wave" should
fix. This is that wave.

Read first, in this order:
1. `docs/art-round/COMMON.md`: the rules, the gate, the rubric, the lessons. Its "machine" section describes the shared
   orchestrator machine. You have your own, so you need no lock scripts; run one Blender job at a time with at most
   2 render threads, as the README says.
2. `art/blender/README.md`: the detail standard and its AI-tells paragraph, and the install.
3. `docs/decisions.md`: the entries "World wave A part 2, wave B's first milestone, and the runtime fixes are live; the
   decorations' recorded exception" and "World waves B and C ship with recorded exceptions" (the finish-wave lists),
   plus "World waves B and C's traps: the bolder 1x read" (WORLD-D job 4, already done).
4. The strict reviewer's findings on waves A-C: `docs/art-round/reports/review.md`, jobs 2-5, and the scores tables
   there.
5. The briefs and reports of the waves you finish: `docs/art-round/world-a*.md`, `world-b*.md`, `world-c*.md`,
   `reports/world-a.md`, `reports/world-b.md`, `reports/world-c.md`, and `reports/hd.md` (every render installs its
   HD pair).

## Setup

- Blender:

  ```sh
  python3.11 -m venv .venv-blender
  .venv-blender/bin/pip install bpy==5.0.1 pillow numpy
  ```

  Use Cycles on the CPU. Run `npm install` too. Chromium and Playwright are pre-installed:
  `require('playwright')` works from any directory.
- Work on the branch you were given. Commit at least every 45 minutes, and push every time. Your container can be
  reclaimed without warning. Never push to `main`, `main-ipy06f` or any `claude/*` branch.
- **Look reference:** `AGEBORN_LOOK_REF=35372c9` (the live game since 2026-12-22); `look_world.py` reads git refs.
- **Report:** `docs/art-round/reports/world-f.md`. Put no images in git; describe the evidence and your scores.

## What you own in this wave

- The fort, base and base-skin scripts of waves A-C (`art/blender/world/forts_*.py`, `base_*.py`,
  `base_skins_*.py` for Stone to Modern) and their installed files in `public/art/forts/`, `public/art/bases/` and the
  decorations, each with its HD pair.
- `art/blender/world/base_collapse.py`, for the kits named below. Prove that every other kit re-renders byte for byte,
  as WORLD-D did in its job 3.
- `src/visuals/adapters/world/atlasBaseView.ts`, for `debrisOf` only.
- A contract change for the decorations' idle loop (below), with its tests.

**Not yours:**
- the scenes and backdrops (Track WORLD-D is recomposing them now) and the grounds;
- the troops, portraits and unit sheets (Track FACES);
- the UI.

If you need one of these, write a request in `docs/requests/`.

## The finish-wave list

In this order, scoring each item before and after on the reviewer's scale:
1. **Wave B's eight weak forts**, the Powder Keg first, and the Star Fort's tone groups. Find the eight in REVIEW's
   wave B tables.
2. **Wave C's Bunker:** a turned form and a value anchor.
3. **Clocktower Works' plainer tower.**
4. **The Foundry sheet's bytes in the opening load:** cut them without losing the look.
5. **The base crumble's debris ovals** (`atlasBaseView.ts`, `debrisOf`): debris that reads as the base's own parts.
6. **The collapse kits:** the Galleon Bastion's kit (a proven one-line `base_collapse.py` change), then the Rose Keep's
   and the Windmill Redoubt's, which keep their shipped look today.
7. **The decorations' idle loop.** Wave A's 22 static decorations score low on MOT because a static prop has one
   frame. Allow a short, subtle idle loop (a flag, smoke, a creak) where the prop's fiction moves. That needs the
   sheet-pixel contract to allow frames for decorations. Make that contract change with its tests, keep the bytes in
   budget, and have no prop move that would not.

## Checks for every item

- `look_world.py` against `AGEBORN_LOOK_REF`, the budgets, the HD pair and `worldHd.test.ts`.
- Before and after at game scale in a real battle, phone 844 x 390 and desktop 1280 x 720, beside its neighbours.
- The AI-tells pass (`docs/research/ai-tells.md` Part 8).
- The integrity and visuals tests, typecheck and lint, before each commit of installed art.

## The verdict you write

The new means of waves A, B and C on the reviewer's scale. Say whether each wave now meets 3.5 and what holds back any
that does not. Commit and push the final report with a commit message starting "WORLD-F: final", then stop.
