# Track FACES: head types and variation inside every age (queue item 55, finding T-R2)

Branch `faces` in `S/wt-faces` (from `main-ipy06f` bf70e26). Brief: `docs/art-round/faces-1.md`. Evidence images live in
`S/faces/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`) and are not committed.

## State (for a restart)

- Task 1 (the head kit, the plan, the board): done. Kit `art/blender/ageborn_art/heads.py`; board tool
  `S/faces/tools/head_board.py`. Boards: `S/faces/boards/types_all_v7.png` (six ages x five sculpts: close-up, card
  scale 3.2 px/lu, game scale 1.83 px/lu), `S/faces/boards/lineup_med_v3.png` (the 17 Medieval human cards before and
  after, from preview renders, nothing installed), `S/faces/boards/before_portraits_all.png` (the problem). Sent to the
  orchestrator; the pilot waits for its OK.
- Task 2 (the Medieval pilot): all 17 Medieval human cards are converted in code (`units/<card>.py`: a `HEAD_TYPE`,
  a `BUILD`, one `H.head` call, `H.apply_build` before the damage spots) and preview clean; not rendered or installed.
- Tasks 3 and 4: not started. Stone's hand-built heads (the Bonker) will use the kit's sculpt and keep their own hair
  and brows.
- Tools in `S/faces/tools/`: `head_board.py`, `previews.sh` (preview strips of converted units), `lineup.py` (an age's
  heads before over after at card and game scale), `compare_prev.py`, `sheet_heads.py`, `portrait_board.py`,
  `faces_parity.py` (the clip contract of re-rendered sheets against a git ref, plus the damage bundle's drift),
  `S/faces/faces-medieval.json` (the pilot's capture scenarios, stills of the W2 Medieval battles).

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
move it: `H.pin_head(rig, (x, z))` pins it to the point on the head joint that projected, at rest, onto the shipped
head's box centre (measured in the shipped tree by `S/faces/tools/head_pins.py`). The parity proof reports the drift.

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
narrower chest), plus `heavy` (a belly) where the card is written that way. A build changes the body's girth only,
symmetrically about the torso's centre, so reach, the lunge proxy and the weapon anchors stay; the team share and
the pixel budget are checked per unit.

## 3. The plan: every human card, its head type, build and expression

Each card's row names what sets it apart inside its type, so no two cards of one age read alike. Complexions spread
in value within each age. (Future and Cosmic: section 3.8.)

### 3.1 Stone

| Card | Type | Features | Build | Expression |
|---|---|---|---|---|
| Bonker (starter) | bruiser | wild dark hair, short beard, angry unibrow, boxer nose, tan | stocky | angry frown |
| Pebbler (starter) | youth | auburn topknot, freckles, gap-tooth grin, button nose, fair | lean | cheeky grin |
| Spear Hunter | lean | long straight nose, black swept mane, squint, deep complexion | lean | cool, grim |
| Drum Shaman | elder | long grey beard (his own), hooked nose, bushy white brows, heavy lids, brown | lean (hunched) | grim frown |
| Hide Shield | bruiser | clean heavy lantern jaw, long dark mane, a scar over the brow, small eyes, olive | stocky | stern |
| Torch Runner | youth | pointed chin, snub nose, wild hair, soot smudges, wide eyes, warm | lean | big grin |
| Bolas Thrower | round | round jowly face, long braid, small smiling eyes, tan | stocky (squat) | content smile |
| Atlatl Thrower | lean | hooked nose, grey-streaked topknot, crow's feet, squint, brown | lean | calm |
| Boulder Hurler | bruiser | bald crown, bristly stubble beard, tiny head, broad boxer nose, olive | heavy (huge shoulders) | strain, grit |
| Herbalist | round | plump old woman, grey bun, gap-tooth smile, rosy cheeks, crow's feet, warm | heavy | kind smile |
| Pelt Rager | round | bristling full beard, wide wild eyes, big bulb nose, tan | heavy | manic grin |
| Beast Caller | lean | pointed chin, hooked nose, sly lidded eyes, thin arched brows, olive | lean (hunched) | sly smirk |
| Rockfall Shaman | elder | long white beard, bulb nose, kind lidded eyes, round face (jowl jaw), brown | heavy | kind smile |
| Elk Chieftain (rider) | bruiser | braided grey-streaked beard, jut jaw, proud lidded eyes, tan | stocky | proud smirk |
| Mammoth Matriarch (two riders) | youth | two cave kids: one mop and freckles, one topknot | - | open, shouting |

### 3.2 Bronze

| Card | Type | Features | Build | Expression |
|---|---|---|---|---|
| Hoplite (starter) | bruiser | curly black full beard, boxer nose, olive | stocky | angry |
| Javelineer (starter) | youth | curly mop, button nose, wide eager eyes, tan | lean | eager open |
| Phalangite | lean | long straight Greek nose, black goatee, squint, olive | standard | stern |
| Standard Bearer | elder | grey bushy moustache, hooked nose, crow's feet, warm | standard | proud |
| Shield Bearer | round | short beard, jowls, bulb nose, tan | stocky | worried-stern |
| Thracian Raider | lean | hooked nose, droopy moustache, sly lids, porcelain-fair (a northerner) | lean | sly smirk |
| Rhodian Slingers | youth | snub nose, freckles, curly crop, brown | lean | open, shouting |
| Discus Thrower | bruiser | clean square jaw (an athlete), short curls, confident lids, warm | stocky | smirk |
| Cretan Archer | lean | pointed chin, goatee, long nose, squint, tan | lean | focused grim |
| Belly Bowman | round | full beard, bulb nose, jowls, olive | heavy | content |
| Aulos Piper | round | puffed cheeks under the phorbeia, rosy, dreamy lids, curly hair, warm | standard | (the band) |
| Amazon Rider | lean | straight nose, pointed chin, fierce lids, long braid (hers), tan | lean | fierce |
| Legion (squad, drop 1) | bruiser | stubble, square jaw, olive (the four legionaries share one head: they are one squad) | stocky | grim |
| War Chariot driver | lean | short beard, long nose, olive | - | grim |
| Scorpion crewman | round | stubble, bulb nose, warm | - | squint |
| Tragic Chorus | - | the mask is the face (unchanged) | - | - |

### 3.3 Medieval (the pilot)

Complexions are spread across the cards independently of role, side or villainy (the outlaw is fair, the champion
brown). Women: the Herald and the Alchemist (section 3.7).

| Card | Type | Features | Eyes | Complexion | Build | Expression |
|---|---|---|---|---|---|---|
| Footman (starter) | bruiser | bushy brown moustache, stubble, square jaw, broken nose | beady dark dots under an angry lid | fair | stocky | determined |
| Longbowman (starter) | lean | goatee, long nose | a narrow squint, small pupils looking forward and up (aiming) | warm | lean | focused |
| Friar | round | tonsure, clean-shaven, rosy bulb nose, rosy cheeks | shut happy arcs, brows raised | rosy | heavy | jolly |
| Pikeman | elder (a veteran) | short grey beard, square jaw, hooked nose, bushy grey brows | drooping sad lids, looking down | tan | stocky | weary frown |
| Squire Pair | youth | mop under a too-big pot helmet, jug ears, freckles, button nose | big eyes with big pupils, looking up, worried brows | porcelain | lean | eager smile |
| Flailman | round (a brawler) | black full beard and moustache, rosy bulb nose | a smug crescent squint under an angry brow | olive | heavy | toothy grin |
| Brigand | lean (a rogue) | big hooked nose over the kerchief | sly heavy lids, glancing back | fair | lean | sly (masked) |
| Crossbowman | round (stolid) | stubble, broad flat nose, jowls | heavy bored lids under a flat brow | brown | stocky | stolid |
| Greatsword Knight | bruiser (an old champion) | lantern jaw out of the armet, grey waxed handlebar moustache, crow's feet | confident half-lids, looking forward | brown | stocky | smirk |
| Yeoman Archer | lean (weathered) | short brown beard, plain broad nose, crow's feet | calm lids | tan | lean | calm |
| Warhammer Sergeant | bruiser (at his heaviest) | grey-brown walrus moustache, chin scar, big chin, heavy ridge | beady, a hard angry lid, looking down | warm | stocky | scowl |
| Herald (a woman) | youth | pointed chin, snub nose, neat fringe and a bun under the beret, rosy cheeks | proud lids, nose in the air (looking up), a lash line | olive | lean | proud smirk |
| Kennel Master | round | his own bushy auburn beard, rosy bulb nose, bushy brows | wide open in a shout | warm | heavy | gruff shout |
| Alchemist (a woman) | elder | grey hair in a bun, goggles, big hooked nose, wild brows, no beard | wide manic eyes, tiny pupils, a lash line | porcelain | lean | manic grin |
| Battering Ram crewman | bruiser | stubble, boxer nose | beady | fair | - | grim |
| Mangonel crewman | round | bushy moustache | smiling crescents | fair | - | open |
| Siege Belfry archers | youth / lean | one young, one long-nosed | big / squint | fair | - | grim |
| Destrier Knight, Ursa Paladin | - | a great helm, a bear: no human face shows (unchanged) | - | - | - | - |

### 3.4 Gunpowder

| Card | Type | Features | Build | Expression |
|---|---|---|---|---|
| Corsair (starter) | bruiser | black full beard and moustache, eyepatch (his own), hooked nose, tan | stocky | grin |
| Fusilier (starter) | lean | long nose, clean-shaven, a queue, squint, fair | standard | focused |
| Field Surgeon | round | grey mutton chops, bulb nose, spectacles (his own), rosy | heavy | kind smile |
| Grenadier | bruiser | waxed handlebar moustache, square jaw, angry, rosy | stocky | angry |
| Highlander | round | ginger full beard, bushy ginger brows, jut chin, fair | stocky | battle shout |
| Powder Monkey | youth | freckles, gap-tooth grin, jug ears, button nose, warm | lean | cheeky grin |
| Voltigeurs | lean | pointed nose, sharp chin, sly lids, olive | lean | smirk |
| Blunderbuss | round | walrus moustache, red bulb nose, jowls, rosy | heavy | grumpy frown |
| Coehorn Crew | bruiser / youth | gunner: stubble, boxer nose; mate: a boy | - | grit / open |
| Wall Gunner | elder | grey droopy moustache, square jaw, heavy lids, warm | stocky | grim |
| Drummer Boy | youth | round cheeks, button nose, wide earnest eyes, porcelain | lean | earnest open |
| Bagpiper | round | bushy moustache, puffed rosy cheeks, ginger, fair | stocky | puffing |
| Mesmerist | lean | curled handlebar moustache, pointed goatee, hypnotic heavy lids, pointed nose, porcelain | lean | smirk |
| Cuirassier (rider) | bruiser | stubble, broad nose, olive | stocky | grim |
| Dragoon (rider) | lean | short beard, long nose, tan | standard | stern |
| Hussar (rider) | lean | dashing handlebar moustache, arched brows, fair | lean | proud smirk |
| Grand Marshal (rider) | elder | grand white side-whiskers, hooked nose, proud heavy lids, rosy | heavy | proud |
| Balloon Admiral | round | white chops, bulb nose | - | jolly |
| Bronze Cannon, Rocket Cart gunners | bruiser / youth | stubble; a boy | - | grim / open |

### 3.5 Industrial

| Card | Type | Features | Build | Expression |
|---|---|---|---|---|
| Riveter (starter) | bruiser | ginger walrus moustache and chops, square jaw, rosy | stocky | grin |
| Carbineer (starter) | lean | stubble, long face, squint, tan | lean | grim |
| Harpoon Gunner | round | full sailor's beard, bulb nose, goggles (his own), olive | stocky | content |
| Flare Spotter | lean | tidy moustache, long nose, lids, fair | lean | alert |
| Sapper | youth | wide eyes, soot, snub nose, warm | lean | nervous open |
| Coal Miners | youth | soot smudges, button nose, big eyes, stocky | stocky | grin |
| Iron Mantlet | bruiser | stubble, boxer nose, small eyes, brown | stocky | grim |
| Dispatch Rider | lean | pointed nose, grin, goggles (his own), porcelain | lean | grin |
| Bomb Bowler | lean | long chin, smirk, cap, tan | lean | smirk |
| Trench Mortar | bruiser / youth | gunner and mate | - | - |
| Steam Driller | bruiser | short dark beard, square jaw, olive | stocky | grit |
| Bandmaster | round | waxed black handlebar moustache, jowls, proud lids, rosy | heavy | proud |
| Clockwork Tinker | elder | white walrus moustache, wild white hair, spectacles (his own), round face, fair | heavy | kind |
| Alpine Climber | lean | red-brown (auburn) full beard, long nose, crow's feet, warm | lean | calm |
| Spark Scientist | elder | wild white hair, wide manic eyes, clean-shaven, pointed nose, porcelain | lean | manic grin |
| Steam Tractor, Armoured Car, Armoured Train, Land Dreadnought crews | round / bruiser / youth | one each | - | - |

### 3.6 Modern

| Card | Type | Features | Build | Expression |
|---|---|---|---|---|
| Trench Raider (starter) | bruiser | stubble, square jaw, scar, tan | stocky | grim |
| Rifleman (starter) | lean | long nose, clean-shaven, fair | standard | focused |
| Bazooka Trooper | round | jowls, bushy moustache, brown | stocky | determined |
| Radio Operator | youth | freckles, talking mouth, jug ears, warm | lean | chatty open |
| Commando | lean | camo streaks (his own), grin, sharp chin, deep | lean | grin |
| Sandbag Carrier | bruiser | flat boxer nose, stubble, small eyes, olive | stocky | grit |
| SMG Squad | youth | wide eyes, button nose, porcelain | lean | wide-eyed |
| Rifle Grenadier | elder | calm grey moustache, crow's feet, heavy lids, fair | standard | calm |
| Mortar Team | round / youth | gunner and mate | - | - |
| Sticky Bomber | lean | wide manic eyes, pointed nose, tan | lean | nervous grin |
| Combat Medic | round | round kind face, smile, brown | standard | kind smile |
| Bulldog Sergeant | bruiser | jowly underbite (jut), bristling moustache, beady eyes, rosy | heavy | scowl |
| Ghillie Sniper | lean | squint, stubble, olive | lean | squint |
| Gyrocopter, Dive Bomber, Sky Fortress pilots; Tankette, Behemoth, Assault Gun, Bulldozer crews | youth / elder / round / bruiser | one each, never the same as the age's other crew | - | - |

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
lives in the visor's cut and the glyphs (a wide band, a T, a slit, twin lenses, a mono-eye; round, bar, slanted and
square eyes), in the helmet's silhouette (crest, flat top, horns, antennae, ear fins) and, for a few units, in a
clear visor that shows a human face built with the kit (a pilot, an engineer). The open-faced casters (the Gravity
Sage, the Moonlings) already have their own faces. Their plate board follows before their roll-out (they are last in
the order).
