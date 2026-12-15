# Track WORLD-D report: the world of Future and Cosmic to the detail standard (world wave D, the last world wave)

- **Branch:** `world-d` in `S/wt-world-d`, from `main-ipy06f` 8eb24f8. **Look reference:** `AGEBORN_LOOK_REF=19bc466`
  (renders check against `S/world-d/before`, a `git archive` export of 19bc466, the live game since 2026-12-15).
- **Brief:** `docs/art-round/world-d.md`; rules in `docs/art-round/COMMON.md` (section 3 since 56d9c7c: heavy jobs
  through `S/bin/heavy.sh WORLD-D`).
- **Evidence** (not committed): `S/world-d/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **Status:** milestone 1 in look-dev (the Future base, the Pulse Laser, the Arc Coil, the Hardlight Barrier).
- **Scripts:** `art/blender/world/kit_wd.py` (wave D's helpers), `base_future.py`, `turrets_future.py` (the two
  starters and `hover_pad_wd`), `forts_future.py` (the Hardlight Barrier); each opted-in item's design note sits above
  its build.
- **Tools (scratch, not committed):** `S/world-d/tools/`:
  - `wdrun.sh <name> ITEM...` snapshots `art/blender` (with `OVL="world/x.py=/abs/y.py"` overlays), renders with
    `wdb.py` (WORLD-C's `wcb.py`: look checks against the 19bc466 export, a failure per item in `batch.json`, never
    installs) through `blender_run.sh WORLD-D` into `S/world-d/render/<name>`;
  - `wdi.py <render dir> ITEM...` installs items that passed: the 1x pair, then the HD pair as
    `render_world.install` does (`look_world.check_hd`, `render_hd.install_hd`); forts with their card stills;
  - `wdview.py base|turret|fort OUT.png ...` the items at game scale (1.83 device px per lu, as the GPU samples
    them) on a battle-like background: a base with turrets on its mounts, turrets, forts by stage; sources `before`,
    `now`, `R:<render dir>`;
  - `before.py <tree> <rel json>...` game-scale metrics (`S/world-d/meas/before.json`: every Future and Cosmic sheet
    as shipped).
  ITEM: `base:<age>`, `turret:<age>:<slug>`, `fort:<age>:<slug>`, `skin:<age>:<skin>`, `kit:<age>`,
  `skinkit:<skin>`.
- **Locks held:** none between runs (Blender through `blender_run.sh WORLD-D`, one slot).

## Before: the shipped sheets at game scale (19bc466)

`look2d.game_metrics` of the composed item (`S/world-d/tools/before.py`, `S/world-d/meas/before.json`): rest flat /
micro / edge / highlight, the visible team share, the class floors missed (turrets 0.25 / 3.85 / 0.44 / 0.026; bases
0.22 / 4.0 / 0.44 / 0.022; forts on their HD sheet 0.30 / 3.4 / 0.45 / 0.06).

| Item | Class | Sheet (px) | KB | Rest flat / micro / edge / highlight | Visible team % | Floors missed |
|---|---|---|---|---|---|---|
| future (Spire) | base | 896 x 584 | 41.5 | 0.369 / 2.58 / 0.384 / 0.019 | 11.7 | 4 (orange 0 / 0) |
| pulse_laser | turret | 448 x 512 | 36.1 | 0.256 / 3.43 / 0.453 / 0.029 | 24.5 | 2 |
| arc_coil | turret | 512 x 380 | 34.5 | 0.325 / 2.95 / 0.423 / 0.015 | 10.8 | 4 |
| plasma_mortar | turret | 768 x 308 | 35.3 | 0.292 / 3.28 / 0.429 / 0.020 | 17.7 | 4 |
| gravity_well | turret | 448 x 528 | 39.7 | 0.259 / 3.67 / 0.427 / 0.019 | 17.0 | 4 |
| cryo_pod | turret | 384 x 572 | 38.3 | 0.249 / 3.52 / 0.463 / 0.030 | 36.4 | 1 |
| tractor_beam | turret | 512 x 500 | 38.8 | 0.298 / 3.42 / 0.376 / 0.017 | 42.4 | 4 |
| hardlight_barrier (HD) | fort | 1024 x 508 | 39.6 | 0.428 / 2.61 / 0.390 / 0.038 | 14.0 | 4 |
| sentry_pylon (HD) | fort | 512 x 364 | 21.1 | 0.350 / 2.81 / 0.467 / 0.075 | 14.7 | 2 |
| clone_bay (HD) | fort | 896 x 312 | 25.1 | 0.416 / 2.46 / 0.383 / 0.062 | 15.0 | 3 |
| grav_mire (HD) | fort | 384 x 120 | 5.5 | 0.310 / 3.08 / 0.446 / 0.080 | 16.2 | 3 |
| skyguard_pylon (HD) | fort | 448 x 504 | 23.2 | 0.345 / 2.87 / 0.459 / 0.058 | 17.0 | 3 |
| mech_bay (HD) | fort | 448 x 644 | 28.8 | 0.359 / 2.86 / 0.424 / 0.055 | 14.1 | 4 |
| cosmic (Star Ark) | base | 896 x 572 | 46.7 | 0.405 / 2.58 / 0.362 / 0.015 | 26.4 | 4 (orange 0 / 0) |
| ion_turret | turret | 896 x 304 | 39.2 | 0.261 / 3.50 / 0.446 / 0.024 | 29.9 | 3 |
| starburst_gun | turret | 640 x 448 | 39.3 | 0.295 / 3.45 / 0.428 / 0.016 | 28.4 | 4 |
| shard_spitter | turret | 448 x 612 | 40.9 | 0.295 / 3.34 / 0.446 / 0.018 | 33.4 | 3 |
| starfall_battery | turret | 896 x 328 | 48.6 | 0.274 / 3.41 / 0.462 / 0.020 | 30.9 | 3 |
| tachyon_lance | turret | 512 x 696 | 50.7 | 0.287 / 3.34 / 0.435 / 0.019 | 27.2 | 4 |
| event_horizon | turret | 896 x 284 | 42.4 | 0.269 / 3.59 / 0.472 / 0.022 | 32.3 | 3 |
| void_rampart (HD) | fort | 640 x 688 | 36.4 | 0.340 / 2.96 / 0.388 / 0.039 | 24.4 | 4 |
| ion_spire (HD) | fort | 384 x 524 | 22.0 | 0.353 / 2.96 / 0.383 / 0.049 | 21.1 | 4 |
| warp_barracks (HD) | fort | 512 x 628 | 32.2 | 0.340 / 3.10 / 0.416 / 0.050 | 21.0 | 4 |
| void_mine (HD) | fort | 320 x 148 | 6.1 | 0.380 / 2.76 / 0.376 / 0.043 | 15.4 | 4 |
| star_bulwark (HD) | fort | 768 x 408 | 33.0 | 0.313 / 3.09 / 0.424 / 0.061 | 23.5 | 3 |
| stardust_snare (HD) | fort | 192 x 260 | 7.1 | 0.324 / 2.81 / 0.441 / 0.050 | 19.2 | 4 |
| midnight_neon | skin | 640 x 844 | 45.5 | 0.305 / 3.13 / 0.400 / 0.037 | 12.4 | 3 (orange 0 / 0) |
| crystal_spire | skin | 640 x 924 | 54.6 | 0.455 / 2.21 / 0.307 / 0.010 | 11.7 | 4 (orange 0 / 0) |
| bio_dome_arcology | skin | 896 x 668 | 48.4 | 0.184 / 4.21 / 0.497 / 0.015 | 11.3 | 1 (orange 0 / 0) |
| nebula_ark | skin | 896 x 824 | 58.0 | 0.378 / 2.71 / 0.362 / 0.017 | 25.1 | 4 (orange 0 / 0) |
| asteroid_citadel | skin | 896 x 872 | 58.1 | 0.430 / 2.46 / 0.310 / 0.006 | 25.8 | 4 (orange 0 / 0) |
| solar_sail_ark | skin | 896 x 1000 | 56.9 | 0.384 / 2.63 / 0.361 / 0.012 | 25.4 | 4 (orange 0.54 / 0.40) |

What the live sheets show at game scale (`S/world-d/boards/v0_*.png`): the Future base is a flat grey cone ringed by
three mint neon bands with vertical mint light strips, a big magenta glow orb at the gate and glow rings under the
mount discs; the Future turrets stand on hex decks with six mint running lights and a mint hover gap, and their heads
carry constant glows (the Pulse Laser's magenta coils and lens, the Arc Coil's 9 lu mint orb). The Hardlight Barrier
is one flat mint glow slab. The Cosmic base is a stacked rocket with rows of white beads (they read as stitching) and
mint light strips; the Cosmic scenes and props lean on the stock purple crystal look. These are the AI tells the brief
names (T-R5 decorative glow, the stock sci-fi look), and the forts' white parts carry thick grey halos (the v3 line
on a light fill).

## Milestone 1: the Spire, the Pulse Laser, the Arc Coil, the Hardlight Barrier

The approach for both ages (each item's design note sits above its build in the script; the shared helpers are in
`kit_wd.py`):

- **Glow only where the fiction needs it (T-R5, ART-8).** Constant glows become materials: neon rings and seams become
  charcoal collars and panel joints, running lights become dark studs or go, glowing coils become anodized metal,
  glowing orbs become steel, ceramic or glass. What stays lit is small and in the age's one light colour (mint): a
  lamp, a lit window, a robot eye, a weapon's lens. The code's base lights (meta `lightsLu`, which the runtime tints
  mint) now come from lamps modelled at those points. Event glow (a shot's charge, a flash, the heat of a coil after
  the shot, damage fire, a trap springing) stays in the clips that show the event.
- **Turned forms with a lit side and a shadow side.** The game's toon light has no side component, so a round form is
  lit the same on both limbs. The Spire's cladding (`kit_wd.lathe_panels`) paints the turn: each panel takes a tone
  group from its place across the form on the screen (`screen_u`, `turned_group`): lit at the upper left, a mid
  front, a shadow side, about 20 levels apart in fill, each group in two close tones in a seeded order. The panels are
  plain cel parts (with the lifts, each panel caught its own lit top and dark foot and the spire read as tiles: look-dev
  run `m1a`), cut 0.5 lu apart over a core a step darker, so the joints are soft value steps, not lines.
- **Plinths a value step below the head (wave B's S2-1).** The Future hover plinth (`hover_pad_wd`) keeps its footprint
  and top: a charcoal hex foot, the hover gap a dark recess (it glowed), the deck in a shadow ceramic under a lit coping,
  the team hex top with a team-dark inner hex, no running lights, the two-tone pennant (`kit_wa.pennant`). The Cosmic
  star plinth (`turrets_cosmic.pad_wd`) does the same on a dark lavender deck under the violet heads.
- **Calm, not plain, in the turret boxes.** On the Spire the boxes (45 lu to either side of a mount, 75 lu up) keep
  the panels' tone groups in their first tone only; the windows, emblems and lamps sit outside them, on the spire's
  left; the mount decks are one shadow ceramic with a team rim.
