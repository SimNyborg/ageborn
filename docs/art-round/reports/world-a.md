# Track WORLD-A report: Stone and Bronze world, part 2 (the redo)

Brief: `docs/art-round/world-a.md`; shared rules: `docs/art-round/COMMON.md`. Worktree `S/wt-world-a` (branch
`world-a`), scratch `S/world-a/`, lock tag `WORLD-A`, ports 8167-8169, `AGEBORN_LOOK_REF=9183c2c`.
S = `/tmp/claude-0/s/448263306536/scratchpad`.

## State (keep current: restarts are frequent)

| Milestone | State | Commit |
|---|---|---|
| 1. Stone base S2 | look-dev | - |
| 2. The 22 decorations (2-3 batches) | not started | - |
| 3. The Stone base skins | not started | - |
| 4. The Bronze base skins | not started | - |
| 5. The scene birds and Glacier Valley | not started | - |
| 6. The code flocks (`silhouettes.ts`) | not started | - |
| 7. The wave's evidence (`tools/art/scenarios/wa-world-2.json`, scores) | not started | - |

Long jobs and where they log: `S/world-a/logs/` (one log per render). Look-dev tools (not committed):
`S/world-a/tools/wprev.py` (renders a subset of one world item's clips, no install, no checks),
`gview.py` and `scene.py` (game-scale views: the composed item at 1.83 device px per lu, bilinear as the game draws
it, a base with turrets on its mounts, x3 crops), `vis_map.py` (which boulder of the Stone base is front-most where,
with the turret boxes), `overlay.py`.

## 1. The Stone base, S2 of the part 1 review

The ask: the base's ledges carry dash-like marks that read as stitching or dashes at game scale; calm them into S1's
broad strata language (uneven strata 4-12 lu, no fine breakup, a clear lit top and a dark underside), held to 3.8 in
spirit; mounts, flags, lights, horn and the collapse kit exactly as they are.

What read as dashes (`S/world-a/ld/base0_now_x3.png`, `base0_scene.png`): the rows of small ledge stones 4-12 lu long
(`_ledges`, world wave A), the shipped flat dark stones on the foot, the small light chips and the moss tufts.

The change (look-dev): those four go; in their place long strata bands (`_strata`) laid along each boulder's face,
4-12 lu thick and uneven, standing 1.5-2.5 lu proud along the view ray (so the silhouette cannot change), each with a
steep top that takes the top light and a long foot that falls into the core shadow, pinching out at their ends, where
the boulder turns away and at the turret boxes. Each band is cast on its own boulder only, so a boulder in front hides
it. The big cracks and the stones in the grass stay.

Shipped (9183c2c) metrics at rest: flat 0.388, micro 2.65, edge 0.326, highlight 0.013 (base floors 0.22 / 4.0 / 0.44 /
0.022; the reviewer judges the base by the rubric, COMMON lesson 6); visible team 6.55%; orange 0.8% (crumble 0),
6.77% (crumble 3).
