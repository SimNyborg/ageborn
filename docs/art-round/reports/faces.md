# Track FACES: head types and variation inside every age (queue item 55, finding T-R2)

Branch `faces` in `S/wt-faces` (from `main-ipy06f` bf70e26). Brief: `docs/art-round/faces-1.md`. Evidence images live in
`S/faces/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`) and are not committed.

## State (for a restart)

- Task 1 (the head kit, the plan, the board): done. Kit `art/blender/ageborn_art/heads.py`; board tool
  `S/faces/tools/head_board.py`. Boards: `S/faces/boards/types_all_v7.png` (six ages x five sculpts: close-up, card
  scale 3.2 px/lu, game scale 1.83 px/lu), `S/faces/boards/before_portraits_all.png` (the problem).
- Task 2 (the Medieval pilot): all 17 Medieval human cards and the two skins re-rendered with the final kit and
  installed (the last ones in one Blender slot by `S/faces/tools/pilot_slot.sh`; per-unit logs
  `S/faces/logs/render_<unit>.log`). Evidence and checks: section 4. REVIEW (job 7, item 5, commit 2121b8b) passed
  it with one must-fix, S2-1 (lids followed complexion), and two nits (the women's cues, the young and hooded faces'
  hair values); the fixes are re-rendered (section 4.1, `S/faces/tools/s2_batch.sh`) and back with REVIEW.
- Task 3 (the roll-out, section 5): every age is rendered and committed. REVIEW job 8 (2026-12-22) sent back Stone and
  Gunpowder (features other than lids followed complexion); the complexions are re-dealt in data (section 3's intro;
  all six ages pass the widened feature-by-complexion check) and the moved cards re-rendered (section 5.5): Stone
  f965376, Gunpowder 303bbbe (both passed by REVIEW), Medieval with the Alchemist's crown knot 4af11db, Industrial
  f3c08ad, Modern f3a23ed. Future 1a7d83c and Cosmic 3dcf80a carry the helmeted cards' resting visor glyphs and the
  three old nits (the Pulse Trooper's and Ion Ranger's attack_b aimed variants, the Star Leviathan's fold lips;
  section 5.7). REVIEW judges Industrial and Modern next, Future and Cosmic in a later round.
- Q5 (the card portraits as 320 px RGBA WebP; `art/blender/render_portraits.py`): done, all 203 stills installed, the
  PNG stills deleted (section 6); after REVIEW job 10 every still is framed on the card's identifier (a person's bust
  with the weapon, a rider with the mount, machines and beasts whole; section 6.1, squint boards per age). T-R4's three sample avatars
  (`S/faces/tools/avatar_samples.py`, board `S/faces/tools/tr4_board.py`) come after it, for REVIEW and the
  orchestrator to compare with POLISH's vectors.
