# Track FACES: head types and variation inside every age (queue item 55, finding T-R2)

Branch `faces` in `S/wt-faces` (from `main-ipy06f` bf70e26). Brief: `docs/art-round/faces-1.md`. Evidence images live in
`S/faces/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`) and are not committed.

## State (for a restart)

- Task 1 (the head kit, the plan, the board): done. Kit `art/blender/ageborn_art/heads.py`; board tool
  `S/faces/tools/head_board.py`. Boards: `S/faces/boards/types_all_v7.png` (six ages x five sculpts: close-up, card
  scale 3.2 px/lu, game scale 1.83 px/lu), `S/faces/boards/before_portraits_all.png` (the problem).
- Task 2 (the Medieval pilot): all 17 Medieval human cards converted and rendering through
  `S/faces/tools/render_units.sh` (per-unit logs `S/faces/logs/render_<unit>.log`). Evidence: section 4.
- Task 3 (the roll-out): every human card of Stone, Bronze, Gunpowder, Industrial and Modern is converted in code
  (WIP c11f302, scripts only; the tables in section 3 are generated from that code by
  `S/faces/tools/plan_table.py`); not rendered. Future and Cosmic: section 3.8.
- Task 4 (README): "Faces vary inside an age" in `art/blender/README.md`, "Detail standard".
- Tools in `S/faces/tools/`: `head_board.py`, `previews.sh`, `lineup.py` (an age's heads before over after at card and
  game scale), `portrait_board.py`, `faces_parity.py` (the clip contract of re-rendered sheets against a git ref,
  plus the damage bundle's drift), `head_pins.py` (the shipped head trackers, measured in a shipped tree),
  `fill_pins.py`, `convert_face2.py` / `convert_spec.py` (the mechanical part of a conversion), `build_check.py`
  (every converted rig builds, damage spots included, before a render), `plan_table.py`, `cards_capture.mjs` (the
  Army screen of an age at DPR 2), `render_units.sh`; scenarios `S/faces/faces-medieval.json`.

## 1. The problem (before)

`S/faces/boards/before_portraits_all.png` and `before_heads_all.png`: all human portraits of Stone to Modern. Every
head is the same blob (radii about 11.6 x 11.0 x 11.4 lu), the same ball nose (r 3.2-4.0 lu), the same big white eye
with a round pupil, the same angry brow capsule and the same mouth stroke. Ages and roles differ by hat, weapon and
team colour only; the look notes already describe different people (the jolly friar, the wiry crooked-nosed
brigand, the walrus-moustached sergeant), but the renders cannot show it, because the shape that carries a face at
game scale (the profile of the nose, chin and jaw, the brow and beard as dark masses, the eye's size and lid) is the
same everywhere. Complexion varies only in Stone.

## 2. The head kit (`ageborn_art/heads.py`)

`H.head(rig, spec, skin=, hair=, c=, r=, cx=, cz=, nose=, mouth_x=, mouth_dz=, capped=)` builds a head in the unit's
own head frame (the skull centre and radii, the eye anchor, the nose root and the mouth point it had), so hats,
helmets and hoods still fit, and makes exactly the joints `kit_medieval.face2` made: the whites and skin on the head
joint, `pupils`, `brow` and `mouth`, and the face kit's hidden `lids`, `squeeze`, `ko_x`, `ko_spiral`, `grit`,
`yell2`, `mouth_o` and `tongue`. New parts never add joints, so no clip, timing, anchor or tracker can move.

A spec is a **type** (a sculpt) plus the **age's** features for it plus the **card's** overrides (`H.card(age, kind,
**over)`). The parameters, chosen for what reads at 20-30 px on a phone, seen close to profile:

| Part | Options | Reads as |
|---|---|---|
| cranium (bare heads only) | std, dome, flat | a high bald dome (scholar), a low flat brute skull |
| jaw and chin | soft, square, jut, long, jowl, pointed, weak, small | the profile's lower half: a brick jaw, a lantern chin, a horse face, jowls and a double chin, a V chin, a receding chin, a child's chin |
| brow ridge, cheekbones | 0..1, on/off | deep-set brute eyes; a gaunt old face |
| nose | ball, button, long, hook, bulb, boxer, snub, pointed (size, a rosy tint) | the strongest profile cue: 2-4 lu of difference at the tip |
| eyes | size (round, small, wide), shape (oval, almond, tall), pupil size and gaze (`look`), upper lid 0..1 with a tilt, lower lid, a smiling lower lid (`smile_lid`), shut (a happy arc), a lash line and flick | the first thing that reads at card size, so every sculpt has its own: beady dark dots, a narrowed almond squint, smiling crescents or shut happy arcs, big bright eyes with big pupils, drooping sad lids; the gaze looks forward, up (proud), down (weary) or back (sly) |
| brow | angry, stern, bushy, thin, worried, arched, none (thickness, height) | dark bars that set the mood |
| mouth (resting) | grim, smile, frown, smirk, grin, open, pursed, none | the idle expression; the face kit still shows grit, yell, O and KO |
| moustache | bushy, walrus, handlebar, droopy | dark shapes over the mouth |
| beard | full, short, long, goatee, chops, stubble, braids | a dark mass on the jaw (stubble a darker skin tone) |
| hair | bald, crop, mop, fringe, topknot, ponytail, tonsure, receding, wild, curly, bun, long; under a hat: tuft, long, crop, none | value and silhouette on bare heads, a hint under hats |
| ears | ear, big | jug ears on the young |
| marks | cheeks, freckles, crow, fold, bags, scar, lines, mole | texture (1.0-1.3 lu): age and character, never a type's carrier |
| complexion | porcelain, fair, rosy, warm, tan, olive, brown, deep | value; every tone at or under 38% saturation (the A11 skin rule) |
| hair colour | black, dark, brown, auburn, ginger, blond, flax, grey, silver, white | every colour at or under 40% saturation, so hair never counts toward the colour rule |

**The head tracker stays.** The damage bundle's per-frame head point (item 38 B0) feeds the runtime's combat staging
(a mirror duel keeps the two heads apart by it; a large body's head bounds its reach), so a new, bigger head must not
move it: `H.pin_head(rig, (x, z), joint=..., torso=(...))` pins it to the point on the head joint that projected, at
rest, onto the shipped head's box centre, with the probe's own torso spec (both measured in the shipped tree by
`S/faces/tools/head_pins.py`; a rider whose tracked head is the horse's needs none). The parity proof reports the
drift.

**The five sculpts** (shared by every age, so the game has one family of faces):

| Type | Sculpt | Default features |
|---|---|---|
| bruiser | a square jaw and jutting chin, a heavy brow ridge, a low flat skull | a broad broken nose, small beady eyes (big pupils: two dark dots) under an angry lid and a stern flat brow, a grim mouth |
| lean | a long narrow face, a long chin | a long nose, a narrowed almond squint with small pupils, thin brows |
| round | a full face with jowls and a double chin | a big bulb nose (rosy), smiling crescent eyes (a lower lid arched up), worried-up brows, rosy cheeks |
| youth | a small soft chin under a big cranium | a button nose, big tall eyes with big pupils, thin brows, an open mouth, freckles |
| elder | a pointed chin, high cheekbones, a dome | a big hooked nose, drooping sad lids with small pupils, bushy brows, a frown, crow's feet, a nasolabial fold, eye bags |

What makes them belong to an age is what the age wears on them (`heads.AGE`): Stone wild hair, topknots and braids;
Bronze curls and full beards; Medieval crops, tonsures and moustaches; Gunpowder queues, side-whiskers and waxed
moustaches; Industrial walrus moustaches and chops; Modern crops and stubble; and each age's complexions.

**Builds** (two or three per age): `standard`, `stocky` (thicker limbs, a deeper chest) and `lean` (thinner limbs, a
narrower chest). A build changes the body's girth only, symmetrically about the torso's centre, so reach, the lunge
proxy and the weapon anchors stay; the team share and the pixel budget are checked per unit. `heavy` (a belly) is in
the kit but out of use: the Friar measured 1.060 x the shipped HD pixels with it (limit 1.02).

**Complexion on the whole body.** A card's tone must reach its hands, arms and any bare skin. Two routes:
- the unit's own colour variables: `SKIN, HAIR = H.head_colors(HEAD_TYPE, old_skin, old_hair)` and every skin part
  asks for `SKIN` (Medieval, Bronze, where the unit scripts draw the body);
- a palette: `SKIN_PALETTE = H.tone_palette(HEAD_TYPE, AGE_SKIN, derived=(_FAR,))` (Gunpowder, Industrial, Modern,
  whose hands and arms come from shared builders in the age's skin; `look.remap` maps every part). A cosmetic skin's
  palette replaces the unit's, so each skin merges it first: `"palette": dict(SKIN_PALETTE, **OWN)`.
In both, a cosmetic skin that recolours the skin (the Ghost Corsair, the Toy Soldier, the Marble Hoplite)
recolours the kit face too: the face's skin parts ask for the unit's colour and its shades (marks, a rosy nose,
stubble) derive from the colour that shows.

**Shared head builders take a spec**, byte for byte the shipped head without one: `kit_stone.head(spec=)`,
`rigs_bronze.face_kit(spec=)`, `kit_industrial.head_face(spec=)` (Industrial and the Modern infantry),
`kit_modern_wave.trooper(head_spec=)`, `kit_modern.crew_head(spec=)`. Units that drew their own skull and called
`kit_medieval.face2` (Medieval, Gunpowder, a few crews) call `H.head` in its place (`convert_face2.py` does the
mechanical part: the skull's centre and radii, the nose root, the eye and mouth anchors, the other geos face2 saw).

## 3. The plan: every human card, its head type, build and expression

Generated from the unit scripts by `S/faces/tools/plan_table.py` (each card's `HEAD_TYPE` resolved through the
type's sculpt and the age's features), so the tables are what renders. "(its own)": the unit keeps its own hair,
beard or moustache (passed to the kit as `extra_geos`, so the face's decals land on them) or its own complexion.
Complexions spread in value inside each age, independently of role, side or villainy (no dark-means-bad coding:
the darkest tones go to the Grand Marshal, a Rhodian slinger, the Iron Mantlet's gunner, a sandbag carrier, the
Field Surgeon, the Greatsword champion and a Standard Bearer). Builds are
standard, stocky or lean (section 2); "-" is a rider or a crewman (the mount or vehicle keeps its body).

### 3.1 Stone

The Stone bodies were already individual (the W1 wave gave every card its own physique and skin), so Stone gets
the sculpts, noses, eyes and lids, brows and mouths, keeps its own hair, beards and complexions, and takes no
build. The Herbalist and the Beast Caller were already women (a lash line now). The Elk Chieftain and the
Matriarch's two cave kids are small riders on a beast that owns the face kit's joints: `lite` heads.

| Card | Type | Nose, jaw | Eyes | Brow, mouth | Facial hair, hair | Marks | Complexion | Build |
|---|---|---|---|---|---|---|---|---|
| Bonker | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | (its own) |  | (its own) | - |
| Pebbler | youth | button, small jaw | wide tall (pupils x1.2, looks ahead and up) | thin brow, open | (its own) |  | (its own) | - |
| Spear Hunter | lean | long, long jaw | round almond (lid 0.36, pupils x0.85, looks ahead) | thin brow, grim | (its own) |  | (its own) | - |
| Drum Shaman | elder | hook x1.1, pointed jaw | round (lid 0.42 tilt -1.1, pupils x0.75, looks down) | bushy brow, frown | white | crow, fold, bags | (its own) | - |
| Hide Shield | bruiser | boxer, jut jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | (its own) | scarbrow | (its own) | - |
| Torch Runner | youth | snub, pointed jaw | wide tall (pupils x1.2, looks ahead) | thin brow, grin | (its own) | soot | (its own) | - |
| Bolas Thrower | round | snub, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) |  | (its own) | - |
| Atlatl Thrower | lean | hook, long jaw | round almond (lid 0.42, pupils x0.85, looks ahead) | thin brow, grim | (its own) | crow | (its own) | - |
| Boulder Hurler | bruiser | boxer x1.1, square jaw | small (lid 0.10 tilt +1.0, pupils x1.3) | stern brow, grin | (its own) |  | (its own) | - |
| Herbalist | round | button, jowl jaw | round (lid 0.12, smiling, pupils x0.9, lash) | worried brow, smile | (its own) | crow, cheeks | (its own) | - |
| Pelt Rager | round | bulb, jowl jaw | wide (pupils x0.6) | angry brow, grin | (its own) |  | (its own) | - |
| Beast Caller | lean | hook, pointed jaw | round almond (lid 0.44 tilt +0.5, pupils x0.85, looks back, lash) | arched brow, smirk | (its own) |  | (its own) | - |
| Rockfall Shaman | elder | bulb x1.1, jowl jaw | round (lid 0.36 tilt -0.6, smiling, pupils x0.75) | bushy brow, smile | white | crow | (its own) | - |
| Elk Chieftain | bruiser | boxer, jut jaw | round (lid 0.30 tilt +0.3, looks up) | stern brow, smirk | braids beard |  | (its own) | - |
| Mammoth Matriarch (kid_b) | youth | snub, small jaw | wide (smiling, pupils x1.2) | thin brow, smile | (its own) |  | (its own) | - |
| Mammoth Matriarch (kid_f) | youth | button, small jaw | wide tall (pupils x1.2, looks ahead) | thin brow, open | (its own) | freckles | (its own) | - |

### 3.2 Bronze

The Legion re-renders last in Bronze (its art landed in main-ipy06f 98481c4). The Amazon Rider was already a woman.

| Card | Type | Nose, jaw | Eyes | Brow, mouth | Facial hair, hair | Marks | Complexion | Build |
|---|---|---|---|---|---|---|---|---|
| Hoplite | bruiser | boxer, square jaw | small (lid 0.28 tilt +1.2, pupils x1.3, looks ahead) | angry brow, grim | (its own) |  | olive | stocky |
| Javelineer | youth | button, small jaw | wide tall (pupils x1.2, looks ahead) | thin brow, open | (its own) |  | warm | lean |
| Phalangite | lean | long x1.15, long jaw | round almond (lid 0.34, pupils x0.85, looks ahead) | stern brow, grim | goatee beard |  | tan | standard |
| Standard Bearer | elder | hook x1.1, pointed jaw | round (lid 0.36, pupils x0.75, looks ahead and up) | bushy brow, smirk | grey | crow, fold, bags | brown | standard |
| Shield Bearer | round | bulb, jowl jaw | round (lid 0.25 tilt -0.6, pupils x0.9) | worried brow, grim | (its own) |  | fair | stocky |
| Thracian Raider | lean | hook x1.1, long jaw | round almond (lid 0.46 tilt +0.5, pupils x0.85, looks back) | arched brow, smirk | droopy moustache |  | porcelain | lean |
| Rhodian Slingers | youth | snub, small jaw | wide tall (pupils x1.2, looks ahead and up) | thin brow, open | (its own) | freckles | deep | lean |
| Discus Thrower | bruiser | long x0.95, square jaw | round (lid 0.32 tilt +0.2) | stern brow, smirk | (its own) |  | tan | stocky |
| Cretan Archer | lean | long x1.05, pointed jaw | round almond (lid 0.42, pupils x0.85, looks ahead) | thin brow, grim | goatee beard |  | brown | lean |
| Belly Bowman | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | olive | standard |
| Aulos Piper | round | bulb, jowl jaw | round (lid 0.50 tilt -0.4, pupils x0.9) | worried brow, pursed | (its own) | cheeks | rosy | standard |
| Amazon Rider | lean | long x0.9, pointed jaw | round almond (lid 0.30 tilt +1.0, pupils x0.85, looks ahead, lash) | angry brow, grim | (its own) |  | warm | - |
| Legion | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | olive | stocky |
| War Chariot | lean | long x1.1, long jaw | round almond (lid 0.36, pupils x0.85) | thin brow, grim | (its own) |  | fair | standard |
| Scorpion | round | bulb, jowl jaw | round (lid 0.45, smiling, pupils x0.9) | worried brow, grim | (its own) | cheeks | rosy | standard |

### 3.3 Medieval (the pilot)

Women: the Herald and the Alchemist (section 3.7). Destrier Knight and Ursa Paladin: a great helm and a bear, no
human face shows (unchanged).

| Card | Type | Nose, jaw | Eyes | Brow, mouth | Facial hair, hair | Marks | Complexion | Build |
|---|---|---|---|---|---|---|---|---|
| Footman | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | bushy moustache, stubble beard, crop hair |  | fair | stocky |
| Longbowman | lean | long, long jaw | round almond (lid 0.42, pupils x0.8, looks ahead) | thin brow, grim | goatee beard, crop hair |  | warm | lean |
| Friar | round | bulb, jowl jaw | shut happy arcs | worried brow, smile | tonsure hair |  | rosy | standard |
| Pikeman | elder | hook x1.1, square jaw | round (lid 0.46 tilt -1.3, pupils x0.75, looks down) | bushy brow, frown | short beard, receding hair, grey | crow, fold, bags | tan | stocky |
| Squire Pair | youth | button, small jaw | wide tall (pupils x1.3, looks ahead) | worried brow, smile | mop hair | freckles | porcelain | lean |
| Flailman | round | bulb, jowl jaw | round (lid 0.36 tilt +0.8, smiling, pupils x0.9) | angry brow, grin | bushy moustache, full beard, crop hair, black |  | olive | stocky |
| Brigand | lean | hook x1.15, soft jaw | round almond (lid 0.46 tilt +0.5, pupils x0.85, looks back) | arched brow, none | crop hair |  | fair | lean |
| Crossbowman | round | boxer x1.1, jowl jaw | round (lid 0.50, pupils x0.9) | stern brow, grim | stubble beard, crop hair |  | brown | stocky |
| Greatsword Knight | bruiser | boxer, jut jaw | round (lid 0.30 tilt +0.4, looks ahead) | stern brow, smirk | handlebar moustache, crop hair | crow | brown | stocky |
| Yeoman Archer | lean | ball x1.12, long jaw | round (lid 0.36, pupils x0.9) | thin brow, grim | short beard, crop hair | crow | tan | lean |
| Warhammer Sergeant | bruiser | boxer x1.15, square jaw | small (lid 0.30 tilt +1.4, pupils x1.3, looks ahead and down) | stern brow, frown | walrus moustache, crop hair | scar | warm | stocky |
| Herald | youth | snub, pointed jaw | round tall (lid 0.36, pupils x1.2, looks up, lash) | arched brow, smirk | bun hair |  | olive | lean |
| Kennel Master | round | bulb, jowl jaw | round (pupils x0.8) | bushy brow, open | crop hair, auburn |  | warm | stocky |
| Alchemist | elder | hook x1.1, pointed jaw | wide (pupils x0.6, lash) | bushy brow, grin | bun hair, grey | crow, fold | porcelain | lean |
| Battering Ram | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard, crop hair |  | rosy | - |
| Mangonel Cart | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, open | bushy moustache, tonsure hair |  | rosy | - |
| Siege Belfry (archer0) | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, grim | mop hair |  | porcelain | - |
| Siege Belfry (archer1) | lean | long, long jaw | round almond (lid 0.30, pupils x0.85) | thin brow, grim | crop hair |  | fair | - |

### 3.4 Gunpowder

Riders (Cuirassier, Dragoon, Hussar, Grand Marshal): the tracked head is the horse's, so their heads need no pin.

| Card | Type | Nose, jaw | Eyes | Brow, mouth | Facial hair, hair | Marks | Complexion | Build |
|---|---|---|---|---|---|---|---|---|
| Corsair | bruiser | hook x1.05, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grin | (its own) |  | tan | stocky |
| Fusilier | lean | long, long jaw | round almond (lid 0.30, pupils x0.85, looks ahead) | thin brow, grim | (its own) |  | fair | standard |
| Field Surgeon | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | brown | stocky |
| Grenadier | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | angry brow, grim | (its own) |  | rosy | stocky |
| Highlander | round | bulb, jut jaw | wide (pupils x0.9) | bushy brow, open | (its own) |  | porcelain | stocky |
| Powder Monkey | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, grin | (its own) |  | warm | lean |
| Voltigeurs | lean | pointed, pointed jaw | round almond (lid 0.46 tilt +0.5, pupils x0.85, looks back) | arched brow, smirk | (its own) |  | olive | lean |
| Blunderbuss | round | bulb, jowl jaw | round (lid 0.30 tilt -0.4, pupils x0.9) | angry brow, frown | (its own) | cheeks | rosy | stocky |
| Coehorn Crew | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | brown | standard |
| Wall Gunner | elder | hook x1.1, square jaw | round (lid 0.45 tilt -0.6, pupils x0.75) | bushy brow, grim | white | crow, fold, bags | tan | stocky |
| Drummer Boy | youth | button, small jaw | wide tall (pupils x1.2, looks ahead and up) | thin brow, open | (its own) | cheeks | porcelain | lean |
| Bagpiper | round | bulb, jowl jaw | round (lid 0.40, pupils x0.9) | worried brow, pursed | (its own) | cheeks | fair | stocky |
| Mesmerist | lean | pointed, long jaw | round almond (lid 0.50, pupils x0.7) | arched brow, smirk | (its own) |  | olive | lean |
| Cuirassier | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | tan | - |
| Dragoon | lean | long x1.1, long jaw | round almond (lid 0.30, pupils x0.85) | stern brow, grim | short beard |  | olive | - |
| Hussar | lean | pointed, long jaw | round almond (lid 0.30, pupils x0.85, looks ahead and up) | arched brow, smirk | (its own) |  | fair | - |
| Grand Marshal | elder | hook x1.1, pointed jaw | round (lid 0.42, pupils x0.75, looks up) | bushy brow, smirk | white | crow, fold, bags | deep | - |
| Balloon Admiral | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | warm | - |
| Bronze Cannon | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | brown | - |
| Rocket Cart | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, open | (its own) | freckles | warm | - |

### 3.5 Industrial

The Clockwork Soldier is a tin automaton (its face is a toy's): unchanged.

| Card | Type | Nose, jaw | Eyes | Brow, mouth | Facial hair, hair | Marks | Complexion | Build |
|---|---|---|---|---|---|---|---|---|
| Riveter | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grin | chops beard, ginger beard |  | rosy | stocky |
| Carbineer | lean | long, long jaw | round almond (lid 0.30, pupils x0.85, looks ahead) | thin brow, grim | stubble beard |  | tan | lean |
| Harpoon Gunner | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | olive | stocky |
| Flare Spotter | lean | long, long jaw | wide almond (pupils x0.85, looks ahead and up) | arched brow, grim | (its own) |  | fair | lean |
| Sapper | youth | snub, small jaw | wide tall (pupils x1.2) | worried brow, open | (its own) |  | warm | lean |
| Coal Miners | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, grin | (its own) |  | brown | stocky |
| Iron Mantlet | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | deep | stocky |
| Dispatch Rider | lean | pointed, long jaw | round almond (lid 0.30, smiling, pupils x0.85) | thin brow, grin | (its own) |  | porcelain | lean |
| Bomb Bowler | lean | long, long jaw | round almond (lid 0.36, pupils x0.85) | thin brow, smirk | (its own) |  | brown | lean |
| Trench Mortar | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | warm | - |
| Steam Driller | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | (its own) |  | olive | stocky |
| Bandmaster | round | bulb, jowl jaw | round (lid 0.36, pupils x0.9, looks up) | arched brow, smirk | (its own) | cheeks | rosy | stocky |
| Clockwork Tinker | elder | hook x1.1, jowl jaw | round (lid 0.20 tilt -0.5, pupils x0.75) | bushy brow, smile | silver | crow, fold, bags | fair | stocky |
| Alpine Climber | lean | long, long jaw | round almond (lid 0.30, pupils x0.85) | thin brow, grim | (its own) | crow | warm | lean |
| Spark Scientist | elder | pointed x1.1, pointed jaw | wide (pupils x0.6) | bushy brow, grin | silver | crow, fold, bags | porcelain | lean |
| Steam Tractor | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | fair | - |
| Armoured Car | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | walrus moustache |  | tan | - |

### 3.6 Modern

The Sky Fortress's three crewmen take three types and their own tones (no palette: their hands do not show).

| Card | Type | Nose, jaw | Eyes | Brow, mouth | Facial hair, hair | Marks | Complexion | Build |
|---|---|---|---|---|---|---|---|---|
| Trench Raider | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | (its own) | scar | tan | stocky |
| Rifleman | lean | long, long jaw | round almond (lid 0.30, pupils x0.85, looks ahead) | thin brow, grim | (its own) |  | fair | standard |
| Bazooka Trooper | round | bulb, jowl jaw | round (lid 0.25 tilt +0.8, pupils x0.9) | angry brow, grim | bushy moustache | cheeks | warm | stocky |
| Radio Operator | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, open | (its own) | freckles | rosy | lean |
| Commando | lean | long, pointed jaw | round almond (lid 0.30, smiling, pupils x0.85) | thin brow, grin | (its own) |  | brown | lean |
| Sandbag Carrier | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | (its own) |  | deep | stocky |
| Smg Squad | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, open | (its own) |  | porcelain | lean |
| Rifle Grenadier | elder | hook x1.1, pointed jaw | round (lid 0.40 tilt -0.4, pupils x0.75) | bushy brow, grim | droopy moustache, grey | crow, fold, bags | olive | standard |
| Mortar Team | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | tan | standard |
| Sticky Bomber | lean | pointed, long jaw | wide almond (pupils x0.65) | worried brow, grin | (its own) |  | fair | lean |
| Combat Medic | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | olive | standard |
| Bulldog Sergeant | bruiser | boxer, jut jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | angry brow, frown | bushy moustache |  | rosy | stocky |
| Ghillie Sniper | lean | long, long jaw | round almond (lid 0.55, pupils x0.85, looks ahead) | thin brow, grim | stubble beard |  | warm | lean |
| Tankette | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | olive | - |
| Gyrocopter | lean | long, long jaw | round almond (lid 0.30, pupils x0.85, looks ahead) | thin brow, grim | (its own) |  | fair | - |
| Behemoth Tank | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | walrus moustache |  | brown | - |
| Assault Gun | elder | hook x1.1, pointed jaw | round (lid 0.42 tilt -1.1, pupils x0.75) | bushy brow, frown | grey | crow, fold, bags | tan | - |
| Dive Bomber | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, open | (its own) | freckles | porcelain | - |
| Bulldozer | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | warm | - |
| Sky Fortress (p_head) | elder | hook x1.1, pointed jaw | round (lid 0.42 tilt -1.1, pupils x0.75) | bushy brow, frown | walrus moustache, grey | crow, fold, bags | rosy | - |
| Sky Fortress (d_head) | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, open | (its own) | freckles | brown | - |
| Sky Fortress (w_head) | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | fair | - |

### 3.7 Women (owner item 55 follow-up, the orchestrator's OK of 2026-12-15)

At most two per age, on cards whose name and strings use no pronoun and no gendered word ("its" only), in roles that
fit, with the same chunky cartoon proportions as the men and no glamour: hair (a bun, a braid), no facial hair, a lash
line and flick. The owner can veto any of them (the orchestrator tells the owner).

| Age | Card | Why it fits | Strings checked |
|---|---|---|---|
| Medieval | Herald | a proud young herald with a trumpet: a pointed chin, a snub nose in the air, a bun under the beret | name, desc, strong, weak: "its" |
| Medieval | Alchemist | a manic old alchemist: grey hair in a bun, goggles, wild brows, a big hooked nose (the beard is gone) | name, desc, strong, weak: "its" |

Already women before this track: the Amazon Rider (Bronze), the Herbalist and the Beast Caller (Stone).

### 3.8 Future and Cosmic: where variation belongs

Their humans wear closed helmets with a dark visor and two glyph eyes, and nearly every trooper wears the same helmet
(the Pulse Trooper dome in Future, the legion dome in Cosmic). There the "face" is the faceplate, so the variation
lives in the visor's resting glyph and the helmet's silhouette, not in a sculpt. `kit_future.visor_face` (both ages
use it) takes a per-card resting glyph, `rig.visor_rest` (the shipped tall rounded eyes without it, byte for byte;
the expressions and the clips that show them stay):

| Resting glyph | Reads as |
|---|---|
| round | the shipped face: friendly |
| bar | a wide low bar: a cool, level gaze |
| slant | a lid cut down to the front: determined |
| droop | a lid cut down to the back: weary, calm |
| square | rounded squares: a machine's stare |
| dot | small dots: beady, wary |
| tall | narrow tall ovals: alert |
| arc | upturned arcs: cheerful |

The plan: no two helmeted cards of one age share a resting glyph inside the same helmet kind (the five Future domes:
Pulse Trooper round, Barrier Trooper square, Arc Lobber arc, Plasma Lancer slant, Jetpack Trooper tall; the
hardhats dot and droop; the androids bar and slant; the Cosmic domes round, bar, slant and dot), checked on a plate
board at card and game scale before their render. The open-faced casters (the Gravity Sage, the Bio Weaver, the
Moonlings) already have their own faces. Future and Cosmic come last in the roll-out.

## 4. The Medieval pilot: evidence and checks

(Filled at the pilot milestone.)
