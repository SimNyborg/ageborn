# Track WORLD-D: the world of Future and Cosmic to the detail standard (world wave D)

You are Track WORLD-D, a senior technical artist. The troops of every age meet the detail standard, and so do the
turrets, forts, bases and base skins of six ages: Stone and Bronze (wave A), Medieval and Gunpowder (wave B),
Industrial and Modern (wave C). In a Future or Cosmic battle, a detailed troop still walks past a plain turret and a
plain base. This wave fixes that, and it is the last world wave.

Read `docs/art-round/COMMON.md` first; it holds the rules, the machine, the gate and the lessons. Then learn from the
three waves before you:
- `docs/art-round/world-c.md`, `world-c2.md` and the report `docs/art-round/reports/world-c.md` (the closest model);
- `docs/art-round/world-b.md`, `world-b2.md`, `reports/world-b.md`, and `world-a.md`, `reports/world-a.md`;
- the strict reviewer's report `docs/art-round/reports/review.md`, jobs 2-5: what scored down on decorations, plinths,
  forts, traps and bases, and why waves B and C shipped below the gate;
- the HD tier: `docs/art-round/reports/hd.md` (every render now installs its HD pair; the HD budgets);
- the AI-tells rules: the paragraph at the end of "Detail standard" in `art/blender/README.md`, and
  `docs/design-history/item55-ai-tells-audit.md` findings T-R3 and T-R5.

- **Worktree:** `S/wt-world-d` (branch `world-d`, at `main-ipy06f`).
- **Ports:** 8209-8211.
- **Scratch:** `S/world-d/` (keep it under 2 GB).
- **Lock tag:** `WORLD-D`.
- **Report:** `docs/art-round/reports/world-d.md` (`git add -f`).
- **Look reference:** `AGEBORN_LOOK_REF=19bc466` (the live game since 2026-12-15).

## What you own

- **Scripts:** `art/blender/world/turrets_future.py`, `turrets_cosmic.py`, `forts_future.py`, `forts_cosmic.py`,
  `base_future.py`, `base_cosmic.py`, `base_skins_future.py`, `base_skins_cosmic.py`, the Future and Cosmic scenes in
  `scenes/`, and a helper module of your own (for example `kit_wd.py`).
- **Installed files:** `public/art/turrets/<age>/`, `public/art/forts/<age>/`, these ages' files in
  `public/art/bases/`, and the backdrops you touch, each with its HD pair.

The shared world tools (`base_collapse.py`, `base_thumbs.py`, `look_world.py`, `render_world.py`, `render_hd.py`,
`compose.py`, the kits of other waves, the README) need the orchestrator's approval of an exact diff, with proof that
other items re-render byte for byte. Add your kits' kinds to `base_collapse.py` the way waves B and C did
(`WB_KIT_KINDS`, `WC_KIT_KINDS`).

## Lessons to apply from the start

- **Plinths and footings sit a value step below the turret head.** Long blocks, soft joints, only the lit coping
  bright.
- **Mount boxes are calm, not plain**: the base's own plating at low contrast.
- **A base has a lit side and a shadow side** (tone groups 12-20 levels apart) **and a turned form**: a front that is
  one flat slab scored down in wave C (the Bunker). Give each base a three-quarter turn or a stepped mass.
- **Forts and traps get the same care as turrets.** Wave B's weak items were its camps, the redoubt and its traps;
  wave C's traps read their sign only when zoomed. A trap's warning must read at game scale, by shape, not a decal.
- **New shapes read at 50 px**: at least 6 lu across the short side, light on dark or dark on light.
- **Score where the art can score.** Most of the gap in waves B and C sat in the columns the contracts hold fixed
  (motion and outline of static props). Earn the points in silhouette, material, shading and readability.
- **No decorative glow (T-R5, ART-8).** Future and Cosmic invite neon rims, glowing seams and light rays; that is the
  stock look of generated sci-fi art. A light source appears only where the fiction needs one, small and in one
  colour family, and event glow belongs to the effects, not the sheet. The Cosmic age may use violet (the palette
  rule reserves it for Epic and Cosmic), but not the stock purple crystal field.
- **Plan the budgets first:** pixels within +2% of the shipped sheet; skin sheets at most 100 KB; the thumbnail atlas
  at most 70 KB; the HD pairs within the HD tier's room.

## Scope, in this order (most-seen first)

1. **Milestone 1, to the reviewer before the roll-out:**
   - the Future base;
   - Future's starter turrets, the Pulse Laser and the Arc Coil;
   - Future's starter wall, the Hardlight Barrier (see `src/content/raw/future.ts`).
2. **The rest of Future's turrets and forts.**
3. **Cosmic:** the base; the starter turrets, the Ion Turret and the Starburst Gun; the starter wall, the Void
   Rampart; the rest.
4. **The six Future and Cosmic base skins,** with their collapse kits and thumbnails (one thumbnail atlas rebuild at
   the end).
5. **The scenes of both ages (T-R3):** vary the composition (a near foreground piece, an off-centre landmark,
   overlapping depth bands, breaks in the strip, no identical prop twice in one view); the Future city must not be
   white on white behind its white robots; Cosmic gets a landscape of its own instead of the stock crystal field.

## Milestones and rules

As in COMMON:
- Commit at least every 45 minutes, WIP backups included.
- Message the orchestrator (`SendMessage` to `main`) at every milestone and at least hourly.
- Run Blender only through `S/bin/blender_run.sh WORLD-D` (one slot; release it between items).
- Run screenshot batches through `S/bin/capture.sh`, and timed runs through `S/bin/quiet.sh`.
- Run the tests of what you touched, the typecheck and lint before each commit.

At the end, deliver:
- the wave's evidence: before = `origin/main`, after = your branch, the same seeds, phone and desktop;
- the scenarios file `tools/art/scenarios/wd-world.json`;
- your full scores table, with the AI-tells pass per item.
