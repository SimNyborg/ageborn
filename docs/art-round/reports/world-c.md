# Track WORLD-C report: the world of Industrial and Modern to the detail standard (world wave C)

- **Branch:** `world-c` in `S/wt-world-c`, from `main-ipy06f` 6cc3d56. **Look reference:** `AGEBORN_LOOK_REF=9183c2c`
  (renders check against `S/world-c/before`, a `git archive` export of 9183c2c).
- **Brief:** `docs/art-round/world-c.md`; rules in `docs/art-round/COMMON.md`.
- **Evidence** (not committed): `S/world-c/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## Job 2 state (read this first after a restart; job 2 is in the "Job 2" section at the end)

- **Brief:** `docs/art-round/world-c2.md` (the forts and bases at game scale, with wave B's review lessons).
- **Status:** job 2 is done and waiting for REVIEW's gate of wave C (job 5). Evidence and scores are in the Job 2
  section: by my count the wave goes 3.46 -> 3.49 (the forts 3.36 -> 3.45, the bases 3.49 -> 3.54).
- **Installed (milestones 1 and 2):** all twelve forts (`forts_industrial.py`, `forts_modern.py`, helpers at the end of
  `kit_wc.py`), the Foundry's and the Bunker's light split (`base_industrial.py`, `base_modern.py`), and the Steam
  Hammer's A-frame split (`turrets_industrial.py`). Renders: the forts from `S/world-c/render/p5` (the Tesla Pylon from
  `p6`; the Pillbox, the Trench Parapet and the Sandbag Bunker from `p7`; the Rail Barricade from `p8`), the bases and
  the Steam Hammer from `p7`.
  `look_world` on all 27 changed sheets against 9183c2c: no failure (`S/world-c/j2/lw_m2.json`).
- **Tools (scratch):** `S/world-c/j2/tools/` (`j2run.sh <name> ITEM...` snapshots `art/blender`, overlays files from
  `OVL`, renders with `S/world-c/tools/wcb.py` through `blender_run.sh WORLD-C` into `S/world-c/render/<name>`;
  `fview.py` forts at game scale on a battle-like background, before | now | renders, the flag drawn behind the body as
  `atlasFortView` does; `native.py` one fort at the HD sheet's density; `bview.py` a base at game scale). Install with
  `S/world-c/tools/wci.py <render dir> ITEM...` (only items whose checks passed).
- **Evidence:** captures with `S/world-c/tools/cap.sh j2` inside `capture.sh` (lists `cap_j2.battle` and
  `cap_j2.screens` in `S/world-c/`), boards in `S/world-c/boards/j2/`, scores with `S/world-c/j2/tools/scores_j2.py`.

## State of job 1 (world wave C)

- **Installed and merged** (`main-ipy06f` 6daa9c7 holds everything to 5df8af9): milestone 1 (the Foundry, the Gatling
  Gun, the Mortar Pit, the Trench Parapet), milestone 2 (the rest of Industrial), milestone 3 (Modern), milestone 4
  (the six skins), milestone 5 (the scenes).
- **Approved by the orchestrator (2026-12-08) and committed:** `WC_KIT_KINDS` in `base_collapse.py` with the five kits
  and the rebuilt skin thumbnail atlas (212f569), the forts' second pass (a5526cb), after a fast-forward of `world-c`
  to `main-ipy06f` a089979.
- **Evidence:** before = the 9183c2c export (`S/world-c/before`, port 8177), after = snapshots of this branch (the last
  at a5526cb, port 8176), the same seeds, through `S/bin/capture.sh`; see "Evidence" below. Boards:
  `S/world-c/m1/boards/` (milestone 1), `S/world-c/boards/ro1/` (Industrial's other turrets and forts, Modern's base,
  turrets and forts; the forts there are the first pass), `S/world-c/boards/fin/` (the scenes, the skins on Customize,
  the forts after their second pass, whose before frames are roll-out 1's). Sheet boards in `S/world-c/boards/`.
- **Scores:** the full table below (3.07 -> 3.46 over 37 items by my count; the mean 3.5 not met).
- **Tools (scratch, not committed):** `S/world-c/tools/run.sh <name> ITEM...` snapshots `art/blender` to
  `S/world-c/snap/<name>` and renders the items through `S/bin/blender_run.sh WORLD-C` with `wcb.py` (a copy of
  WORLD-A's `wbatch.py` with forts and kits: look checks against the live export, a failure per item recorded in
  `batch.json`, never installs; `BC_NEW=<file>` overlays a proposed `base_collapse.py` on the snapshot only); `wci.py`
  installs an item that passed (turret, base, skin, kit, fort with its card stills); `cap.sh` (the before/after
  captures, 8176/8177), `pairboard.py`, `fortgrid.py` (every fort before above after at game scale), `before.py`,
  `scene.py`, `vi.py`, `teamframes.py`, `teammask.py`, `rulepix.py`, `gview.py`, `unitview.py`.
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

## Milestone 1: the Foundry, the Gatling Gun, the Mortar Pit, the Trench Parapet

**The Foundry** (`base_industrial.py`; `IND_BASE_KINDS`, finish highlight 2.0, a lit top and a dark core shadow):
- the hall's face in brick tone groups: a darker dado (z 10-40) under a stone sill course and a lit upper wall, 23
  levels apart (the face's light split: lit above, a core shadow down the lower courses), lit pilasters at the
  corner and beside the gate bay; the shipped thin course lines every 10 lu (they read as stripes) are gone, and the
  dado stays a plain dark field (bricks proud of it, tried in pairs, read as a row of dashes);
- polychrome window heads: a cream-brick arch band over each arched window with a stone keystone, in place of the
  shipped pale lintel blocks (dashes); a corbelled brick band in two steps under the team sign;
- the team sign in two tones (team-dark bands along its top and foot) with two cream cogs, in place of a row of
  small cream plates (dots); the tower cap and the crane's girder band in two tones;
- the clock tower stands in two turret boxes: calm, not plain (wave B's S2-2): recessed brick panels about 9 levels
  under its own brick between the string courses, no lines and no stone dashes (the shipped quoins read as a row of
  pale studs);
- the gate: a stone keystone, iron strap hinges and brass ring pulls; the chimney's crown corbelled in two steps with
  a sooty top course; the crumble stages' rubble as broken brickwork (angular lumps and loose bricks) in place of
  round stones;
- the brick, slate and stone take no material kind (at 1.025 px/lu drawn 1.79x a fine breakup turns to grain); the
  iron, brass, copper, timber and sacks take theirs. The window glow, the furnace light and the copper bands (the
  orange-reading parts) are unchanged.

**The Gatling Gun and the Mortar Pit** (`turrets_industrial.py`, the shared `kit_wc.works_plinth_wc`):
- the works plinth a value step below the head (wave B's S2-1): the brick footing in long courses whose joints are
  soft value steps (a darker brick, not pale mortar lines), the riveted cap plate in team-dark (its team area kept,
  a step under the head's lit team), the hazard-striped near edge its one bright coping, the team sign with a cream
  cog;
- Gatling Gun: the receiver in two tones (team-dark bands at its breech and muzzle ends, the drum in team-dark), the
  hopper's lid band in team-dark, a bright steel band at the barrel cluster's muzzle and a copper band at its middle
  (the business end reads at game scale), brass trunnion bolts, the two-tone pennant (`kit_wa.pennant`);
- Mortar Pit: the tube slimmer (the shipped tube was as wide as it was long and read as a tyre), in a lighter iron
  than the pit's dark khaki behind it, with a reinforcing ring and a bright steel lip round the dark bore (the
  muzzle anchor unchanged); the sandbag ring's top row opened in front of the tube so the tube and its bipod show
  from the side; the bags in two tones (a lit top row over a darker lower row) with tied ends; the team tarp moved
  onto the left front bags (a little larger, so no frame loses team) and bound with team-dark lashings; the crate
  with iron corner straps and a two-tone lid, brass shell fuses.
- Both are team-heavy (31-43% of the silhouette): the finish highlight 1.5 (COMMON lesson 1), every lift on a team
  surface paid in team-dark, never by covering team (a riveted foot flange on the gatling's pedestal covered the cap
  plate's team and cost the mount frame 2.3 points: removed).

**The Trench Parapet** (`forts_industrial.py`, the Industrial starter wall: `wall('industrial', 'trench_parapet')`):
the sandbags in three tones (the top course a lit khaki, the middle khaki, the foot row darker) with tied ends; the
corrugated sheets in two tones (lit ridges over dark valleys; the team sheet's valleys in team-dark, its team area
kept); a dark iron loophole plate with a slit in the top course (a new shape, dark on the light bags); stones bedded
in the earth bank; iron eyes on the wire pickets; the flag's team-dark hem (`kit_wa.banner_hems`); finish highlight
1.6.

**Checks** (all green; `look_world.py` on the installed sheets against 9183c2c, `S/world-c/meas/m1_lookworld.json`;
team: the worst frame's drop and the composed item's visible share, new / shipped):

| Item | Sheet px | Worst team drop | Visible team % | Colour | Game-scale rest: flat / micro / edge / highlight (shipped) | Floors missed |
|---|---|---|---|---|---|---|
| Foundry (base, 1x) | 0.896 | 0.00 | 7.03 / 6.70 | orange 0.94 / 2.37 (0.97 / 2.48) | 0.279 / 3.41 / 0.420 / 0.019 (0.325 / 3.31 / 0.341 / 0.007) | 4 of 4 (as live) |
| Gatling Gun | 0.942 | 0.00 | 43.21 / 42.49 | rule 5.2% | 0.111 / 5.00 / 0.585 / 0.057 (0.236 / 4.10 / 0.519 / 0.038) | none |
| Mortar Pit | 0.944 | 0.23 | 31.73 / 30.66 | rule 0.2% | 0.130 / 4.62 / 0.497 / 0.026 (0.272 / 3.79 / 0.416 / 0.007) | none |
| Trench Parapet (HD; 1x) | 0.844; 0.877 | 0.07; 0.24 | 12.09 / 11.78 | no frame worse | 0.125 / 5.25 / 0.582 / 0.055 (0.279 / 3.91 / 0.460 / 0.024) | highlight |

Sheet bytes: the Foundry 50.0 -> 77.2 KB (the Bronze base, live, is 78.5 KB), the Gatling Gun 51.0 -> 62.4 KB, the
Mortar Pit 49.4 -> 62.5 KB, the Trench Parapet's HD sheet 37.9 -> 49.6 KB. Tests after merging `main-ipy06f` 3ebbf1e:
`tests/integrity` and `src/visuals/test` 60 files, 3927 passed (1 skipped); `npm run typecheck` and `npm run lint`
clean.

The Foundry sits under the base floors as the Stone base and the Keep do (COMMON lesson 6): its brick reads in
broad tone groups with no fine breakup, so micro stays low; edge and highlight rose. The reviewer judges it by the
rubric.

Look-dev runs `S/world-c/render/t1`-`t4`, `b1`-`b3`; boards in `S/world-c/boards/` (`v<N>_<item>.png`: before above
after at game scale x3; `b3_base_tur.png`, `b3_x3_hall.png`, `b3_x3_top.png`, `b3_crumble.png`).

## Milestones 2 and 3: the rest of Industrial, Modern

Every turret and fort of the two ages at the detail standard (each item's design note sits above its build in the
script): the works plinth (`kit_wc.works_plinth_wc`) and the concrete pad (`concrete_pad_wc`) a value step below the
heads, two-tone team zones, bright steel at the business ends (muzzle brakes, flash hiders, lips), material kinds,
the world shading with the finish highlight at 1.5 (turrets) and 1.4-1.6 (forts). The Modern Bunker as the Foundry:
the board-formed concrete cast in lifts (each lift its own tone, soft joints) in place of thin formwork seams, long
soft rain stains under the slits, broken-concrete rubble, a blast-door frame with its wheel.

**What the first renders taught** (the team checks failed on 13 of 26 items, by 0.5 to 4 points; every fix keeps the
look):
- **v4's wider line eats a team shape's rim.** Small and thin team shapes lose share at their edges: the Tesla
  Tower's turns, the Steam Hammer's bands, the Minefield's tape and strap, the Rifle Depot's awning and crate panels,
  the MG Nest's gun plate are each a little larger than shipped (0.2-0.5 lu); a line between two team tones costs team
  too, so team-dark parts beside team take no line.
- **The top rim's white and the finish highlight together lift the upper edge of an all-team shape out of the team
  mask** (base alpha over 0.5: the Sniper Nest's front plate, 100% team when shipped, lost 21 of 1,766 px). The forts
  with small all-team shapes take `rim={"team_white": 0.08}` and highlight 1.4, as WORLD-B's Shield Barricade does.
- **New parts in front of team cost team:** a steel slit frame on the Sniper Nest's plate (2 points) and hazard boards
  on the Tripwire's and the Wire Snare's stakes (between the pennant and the team sack in any place tried) were
  dropped; the Wire Snare's concertina wire, lifted and outlined, covered 3-4 points of the team bags behind it and is
  a little thinner (0.22 lu, from 0.28).
- **The packer jumps:** the Searchlight Sniper's frames grew 1-2 px under v4 (0.2% of their area) and the packer chose a
  512 x 600 sheet for the shipped 896 x 336 (1.020); its pennant is 1 lu shorter (`kit_wc.pennant_wc`, which also
  draws the team-dark fly border and emblem with no line).
- The Rivet Spitter's colour rule was 10.1%: an iron lip round its copper hopper.

**Checks** (all green; new / shipped; the game-scale rest metrics flat / micro / edge / highlight):

| Item | Sheet px (1x / HD) | Worst team drop | Visible team % | Colour | Rest metrics (shipped) |
|---|---|---|---|---|---|
| Boiler Mortar | 1.006 | 0.00 | 41.29 / 36.57 | rule 5.3% | 0.135 / 4.69 / 0.527 / 0.043 (0.260 / 3.75 / 0.433 / 0.027) |
| Tesla Tower | 0.940 | 0.00 | 44.39 / 42.14 | rule 3.3% | 0.074 / 5.51 / 0.639 / 0.063 (0.200 / 4.63 / 0.541 / 0.035) |
| Rivet Spitter | 0.885 | 0.06 | 30.68 / 29.46 | rule 4.6% | 0.152 / 4.76 / 0.536 / 0.044 (0.275 / 3.72 / 0.429 / 0.023) |
| Steam Hammer | 0.944 | 0.31 | 29.08 / 25.83 | rule 1.4% | 0.113 / 4.84 / 0.544 / 0.060 (0.233 / 3.96 / 0.444 / 0.029) |
| Sniper Nest | 0.854 / 0.844 | 0.21 | 24.82 / 24.47 | - | 0.187 / 4.48 / 0.556 / 0.060 (0.358 / 3.14 / 0.431 / 0.024) |
| Recruiting Depot | 0.918 / 0.955 | 0.33 | 13.67 / 13.65 | - | 0.105 / 5.39 / 0.642 / 0.107 (0.231 / 4.32 / 0.548 / 0.050) |
| Tripwire Charge | 1.000 / 0.982 | 0.00 | 14.30 / 13.53 | - | 0.151 / 5.14 / 0.614 / 0.101 (0.349 / 3.08 / 0.443 / 0.031) |
| Rail Barricade | 0.842 / 0.899 | 0.16 | 8.70 / 8.75 | - | 0.111 / 5.22 / 0.655 / 0.103 (0.237 / 4.02 / 0.534 / 0.058) |
| Tesla Pylon | 0.957 / 0.860 | 0.17 | 15.28 / 15.58 | - | 0.127 / 5.01 / 0.643 / 0.109 (0.258 / 3.62 / 0.538 / 0.063) |
| Bunker (Modern base, 1x) | 0.912 | 0.07 | 6.34 / 6.39 | orange 0.99 / 1.01 (crumble 3) | 0.299 / 3.12 / 0.408 / 0.012 (0.396 / 2.71 / 0.298 / 0.005) |
| MG Nest | 0.962 | 0.48 | 23.65 / 23.35 | rule 0.0% | 0.091 / 5.10 / 0.593 / 0.044 (0.244 / 3.73 / 0.503 / 0.017) |
| Flak Gun | 0.973 | 0.13 | 25.50 / 25.59 | rule 0.0% | 0.118 / 4.65 / 0.546 / 0.062 (0.263 / 3.78 / 0.449 / 0.030) |
| Howitzer | 0.956 | 0.36 | 27.12 / 27.14 | rule 0.0% | 0.142 / 4.47 / 0.495 / 0.031 (0.306 / 3.55 / 0.406 / 0.014) |
| Anti-Tank Gun | 0.962 | 0.42 | 31.82 / 31.54 | rule 0.0% | 0.113 / 4.85 / 0.544 / 0.048 (0.297 / 3.62 / 0.433 / 0.024) |
| Rocket Battery | 1.000 | 0.44 | 35.53 / 35.65 | rule 0.0% | 0.164 / 4.33 / 0.516 / 0.037 (0.331 / 3.16 / 0.398 / 0.014) |
| Sandbag Bunker | 0.831 / 0.836 | 0.00 | 17.61 / 16.39 | - | 0.138 / 4.87 / 0.602 / 0.084 (0.249 / 3.82 / 0.514 / 0.052) |
| Pillbox | 0.906 / 0.918 | 0.06 | 16.75 / 16.40 | - | 0.137 / 4.94 / 0.612 / 0.082 (0.262 / 3.89 / 0.487 / 0.036) |
| Forward Base | 0.854 / 0.925 | 0.00 | 20.02 / 19.73 | - | 0.164 / 4.64 / 0.632 / 0.107 (0.314 / 3.41 / 0.480 / 0.040) |
| Minefield | 1.000 / 0.881 | 0.00 | 24.53 / 16.03 | - | 0.259 / 4.03 / 0.445 / 0.077 (0.488 / 1.95 / 0.304 / 0.024) |
| Rifle Depot | 0.955 / 0.907 | 0.30 | 18.96 / 19.06 (tolerance 0.3) | - | 0.225 / 3.89 / 0.521 / 0.082 (0.364 / 2.89 / 0.419 / 0.035) |
| Searchlight Sniper | 0.993 | 0.25 | 36.35 / 36.21 | rule 0.0% | 0.132 / 4.65 / 0.538 / 0.054 (0.300 / 3.45 / 0.440 / 0.031) |
| Wire Snare | 1.000 / 0.875 | 0.00 | 30.07 / 30.28 (tolerance 0.3) | - | 0.200 / 4.77 / 0.536 / 0.100 (0.368 / 2.59 / 0.376 / 0.030) |

Forts show their HD sheet's metrics; the
Minefield's visible team rose 8.5 points (its tape, 2.7 lu tall now, was mostly eaten by the line when shipped).
Runs: `S/world-c/render/t5`-`t13`, `f5`, `mo1`, `mo2`; boards `S/world-c/boards/` (`t6_pair.png`, `f_ind3.png`,
`f5_pass3.png`, `mo1_*.png`, `mo2_*.png`, `mo2_base_x2.png`).

## Milestone 4: the six Industrial and Modern base skins

Each opted in at the end of its script (`base_skins_industrial.py`, `base_skins_modern.py`) with the age bases' light
structure (a lit top, a dark core shadow) and the finish highlight at 1.6 (the Arctic Radar Station at 1.4 with the
top rim's team white at 0.08, as WORLD-B's Snowy Keep: at 1.6 and 0.3 its bands' upper edges left the team mask). The
large surfaces take no kind (stone, brick, slate, verdigris, weathered copper, sand, adobe, concrete, snow, the
radome); the small parts take theirs (iron, timber, sacks; polished copper, brass and the depot's red buffer beam as
accents that keep their colour). One targeted fix each, from the audit's notes and the reviews' lessons:

- **Copper Foundry:** the pale ashlar in long, thin, crisp-cornered blocks with soft joints and no highlight
  (`kit_wc.ashlar_wc`), a darker dado under the lit wall, in place of short rounded blocks outlined one by one (a wall
  of pale pills; a first try with deep rounded long blocks read as rows of planks); the sign in two tones with two
  cogs in place of a row of cream dots, clear of the lane-side mount's box.
- **Rail Depot:** the roundhouse front in brick tone groups (a lit upper wall over a stone string course, lit brick
  pilasters at the corners, a corbelled band in two steps under the cornice) in place of course lines every 8 lu
  (stripes) and quoins of alternating stone blocks (dashes).
- **Clocktower Works:** the tower calm and built (lit brick pilasters at its corners, a recessed panel a step darker
  framing each window, a stone string course between the stages) in place of stone quoins in alternating blocks, course
  lines and a scatter of single bricks; the hall in tone groups (a dark dado under a stone sill, lit pilasters); the
  chimneys plain between their iron bands with a lit course under the sooty crown.
- **Desert Bunker:** three places where the render has fallen away from the watchtower and shows mud bricks (a darker
  recess with two or three courses of lighter bricks, all outside the turret boxes) in place of nine small pale render
  patches (blobs).
- **Jungle Outpost and Arctic Radar Station:** the casemates cast in formwork panels whose seams are soft value steps
  (`kit_wc.formwork_wc`; a darker damp foot on the jungle's) in place of thin seam lines every 18 lu; the arctic's team
  bands framed by cast ledges (1.2 lu taller than shipped) in place of thin pale lines.

| Skin | Sheet (KB, px vs shipped) | Visible team % | Orange crumble 0 / 3 (shipped) | Rest metrics (shipped) |
|---|---|---|---|---|
| Copper Foundry | 46.6, 0.982 | 7.07 / 7.01 | 3.67 / 4.29 (4.50 / 4.94) | 0.205 / 4.09 / 0.451 / 0.022 (0.261 / 3.84 / 0.385 / 0.010) |
| Rail Depot | 64.5, 0.893 | 10.24 / 10.18 | 0.66 / 1.58 (0.74 / 1.52) | 0.285 / 3.28 / 0.409 / 0.031 (0.329 / 3.33 / 0.342 / 0.011) |
| Clocktower Works | 42.3, 1.000 | 6.79 / 6.77 | 0.00 / 0.43 (0.00 / 0.46) | 0.380 / 2.76 / 0.330 / 0.015 (0.317 / 3.28 / 0.307 / 0.006) |
| Desert Bunker | 47.1, 0.918 | 8.19 / 8.31 | 0.05 / 1.08 (0.02 / 1.11) | 0.260 / 3.51 / 0.441 / 0.014 (0.345 / 3.21 / 0.356 / 0.005) |
| Jungle Outpost | 70.0, 0.821 | 6.24 / 6.32 | 0.12 / 0.63 (0.13 / 0.68) | 0.307 / 3.18 / 0.408 / 0.012 (0.368 / 2.99 / 0.321 / 0.003) |
| Arctic Radar Station | 58.5, 0.840 | 9.75 / 9.56 | 0.42 / 0.81 (0.40 / 0.80) | 0.335 / 2.88 / 0.401 / 0.016 (0.411 / 2.61 / 0.286 / 0.005) |

All six pass `look_world` (team within the bases' tolerances, orange, pixels); every sheet is under the 100 KB budget.
The Clocktower Works' micro fell (3.28 to 2.76): its shipped quoins, course lines and single bricks were all small
gradients; the reviewer judges it by the rubric (calm, not plain).

**Kits** (`base_collapse.WC_KIT_KINDS`, approved by the orchestrator and applied on `main-ipy06f` a089979's file in
212f569): the Rail Depot's, Clocktower Works', Desert Bunker's, Jungle Outpost's and Arctic Radar Station's kits take the
world opt-in with their material kinds and pass `look_world` (sheet pixels 0.88-0.95 of the shipped kits; the colour
rule within the shipped frames'); the Copper Foundry's keeps its shipped look (lifted, its polished copper piece rose
5.7 points over the colour rule's share). Proof that the other kits are untouched: the merged file rendered without and
with the change (`S/world-c/render/kq0`, `kq1`) gives the Mossy Den's (wave A) and the Rose Keep's (wave B) kits byte
for byte identical, PNG and JSON, 1x and HD.

**Thumbnails** (212f569): `public/art/bases/skins/thumbs.webp` rebuilt with `base_thumbs.py` after WORLD-B's atlas
(f94d686), from the installed skins and the classic scenes' thumbnails (the Modern skins stand on the new Modern classic
thumbnail): 24 cells at one quality (80), 65,948 B of the 70 KB budget (WORLD-B's was 65,692 B); `thumbs.json`
unchanged. Preview: `S/world-c/thumbs/thumbs-2x.png`.

## Milestone 5: the scenes

All five re-rendered with `backdrop.py --no-install` and installed by copying each scene's work folder (as the
script's own install does); `scenes/checks.json` rewritten by `sizes.py --write` with every other scene's entry kept
byte for byte. The renders are deterministic: every layer I did not touch came out byte identical to the shipped one.

- **The gull-wing scene bird** (`fauna.bird_v`, WORLD-A's) in place of the side-view birds: Viaduct Gorge's hawks
  (brown, 32 lu span), Zeppelin Docks' gulls (white with dark tips), Modern's classic pigeons, Desert Airbase's vultures
  and Monsoon River's birds (only the props atlases and thumbnails change).
- **Modern's classic skyline** in three depth bands with value steps: the back row 30% taller and hazed toward the sky
  (0.52), the middle row half hazed, the quay row and the fill along it in dark brick and slate with no haze; the Art
  Deco tower a dark landmark (slate grey with lit windows, 92 lu) in place of an even pale wall of towers.
- **Desert Airbase's mesas** on the kit's irregular butte plan with one straight battered cliff, a cap rock with a lit
  lip and a few uneven erosion flutes (a soft gully beside a lit rib), faint strata lines and the talus cone, in place
  of stepped drums (cake tiers); the distant back strip's mesas take no flutes (hazed, thin gullies read as a fringe).

| Scene | Total (KB of 110) | far / mid / back / props / thumb (KB) | Colour rule |
|---|---|---|---|
| Viaduct Gorge | 96.3 | 31.9 / 45.7 / 7.2 / 4.0 / 5.7 | 0.01% mid, 1.44% thumbnail (both as shipped) |
| Zeppelin Docks | 73.6 | 32.2 / 28.0 / 4.4 / 2.5 / 4.7 | 0 |
| Modern classic | 93.9 | 36.5 / 43.4 / 3.3 / 3.2 / 4.9 | 0 |
| Desert Airbase | 87.6 | 24.5 / 45.1 / 5.4 / 5.2 / 4.7 | 0 |
| Monsoon River | 99.6 | 35.1 / 46.4 / 4.0 / 5.6 / 6.4 | 0 |

No frame-time run: the scenes keep their layer count and their props' frame count, the strips are pre-rendered
images, and only the birds' atlas frames changed.

## The forts' second pass (approved 2026-12-08, a5526cb)

The roll-out left the forts the weakest group (2.94 -> 3.31 by my count): at game scale they are 50-100 px, and the
first pass's shading, kinds and two-tone team read only at x2. The second pass adds what reads at 1x, in the order the
orchestrator approved (`kit_wc`: `weeds_geo`, `stones_geo`, `spill_geo`, `heap_geo`, `splinters_geo`):

- **Weeds and stones at the foot** (wave A's forts carry them in their banks): three-bladed tufts of the world's fort
  grass, fanned across the screen, a green accent on the brown bank; stones where the bank has room. On eleven forts.
- **The stages add breaks, not only falls** (WORLD-B's Shield Barricade lesson): the Trench Parapet's fallen planks each
  leave a snapped stump with a fresh-split top, and a split bag of the slumped course runs sand down the grey sheet into a
  heap that stays; the Sandbag Bunker's split bag runs sand down the courses at 66% and 33% into a heap that stays; the
  Recruiting Depot's window is broken at 33% (dark, with pale shards).
- **A bold readable shape where the budgets allow:** the Trench Parapet's gas-alarm gong (a brass shell case on an iron
  arm at the near end, light on the dark timber); the Recruiting Depot's office sign on the ridge (team, a team-dark
  frame, cream lettering: it reads at once against the dark slate); the Sniper Nest's two pale ammunition crates at the
  foot, each with a team stencil panel.

**What the budgets taught.** Team share is a fraction of the silhouette, so everything added outside team lowers it:
the weeds alone cost the Wire Snare 0.8 points of visible team share, stones cost the Sniper Nest's body frame 0.5, and
a cream sign cost the Recruiting Depot 0.3. Each was paid with team area (the Sniper Nest's crate panels, the depot's
sign in team, the Wire Snare's bags a little plumper). The Tesla Pylon has no headroom (its stones and weeds widened the
sprite 3.2 lu past the contract and cost the stage-2 frame 1.6 points): it stays as in the first pass, re-rendered byte
for byte identical. A cable drum for the Wire Snare was tried three ways and dropped: pale, it cost team share;
team-painted by the pickets, its team pixels widened the team frames and the packer chose a sheet 8% larger;
team-painted in front of the bags, it read as one more blue blob beside them.

**Checks** (all green against 9183c2c; new / shipped; the HD sheet's game-scale rest metrics flat / micro / edge /
highlight; runs `S/world-c/render/f2a`-`f2d`, boards `S/world-c/boards/f2_ind.png`, `f2_mod.png` (every fort before
above after at game scale, x3), `f2a_tp.png`, `f2a_sb.png`, `f2c_rd.png` (the stages)):

| Fort | Sheet px (1x / HD) | Worst team drop | Visible team % | Rest metrics (shipped) |
|---|---|---|---|---|
| Trench Parapet | 0.877 / 0.844 | 0.24 | 12.28 / 12.29 (tolerance 0.3) | 0.122 / 5.21 / 0.589 / 0.059 (0.279 / 3.91 / 0.460 / 0.024) |
| Sniper Nest | 0.992 / 0.965 | 0.21 | 25.15 / 24.47 | 0.168 / 4.58 / 0.575 / 0.067 (0.358 / 3.14 / 0.431 / 0.024) |
| Recruiting Depot | 0.944 / 0.955 | 0.33 | 18.34 / 13.65 | 0.102 / 5.34 / 0.645 / 0.107 (0.231 / 4.32 / 0.548 / 0.050) |
| Tripwire Charge | 1.000 / 0.982 | 0.01 | 14.13 / 13.53 | 0.118 / 5.82 / 0.680 / 0.106 (0.349 / 3.08 / 0.443 / 0.031) |
| Rail Barricade | 0.842 / 0.899 | 0.16 | 8.68 / 8.75 (tolerance 0.3) | 0.103 / 5.32 / 0.662 / 0.106 (0.237 / 4.02 / 0.534 / 0.058) |
| Tesla Pylon | unchanged | | | |
| Sandbag Bunker | 0.831 / 0.836 | 0.00 | 17.50 / 16.39 | 0.133 / 4.87 / 0.605 / 0.086 (0.249 / 3.82 / 0.514 / 0.052) |
| Pillbox | 0.906 / 0.918 | 0.06 | 16.74 / 16.40 | 0.135 / 5.03 / 0.620 / 0.083 (0.262 / 3.89 / 0.487 / 0.036) |
| Forward Base | 0.854 / 0.933 | 0.00 | 19.97 / 19.73 | 0.145 / 4.87 / 0.649 / 0.108 (0.314 / 3.41 / 0.480 / 0.040) |
| Minefield | 1.000 / 0.881 | 0.00 | 23.98 / 16.03 | 0.218 / 4.29 / 0.506 / 0.083 (0.488 / 1.95 / 0.304 / 0.024) |
| Rifle Depot | 0.955 / 0.918 | 0.30 | 18.85 / 19.06 (tolerance 0.3) | 0.214 / 3.92 / 0.539 / 0.084 (0.364 / 2.89 / 0.419 / 0.035) |
| Wire Snare | 1.000 / 0.875 | 0.00 | 31.42 / 30.28 | 0.160 / 5.10 / 0.605 / 0.103 (0.368 / 2.59 / 0.376 / 0.030) |

## Evidence (before = 9183c2c, after = this branch, the same seeds)

The scenarios: `tools/art/scenarios/wc-world.json` (33: `in_*` Industrial battles, `md_*` Modern battles, `sc_*` the
five scenes; phone 844 x 390 and desktop 1280 x 720 at DPR 2) and `wc-world-screens.json` (16: the bases and the six
skins on Customize). Captured with `tools/art/battleCapture.mjs` and `screenCapture.mjs` through `S/bin/capture.sh`,
before from the 9183c2c export (port 8177), after from a snapshot of this branch (port 8176). Boards (before | after,
every frame; raw frames deleted once boarded):

- `S/world-c/m1/boards/`: milestone 1 (the Foundry, the Gatling Gun, the Mortar Pit, the Trench Parapet in battle,
  empty, through the crumble; the Industrial bases on Customize).
- `S/world-c/boards/ro1/`: Industrial's other turrets and forts (`in_rest*`), Modern's base, turrets and forts
  (`md_world*`, `md_empty*`, `md_crumble*`, `md_rest*`), the Modern bases on Customize (the forts there are their first
  pass).
- `S/world-c/boards/fin/`: the five scenes (`sc_*`, phone and desktop), the six skins on Customize (`skin_*`), the
  forts after their second pass in battle (`in_rest*`, `md_rest*`, `md_world_desktop_stills`; before frames from
  roll-out 1).
- Sheet boards in `S/world-c/boards/` (game scale, x2-x4): `f2_ind.png`, `f2_mod.png` (every fort, shipped above
  second pass), `f2a_tp.png`, `f2a_sb.png`, `f2c_rd.png` (the stages), `t6_pair.png`, `mo2_*.png`, `sk_*.png`,
  `sk2_*.png`, `sc3_da.png`, `sc_classic_far.png`; the thumbnail atlas preview `S/world-c/thumbs/thumbs-2x.png`.

## Scores (rubric 1-5: SS, MAT, SHD, OUT, READ, MOT)

Before = 9183c2c, after = this branch, by my count. Each item scored at game scale on its board (the item composed on
its mount, base or ground at the game's px per lu, x3 crops, every clip and crumble stage: `S/world-c/boards/`) and
checked in battle on the phone and the desktop (`tools/art/scenarios/wc-world.json` and `wc-world-screens.json`, the
same seeds before and after; boards in `S/world-c/m1/boards/`, `S/world-c/boards/ro1/`, `S/world-c/boards/fin/`). MOT is
unchanged where the item's motion did not change (the turrets' clips, the bases' and skins' crumble); the scenes' birds
flap (fauna.bird_v), and a fort's MOT rises only where its stages now break.

| Group | Item | Before: SS MAT SHD OUT READ MOT (mean) | After (mean) | Note |
|---|---|---|---|---|
| Base | Foundry (Industrial) | 2.8 2.6 2.6 3.4 3.4 3.2 (3.00) | 3.6 3.4 3.6 3.6 3.7 3.2 (3.52) | held to 3.8 in spirit |
| Turret | Gatling Gun | 3.2 3.0 3.0 3.4 3.4 3.4 (3.23) | 3.8 3.6 3.6 3.6 3.8 3.4 (3.63) | starter |
| Turret | Mortar Pit | 2.8 2.6 2.8 3.2 2.8 3.2 (2.90) | 3.6 3.5 3.6 3.5 3.7 3.2 (3.52) | starter |
| Turret | Boiler Mortar | 3.0 2.8 2.9 3.3 3.2 3.4 (3.10) | 3.6 3.5 3.6 3.5 3.6 3.4 (3.53) |  |
| Turret | Tesla Tower | 3.3 3.0 3.0 3.4 3.4 3.5 (3.27) | 3.6 3.5 3.6 3.5 3.6 3.5 (3.55) |  |
| Turret | Rivet Spitter | 2.9 2.8 2.9 3.3 3.1 3.3 (3.05) | 3.6 3.5 3.6 3.5 3.6 3.3 (3.52) |  |
| Turret | Steam Hammer | 3.0 2.8 2.9 3.3 3.2 3.4 (3.10) | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) |  |
| Fort | Trench Parapet | 2.8 2.6 2.8 3.2 3.2 3.0 (2.93) | 3.6 3.5 3.4 3.4 3.5 3.2 (3.43) | starter wall; second pass: the gong, weeds, snapped stumps and spilled sand in the stages |
| Fort | Sniper Nest | 2.8 2.6 2.7 3.2 3.0 3.0 (2.88) | 3.5 3.4 3.4 3.4 3.4 3.0 (3.35) | second pass: the crates at the foot, weeds |
| Fort | Recruiting Depot | 3.0 2.8 2.9 3.3 3.2 3.0 (3.03) | 3.7 3.5 3.5 3.4 3.7 3.1 (3.48) | second pass: the team sign on the ridge, the window broken at 33%, weeds |
| Fort | Tripwire Charge | 2.8 2.6 2.7 3.1 3.0 3.0 (2.87) | 3.3 3.4 3.4 3.3 3.3 3.0 (3.28) | second pass: weeds |
| Fort | Rail Barricade | 3.0 2.8 2.9 3.3 3.2 3.0 (3.03) | 3.5 3.5 3.5 3.4 3.4 3.0 (3.38) | second pass: stones, weeds |
| Fort | Tesla Pylon | 3.1 2.9 3.0 3.4 3.3 3.2 (3.15) | 3.4 3.4 3.5 3.4 3.5 3.2 (3.40) | second pass: none (no width or team headroom) |
| Base | Bunker (Modern) | 2.8 2.5 2.6 3.3 3.3 3.2 (2.95) | 3.5 3.4 3.6 3.5 3.6 3.2 (3.47) | held to 3.8 in spirit |
| Turret | MG Nest | 3.0 2.8 2.9 3.3 3.2 3.3 (3.08) | 3.6 3.5 3.6 3.5 3.6 3.3 (3.52) | starter |
| Turret | Flak Gun | 3.1 2.9 3.0 3.4 3.3 3.4 (3.18) | 3.7 3.5 3.6 3.5 3.7 3.4 (3.57) | starter |
| Turret | Howitzer | 2.9 2.7 2.8 3.3 3.1 3.3 (3.02) | 3.6 3.5 3.6 3.5 3.6 3.3 (3.52) |  |
| Turret | Searchlight Sniper | 3.0 2.8 2.9 3.3 3.2 3.3 (3.08) | 3.6 3.5 3.6 3.5 3.6 3.3 (3.52) |  |
| Turret | Anti-Tank Gun | 2.9 2.7 2.8 3.3 3.1 3.3 (3.02) | 3.6 3.5 3.6 3.5 3.6 3.3 (3.52) |  |
| Turret | Rocket Battery | 2.9 2.7 2.8 3.3 3.1 3.3 (3.02) | 3.5 3.4 3.5 3.5 3.5 3.3 (3.45) |  |
| Fort | Sandbag Bunker | 3.0 2.8 2.9 3.3 3.2 3.0 (3.03) | 3.5 3.5 3.5 3.4 3.4 3.2 (3.42) | starter wall; second pass: spilled sand in the stages, stones, weeds |
| Fort | Pillbox | 3.0 2.8 2.9 3.3 3.2 3.0 (3.03) | 3.5 3.5 3.5 3.4 3.4 3.0 (3.38) | second pass: stones, weeds |
| Fort | Forward Base | 2.9 2.7 2.8 3.3 3.1 3.0 (2.97) | 3.5 3.5 3.5 3.4 3.4 3.0 (3.38) | second pass: stones, weeds |
| Fort | Minefield | 2.6 2.4 2.5 3.0 2.8 3.0 (2.72) | 3.3 3.4 3.3 3.3 3.3 3.0 (3.27) | second pass: weeds |
| Fort | Rifle Depot | 2.8 2.6 2.7 3.1 3.0 3.0 (2.87) | 3.4 3.4 3.4 3.3 3.3 3.0 (3.30) | second pass: stones, weeds |
| Fort | Wire Snare | 2.7 2.5 2.6 3.0 2.9 3.0 (2.78) | 3.3 3.4 3.3 3.3 3.2 3.0 (3.25) | second pass: weeds |
| Base skin | Copper Foundry | 3.4 3.0 3.1 3.5 3.4 3.5 (3.32) | 3.7 3.6 3.6 3.6 3.7 3.5 (3.62) | its kit keeps the shipped look |
| Base skin | Rail Depot | 3.4 3.0 3.1 3.5 3.4 3.5 (3.32) | 3.6 3.5 3.6 3.6 3.6 3.5 (3.57) |  |
| Base skin | Clocktower Works | 3.3 2.9 3.0 3.4 3.3 3.5 (3.23) | 3.7 3.5 3.6 3.6 3.7 3.5 (3.60) |  |
| Base skin | Desert Bunker | 3.2 2.9 3.0 3.4 3.3 3.4 (3.20) | 3.5 3.5 3.6 3.5 3.5 3.4 (3.50) |  |
| Base skin | Jungle Outpost | 3.2 2.9 2.9 3.4 3.3 3.5 (3.20) | 3.5 3.5 3.6 3.5 3.5 3.5 (3.52) |  |
| Base skin | Arctic Radar Station | 3.1 2.8 2.9 3.4 3.3 3.4 (3.15) | 3.5 3.4 3.6 3.5 3.5 3.4 (3.48) |  |
| Scene | Viaduct Gorge | 3.4 3.3 3.3 3.4 3.5 3.0 (3.32) | 3.5 3.3 3.3 3.4 3.5 3.5 (3.42) | the gull-wing hawks |
| Scene | Zeppelin Docks | 3.4 3.3 3.3 3.4 3.5 3.0 (3.32) | 3.5 3.3 3.3 3.4 3.5 3.5 (3.42) | the gull-wing gulls |
| Scene | Modern classic | 3.0 3.0 2.8 3.2 3.0 3.0 (3.00) | 3.5 3.3 3.5 3.4 3.5 3.5 (3.45) | the skyline's depth bands, the birds |
| Scene | Desert Airbase | 2.8 2.9 2.9 3.2 3.0 3.0 (2.97) | 3.4 3.4 3.4 3.4 3.4 3.5 (3.42) | the mesas, the birds |
| Scene | Monsoon River | 3.4 3.3 3.3 3.4 3.4 3.0 (3.30) | 3.5 3.3 3.3 3.4 3.4 3.5 (3.40) | the birds |

**The wave: 3.07 -> 3.46 over 37 items** (bases 2.97 -> 3.49, turrets 3.09 -> 3.52, forts 2.94 -> 3.36, base skins
3.24 -> 3.55, scenes 3.18 -> 3.42). Column means after: SS 3.54, MAT 3.45, SHD 3.51, OUT 3.46, READ 3.52, MOT 3.28.

**The gate (audit 7.4), by my count:**
- No item under 3 in SS, MAT, SHD, OUT or READ: **met** (the lowest is the Wire Snare's READ, 3.2).
- The wave's mean at least 3.5: **not met** (3.46; 1.5 item-mean points short over 37 items).
- The base and the starter turrets of each age held to 3.8 in spirit: the Foundry 3.52, the Gatling Gun 3.63, the
  Mortar Pit 3.52; the Bunker 3.47, the MG Nest 3.52, the Flak Gun 3.57. Every item is better than live. What holds
  the bases under 3.8: their brick and concrete read in broad tone groups with no fine breakup and their turret boxes
  are calm (wave A's rule), so on Home and in Customize an empty base is quieter than a detailed troop; their MOT is the
  shipped crumble. The Mortar Pit's crew figure is the shipped one (a large soft shape the pit's new detail sits around).

**What holds the wave under 3.5.**
- *The forts* (12 of 37 items, 3.36): at game scale they are 50-100 px, so the first pass's shading, kinds and two-tone
  team read only at x2, and their MOT is the shipped stage set (3.0; 3.1-3.2 where the second pass's stages now break).
  Every addition outside team lowers their team share, so several have no room for more shapes (the Tesla Pylon, the
  Wire Snare).
- *MOT across the wave* (3.28): the turrets' clips, the bases' crumble and the forts' stages are the shipped motion;
  this wave is presentation only and keeps every clip's timing.
- *The scenes* (3.42): three of the five took only the gull-wing birds (the brief's scene notes).

**What would close it** (outside this brief's contracts; the orchestrator's call):
1. *HD sheets in battle on 2x screens* (WORLD-A's lever 1): a phone battle draws the 1x sheet about 1.5x up; the forts'
   HD sheets already exist and are visibly crisper in the small shapes. About +0.05 on the wave (forts and turrets: SS,
   OUT, READ).
2. *A fort hit reaction* (a shake and a flash when struck, at runtime): MOT +0.2 to +0.3 on all twelve forts, about
   +0.02 on the wave.
3. *A second pass on the scenes' far and mid strips* for Viaduct Gorge, Zeppelin Docks and Monsoon River (value steps
   and landmarks as on Modern's classic): about +0.02.

## Milestones and commits

| Milestone | Commit | What |
|---|---|---|
| WIP backup | e785885, 396775b | milestone 1 in look-dev; the roll-out in the scripts; the scenarios |
| Merge | d2151d6 | `main-ipy06f` 3ebbf1e into `world-c` |
| WIP backup | cfca476 | the six skins' opt-ins and targeted fixes, the scenes in the scripts |
| Milestone 1 | e749a04 | the Foundry, the Gatling Gun, the Mortar Pit and the Trench Parapet installed, for the review |
| WIP backup | b825030 | the roll-out's team fixes in the scripts |
| WIP backup | bae2bce | the top rim's white and the finish highlight on small all-team shapes, the skins' second pass, the roll-out scenarios |
| Milestone 2 | 164ecf4 | the rest of Industrial installed (four turrets, five forts) |
| WIP backup | 7ce4a1a | the last Modern and skin fixes in the scripts |
| Milestone 3 | 0c32f10 | Modern installed (the Bunker, six turrets, six forts) |
| Milestone 4 | 1d15c82 | the six skins installed (their kits waiting for the approval of `WC_KIT_KINDS`) |
| Milestone 5 | 5df8af9 | the five scenes installed |
| Merge | (fast-forward) | `world-c` to `main-ipy06f` a089979, which holds 5df8af9 (f36393c) |
| Milestone 4 completed | 212f569 | `WC_KIT_KINDS` (approved) and the five kits; the skin thumbnail atlas rebuilt |
| Forts' second pass | a5526cb | weeds and stones at the foot, breaks in the stages, bold shapes; all twelve installed |
| Report | e0a0bea | the kits, the atlas, the forts' second pass, the full scores table |
| Merge | 60ef53e | `main-ipy06f` d2ab70d into `world-c` (RUNTIME job 2 and job 3's first milestone; a5526cb merged) |
| Report | this commit | the evidence boards of the scenes, the skins on Customize and the forts' second pass |

## Notes

- **A `Face` before its part.** `F.Face(rig, joint, [geo])` reads the geometry's bmesh; `rig.part` consumes it, so a
  Face built after the part segfaults Blender (my first base render, b1). Build the Face first, as the turret signs
  do.

## Job 2: the forts and bases at game scale, before wave C's gate

Brief: `docs/art-round/world-c2.md`. Wave B's gate (`review.md`, "Job 4") found that the forts' fine-grained lifts
vanish at the 40-130 device px a fort spans in battle, so their gap was in the art columns. Wave C's forts had the same
risk. This job applies the review's asks (S1-a, S1-b, S2-1) to wave C before its gate. Look reference 9183c2c, as in
job 1.

### Why the forts read as one dark value

The toon light (`config.LIGHT_DIR`) comes from above and in front, with no side component, and its terminator sits at
n.l 0.30 (soft over 0.27-0.33). Each fort class meets it differently:

- **The walls** (yaw -38 degrees) show their lane face at n.l 0.21 and their end at 0.28. Both sit in the shadow band,
  at the peak of the world shading's core shadow.
- **A camp's front** (yaw -24) sits at 0.32, barely lit.
- **A tower's front** (yaw -14) sits at 0.34, lit.

So the light alone gives a fort lit tops over one dark value. A cone or a cylinder is lit the same on its left and its
right. Leaning the Trench Parapet's planks back 10 degrees lit them (a test, `S/world-c/render/x_lean`), but painting
gave the same value lift without moving any geometry (`x_paint`). So the light split is painted: tone groups by where
a piece sits on the screen (`kit_wc.lit_t` and `lit_group`), lit at the upper left and shadowed toward the base and
the far end. Each group is about 25-40 levels apart in fill, which gives about 15-25 levels in the shadow band.

### The forts (installed from `S/world-c/render/p5`)

Each fort's design note sits above its build in `forts_industrial.py` and `forts_modern.py`.

| Fort | Light split | New shapes at game scale (at least 6 lu, a value step against what is behind) |
|---|---|---|
| Trench Parapet (Industrial starter wall) | the planks in three tone groups, lit at the near end and two close tones each; their feet stained dark to 11-13 lu (no line), 30 levels under the mid planks; the sheets' feet a step darker, the team sheet's in team-dark | a trench sign on the far planks: a cream board, 10 x 8 lu, with a dark stencilled arrow toward the lane (it lies on the bank at 12%) |
| Rail Barricade | the sleepers in three tone groups by course and place (the upper courses lit, the near end more, about 50 and 45 levels apart in fill), in place of courses alternating light and dark (stripes) | a heap of pale railway ballast at the crib's foot on the lane side, 36 x 8 lu, with loose stones (it replaces a stone and two weeds) |
| Sniper Nest | the lattice: the front face's legs and braces lit, the lane side mid, the back dark | a hessian screen lashed across the front lattice under the deck, 21 x 11 lu (pale on the tower's dark core), with two folds and a dark sniper's slot; torn and hanging at 33%. The lattice's silhouette is solid there, so it costs no team share |
| Recruiting Depot | the bricks in three tone groups (the upper courses lit, the left end more, the lane side a group darker); the mortar a soft joint near the mid brick | the roof pitched as a gable. Shipped, each slope was tilted the wrong way, so the roof was a V that showed the camera the near slope's dark underside, with course lines floating over it (two dark bars at game scale). The near slope now faces the light: a lit slate top over the brick. The two crates by the door are pale timber with dark iron straps |
| Tesla Pylon | the lattice: front lit, lane side mid, far side dark; the plinth's foot a step darker (the plinth cut in two, no larger) | the warning sign moved to the lattice's front face and enlarged: a pale diamond 11 lu across with a dark lightning bolt. Its team plate is a little larger, because the visible team share sat exactly at the tolerance |
| Sandbag Bunker (Modern starter wall) | the light split by bag, not by course: three tone groups (about 45-50 levels apart in fill), the upper courses lit (the near end more), the foot and the far end in shadow | a dark steel loophole plate set in the bags, 18 x 9 lu, in place of the pale slit frame; the gun's barrel through its slit with a bright muzzle ring |
| Pillbox | the toon light's own facet split (the front facet lit, the near-left facet in the core shadow) | an observation slit across the front facet under the roof's lip: a dark recess, 10 x 2.6 lu, on a lit concrete sill. The gun's embrasure faces the lane, edge-on to the camera, and did not read |
| Forward Base | the shell a step darker than shipped, so its lit top reads over it; the near side's foot a darker band above the bags | two oil drums at the bag row's near end, 6 x 8 lu: one olive with pale hoops (dark on the pale shell), one in team with team-dark hoops (team area that pays for the drums) |
| Rifle Depot | the canvas's lit side against its shadow side: the bell tent's left half a lit olive, its lane half a shadow olive (about 20 levels apart), so the dark rifle rack reads against the lit canvas | a practice target on a stake between the rack and the crates: a cream disc 7.6 lu across with a dark ring and bull |

The traps (S1-b): one bold sign each, so the three read apart in a battle.

- **Tripwire Charge:** a dark ammunition tin with a cream stencilled burst on its front (5.4 lu) and pale straps. In
  the armed frame it is sunk less, with its left end in team (a team end cap, not a band over the burst). Dark on the
  pale bags and earth.
- **Minefield:** the armed mines as pale domed plates (5.2 lu across, bright steel) on dark mine bodies in darker dug
  rings: a row of pale discs. The crated mines take their plates too.
- **Wire Snare:** the concertina coil in pale new steel (its loops 0.26 lu, from 0.22): a pale coil on the dark
  ground. The trampled wire of the spent frame stays dark.

**Checks** (all green; `look_world.py` on the installed sheets against 9183c2c: `S/world-c/j2/lw_m2.json`). The
columns are: sheet pixels against shipped, 1x / HD; the worst frame's team drop; the visible team share, new /
shipped; the HD sheet's game-scale rest metrics, flat / micro / edge / highlight (shipped in brackets).

| Fort | Sheet px | Worst team drop | Visible team % | Rest metrics (shipped) |
|---|---|---|---|---|
| Trench Parapet | 0.877 / 0.844 | 0.24 | 12.32 / 12.29 | 0.119 / 5.21 / 0.601 / 0.066 (0.279 / 3.91 / 0.460 / 0.024) |
| Sniper Nest | 0.992 / 0.965 | 0.21 | 25.15 / 24.47 | 0.164 / 4.73 / 0.574 / 0.069 (0.358 / 3.14 / 0.431 / 0.024) |
| Recruiting Depot | 0.944 / 0.955 | 0.33 | 18.29 / 13.65 | 0.154 / 4.71 / 0.582 / 0.086 (0.231 / 4.32 / 0.548 / 0.050) |
| Tripwire Charge | 1.000 / 1.000 | 0.05 | 14.08 / 13.53 | 0.125 / 5.56 / 0.677 / 0.116 (0.349 / 3.08 / 0.443 / 0.031) |
| Rail Barricade | 0.842 / 0.899 | 0.35 | 8.68 / 8.75 (tolerance 0.3) | 0.099 / 5.38 / 0.668 / 0.106 (0.237 / 4.02 / 0.534 / 0.058) |
| Tesla Pylon | 0.957 / 0.860 | 0.20 | 15.86 / 15.58 | 0.119 / 5.04 / 0.659 / 0.115 (0.258 / 3.62 / 0.538 / 0.063) |
| Sandbag Bunker | 0.831 / 0.836 | 0.00 | 17.47 / 16.39 | 0.139 / 4.84 / 0.598 / 0.085 (0.249 / 3.82 / 0.514 / 0.052) |
| Pillbox | 0.906 / 0.918 | 0.06 | 16.59 / 16.40 | 0.132 / 5.09 / 0.624 / 0.090 (0.262 / 3.89 / 0.487 / 0.036) |
| Forward Base | 0.950 / 1.000 | 0.00 | 23.69 / 19.73 | 0.146 / 4.78 / 0.643 / 0.110 (0.314 / 3.41 / 0.480 / 0.040) |
| Minefield | 1.000 / 0.881 | 0.00 | 23.98 / 16.03 | 0.211 / 4.36 / 0.511 / 0.087 (0.488 / 1.95 / 0.304 / 0.024) |
| Rifle Depot | 0.955 / 0.918 | 0.34 | 18.85 / 19.06 (tolerance 0.3) | 0.143 / 4.53 / 0.584 / 0.095 (0.364 / 2.89 / 0.419 / 0.035) |
| Wire Snare | 1.000 / 0.875 | 0.00 | 31.00 / 30.28 | 0.161 / 5.11 / 0.608 / 0.109 (0.368 / 2.59 / 0.376 / 0.030) |

**What the renders taught.**
- *The Tesla Pylon's visible team share* sat exactly at the tolerance (15.28 against 15.58 - 0.3). Any change, even a
  plinth band 0.06 lu proud, failed it by 0.01. A team plate 6% larger pays for it.
- *A team band in front of a new sign covers team:* on the armed Tripwire Charge, the burst over the tin's team band
  would have hidden it. A team lid on top widened the team frame by 7 px, and the packer chose an HD sheet 11% larger.
  A team end cap keeps both the team area and the frame.
- *Hidden by the bank:* the ballast heap first sat inside the bank's height and did not show. It now rises 8 lu,
  against the crib's two lowest courses.
- *Rounded pieces even a split out:* each sandbag (and each plank) carries its own lit top and dark foot, so tone groups
  20-25 levels apart in fill read as one beige at game scale. The Sandbag Bunker's groups are now about 45-50 levels
  apart in fill, and the Trench Parapet's stained foot is 30 levels under its mid planks.
- *Too thin to read:* a camouflage net on the Pillbox's roof showed as rubble, because the roof's top is a sliver at
  16 degrees. It was dropped.

Look-dev runs: `S/world-c/render/x_lean`, `x_paint`, `p1`-`p7`. Boards: `S/world-c/j2/look/` (`p1_*`, `p5_ind.png`,
`p5_mod.png`: before above after at 2x game scale; `n_p*`: one fort at the HD sheet's density).

### The bases (installed from `S/world-c/render/p7`)

The Keep's light split, done as the reviewer asked for the Star Fort (S2-1: the lit and shadow groups covering more of
the face). The calm turret boxes stay as they were.

- **The Foundry** (`base_industrial.py`, `hall_face`). The hall face is in bays.
  - The upper wall of the left bay (the first three windows) is in a lit brick, about 26 levels over the hall's brick.
  - The fourth window's bay keeps the shipped brick, the dado under it is a step darker, and the dado as a whole stays
    in shadow. So the face runs from a lit upper left to a dark lower right, 14-26 levels a step.
  - An iron downpipe with a hopper head and a shoe stands at the seam, between the third and fourth windows: a dark
    vertical accent 2.6 lu wide.
  - The chimney is cel-shaded: its right half is in a shadow brick, 17 levels under, as an overlay a hair proud with no
    line. It stands clear of the turret boxes.
- **The Bunker** (`base_modern.py`). The glacis' three lifts and the casemate's two lifts are each in two bays, split at
  x -122 between the slits.
  - The left bay is lit, as an overlay a hair proud, cut at the split.
  - The right bay is a step darker than shipped.
  - The face runs from a lit upper left to a dark lower right, 17-27 levels a step. The bays first went in at 13-19
    levels; next to the lifts' own lit tops and dark grooves, they did not read at game scale (`p6`).
  - The radar mast's front legs and braces are in a lit steel over its dark back legs.
  - The observation tower and the command block stand in the turret boxes and stay calm.

| Base | Sheet px | Worst team drop | Visible team % | Orange crumble 0 / 3 (shipped) | Rest metrics (shipped) | Sheet bytes |
|---|---|---|---|---|---|---|
| Foundry | 0.896 | 0.00 | 7.04 / 6.70 | 0.96 / 2.43 (0.97 / 2.48) | 0.280 / 3.42 / 0.419 / 0.019 (0.325 / 3.31 / 0.341 / 0.007) | 77.0 KB (shipped 50.0, job 1 77.2) |
| Bunker | 0.912 | 0.07 | 6.34 / 6.39 (tolerance 0.3) | 0.00 / 0.99 (0.00 / 1.01) | 0.303 / 3.09 / 0.416 / 0.013 (0.396 / 2.71 / 0.298 / 0.005) | 47.4 KB (shipped 41.8) |

Both pass `look_world` against 9183c2c: the mounts' anchors are unchanged (0.000 lu) and the contract meta is the same.
The bases' JSON is byte for byte the shipped job 1 one: only the PNG changed.

**The Steam Hammer** (one of the weakest turrets, 3.47 by job 1's count; `turrets_industrial.py`): its A-frame's front
legs and crossbeam are now in a lit iron over the dark back legs. The four dark legs and their lines read as one black
wedge at 1x. Checks: sheet pixels 0.944, team 29.08 / 25.83, the A11 colour rule 1.7% (RGBA) and 2.0% (encoded); its
JSON is unchanged.

Boards: `S/world-c/j2/look/b7.png` (both bases, before | after, at game scale), `b6_ind_crop.png`,
`b6_mod_crop.png` (x2 crops of the faces at `p6`), `t7_sh.png` (the Steam Hammer before | job 1 | job 2, x3).

### Evidence (before = 9183c2c, after = this branch, the same seeds)

Captured with `S/world-c/tools/cap.sh j2` inside `capture.sh`: the battle scenarios of
`tools/art/scenarios/wc-world.json` and the Customize screens of `wc-world-screens.json`, on the same seeds as job 1.
The before tree is `S/world-c/before` (9183c2c). The after tree is a snapshot of this branch, `S/world-c/after_j2`.

| Batch | UTC | What |
|---|---|---|
| 1 | 19:53-20:06 | before and after (20d0088): 15 battle scenarios (the forts in the rest scenes, the bases empty and in battle, phone and desktop) and Customize's Bases page for both ages, phone and desktop |
| 2 | 20:10-20:12 | the after side again for the three scenarios that show the Rail Barricade, with its final sheet (7d46120); otherwise the snapshot already matched 7d46120 |
| 3 | 20:32-20:38 | before and after (7d46120): the bases' crumble in battle at 6000, 3000 and 900 bp (`in_crumble*`, `md_crumble*`) and the orange side (`in_world_right_phone_stills`, `md_world_right_phone_stills`: the Trench Parapet, the Sandbag Bunker and the Forward Base on side 1) |

Boards in `S/world-c/boards/j2/` (before on the left, after on the right):
- `in_rest_phone_crop.png`, `md_rest_phone_crop.png`, `md_world_phone_crop.png`: the forts in a phone battle, x2.
- `*_desktop_stills_crop.png`, with tighter `*_forts.png` (x2) and `*_trap.png` (x4): the forts and the traps on the
  desktop. `md_rest2_desktop_stills_depot.png`: the Rifle Depot over four frames (its levy stands in front of it from
  the second).
- `in_world_phone_base.png`, `md_world_phone_base.png`, `*_empty_*_base.png`, `in_world_desktop_stills_base.png`: the
  bases with their turrets.
- `in_crumble_bases.png`, `md_crumble_bases.png`: each base at crumble stages 1, 2 and 3 in battle (desktop).
- `*_world_right_phone_stills_full.png` and `*_forts.png` (x3): the orange side.
- `bases_*.png`: Customize. The other files are the full pairboards (every frame).
- From the sheets: `S/world-c/j2/look/all_1x.png` (the twelve forts at 1x, job 1 above job 2) and
  `crumble_industrial.png`, `crumble_modern.png` (each base's body frames 00-03, job 1 above job 2).

What the captures show:
- **The forts.** On the phone the Recruiting Depot's lit gable roof reads first. The Sniper Nest's hessian screen, the
  Sandbag Bunker's dark loophole plate and the Rail Barricade's lit upper sleepers read too. The light splits read as a
  lit top and near end over a darker foot, where job 1 showed one dark value. The three traps read apart: the Tripwire
  Charge's dark tin, the Minefield's row of pale plates and the Wire Snare's pale coil. The small shapes still need x2:
  the Tripwire's burst, the Trench Parapet's sign and the Tesla Pylon's bolt.
- **The bases.** The Foundry's hall reads lit at the upper left and darker toward the dado, with the downpipe at the
  seam, and its chimney is cel-shaded. The Bunker's glacis steps from a lit left bay to darker right bays. On the phone
  the Bunker's turrets cover most of the casemate, so the glacis carries the split.
- **The contracts in battle.** The turrets sit on their mounts on both bases. The flags, lights and smoke are as
  before. Every fort stands on its pad, and the camps' levies, the flags' wave and the trap frames play as before. Both
  bases crumble through stages 1-3 in battle as before (batch 3), with the turrets on their mounts. On the sheets, the
  crumble stages are job 1's with the new paint: the downpipe, the lit bays and the mast's lit legs follow their parts,
  and the mast falls with its lit front. The collapse kits and the skins did not change.
- **The orange side.** The team zones read orange on the Foundry, the Bunker, the Trench Parapet, the Sandbag Bunker and
  the Forward Base (its team drum included). No part reads blue. A base or fort on the right is the mirrored sprite, so
  its painted light falls from its back toward the lane, as on the left; the Trench Parapet's arrow still points to the
  lane.
- **Customize.** The stage draws both standard bases from their sheets, with their flags and two idle turrets. The tiles
  did not change (the thumbnail atlas holds only the skins).

### Scores (job 2)

Mine, at game scale in battle (the boards above), cross-checked on the sheets. Before = 9183c2c; job 1 = job 1's count.
MOT is unchanged where the motion did not change. Only the 15 changed items are listed; the other 22 keep job 1's
scores. Script: `S/world-c/j2/tools/scores_j2.py`.

| Group | Item | Before (mean) | Job 1: SS MAT SHD OUT READ MOT (mean) | Job 2 (mean) | What reads, what holds it back |
|---|---|---|---|---|---|
| Base | Foundry (Industrial) | 3.00 | 3.6 3.4 3.6 3.6 3.7 3.2 (3.52) | 3.6 3.5 3.7 3.6 3.8 3.2 (3.57) | held to 3.8 in spirit (art columns 3.65). The hall face from a lit upper left to a dark lower right, a downpipe at the seam, the chimney cel-shaded: the split reads on the phone. Holds back: the brick's tone groups are broad, the silhouette as job 1; MOT |
| Turret | Steam Hammer | 3.10 | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) | 3.5 3.4 3.6 3.5 3.5 3.4 (3.48) | the A-frame's front legs lit over its dark back legs: a small step at 1x (the frame still reads dark) |
| Fort | Trench Parapet | 2.93 | 3.6 3.5 3.4 3.4 3.5 3.2 (3.43) | 3.6 3.6 3.6 3.4 3.6 3.2 (3.50) | starter wall. The planks lit at the near end over stained feet; the cream trench sign reads as a small pale board at 1x |
| Fort | Sniper Nest | 2.88 | 3.5 3.4 3.4 3.4 3.4 3.0 (3.35) | 3.7 3.6 3.6 3.4 3.6 3.1 (3.50) | the hessian screen (21 x 11 lu) reads pale on the dark lattice on the phone; the lattice's lit front; torn at 33% |
| Fort | Recruiting Depot | 3.03 | 3.7 3.5 3.5 3.4 3.7 3.1 (3.48) | 3.7 3.6 3.7 3.4 3.8 3.1 (3.55) | the lit gable roof (it shipped as a V with a dark underside) reads first among the forts; the brick split; pale crates |
| Fort | Tripwire Charge | 2.87 | 3.3 3.4 3.4 3.3 3.3 3.0 (3.28) | 3.5 3.5 3.5 3.3 3.5 3.0 (3.38) | the dark tin on the pale pad reads at 1x; its cream burst (5.4 lu) only at x2 |
| Fort | Rail Barricade | 3.03 | 3.5 3.5 3.5 3.4 3.4 3.0 (3.38) | 3.5 3.6 3.6 3.4 3.6 3.0 (3.45) | the sleepers from a lit top to a dark foot; the pale ballast heap at the crib's foot |
| Fort | Tesla Pylon | 3.15 | 3.4 3.4 3.5 3.4 3.5 3.2 (3.40) | 3.5 3.5 3.6 3.4 3.6 3.2 (3.47) | the lattice's lit front; the pale warning diamond reads at the foot |
| Base | Bunker (Modern) | 2.95 | 3.5 3.4 3.6 3.5 3.6 3.2 (3.47) | 3.5 3.5 3.7 3.5 3.7 3.2 (3.52) | held to 3.8 in spirit (art columns 3.60). The glacis and casemate in a lit left bay over darker right bays, the mast's front lit. Holds back: the concrete's lifts keep their own lit tops and grooves, so the bays read as a step, not a turn of the form; MOT |
| Fort | Sandbag Bunker | 3.03 | 3.5 3.5 3.5 3.4 3.4 3.2 (3.42) | 3.6 3.6 3.6 3.4 3.6 3.2 (3.50) | starter wall. The bags from a lit top to a shadowed foot; the dark loophole plate with the barrel reads |
| Fort | Pillbox | 3.03 | 3.5 3.5 3.5 3.4 3.4 3.0 (3.38) | 3.6 3.5 3.5 3.4 3.6 3.0 (3.43) | the dark observation slit on its lit sill; the drum's split is the toon light's own |
| Fort | Forward Base | 2.97 | 3.5 3.5 3.5 3.4 3.4 3.0 (3.38) | 3.6 3.6 3.6 3.4 3.5 3.0 (3.45) | the shell's darker near band; the olive and team drums at the bag row's end |
| Fort | Minefield | 2.72 | 3.3 3.4 3.3 3.3 3.3 3.0 (3.27) | 3.4 3.5 3.4 3.3 3.5 3.0 (3.35) | a row of pale mine plates in dark rings; at 1x a row of pale dots |
| Fort | Rifle Depot | 2.87 | 3.4 3.4 3.4 3.3 3.3 3.0 (3.30) | 3.6 3.5 3.7 3.3 3.6 3.0 (3.45) | the tent's lit left half against its shadow half; the cream target on its stake |
| Fort | Wire Snare | 2.78 | 3.3 3.4 3.3 3.3 3.2 3.0 (3.25) | 3.4 3.5 3.4 3.3 3.5 3.0 (3.35) | the pale steel coil reads on the dark ground |

**Means.**
- The wave, 37 items: **3.07 -> 3.46 (job 1) -> 3.49 (job 2)**.
- By group: the bases 2.97 -> 3.49 -> 3.54; the turrets 3.09 -> 3.52 -> 3.53; the forts 2.94 -> 3.36 -> 3.45 (the
  walls, towers and camps 3.48, the three traps 3.36). The skins (3.55) and the scenes (3.42) are as in job 1.
- Column means after job 2: SS 3.57, MAT 3.49, SHD 3.56, OUT 3.46, READ 3.59, MOT 3.29.

**The gate (audit 7.4), by my count.**
- No item under 3 in SS, MAT, SHD, OUT or READ: **met**. The lowest is 3.3: the OUT of the three traps and the Rifle
  Depot, and job 1's MAT and SHD on four scenes.
- The wave's mean at least 3.5: **not met: 3.49**, 0.33 item-points short over 37 items.
- The bases and the starter turrets held to 3.8 in spirit: the Foundry (3.57, art columns 3.65) is close; the Bunker
  (3.52, art columns 3.60) is not. The starters are as in job 1 (Gatling Gun 3.63, Mortar Pit 3.52, MG Nest 3.52, Flak
  Gun 3.57).
- **Against the reviewer's scale:** on wave B, the reviewer's count ran 0.10 under the track's own on the forts (0.15-0.18
  on the traps) and within 0.05 elsewhere. If wave C's forts sit the same way, the wave is about 3.46 by the reviewer's
  scale.

**What holds the wave under 3.5.**
- The forts (12 items, 3.45), most of all the three traps (3.36). A trap spans 20-40 device px in battle, so its one
  bold sign gives one value step, and its smaller shapes need x2. Their MOT is the shipped trigger frames (3.0).
- The forts' OUT (the v4 line, 3.3-3.4) and MOT (the shipped stages, 3.0-3.2) keep their means under their art
  columns.
- Outside this job: the scenes (3.42) and MOT across the wave (3.29). Job 1's levers still apply: the HD sheets in
  battle on 2x screens, a fort hit reaction, and the scenes' far strips.

### Milestones and commits (job 2)

| Milestone | Commit | What |
|---|---|---|
| WIP backup | 0c4cfe8 | the forts' and bases' game-scale pass in the scripts |
| Milestones 1 and 2 | 16c9892 | all twelve forts, both bases and the Steam Hammer installed; `look_world` green on all 27 sheets |
| Merge | 20d0088 | `main-ipy06f` 4b39f87 into `world-c` |
| Rail Barricade | 7d46120 | its sleepers further apart in tone; the report's forts, bases and checks |
| Report | 3df4f99 | the evidence and the scores (after a fast-forward to `main-ipy06f` 59a936b) |
| Report | this commit | batch 3: the bases' crumble in battle and the orange side (after a fast-forward to `main-ipy06f` 3fee759) |
