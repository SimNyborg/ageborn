# Track WORLD-C: the world of Industrial and Modern to the detail standard (world wave C)

You are Track WORLD-C, a senior technical artist. The troops of every age meet the detail standard. So do the world
items of Stone and Bronze (world wave A, by WORLD-A), and Medieval and Gunpowder are in progress (world wave B, by
WORLD-B). In an Industrial or Modern battle, a detailed troop still walks past a plain turret and a plain base. This wave
fixes that.

Read `docs/art-round/COMMON.md` first; it holds the rules, the machine, the gate and the lessons. Then learn from the
two waves before you:
- `docs/art-round/world-a.md`, `world-a2.md` and the report `docs/art-round/reports/world-a.md`;
- `docs/art-round/world-b.md` and the report `docs/art-round/reports/world-b.md`;
- the strict reviewer's findings in `docs/art-round/reports/review.md`. Read jobs 2 and 3: they say exactly what scored
  down on decorations, plinths and bases.

- **Worktree:** `S/wt-world-c` (branch `world-c`, at `main-ipy06f`).
- **Ports:** 8176-8178.
- **Scratch:** `S/world-c/` (keep it under 2 GB).
- **Lock tag:** `WORLD-C`.
- **Report:** `docs/art-round/reports/world-c.md`.
- **Look reference:** `AGEBORN_LOOK_REF=9183c2c`.

## What you own

- **Scripts:** `turrets_industrial.py`, `turrets_modern.py`, `forts_industrial.py`, `forts_modern.py`,
  `base_industrial.py`, `base_modern.py`, `base_skins_industrial.py`, `base_skins_modern.py`, the Industrial and
  Modern scenes in `scenes/`, and a helper module of your own (for example `kit_wc.py`).
- **Installed files:** `public/art/turrets/<age>/`, `public/art/forts/<age>/`, these ages' files in
  `public/art/bases/`, and the backdrops you touch.

The shared world tools (`base_collapse.py`, `base_thumbs.py`, `look_world.py`, `render_world.py`, `compose.py`,
`kit_wa.py`, the README) need the orchestrator's approval of an exact diff, with proof that other items re-render byte
for byte. WORLD-B is adding its kits' kinds to `base_collapse.py`, the same way you will need to, so coordinate through
the orchestrator.

## Lessons to apply from the first render (from the reviews)

- **A turret's plinth or footing sits a value step below the turret head.** Use long blocks and soft joints, and keep
  only the lit coping bright. A busy, light plinth pulls the eye from the turret (wave B's S2-1).
- **The turret boxes around the mounts are calm, not plain.** Use the base's own masonry or plating at low contrast,
  because empty mounts are common: on Home, in Customize and early in a battle (wave B's S2-2).
- **A base's face has a lit side and a shadow side,** with tone groups 12-20 levels apart.
- **New shapes read at 50 px.** Each is at least 6 lu across its short side, light on dark or dark on light. Where team
  colour is small, pay for the lifts with team area instead of skipping them (wave A's decoration pass).
- **Plan the budgets first:** pixels within +2% of the shipped sheet; skin sheets at most 100 KB; the thumbnail atlas
  at most 70 KB.

## Scope, in this order (most-seen first)

1. **Milestone 1, to the reviewer before the roll-out:**
   - the Industrial base;
   - Industrial's starter turrets, the Gatling Gun and the Mortar Pit;
   - Industrial's starter wall (see `src/content/raw/industrial.ts`).
2. **The rest of Industrial's turrets and forts.**
3. **Modern:**
   - the base;
   - the starter turrets, the MG Nest and the Flak Gun;
   - the starter wall;
   - the rest.
4. **The six Industrial and Modern base skins,** with their collapse kits and thumbnails. WORLD-B rebuilds the
   thumbnail atlas after its skins, so agree the order through the orchestrator.
5. **The scene notes of the audit's W3 list:**
   - the Modern skyline: three depth bands with value steps and darker landmarks;
   - Desert Airbase's mesas;
   - the gull-wing scene bird (`fauna.bird_v`, WORLD-A's) in place of the side-view birds in Industrial's Viaduct
     Gorge and Zeppelin Docks, and in Modern's classic, Desert Airbase and Monsoon River.

## Milestones and rules

As in COMMON:
- Commit at least every 45 minutes, WIP backups included.
- Message the orchestrator at every milestone and at least hourly.
- Run Blender only through `S/bin/blender_run.sh WORLD-C` (one slot).
- Run screenshot batches through `S/bin/capture.sh`, and timed runs through `S/bin/quiet.sh`.
- Run the tests of what you touched, the typecheck and lint before each commit.

At the end, deliver:
- the wave's evidence: before = `origin/main`, after = your branch, the same seeds;
- the scenarios file `tools/art/scenarios/wc-world.json`;
- your full scores table.
