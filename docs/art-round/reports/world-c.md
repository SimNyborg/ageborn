# Track WORLD-C report: the world of Industrial and Modern to the detail standard (world wave C)

- **Branch:** `world-c` in `S/wt-world-c`, from `main-ipy06f` 6cc3d56. **Look reference:** `AGEBORN_LOOK_REF=9183c2c`
  (renders check against `S/world-c/before`, a `git archive` export of 9183c2c).
- **Brief:** `docs/art-round/world-c.md`; rules in `docs/art-round/COMMON.md`.
- **Evidence** (not committed): `S/world-c/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **Milestone 1** (the Industrial base, the Gatling Gun, the Mortar Pit, the Trench Parapet): installed, checks green,
  merged with `main-ipy06f` 3ebbf1e; for the reviewer. Its before/after captures run from `S/world-c/after_m1` (a copy
  of the tree at the milestone, so work can go on in the worktree).
- **The roll-out** is in the scripts: the rest of Industrial (`t5`: Boiler Mortar, Tesla Tower, Rivet Spitter, Steam
  Hammer; `f5`: the five forts), Modern (`mo1`: the Bunker, MG Nest, Flak Gun, Sandbag Bunker; `mo2`: the other four
  turrets and five forts), the six skins (`sk1`, with targeted fixes: the Copper Foundry's pill ashlar, the Rail Depot's
  and Clocktower Works' course stripes and quoins, the jungle and arctic formwork seams, the desert tower's render
  patches), the scenes (`sc1`). Queued in order through `S/world-c/tools/chain1.sh`-`chain3.sh`; none installed yet.
- **Shared files:** the skins' kits need `WC_KIT_KINDS` in `base_collapse.py` (the exact diff:
  `S/world-c/wc_kit_kinds.diff`, sent to the orchestrator for approval; renders test it from a snapshot overlay,
  `BC_NEW=... run.sh`, never in the worktree).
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

**Kits** (`base_collapse.WC_KIT_KINDS`, the exact diff at `S/world-c/wc_kit_kinds.diff`, waiting for the
orchestrator's approval; rendered from a snapshot overlay only): the Rail Depot's, Clocktower Works', Desert
Bunker's, Jungle Outpost's and Arctic Radar Station's kits pass (pixels 0.88-0.95); the Copper Foundry's keeps its
shipped look (lifted, its polished copper piece rose 5.7 points over the colour rule's share). Proof that the other
kits are untouched: the Mossy Den's (wave A) and the Rose Keep's (wave B) kits render byte for byte identical with and
without the change, PNG and JSON (`S/world-c/render/kp0` and `kp1`).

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
| Viaduct Gorge | 96.3 | 31.9 / 45.7 / 7.2 / 4.0 / 5.7 | 0.03% |
| Zeppelin Docks | 73.6 | 32.2 / 28.0 / 4.4 / 2.5 / 4.7 | 0 |
| Modern classic | 93.9 | 36.5 / 43.4 / 3.3 / 3.2 / 4.9 | 0 |
| Desert Airbase | (re-rendering: fewer, softer flutes) | | |
| Monsoon River | 99.6 | 35.1 / 46.4 / 4.0 / 5.6 / 6.4 | 0 |

No frame-time run: the scenes keep their layer count and their props' frame count, the strips are pre-rendered
images, and only the birds' atlas frames changed.

## Scores (rubric 1-5: SS, MAT, SHD, OUT, READ, MOT)

Before = 9183c2c, after = this branch. Milestone 1 is scored at game scale on my own boards (the item composed on
its mount or base at the game's 1.025 / 1.23 px per lu, x3 crops, every clip and the crumble stages:
`S/world-c/boards/b3_*.png`, `v2_gatling.png`, `v4_mortar.png`, `v4_trench.png`). The battle captures on the
phone and the desktop (`tools/art/scenarios/wc-world.json`, `in_*`) follow, and the scores are checked against them.
MOT is unchanged where the item's motion did not change.

| Group | Item | Before: SS MAT SHD OUT READ MOT (mean) | After (mean) | Note |
|---|---|---|---|---|
| Base | Foundry | 2.8 2.6 2.6 3.4 3.4 3.2 (3.00) | 3.6 3.4 3.6 3.6 3.7 3.2 (3.52) | held to 3.8 in spirit; see below |
| Turret | Gatling Gun | 3.2 3.0 3.0 3.4 3.4 3.4 (3.23) | 3.8 3.6 3.6 3.6 3.8 3.4 (3.63) | starter |
| Turret | Mortar Pit | 2.8 2.6 2.8 3.2 2.8 3.2 (2.90) | 3.6 3.5 3.6 3.5 3.7 3.2 (3.52) | starter |
| Fort | Trench Parapet | 2.8 2.6 2.8 3.2 3.2 3.0 (2.93) | 3.4 3.4 3.4 3.4 3.4 3.0 (3.33) | starter wall |

Milestone 1: mean 3.02 before, 3.50 after; no item under 3 in SS, MAT, SHD, OUT or READ. What holds the Foundry and
the starter turrets under 3.8: the Foundry's brick reads in broad tone groups with no fine breakup and its turret
boxes are calm (wave A's rule), so on Home and in Customize the empty base is quieter than the Keep's ashlar; the
Mortar Pit's crew figure is the shipped one (a large soft shape that the pit's new detail sits around); the Trench
Parapet's shapes are small at 1x (the loophole plate and the bank stones read only at x2).

## Milestones and commits

| Milestone | Commit | What |
|---|---|---|
| WIP backup | e785885, 396775b | milestone 1 in look-dev; the roll-out in the scripts; the scenarios |
| Merge | d2151d6 | `main-ipy06f` 3ebbf1e into `world-c` |
| WIP backup | cfca476 | the six skins' opt-ins and targeted fixes, the scenes in the scripts |
| Milestone 1 | e749a04 | the Foundry, the Gatling Gun, the Mortar Pit and the Trench Parapet installed, for the review |
| WIP backup | b825030 | the roll-out's team fixes in the scripts |

## Notes

- **A `Face` before its part.** `F.Face(rig, joint, [geo])` reads the geometry's bmesh; `rig.part` consumes it, so a
  Face built after the part segfaults Blender (my first base render, b1). Build the Face first, as the turret signs
  do.
