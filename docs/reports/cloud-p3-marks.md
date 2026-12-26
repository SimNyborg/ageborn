# Cloud builder P3-MARKS: report

Phase 1 of `docs/design-history/p3-levels-you-can-see.md` (section 5.1): the Stone level marks, presentation only.
Branch `p3-marks` (from `main-ipy06f`). Everything ships behind a switch that is off in the live game:
`LEVEL_MARKS_LIVE = false` in `src/visuals/levelMarks/switch.ts`, turned on for one page with `?dev=1&marks=1`.

## What was built

### 1. The art pipeline (Blender, commit 86be260e)

- **Spots.** `Rig.mark_spot` and `Rig.mark_spot_at` (`art/blender/ageborn_art/rig.py`) put a named spot on a joint,
  like item 40's damage spots; `mark_spot_at` finds the body's surface by probe and refuses a point off the part it is
  meant for (skin, team cloth, a given fill). All 20 Stone troop scripts author three spots in `_mark_spots(rig)`.
- **Per-frame placement.** `ageborn_art/levelmarks.py` tracks each spot through every frame of the bundle's clips
  (idle, walk, attack, attack_b, attack_c, hit, die): position in lu from the feet, in-plane turn, foreshortening and
  visibility (how much of the spot the body itself covers in that frame). `anchors_only.py --marks` writes
  `public/art/marks/<age>.json` (Stone: 20 units, 94 KB) without re-rendering any sheet, so unit sheets and their
  memory do not change.
- **The kit.** `art/blender/marks/kit_stone.py` models the Stone pieces in the toon pipeline (same camera tilt, yaw,
  outline and materials as the troops); `render_kit.py` renders them to one page per age, written as two Pixi
  spritesheets: `stone.kit.hd.json/png` (2.46 px/lu, 256 x 184) and `stone.kit.json/png` (1.23 px/lu, 128 x 92), 23
  frames. Each frame carries its anchor; `meta.ageborn` carries tier, piece, native size, tassel segment lengths and the
  colour of the bits a piece sheds. `mark_preview.py` previews marks offline.
- **Self-check.** All 20 units pass `anchors_only.py` (tips 0.0 lu, boxes 0.65-0.84 lu).

### 2. The Stone kit

| Tier | Piece | Size | Where |
|---|---|---|---|
| L4 token | thick white clay stripes on a darker clay rim, with a thin ink line (dots on the Bonker, the Pelt Rager, the Torch Runner and the Cave Bear) | 7.5-13 lu | a camera-facing surface the troop's own arm leaves free in every idle and walk frame |
| L7 crest | mammoth-ivory crescent (pins on the Hide Shield) | 11-26 lu | tied in the hair or strapped on the brow where it changes the silhouette; behind the back on the Drum Shaman; on the breast collar on the Elk Chieftain |
| L10 piece | hide tassel with an amber bead, three segments on springs | 16-26 lu | hanging from the crest, a belt, a pouch, a quiver, a cloak or a beast's neck |

Every spot has a docstring in its unit script saying why it sits there and what it avoids (paint the troop already
wears, damage spots, the face). Colours keep the A11 rule: ivory, clay and hide are neutral; the only accent is the
small amber bead.

### 3. The runtime (commit a2fb4a24 and the next commit)

- `src/visuals/levelMarks/store.ts`: loads an age's bundle and kit once, in the background, through the manifest's new
  `marks.<age>` entries (`src/visuals/manifest.marks.ts`, the swap point); the kit page follows the unit sheets' HD rule.
  A skin falls back to its unit's marks. Loose parse: broken spots and frames drop one by one. Frames are packed into
  `Int16Array`s (0.37 MB of heap for the Stone bundle instead of 1.75 MB as plain arrays).
- `src/visuals/levelMarks/unitMarks.ts`: `UnitLevelMarks`, used by the atlas unit view. Crests go in a layer behind the
  body, tokens and the tassel in a layer right over the base frame and under the damage marks, so a wound covers a
  token. 1-3 sprites per mark (the tassel is 3), visibility as alpha, no filters, masks or render textures. The tassel
  swings on a spring per segment with follow-through, is kicked by its spot's motion and trails while the troop walks;
  Reduce motion halves the sway; Lite keeps the marks. Both layers are made on first use: a troop below L4, and every
  troop while the switch is off, adds nothing to its view. A marked view asks for its age's marks when it is made, at
  any level (round 2: a troop at L3 on a fresh page asked for nothing until it was L4, so the first L3 -> L4 rise found
  no marks and played no moment).
- The over-head stack lifts by the crest: `overheadLiftLu` on the atlas view; the battle view's health bars (and their
  hit-test top) and the showcase's bar subtract it; the stun stars use it.
- `provider.levelMarksReady(age)` loads an age's marks next to its damage bundle (the opening ages before the clock
  starts, the next age near an evolve), only while the switch is on.

### 4. The level-up moment and the UI

- **Card detail.** The showcase hero already wore its level; it now wears its marks.
- **Before paying.** The first tap of the two-tap upgrade names the mark at L3 -> L4 and L9 -> L10, in the button's
  sub-line: "Lv 4: white clay war paint", "Lv 10: a hide tassel with an amber bead" (`marks.en.json`,
  `ui.card.newMark`). Only while the switch is on (the app hands it to the UI at boot, `levelMarksUi`).
- **The moment.** On a rise onto L4, L7 or L10 the showcase calls the view's `levelMoment()`: the troop braces
  (a 120 ms crouch), the mark pops on at 1.25 -> 1.0 with an overshoot over 120 ms and sheds five bits of its material
  (clay, ivory or hide), the release overshoots into a small stretch, the tassel swings and settles, the level trim
  sweeps in, and the cheer (`celebrate()`) follows 300 ms after the moment starts. Reduce motion: no brace and no
  sweep, the mark fades in over 150 ms. While the switch is off the cheer keeps its old timing.
