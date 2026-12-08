# Track WORLD-C report: the world of Industrial and Modern to the detail standard (world wave C)

- **Branch:** `world-c` in `S/wt-world-c`, from `main-ipy06f` 6cc3d56. **Look reference:** `AGEBORN_LOOK_REF=9183c2c`
  (renders check against `S/world-c/before`, a `git archive` export of 9183c2c).
- **Brief:** `docs/art-round/world-c.md`; rules in `docs/art-round/COMMON.md`.
- **Evidence** (not committed): `S/world-c/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **Milestone 1** (the Industrial base, the Gatling Gun, the Mortar Pit, the Trench Parapet) is in look-dev: the
  models are in the scripts (`turrets_industrial.py`, `base_industrial.py`, `forts_industrial.py`, the new
  `kit_wc.py`), rendered to `S/world-c/render/<run>/`, nothing installed yet.
- **Tools (scratch, not committed):** `S/world-c/tools/run.sh <name> ITEM...` snapshots `art/blender` to
  `S/world-c/snap/<name>` and renders the items through `S/bin/blender_run.sh WORLD-C` with `wcb.py` (a copy of
  WORLD-A's `wbatch.py` with forts and kits: look checks against the live export, a failure per item recorded in
  `batch.json`, never installs); `wci.py` installs an item that passed (turret, base, skin, kit, fort with its card
  stills); `before.py` (the game-scale metrics of shipped sheets), `scene.py` (a base at game scale with turrets on
  its mounts), `vi.py` (an item before above after, x3), `teamframes.py`, `teammask.py` (where a frame's team went),
  `rulepix.py`, `gview.py`, `unitview.py`.
- **Locks held:** none between runs (Blender through `blender_run.sh WORLD-C`, one slot).

## Scope and order

1. Milestone 1 (to the reviewer before the roll-out): the Industrial base (the Foundry), the Gatling Gun, the Mortar
   Pit, the Trench Parapet (the Industrial starter wall: `wall('industrial', 'trench_parapet')` in
   `src/content/raw/industrial.ts`).
2. The rest of Industrial: Boiler Mortar, Tesla Tower, Rivet Spitter, Steam Hammer; Sniper Nest, Recruiting Depot,
   Tripwire Charge, Rail Barricade, Tesla Pylon.
3. Modern: the base (the Bunker), MG Nest, Flak Gun, Sandbag Bunker (the starter wall); then Howitzer, Searchlight
   Sniper, Anti-Tank Gun, Rocket Battery; Pillbox, Forward Base, Minefield, Rifle Depot, Wire Snare.
4. The six base skins (Copper Foundry, Rail Depot, Clocktower Works; Desert Bunker, Jungle Outpost, Arctic Radar
   Station) with their collapse kits and thumbnails.
5. The scene notes: the Modern skyline's depth bands, Desert Airbase's mesas, the gull-wing bird in Viaduct Gorge,
   Zeppelin Docks, Modern's classic, Desert Airbase and Monsoon River.

## Before: the shipped sheets at game scale (9183c2c)

`look2d.game_metrics` of the composed item (`S/world-c/tools/before.py`, `S/world-c/meas/before.json`): a turret's
mount with its idle head, a base's body with its flags, a fort's body with its crew front and flag (forts on their HD
sheet). Class floors (`look_world.FLOORS`): turrets flat <= 0.25, micro >= 3.85, edge >= 0.44, highlight >= 0.026;
bases 0.22 / 4.0 / 0.44 / 0.022; forts (HD) 0.30 / 3.4 / 0.45 / 0.06.

| Item | Class | Sheet (px) | Rest flat / micro / edge / highlight | Visible team % | Floors missed |
|---|---|---|---|---|---|
| industrial (Foundry) | base | 896 x 660 | 0.325 / 3.31 / 0.341 / 0.007 | 6.7 | 4 (orange 0.97 / 2.48) |
| gatling_gun | turret | 896 x 344 | 0.236 / 4.10 / 0.519 / 0.038 | 42.5 | 0 |
| mortar_pit | turret | 640 x 516 | 0.272 / 3.79 / 0.416 / 0.007 | 30.7 | 4 |
| boiler_mortar | turret | 512 x 672 | 0.260 / 3.75 / 0.433 / 0.027 | 36.6 | 3 |
| tesla_tower | turret | 448 x 428 | 0.200 / 4.63 / 0.541 / 0.035 | 42.1 | 0 |
| rivet_spitter | turret | 512 x 488 | 0.275 / 3.72 / 0.429 / 0.023 | 29.5 | 4 |
| steam_hammer | turret | 640 x 312 | 0.233 / 3.96 / 0.444 / 0.029 | 25.8 | 0 |
| trench_parapet (HD) | fort | 640 x 576 | 0.279 / 3.91 / 0.460 / 0.024 | 11.8 | 1 |
| sniper_nest (HD) | fort | 448 x 540 | 0.358 / 3.14 / 0.431 / 0.024 | 24.1 | 4 |
| recruiting_depot (HD) | fort | 384 x 704 | 0.231 / 4.32 / 0.548 / 0.050 | 12.7 | 1 |
| tripwire_charge (HD) | fort | 256 x 224 | 0.349 / 3.08 / 0.443 / 0.031 | 13.3 | 4 |
| rail_barricade (HD) | fort | 640 x 556 | 0.237 / 4.02 / 0.534 / 0.058 | 8.2 | 1 |
| tesla_pylon (HD) | fort | 384 x 532 | 0.258 / 3.62 / 0.538 / 0.063 | 15.3 | 0 |
| modern (Bunker) | base | 1024 x 588 | 0.396 / 2.71 / 0.298 / 0.005 | 6.4 | 4 (orange 0.00 / 1.01) |
| mg_nest | turret | 640 x 492 | 0.244 / 3.73 / 0.503 / 0.017 | 23.4 | 2 |
| flak_gun | turret | 1024 x 336 | 0.263 / 3.78 / 0.449 / 0.030 | 25.6 | 2 |
| howitzer | turret | 640 x 656 | 0.306 / 3.55 / 0.406 / 0.014 | 27.1 | 4 |
| searchlight_sniper | turret | 896 x 336 | 0.300 / 3.45 / 0.440 / 0.031 | 36.2 | 2 |
| anti_tank_gun | turret | 512 x 676 | 0.297 / 3.62 / 0.433 / 0.024 | 31.5 | 4 |
| rocket_battery | turret | 448 x 672 | 0.331 / 3.16 / 0.398 / 0.014 | 35.6 | 4 |
| sandbag_bunker (HD) | fort | 640 x 620 | 0.249 / 3.82 / 0.514 / 0.052 | 16.1 | 1 |
| pillbox (HD) | fort | 512 x 340 | 0.262 / 3.89 / 0.487 / 0.036 | 15.7 | 1 |
| forward_base (HD) | fort | 384 x 540 | 0.314 / 3.41 / 0.480 / 0.040 | 19.2 | 2 |
| minefield (HD) | fort | 320 x 256 | 0.488 / 1.95 / 0.304 / 0.024 | 14.8 | 4 |
| rifle_depot (HD) | fort | 384 x 488 | 0.364 / 2.89 / 0.419 / 0.035 | 18.3 | 4 |
| wire_snare (HD) | fort | 384 x 224 | 0.368 / 2.59 / 0.376 / 0.030 | 29.2 | 4 |
| copper_foundry | skin | 896 x 660 | 0.261 / 3.84 / 0.385 / 0.010 | 7.0 | 4 (orange 4.50 / 4.94) |
| rail_depot | skin | 1024 x 768 | 0.329 / 3.33 / 0.342 / 0.011 | 10.2 | 4 (orange 0.74 / 1.52) |
| clocktower_works | skin | 896 x 792 | 0.317 / 3.28 / 0.307 / 0.006 | 6.8 | 4 (orange 0.00 / 0.46) |
| desert_bunker | skin | 896 x 732 | 0.345 / 3.21 / 0.356 / 0.005 | 8.3 | 4 (orange 0.02 / 1.11) |
| jungle_outpost | skin | 1536 x 492 | 0.368 / 2.99 / 0.321 / 0.003 | 6.3 | 4 (orange 0.13 / 0.68) |
| arctic_radar_station | skin | 1024 x 696 | 0.411 / 2.61 / 0.286 / 0.005 | 9.6 | 4 (orange 0.40 / 0.80) |

The Industrial turrets are team-heavy (25-42% of the silhouette): their finish highlight stays at most 1.6 (COMMON
lesson 1), and every lift on a team surface is paid in team-dark (`look.team_part`), never by covering team.

## Milestone 1 (in progress)

Look-dev runs: `S/world-c/render/t1`-`t3` (the turrets), `b1`-`b2` (the base), boards in `S/world-c/boards/`
(`v<N>_<item>.png`: before above after at game scale x3).

- **Gatling Gun** (`gatling_build`, `kit_wc.works_plinth_wc`): passes every look check (run t2: pixels 0.94, team
  43.2% (42.5), colour rule 5.2%; rest 0.111 / 5.00 / 0.585 / 0.057, no floor missed).
- **Mortar Pit**: the sandbag ring opened in front of the tube so the tube and its bipod show from the side (run t3:
  one frame 1.0 point under its team share; the tarp enlarged for it, re-rendering).
- **Industrial base**: first render queued (b2).
- **Trench Parapet**: modelled, not yet rendered.

## Notes

- **A `Face` before its part.** `F.Face(rig, joint, [geo])` reads the geometry's bmesh; `rig.part` consumes it, so a
  Face built after the part segfaults Blender (my first base render, b1). Build the Face first, as the turret signs
  do.
