# Track WORLD-B: the world of Medieval and Gunpowder to the detail standard (world wave B)

You are Track WORLD-B, a senior technical artist. The troops of every age now meet the detail standard, and so do the
turrets, forts and bases of Stone and Bronze (world wave A part 1, live since 2026-11-17, gate 3.54). In a Medieval or
Gunpowder battle, a detailed troop still walks past a plain turret and a plain base. This wave fixes that.

Read `docs/art-round/COMMON.md` first; it holds the rules, the machine, the gate and the lessons. Track WORLD-A works at
the same time on Stone and Bronze part 2 and owns the shared world tools. If you need a change in them, ask the
orchestrator with the exact diff and the proof that other items re-render byte for byte.

- **Worktree:** `S/wt-world-b` (branch `world-b`, at `main-ipy06f`).
- **Ports:** 8164-8166.
- **Scratch:** `S/world-b/` (keep it under 2 GB).
- **Lock tag:** `WORLD-B`.
- **Report:** `docs/art-round/reports/world-b.md`.
- **Look reference:** `AGEBORN_LOOK_REF=9183c2c`.

## Learn from wave A first (about an hour, no renders)

- **The worked examples:**
  - read the wave A commits named in COMMON section 1;
  - read the per-item opt-ins in `turrets_stone.py`, `turrets_bronze.py`, `forts_stone.py`, `forts_bronze.py`,
    `base_stone.py` and `base_bronze.py`;
  - read how `look_world.opt_in`, `kit_wa.py` and the floors are used.
- **The audit:** read `docs/design-history/item47-art-audit.md`:
  - 5.2, the rows Turrets, Forts, Bases and base skins, and Scenes;
  - 7.2, the W2 world list.
- **Measure the starting point:** measure the shipped Medieval and Gunpowder turrets, forts and bases with
  `look_world.py` (no Blender needed), and write them into your report as the "before" column.

## Scope, in this order (most-seen first)

1. **Milestone 1:**
   - the Medieval base;
   - Medieval's starter turrets, the Crossbow Nest and the Pitch Cauldron;
   - the Medieval fort a new player of that age meets first (see `src/content/raw/medieval.ts`).

   The reviewer checks this milestone before you roll out the rest, as with wave A's pilot.
2. **The rest of Medieval:** the other four turrets (Trebuchet, Honk Ballista, Springald, Grapple Crane) and the other
   forts.
3. **Gunpowder:**
   - the base;
   - the starter turrets, the Swivel Gun and the Grapeshot Gun;
   - the first fort;
   - then the other turrets and forts.
4. **The six Medieval and Gunpowder base skins** (`base_skins_medieval.py`, `base_skins_gunpowder.py`), with their
   collapse kits and thumbnails.
   - **Wyrm-Coil Keep:** the audit's note is that "its silhouette is the standard keep's". Give it a silhouette
     breaker of at least 15 lu above the roofline: the coiled wyrm.
   - **Budgets:** each skin sheet at most 100 KB; the thumbnail atlas at most 70 KB. The atlas is shared with WORLD-A's
     Stone and Bronze skins, so agree the split through the orchestrator.
5. **The scene notes of the audit's W2 list:**
   - Gunpowder classic's sky: cloud banks, a distant headland and gulls; the star fort larger with more contrast;
   - Castle Hills' roofs under the Winterfall theme;
   - the birds in your scenes. Use WORLD-A's gull-wing scene bird from `scenes/fauna.py` once it is merged; until
     then, leave the birds for last.

## Rules from wave A that matter most here

- **Contracts stay as they are:**
  - turret clips, frame counts, pivots, `aimLimits` and the muzzle anchor per frame;
  - the base mounts, `lightsLu`, `smokeLu`, `hornLu` and flags;
  - fort footprints, levies and crumble stages;
  - prop loops and collapse kits.

  The unit tests that hold these must stay green without editing their expectations. If one must change, ask first.
- **Pixels:** the same density as today; each sheet within +2% of its shipped pixel count.
- **Colour and team:**
  - the A11 colour rule (10%) on turrets;
  - the orange check for both sides on bases and skins;
  - team zones in two tones on pennants, banners, painted bands and flags;
  - never less team share than today.
- **Motion:**
  - turrets keep their idle, aim and fire with anticipation, recoil and follow-through;
  - flags and banners wave, braziers flicker;
  - new parts follow through and never jitter;
  - under Reduce motion, prop loops hold their `hold` frame.
- **Frame time:** world items draw every frame. Keep the draw-batch rules the world README names, and add no per-frame
  code.

## Milestones

Commit and message the orchestrator at each milestone (the scope's steps, split so each is a few finished items), and
send a WIP backup at least hourly. At the end, deliver:
- the wave's evidence: before = `origin/main`, after = your branch, the same seeds;
- the scenarios file `tools/art/scenarios/wb-world.json`;
- your full scores table.