- Task 4 (README): "Faces vary inside an age" in `art/blender/README.md`, "Detail standard".
- Tools in `S/faces/tools/`: `head_board.py`, `previews.sh`, `lineup.py` (an age's heads before over after at card and
  game scale), `portrait_board.py`, `faces_parity.py` (the clip contract of re-rendered sheets against a git ref,
  plus the damage bundle's drift), `head_pins.py` (the shipped head trackers, measured in a shipped tree),
  `fill_pins.py`, `convert_face2.py` / `convert_spec.py` (the mechanical part of a conversion), `build_check.py`
  (every converted rig builds, damage spots included, before a render), `plan_table.py`, `cards_capture.mjs` (the
  Army screen of an age at DPR 2), `render_units.sh`, `deck_board.py` (an age's deck of faces at card scale, from
  look-dev previews before a render or from the sheets after), `variant_preview.py` (a preview with the kit's `KNOT`
  or `BRAID` overridden), `look_batch.sh` (a build check and previews in one Blender slot); scenarios
  `S/faces/faces-medieval.json`.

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

Lids do not follow complexion (REVIEW S2-1, 2026-12-21). Each table's "Lid / complexion" column puts a face in a lid
band (open under 0.15, half 0.15-0.35, heavy 0.36 and over, shut) and a complexion group (light: porcelain, fair, rosy;
mid: warm; dark: tan, olive, brown, deep). The check under each table requires every band of two or more faces to
hold a light and a dark face, and the wide-open eyes not to sit on one group. The pilot as first rendered (fd7db00)
failed it: every lid of 0.36 or more sat on a warm or darker face, and all three porcelain faces were wide-eyed. Its
complexions were re-dealt: the Footman tan, the Pikeman fair, the Longbowman porcelain, the Herald rosy, the Squire
Pair brown and the Belfry's young archer olive. The other ages were checked the same way before rendering:
- Stone's heavy lids were all on dark faces. Stone keeps its own complexions, so its lids moved: the Bonker 0.40 (a
  brute's heavy lids, apart from the Hide Shield's), the Pebbler 0.20 (a slinger's aim) and the Spear Hunter 0.24
  (apart from the Atlatl Thrower).
- Bronze's open eyes had no light face, and its heavy lids leaned light. Complexions were swapped: the Javelineer and
  the War Chariot, the Scorpion and the Discus Thrower.
- Gunpowder and Modern passed but leaned the pilot's way (heavy lids dark, wide eyes porcelain). Complexions were
  swapped: the Mesmerist and the Highlander, the Rifle Grenadier and the SMG Squad.
- Industrial passed as it was.

No feature follows complexion either (REVIEW job 8 item 2, 2026-12-22, review 98d2b50). The lid check had let the
other features cluster by tone: each age had exactly one light bruiser (6 light, 4 warm and 16 dark across the six
ages against 47% dark overall), Stone's children were all light and its hooked noses, lean hunters and shamans all
dark, Gunpowder's stern brows, stubble and hooked noses all dark and its youths never dark. So a second check now
follows each table: every value of type, nose, eyes, brow, mouth, facial hair and lid band held by three or more faces
must hold a light and a dark face, with a dark share within 25 points of the age's (and clear of REVIEW's own "skewed"
flag: twice the age's dark share, or half of it with four or more faces). The fewest complexion changes that pass it
were found by a small search (`S/faces/tools/redeal.py`) and made as data; Bronze passed as it was:
- Stone: the Drum Shaman rosy (was deep), the Pelt Rager porcelain (tan), the Beast Caller fair (olive), the
  Matriarch's front kid deep (fair; its arm too).
- Medieval: the Brigand olive (fair), the Friar tan (rosy), the Alchemist deep (porcelain).
- Gunpowder: the Powder Monkey brown (warm), the Blunderbuss deep (rosy), the Coehorn Crew rosy (brown), the Wall
  Gunner porcelain (tan), the Dragoon warm (olive), the Hussar tan (fair), the Fusilier olive (fair). And its
  half-lidded slits, which repeated on 14 of 20 faces (REVIEW's nit), are 10: the Blunderbuss, the Coehorn Crew, the
  Dragoon and the Hussar open their eyes.
- Industrial: the Iron Mantlet fair (deep).
- Modern: the Sandbag Carrier porcelain (deep), the Mortar Team rosy (tan), the Commando deep (brown).
Across the six ages the bruiser face is now 9 light, 4 warm and 13 dark (46% dark overall).

### 3.1 Stone

The Stone bodies were already individual (the W1 wave gave every card its own physique and skin), so Stone gets
the sculpts, noses, eyes and lids, brows and mouths, keeps its own hair, beards and complexions, and takes no
build. The Herbalist and the Beast Caller were already women (a lash line now). The Elk Chieftain and the
Matriarch's two cave kids are small riders on a beast that owns the face kit's joints: `lite` heads.

| Card | Type | Nose, jaw | Eyes | Brow, mouth | Facial hair, hair | Marks | Complexion | Lid / complexion | Build |
|---|---|---|---|---|---|---|---|---|---|
| Bonker | bruiser | boxer, square jaw | small (lid 0.40 tilt +1.0, pupils x1.3) | stern brow, grim | (its own) |  | (its own, ~fair) | heavy / light | - |
| Pebbler | youth | button, small jaw | wide tall (lid 0.20, pupils x1.2, looks ahead and up) | thin brow, open | (its own) |  | (its own, ~fair) | half / light | - |
| Spear Hunter | lean | long, long jaw | round almond (lid 0.24, pupils x0.85, looks ahead) | thin brow, grim | (its own) |  | (its own, ~ebony) | half / dark | - |
| Drum Shaman | elder | hook x1.1, pointed jaw | round (lid 0.36 tilt -1.1, pupils x0.75, looks down) | bushy brow, frown | white | crow, fold, bags | (its own, ~rosy) | heavy / light | - |
| Hide Shield | bruiser | boxer, jut jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | (its own) | scarbrow | (its own, ~warm) | half / mid | - |
| Torch Runner | youth | snub, pointed jaw | wide tall (pupils x1.2, looks ahead) | thin brow, grin | (its own) | soot | (its own, ~rosy) | open / light | - |
| Bolas Thrower | round | snub, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) |  | (its own, ~umber) | open / dark | - |
| Atlatl Thrower | lean | hook, long jaw | round almond (lid 0.42, pupils x0.85, looks ahead) | thin brow, grim | (its own) | crow | (its own, ~olive) | heavy / dark | - |
| Boulder Hurler | bruiser | boxer x1.1, square jaw | small (lid 0.10 tilt +1.0, pupils x1.3) | stern brow, grin | (its own) |  | (its own, ~olive) | open / dark | - |
| Herbalist | round | button, jowl jaw | round (lid 0.12, smiling, pupils x0.9, lash) | worried brow, smile | (its own) | crow, cheeks | (its own, ~warm) | open / mid | - |
| Pelt Rager | round | bulb, jowl jaw | wide (pupils x0.6) | angry brow, grin | (its own) |  | (its own, ~porcelain) | open / light | - |
| Beast Caller | lean | hook, pointed jaw | round almond (lid 0.44 tilt +0.5, pupils x0.85, looks back, lash) | arched brow, smirk | (its own) |  | (its own, ~fair) | heavy / light | - |
| Rockfall Shaman | elder | bulb x1.1, jowl jaw | round (lid 0.36 tilt -0.6, smiling, pupils x0.75) | bushy brow, smile | white | crow | (its own, ~brown) | heavy / dark | - |
| Elk Chieftain | bruiser | boxer, jut jaw | round (lid 0.30 tilt +0.3, looks up) | stern brow, smirk | braids beard |  | (its own, ~mahogany) | half / dark | - |
| Mammoth Matriarch (kid_b) | youth | snub, small jaw | wide (smiling, pupils x1.2) | thin brow, smile | (its own) |  | (its own, ~fair) | open / light | - |
| Mammoth Matriarch (kid_f) | youth | button, small jaw | wide tall (pupils x1.2, looks ahead) | thin brow, open | (its own) | freckles | deep | open / dark | - |

**Lid by complexion (Stone)**: lid bands open < 0.15, half 0.15-0.35, heavy 0.36 and over, shut (happy arcs); light = porcelain, fair, rosy; mid = warm; dark = tan, olive, brown, deep, umber, mahogany, ebony.

| Lid band | Light | Mid | Dark | Light and dark |
|---|---|---|---|---|
| open (7) | Torch Runner (rosy), Pelt Rager (porcelain), Mammoth Matriarch (kid_b) (fair) | Herbalist (warm) | Bolas Thrower (umber), Boulder Hurler (olive), Mammoth Matriarch (kid_f) (deep) | yes |
| half (4) | Pebbler (fair) | Hide Shield (warm) | Spear Hunter (ebony), Elk Chieftain (mahogany) | yes |
| heavy (5) | Bonker (fair), Drum Shaman (rosy), Beast Caller (fair) | - | Atlatl Thrower (olive), Rockfall Shaman (brown) | yes |

Wide-open eyes (wide or round, no lid, not smiling): light 2 (Torch Runner, Pelt Rager), mid 0, dark 1 (Mammoth Matriarch (kid_f)).

**Features by complexion (Stone)**: every value held by 3 or more faces needs a light and a dark face and a dark share within 25 points of the age's (44%).

| Feature | Value | Faces | Light | Mid | Dark | Dark share | OK |
|---|---|---|---|---|---|---|---|
| type | bruiser | 4 | 1 | 1 | 2 | 50% | yes |
| type | lean | 3 | 1 | 0 | 2 | 67% | yes |
| type | round | 3 | 1 | 1 | 1 | 33% | yes |
| type | youth | 4 | 3 | 0 | 1 | 25% | yes |
| nose | boxer | 4 | 1 | 1 | 2 | 50% | yes |
| nose | button | 3 | 1 | 1 | 1 | 33% | yes |
| nose | hook | 3 | 2 | 0 | 1 | 33% | yes |
| nose | snub | 3 | 2 | 0 | 1 | 33% | yes |
| eyes | round | 5 | 1 | 1 | 3 | 60% | yes |
| eyes | round almond | 3 | 1 | 0 | 2 | 67% | yes |
| eyes | small | 3 | 1 | 1 | 1 | 33% | yes |
| eyes | wide tall | 3 | 2 | 0 | 1 | 33% | yes |
| brow | stern brow | 4 | 1 | 1 | 2 | 50% | yes |
| brow | thin brow | 6 | 3 | 0 | 3 | 50% | yes |
| mouth | grim | 4 | 1 | 1 | 2 | 50% | yes |
| mouth | grin | 3 | 2 | 0 | 1 | 33% | yes |
| mouth | smile | 4 | 1 | 1 | 2 | 50% | yes |
| facial | none | 15 | 7 | 2 | 6 | 40% | yes |
| lid | half | 4 | 1 | 1 | 2 | 50% | yes |
| lid | heavy | 5 | 3 | 0 | 2 | 40% | yes |
| lid | open | 7 | 3 | 1 | 3 | 43% | yes |

Complexions: light 7, mid 2, dark 7 (dark share 44%). Lid check: PASS. Feature check: PASS.

### 3.2 Bronze

The Legion re-renders last in Bronze (its art landed in main-ipy06f 98481c4). The Amazon Rider was already a woman.

| Card | Type | Nose, jaw | Eyes | Brow, mouth | Facial hair, hair | Marks | Complexion | Lid / complexion | Build |
|---|---|---|---|---|---|---|---|---|---|
| Hoplite | bruiser | boxer, square jaw | small (lid 0.28 tilt +1.2, pupils x1.3, looks ahead) | angry brow, grim | (its own) |  | ebony | half / dark | stocky |
| Javelineer | youth | button, small jaw | wide tall (pupils x1.2, looks ahead) | thin brow, open | (its own) |  | fair | open / light | lean |
| Phalangite | lean | long x1.15, long jaw | round almond (lid 0.34, pupils x0.85, looks ahead) | stern brow, grim | goatee beard |  | tan | half / dark | standard |
| Standard Bearer | elder | hook x1.1, pointed jaw | round (lid 0.36, pupils x0.75, looks ahead and up) | bushy brow, smirk | grey | crow, fold, bags | umber | heavy / dark | standard |
| Shield Bearer | round | bulb, jowl jaw | round (lid 0.25 tilt -0.6, pupils x0.9) | worried brow, grim | (its own) |  | fair | half / light | stocky |
| Thracian Raider | lean | hook x1.1, long jaw | round almond (lid 0.46 tilt +0.5, pupils x0.85, looks back) | arched brow, smirk | droopy moustache |  | porcelain | heavy / light | lean |
| Rhodian Slingers | youth | snub, small jaw | wide tall (pupils x1.2, looks ahead and up) | thin brow, open | (its own) | freckles | deep | open / dark | lean |
| Discus Thrower | bruiser | long x0.95, square jaw | round (lid 0.32 tilt +0.2) | stern brow, smirk | (its own) |  | rosy | half / light | stocky |
| Cretan Archer | lean | long x1.05, pointed jaw | round almond (lid 0.42, pupils x0.85, looks ahead) | thin brow, grim | goatee beard |  | mahogany | heavy / dark | lean |
| Belly Bowman | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | olive | open / dark | standard |
| Aulos Piper | round | bulb, jowl jaw | round (lid 0.50 tilt -0.4, pupils x0.9) | worried brow, pursed | (its own) | cheeks | rosy | heavy / light | standard |
| Amazon Rider | lean | long x0.9, pointed jaw | round almond (lid 0.30 tilt +1.0, pupils x0.85, looks ahead, lash) | angry brow, grim | (its own) |  | warm | half / mid | - |
| Legion | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | olive | half / dark | stocky |
| War Chariot | lean | long x1.1, long jaw | round almond (lid 0.36, pupils x0.85) | thin brow, grim | (its own) |  | warm | heavy / mid | standard |
| Scorpion | round | bulb, jowl jaw | round (lid 0.45, smiling, pupils x0.9) | worried brow, grim | (its own) | cheeks | tan | heavy / dark | standard |

**Lid by complexion (Bronze)**: lid bands open < 0.15, half 0.15-0.35, heavy 0.36 and over, shut (happy arcs); light = porcelain, fair, rosy; mid = warm; dark = tan, olive, brown, deep, umber, mahogany, ebony.

| Lid band | Light | Mid | Dark | Light and dark |
|---|---|---|---|---|
| open (3) | Javelineer (fair) | - | Rhodian Slingers (deep), Belly Bowman (olive) | yes |
| half (6) | Shield Bearer (fair), Discus Thrower (rosy) | Amazon Rider (warm) | Hoplite (ebony), Phalangite (tan), Legion (olive) | yes |
| heavy (6) | Thracian Raider (porcelain), Aulos Piper (rosy) | War Chariot (warm) | Standard Bearer (umber), Cretan Archer (mahogany), Scorpion (tan) | yes |

Wide-open eyes (wide or round, no lid, not smiling): light 1 (Javelineer), mid 0, dark 1 (Rhodian Slingers).

**Features by complexion (Bronze)**: every value held by 3 or more faces needs a light and a dark face and a dark share within 25 points of the age's (53%).

| Feature | Value | Faces | Light | Mid | Dark | Dark share | OK |
|---|---|---|---|---|---|---|---|
| type | bruiser | 3 | 1 | 0 | 2 | 67% | yes |
| type | lean | 5 | 1 | 2 | 2 | 40% | yes |
| type | round | 4 | 2 | 0 | 2 | 50% | yes |
| nose | bulb | 4 | 2 | 0 | 2 | 50% | yes |
| nose | long | 5 | 1 | 2 | 2 | 40% | yes |
| eyes | round | 6 | 3 | 0 | 3 | 50% | yes |
| eyes | round almond | 5 | 1 | 2 | 2 | 40% | yes |
| brow | stern brow | 3 | 1 | 0 | 2 | 67% | yes |
| brow | thin brow | 4 | 1 | 1 | 2 | 50% | yes |
| brow | worried brow | 4 | 2 | 0 | 2 | 50% | yes |
| mouth | grim | 8 | 1 | 2 | 5 | 62% | yes |
| mouth | smirk | 3 | 2 | 0 | 1 | 33% | yes |
| facial | none | 11 | 4 | 2 | 5 | 45% | yes |
| lid | half | 6 | 2 | 1 | 3 | 50% | yes |
| lid | heavy | 6 | 2 | 1 | 3 | 50% | yes |
| lid | open | 3 | 1 | 0 | 2 | 67% | yes |

Complexions: light 5, mid 2, dark 8 (dark share 53%). Lid check: PASS. Feature check: PASS.

### 3.3 Medieval (the pilot)

Women: the Herald and the Alchemist (section 3.7). Destrier Knight and Ursa Paladin: a great helm and a bear, no
human face shows (unchanged).

| Card | Type | Nose, jaw | Eyes | Brow, mouth | Facial hair, hair | Marks | Complexion | Lid / complexion | Build |
|---|---|---|---|---|---|---|---|---|---|
| Footman | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | bushy moustache, stubble beard, crop hair |  | tan | half / dark | stocky |
| Longbowman | lean | long, long jaw | round almond (lid 0.42, pupils x0.8, looks ahead) | thin brow, grim | goatee beard, crop hair |  | porcelain | heavy / light | lean |
| Friar | round | bulb x0.85, soft jaw | shut happy arcs | worried brow, smile | tonsure hair |  | ebony | shut / dark | standard |
| Pikeman | elder | hook x1.1, square jaw | round (lid 0.46 tilt -1.3, pupils x0.75, looks down) | bushy brow, frown | short beard, receding hair, grey | crow, fold, bags | fair | heavy / light | stocky |
| Squire Pair | youth | button, small jaw | round (pupils x1.3, looks ahead) | worried brow, smile | mop hair, flax | freckles | umber | open / dark | lean |
| Flailman | round | bulb, jowl jaw | round (lid 0.36 tilt +0.8, smiling, pupils x0.9) | angry brow, grin | bushy moustache, full beard, crop hair, black |  | olive | heavy / dark | stocky |
| Brigand | lean | hook x1.15, soft jaw | round almond (lid 0.28 tilt +0.5, pupils x0.85, looks back) | arched brow, none | (its own) |  | olive | half / dark | lean |
| Crossbowman | round | boxer x1.1, jowl jaw | round (lid 0.50, pupils x0.9) | stern brow, grim | stubble beard |  | brown | heavy / dark | stocky |
| Greatsword Knight | bruiser | boxer, jut jaw | round (lid 0.30 tilt +0.4, looks ahead) | stern brow, smirk | handlebar moustache | crow | mahogany | half / dark | standard |
| Yeoman Archer | lean | ball x1.12, long jaw | round (lid 0.36, pupils x0.9) | thin brow, grim | short beard, crop hair | crow | tan | heavy / dark | lean |
| Warhammer Sergeant | bruiser | boxer x1.15, square jaw | small (lid 0.30 tilt +1.4, pupils x1.3, looks ahead and down) | stern brow, frown | walrus moustache, crop hair | scar | warm | half / mid | stocky |
| Herald | youth | snub, pointed jaw | round tall (lid 0.36, pupils x1.2, looks up, lash) | arched brow, smirk | braid hair, black |  | rosy | heavy / light | lean |
| Kennel Master | round | bulb, jowl jaw | round (pupils x0.8) | bushy brow, open | crop hair, auburn |  | warm | open / mid | stocky |
| Alchemist | elder | hook, pointed jaw | wide (pupils x0.6, lash) | bushy brow, grin | knot hair, grey | crow, fold | deep | open / dark | lean |
| Battering Ram | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard, crop hair |  | rosy | half / light | - |
| Mangonel Cart | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, open | bushy moustache, tonsure hair |  | rosy | open / light | - |
| Siege Belfry (archer0) | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, grim | mop hair |  | olive | open / dark | - |
| Siege Belfry (archer1) | lean | long, long jaw | round almond (lid 0.30, pupils x0.85) | thin brow, grim | crop hair |  | fair | half / light | - |

**Lid by complexion (Medieval)**: lid bands open < 0.15, half 0.15-0.35, heavy 0.36 and over, shut (happy arcs); light = porcelain, fair, rosy; mid = warm; dark = tan, olive, brown, deep, umber, mahogany, ebony.

| Lid band | Light | Mid | Dark | Light and dark |
|---|---|---|---|---|
| open (5) | Mangonel Cart (rosy) | Kennel Master (warm) | Squire Pair (umber), Alchemist (deep), Siege Belfry (archer0) (olive) | yes |
| half (6) | Battering Ram (rosy), Siege Belfry (archer1) (fair) | Warhammer Sergeant (warm) | Footman (tan), Brigand (olive), Greatsword Knight (mahogany) | yes |
| heavy (6) | Longbowman (porcelain), Pikeman (fair), Herald (rosy) | - | Flailman (olive), Crossbowman (brown), Yeoman Archer (tan) | yes |
| shut (1) | - | - | Friar (ebony) | n/a (one face) |

Wide-open eyes (wide or round, no lid, not smiling): light 0, mid 1 (Kennel Master), dark 3 (Squire Pair, Alchemist, Siege Belfry (archer0)).

**Features by complexion (Medieval)**: every value held by 3 or more faces needs a light and a dark face and a dark share within 25 points of the age's (56%).

| Feature | Value | Faces | Light | Mid | Dark | Dark share | OK |
|---|---|---|---|---|---|---|---|
| type | bruiser | 4 | 1 | 1 | 2 | 50% | yes |
| type | lean | 4 | 2 | 0 | 2 | 50% | yes |
| type | round | 5 | 1 | 1 | 3 | 60% | yes |
| type | youth | 3 | 1 | 0 | 2 | 67% | yes |
| nose | boxer | 5 | 1 | 1 | 3 | 60% | yes |
| nose | bulb | 4 | 1 | 1 | 2 | 50% | yes |
| nose | hook | 3 | 1 | 0 | 2 | 67% | yes |
| eyes | round | 8 | 2 | 1 | 5 | 62% | yes |
| eyes | round almond | 3 | 2 | 0 | 1 | 33% | yes |
| eyes | small | 3 | 1 | 1 | 1 | 33% | yes |
| brow | bushy brow | 3 | 1 | 1 | 1 | 33% | yes |
| brow | stern brow | 5 | 1 | 1 | 3 | 60% | yes |
| brow | thin brow | 4 | 2 | 0 | 2 | 50% | yes |
| brow | worried brow | 3 | 1 | 0 | 2 | 67% | yes |
| mouth | grim | 7 | 3 | 0 | 4 | 57% | yes |
| facial | beard | 4 | 2 | 0 | 2 | 50% | yes |
| facial | moustache | 3 | 1 | 1 | 1 | 33% | yes |
| facial | none | 8 | 2 | 1 | 5 | 62% | yes |
| facial | stubble | 3 | 1 | 0 | 2 | 67% | yes |
| lid | half | 6 | 2 | 1 | 3 | 50% | yes |
| lid | heavy | 6 | 3 | 0 | 3 | 50% | yes |
| lid | open | 5 | 1 | 1 | 3 | 60% | yes |

Complexions: light 6, mid 2, dark 10 (dark share 56%). Lid check: PASS. Feature check: PASS.

### 3.4 Gunpowder

Riders (Cuirassier, Dragoon, Hussar, Grand Marshal): the tracked head is the horse's, so their heads need no pin.

| Card | Type | Nose, jaw | Eyes | Brow, mouth | Facial hair, hair | Marks | Complexion | Lid / complexion | Build |
|---|---|---|---|---|---|---|---|---|---|
| Corsair | bruiser | hook x1.05, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grin | (its own) |  | tan | half / dark | stocky |
| Fusilier | lean | long, long jaw | round almond (lid 0.30, pupils x0.85, looks ahead) | thin brow, grim | (its own) |  | olive | half / dark | standard |
| Field Surgeon | round | bulb x0.9, soft jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | brown | open / dark | standard |
| Grenadier | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | angry brow, grim | (its own) |  | rosy | half / light | stocky |
| Highlander | round | bulb, jut jaw | wide (pupils x0.9) | bushy brow, open | (its own) |  | ebony | open / dark | stocky |
| Powder Monkey | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, grin | (its own) |  | brown | open / dark | lean |
| Voltigeurs | lean | pointed, pointed jaw | round almond (lid 0.46 tilt +0.5, pupils x0.85, looks back) | arched brow, smirk | (its own) |  | olive | heavy / dark | lean |
| Blunderbuss | round | bulb, jowl jaw | round (pupils x0.9) | angry brow, frown | (its own) | cheeks | deep | open / dark | stocky |
| Coehorn Crew | bruiser | boxer, square jaw | small (lid 0.05 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | rosy | open / light | standard |
| Wall Gunner | elder | hook x1.1, square jaw | round (lid 0.45 tilt -0.6, pupils x0.75) | bushy brow, grim | white | crow, fold, bags | porcelain | heavy / light | stocky |
| Drummer Boy | youth | button, small jaw | wide tall (pupils x1.2, looks ahead and up) | thin brow, open | (its own) | cheeks | porcelain | open / light | lean |
| Bagpiper | round | bulb, jowl jaw | round (lid 0.40, pupils x0.9) | worried brow, pursed | (its own) | cheeks | fair | heavy / light | stocky |
| Mesmerist | lean | pointed, long jaw | round almond (lid 0.50, pupils x0.7) | arched brow, smirk | (its own) |  | porcelain | heavy / light | lean |
| Cuirassier | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | tan | half / dark | - |
| Dragoon | lean | long x1.1, long jaw | round almond (lid 0.08, pupils x0.85) | stern brow, grim | short beard |  | warm | open / mid | - |
| Hussar | lean | pointed, long jaw | round almond (pupils x0.85, looks ahead and up) | arched brow, smirk | (its own) |  | umber | open / dark | - |
| Grand Marshal | elder | hook x1.1, pointed jaw | round (lid 0.42, pupils x0.75, looks up) | bushy brow, smirk | white | crow, fold, bags | mahogany | heavy / dark | - |
| Balloon Admiral | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | warm | open / mid | - |
| Bronze Cannon | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | brown | half / dark | - |
| Rocket Cart | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, open | (its own) | freckles | warm | open / mid | - |

**Lid by complexion (Gunpowder)**: lid bands open < 0.15, half 0.15-0.35, heavy 0.36 and over, shut (happy arcs); light = porcelain, fair, rosy; mid = warm; dark = tan, olive, brown, deep, umber, mahogany, ebony.

| Lid band | Light | Mid | Dark | Light and dark |
|---|---|---|---|---|
| open (10) | Coehorn Crew (rosy), Drummer Boy (porcelain) | Dragoon (warm), Balloon Admiral (warm), Rocket Cart (warm) | Field Surgeon (brown), Highlander (ebony), Powder Monkey (brown), Blunderbuss (deep), Hussar (umber) | yes |
| half (5) | Grenadier (rosy) | - | Corsair (tan), Fusilier (olive), Cuirassier (tan), Bronze Cannon (brown) | yes |
| heavy (5) | Wall Gunner (porcelain), Bagpiper (fair), Mesmerist (porcelain) | - | Voltigeurs (olive), Grand Marshal (mahogany) | yes |

Wide-open eyes (wide or round, no lid, not smiling): light 1 (Drummer Boy), mid 2 (Dragoon, Rocket Cart), dark 4 (Highlander, Powder Monkey, Blunderbuss, Hussar).

**Features by complexion (Gunpowder)**: every value held by 3 or more faces needs a light and a dark face and a dark share within 25 points of the age's (55%).

| Feature | Value | Faces | Light | Mid | Dark | Dark share | OK |
|---|---|---|---|---|---|---|---|
| type | bruiser | 5 | 2 | 0 | 3 | 60% | yes |
| type | lean | 5 | 1 | 1 | 3 | 60% | yes |
| type | round | 5 | 1 | 1 | 3 | 60% | yes |
| type | youth | 3 | 1 | 1 | 1 | 33% | yes |
| nose | boxer | 4 | 2 | 0 | 2 | 50% | yes |
| nose | bulb | 5 | 1 | 1 | 3 | 60% | yes |
| nose | button | 3 | 1 | 1 | 1 | 33% | yes |
| nose | hook | 3 | 1 | 0 | 2 | 67% | yes |
| nose | pointed | 3 | 1 | 0 | 2 | 67% | yes |
| eyes | round | 6 | 2 | 1 | 3 | 50% | yes |
| eyes | round almond | 5 | 1 | 1 | 3 | 60% | yes |
| eyes | small | 5 | 2 | 0 | 3 | 60% | yes |
| eyes | wide tall | 3 | 1 | 1 | 1 | 33% | yes |
| brow | arched brow | 3 | 1 | 0 | 2 | 67% | yes |
| brow | bushy brow | 3 | 1 | 0 | 2 | 67% | yes |
| brow | stern brow | 5 | 1 | 1 | 3 | 60% | yes |
| brow | thin brow | 4 | 1 | 1 | 2 | 50% | yes |
| brow | worried brow | 3 | 1 | 1 | 1 | 33% | yes |
| mouth | grim | 7 | 3 | 1 | 3 | 43% | yes |
| mouth | open | 3 | 1 | 1 | 1 | 33% | yes |
| mouth | smirk | 4 | 1 | 0 | 3 | 75% | yes |
| facial | none | 16 | 5 | 2 | 9 | 56% | yes |
| facial | stubble | 3 | 1 | 0 | 2 | 67% | yes |
| lid | half | 5 | 1 | 0 | 4 | 80% | yes |
| lid | heavy | 5 | 3 | 0 | 2 | 40% | yes |
| lid | open | 10 | 2 | 3 | 5 | 50% | yes |

Complexions: light 6, mid 3, dark 11 (dark share 55%). Lid check: PASS. Feature check: PASS.

### 3.5 Industrial

The Clockwork Soldier is a tin automaton (its face is a toy's): unchanged.

| Card | Type | Nose, jaw | Eyes | Brow, mouth | Facial hair, hair | Marks | Complexion | Lid / complexion | Build |
|---|---|---|---|---|---|---|---|---|---|
| Riveter | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grin | chops beard, ginger beard |  | rosy | half / light | stocky |
| Carbineer | lean | long, long jaw | round almond (lid 0.30, pupils x0.85, looks ahead) | thin brow, grim | stubble beard |  | tan | half / dark | lean |
| Harpoon Gunner | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | mahogany | open / dark | stocky |
| Flare Spotter | lean | long, long jaw | wide almond (pupils x0.85, looks ahead and up) | arched brow, grim | (its own) |  | fair | open / light | lean |
| Sapper | youth | snub, small jaw | wide tall (pupils x1.2) | worried brow, open | (its own) |  | warm | open / mid | lean |
| Coal Miners | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, grin | (its own) |  | brown | open / dark | stocky |
| Iron Mantlet | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | fair | half / light | stocky |
| Dispatch Rider | lean | pointed, long jaw | round almond (lid 0.30, smiling, pupils x0.85) | thin brow, grin | (its own) |  | porcelain | half / light | lean |
| Bomb Bowler | lean | long, long jaw | round almond (lid 0.36, pupils x0.85) | thin brow, smirk | (its own) |  | umber | heavy / dark | lean |
| Trench Mortar | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | warm | half / mid | - |
| Steam Driller | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | (its own) |  | olive | half / dark | stocky |
| Bandmaster | round | bulb, jowl jaw | round (lid 0.36, pupils x0.9, looks up) | arched brow, smirk | (its own) | cheeks | rosy | heavy / light | stocky |
| Clockwork Tinker | elder | hook x1.1, jowl jaw | round (lid 0.20 tilt -0.5, pupils x0.75) | bushy brow, smile | silver | crow, fold, bags | fair | half / light | stocky |
| Alpine Climber | lean | long, long jaw | round almond (lid 0.30, pupils x0.85) | thin brow, grim | (its own) | crow | warm | half / mid | lean |
| Spark Scientist | elder | pointed x1.1, pointed jaw | wide (pupils x0.6) | bushy brow, grin | silver | crow, fold, bags | ebony | open / dark | lean |
| Steam Tractor | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | fair | open / light | - |
| Armoured Car | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | walrus moustache |  | tan | half / dark | - |

**Lid by complexion (Industrial)**: lid bands open < 0.15, half 0.15-0.35, heavy 0.36 and over, shut (happy arcs); light = porcelain, fair, rosy; mid = warm; dark = tan, olive, brown, deep, umber, mahogany, ebony.

| Lid band | Light | Mid | Dark | Light and dark |
|---|---|---|---|---|
| open (6) | Flare Spotter (fair), Steam Tractor (fair) | Sapper (warm) | Harpoon Gunner (mahogany), Coal Miners (brown), Spark Scientist (ebony) | yes |
| half (9) | Riveter (rosy), Iron Mantlet (fair), Dispatch Rider (porcelain), Clockwork Tinker (fair) | Trench Mortar (warm), Alpine Climber (warm) | Carbineer (tan), Steam Driller (olive), Armoured Car (tan) | yes |
| heavy (2) | Bandmaster (rosy) | - | Bomb Bowler (umber) | yes |

Wide-open eyes (wide or round, no lid, not smiling): light 1 (Flare Spotter), mid 1 (Sapper), dark 2 (Coal Miners, Spark Scientist).

**Features by complexion (Industrial)**: every value held by 3 or more faces needs a light and a dark face and a dark share within 25 points of the age's (41%).

| Feature | Value | Faces | Light | Mid | Dark | Dark share | OK |
|---|---|---|---|---|---|---|---|
| type | bruiser | 5 | 2 | 1 | 2 | 40% | yes |
| type | lean | 5 | 2 | 1 | 2 | 40% | yes |
| type | round | 3 | 2 | 0 | 1 | 33% | yes |
| nose | boxer | 5 | 2 | 1 | 2 | 40% | yes |
| nose | bulb | 3 | 2 | 0 | 1 | 33% | yes |
| nose | long | 4 | 1 | 1 | 2 | 50% | yes |
| eyes | round | 4 | 3 | 0 | 1 | 25% | yes |
| eyes | round almond | 4 | 1 | 1 | 2 | 50% | yes |
| eyes | small | 5 | 2 | 1 | 2 | 40% | yes |
| brow | stern brow | 5 | 2 | 1 | 2 | 40% | yes |
| brow | thin brow | 5 | 1 | 1 | 3 | 60% | yes |
| brow | worried brow | 3 | 1 | 1 | 1 | 33% | yes |
| mouth | grim | 7 | 2 | 2 | 3 | 43% | yes |
| mouth | grin | 4 | 2 | 0 | 2 | 50% | yes |
| mouth | smile | 3 | 2 | 0 | 1 | 33% | yes |
| facial | none | 12 | 5 | 2 | 5 | 42% | yes |
| facial | stubble | 3 | 1 | 1 | 1 | 33% | yes |
| lid | half | 9 | 4 | 2 | 3 | 33% | yes |
| lid | open | 6 | 2 | 1 | 3 | 50% | yes |

Complexions: light 7, mid 3, dark 7 (dark share 41%). Lid check: PASS. Feature check: PASS.

### 3.6 Modern

The Sky Fortress's three crewmen take three types and their own tones (no palette: their hands do not show).

| Card | Type | Nose, jaw | Eyes | Brow, mouth | Facial hair, hair | Marks | Complexion | Lid / complexion | Build |
|---|---|---|---|---|---|---|---|---|---|
| Trench Raider | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | (its own) | scar | tan | half / dark | stocky |
| Rifleman | lean | long, long jaw | round almond (lid 0.30, pupils x0.85, looks ahead) | thin brow, grim | (its own) |  | fair | half / light | standard |
| Bazooka Trooper | round | bulb, jowl jaw | round (lid 0.25 tilt +0.8, pupils x0.9) | angry brow, grim | bushy moustache | cheeks | warm | half / mid | stocky |
| Radio Operator | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, open | (its own) | freckles | rosy | open / light | standard |
| Commando | lean | long, pointed jaw | round almond (lid 0.30, smiling, pupils x0.85) | thin brow, grin | (its own) |  | mahogany | half / dark | lean |
| Sandbag Carrier | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | (its own) |  | porcelain | half / light | stocky |
| Smg Squad | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, open | (its own) |  | ebony | open / dark | lean |
| Rifle Grenadier | elder | hook x1.1, pointed jaw | round (lid 0.40 tilt -0.4, pupils x0.75) | bushy brow, grim | droopy moustache, grey | crow, fold, bags | porcelain | heavy / light | standard |
| Mortar Team | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | rosy | open / light | standard |
| Sticky Bomber | lean | pointed, long jaw | wide almond (pupils x0.65) | worried brow, grin | (its own) |  | fair | open / light | standard |
| Combat Medic | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | olive | open / dark | standard |
| Bulldog Sergeant | bruiser | boxer, jut jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | angry brow, frown | (its own) |  | rosy | half / light | stocky |
| Ghillie Sniper | lean | long, long jaw | round almond (lid 0.55, pupils x0.85, looks ahead) | thin brow, grim | stubble beard |  | warm | heavy / mid | lean |
| Tankette | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | olive | open / dark | - |
| Gyrocopter | lean | long, long jaw | round almond (lid 0.30, pupils x0.85, looks ahead) | thin brow, grim | (its own) |  | fair | half / light | - |
| Behemoth Tank | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | walrus moustache |  | umber | half / dark | - |
| Assault Gun | elder | hook x1.1, pointed jaw | round (lid 0.36 tilt -1.1, pupils x0.75) | bushy brow, frown | grey | crow, fold, bags | tan | heavy / dark | - |
| Dive Bomber | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, open | (its own) | freckles | porcelain | open / light | - |
| Bulldozer | bruiser | boxer, square jaw | small (lid 0.20 tilt +1.0, pupils x1.3) | stern brow, grim | stubble beard |  | warm | half / mid | - |
| Sky Fortress (p_head) | elder | hook x1.1, pointed jaw | round (lid 0.36 tilt -1.1, pupils x0.75) | bushy brow, frown | walrus moustache, grey | crow, fold, bags | rosy | heavy / light | - |
| Sky Fortress (d_head) | youth | button, small jaw | wide tall (pupils x1.2) | thin brow, open | (its own) | freckles | brown | open / dark | - |
| Sky Fortress (w_head) | round | bulb, jowl jaw | round (lid 0.12, smiling, pupils x0.9) | worried brow, smile | (its own) | cheeks | fair | open / light | - |

**Lid by complexion (Modern)**: lid bands open < 0.15, half 0.15-0.35, heavy 0.36 and over, shut (happy arcs); light = porcelain, fair, rosy; mid = warm; dark = tan, olive, brown, deep, umber, mahogany, ebony.

| Lid band | Light | Mid | Dark | Light and dark |
|---|---|---|---|---|
| open (9) | Radio Operator (rosy), Mortar Team (rosy), Sticky Bomber (fair), Dive Bomber (porcelain), Sky Fortress (w_head) (fair) | - | Smg Squad (ebony), Combat Medic (olive), Tankette (olive), Sky Fortress (d_head) (brown) | yes |
| half (9) | Rifleman (fair), Sandbag Carrier (porcelain), Bulldog Sergeant (rosy), Gyrocopter (fair) | Bazooka Trooper (warm), Bulldozer (warm) | Trench Raider (tan), Commando (mahogany), Behemoth Tank (umber) | yes |
| heavy (4) | Rifle Grenadier (porcelain), Sky Fortress (p_head) (rosy) | Ghillie Sniper (warm) | Assault Gun (tan) | yes |

Wide-open eyes (wide or round, no lid, not smiling): light 3 (Radio Operator, Sticky Bomber, Dive Bomber), mid 0, dark 2 (Smg Squad, Sky Fortress (d_head)).

**Features by complexion (Modern)**: every value held by 3 or more faces needs a light and a dark face and a dark share within 25 points of the age's (36%).

| Feature | Value | Faces | Light | Mid | Dark | Dark share | OK |
|---|---|---|---|---|---|---|---|
| type | bruiser | 5 | 2 | 1 | 2 | 40% | yes |
| type | elder | 3 | 2 | 0 | 1 | 33% | yes |
| type | lean | 5 | 3 | 1 | 1 | 20% | yes |
| type | round | 5 | 2 | 1 | 2 | 40% | yes |
| type | youth | 4 | 2 | 0 | 2 | 50% | yes |
| nose | boxer | 5 | 2 | 1 | 2 | 40% | yes |
| nose | bulb | 5 | 2 | 1 | 2 | 40% | yes |
| nose | button | 4 | 2 | 0 | 2 | 50% | yes |
| nose | hook | 3 | 2 | 0 | 1 | 33% | yes |
| nose | long | 4 | 2 | 1 | 1 | 25% | yes |
| eyes | round | 8 | 4 | 1 | 3 | 38% | yes |
| eyes | round almond | 4 | 2 | 1 | 1 | 25% | yes |
| eyes | small | 5 | 2 | 1 | 2 | 40% | yes |
| eyes | wide tall | 4 | 2 | 0 | 2 | 50% | yes |
| brow | bushy brow | 3 | 2 | 0 | 1 | 33% | yes |
| brow | stern brow | 4 | 1 | 1 | 2 | 50% | yes |
| brow | thin brow | 8 | 4 | 1 | 3 | 38% | yes |
| brow | worried brow | 5 | 3 | 0 | 2 | 40% | yes |
| mouth | frown | 3 | 2 | 0 | 1 | 33% | yes |
| mouth | grim | 9 | 4 | 3 | 2 | 22% | yes |
| mouth | open | 4 | 2 | 0 | 2 | 50% | yes |
| mouth | smile | 4 | 2 | 0 | 2 | 50% | yes |
| facial | moustache | 4 | 2 | 1 | 1 | 25% | yes |
| facial | none | 16 | 9 | 0 | 7 | 44% | yes |
| lid | half | 9 | 4 | 2 | 3 | 33% | yes |
| lid | heavy | 4 | 2 | 1 | 1 | 25% | yes |
| lid | open | 9 | 5 | 0 | 4 | 44% | yes |

Complexions: light 11, mid 3, dark 8 (dark share 36%). Lid check: PASS. Feature check: PASS.

### 3.7 Women (owner item 55 follow-up, the orchestrator's OK of 2026-12-15)

At most two per age, on cards whose name and strings use no pronoun and no gendered word ("its" only), in roles that
fit, with the same chunky cartoon proportions as the men and no glamour: hair (a bun, a braid), no facial hair, a lash
line and flick. The owner can veto any of them (the orchestrator tells the owner).

Each woman carries one cue that survives at 20-30 px (REVIEW nit 1): a shape off the head's silhouette, not a
detail inside it. The kit's `braid` (a plait from behind the near ear over the shoulder, on its own follow-through
joint, so it swings a beat behind the head; down the back it hid behind the Herald's ruff) and `knot` (a knot at the
back of the head in a band, the spec's `hair_tie` colour) exist for this. The Alchemist's knot was first held to the
back extent her old ring of hair had (her 38 frames fill a 4096 px packing row to within 30 px, so a knot on the crown
cost 2.7% more HD pixels, limit 2%, and a team-coloured band 10.5%, as it made every team-layer frame taller). Low on
the back of her head it did not read (REVIEW job 8 item 4), so it sits on the back of her crown again. The
orchestrator allowed 1.027 x her shipped sheet's pixels for it, but without the ring of hair it used to clear it
measures 1.016 x, inside the 2% rule, so no exception was used (`S/faces/tools/alchemist_crown.sh` would have
installed her by hand only with the pixel rule as her one failing check).

A veto is data only (the orchestrator, 2026-12-22): in the card's `HEAD_TYPE`, the Herald becomes a young man with
`hair="fringe", lash=False, hair_tie=None` (and `hair_col` as the deck needs), the Alchemist the bearded old man with
`hair=None, beard="long", lash=False, hair_tie=None` (her unit script draws the bald professor's ring of fluffy hair
again whenever the spec gives no hair); then re-render the card.

| Age | Card | Why it fits | Strings checked |
|---|---|---|---|
| Medieval | Herald | a proud young herald with a trumpet: a pointed chin, a snub nose in the air, a black braid swinging out from under the beret | name, desc, strong, weak: "its" |
| Medieval | Alchemist | a manic old alchemist: grey hair in a knot on the back of her crown tied with a dark plum ribbon, goggles, wild brows, a big hooked nose (the beard and the ring of fluffy hair are gone) | name, desc, strong, weak: "its" |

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

**What the pilot taught the kit** (found at game scale on the first installs, fixed before the review):
- *Eyes must keep their white at 20-30 px.* The first installs' small, narrowed and heavy-lidded eyes went dark at
  game scale (the faces read as blobs next to the shipped big white eyes). Now a heavy lid closes at half the rate
  past 0.36, a small eye is 0.8 of the face kit's, an almond keeps 0.8 of its height, and the pupil covers at most
  55% x 62% of the white. The variety stays: beady, narrowed, crescent, shut, wide, the gaze.
- *Hair under a hat shows only behind the ear.* A hairline and sideburns between a low brim and the jaw read as a
  dark mask round the eye (the Squire, the Sergeant); hoods and coifs take no hair at all (the Brigand, the
  Crossbowman, the Greatsword Knight's armet).
- *A big eye grows down from under a brim, never up into it* (the Squire's pupil hid under his helmet), and freckles
  sit under the eye's lower edge, never on the white.
- *Builds cost pixels and team share.* Heavy is out (the Friar: 1.060 x the HD pixels); a stocky Greatsword Knight
  fell to 17.5% team fill on die_06; a face that grows 3 px forward can make a sheet pack 4096 wide (the Friar at
  1.027 x: a softer jaw and a smaller nose).
- *The head tracker is pinned, the torso box follows the build:* head point drift mean 0.3-0.5 lu (max 2.5 lu in a
  death frame, where the shipped point came from the old head's box); torso box drift up to 1.3 lu, the girth of a
  stocky or lean build (the runtime stages melee pairs by the torso front: a stocky body stands a hair further off).

**Evidence** (in `S/faces/`, not committed; `S` = `/tmp/claude-0/s/448263306536/scratchpad`). Before is main-ipy06f
ec1f521 (an export served on port 8213; its Medieval unit sheets, portraits and damage entries are byte-identical to
19bc466 and b6f4d52), after is this branch:
- `boards/pilot2_board.png`: the 17 human cards, idle frame 0, before over after, upper body at card scale (3.2
  px/lu) and the whole unit at game scale (1.83 px/lu), both x2 nearest; `boards/pilot2_zoom.png`: each head before |
  after at x4; `boards/pilot2_portraits_before.png` and `pilot2_portraits_after.png`: the card portraits' heads;
  `boards/deck_medieval_before.png` and `deck_medieval_after.png` (REVIEW S2-2): the deck's faces side by side at card
  scale x1 and x2 and at game scale, each labelled with its complexion and lid band. The first pilot's (fd7db00)
  boards and captures are kept as `*_fd7`.
- Battle, three seeds (`faces-medieval.json`: A footman, pikeman, longbowman, destrier knight vs squires,
  flailman, crossbowman, greatsword knight; B brigand, sergeant, yeoman, friar, battering ram vs kennel master,
  herald, footman, mangonel; C ursa paladin, alchemist, siege belfry vs lindworm, destrier knight, crossbowman), sim
  frames 84, 108 and 132, at DPR 2 on the phone (844 x 390) and the desktop (1280 x 720):
  `frames_ec/faces_med_{a,b,c}_{phone,desktop}_{before,after}/`, paired in `evidence/faces_med_*_full_<i>.png`
  (before above after) and `evidence/faces_med_*_x3_<i>.png` (the fight enlarged x3).
- The Army screen of Medieval (every Medieval card owned, seven humans in the deck), phone and desktop, scrolled:
  `cards_ec/cards_medieval_{phone,desktop}_{before,after}/`, paired in `evidence/cards_medieval_*_full_<i>.png`
  (the "New: 3 decks" hint bubble shows in some before frames and not in the after ones: the hint's own timing, not
  part of this change).
- Women (section 3.7): the Herald and the Alchemist; the owner may veto them through the orchestrator.
- The pilot sits on main-ipy06f d91bc16 (merged after the captures; that merge brought sim and world-HD changes
  only, no art).

**Checks per sheet** (render_all's look checks: the colour rule on the RGBA frames and the shipped PNG8 sheets,
team fill before the outline, planted-foot drift, HD sheet pixels against the shipped sheet; the skins' clarity
parity). Every sheet passes:

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| footman | 1.0114 | 3.28 | 21.6 | 0.12 | 1.006 | - | ok |
| footman@tin_can | 0.9938 | 3.23 | 21.6 | 0.12 | 1.0 | ok (IoU min 0.964) | ok |
| longbowman | 0.9983 | 1.68 | 28.5 | 0.05 | 0.991 | - | ok |
| longbowman@greenwood_archer | 1.0107 | 2.46 | 23.0 | 0.05 | 0.996 | ok (IoU min 0.991) | ok |
| friar | 1.0081 | 1.48 | 26.9 | 0.1 | 1.001 | - | ok |
| pikeman | 1.0039 | 1.53 | 19.0 | 0.12 | 1.02 | - | ok |
| squire_pair | 0.9895 | 1.15 | 24.7 | 0.0 | 0.992 | - | ok |
| flailman | 1.0119 | 0.58 | 20.9 | 0.2 | 1.021 | - | ok |
| brigand | 1.0 | 1.34 | 26.5 | 0.0 | 0.992 | - | ok |
| crossbowman | 1.0023 | 0.82 | 26.3 | 0.05 | 1.003 | - | ok |
| greatsword_knight | 0.9859 | 4.18 | 18.2 | 0.2 | 1.008 | - | ok |
| yeoman_archer | 0.9899 | 1.91 | 23.4 | 0.0 | 0.99 | - | ok |
| warhammer_sergeant | 1.0034 | 1.97 | 27.1 | 0.12 | 1.027 | - | ok |
| herald | 1.0137 | 0.54 | 42.5 | 0.05 | 0.996 | - | ok |
| kennel_master | 1.0 | 1.06 | 31.0 | 0.05 | 1.023 | - | ok |
| alchemist | 1.0022 | 0.47 | 25.5 | 0.05 | 1.0 | - | ok |
| battering_ram | 1.0 | 3.96 | 32.4 | - | 1.0 | - | ok |
| mangonel_cart | 0.9963 | 1.12 | 18.1 | - | 1.0 | - | ok |
| siege_belfry | 1.0014 | 0.03 | 23.9 | - | 0.994 | - | ok |

- Clip contract (`S/faces/tools/faces_parity.py ec1f521`, every sheet and skin, HD and 1x, core and extras): the same
  clips, frames, sequences, durations, loops, impact steps, hold steps, smears, aim data and gait; every per-frame
  anchor within 0.00 lu; static anchors, feet and scale identical. Two differences, both from the stocky build: the
  Flailman's and the Kennel Master's death puff and KO stars are 1-2% bigger (their `fx` scale follows the body's
  width: 0.600 to 0.615, 0.775 to 0.784; 0.509 to 0.519, 0.713 to 0.720). Damage spots: the same names on every
  sheet; head point drift max 0.7-3.9 lu (in deaths and swings; the pin holds it at rest), torso box drift up to 1.3
  lu (the build's girth).
- `check_timing.mjs ec1f521`: timing unchanged (168 units), impact steps agree in 812 sheets, aim data well formed on
  820 clips. `gen_unit_manifest.mjs --check`: up to date. `unitSheetPixels.gen.ts` regenerated (the memory governor's
  table of sheet sizes).

### 4.1 REVIEW's S2 fixes (2026-12-21, after REVIEW commit 2121b8b)

- **S2-1, lids followed complexion.** The complexions were re-dealt (section 3, the lid-by-complexion column and check
  under every age's table): the Footman tan, the Pikeman fair, the Longbowman porcelain, the Herald rosy, the Squire
  Pair brown, the Belfry's young archer olive. Every heavy-lid band now holds three light and three dark faces; the
  wide-open eyes sit on light, warm and dark faces. The other ages' plans were fixed before rendering (section 3).
- **Nit 1, the women.** The Herald wears a black braid from behind the near ear over her shoulder, on its own
  follow-through joint, tied in her ruff's parchment; it reads at card and game scale. The Alchemist lost the bald
  professor's ring of fluffy hair (it merged with her bun); her grey hair is in a knot at the back tied with a dark
  plum ribbon (her vials' violet family). Her knot is held to the back extent the ring had, for the HD budget
  (section 3.7), so it reads more quietly than the braid.
- **Nit 2, the young and hooded faces.** The Squire Pair is flax-haired under his steel cap, the Herald black-haired,
  the Brigand's kerchief dark (an outlaw's mask, apart from the light hood linings round it). The Crossbowman keeps
  his team cap and his coif, which matches his mail shirt: with the other three changed, the four read apart (light
  hair under steel, a black braid under a team beret, a dark kerchief under a team hood, grey mail round a brown face).
- **A kit fix found on the way.** `heads.head` reuses `c` for decal hit points (the lash line, the happy-eye arcs), so
  code after them that read the head's centre from `c` got a point on the face: the knot's band sat on the crown.
  The ears, the knot and the braid now read the head frame (`f.c`, `f.r`); no card uses the kit's ears, so no shipped
  head moves.
- **Re-rendered and installed** (`S/faces/tools/s2_batch.sh`, then the two women alone): the Footman and the Tin Can,
  the Longbowman and the Greenwood Archer, the Pikeman, the Squire Pair, the Siege Belfry, the Brigand, the Herald and
  the Alchemist. The other Medieval sheets are the first pilot's (their specs did not change).
- **Checks**: every sheet passes the look checks (the table above). The clip contract against ec1f521 holds for every
  sheet and skin except, as before, the Flailman's and the Kennel Master's death puff and KO stars (1-2% bigger with
  the stocky build; `S/faces/pilot2_parity.txt`); damage spots the same, torso box drift up to 1.3 lu, head point
  drift max 3.9 lu in a death frame. `check_timing.mjs ec1f521`: unchanged (168 units,
  812 sheets, 820 aimed clips). `gen_unit_manifest.mjs --check`: up to date. `unitSheetPixels.gen.ts` regenerated.
- **Evidence**: the boards above; battle and Army-screen captures retaken after the last install
  (`frames_ec/faces_med_*_after/`, `cards_ec/cards_medieval_*_after/`, pairs in `evidence/`).

## 5. The roll-out, age by age (from 2026-12-22)

The orchestrator's order after REVIEW job 7's item 5 (the roll-out goes ahead with the S2-1 data fix, 9d4f4de):
Stone, Bronze (the Legion last), Gunpowder, Industrial, Modern, then the helmeted Future and Cosmic. Per age: its deck
board at card scale from look-dev previews before it renders (REVIEW S2-2), sent to the orchestrator; then one
Blender batch (`S/faces/tools/<age>_batch.sh` through `pilot_slot.sh`: build check, render, look checks, install,
portraits); then the checks (look checks per sheet, the clip contract against main-ipy06f, timing, manifest, the
sheet-pixel table, typecheck, lint and the integrity and visuals tests) and before/after captures (three seeds,
phone and desktop, `S/faces/faces-<age>.json`; the Army screen); one commit per age, only when the whole age is
installed and green, so a merge of `faces` never takes half an age. The before captures come from an export of
main-ipy06f 2ae287d (`S/faces/beforeD`, port 8213); the Legion is a signatures drop-1 card the live game does not
spawn yet, so no battle scenario holds it.

### 5.1 Stone

The deck board went to the orchestrator before the render (`S/faces/boards/deck_stone_plan.png` from look-dev
previews, `deck_stone_before.png` from the shipped sheets). One batch (`S/faces/tools/stone_batch.sh`, 2026-12-22
14:25-15:18 on 4 cores) rendered, checked and installed the 15 human cards and the four skins (Pumpkin Head,
Snowball Pebbler, Aurora Elk, Frost Matriarch). Stone keeps its own bodies, complexions, hair and beards and takes no
build; the faces (sculpts, noses, eyes and lids, brows, mouths) are the kit's.

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| bonker | 0.9963 | 3.18 | 18.7 | 0.12 | 1.004 | - | ok |
| bonker@pumpkin_head | 0.9816 | 4.05 | 20.6 | 0.12 | 0.946 | ok (IoU min 0.918) | ok |
| pebbler | 0.9932 | 1.66 | 20.5 | 0.0 | 1.001 | - | ok |
| pebbler@snowball_pebbler | 0.9944 | 1.58 | 18.4 | 0.0 | 1.005 | ok (IoU min 0.938) | ok |
| spear_hunter | 1.0 | 2.12 | 18.5 | 0.08 | 1.005 | - | ok |
| drum_shaman | 1.0 | 0.24 | 19.9 | 0.05 | 1.002 | - | ok |
| hide_shield | 1.001 | 1.18 | 24.0 | 0.05 | 1.005 | - | ok |
| torch_runner | 1.0 | 2.46 | 18.8 | 0.45 | 1.003 | - | ok |
| bolas_thrower | 1.0033 | 1.06 | 18.5 | 0.08 | 1.005 | - | ok |
| atlatl_thrower | 1.0125 | 1.0 | 22.6 | 0.06 | 1.006 | - | ok |
| boulder_hurler | 0.9924 | 0.62 | 20.8 | 0.1 | 1.004 | - | ok |
| herbalist | 1.0 | 1.24 | 18.8 | 0.0 | 1.001 | - | ok |
| pelt_rager | 1.0008 | 1.54 | 18.2 | 0.1 | 1.003 | - | ok |
| beast_caller | 1.0 | 1.8 | 18.8 | 0.0 | 1.003 | - | ok |
| rockfall_shaman | 1.0015 | 3.86 | 24.9 | 0.05 | 1.007 | - | ok |
| elk_chieftain | 1.0018 | 0.42 | 18.1 | 0.33 | 1.002 | - | ok |
| elk_chieftain@aurora_elk | 0.9943 | 0.41 | 18.2 | 0.33 | 0.99 | ok (IoU min 0.963) | ok |
| mammoth_matriarch | 1.0 | 0.62 | 19.7 | 0.26 | 1.0 | - | ok |
| mammoth_matriarch@frost_matriarch | 1.0 | 0.53 | 19.7 | 0.26 | 1.0 | ok (IoU min 1.0) | ok |

- Clip contract against main-ipy06f 2ae287d (`S/faces/stone_parity.txt`): every sheet and skin OK (clips, frames,
  timing, impact and hold steps, aim data, anchors, feet, scale, fx); damage spots the same, torso box drift 0.00 lu,
  head point drift max 3.2 lu (deaths and swings; the pin holds it at rest).
- `check_timing.mjs 2ae287d`: timing unchanged (168 units, 812 sheets, 820 aimed clips); `gen_unit_manifest.mjs
  --check`: up to date; `unitSheetPixels.gen.ts` regenerated. Typecheck 0, lint 0, tests/integrity and
  src/visuals/test: 65 files, 4026 passed, 1 skipped.
- Evidence: `S/faces/boards/deck_stone_after.png`, `stone_board.png`, `stone_zoom.png`, `stone_portraits_*.png`;
  battles (`faces-stone.json`, seeds 51-53) and the Army screen before and after in `frames_ec/faces_sto_*` and
  `cards_ec/cards_stone_*`, paired in `evidence/`.

### 5.2 Bronze

The deck board went to the orchestrator before the render (`S/faces/boards/deck_bronze_plan.png` from look-dev
previews, `deck_bronze_before.png` from the shipped sheets; the S2-1 swaps: the Javelineer fair and the War Chariot
warm, the Scorpion tan and the Discus Thrower rosy). One batch (`S/faces/tools/bronze_batch.sh`, 2026-12-22
15:23-16:16) rendered, checked and installed the 15 human cards and the Marble Hoplite and Sun Chariot skins, the
Legion last (a signatures drop-1 card: its pose clips are in the clip contract below).

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| hoplite | 1.0093 | 8.86 | 31.1 | 0.12 | 1.007 | - | ok |
| hoplite@marble_hoplite | 1.0093 | 0.18 | 31.1 | 0.12 | 1.008 | ok (IoU min 0.999) | ok |
| javelineer | 0.9876 | 8.93 | 22.0 | 0.05 | 0.996 | - | ok |
| phalangite | 1.0 | 6.47 | 19.8 | 0.12 | 1.007 | - | ok |
| standard_bearer | 1.0 | 3.45 | 20.1 | 0.25 | 1.002 | - | ok |
| shield_bearer | 1.017 | 4.23 | 20.2 | 0.05 | 1.007 | - | ok |
| thracian_raider | 1.0112 | 0.72 | 19.9 | 0.0 | 1.008 | - | ok |
| rhodian_slingers | 1.0064 | 3.15 | 20.1 | 0.05 | 0.994 | - | ok |
| discus_thrower | 0.9922 | 3.35 | 22.0 | 0.05 | 1.027 | - | ok |
| cretan_archer | 0.9954 | 4.52 | 24.3 | 0.0 | 0.99 | - | ok |
| belly_bowman | 0.9929 | 5.22 | 23.3 | 0.0 | 1.001 | - | ok |
| aulos_piper | 0.9869 | 4.09 | 18.2 | 0.15 | 1.002 | - | ok |
| amazon_rider | 1.0 | 5.45 | 18.8 | 0.4 | 0.999 | - | ok |
| war_chariot | 1.0 | 4.47 | 20.0 | 0.11 | 1.001 | - | ok |
| war_chariot@sun_chariot | 1.0147 | 5.7 | 19.5 | 0.11 | 1.015 | ok (IoU min 0.984) | ok |
| scorpion | 1.0 | 3.15 | 21.4 | 0.05 | 1.0 | - | ok |
| legion | 1.0081 | 2.64 | 19.4 | 0.05 | 1.01 | - | ok |

- Clip contract against main-ipy06f 2ae287d (`S/faces/bronze_parity.txt`): every sheet and skin OK but for the death
  puff and KO stars of two builds, as in the pilot: the stocky Discus Thrower's 2-3% bigger, the lean Cretan Archer's
  2-3% smaller (their `fx` scale follows the body's width). Damage spots the same; torso box drift up to 1.2 lu (the
  builds' girth), head point drift max 2.6 lu.
- `check_timing.mjs 2ae287d`: timing unchanged; `gen_unit_manifest.mjs --check`: up to date; `unitSheetPixels.gen.ts`
  regenerated; typecheck, lint, tests/integrity and src/visuals/test as in the commit message.
- Evidence: `S/faces/boards/deck_bronze_after.png`; battles (`faces-bronze.json`, seeds 61-63) and the Army screen
  before and after in `frames_ec/faces_bro_*` and `cards_ec/cards_bronze_*`, paired in `evidence/`.

### 5.3 Gunpowder

The deck board went to the orchestrator before the render (`S/faces/boards/deck_gunpowder_plan.png` from look-dev
previews, `deck_gunpowder_before.png`; the S2-1 swap: the Mesmerist porcelain, the Highlander olive). One batch
(`S/faces/tools/gunpowder_batch.sh`, 2026-12-22 16:35-18:35, the machine at a load of 20-30 on 4 cores) and a second
pass (`gunpowder_fix.sh`) rendered, checked and installed the 20 human cards and the five skins (Ghost Corsair, Toy
Soldier, Fireworks Grenadier, Parade Cuirassier, Pufferfish Balloon). The second pass:
- The Field Surgeon: the round type's jowls and bulb nose sat 1 lu further forward than the shipped face, and his HD
  sheet packed at 1.022 x with either build; a soft jaw, a smaller nose (x0.9) and the standard build put it at 0.996.
- The Toy Soldier and the Pufferfish Balloon are checked against their own shipped sheets
  (`S/faces/tools/make_skin_ref.py`): the look check compares a skin with its base unit's shipped sheet, and both were
  over +2% of their base before this track (the Toy Soldier 1.028 x the Fusilier, its wind-up key). Against their own
  shipped sheets they are 1.006 x and 1.000 x.
- The Rocket Cart, whose first render the tool's 2 h limit stopped (long batches now run detached).

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| corsair | 1.0049 | 7.61 | 20.2 | 0.1 | 1.013 | - | ok |
| corsair@ghost_corsair | 1.0049 | 0.5 | 20.2 | 0.1 | 1.013 | ok (IoU min 1.0) | ok |
| fusilier | 1.0006 | 8.26 | 18.8 | 0.05 | 1.005 | - | ok |
| field_surgeon | 0.9959 | 4.65 | 25.7 | 0.05 | 1.001 | - | ok |
| grenadier | 1.0044 | 8.68 | 29.6 | 0.0 | 1.016 | - | ok |
| grenadier@fireworks_grenadier | 1.0171 | 8.9 | 28.8 | 0.0 | 1.046 | ok (IoU min 0.967) | ok |
| highlander | 0.9925 | 6.05 | 27.0 | 0.08 | 1.021 | - | ok |
| powder_monkey | 1.0111 | 2.19 | 21.9 | 0.0 | 0.989 | - | ok |
| voltigeurs | 0.9996 | 8.95 | 18.8 | 0.05 | 0.995 | - | ok |
| blunderbuss | 1.0046 | 7.64 | 20.6 | 0.05 | 1.01 | - | ok |
| coehorn_crew | 1.0048 | 1.78 | 25.6 | 0.05 | 1.006 | - | ok |
| wall_gunner | 1.0053 | 8.79 | 20.2 | 0.05 | 1.012 | - | ok |
| drummer_boy | 1.0 | 3.5 | 28.2 | 0.0 | 0.989 | - | ok |
| bagpiper | 1.0055 | 0.19 | 29.7 | 0.04 | 1.006 | - | ok |
| mesmerist | 0.9955 | 1.07 | 22.9 | 0.0 | 0.988 | - | ok |
| cuirassier | 1.0 | 2.62 | 21.6 | 0.21 | 1.0 | - | ok |
| cuirassier@parade_cuirassier | 1.0 | 2.33 | 21.6 | 0.21 | 1.0 | ok (IoU min 1.0) | ok |
| dragoon | 1.0 | 1.93 | 19.7 | 0.14 | 1.001 | - | ok |
| hussar | 1.0 | 2.31 | 19.3 | 0.1 | 0.999 | - | ok |
| grand_marshal | 1.0 | 2.19 | 19.2 | 0.23 | 1.0 | - | ok |
| balloon_admiral | 1.0 | 8.09 | 27.4 | - | 1.001 | - | ok |
| bronze_cannon | 1.0 | 4.59 | 23.8 | - | 1.002 | - | ok |
| rocket_cart | 0.9949 | 0.02 | 24.5 | - | 0.996 | - | ok |
| fusilier@toy_soldier (vs its own shipped sheet) | 1.0064 | 1.97 | 18.0 | 0.05 | 1.005 | ok (IoU min 0.936) | ok |
| balloon_admiral@pufferfish_balloon (vs its own shipped sheet) | 1.0 | 6.01 | 26.9 | - | 1.001 | ok (IoU min 0.932) | ok |

- Clip contract against main-ipy06f 2ae287d (`S/faces/gunpowder_parity.txt`): every sheet and skin OK but the death
  puff and KO stars of seven sheets, whose `fx` scale follows the body's width in the death pose: -1.2% to +2.5%
  (the Grenadier and its Fireworks skin, the Highlander, the Bagpiper and the Mesmerist bigger, the Drummer Boy
  smaller, the Field Surgeon +0.9%). Damage spots the same; torso box drift up to 1.1 lu, head point drift max 2.6 lu.
- `check_timing.mjs 2ae287d`: timing unchanged; `gen_unit_manifest.mjs --check`: up to date; `unitSheetPixels.gen.ts`
  regenerated; typecheck 0, lint 0, tests/integrity and src/visuals/test 65 files, 4026 passed, 1 skipped.
- Evidence: `S/faces/boards/deck_gunpowder_after.png`; battles (`faces-gunpowder.json`, seeds 71-73) and the Army
  screen before and after in `frames_ec/faces_gun_*` and `cards_ec/cards_gunpowder_*`, paired in `evidence/`.

### 5.4 Industrial

The deck board went to the orchestrator before the render (`S/faces/boards/deck_industrial_plan.png` from look-dev
previews, `deck_industrial_before.png`; Industrial passed the lid-by-complexion check as planned). One batch
(`S/faces/tools/industrial_batch.sh`, launched detached, 2026-12-22 19:15-20:06) rendered, checked and installed the
17 human cards and the Chimney Sweep skin; every sheet passed on the first pass.

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| riveter | 1.004 | 1.2 | 22.8 | 0.12 | 1.012 | - | ok |
| riveter@chimney_sweep | 1.004 | 1.21 | 22.4 | 0.12 | 1.012 | ok (IoU min 1.0) | ok |
| carbineer | 1.0001 | 1.45 | 19.1 | 0.05 | 1.0 | - | ok |
| harpoon_gunner | 0.9966 | 2.33 | 20.0 | 0.05 | 1.011 | - | ok |
| flare_spotter | 0.9979 | 0.85 | 19.7 | 0.05 | 1.001 | - | ok |
| sapper | 0.9771 | 1.72 | 19.2 | 0.05 | 0.977 | - | ok |
| coal_miners | 0.9874 | 1.95 | 26.8 | 0.25 | 1.003 | - | ok |
| iron_mantlet | 1.0136 | 1.25 | 36.9 | 0.07 | 1.01 | - | ok |
| dispatch_rider | 0.9891 | 1.05 | 20.1 | - | 0.996 | - | ok |
| bomb_bowler | 1.0023 | 2.33 | 30.4 | 0.05 | 1.001 | - | ok |
| trench_mortar | 1.0 | 0.92 | 31.6 | 0.05 | 1.005 | - | ok |
| steam_driller | 1.0102 | 1.19 | 26.8 | 0.12 | 1.005 | - | ok |
| bandmaster | 1.0001 | 0.69 | 39.5 | 0.05 | 1.016 | - | ok |
| clockwork_tinker | 1.0129 | 0.76 | 21.8 | 0.0 | 1.011 | - | ok |
| alpine_climber | 1.0 | 1.67 | 28.8 | 0.35 | 0.998 | - | ok |
| spark_scientist | 0.9911 | 4.04 | 18.6 | 0.0 | 0.994 | - | ok |
| steam_tractor | 1.0 | 0.03 | 21.2 | - | 1.0 | - | ok |
| armoured_car | 0.981 | 0.14 | 20.5 | - | 0.996 | - | ok |

- Clip contract against main-ipy06f 2ae287d (`S/faces/industrial_parity.txt`): every sheet and skin OK but the death
  puff and KO stars of four builds, whose `fx` scale follows the body's width: the lean Sapper -2.5%, the stocky Coal
  Miners, Iron Mantlet and Clockwork Tinker +1.2% to +2.9%. Damage spots the same; torso box drift up to 1.5 lu (the
  builds' girth), head point drift max 2.6 lu.
- `check_timing.mjs 2ae287d`: timing unchanged; `gen_unit_manifest.mjs --check`: up to date; `unitSheetPixels.gen.ts`
  regenerated; typecheck 0, lint 0, tests/integrity and src/visuals/test 65 files, 4026 passed, 1 skipped.
- Evidence: `S/faces/boards/deck_industrial_after.png`; battles (`faces-industrial.json`, seeds 81-83) and the Army
  screen before and after in `frames_ec/faces_ind_*` and `cards_ec/cards_industrial_*`, paired in `evidence/`.


### 5.5 REVIEW job 8: the complexion re-deal, re-rendered

REVIEW job 8 (review 98d2b50) passed Medieval and Bronze and sent Stone and Gunpowder back: the lid check had let the
other features follow complexion (section 3's intro has the rule and the moves). The orchestrator stopped the Modern
batch for it (20:44, after three cards) and set the order: Stone and Gunpowder first, as they gate the release, then
Medieval with the Alchemist's crown knot, the Iron Mantlet, then all of Modern. The plan deck boards went to the
orchestrator before the render (`S/faces/boards/deck_<age>_j8plan.png` against `deck_<age>_j8before.png`), and the
zoom and deck boards now centre every card on its own head (a 3D probe of the idle pose; the damage bundle's head
point is a rider's mount's). One batch renders the movers (`S/faces/tools/j8_batch.sh`); each age is committed once
checked, its heavy checks run on an export of the commit (`S/faces/tools/testtree.sh`), as the batch keeps installing
the next age into the worktree.

**Stone** (21:05-21:43): the Drum Shaman, the Pelt Rager, the Beast Caller and the Mammoth Matriarch with its Frost
skin, every sheet passing on the first pass.

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| drum_shaman | 1.0 | 0.22 | 19.9 | 0.05 | 1.002 | - | ok |
| pelt_rager | 1.0008 | 1.47 | 18.2 | 0.1 | 1.003 | - | ok |
| beast_caller | 1.0 | 1.75 | 18.8 | 0.0 | 1.003 | - | ok |
| mammoth_matriarch | 1.0 | 0.62 | 19.7 | 0.26 | 1.0 | - | ok |
| mammoth_matriarch@frost_matriarch | 1.0 | 0.53 | 19.7 | 0.26 | 1.0 | ok (IoU min 1.0) | ok |

- Clip contract against main-ipy06f 2ae287d (`S/faces/j8_stone_parity.txt`): every sheet OK; torso box drift 0.00 lu,
  head point drift max 3.2 lu (the kit's heads, as before). `check_timing.mjs 2ae287d`: timing unchanged;
  `gen_unit_manifest.mjs --check`: up to date; the heavy checks on the commit's export below.
- Evidence: `S/faces/boards/deck_stone_j8after.png` against `deck_stone_j8before.png`.

**Gunpowder** (21:43-22:41): the Powder Monkey, the Blunderbuss, the Coehorn Crew, the Wall Gunner, the Dragoon, the
Hussar and the Fusilier, then its Toy Soldier skin against its own shipped sheet (`S/faces/ref_toy`, as in 5.3); every
sheet passing on the first pass.

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| powder_monkey | 1.0111 | 2.2 | 21.9 | 0.0 | 0.989 | - | ok |
| blunderbuss | 1.0046 | 7.78 | 20.6 | 0.05 | 1.009 | - | ok |
| coehorn_crew | 1.0048 | 1.73 | 25.6 | 0.05 | 1.006 | - | ok |
| wall_gunner | 1.0053 | 8.55 | 20.2 | 0.05 | 1.012 | - | ok |
| dragoon | 1.0 | 1.93 | 19.7 | 0.14 | 1.001 | - | ok |
| hussar | 1.0 | 2.31 | 19.3 | 0.1 | 0.999 | - | ok |
| fusilier | 1.0006 | 8.31 | 18.8 | 0.05 | 1.005 | - | ok |
| fusilier@toy_soldier | 1.0064 | 1.97 | 18.0 | 0.05 | 1.005 | ok (IoU min 0.936) | ok |

- Clip contract against main-ipy06f 2ae287d (`S/faces/j8_gunpowder_parity.txt`): every sheet OK; torso box drift max
  1.0 lu (the builds, as in 5.3), head point drift max 1.3 lu. Timing unchanged; the manifest up to date; the heavy
  checks on the commit's export.
- Evidence: `S/faces/boards/deck_gunpowder_j8after.png` against `deck_gunpowder_j8before.png`; half-lidded or heavier
  eyes on 10 of the 20 faces (14 before).

**Medieval** (22:41-22:50): the Brigand, the Friar and the Alchemist (deep, her knot on the back of her crown, REVIEW
job 8 item 4); every sheet passing on the first pass. The Alchemist's sheet measures 1.016 x its shipped pixels with
the crown knot, inside the 2% rule: the orchestrator's 1.027 x exception was not needed (her ring of hair is gone).

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| brigand | 1.0 | 1.37 | 26.5 | 0.0 | 0.992 | - | ok |
| friar | 1.0081 | 1.55 | 26.9 | 0.1 | 1.001 | - | ok |
| alchemist | 1.0156 | 0.53 | 25.2 | 0.05 | 1.014 | - | ok |

- Clip contract against main-ipy06f 2ae287d (`S/faces/j8_medieval_parity.txt`): the Brigand and the Friar OK; the
  Alchemist's death puff and KO stars 2.2% and 1.0% larger (their scale follows the body's width in the death pose,
  which the crown knot widens: the class REVIEW accepted in the pilot). Torso box drift max 1.0 lu (her lean build, as
  before), head point drift max 3.5 lu. Timing unchanged; the manifest up to date; the heavy checks on the commit's
  export.
- Evidence: `S/faces/boards/deck_medieval_j8after.png` against `deck_medieval_j8before.png`.

**Industrial** (22:50-22:54): the Iron Mantlet (fair), passing on the first pass.

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| iron_mantlet | 1.0136 | 1.08 | 36.9 | 0.07 | 1.01 | - | ok |

- Clip contract against main-ipy06f 2ae287d (`S/faces/j8_industrial_parity.txt`): its death puff and KO stars 1.6%
  larger, as in 5.4 (the stocky build's width); torso box drift max 0.9 lu, head point drift max 0.8 lu. Timing
  unchanged; the manifest up to date; the heavy checks on the commit's export.
- Evidence: `S/faces/boards/deck_industrial_j8after.png` against `deck_industrial_j8before.png`.

### 5.6 Modern

The deck board went to the orchestrator before the render (`S/faces/boards/deck_modern_plan.png`, then with REVIEW
job 8's re-deal `deck_modern_j8plan.png`: the Sandbag Carrier porcelain, the Mortar Team rosy, the Commando deep). The
first batch (20:15) was stopped after three cards for the re-deal; the cards were rendered again in the re-deal batch
(22:54-00:12): 20 human cards and 5 skins, every sheet passing on the first pass. The Trench Raider is stocky above
the belt only: with stocky legs its Desert Raider skin (goggles, a neck cloth) fell to 17.8% team fill on one walk
frame.

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| trench_raider | 0.9907 | 1.22 | 18.6 | 0.05 | 1.009 | - | ok |
| trench_raider@desert_raider | 1.0017 | 1.49 | 18.3 | 0.05 | 1.016 | ok (IoU min 0.965) | ok |
| rifleman | 1.0 | 0.56 | 26.4 | 0.05 | 1.005 | - | ok |
| rifleman@arctic_rifleman | 1.0 | 0.73 | 26.2 | 0.05 | 1.005 | ok (IoU min 0.966) | ok |
| bazooka_trooper | 0.9968 | 0.32 | 18.7 | 0.05 | 1.008 | - | ok |
| radio_operator | 1.0002 | 0.97 | 23.7 | 0.05 | 0.997 | - | ok |
| commando | 0.9852 | 2.43 | 29.1 | 0.05 | 1.0 | - | ok |
| sandbag_carrier | 0.9949 | 0.94 | 19.6 | 0.05 | 1.017 | - | ok |
| smg_squad | 0.997 | 1.76 | 32.1 | 0.05 | 0.988 | - | ok |
| rifle_grenadier | 0.9942 | 0.32 | 18.0 | 0.05 | 1.014 | - | ok |
| mortar_team | 1.0 | 0.26 | 34.8 | 0.05 | 1.004 | - | ok |
| sticky_bomber | 0.9918 | 1.19 | 27.3 | 0.05 | 1.001 | - | ok |
| combat_medic | 0.9991 | 0.67 | 24.7 | 0.05 | 1.008 | - | ok |
| bulldog_sergeant | 1.0196 | 0.4 | 19.0 | 0.05 | 1.031 | - | ok |
| ghillie_sniper | 1.0132 | 1.01 | 21.5 | 0.0 | 0.998 | - | ok |
| tankette | 0.9987 | 0.27 | 22.8 | - | 0.996 | - | ok |
| tankette@tin_tankette | 1.0016 | 0.23 | 22.4 | - | 1.02 | ok (IoU min 0.968) | ok |
| gyrocopter | 1.0 | 0.29 | 18.6 | - | 0.999 | - | ok |
| gyrocopter@shark_mouth | 1.0 | 0.28 | 18.5 | - | 1.001 | ok (IoU min 0.998) | ok |
| behemoth_tank | 1.0 | 0.06 | 19.8 | - | 0.999 | - | ok |
| assault_gun | 1.0 | 0.27 | 25.8 | - | 0.997 | - | ok |
| dive_bomber | 1.0 | 0.09 | 21.2 | - | 0.992 | - | ok |
| bulldozer | 1.0 | 0.44 | 20.0 | - | 0.996 | - | ok |
| sky_fortress | 0.9948 | 0.04 | 37.8 | - | 0.988 | - | ok |
| sky_fortress@origami_fortress | 1.0014 | 0.1 | 39.3 | - | 0.952 | ok (IoU min 0.925) | ok |

- Clip contract against main-ipy06f 2ae287d (`S/faces/j8_modern_parity.txt`): every sheet and skin OK but the death
  puff and KO stars of three cards, whose `fx` scale follows the body's width in the death pose: the lean Commando
  -1.5%, the lean Ghillie Sniper -1.1%, and the Combat Medic +3.8% and +1.8% (a standard build; the round head's
  jowls widen the fallen silhouette). Damage spots the same; torso box drift max 1.5 lu (the builds), head point drift
  max 1.4 lu.
- `check_timing.mjs 2ae287d`: timing unchanged; `gen_unit_manifest.mjs --check`: up to date; the heavy checks on the
  commit's export.
- Evidence: `S/faces/boards/deck_modern_after.png` against `deck_modern_before.png`.

### 5.7 Future and Cosmic: the resting visor glyphs

Their humans wear closed helmets, so the variation is the visor's resting glyph (section 3.8): the deck boards went
to the orchestrator before the render (`S/faces/boards/deck_future_plan.png` and `deck_cosmic_plan.png`, each card
labelled with its glyph, against `deck_future_before.png` and `deck_cosmic_before.png`). One batch
(`S/faces/tools/fc_batch.sh`, 00:23-) rendered the 23 helmeted cards and three old nits the orchestrator handed over:
the Pulse Trooper's and the Ion Ranger's attack_b up-aimed variants (`attack_b_up45`, `attack_b_up70`, built like
their attack and attack_c variants, the shipped attack_b frames unchanged) and the Star Leviathan's fold lips one
value step darker (REVIEW nit A).

**Future** (00:23-00:59): 14 cards and 3 skins, every sheet passing on the first pass (the Photon Knight's Synthwave
and the Rail Gunner's Chrome Rail, close to the 2% rule against their units, inside it).

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| photon_knight | 1.0 | 0.02 | 20.2 | 0.15 | 1.0 | - | ok |
| photon_knight@synthwave | 1.0149 | 2.58 | 19.9 | 0.15 | 1.012 | ok (IoU min 0.981) | ok |
| rail_gunner | 1.0 | 0.15 | 20.3 | 0.05 | 1.0 | - | ok |
| rail_gunner@chrome_rail | 1.0046 | 0.15 | 19.9 | 0.05 | 1.026 | ok (IoU min 0.961) | ok |
| emp_saboteur | 1.0 | 0.0 | 20.9 | 0.28 | 1.0 | - | ok |
| android_pair | 1.0 | 0.06 | 18.8 | 0.3 | 1.0 | - | ok |
| barrier_trooper | 1.0 | 0.0 | 22.8 | 0.12 | 1.0 | - | ok |
| hover_bike | 0.9882 | 0.01 | 21.4 | - | 0.999 | - | ok |
| needle_gunner | 1.0 | 0.01 | 20.5 | 0.23 | 1.0 | - | ok |
| arc_lobber | 1.0 | 0.0 | 21.6 | 0.0 | 1.0 | - | ok |
| plasma_lancer | 1.0 | 0.02 | 24.3 | 0.12 | 1.0 | - | ok |
| overclock_engineer | 0.9996 | 0.01 | 23.9 | 0.05 | 0.999 | - | ok |
| holo_projector | 1.0 | 0.04 | 21.0 | 0.05 | 1.0 | - | ok |
| jetpack_trooper | 1.0 | 0.02 | 25.0 | - | 1.0 | - | ok |
| overload_android | 1.0 | 0.03 | 30.1 | 0.0 | 1.0 | - | ok |
| pulse_trooper | 0.9969 | 0.01 | 18.4 | 0.05 | 1.0 | - | ok |
| pulse_trooper@space_cadet | 1.0076 | 0.03 | 18.1 | 0.05 | 1.022 | ok (IoU min 0.971) | ok |

- Clip contract against main-ipy06f 2ae287d (`S/faces/fc_future_parity.txt`): every sheet OK but the Pulse Trooper and
  its Space Cadet skin, which differ only by the two new clips in the extras sheets (`attack_b_up45`, `attack_b_up70`:
  aimed 45.1 and 70.0 degrees at the release frame, their base's timing). Torso box drift max 2.8 lu, head point drift
  max 1.8 lu: the drift is the same on the Pulse Trooper, whose rig did not change, so it comes from the damage
  bundle's age (written 2026-11-11), not from the visors. `check_timing.mjs 2ae287d`: timing unchanged, aim data well
  formed on 828 clips (8 new aimed variants keep their base timing); the manifest regenerated for the new clips; the
  heavy checks on the commit's export.
- Evidence: `S/faces/boards/deck_future_after.png` against `deck_future_before.png`.

**Cosmic** (00:59-01:27): 10 cards, the Warp Stalker's Shadow Stalker skin (1.019 x its unit's pixels, inside the 2%
rule) and the Star Leviathan, every sheet passing on the first pass.

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| graviton_halberdier | 1.0 | 0.49 | 20.7 | 0.12 | 1.0 | - | ok |
| ion_ranger | 1.0008 | 1.36 | 25.7 | 0.05 | 1.0 | - | ok |
| starwarden | 1.0 | 0.36 | 18.5 | 0.1 | 1.0 | - | ok |
| warp_stalker | 1.0 | 1.46 | 19.6 | 0.0 | 0.999 | - | ok |
| warp_stalker@shadow_stalker | 1.0194 | 0.5 | 18.2 | 0.0 | 1.032 | ok (IoU min 0.959) | ok |
| crystal_guard | 1.0 | 0.23 | 24.3 | 0.0 | 1.0 | - | ok |
| void_skimmer | 1.0 | 0.44 | 18.8 | - | 1.0 | - | ok |
| nova_thrower | 1.0 | 0.64 | 19.3 | 0.0 | 1.0 | - | ok |
| star_mortar | 1.0 | 0.23 | 18.1 | 0.0 | 1.0 | - | ok |
| antimatter_rifler | 1.0 | 0.18 | 22.8 | 0.0 | 0.999 | - | ok |
| void_whisperer | 1.0 | 0.2 | 32.5 | 0.05 | 1.0 | - | ok |
| star_leviathan | 1.0 | 1.14 | 19.7 | - | 1.0 | - | ok |

- Clip contract against main-ipy06f 2ae287d (`S/faces/fc_cosmic_parity.txt`): every sheet OK but the Ion Ranger, which
  differs only by its two new clips (`attack_b_up45`, `attack_b_up70`); torso box drift max 1.3 lu, head point drift
  max 0.2 lu. Timing unchanged, aim data well formed on 832 clips; the manifest regenerated for the new clips; the
  heavy checks on the commit's export.
- The Star Leviathan's fold lips are a step darker (`#A87DD1` for `#B98AE6`): lilac lit hide over the crease rather
  than near-white streaks (`S/faces/boards/leviathan_fold_lips.png`, idle frame 0 before and after).
- Evidence: `S/faces/boards/deck_cosmic_after.png` against `deck_cosmic_before.png`.

## 6. Q5 (audit finding T-R1): the card stills as head-and-shoulders WebP

The orchestrator's decision (2026-12-22): RGBA WebP at 320 x 320 px (twice the largest card art, CardTile "lg" at
160 CSS px), the team layer as its own WebP, a dedicated portrait render at about 9 px/lu, and one head-and-shoulders
frame from the card's own head (riders and crews on their own heads); the bytes measured on a pilot age first; the
loader change (`src/visuals/adapters/atlasPortrait.ts`, `skinSheets.ts`, `manifest.units.ts`, with their tests)
made here.

**Why a render, not an export.** The old stills (`art/blender/gen_portraits.py`) were crops of the sheets' raw idle
frame at about 3.7 px/lu, quantized to 256-colour palette PNGs without dither: soft, banded at the card-tile size, and
cut at the frame edge on several cards (the audit's T-R1). The raw frames are deleted after each unit and are too
coarse for a 320 px head and shoulders anyway, so every card's still is rendered again on its own
(`art/blender/render_portraits.py`, README "Card stills"): the first idle frame of the rig as built, at twice the size,
outlined for that size and filtered down. The sheets, clips and damage bundles are not touched.

**The frame, the same rule on every card** (Q5 as first shipped; section 6.1 replaces it after REVIEW job 10). The head
is the card's person (a rider over its mount, a crew member over
the machine); a head-kit head is drawn at 9 px/lu with its skull's top 12% under the frame's top edge and its centre
45% from the left (room on the side the card faces); headwear may rise to 3% under the top edge and never past it, so
no hat is cut, the frame widening (a smaller head) only as far as that needs; helmets, beasts and machines are framed
the same way on their head's joint, the whole head inside the frame (a wolf's snout, a dragon's jaw), or on the head's
own parts when a long appendage (a trunk) would make that half again taller or wider. The exceptions, each in the
renderer's own tables with its reason, came from reading every card's still at full size next to its old one
(`S/faces/q5/_z_*.png`); 25 of the 203 stills use them:
- *a mount and its rider as one subject* (`BUST`, 7 with skins): the mount's own head and every rider's head
  share one frame, centred with 5% margins. The Mammoth Matriarch and the War Elephant: the beast's head alone came out
  at about 3 px/lu as a heap of trunk, tusk and knees with the dome cut (`S/faces/q5/_mammoth.png`), and a rider's head
  alone drops the card's subject. The Hussar, Grand Marshal and Cuirassier hold the sabre upright before the face in
  the idle pose: framed on the rider's head the blade cut the face in two (`S/faces/q5/_z_gp_old.png`); with the
  horse's head in the frame the salute reads, as it did on the old whole-unit stills;
- *the whole unit, centred, 5% margins* (18 with skins), where no face carries the card: a machine whose only
  face is a pair of sensor eyes (the Crab Mech, Drone Carrier, Particle Cannon, Repair Drone, Walker Mech, Star
  Fighter: two lights on a white blob, `S/faces/q5/_z_fut.png`); a crew that is a face at a window (the Armoured
  Train's driver read as a porthole, the Mothership's pilot dome as a glass blob); a crew whose face is hidden in the
  idle pose (the Scorpion's loader behind the bolt, the Rocket Cart's gunner behind his linstock, the Dive Bomber's and
  Sky Fortress's pilots down in the cockpit) or seen from behind inside a hull many times his size (the Land
  Dreadnought, `S/faces/q5/_z_mod.png`); and a card with no head showing in its idle pose (the Attack Drone).

**The pilot (Medieval, 26 cards with skins).** `S/faces/boards/q5_pilot_medieval.png` (before and after at lg 160 and
xs 64 CSS px, DPR 2). WebP quality 80 for the base and 70 for the team layer: at twice the card size q80 cannot be told
from q88 and costs 14% fewer bytes. Bytes: 557.6 KB as palette PNGs, 579.8 KB as WebP (+4%), projecting 4.24 MB of PNG
stills to about 4.4 MB.

**The roll-out (2026-12-23).** All 203 stills (168 units, 35 skins) are rendered by the rule above and installed, and
the 406 palette PNG stills are deleted (a fort's still stays PNG: `art/forts/<age>/<slug>.portrait.png`). By frame:
111 head-kit heads (28 at the full 9 px/lu, the rest widened for their headwear: median 7.8 px/lu), 55 other heads on
their joint, 12 on the head's own parts, 7 mount-and-rider busts and 18 whole units. Bytes, base and team layer
together (KB):

| Age | Stills | PNG before | WebP after | Change |
|---|---:|---:|---:|---:|
| Stone | 28 | 617.1 | 608.1 | -1% |
| Bronze | 24 | 520.1 | 528.9 | +2% |
| Medieval | 26 | 557.6 | 583.8 | +5% |
| Gunpowder | 25 | 569.8 | 613.2 | +8% |
| Industrial | 24 | 529.3 | 575.7 | +9% |
| Modern | 25 | 510.0 | 595.4 | +17% |
| Future | 27 | 547.0 | 663.2 | +21% |
| Cosmic | 24 | 495.1 | 521.7 | +5% |
| All | 203 | 4346.0 | 4690.0 | +7.9% |

+344 KB in all, inside the +0.7 MB the orchestrator allowed. Future and Modern grow most: their helmets' highlights,
visor glyphs and chrome carry more detail at 9 px/lu than the old 3.7 px/lu crops could hold.

**The loader.** `stillFiles(url)` in `src/visuals/adapters/atlasPortrait.ts` gives `<url>.webp` and `<url>_team.webp`
for a card still (`art/portraits/`) and keeps `.png` for a fort's; `gen_unit_manifest.mjs` sets a skin sheet's `still`
from its WebP pair (`skinSheets.ts`, `manifest.units.ts` documented to match). The tests follow: `atlasHd.test.ts`
checks both forms, and `unitSheets`, `skinSheetGen` and `openingBases` read the WebP stills. The change went in with
the first 181 stills in the WIP backup ce10b55 (the orchestrator's order after the container restart), not in a
commit of its own; `skinSheetGen.test.ts` still looked for PNG skin stills there, fixed in 616485f.

**Checks.** All 406 WebP files decode as 320 x 320 RGBA and every card has its pair. Evidence, old over new at lg and
xs: `S/faces/boards/q5_<age>.png` (eight ages); the 25 exceptions old beside new at full size:
`S/faces/boards/q5_exceptions_{a,b,c,d}.png`; contact sheets of the new stills: `S/faces/q5/_cs_<age>.png`. The Army
screen with the new stills at phone and desktop, DPR 2 (Gunpowder: the sabre riders' busts, the Rocket Cart whole;
Future: the eyed machines whole, the visor troopers): `S/faces/cards_ec/cards_{gunpowder,future}_{phone,desktop}_q5/`.
Heavy checks on the export of 279b3c4 (81be0b3 merged with main-ipy06f 7e94cd0): the regenerated pixel table and
manifests unchanged, typecheck 0, lint 0, vitest (tests/integrity and src/visuals/test) 66 of 67 files, 4037 passed,
1 skipped; the 67th, `hard-rules.test.ts`, hit its own 30 s limit on "no external requests" at load 40 on 4 cores and
passes alone (4 of 4, 13 s).

**Left for others.** `gen_portraits.py` stays, marked superseded. `art/blender/styles/realistic/render.py`
(`post_install`) still calls it, so a realistic-style install would write PNG stills the game no longer reads; that
style's owner moves it to `render_portraits.py` if it is ever installed. `ageborn_art/skins.py`'s docstring still names
`gen_portraits.py`.

### 6.1 REVIEW job 10 (S2): the card's identifier, not only its face (2026-12-23/24)

**The finding.** Head and shoulders made the battle tray and the Army rows hard to read on a phone: within an age the
troops share the army's coat and hat, so seven heads read as one, and the weapon and the silhouette that told them
apart on live's whole-unit crops were cut away (`S/review/j10/tray_live_after.jpg`). The Bronze Cannon's card showed a
gunner's head instead of the cannon.

**The tray, measured in a real battle** (`S/faces/tools/tray_measure.mjs`, DPR 2): the card art is 52.3 x 72.3 CSS
px at 844 x 390, 49.6 x 68.6 at 800 x 360 and 30.6 x 42.8 at 667 x 375; the portrait is a 72 px square bitmap shown
with `object-fit: cover` at 50% 30%, so the still's sides are cut to its middle 79%; the cost pill and the class badge
cover the card's top corners; names show at 844 x 390 only. (The 72 px bitmap is shown at 145 device px on DPR 2,
about 2x upscaled; asking for the size times devicePixelRatio is POLISH's, sent by the orchestrator.)

**The rule** (`art/blender/render_portraits.py`, README "Card stills"; no unit script changed), in three frames:
- *card*, a person (131 stills): a bust from the hat (4% under the top edge) to the waist (97%), the weapon or
  prop across the frame, the face large; the body (trunk, shoulders, elbows, hands) inside the middle 74% of the
  width; a weapon or prop widens the frame by up to 15%, never so far that the skull drops under a fifth of the frame,
  and draws it its way (a pike's head, a banner) as far as the head and the waist stay in;
- *mount*, a rider (12): the rider's bust with the mount's head and neck (the Amazon Rider, Elk Chieftain,
  Destrier Knight, Ursa Paladin, Hussar, Cuirassier, Dragoon and Grand Marshal, with skins);
- *whole* (60): machines, crews at their gun or mortar, vehicles, flyers, beasts and beasts that carry riders,
  inside 78% of the frame, a team flag or antenna free to leave it at the top (REVIEW's Walker Mech nit: its pennant had
  made the mech small).
A person is a head with a waist joint above it and arms hanging from it; a head without arms beside it (a wolf's, a
hydra's, a machine's eyes) frames the whole unit, as do the crews' head joints (`WHOLE_HEADS`) and the cards in
`WHOLE_CARDS`, each named with its reason in the renderer.

**Proof before install.** All 203 stills rendered into a trial folder (`S/faces/q6/all/`), then a squint board per
age: every card of the age in one row as the tray at 844 x 390 draws it (the age's plate, the 72 px portrait shown at
52 x 72 CSS px, the badges, no names), live's stills, today's Q5 and the new ones, in colour and in greyscale:
`S/faces/boards/squint/squint_<age>.png` (eight ages). In every age the new row reads like live's whole-unit crops,
sharper and with larger faces: each person shows the weapon or prop (the Fusilier's musket, the Bagpiper's pipes, the
Drummer Boy's drum, the Grenadier's bomb, the Field Surgeon's bag, the Phalangite's pike), the riders their mounts,
and beasts, crews and siege cards their silhouettes; checked one by one against live at full size where it was close
(`S/faces/q6/_z_*.png`). The orchestrator approved the rule on the Bronze board. One card changed after the boards:
the Legion's sheet is one legionary (the game draws four), who stood small as a whole unit; as a bust his scutum and
crest tell him from the Hoplite. Wide machines fill 79-82% of the width, so the tray's 79% window may shave a pixel
off a nose or a tail.

**Bytes** (base and team layer, KB):

| Age | Stills | PNG (live) | Q5 | New | Against live |
|---|---:|---:|---:|---:|---:|
| Stone | 28 | 617.1 | 608.1 | 670.5 | +9% |
| Bronze | 24 | 520.1 | 528.9 | 595.7 | +15% |
| Medieval | 26 | 557.6 | 583.8 | 651.0 | +17% |
| Gunpowder | 25 | 569.8 | 613.2 | 610.0 | +7% |
| Industrial | 24 | 529.3 | 575.7 | 588.4 | +11% |
| Modern | 25 | 510.0 | 595.4 | 596.4 | +17% |
| Future | 27 | 547.0 | 663.2 | 712.1 | +30% |
| Cosmic | 24 | 495.1 | 521.7 | 575.8 | +16% |
| All | 203 | 4346.0 | 4690.0 | 4999.8 | +15.0% |

+654 KB against live's PNG stills (+310 KB against Q5), inside the +0.7 MB allowed for the stills; a whole figure
with its weapon carries more edges than a face.

**Render.** A still needs the first idle frame only, so the renderer skips the aimed attack variants, and it renders
with 4 samples at twice the size (16 per still pixel; mean 1.4/255 from 12 on the Fusilier, half the time).

## 7. T-R4 (not decided): three sample General avatars from existing parts

The orchestrator's ask (2026-12-22): three sample avatars built only from parts that exist now (the head kit's face,
features, hair and beard; one troop's hat; one troop's top) at 150, 64 and 26 px, while POLISH makes the same three
looks as restyled vectors; REVIEW and the orchestrator pick a direction.

`S/faces/tools/avatar_samples.py` (scratch, not committed) builds a troop's rig with its head type replaced by the
look, hides its arms and props (an avatar is a head, a hat and a top), turns it three-quarters to the viewer (yaw -50;
the face kit lays its decals for the rig's own yaw), poses its first idle frame and frames head and shoulders, rendered
at 300 px with the portrait renderer's outlines and filtered down. The looks carry the creator's part ids for POLISH:

| Look | Troop (hat, top) | Face | Cloth |
|---|---|---|---|
| a_ranger | Carbineer (slouch hat, jacket) | Industrial lean: long nose, almond eyes, arched brows, smirk, ponytail, stubble; warm | brown |
| b_gunner | Trench Raider (Brodie helmet, field tunic) | Modern bruiser: grin, crop, short beard; brown | slate |
| c_piper | Javelineer (headband, tunic) | Bronze youth: arched brows, smile, bun, lashes; deep | violet |

Board: `S/faces/boards/tr4_samples.png` (each look at 150, 64 and 26 px, square and in a round chip crop); the
images in `S/faces/tr4/`. What it shows: the 3D route keeps the game's own sculpt, light and line, so a General sits
next to the troops without a style break, and the faces still read at 64 px; at 26 px only the hat, the skin and the
beard carry. Its limits: every part comes with its troop's shape (a cream piece of the Javelineer's kit shows beside the
Piper's cheek), the hair styles under a hat are the kit's few, and each look here is a render: a creator on this
route needs per-part layers rendered from the kit and composited at runtime (with their tints), which the vector
route has by construction.

## 8. Deep warm complexions (2026-12-24)

The orchestrator's ask (after REVIEW kept the avatar's own eight tones): the troops' head kit stopped at `deep`
#7E6151 (saturation 0.36, value 0.49) under the 38% cap, so no troop could have very deep, warm skin; at 38% deep
skin renders ashen. Three deeper, warmer complexions join `TONES` in `art/blender/ageborn_art/heads.py`, for the next
troop re-render (no card uses them yet; nothing is re-rendered):

| Tone | Hex | Saturation | Value |
|---|---|---:|---:|
| umber | #6B4736 | 0.50 | 0.42 |
| mahogany | #57362A | 0.52 | 0.34 |
| ebony | #45291E | 0.57 | 0.27 |

They continue the ramp's value steps under `deep` and reach past the avatar creator's old deepest (#4E2C1C, value
0.31). The kit follows them on the face: on a deep warm skin (`deep_warm`: over 0.38 saturation and under 0.45 value,
which no complexion used today meets) a rosy cheek or a drinker's nose mixes toward a rose of the skin's own value at
the skin's own saturation (`rosy`, public so a unit's own cheek colour can follow its complexion; the light rose
lifted deep skin into a pale patch), and the mouth is a deeper red (`mouth_col`) so it still reads darker than the
skin. Today's heads do not change.

**The colour rule.** They cannot ship under today's A11 rule: look.py clamps them to 38%, and even clamped their dark
outline, shadow and crease pixels push the rule to 10.9-16.3% on the Friar, the Pelt Rager and the Bulldog Sergeant
(limit 10; the existing tones 3.3-8.6%). `docs/requests/wp4-colour-rule-dark-warm-skin.md` asks for one exemption in
`sheet._rule_pct` and `look._clamp_sat`: dark warm browns (value under 0.50, hue 5-40 degrees, saturation up to 0.75:
deep skin, leather, wood, hair) are outside the rule. No team colour falls in it (the team orange keeps saturation
0.88). With it the deep warm tones measure 0.5-2.3% unclamped, and every existing tone drops to 0.3-1.2%.

**Board.** `S/faces/boards/tones.png`: the full ramp of eleven complexions on the Friar, the Pelt Rager and the Bulldog
Sergeant (card stills at 150 and 64 px), the three deep warm tones once as today's look pass renders them and once
with the exemption, each with its colour rule both ways (`S/faces/tools/tone_ramp.py`, `tone_board.py`; the numbers in
`S/faces/tones/final/*/ramp.json`).

## 9. The colour rule's dark-warm exemption, made, and who could take the deep complexions (2026-12-24)

The orchestrator approved `docs/requests/wp4-colour-rule-dark-warm-skin.md` as written, and FACES owns the change
(the art-tool track that owned `look.py` and `sheet.py` has finished).

**The change.** One test, `sheet.dark_warm` (HSV value under 0.50, hue 5-40 degrees, saturation at most 0.75), used by
`sheet._rule_pct` (the rule on the rendered RGBA frames), `look2d.rule_pct` (the rule on the shipped, encoded sheets;
it now calls `sheet._rule_pct` instead of keeping a copy) and `look._clamp_sat` (the 38% clamp of non-team colours).
DESIGN A11's colour rule sentence gains the request's words. The TypeScript gallery check (`src/visuals/checks.ts`,
for the code-drawn puppets and effects) keeps the old test, which is stricter, so nothing it passes can fail the new
rule.

**(a) No shipped troop's figure can rise.** `art/blender/tools/colour_rule_audit.py` measures every shipped unit and
skin sheet (1x, HD and extras: 812 sheets, 22,698 frames) under the rule before and after, frame by frame: no frame's
figure rose and no sheet crossed 10% (exit 0). The worst sheet was the Voltigeurs' extras at 9.29% and is now 7.85%;
the mean worst figure fell from 1.24% to 0.74%, the most on the Hoplite's HD sheet (6.5 points). It cannot go the
other way: the exemption only takes pixels out of the count.

**(b) Team readability at battle scale.** `S/faces/boards/team_deep_844x390.png` is the phone's battle at 844 x 390,
DPR 2 (1688 x 780 device px, 1.83 device px per lu, the HD sheets' line weights): one lane per deep complexion
(umber, mahogany, ebony), the Friar, the Pelt Rager and the Bulldog Sergeant in the blue team facing right and in the
orange team facing left, the team layer tinted as the game tints it. `team_deep_1x_crop.png` is the mahogany lane's
clash at 1:1 device pixels and `team_deep_3x_zoom.png` the front pair at 3x. The deep skin reads as dark brown
against the orange team's saturated cloth on every troop (the orange keeps saturation 0.88 at value 0.95, the skin
0.50-0.57 at 0.27-0.42).

**(c) For REVIEW: what a re-render of a shipped troop would now change.** `look._clamp_sat` leaves dark warm
leathers, woods and hairs unclamped that it used to pull down to 38% saturation, so a future re-render of an existing
troop may draw those browns warmer. Building every card with the clamp recorded (`S/faces/tools/clamp_audit.py`,
`S/faces/tones/clamp_audit.json`) finds 13 such colours on 31 of the 203 cards and skins:

| Colour | What it is | Saturation now kept (was 0.38) | Value | Cards |
|---|---|---:|---:|---|
| #7A4E36 | Industrial's red hair (`rigs_industrial.HAIR_RED`), the Alpine Climber's red beard | 0.56 | 0.48 | Harpoon Gunner, Bomb Bowler, Alpine Climber |
| #5A3F2C | the Longbowman's brown hair | 0.51 | 0.35 | Longbowman, its Greenwood Archer skin |
| #56412F | Stone's dark leather (belts, thongs), the Mammoth's rope | 0.45 | 0.34 | Bonker (and its Pumpkin Head skin), Drum Shaman, Mammoth Matriarch (and Frost), Spear Hunter, Hide Shield, Torch Runner, Bolas Thrower, Atlatl Thrower, Boulder Hurler, Herbalist, Pelt Rager, Rockfall Shaman, Elk Chieftain (and Aurora) |
| #453426 | that leather's far-side shade | 0.45 | 0.27 | Bonker (and Pumpkin Head), Spear Hunter, Hide Shield, Boulder Hurler, Pelt Rager |
| #2A2018 | the Hydra's and the Lindworm's pupils | 0.43 | 0.17 | Hydra, Lindworm, its Bone Wyrm skin |
| #7A5E48, #7A5F48, #7A604A, #7E5E4C, #6A5040, #6A5240, #6E5842, #5A4636 | leathers, woods, the kit's auburn hair, the Yeoman's beard, stitching | 0.39-0.41 | 0.35-0.49 | Bonker (and Pumpkin Head), Spear Hunter, Torch Runner, Atlatl Thrower, Rockfall Shaman, Pelt Rager, Harpoon Gunner, Kennel Master, Yeoman Archer, Beast Caller, Training Dummy, Tuskback (and Woolly), Mammoth Matriarch, Trench Raider's Desert Raider skin |

Only the first two rows are a visible step (0.51-0.56 against 0.38): the Industrial red hair and the Alpine Climber's
beard draw a truer auburn, and the Longbowman's hair a richer brown (an earlier note of mine called these "a richer
leather": they are hair). The rest move by 0.01-0.07.
Nothing changes until one of these cards is re-rendered.

**Proposal, not rendered: who takes the deep complexions.** Three cards in each human age move from the dark group
(tan, olive, brown, deep) to the three new tones, plus one light-to-dark move in Industrial:

| Age | Card | Type | Role | Now | Proposed |
|---|---|---|---|---|---|
| Stone | Spear Hunter | lean | anti-armour, rare | brown | ebony |
| Stone | Elk Chieftain | bruiser | heavy, legendary (the chief) | olive | mahogany |
| Stone | Bolas Thrower | round | ranged, common | tan | umber |
| Bronze | Hoplite | bruiser | infantry, common | olive | ebony |
| Bronze | Cretan Archer | lean | ranged, rare | brown | mahogany |
| Bronze | Standard Bearer | elder | support, rare | brown | umber |
| Medieval | Squire Pair | youth | infantry, common | brown | ebony |
| Medieval | Greatsword Knight | bruiser | heavy, common | brown | mahogany |
| Medieval | Friar | round | support, rare | tan | umber |
| Gunpowder | Highlander | round | infantry, common | olive | ebony |
| Gunpowder | Grand Marshal | elder | heavy, legendary (the commander) | deep | mahogany |
| Gunpowder | Hussar | lean | skirmisher, epic | tan | umber |
| Industrial | Spark Scientist | elder | support, epic | porcelain | ebony |
| Industrial | Harpoon Gunner | round | anti-armour, rare | olive | mahogany |
| Industrial | Bomb Bowler | lean | ranged, common | brown | umber |
| Modern | Smg Squad | youth | ranged, common | olive | ebony |
| Modern | Commando | lean | infantry, common | deep | mahogany |
| Modern | Behemoth Tank (its commander) | bruiser | siege heavy, legendary | brown | umber |

The reasoning:

- *A natural range in every age.* Each age now runs from porcelain to ebony, one card in each new tone, so its darkest
  faces are as deep as its lightest are fair. The light and dark shares hardly move: only Industrial's Spark
  Scientist crosses from light to dark, and Industrial was the age with the fewest dark faces (6 of 17, now 7).
- *No stereotypes.* Each new tone sits on every kind of head across the six ages (ebony: a lean, a bruiser, two
  youths, a round and an elder; mahogany and umber likewise), on every role (infantry, ranged, anti-armour, heavy,
  support, skirmisher, siege) and every rarity. Three are the age's leaders (the Elk Chieftain, the Grand Marshal,
  the Behemoth's commander), and the knight, the hussar and the scientist are among them, so deep skin is not tied to
  the rank and file, to brutes, to servants or to outlaws. For the same reason I left out the Powder Monkey (a child
  powder carrier), the Coal Miners (labourers), and the Brigand and the Corsair (outlaws) as the deepest faces. In
  Industrial every support and specialist face was light, so the Spark Scientist takes ebony.
- *No identity reduced to its skin.* Each card keeps its head type, features, hair, prop and pose; only the skin
  colour changes, and the kit's rosy marks and mouth follow it (section 8).
- *The checks hold.* The feature-by-complexion check of REVIEW job 8 (every feature value on three or more faces has
  a light and a dark face, its dark share within 25 points of the age's, clear of REVIEW's skew flag) passes in all
  six ages with the proposal (simulated on the plan rows).
- *Out of SIG-ART's way.* None of the eighteen is a unit SIG-ART edits (the Fusilier, Cuirassier, Wall Gunner,
  Voltigeurs, Carbineer, Steam Golem, Iron Mantlet, Sapper, Mammoth Matriarch).
- Future and Cosmic are left out: their faces are visors.

**What it touches.** 18 cards and 2 skins (the Elk Chieftain's Aurora, the Hoplite's Marble), each a full sheet set
(1x, HD, extras), its damage bundle and its card still. Stone's cards set their own skin colour (the Elk Chieftain also
its fixed far-side skin), the others their head spec's tone; the Friar and the Bolas Thrower also take their cheek
colour from the kit's `rosy` instead of the fixed light rose they carry now, which would read as a pale patch on a deep
skin. **Cost**, from the
roll-out's timings (4-6 minutes per unit's sheets at a moderate load, more with skins): about 1.5-2 hours of Blender
for the sheets, 20 minutes for the stills, 30 minutes for the checks (look pass, parity, timing, manifest) and 15 for
the export's tests: about 3 hours, longer if the machine is crowded. REVIEW judges the renders.

## 10. The deep complexions, rendered (2026-12-24)

The orchestrator approved section 9's cast as proposed; these are the renders, for REVIEW. Before is main-ipy06f
7dd9f03 (the shipped sheets and stills); after is `faces`.

**What changed.** The eighteen cards of section 9's table, and the Aurora Elk and Marble Hoplite skins with their units,
take umber, mahogany or ebony. Only the complexion changes: head type, features, hair, build, props, poses and clips
stay. The head kit follows a deep warm skin in two more places (on every other complexion the hexes are the same, so
nothing else changes):
- the open mouths (grit, yell, O, KO) take the resting mouth's deeper dark (`heads.mouth_col`); the face kit's
  #4A2424 has ebony's own value, so an attack's open mouth would have shown only its teeth;
- freckles keep the skin's own saturation (capped at 0.38 they would be grey specks).

**Ebony's light structure (the orchestrator's note on the first Medieval board).** On the first renders the Squire
Pair's ebony face went to one dark mass under the helmet, only the eye white showing. Ebony now keeps its depth but
gets the planes dark skin shows in light (`look.DEEP_SKIN`, for ebony and its shaded copies only, `heads.ebony`):
a warm key-side plane on the planes that face the light (cheeks, nose bridge, brow ridge: up to 1.7 x the value, 4
degrees warmer, laid over the occlusion so a helmet's shadow keeps it), a shadow band 45% of the way back to the fill,
40% of the darkening from the gradient, occlusion and cavity (a helmet's shadow no longer takes the face to black),
and a cool mauve bounce on the shadow side's grazing edges. The terminator, the jaw and the shadow side stay ebony,
so the complexion keeps its depth; the setting was chosen from three on the Squire Pair and the Hoplite
(`S/faces/cx/var_squire.png`, `var_hoplite.png`). A
closed mouth on ebony is a warm rose-brown line 0.10 lighter than the skin (`heads.lip_col`: the skin's own
saturation, a little redder; never a pale or pink lip); open mouths keep their dark inside. Mahogany, umber and every
other complexion render as before. The six ebony cards were rendered again with it.

Four units draw part of the face themselves: the Spear Hunter's own mouth now takes `heads.lip_col` and his open mouths `heads.mouth_col`,
the Friar's and the Bolas Thrower's cheeks are `heads.rosy(SKIN, 0.3)` (they were fixed light roses), and the Elk
Chieftain's far arm and leg are 0.83 of his skin (as #A3826A was of #C49C80).

**Hair stays as approved.** Four cards keep light or red hair on deep skin: the Squire Pair (flax), the Highlander (a
ginger-brown beard), the Harpoon Gunner and the Bomb Bowler (Industrial's red). I rendered dark-hair alternates of
the four (`S/faces/cx/alt_cmp_a.png`, `alt_cmp_b.png`): black hair merges into ebony and mahogany skin (the
Highlander loses his beard, the Squire his mop), while the approved hair keeps each face's structure, so the approved
hair stays. A side effect of section 9's clamp change shows on two of them: the Industrial red hair now renders at its
own saturation (0.56, it was clamped to 0.38), a truer auburn; the Spear Hunter's, the Bolas Thrower's and the Elk
Chieftain's dark leather (#56412F) move from 0.38 to 0.45.

**The clip contract is untouched.** Every re-render changed only PNG and WebP files: the sheets' JSON (clips, frame
names, durations, impact and hold steps, anchors, aim data, feet, scale, source sizes), the damage bundles and the
stills' team layers are byte for byte the shipped ones, so drop 1's pose clips are as installed. The parity check
(`S/faces/tools/faces_parity.py 7dd9f03`, every sheet of the eighteen cards and two skins) reports every per-frame
anchor within 0.00 lu and the damage bundle's head and torso drift 0.00 lu.

**Render checks, every sheet** (the look pass against the shipped sheets, `AGEBORN_LOOK_REF=7dd9f03`; the colour rule
here on the rendered RGBA frames):

| Sheet | HD px vs shipped | Colour rule worst % | Team fill min % | Drift lu | Silhouette mean | Skin parity | Result |
|---|---|---|---|---|---|---|---|
| spear_hunter | 1.0 | 1.12 | 18.5 | 0.08 | 1.0 | - | ok |
| elk_chieftain | 1.0 | 0.36 | 18.1 | 0.33 | 1.0 | - | ok |
| elk_chieftain@aurora_elk | 0.9925 | 0.36 | 18.2 | 0.33 | 0.989 | ok (IoU min 0.963) | ok |
| bolas_thrower | 1.0 | 1.23 | 18.5 | 0.08 | 1.0 | - | ok |
| hoplite | 1.0 | 3.2 | 31.1 | 0.12 | 1.0 | - | ok |
| hoplite@marble_hoplite | 1.0 | 0.18 | 31.1 | 0.12 | 1.001 | ok (IoU min 0.999) | ok |
| cretan_archer | 1.0 | 1.01 | 24.3 | 0.0 | 1.0 | - | ok |
| standard_bearer | 1.0 | 0.98 | 20.1 | 0.25 | 1.0 | - | ok |
| squire_pair | 1.0 | 1.04 | 24.7 | 0.0 | 1.0 | - | ok |
| greatsword_knight | 1.0 | 2.88 | 18.2 | 0.2 | 1.0 | - | ok |
| friar | 1.0 | 1.26 | 26.9 | 0.1 | 1.0 | - | ok |
| highlander | 1.0 | 6.42 | 27.0 | 0.08 | 1.0 | - | ok |
| grand_marshal | 1.0 | 2.07 | 19.2 | 0.23 | 1.0 | - | ok |
| hussar | 1.0 | 2.11 | 19.3 | 0.1 | 1.0 | - | ok |
| spark_scientist | 1.0 | 1.84 | 18.6 | 0.0 | 1.0 | - | ok |
| harpoon_gunner | 1.0 | 1.64 | 20.0 | 0.05 | 1.0 | - | ok |
| bomb_bowler | 1.0 | 2.6 | 30.4 | 0.05 | 1.0 | - | ok |
| smg_squad | 1.0 | 3.29 | 32.1 | 0.05 | 1.0 | - | ok |
| commando | 1.0 | 1.64 | 29.1 | 0.05 | 1.0 | - | ok |
| behemoth_tank | 1.0 | 0.05 | 19.8 | - | 1.0 | - | ok |

**The colour rule on the shipped sheets** (the encoded 1x, HD and extras; worst sheet per card;
`S/faces/tools/cx_rule_cmp.py`): the shipped sheet under the rule it shipped under, the re-rendered sheet under today's rule, and the
re-rendered sheet under the old rule. The worst re-rendered sheet is 4.53% (the Highlander's 1x extras) against the
limit of 10%; without the dark-warm exemption the deep skins would measure up to 37%, so the exemption is what lets
them ship.

| Card | Shipped, old rule | Re-rendered, today's rule | Re-rendered, old rule |
|---|---:|---:|---:|
| Spear Hunter | 0.67 | 0.61 | 16.82 |
| Elk Chieftain | 0.05 | 0.06 | 7.82 |
| Elk Chieftain (Aurora Elk) | 0.07 | 0.06 | 12.92 |
| Bolas Thrower | 0.79 | 0.35 | 33.09 |
| Hoplite | 8.90 | 3.53 | 16.41 |
| Hoplite (Marble Hoplite) | 0.18 | 0.18 | 0.18 |
| Cretan Archer | 3.99 | 1.58 | 36.98 |
| Standard Bearer | 1.74 | 0.78 | 16.00 |
| Squire Pair | 0.31 | 0.12 | 4.43 |
| Greatsword Knight | 4.07 | 2.29 | 14.86 |
| Friar | 0.68 | 0.97 | 29.38 |
| Highlander | 6.70 | 4.53 | 14.33 |
| Grand Marshal | 2.79 | 1.97 | 4.62 |
| Hussar | 1.90 | 1.74 | 4.70 |
| Spark Scientist | 1.91 | 0.68 | 13.25 |
| Harpoon Gunner | 2.52 | 1.09 | 19.80 |
| Bomb Bowler | 1.65 | 1.63 | 30.09 |
| SMG Squad | 0.49 | 0.20 | 11.90 |
| Commando | 0.62 | 0.23 | 30.83 |
| Behemoth Tank | 0.00 | 0.00 | 0.27 |

**Budgets.** Every HD sheet keeps the shipped pixel count (1.0 x; the Aurora Elk 0.99 x its unit's sheet), so the
sheet and texture budgets are unchanged (`unitSheetPixels.gen.ts` and the manifests regenerate identical). Bytes: the
sheets of the 18 cards and 2 skins are 24,675 KB against 24,813 KB shipped (-0.6%), their card stills 506 KB against
510 KB (-0.6%): deep skin packs a little smaller.

**Boards** (before: main-ipy06f 7dd9f03; after: `faces`), one per age, each with the battle on the phone at 844 x 390
at 1:1 device pixels (the same seed and spawns captured on both trees: the age's three cards on both sides with two
neighbours), every card at game scale in blue and in orange, the faces up close (the HD sheet at 2x, and the phone's
1x crop beside the helmet's or hat's shadow with the same crop at 3x), and the card stills at 160 px and at the battle
tray's size: `S/faces/boards/cx_stone.png`, `cx_bronze.png`, `cx_medieval.png`, `cx_gunpowder.png`,
`cx_industrial.png`, `cx_modern.png`. `S/faces/boards/cx_ebony_structure.png` sets the first ebony renders of the
Squire Pair, the Hoplite, the Spear Hunter and the Highlander beside the renders with ebony's light structure.

**Tests** on the final commit (an export of it, `S/faces/tools/testtree.sh`): the sheet pixels and the manifests
regenerate unchanged; typecheck and lint pass; the integrity and visuals tests pass (68 files, 4,082 tests).

**REVIEW round 1 (review 09389a0).** Seventeen cards and both skins pass. The Squire Pair's ebony face is a FIX: under
the brim at 1x it read as a dark band whose only light features were the eye white and, on the attack, the pink
mouth, the white-eyes-and-mouth caricature read, which must not ship. Its sheets, still and tone are back to the
shipped brown (7dd9f03) while the follow-up (the Friar takes ebony, the Squire Pair umber) is made.

## 11. REVIEW round 2: the Friar takes ebony, the Squire Pair umber (2026-12-25)

REVIEW's preferred fix for the Squire Pair (review 09389a0): two re-renders, so Medieval keeps one card per tone.
- **The Friar takes ebony.** His open, bald, round face shows ebony's warm planes fully (`look.DEEP_SKIN`): the key
  plane on the crown, the cheeks and the bulb nose, the cooler shade under the jaw, the rose-brown smile line. His
  shut, happy eyes are dark arcs on the lit lids.
- **The Squire Pair takes umber** (it was brown as shipped, and ebony in round 1). Umber has no structure pass; under
  the brim it keeps the readable face the brown one had, a step deeper.
- **The eye whites (REVIEW's optional note).** On the open deep faces the near-white sclera was the strongest contrast
  at 1x, most on the SMG Squad. `heads.EYE_WARM` (#D6CBBC, a warm off-white 14% darker than the kit's #FAF6EE) is
  the eye white on umber, mahogany and ebony for a card that opts in (`eye_warm=True`). For REVIEW to see it, three
  cards take it now: the Friar, the Squire Pair and the SMG Squad. The other fifteen keep the kit's white until
  REVIEW and the orchestrator decide (a re-render of about 1.5-2 hours).
- Hair stays as approved on all four light- and red-haired cards (REVIEW agrees).

The faces branch first merged main-ipy06f e05d1e4 (d5d44be): SIG-ART's 8bb7331 had moved the drop-only pose frames
of the installed extras into `<slug>.sig<N>.x` sheets, and three of the re-rendered cards (the Spear Hunter, the
Hoplite and the Marble Hoplite) were refiled with `art/blender/split_pose_sheets.py`: their `.x` and `.sig1.x` JSON
are byte-identical to 8bb7331's and the PNGs carry the new complexion; every other card was filed already
(`split_pose_sheets.py --check`). The portrait previews were re-packed (`pack_portrait_previews.py`).

**Checks.** The three cards pass the look pass (HD pixels 1.0 x the shipped sheets; colour rule on the RGBA frames
1.07% (Friar), 1.06% (Squire Pair), 3.3% (SMG Squad); team fill at least 24.7%); the clip-contract parity against
d5d44be is OK on all three (only PNGs and WebPs changed); `split_pose_sheets.py --check` finds them filed. The
portrait previews are re-packed. Tests on the commit's export: the sheet pixels and manifests regenerate unchanged;
typecheck and lint pass; integrity and visuals (75 files, 4,141 tests) pass.

**Boards** (before: round 1, faces d5d44be; after: round 2): `S/faces/boards/cx2_medieval.png` (the Friar, the Squire
Pair, and the Greatsword Knight unchanged beside them) and `cx2_modern.png` (the SMG Squad's warm eye white, the
Commando unchanged beside it): the phone battle at 1:1 from the same seed and spawns on both trees, every card at game
scale in both teams, the faces at 2x and the phone's 1x crop beside the hood's or helmet's shadow (and at 3x), and the
stills. `cx2_vs_shipped.png` sets the three against the shipped cards (main-ipy06f 7dd9f03).

## 12. The warm eye white is the kit default on deep faces (2026-12-25)

REVIEW asked that `heads.EYE_WARM` (#D6CBBC, a warm off-white about 15% darker than the kit's #FAF6EE) be the eye
white of every umber, mahogany and ebony face and of no lighter one (cream looks dingy on a light face), so two deep
faces side by side never show two different whites. `heads.eye_col(skin)` now gives EYE_WARM by tone
(`heads.deep_warm`: HSV saturation over 0.38 and value under 0.45, the three deep complexions and their shaded
copies) and EYE on every other complexion; the per-card `eye_warm` opt-in is gone. Light faces render as before; the
Friar, the Squire Pair and the SMG Squad already have it.

**Every card and skin with a deep face** (from the unit scripts: each head spec's tone, every unit's own skin colour,
and every cosmetic skin's palette; no other unit or skin has a face in these tones, and no skin turns a light face
deep):

| Age | Card | Complexion | Rarity | Eye white on its installed sheets | Re-rendered by |
|---|---|---|---|---|---|
| Stone | Spear Hunter | ebony | Rare, starter | kit white | MOTION-LIB batch 1 (Stone already pushed: again) |
| Stone | Bolas Thrower | umber | Common | kit white | MOTION-LIB batch 1 (Stone already pushed: again) |
| Stone | Elk Chieftain, and its Aurora Elk skin | mahogany | Legendary | kit white | FACES |
| Bronze | Hoplite (its Marble Hoplite skin is marble: no change) | ebony | Common, starter | kit white | MOTION-LIB batch 1 |
| Bronze | Cretan Archer | mahogany | Rare | kit white | FACES |
| Bronze | Standard Bearer | umber | Rare | kit white | FACES |
| Medieval | Friar | ebony | Rare | warm (round 2) | none needed |
| Medieval | Greatsword Knight | mahogany | Common | kit white | MOTION-LIB batch 1 |
| Medieval | Squire Pair | umber | Common | warm (round 2) | none needed |
| Gunpowder | Highlander | ebony | Common | kit white | MOTION-LIB batch 1 |
| Gunpowder | Grand Marshal | mahogany | Legendary | kit white | FACES |
| Gunpowder | Hussar | umber | Epic | kit white | FACES |
| Industrial | Spark Scientist | ebony | Epic | kit white | FACES |
| Industrial | Harpoon Gunner | mahogany | Rare, starter | kit white | MOTION-LIB batch 1 |
| Industrial | Bomb Bowler | umber | Common | kit white | MOTION-LIB batch 1 |
| Modern | SMG Squad | ebony | Common | warm (round 2) | none needed |
| Modern | Commando | mahogany | Common | kit white | MOTION-LIB batch 1 |
| Modern | Behemoth Tank (its commander) | umber | Legendary | kit white | FACES |

Future and Cosmic faces are visors. MOTION-LIB batch 1 is every age's starters and Commons
(`docs/reports/cloud-motion-lib.md` on `motion-lib`); FACES re-renders the seven cards and one skin outside it.

**FACES' re-renders (2026-12-25).** The seven deep cards outside MOTION-LIB batch 1 and the Aurora Elk skin are
rendered with the warm eye white: the Elk Chieftain (and Aurora Elk), the Cretan Archer, the Standard Bearer, the
Grand Marshal, the Hussar, the Spark Scientist and the Behemoth Tank. Every sheet passes the look pass against
main-ipy06f 3ff732a (HD pixels 1.0 x, the Aurora Elk 0.99 x its unit's sheet; colour rule on the RGBA frames at most
2.1%; team fill at least 18.1%); the clip-contract parity against 3ff732a is OK on all eight (only PNGs and WebPs
changed); the portrait previews are re-packed (`pack_portrait_previews.py --check` passes). Tests on the commit's
export: the sheet pixels and manifests regenerate unchanged; typecheck and lint pass; integrity and visuals (76
files, 4,146 tests) pass. Boards (before: main-ipy06f 3ff732a; after: faces-eyes), each card at game scale in both
teams, the faces at 2x and the phone's 1x crop (and at 3x), the stills: `S/faces/boards/cx3_stone.png`,
`cx3_bronze.png`, `cx3_gunpowder.png`, `cx3_industrial.png`, `cx3_modern.png`; and `cx3_side_by_side.png`, deep faces of
the three tones together (the Friar, the Spark Scientist and the SMG Squad in ebony, the Squire Pair and the Hussar in
umber, the Cretan Archer in mahogany), one eye white.
