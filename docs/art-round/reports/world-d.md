# Track WORLD-D report: the world of Future and Cosmic to the detail standard (world wave D, the last world wave)

- **Branch:** `world-d` in `S/wt-world-d`, from `main-ipy06f` 8eb24f8. **Look reference:** `AGEBORN_LOOK_REF=19bc466`
  (renders check against `S/world-d/before`, a `git archive` export of 19bc466, the live game since 2026-12-15).
- **Brief:** `docs/art-round/world-d.md`; rules in `docs/art-round/COMMON.md` (section 3 since 56d9c7c: heavy jobs
  through `S/bin/heavy.sh WORLD-D`).
- **Evidence** (not committed): `S/world-d/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **Status:** milestone 1 committed (3d41b03) and sent to the reviewer; the roll-out installed (the rest of Future and
  Cosmic, the six skins, the six scenes); the evidence capture for the whole wave follows the roll-out commit.
- **Scripts:** `art/blender/world/kit_wd.py` (wave D's helpers), `base_future.py`, `base_cosmic.py`,
  `turrets_future.py` (`hover_pad_wd`), `turrets_cosmic.py` (`pad_wd`), `forts_future.py`, `forts_cosmic.py`,
  `base_skins_future.py`, `base_skins_cosmic.py`, `scenes/future.py` (Spire City re-composed), `scenes/cosmic.py`
  (the Basalt Moon in place of the crystal field); each opted-in item's design note sits above its build.
- **Waiting for the orchestrator:** two shared-tool diffs with their proofs: `WD_KIT_KINDS` in `base_collapse.py`
  (`S/world-d/diffs/wd_kit_kinds.diff`, `.proof.txt`; without it the six skins keep their shipped collapse kits) and
  `base_thumbs.py` skipping the skins' HD sheets (`S/world-d/diffs/base_thumbs_hd.diff`, `.proof.txt`; without it the
  thumbnail atlas cannot be rebuilt: it would list 48 models in 132 KB). `docs/requests/world-d-strings.md`: two
  strings that no longer match the art.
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

The four items, as installed (look-dev runs `m1a` to `m1c`, the Spire's second pass in `r3` and `r5`; checks against
the 19bc466 sheets, all passed; the HD pairs installed with them, `worldHdSheets.gen.ts` regenerated):

| Item | Sheet px vs shipped | Visible team % (shipped) | Rest flat / micro / edge / highlight (shipped) | 1x / HD KB |
|---|---|---|---|---|
| future (Spire) | 0.969 | 12.9 (11.7) | 0.330 / 2.89 / 0.373 / 0.016 (0.369 / 2.58 / 0.384 / 0.019) | 49.3 / 128.1 |
| pulse_laser | 1.016 | 26.1 (24.5) | 0.109 / 4.83 / 0.575 / 0.056 (0.256 / 3.43 / 0.453 / 0.029) | 48.6 / 130.9 |
| arc_coil | 0.963 | 20.2 (10.8) | 0.114 / 4.73 / 0.555 / 0.043 (0.325 / 2.95 / 0.423 / 0.015) | 42.9 / 114.0 |
| hardlight_barrier | 0.904 | 16.9 (14.6) | 0.261 / 3.36 / 0.464 / 0.041 (0.335 / 3.36 / 0.405 / 0.026) | 18.6 / 40.7 |

- **The Spire** (`base_future.py`): a turned ceramic tower in four drums, each clad in large panels in three tone
  groups (lit left, mid front, shadow right) over a core a step darker; two charcoal plinth steps under a lit coping
  (the plinth's one bright edge); three charcoal structural collars where the neon rings were, each with one small
  mint lamp at the code's light point; the team as two tall panels on the left front (team with a team-dark header,
  a pale hex emblem on each), both outside the turret boxes; ceramic fins with charcoal leading edges; three lit and
  three dark window slits; the gate's reactor beacon (a charcoal pedestal, the team collar, a ceramic dome on gunmetal
  arms, the gate light's lens) in place of the magenta glow orb; pale hazard chevrons on the plinth's face; the mount
  decks one shadow ceramic with a team rim. Damage as shipped (cracks, energy fire), the lamps go dark at stages 2
  and 3. Second pass (`r3`): the clean ceramic read as one material at game scale, so the lowest drum carries the
  gate (a charcoal frame round two ceramic leaves with a dark seam and panel lines, a team-dark lintel under a team
  strip, two steps) and a service riser climbs the left front (two gunmetal pipes in charcoal brackets). The team
  panels are 32 and 30 degrees wide: the skins' contract (`cosmetics.bases.test.ts`) holds each skin model's body team
  share to at least the standard base's minus 3 points, and Bio-Dome Arcology's is 6.4 (the Spire's body share is 8.45
  at crumble 0, shipped 7.83).
- **The Pulse Laser** (`turrets_future.py`): the pod in ceramic held under 0.86 so its lit top and core shadow show, a
  charcoal spine over its crown, the team side panel in two tones with the pale hex, a heat sink of dark fins at the
  back, the magenta coils anodized (cel, no glow), a steel lip at the muzzle, one mint status lamp; the lens a dark
  violet glass. On `hover_pad_wd`.
- **The Arc Coil**: the stacked rings ceramic with dark insulator studs, the middle ring team with a team-dark stripe,
  the 9 lu mint orb a polished steel capacitor terminal with a charcoal equator and a 3 lu mint window (its one
  light); the rings' heat glow and the arcs stay the shot's.
- **The Hardlight Barrier** (`forts_future.py`): the hardlight is the wall's material, so it stays light, but built:
  six panes in three tones (the near pane with a glint) between thin gunmetal mullions, a pale coping, four flat
  chevrons; ceramic posts with a charcoal rail, a mint lens each (the projectors), team caps over team-dark collars,
  the team-dark plate with the pale hex on the near post; cracks at stage 1, jagged panes at stage 2, the shards fall
  left of the team rubble.
- **Also installed with milestone 1, from the roll-out** (they passed, same approach; see the next section): the
  Plasma Mortar, Gravity Well, Cryo Pod and Tractor Beam; the Sentry Pylon, Clone Bay, Skyguard Pylon and Mech Bay;
  the Ion Turret, Starburst Gun, Starfall Battery, Tachyon Lance, Shard Spitter and Event Horizon; the Void Rampart,
  Ion Spire, Warp Barracks and Star Bulwark.

## The roll-out: the rest of Future, Cosmic

The same approach item by item (each design note sits above its build). What differs:

- **The Future turrets** stand on `hover_pad_wd` (a charcoal hex foot, the hover gap a dark recess, a shadow-ceramic
  deck under a lit coping, the team hex top with a team-dark inner hex, the two-tone pennant). The Tractor Beam's
  constant magenta coil is anodized and its emitter a small mint lens; the idle pulse ring stays (the beam's own
  rhythm). The Plasma Mortar's and the Tractor Beam's pads carry a wider team top (their armed frames lost team share
  to the darker decks).
- **The Future forts:** the Sentry and Skyguard Pylons and the Mech Bay lose their mint light strips for light-split
  ceramic, charcoal rails and one lamp where the code's light glows; the Clone Bay keeps its clone vats lit (the camp's
  one light) behind a dark-glass window, a taller team band (the clone tank in front of it cost a point of team share);
  the Grav Mire's well is a dark recess with a mint ring at the armed frame only, pale fins, and a team ring on the
  foot's top (inside the foot: a bigger pennant grew the sheet 12%).
- **The Star Ark** (`base_cosmic.py`): the twenty small glowing viewports that read as rows of beads are two window
  strips on the team bands' left (dark glass in star-white frames with mullions, one pane of each lit in the age's
  mint white) and one round port on the armour band between them (round ports in pairs read as eyes: run r5); the
  violet hull and the star-white armour bands in large plain cel panels in three tone groups (lifted, they read as rows
  of tiles: run r2); the mint light strips, the engine glow, the landing ring's glow and the ramp lights are gone; the
  nose's oval cockpit pane (it read as an eye) is a dark visor band with one lit strip where the code's light glows;
  the beacon on a short mast over the nose (the shipped halo set the base's height band, which the skin models'
  contract measures: without it two skins stood 6-7% taller than the base); the two team bands 4 lu shorter than
  shipped (with the beads gone they showed 2.4 points more team, and the contract holds each skin model to at least the
  base's body team share minus 3 points).
- **The Cosmic turrets** stand on `pad_wd` (a dark lavender star deck under a star-white coping, the team ring with a
  team-dark inner ring, a star emblem); their constant glows are cel materials (the Ion Turret's coils, the Shard
  Spitter's crystals, the Event Horizon's rim), and each keeps one small light where the fiction needs one.
- **The Void Rampart** (the Cosmic starter wall): the five lilac crystal monoliths were the stock purple crystal look,
  and hewn obelisks with pyramid caps still read as crystals (run r2); it is now an engineered rampart of five
  void-metal armour plates under flat star-white caps, dark joints between them, the team facings with team-dark
  bands, a lit coping on the plinth's lane edge.
- **The Cosmic forts:** the Ion Spire's lilac crystal emitter is a faceted void-glass emitter under a star collar; the
  Warp Barracks' lamps are small and on the pylons; the Star Bulwark's plates take the light split and lose the mint
  seams; the Void Mine and the Stardust Snare keep their event glow for the sprung frame only and carry a team ring
  on the plate (inside it, so the sheets do not grow).

## The scenes (T-R3)

- **Future classic, Spire City** (`scenes/future.py`): the white megacity behind the white robots is now a city of
  slate glass and white frames, a value step darker than the robots. The far strip in three rows with value steps (the
  back row hazed and tall, the middle row slate glass with white corner fins, the front row dark glass and low), each
  tower with its own crown (a white halo ring, a white dome, a roof garden behind a white parapet, a roof box, or
  none), window bands on some; a park and a river mouth break the rows; three white sky bridges; the canal with a dark
  quay in place of its glowing edge; the sky arch off-centre over the canal without its glowing seam; three needle
  spires of different builds (a crown band, balcony rings, buttress fins) with aviation beacons; one still hover
  platform. The back strip: an uneven hazed skyline and one great twisted tower (thin turned slabs) on the right. The
  mid strip: a slate plaza on a dark quay with a railing and a stair that breaks the edge, a tall tree in a round
  planter in the foreground (off-centre left), the monorail on charcoal pylons at uneven spacing, one dark-glass dome,
  the transit vault in dark glass on white ribs, a slim dark tower block, two street lamps of different builds. Every
  mint and magenta glow seam, ring, edge and holo pillar is gone; light comes from windows, lamps and beacons.
- **Cosmic classic, the Basalt Moon** (`scenes/cosmic.py`, in place of the crystal field): a moon whose lava cooled
  into six-sided columns. The far strip: a columnar mesa (a flat-topped mass on a plan of zigzag corners, so its cliffs
  read as lit and shaded column faces, a lit cap rock, a scree skirt) as the off-centre landmark with a lower stepped
  mesa beside it, a smaller mesa carrying the comms dish, a broken stepped outcrop on the right, toppled columns, two
  cryo-geyser vents (frost cones with dark mouths; their vapour plumes are ambient emitters: vapour, not light), one
  glass dome with a landing ring, craters of different sizes on a plain whose swells break at a rift. The back strip:
  the ringed planet low on the left, half behind a distant tableland, and flat-topped tablelands with stepped tiers.
  The mid strip: a dust bank of broad swells (a dip shows the plain), column paving where the bank breaks through, a
  columnar outcrop with a broken top in the foreground (off-centre left) with two toppled columns, the outpost's
  modules of different builds (a long habitat, a two-level block, a hangar, a short habitat), the greenhouse dome, a
  lattice mast and the landing pad with its two landing lights.

- **The four other scenes** (a T-R3 pass, installed from run `sc2`; every layer the pass did not touch re-rendered byte
  for byte): Skyway Metropolis's towers a step under white and its plaza and podiums a mid grey (white stays in the
  frames, the parapet and the skyways), planters of different sizes at uneven spacing with one big tree in the
  foreground, podiums of different sizes with gaps, uneven guideway pylons, fewer lamps of two heights, and the
  guideway's glow strip, the kiosks' and the ring crowns' glowing bands dark; Terraformed Gardens' and Ringed Giant's
  near banks broad swells at uneven spacing with a dip in place of fifteen equal lumps in a row; Nebula Shipyard's
  deck edge dark (it glowed).

## The six skins

Each skin takes the age bases' light structure (`look_world.opt_in`, highlight 1.6, the bases' stronger lit top and
core shadow; the large surfaces take no material kind: at 1.025 px per lu drawn 1.79x a breakup turns to grain) and
one targeted fix (look-dev run `r4`):

| Skin | Fix | Rest flat / micro / edge / highlight (shipped) | 1x / HD KB |
|---|---|---|---|
| Midnight Neon | the neon stays on the signs and the crown; the plinth's magenta glow is a metal coping, the corner and ledge tubes metal mullions and a lit metal lip | 0.260 / 3.36 / 0.470 / 0.040 (0.305 / 3.13 / 0.400 / 0.037) | 50.1 / 138.2 |
| Crystal Spire | the glowing facet strips and veins are cel-shaded facets and dark veins (the crystals are the skin's identity, but they no longer glow) | 0.393 / 2.55 / 0.351 / 0.016 (0.455 / 2.21 / 0.307 / 0.010) | 72.7 / 168.9 |
| Bio-Dome Arcology | the light structure only (it was already the most detailed skin) | 0.170 / 4.13 / 0.585 / 0.038 (0.184 / 4.21 / 0.497 / 0.015) | 72.3 / 197.4 |
| Nebula Ark | four large ports (flat discs in star-white bezels) in place of ten small ones that read as a row of beads | 0.342 / 2.80 / 0.403 / 0.025 (0.378 / 2.71 / 0.362 / 0.017) | 76.6 / 191.7 |
| Asteroid Citadel | five broad merlons with lit caps in place of nine small ones (beads); the facade's and the gatehouse's team a little larger (the skins' contract: see the Star Ark) | 0.357 / 2.69 / 0.350 / 0.015 (0.430 / 2.46 / 0.310 / 0.006) | 65.8 / 162.2 |
| Solar Sail Ark | four large ports on the lower band and three smaller on the team band in place of rows of small ones; the mint strips dark vents | in look-dev (`r7`) | |

The skins' contract (`cosmetics.bases.test.ts`) ties the skin models to their age's standard base: footprint and
height band within 5%, and the body team share at crumble 0 and 3 at least the base's minus 3 points. Both bases moved
(the Spire's team panels and the Star Ark's bands), so every skin was checked against the new bases
(`S/world-d/tools/bodyteam.py`).

## Evidence

Before = 19bc466 (the live game, `S/world-d/before`), after = this branch (a `git archive` of the commit named in each
batch), the same seeds, phone (844 x 390) and desktop (1280 x 720) at DPR 2, through `S/bin/capture.sh` and
`S/world-d/tools/cap.sh`:

- `tools/art/scenarios/wd-world.json`: 36 battle scenarios: per age the base in battle with both starters on its
  mounts and the starter wall (`fu_world_phone`, `co_world_phone` and their desktop stills), the base on the right
  side, empty, at each crumble stage, the other turrets and forts at rest (`*_rest*`), and the six scenes
  (`sc_<age>_<scene>_<vp>`, the camera across the lane);
- `tools/art/scenarios/wd-world-screens.json`: 16 screens: Customize's Bases page for each age and each of the six
  skins equipped, phone and desktop.
- Game-scale boards (no game, the sheets as the GPU draws them): `S/world-d/boards/` (`m1*`, `r2_*` to `r6_*`,
  `now_*`), the scenes composed from their strips: `S/world-d/boards/sc/`.