- **The moment's sound** (round 2). The view names it (`levelMomentSound()`), the stage plays it on the pop: sound id
  `mark_arrive`, for now the borrowed `foil_shine`, tagged as a placeholder in `src/visuals/levelMarks/sounds.ts`.
  `levelMarksRelease.test.ts` fails once `LEVEL_MARKS_LIVE` is on while any mark sound or visual is still a
  placeholder (the pattern of the Mint's release test). See the brief for AUDIO below.
- **Home's island.** `HomeStageTroop.level` (render and UI shapes); Home passes your cards' levels, so your troops
  stand on the island in their marks (the island hides the ground trim, so nothing else changes).
- **Contact sheet.** `?dev=1&marks=1#marks` (`src/dev/marks/page.tsx`): every troop of an age at L1, L4, L7 and L10,
  both teams, drawn by the real atlas views at a chosen density (`zoom=0.915`: an 844 x 390 phone at 1x; `1.83`: the
  same phone at DPR 2), with `clip`, `skins`, `only`, `levels`, `hp`, `t` (freeze) and `preset`.
- Dev screens: `#screens/card-bonker-l3`, `-l6`, `-l9` and `card-sabertooth-l9` show the line and the moment.

## Design choices

- **Marks ride on the level trims' tiers** (none, bronze L4, silver L7, gold L10), read from `UnitPose.levelTrim`,
  so no contract changed and the sim, content and gates are untouched.
- **Only the newest tier pops.** A troop made at its level (a spawn, a menu) shows its marks without a pop; only a
  rise during the view's life plays the arrival.
- **"White clay war paint"** names the L4 token, since two troops wear dots and 18 wear stripes.
- **Levies wear no marks** (round 1, N2): the atlas view skips them by manifest key (`LEVY_KEYS`); summons keep
  their summoner's marks.
- **No save change.** Nothing new is stored, so no save version is needed (v20, first assigned here, went to
  lb-client in round 2).
- **The moment's sound is AUDIO's** (orchestrator, round 2): a borrowed stand-in plays until it lands, and the switch
  waits for it.

### Brief for AUDIO: `mark_arrive`

- **When.** In the card detail's upgrade, when a troop rises onto L4, L7 or L10: the troop braces for 120 ms, then
  the mark pops on (a 120 ms overshoot from 1.25 to 1.0) and sheds five small bits of its material; the sound starts on
  the pop. Under Reduce motion there is no brace and it starts at once. One per upgrade, not per troop member.
- **Length and feel.** 0.3-0.6 s. A small, tactile "it is yours now": a dry snap or tap of the material landing (a
  clay daub, a bone or ivory click, a hide flick), then a short bright shimmer that settles. Warmer and smaller than
  a capsule reveal; never a fanfare. One sound for all three tiers is enough (pitch by tier is a nice-to-have).
- **Its neighbours.** It lands between `level_up` (the tap, about 170 ms before) and `upgrade_slam` (the card's
  impact, about 160 ms after), at the showcase's level (-4 dB under the battle). It must sit under both and not mask
  the slam. The stand-in is `foil_shine`.

## Measurements

The browser numbers are from headless Chromium with software GL in the cloud container, so the frame times are
CPU-bound and only good for comparing on with off.

| What | Marks off | Marks on | Note |
|---|---|---|---|
| Texture memory, 24 Stone troops on the field (1280 x 720, DPR 2, `__agebornDev.memory()`) | 267.57 MB | 267.95 MB | +0.38 MB: the HD kit page (in `other`). Round 1 grew the page from 256 x 184 to 256 x 200 px (+0.02 MB); not re-measured |
| Heap of the Stone marks bundle (parsed, packed) | | 0.37 MB | Node, `--expose-gc`, mean of 10 copies |
| Marks in a war in total | | about 0.75 MB | under the design's 1-2 MB |
| Frame time, 24 troops at L4/L7/L10 fighting, 12 s of rAF (DPR 2) | mean 50.5 ms, p95 66.7 | mean 49.9 ms, p95 66.7 | no regression (software GL caps it near 20 fps) |
| CPU of the marks alone: 48 L10 troops, update + layout | | 0.043 ms a frame | Node, 2,000 frames |
| Peak texture memory over a fast-forwarded Short War | 496 MB | 474 MB | run-to-run noise from the sheet governor; the marks add the 0.38 MB above |

Draw calls: the kit is one small page, so a marked troop adds at most one texture to its batch; Pixi 8 batches several
textures per draw, so most frames add none to 2.

## Screenshots

In `docs/reports/img/p3-marks/`:

- `r1-sheet-1x-a.webp`, `r1-sheet-1x-b.webp`: the contact sheet of all 20 troops after round 1, at an 844 x 390
  phone's 1x density, L1/L4/L7/L10, both teams (each image shown at 1:1).
- `r1-crests-before-1x.webp` and `r1-crests-after-1x.webp`: the five reworked crests at 1x, before and after (blown
  up 2x, nearest neighbour, so each game pixel shows).
- `r1-tokens-dpr2.webp`: the 13 humanoid troops at L1 and L4 at DPR 2 density, the new tokens.
- `r2-elk-before-1x.webp` and `r2-elk-after-1x.webp`: the Elk Chieftain at L4 and L7, idle and walk, at 1x (blown
  up 2x): before, the crest on the brow under the antlers; after, on the breast collar.
- `r2-bonker-tassel-before-1x.webp` and `r2-bonker-tassel-after-1x.webp`: eight walk frames of the L10 Bonker at 1x,
  100 ms apart (blown up 3x): the tassel by the club, then at the hip.
- `battle-844.webp`, `battle-1280.webp` (before round 1): a battle with four Bonkers (L10, L7, L4, L1) against four Spear Hunters.
- `before-paying-844.webp`: the first tap names the L4 mark.
- `moment-l4-strip.webp`: the L3 -> L4 moment on the card stage, 150 ms apart.
- `moment-l7-1280.webp`: the L7 crest just after its moment, on the Bonker's Pumpkin Head skin.

## Review (art and AI tells)

What works: the L7 crescent changes the silhouette at 1x on both teams; the moment is lively; nothing covers the HP
bar, which lifts over the crest.

### Round 1 (feedback `p3-marks phase 1 round 1`)

1. **L7 on five troops.**
   - Bonker: the crescent moved off the hair bone to the back of his head, over the hair and swept back 55 degrees, so
     the bone and the crescent read as two shapes.
   - Drum Shaman: the crescent left the ivory headdress and stands behind his back, tied to the cloak strap between
     the shoulder blades (17 lu, turned 70 degrees), so it shows as an ivory horn behind each shoulder.
   - Hunting Wolves: 12 -> 16 lu, standing between the ears, its horns clear of the head.
   - Pelt Rager: 13 -> 17 lu, standing over the bear hood.
   - Elk Chieftain: the three tine caps are gone (the kit drops the cap piece); one 20 lu crescent is strapped on the
     brow, ivory on dark hide. This is the weakest of the five: the antlers above and an opposing troop's head can
     crowd it at 1x. Before and after: `r1-crests-before-1x.webp`, `r1-crests-after-1x.webp`.
2. **L4 at DPR 2.**
   - The token pieces were rebuilt thicker (strokes 1.6 -> 1.9 lu): each stroke and dot is a white clay core on a
     darker clay rim (#A89A80), with the kit's thin ink line round the whole token, so it reads on light skin and on
     team cloth.
   - Every humanoid token was moved by a search over its surfaces (per-frame visibility from the probe) and now shows
     in 100% of its idle and walk frames (it was 0-62% on nine of them). A test holds the 70% floor.
   - The Bonker's token left his fist for the team pauldron of the club arm, as dots (the second form: his forearm
     already wears painted bands, and stripes swung with the arm into slanted, claw-like strokes). The Torch Runner
     wears dots on the bare upper arm for the same reason.
3. **Levies** wear no marks (N2).

### Round 2 (feedback `p3-marks phase 1 round 2`)

1. **The Elk Chieftain's L7.** Design 2.5's rule: the pale palmate antlers already are the crescent's form, so the
   crest leaves them. Behind the chief's back (tried first) it hid behind his body and his pennant pole; it now hangs
   from the front of the elk's breast collar, below the jaw, horns up, 22 lu, ivory on the dark coat, so the L4 and
   L7 elks differ at 1x in idle, walk and attack. It shows in 100% of the idle, walk and first attack frames (88% of
   the second attack). The round-1 test now holds a 70% floor for the five reworked crests, the Elk's included, and
   checks that it sits well below the antler palm.
2. **N1, the Bonker's tassel.** It hung from the crescent in front of the club's pale head, so its swing was lost.
   It now hangs from the back of his belt (24 lu, was 20), where it swings against his cape and the sky; a test
   holds its size and its 70% floor.
3. **N2.** A test builds a levy's view through the adapter with the marks on and checks that it wears none.
4. **The sound** (the orchestrator's answer): a placeholder with a release gate (above).

Still open:

- At 1x the tokens are small (by design: L4 is a close-up mark); at DPR 2 each one can be pointed at
  (`r1-tokens-dpr2.webp`).
- The real `mark_arrive` sound (AUDIO).

## Bronze round (feedback GO: the marks only, one age per round)

Merged origin/main-ipy06f first (ad4994b2). No tricks, no sim, content or gate change; everything stays behind
`LEVEL_MARKS_LIVE = false` (`?dev=1&marks=1` shows it).

### The kit (`art/blender/marks/kit_bronze.py`, `public/art/marks/bronze.kit*`)

Hellas honours its fighters the way the Games honour a victor, so the three marks are the victor's honours:

- L4, an olive wreath (the kotinos): two olive branches bent into a ring, open at the top, stems crossed at the
  bottom, each leaf a silver-green face on a darker edge with Stone's thin ink line. Second forms: a long garland swag
  for a flank or a hull (`wreath_long`), and a single sprig with two olives for the Aulos Piper, who already wears a
  laurel wreath (`sprig`).
- L7, a victor's palm frond: paired leaflets along a straw midrib, bound at the root with a gold band. It is green,
  never a team colour, so it never reads as a second horsehair crest. Second form: the same frond cast in bronze as the
  Scorpion's finial (design 3.4), polished and dark bronze alternating so the leaflets read.
- L10, the victor's ribbons (taeniae): a gold clasp and two sea-purple wool ribbons that fork into swallowtails, each
  with a gold thread, in Stone's three spring segments.

Review of my own first pass at game scale, fixed before this push: the palm at #6E8654 went grey on the field (now a
fresh green, #4E7F3A / #7FA552); white wool ribbons vanished as a pale tassel on bronze and skin (now dyed purple,
which sits apart from every team preset); the cast palm was one flat bronze (now two tones).

### The spots (`_mark_spots` in all 20 Bronze unit scripts)

Each spot has a docstring with its reason and what it avoids. The rules I held to: a palm never grows from a helmet
that already carries a team crest or plume (Hoplite, Phalangite, Shield Bearer, Belly Bowman, Bronze Colossus: it
stands behind the back or off the shoulder); a head-mounted palm only where the head has no crest (Javelineer,
Discus Thrower, Cretan Archer, Aulos Piper, Tragic Chorus, Standard Bearer); a beast or a machine wears it where its
rider or its own crest is not (the Elephant's tower roof, the Wooden Horse's forelock, the Amazon's horse brow, the
Minotaur's poll between the horns, the Hydra's saddle, off its green scales). Tokens were placed with a grid search of
each body's visibility in idle and walk, because the first pass hid seven of them: the Hoplite's chiton is behind the
aspis in every clip (the wreath now hangs on the aspis's rim; his Marble skin already puts a laurel round the helmet,
so not there), the Phalangite's behind the sarissa and the pelte (round the back of the helmet bowl), the Minotaur's
behind his grip (hung on the labrys's back blade), the Chariot's side panel behind the wheel (a garland over the
horse's quarter), and the Javelineer, Rhodian Slingers, Discus Thrower, Cretan Archer and Thracian Raider moved to
the chest, the hat crown, the shoulder, the back of the shoulder and the fox cap. The Bronze Colossus's palm was
hidden behind its pauldron and sword when drawn behind the body, and faded when probed through the arm, so it now
sits in front of the body depth off the back pauldron.

| Mark | Seen in >= 70% of idle + walk frames |
|---|---|
| Tokens | 19 of 20 at 100%, the Standard Bearer at 79% |
| Crests | 20 of 20 at 100% |
| Ribbons | 17 at 100%, Belly Bowman 86%, Bronze Colossus 75%, Javelineer 71% |

The bundle `public/art/marks/bronze.json` is 101 KB (Stone's 93 KB); the kit page is 256 x 176 px HD (47 KB).

### Runtime and copy

`MARKS_AGES` and `MARKED_AGES` include `bronze` (the existing test keeps them equal); `marks.en.json` names the three
marks for the Before paying line ("an olive wreath", "a victor's palm", "victor's ribbons with a gold clasp");
`sounds.ts` lists `marks.bronze` as a finished visual asset. No runtime code changed: the view is piece-name agnostic.

### Tests (`src/visuals/test/levelMarksAges.test.ts`, the Bronze row)

The bundle and both kit pages; all 20 Bronze troops with tiers 4/7/10 and kit pieces in idle, walk and attack; the
age's vocabulary and its two second forms; crest one piece >= 14 lu, ribbons >= 16 lu, token >= 7.5 lu; the
visibility floor (>= 70% of idle and walk frames) for every crest, and for every token and every ribbon; the two
Bronze levies (`citizen_levy`, `slinger_levy`) are levies, have no bundle entry, and build a view without marks even
with the marks on, while the Hoplite and the Javelineer whose sheets they share build one with. `levelMarks.test.ts`
now expects the Before paying line to name the Bronze L4 mark.

### Contact sheets (`docs/reports/img/p3-marks/bronze-sheet-*.webp`)

All 20 troops at L1, L4, L7 and L10, both teams, idle, for each of the three colour presets (`default`,
`blueYellow`, `highContrast`), at an 844 x 390 phone's 1x density (`-1x-`) and at DPR 2 density (`-dpr2-`); `-a` is
the ten infantry and ranged troops, `-b` the rest.

## Medieval round

Merged origin/main-ipy06f first (6159b8bb). No tricks, no sim, content or gate change; everything stays behind
`LEVEL_MARKS_LIVE = false` (`?dev=1&marks=1` shows it).

### The kit (`art/blender/marks/kit_medieval.py`, `public/art/marks/medieval.kit*`)

The realm honours its fighters the way the lists honour a champion, so the three marks are the tournament's honours:

- L4, a favour tied to the arm: a lady's cream silk kerchief knotted round the sleeve, a thick band, a big knot with
  a gold bead and two broad tails with a deep green border. Second form: the same kerchief with long tails
  (`favour_long`), tied round a beam, a rib or a caparison on the beasts and machines.
- L7, a tournament crest: the realm's bear paw (the parchment paw on every Medieval shield and banner) carved in the
  round and raised on a twisted oxblood and cream torse, brown fur, cream pads turned to the viewer, gold claws. It
  is never a team colour and never soft, so it does not read as a second plume next to the team plumes most Medieval
  helms already carry.
- L10, heraldic mantling: the dagged cloth that falls from the back of the helm, oxblood with its cream lining
  turned out in scallops down both edges, narrowing to a curled point with a small gold tassel, in three spring
  segments that lean back off the head and swing in the walk.

Review of my own passes at game scale, fixed before this push: the first crest, a pair of carved wings, read as a
plume or a quill at 1x on every helm that already has a plume (now the paw, which reads as an object of its own and
belongs to this realm); the first mantling drawn behind the head was invisible, drawn in front it was a stick across
the face, and a broad three-tongued cut read as a glove (now the long scalloped panel, which reads as cloth); the
first favour was a thin band that vanished on mail at 1x (now thicker, with a bigger knot and broader tails).

### The spots (`_mark_spots` in all 20 Medieval unit scripts)

Each spot has a docstring with its reason. The rules I held to: the paw sits on the crown of the helm, hat or hood,
in front of a team plume where there is one, so the two read as separate shapes; a knight whose helm already carries
a big team plume wears it on his mount's chanfron, as jousting horses did (the Destrier Knight, and the Ursa Paladin,
whose great helm also carries a gold crown, so the paw goes on the war bear's brow); a machine wears it on its "helm"
(the steel ram's head, the mangonel's front post, the belfry's front parapet corner) and the Lindworm between its
horns. The favour goes round the sleeve of the arm the camera sees (a grid search of each body's visibility in idle
and walk moved the Footman's above the elbow, the Crossbowman's to the crank forearm because the crossbow hides his
upper arm, and the Ursa Paladin's to his pauldron); on a machine it is a long favour tied to a beam. The mantling
roots at the back of the head or helm and leans back.

| Mark | Seen in >= 70% of idle + walk frames |
|---|---|
| Tokens | 20 of 20 at 100% |
| Crests | 20 of 20 at 100% |
| Mantling | 20 of 20 at 100% |

The bundle `public/art/marks/medieval.json` is 98 KB; the kit page is 256 x 160 px HD.

### Runtime and copy

`MARKS_AGES` and `MARKED_AGES` include `medieval`; `marks.en.json` names the three marks for the Before paying line
("a favour tied to the arm", "a tournament crest on the helm", "heraldic mantling from the helm"); `sounds.ts` lists
`marks.medieval` as a finished visual asset; `levelmarks.KIT_PIECES` knows the four new pieces. No runtime code changed.

### Tests (`src/visuals/test/levelMarksAges.test.ts`)

The Bronze test became one table-driven file with a row per age (Bronze and Medieval now; Gunpowder and Industrial
add a row each). Per age: the bundle and both kit pages; all 20 troops with tiers 4/7/10 and kit pieces in idle,
walk and attack; the age's vocabulary per tier and its second forms; the crest one piece of at least the age's floor
(Medieval 16 lu), the moving piece at least its floor (Medieval 18 lu) and the token at least 7.5 lu; the visibility
floor (>= 70% of idle and walk frames) for every crest, every token and every moving piece; the age's levies (from
`LEVY_VISUALS`, Medieval's `peasant_levy`) have no bundle entry and build a view without marks with the marks on,
while the Common whose sheet they share (the Footman) builds one with. `levelMarks.test.ts`'s "an age without its kit
names nothing" case moved to Gunpowder.

### Contact sheets (`docs/reports/img/p3-marks/medieval-sheet-*.webp`)

All 20 troops at L1, L4, L7 and L10, both teams, idle, for each of the three colour presets, at 1x (`-1x-`) and at
DPR 2 (`-dpr2-`) density; `-a` is the ten infantry and ranged troops, `-b` the rest.

## Gunpowder round

origin/main-ipy06f had not moved since the Medieval round (6159b8bb is already merged). No tricks, no sim, content or
gate change; everything stays behind `LEVEL_MARKS_LIVE = false` (`?dev=1&marks=1` shows it).

### The kit (`art/blender/marks/kit_gunpowder.py`, `public/art/marks/gunpowder.kit*`)

The age honours its fighters the way a line regiment honours its officers, as design 2.5's table names them:

- L4, a gilt gorget: the little gilt crescent an officer wore at the collar, a darker raised rim, the age's cream
  anchor engraved on it and a black ribbon rosette at each horn. Second form: the gilt oval plate where the crossbelts
  meet (`belt_plate`), for the Wall Gunner, who already wears a brass gorget.
- L7, a white hackle: a bunch of short white feathers from a black silk cockade with a gold button, leaning back, each
  feather a separate vane curling over at its tip. It is white, short and splayed, so it does not read as the tall
  team plumes and pompoms the age's hats carry. Second form: the age's cream anchor on the same black cockade
  (`anchor`), for a hat that already carries a feather (the Voltigeurs, the Grenadier, the Mesmerist).
- L10, an officer's sash: crimson silk knotted at the hip, two ends hanging, each finished in a tassel head and a gold
  fringe, in three spring segments. Second form: a crimson aiguillette from the shoulder with two gilt points
  (`aiguillette`), for the three troops that already wear a sash (the Corsair, the Voltigeurs, the Grand Marshal).

Review of my own first pass at game scale, fixed before this push: the first hackle was a round fan that read as a
shell or a cauliflower (now separate curling feathers); the sash knotted at the front of the waist hung between the
legs and read as a second sporran on the Highlander (now knotted at the back of the hip, so its tassels swing behind
the thigh); the Grand Marshal's hackle floated above the charger's head and the Balloon Admiral's was hidden by the
envelope.

### One departure from the table: the gorget sits at the collar's near side, not at the throat

A visibility search of every Gunpowder body found the throat hidden in almost every idle and walk frame: these
chibi heads sit on the chest, and the muskets, swords, bombs, drum and blunderbuss are held across it. So the gorget
hangs at the collar on the near side, where the collar shows over the near shoulder (seen in 100% of frames on every
humanoid and rider). Only the Voltigeurs and the Coehorn's gunner show the throat, so theirs sits there. The Balloon
Admiral's sits behind his telescope arm (71%, the best on that body). At game scale the two places are a few pixels
apart, and the piece is still the age's gorget. If the reviewer wants the throat or a different token, say so.

### The spots (`_mark_spots` in all 20 Gunpowder unit scripts)

Each spot has a docstring with its reason. The hackle goes on the side of the hat (on the feather bonnets of the
Highlander and the Bagpiper, where Highland regiments wore it) and leans back. A rider whose hat already carries a
plume (the Hussar, the Grand Marshal) gives the hackle to his horse's headstall, as the Medieval knights gave their
crest to the chanfron. The Balloon Admiral's is pinned to the gondola's back corner beside him, the machines'
(the Bronze Cannon, the Rocket Cart, the Coehorn) to their gunners' caps. The sash is knotted at the back of the hip,
except where something covers it there (the Coehorn's mate, so his is at the near hip; the riders, whose sash hangs
from the waist over the saddle; the Balloon, whose sash hangs over the gondola's side).

| Mark | Seen in >= 70% of idle + walk frames |
|---|---|
| Tokens | 18 at 100%, the Rocket Cart's gunner 86%, the Balloon Admiral 71% |
| Crests | 20 of 20 at 100% |
| Sashes and aiguillettes | 18 at 100%, the Drummer Boy 93%, the Powder Monkey 86% |

The bundle `public/art/marks/gunpowder.json` is 95 KB; the kit page is 256 x 208 px HD.

At 1x the white hackle on the Grand Marshal's white charger reads as a bump with a black cockade, weaker than on the
dark horses; the L4 gorget, like every age's token, is meant to read close up and at DPR 2, not at 1x.

### Runtime and copy

`MARKS_AGES` and `MARKED_AGES` include `gunpowder`; `marks.en.json` names the three marks ("a gilt gorget at the
throat", "a white hackle on the hat", "an officer's sash with gold tassels"); `sounds.ts` lists `marks.gunpowder` as a
finished visual asset; `levelmarks.KIT_PIECES` knows the six new pieces. No runtime code changed.

### Tests

`levelMarksAges.test.ts` gains the Gunpowder row: the six pieces, the tiers' forms, the seven second forms (now a
list, so one card can wear two), crest at least 14 lu, moving piece at least 18 lu, token at least 7.5 lu, the
visibility floor for every crest, token and moving piece, and the age's levies (`militiaman` on the Corsair's
sheet, `picket_rider` on the Cuirassier's) unmarked while the Commons whose sheets they share are marked.
`levelMarks.test.ts`'s "an age without its kit names nothing" case moved to Industrial.

### Contact sheets (`docs/reports/img/p3-marks/gunpowder-sheet-*.webp`)

All 20 troops at L1, L4, L7 and L10, both teams, idle, for each of the three colour presets, at 1x (`-1x-`) and at
DPR 2 (`-dpr2-`) density; `-a` is the ten infantry and support troops, `-b` the rest.

## Industrial round

Merged origin/main-ipy06f at f40ed382 first (drop 3's G3a gate and drop 2's F2 round 2; none of it touches the marks).
Drop 2's Industrial cards are built on their current silhouettes, as the GO asks. No tricks, no sim, content or gate
change; everything stays behind `LEVEL_MARKS_LIVE = false` (`?dev=1&marks=1` shows it).

### The kit (`art/blender/marks/kit_industrial.py`, `public/art/marks/industrial.kit*`)

The age honours its fighters the way the works and the flying corps honour their own, as design 2.5's table names
them:

- L4, a long-service medal: a bronze disc with a raised rim and the age's cream cog in relief, on a short ribbon
  striped green, cream, green, under a brass pin bar. On a machine the same medal is a plate, larger.
- L7, brass-rimmed goggles on the cap: two big round smoky lenses in thick brass rims with a white glint, a leather
  strap behind, pushed up to sit on the cap. Second form, the age's cog: the cream cog in a brass rim on a short brass
  stem. It is design 2.5's machine finial, and the crest of every troop that already wears goggles or spectacles
  (the Harpoon Gunner, the Sapper, the Dispatch Rider, the Steam Driller, the Spark Scientist, the Clockwork Tinker),
  so a mark never repeats what the troop already wears. Eleven of the twenty wear the cog, nine the goggles.
- L10, an ace's silk scarf: a long bottle-green silk scarf with cream spots, knotted at the collar, hanging back over
  the shoulder, a cream band and a cream fringe at its end, in three spring segments. Second form, a foreman's brass
  whistle on a plaited dark lanyard, for the three troops that already stream a scarf or neckerchief (the Carbineer,
  the Sapper, the Dispatch Rider).

Review of my own first pass at game scale, fixed before this push:

- The table's ace's scarf is white, and my first scarf was ivory. On the contact sheet it vanished into the cream
  shirts and rolled sleeves that much of the age wears, and read as a bandage. It is now bottle green with cream
  spots, darker than every team tone in all three presets. If the reviewer wants the white scarf of the table, the cost is
  that it is not seen on the Riveter, the Bomb Bowler or the Steam Driller.
- The scarf first stuck straight out behind the shoulder like a stick. It is now wider and hangs down and back.
- The first medal was a dot at DPR 2. Its disc is larger and its ribbon shorter, and the token size went from 8 lu
  to 9 lu.
- The cog floated well above the Armoured Train's turret and the Steam Tractor's canopy: both rigs are modelled small
  and scaled up, and I had given post-scale coordinates. Both now stand on their roofs.

### Placement and one departure from the table

The neck is hidden behind the chin in every Industrial body's idle and walk, as it was in Gunpowder. So the scarf is
knotted at the near side of the collar, where the collar shows over the near shoulder, and the medal is pinned at the
near breast by the shoulder, just below it. The machines carry the medal as a plate on the hull or boiler, the cog
on the turret, casemate, canopy or head, and the scarf on their visible crewman (the Land Dreadnought's rear gunner,
the Armoured Car's commander, the Armoured Train's roof gunner, the Steam Tractor's driver) or, for the Steam Golem,
round its neck behind the head. Each unit's `_mark_spots` has a docstring with its reasons.

| Mark | Seen in >= 70% of idle + walk frames |
|---|---|
| Tokens | 18 at 100%, the Bomb Bowler and the Harpoon Gunner 86% |
| Crests | 20 of 20 at 100% |
| Scarves and lanyards | 20 of 20 at 100% |

The bundle `public/art/marks/industrial.json` is 103 KB; the kit page is 256 x 184 px HD.

### Runtime and copy

`MARKS_AGES` and `MARKED_AGES` include `industrial`; `marks.en.json` names the three marks ("a long-service medal",
"brass-rimmed goggles on the cap", "an ace's silk scarf"); `sounds.ts` lists `marks.industrial` as a finished
visual asset; `levelmarks.KIT_PIECES` knows the five new pieces. No runtime code changed. All five marked ages now
have their kit, so `levelMarks.test.ts`'s "an age without its kit names nothing" case moved to Modern.

### Tests

`levelMarksAges.test.ts` gains the Industrial row: the five pieces, the tiers' forms, the fourteen second forms,
crest at least 14 lu, moving piece at least 18 lu, the visibility floor for every crest, token and moving piece, and
the age's levy (`volunteer`, on the Riveter's sheet) unmarked while the Riveter is marked.

### Contact sheets (`docs/reports/img/p3-marks/industrial-sheet-*.webp`)

All 20 troops at L1, L4, L7 and L10, both teams, idle, for each of the three colour presets, at 1x (`-1x-`) and at
DPR 2 (`-dpr2-`) density; `-a` is ten infantry, `-b` the support troops and the machines.

## FIX round (review 4: Medieval FIX, Bronze and Industrial S2s, the Lv 4 rule)

Merged origin/main-ipy06f f2ba3e4e first (clean). Every item below is behind the same switch.

### Medieval 1: the mantling is one long cloth, not a banded oval
- `kit_medieval.py` rebuilds the mantling as one narrow cloth, 22 lu long at its class (segments 6, 8 and 8 lu) and
  about 6.5 lu wide at the root. The front edge is plain and tapers into the point; the trailing edge has three dags
  between 8 and 20 lu; the cream lining is one turned-back strip along the trailing edge; a gold tassel hangs at the
  point. The 20 troops' spots go from 18 lu at turn -25 to 22 lu at turn -50, so it hangs back from the helm, not
  down the cheek.
- The bands were the spring joints: each lower segment's top edge drew its outline across the cloth. `render_kit.py`
  now renders a seamless segment twice (with and without its outline) and takes the bare render for the rows just
  under its anchor, fading in over 0.8 lu (`SEAMLESS`, `SEAM_BELOW_LU`, `SEAM_FADE_LU`). The outline stays everywhere
  else, so the cloth keeps its ink line at the sides and the point.

### Medieval 2: beasts and machines
The mantling now roots behind the paw and leans back along the neck or beam: Destrier Knight (horse's neck, 24 lu,
turn -55), Ursa Paladin (26 lu, -55), Lindworm (26 lu, -60, back on the neck, clear of the eye), Battering Ram (on the
beam behind the ram's head, turn -80), Mangonel and Belfry (22 lu, -50). Their docstrings say so.

### Medieval 3 and 4: the favour on steel, and favour_long
- Every favour part sits on a dark rim at least 1 lu wider all round (`BORDER` darkened to #203B2C, `RIM = 1.0`,
  drawn behind all the cream at `RIM_Y`), so the knot and tails keep their outline on light steel.
- favour_long is a narrow upright loop round the beam, knotted under it, with both tails streaming back and parting.
  A first try with tails splayed evenly both ways read as an awareness ribbon (a borrowed symbol, an AI-tells risk),
  and a band wound twice read as a block; the streaming tails read as a knotted kerchief in the battle at 844x390.

### Bronze S2: the Minotaur's ribbons
The ribbons are tied behind the near ear (`head`, (-12, -4, 63), 18 lu, turn -35) and hang down the back of the neck,
clear of the face in idle, walk and attack (seen 0.81 of idle and walk frames).

### Industrial S2: the lanyard is gone; these three wear the scarf on the hat
I tried the reviewer's fix: a plaited tan cord round the neck with a brass whistle. On the Carbineer the cord is still
drawn over the carbine arm, because a mark cannot go between a troop's arm and its torso (a "front" mark draws over
the whole frame, a "behind" mark under the whole body, where the cord is hidden). So the lanyard is dropped. The
Carbineer, the Sapper and the Dispatch Rider, who already wear their own neckerchief, tie the L10 scarf round the back
of their hat instead, streaming back above their own scarf and clear of the weapon (all seen 1.00). The kit, the
tier table and the test now have no lanyard.

### The Lv 4 rule, measured on every age
- A new token ink line: a token's outline is darker than the units' line (`TOKEN_INK_FACTOR` 0.22, `TOKEN_INK_MAX_V`
  0.11), because the shared line, a mid grey on cream, failed the 40-level edge rule on mid-tone cloth.
- A measuring tool (outside the repo) shoots all 20 troops at L1, L4 and L7 at DPR 2 density, both teams, all three
  presets, finds each token as the L4-minus-L1 difference and each crest as L7-minus-L4, and checks the token's area
  against its crest's (at most 0.5) and its outer edge against the surface around it (at least 40 levels).
- Result after the fixes: 600 tokens on 100 troops, 594 pass. Token sizes on 34 troops went down toward 7.5 lu
  (troops) or 12 lu (beasts and machines), or their crest went up (by at most 25%) so the token stays under half the
  crest; the Cretan Archer's wreath moved to his upper arm and the Armoured Train's medal off the team band (both
  sank in the high-contrast preset). Six readings fail and are not real: the Lindworm on team b (0.76; its crest is
  half hidden behind the other team's Lindworm on the sheet; team a measures 0.48) and the Cave Pup (a summon with no
  marks, whose idle drifts between shots).
- `levelMarksAges.test.ts` now keeps every token at 7.5-14 lu and under 0.72 of its crest's size, and every moving
  piece's chain at least 16 lu long (20 lu for the mantling).

### Optional S3s done
- Goggles: pushed up off the crown, so the rims stand above the cap's outline.
- Hackle: two loose barbs of unequal length split off each feather's tip, and the feather lengths vary, so the top
  edge is frayed, not a scallop shell.

### Checks
levelMarks, levelMarksAges and levelMarksRelease: 81 of 81 (with the eight new tests). Full vitest: 10,756 passed,
3 skipped. Typecheck, eslint and `npm run build` are clean. Contact sheets regenerated for all five ages (the token
ink line changed every kit). Battle at 844x390 DPR 2 with Medieval troops at L1/L4/L7/L10: the mantling hangs back
from the helm as cloth, the favours keep their rim, and favour_long reads on the Ram and the Lindworm.

## Modern round

The orchestrator asked for "the next ages" after the FIX round, so Modern follows on today's silhouettes, as drop 2's
ages did. One risk: the design (5, item 5) puts Modern's marks with drop 3's art wave. If drop 3 changes these bodies,
the spots move with them (the kit stays).

### The kit (`art/blender/marks/kit_modern.py`, `public/art/marks/modern.kit*`)
- L4 `patch`: a unit patch, an arched shield of blue-black twill with a merrowed khaki edge, and Pebble, the game's
  own mascot, as a pale round pebble with two dark eyes. Dark field and light edge, so it keeps 40 levels of edge
  contrast on khaki, olive and both team tones. On machines and planes the same patch, larger, as painted nose art.
- L7 `scrim`: helmet scrim with sprigs, a low dark net cap with crossing cords and four leafy sprigs fanning up and
  back. The second form, `foliage`, is five leafy branches lashed upright with a cord and a brass clip: the field
  camouflage of the machines and planes, and the crest of the Ghillie Sniper, who already wears foliage on his hood.
  The leaf green is lighter and yellower than the troops' olive drab, so the sprigs never sink into a helmet.
- L10 `cape`: a shelter-half cape in leaf green with sand, bark-brown and dark-green blotches (three-lobed, never a
  star), two folds, a darker hem and a brass toggle at the collar. Three segments of 6, 7 and 7 lu, seamless as the
  mantling (no joint shows), each blotch wholly inside its segment.

### The spots (`_mark_spots` in all 20 Modern unit scripts)
- Infantry: the patch on the near upper sleeve (the Bazooka Trooper's lower, clear of the launcher), the scrim on the
  crown of the helmet, the cape from the nape, streaming back (the Sandbag Carrier and the Bazooka Trooper root it a
  little higher, above the bag and the launcher). The Mortar Team's loader wears them; his mate wears none.
- Machines: the patch on the hull or cab side as nose art, the foliage on the engine deck or the back of the turret
  or casemate, the cape on the commander or driver in the hatch.
- Planes: the patch on the pod, fuselage or nose; the foliage on the tail boom (Gyrocopter), behind the cockpit (Dive
  Bomber) and on the dorsal turret (Sky Fortress); the cape on the pilot's shoulders under his own scarf, or on the
  dorsal gunner.
- Every token, crest and cape is seen in at least 70% of idle and walk frames (the lowest: the Sandbag Carrier's cape,
  0.71). The Lv 4 rule holds on all 120 token readings (contrast at least 42, token area at most 0.50 of its crest),
  after the six machines' crests went up to 20.5-21 lu and the Sky Fortress patch down to 12.5 lu.

### Runtime and copy
`MARKS_AGES` and `MARKED_AGES` include Modern; the manifest has `marks.modern`; `marks.en.json` names the three
pieces ("a unit patch", "helmet scrim with sprigs", "a camouflage cape").

### Tests
`levelMarksAges.test.ts` has a Modern row (pieces, tiers, the eight foliage crests, crest at least 14 lu, moving
piece at least 18 lu, chain at least 20 lu). Marks tests 92 of 92; full vitest 10,767 passed, 3 skipped; typecheck,
eslint and the build are clean. Battle at 844x390 DPR 2 (Riflemen against Tankettes, Bazooka Troopers against
Gyrocopters, L1/L4/L7/L10): the sprigs, the foliage and the patches read; the capes read as cloth behind the troops.

### Contact sheets (`docs/reports/img/p3-marks/modern-sheet-*.webp`)
All 20 troops at L1, L4, L7 and L10, both teams, idle, three colour presets, 1x and DPR 2; `-a` and `-b` are the
first and second ten by name.

## Review 4 round 2 (PASS, merged) and its two S3s

Review 4's second round passed and the orchestrator merged e7ccff2 into main-ipy06f. Of the two S3s that ride along,
the Carbineer's L4 medal now sits 2.5 lu further back and 3 lu higher on the sleeve, clear of the carbine stock in idle
and walk (seen 1.00). favour_long reading like a pinned badge up close is left as it is for now: it reads as cloth at
game scale, and a redraw belongs with an owner look rather than in this round.

## Future round

Future follows on today's silhouettes, as Modern did, with the same drop 3 caveat: if drop 3 changes these bodies, the
spots move with them.

### The kit (`art/blender/marks/kit_future.py`, `public/art/marks/future.kit*`)
- L4 `stripe`: a mint light stripe, two mint bars set in a slanted dark navy plate with a gold bolt at each end, like a
  service bar. Navy on the white armour gives it its edge.
- L7 `fin`: a hardlight fin, a swept-back blade of solid mint in a darker mint frame, with a pale line inside the
  leading edge, rising from a navy collar with a gold pin. The second form, `vane`, is an upright rounded hardlight
  panel on a slim navy mast: the machines' finial, and the Photon Knight's crest, since he already wears one.
- L10 `hardlight`: two narrow ribbons of solid mint with pale ticks, the far one a step darker and trailing further
  back, so neither swings in front of the face; a navy knot and a gold bead at the root. Segments of 5, 7 and 7 lu,
  seamless.
- Hardlight is drawn as a flat solid material (glass, no breakup): no glow and no additive light (ART-8). The mint
  always sits in a dark frame or plate, so it never merges with the troops' own mint lights.

### The spots (`_mark_spots` in all 20 Future unit scripts)
- Humanoids: the stripe on the white back plate of the cuirass below the shoulder, because the upper arm already
  carries each troop's own mint light stripe (the spot the earlier ages used would have doubled it). Where gear covers
  that plate it moves: lower on the Arc Lobber, to the helmet's side on the Overload Android and the hood on the EMP
  Saboteur, to the bike's flank on the Hover Bike. The fin on the crown of the helmet; the ribbons from the back of the
  helmet. The Android Pair's lead android wears them; the second wears none.
- The Chrono Titan: a larger stripe on the upper arm, the fin on the crown clear of its clock halo, the ribbons in
  front of the halo.
- Machines (Repair Drone, Walker Mech, Crab Mech, Particle Cannon, Drone Carrier): the stripe on the hull or orb, the
  vane on top as a finial, the ribbons from the back.
- Every token, crest and ribbon pair is seen in at least 79% of idle and walk frames. The Lv 4 rule holds on 119 of 120
  readings; the last (the Android Pair under highContrast) sits exactly on the line, contrast 40. Six crests went up
  (the four bigger machines to 20.5-21 lu, the Jetpack Trooper's to 21 lu, because his jetpack hides part of it), and a
  few tokens went down to 7.5 lu.
- The Walker Mech fails the anchor self-check with or without the marks: one attack frame's silhouette box is 8.8 lu
  off the shipped sheet (pre-existing, not from this round). Its marks entry is written with `--keep-failing`; idle and
  walk are unaffected, and only the one attack frame can place a mark slightly off.

### Runtime, copy, tests
`MARKS_AGES` and `MARKED_AGES` include Future; the manifest has `marks.future`; `marks.en.json` names "a mint light
stripe", "a hardlight fin" and "hardlight ribbons". `levelMarksAges.test.ts` has a Future row (the six vanes, crest
at least 14 lu, moving piece at least 18, chain at least 18). Marks tests 103 of 103; full vitest 11,098 passed, 3
skipped; typecheck, eslint and the build are clean. Battle at 844x390 DPR 2 (Pulse Troopers against Crab Mechs, Photon
Knights against Repair Drones): the fins and vanes read; the stripe reads at DPR 2 as a dark plate with mint bars.

### Contact sheets (`docs/reports/img/p3-marks/future-sheet-*.webp`)
All 20 troops at L1, L4, L7 and L10, both teams, idle, three colour presets, 1x and DPR 2; `-a` and `-b` are the first
and second ten by name.

## Cosmic round

The last age, again on today's silhouettes with the drop 3 caveat. With it every age has its marks.

### The kit (`art/blender/marks/kit_cosmic.py`, `public/art/marks/cosmic.kit*`)
- L4 `stud`: a long six-sided cut crystal, tilted a little, in a dark void setting with a gold prong at each tip.
- L7 `shards`: three cut crystal prisms growing up and back from a void collar with a gold band, the middle one
  tallest. The second form, `spire`, is one tall cut crystal on a slim void mast: for the troops whose head already
  grows crystal or wears a crest (the Star Legionnaire, the Crystal Guard, the Asteroid Golem) and as the machines'
  finial (the Hover Tank, the Star Fighter).
- L10 `chimes`: two thin void cords from a gold cap, threaded with cut crystal drops that get smaller down the cord
  (two on the far cord, three on the near), each with a gold cap. Segments of 5, 7 and 7 lu, seamless; both cords
  trail back, so nothing swings in front of the face.
- The troops already grow pale lilac crystal, so the marks use the same lilac but cut and set: every crystal is split
  into a lit face, a body and a shade face (flat planes, no gradient, no glow) with a darker cut edge, and sits in a
  void setting or on a void cord with gold. That edge is what keeps it readable on the star-white plates as well as
  the void undersuits.

### The spots (`_mark_spots` in all 20 Cosmic unit scripts)
- Humanoids: the shards on the crown, the chimes from the back of the helmet or hood. The stud went where it is seen:
  the back plate the other ages used sits behind the near shoulder pad on most Cosmic troops (seen 0% on eight of
  them), so it is on the back of the belt below the near arm on most, on the belly plate under the slab on the
  Crystal Guard, on the side of the hood on the Ion Ranger and on the near upper arm on the Star Mortar (the tube
  covers his back).
- The Can Opener (Graviton Halberdier) follows its card note in the design: the stud on the near shoulder pad, the
  shards on the halberd behind the blade (its winged helm already has a crest ridge), the chimes under the blade, so
  they swing through every chop.
- The Asteroid Golem: a larger stud on the near boulder fist (its chest and head sit behind the near arm), the spire
  on the near shoulder boulder beside the crystal it already grows on its crown, the chimes behind that shoulder.
- Machines and beasts: the Hover Tank (stud on the hull, spire on the turret, chimes behind it), the Mothership (stud
  on the hull ring, shards on the deck behind the dome, chimes from the back of the saucer), the Star Fighter (stud on
  the flank, spire on the spine, chimes from the tail), the Swarm Matron (stud on the egg sac, shards on the brow,
  chimes behind the head), the Star Leviathan (stud on the flank, shards on the crown of the great head, its biggest
  feature, chimes behind it). The Moonlings' lead wears the marks. Summons (Swarmlings) wear none.
- A trap found on the way: the Hover Tank, the Mothership, the Star Leviathan and the Golem's arm are modelled small
  and scaled at a joint, and a crest placed with `mark_spot` is scaled with them, so their first crests floated well
  above the body. Their crest positions are now given in the unscaled space (commented in each script).
- Every token, crest and chime is seen in at least 79% of idle and walk frames (55 of 60 in all of them).
- The Lv 4 rule: crests went up where the slim spire made the ratio too high (the spire troops to 17-18 lu, the Hover
  Tank to 29, the Mothership to 30, the Gravity Sage and the Moonlings to 17.5-18) and two tokens went down (the Golem's
  to 9, the Swarm Matron's to 8.5). Contrast is 58 or more on every troop. The gate still lists four rows, all
  artefacts of the dev page's row layout, which I checked by eye: the Mothership's and the Gravity Sage's crests are
  clipped by the row above (their numbers did not change when the crest grew), the Star Leviathan reaches into the
  Swarmlings' row (Swarmlings have no marks), and the Crystal Guard sits exactly on 0.50.
- Three troops fail the anchor self-check with or without the marks (checked against the unchanged scripts): the Void
  Skimmer (a blade-tip tracker in idle and a die frame), the Nova Thrower (one attack frame, 2.3 lu) and the Star
  Mortar (one hit frame, 6.4 lu). Pre-existing, as the Walker Mech in Future; their marks are written with
  `--keep-failing`, and idle and walk are unaffected.

### Runtime, copy, tests
`MARKS_AGES` and `MARKED_AGES` include Cosmic; the manifest has `marks.cosmic`; `marks.en.json` names "a crystal
stud", "crystal shards" and "crystal chimes". `levelMarksAges.test.ts` has a Cosmic row (the five spires, crest at
least 14 lu, moving piece at least 18, chain at least 18), and the Before paying test now expects Cosmic's line
instead of none. `mark_preview.py` now draws every L10 piece as segments, not only Stone's tassel. Battle at 844x390
DPR 2 (Star Legionnaires against Crystal Guards) and 1280x720 (Can Openers against Hover Tanks): the shards and spires
read; the chimes read as a small hanging cluster.

### Contact sheets (`docs/reports/img/p3-marks/cosmic-sheet-*.webp`)
All 20 troops at L1, L4, L7 and L10, both teams, idle, three colour presets, 1x and DPR 2; `-a` is the infantry and
the Golem, `-b` the rest.

## FIX round (review of the Future and Cosmic rounds)

Merged main-ipy06f (bebb6b7e) into p3-marks first; the merge was clean.

- **S2, the Crab Mech's vane floated above its shell.** The same scale trap as in Cosmic: the crab is built under a
  body joint scaled by S = 1.15, so the crest's char-space position was scaled again. It is now given in unscaled
  space, (7, -2, 57), with the mast's root on the shell top, and commented "body-scaled by S". Checked at DPR 2 in idle,
  walk and attack, and in battle at 844x390 DPR 2 and 1280x720: the vane stands on the shell in every frame. The crab
  now also passes its anchor self-check.
- **S2, the Star Legionnaire's spire came off the helmet in attack.** Its root sat in the air in front of the violet
  fin. It now sits on the fin's tip, (-5.5, -2, 75.5). Checked at DPR 2 in attack, attack_c and hit: the spire rises
  from the point of the fin, and it stays seated when the head pitches forward.
- **Nits.** The Void Skimmer's chimes moved behind the helmet, (-10, 58), seen in every idle and walk frame; they no
  longer hang over the shoulder pad. Its stud is at (-9, 30), the back plate its docstring names (the belt spots on
  the other troops are at z 19-22), so the docstring stays. `MARK_ASSETS` lists the kits in age order. The Golem's
  chimes and the spire tip near the lifted HP bar are left as they are (both optional, neither covers anything).
- **A test for the crest root.** Considered and left for now: the marks bundle carries where each mark is drawn and
  how much of it is seen, not the body's outline, so a touch test needs the probe to record the body's edge at each
  crest root first. I would add that to the Blender probe as its own small step if wanted.
- Checks: typecheck and eslint clean; full vitest 11,128 passed, 3 skipped; the build is clean.

## Round 4 FIX (merge main, re-measure on main's sheets, the sheet hash)

Merged main-ipy06f (1c96c625). The one conflict, the Carbineer's line in `industrial.json`, was not resolved by
picking a side: I took main's file and re-ran the Carbineer's marks pass on main's re-rendered Carbineer with the nudged
medal spot (`arm_r -2.5, 36`). Its medal sits on the body in every frame (0.3 lu at most).

- **Re-measure.** `anchors_only.py --marks` for all 40 Future and Cosmic troops on main's sheets, then once more for
  every unit (168 sheets, so every bundle carries the new hash, below). The data of Stone to Modern came out
  byte-for-byte the same as main's, so those bundles were already fresh. Star Mortar still fails its anchor self-check
  in hit, as it did before (pre-existing, not a marks issue).
- **Seating, measured** with my own version of the reviewer's check (crest root mapped onto the HD sheet frame, distance
  to the body's opaque pixels; it reproduces the review's numbers on the old bundle: Ion Ranger 7.1 lu in hit, Crystal
  Guard 71 lu in die). After the re-measure, every Future crest root is within 0.3 lu of the body and every Cosmic one
  within 0.4 lu, in idle, walk, attack, attack_b, attack_c, hit and die.
- **N1, done.** Two Cosmic crests still left the body on main's sheets: the Asteroid Golem's spire (4.2 lu in die,
  2.5 in attack frame 8) and the Graviton Halberdier's shards (3.4 lu in attack_c). The golem's spire moved to
  `arm_r (3, -2, 48)` (0.4 lu at most, seen in every idle and walk frame; `(2, -2, 46)` seated it too but hid it in 3
  of 4 idle frames). The shards moved along the haft to `pole (70, -2, 31)`, the socket of the halberd head (0.3 lu at most).
- **Looked again** at DPR 2 in idle, hit and die: the Crab Mech's vane stands on the shell, the Star Legionnaire's
  spire rises from the fin tip, and the Ion Ranger's shards and the Crystal Guard's spire stay on the head while the
  body falls.
- **A summon wore marks.** The full run found that the Holo Decoy builds itself with the Photon Knight's `build()` and
  so inherited his mark spots. Main's bundle had no entry for it only because no marks run had reached it. It now
  clears them after that build, so no entry is written.
- **N2, the sheet hash.** `levelmarks.merge_entries` stamps every entry with `sheet`: sha256 over the installed
  `<slug>.json` and `<slug>.x.json`, first 16 hex digits, taken when the entry is merged (a render's install copies the
  sheet first, so motion-lib's renders stamp it too). `tests/integrity/levelMarksStale.test.ts` fails when a sheet
  no longer matches its entry, and names the unit and the fix. Checked that it fails on a changed hash. The runtime
  loader ignores the new field.
- **Seen, not changed: crests off the body in the older ages.** The same measure on Stone to Modern finds 26 troops
  whose crest root leaves the body by 1.6 to 9.6 lu, mostly in die (Fusilier 9.3, Grenadier 9.6, Sticky Bomber 7.6,
  Pikeman 7.7), and in every clip for six crests on poles or machines (Siege Belfry 8.2, Bulldozer 9.6, Lindworm 5.0,
  Grand Marshal 3.5, Behemoth Tank 3.4, Tankette 1.9). Their data is unchanged from main, so this is not staleness, and
  those ages passed review by eye. A round like this one fixes it, the same way, if wanted.
- Checks: typecheck 0 errors, eslint clean, full vitest 11,468 passed (3 skipped) before the test moved to
  `tests/integrity`, the marks tests 127 of 127 after it, the build clean.

## Not done

- The real level-up sound (AUDIO's next batch; a tagged stand-in plays meanwhile).
- The L7 trick line and the trick itself (phase 2).
- Danish strings (v1.1).
- `docs/PROGRESS.md` and `docs/decisions.md` are left for the orchestrator to merge, since several builders run at once.

## Questions

1. (Answered in round 1: levies wear no marks.)
2. (Answered in review 4: no bigger; contrast instead. Applied in the FIX round.)
3. (Answered in round 2: AUDIO makes the sound; the switch waits for it.)

## Summary

- Phases done: phase 1 (the pipeline, the Stone kit on all 20 troops, the runtime, the over-head lift, the moment's
  look beats, the Before paying line, Home's island, the contact sheet, the measurements, rounds 1 to 3: PASS), and
  the Bronze, Medieval, Gunpowder and Industrial rounds of the marks GO (each age's kit, its marks on all 20 of its
  troops, the tests, the contact sheets), and the FIX round for review 4 (the Medieval mantling, its placement on
  beasts and machines, the favour's rim and favour_long, the Minotaur's ribbons, the scarf in place of the lanyard,
  the Lv 4 rule measured and met on all five ages, goggles and hackle).
- Last pushed commit: see below.
- Behind the switch: everything visible (`LEVEL_MARKS_LIVE = false`; `?dev=1&marks=1` turns it on).
- Also the Modern round (its kit on all 20 troops, the tests, the contact sheets), on today's silhouettes.
- Also the Future round (the same), and the Carbineer's medal nudge from review 4's second round.
- Also the Cosmic round (the same), so every age now has its marks, and the FIX for its review (the Crab Mech's
  vane, the Star Legionnaire's spire), and round 4 (main merged, Future and Cosmic re-measured on main's sheets,
  every marks entry tied to its sheet by a hash and a test).
- What remains: the real level-up sound (AUDIO), phase 2's tricks, the owner's look, and a check of Modern's,
  Future's and Cosmic's spots if drop 3 changes those bodies.

READY FOR REVIEW: 23144065

Last pushed commit: 23144065 (round 4: main merged, Future and Cosmic re-measured on main's sheets, the sheet hash), plus this line.
