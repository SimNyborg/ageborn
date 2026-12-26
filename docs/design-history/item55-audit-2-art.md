# Item 55, audit 2: art and visuals

Auditor: AUDIT55-ART (cloud session). Date: 2026-12-25. Scope: everything visual that is live on `main` at `84b0d16c` (release R3: 24 redone backdrops, new card faces, new fonts, reworked power icons, calmer capsule show). UI copy, audio and game design are covered by the sibling audits. Rule IDs refer to `docs/research/ai-tells.md` (ART-1..ART-11, X-1..X-6, UI-1) and to the first audit, `docs/design-history/item55-ai-tells-audit.md`.

No code was changed. Evidence images are in `docs/design-history/item55-audit-2/art/` (cited as `[01]`, `[02]`, ...).

Severity: **S1** a player would notice and think "AI made this". **S2** a trained eye notices. **S3** polish.

## 1. Method

All checks were done in a real browser (Playwright, Chromium with SwiftShader) at game scale, phone landscape 844x390 (lane width 923 lu) and desktop 1280x720 (1400 lu), against the dev server and the production preview build.

- **Battles, all eight ages, both teams.** Bot-vs-bot matches per age through the capture page (`?dev=1&left=<age>&right=<age>&bots=1#capture`), plus a parade and fight of every unit of each age spawned on both sides (`dev.spawn`). Turrets, bases, HP bars and hit effects were seen in the same frames.
- **All 24 scenes** (three per age: `classic` and the two named scenes), empty lane, three camera spots each (72 frames), with `scenes=best&scene=<id>`.
- **Arena grounds.** The real game picks the lane ground from the player's arena (`src/app/main.tsx`, `arenas.list[save.arenaIndex]`), not from the age. I reproduced what a new player sees with `&arena=tar_pits` for Future, Cosmic and Modern.
- **Screens** from the screens gallery (`?dev=1#screens/<variant>/<new|mid|maxed>/<WxH>`): Home (first run, Arena 1, Arena 2, maxed), VS (general and online), result, collection, skins, army, customize tabs, profile, capsules, War Path, Trophy Road, mode select.
- **Card art and portraits** in the gallery (`#gallery/section=portraits`, 72 px and 128 px) and every rarity frame.
- **Capsule show** from the bench (`?dev=1&bare=1&autotap=perfect#capsuleBench/legendary-first`, `epic-new` and others), frame by frame.
- **Splash and loading screen**, General avatar and emotes, power icons in the deck and in battle.

Not checked closely: base skins one by one at close range, the War Path map art in detail, every evolve effect. These are named in section 5 as open.

## 2. Top 10 tells a player notices most

1. **Future and Cosmic armies fight on tar pits and summer grass** for every new player (S1, F-01) `[01]`.
2. **Friar, Alchemist and Tragic Chorus show the back of their heads on their cards** (S1, F-02) `[02]`.
3. **Cosmic scenes and Cosmic troops are one purple-grey monotone** with faceless helmets (S2, F-05, F-07) `[05]` `[08]`.
4. **Power icons are flat clip-art beside painted 3D card faces** (S2, F-08) `[07]`.
5. **The Home island landmark is ship masts standing on dry land** next to two blank teal boards (S2, F-04) `[04]`.
6. **Future scenes are grey cone towers under a lavender sky** (S2, F-06) `[06]`.
7. **Props and buildings borrowed across scenes and continents**: yurt at Troy, tepees in the Ice Age, acacias in a harbour city (S2, F-09) `[10]` `[11]`.
8. **The Legendary walkout lands on a generic sawtooth-mountain strip**, not on the card's age (S3 to S2, F-11) `[09]`.
9. **The General avatar and emotes are a flat outlined SVG face with a horned Viking helmet** (S2, F-10) `[12]`.
10. **The Misty Moor tree reads as a floating caterpillar** (S2, F-03) `[03]`.

## 3. Findings

### F-01 (S1) The lane ground ignores the age

- **Where:** every battle. `src/app/main.tsx` sets `arena` from `save.arenaIndex` for the whole match. Arena 1 is Tar Pits (0 to 150 trophies), so every new player sees it. Reproduce: capture page with `left=future&right=future&arena=tar_pits` (and `cosmic`, `modern`).
- **What:** the Future white city and the Cosmic moon base stand behind a green grass strip, brown dirt and black tar holes `[01]`. A moon with grass is the single most "nobody looked at this" frame in the game. Other mismatches from the same cause: the Neon Harbor quay wall (drains, a ladder) under the Modern desert airbase; tar pits and summer grass in front of the Stone Glacier Valley; Kingsmoat and Powder Bay share the same masonry stamp.
- **Why it is a tell:** ART-9 (parts assembled without checking the whole) and X-4 (each piece fine alone, nonsense together). The backdrop and the ground were made by different passes and never seen side by side at game scale, which the hard rule forbids.
- **Fix:** let the age own the ground band and the arena own a small accent on top of it. Concretely: give each age a ground strip that matches its classic scene (regolith and dust for Cosmic, plated deck or paved maglev for Future, cobbles for Medieval, sand and tar for Stone), and keep the arena identity as props at the lane edge (Tar Pits: bubbling pools and bones at the edge, not in the walking lane). If the arena must stay visible, blend: arena ground for the first age only, then the age ground fades in at each age-up together with the backdrop. Add a capture test that renders every (age, arena) pair into one contact sheet so the pairing is seen before release.

### F-02 (S1) Card stills turned away from the camera

- **Where:** `public/art/portraits/friar.webp`, `alchemist.webp`, `tragic_chorus.webp`; seen in the collection, deck, card detail and capsule reveal. Gallery: `?dev=1#gallery/section=portraits&size=128`.
- **What:** the Friar card shows the back of a bald head and a hood, no face `[02]`. The Alchemist is a grey back with a green flask; the Tragic Chorus shows a hair bun and a sliver of mask. Boulder Hurler and Rifleman are in hard profile with the face pushed to the frame edge. The Friar also walks into battle seen from behind.
- **Why it is a tell:** ART-2 (the camera framing came from the generator, not from a choice). A card face exists to show a character; a team would never sign off a back-of-head card.
- **Fix:** re-pose these stills at three-quarter front with the face and the signature prop in the upper two thirds of the frame (Friar raising a lantern or a bell, Alchemist holding the flask up to the face, Chorus showing the mask). Add a portrait lint: a face must be detected in the central 60 percent of every still, run in the art pipeline, and a release block for stills that fail.

### F-03 (S2) Misty Moor's wind-bent tree

- **Where:** Medieval, scene `misty_moor`, left of the lane `[03]`.
- **What:** a long horizontal hedge-like mass with sticks hanging below, floating with no clear trunk base. At game scale it reads as a caterpillar.
- **Why it is a tell:** X-4 and ART-3 (a shape the generator half understood).
- **Fix:** a real windswept hawthorn: one thick leaning trunk rooted in a rock, the crown swept to one side, two or three bare branches. Keep it smaller than the abbey so the silhouette reads.

### F-04 (S2) Home island: masts on dry land and blank boards

- **Where:** Home, Powder Bay landmark, `src/ui/screens/home/Diorama.tsx` and `landmarks.tsx`; screens `home-first` and `home` at 1280x720 `[04]`.
- **What:** two masts with sails stand on a plank lying on the sand, with no hull and no water. Behind the right base stand two large dark-teal rectangles on poles with nothing on them. The cloud above is a flat three-bump stamp in a different style from the toon island.
- **Why it is a tell:** ART-3 (an object without its function) and ART-9 (one cloud stamp repeated across the sky).
- **Fix:** either a beached ship hull with the masts (a wreck fits a war island) or a small jetty with water lapping at the island edge. Remove the boards or turn them into something Ageborn owns, such as the two banners of the current age. Draw three or four cloud shapes in the toon style with rim light and vary their size.

### F-05 (S2) Cosmic scenes are one monotone

- **Where:** Cosmic `classic` and both named scenes `[05]`, plus `[01]` lower half.
- **What:** all three scenes are purple sky over grey-lavender rock with a big planet. The classic has a giant fluted cone in the middle that does not read as anything at game scale (a rock? a ruin? a reactor?).
- **Why it is a tell:** X-1 (a generic "sci-fi planet" with no specific idea) and the palette rule in UI-1 and A11: violet is reserved for Epic and Cosmic accents, not for a whole sky in three scenes.
- **Fix:** give each Cosmic scene a single idea and a colour key that differs: an ice moon in cold teal and white with a cracked surface and geysers; a rust-red mining asteroid with cranes and ore carts; a dark station hangar lit by warm sodium light with the stars through a window. Replace the fluted cone with something whose function is obvious (a launch tower with a rocket, a radio dish).

### F-06 (S2) Future scenes: grey cones under a lavender sky

- **Where:** Future `classic` and named scenes `[06]`.
- **What:** grey and white cone towers of the "generic future city" type, a lavender sky with purple clouds in the classic, low contrast between the layers.
- **Why it is a tell:** X-1 (could be any game's future level) and UI-1/ART-8 (violet sky).
- **Fix:** pick a specific future that belongs to the Ageborn arc from Modern: a solar-farm city with greenery terraces, a maglev station over a canal, an arcology under construction with cranes. Use a warm daylight sky (or dusk orange) so the cool troops pop against it.

### F-07 (S2) Future and Cosmic troops share helmet templates

- **Where:** battle and card art for `void_skimmer`, `nova_thrower`, `star_mortar`, `antimatter_rifler`, `void_whisperer`, and most Future units `[08]`.
- **What:** the same purple helmet with a black visor on five Cosmic units, and a shared helmet-and-visor template on Future units. In a fight they read as one unit with different guns. The earlier ages, by contrast, have distinct heads, beards, ages and complexions.
- **Why it is a tell:** X-6 (sameness across a set) and GD-5 (units must be told apart at a glance).
- **Fix:** give each unit one silhouette feature visible at 923 lu: an open visor showing the face, a fin or antenna, a backpack reactor, a cape, a different body size. Show faces where the role allows (the rifler and the thrower do not need a closed visor). Keep the shared material, vary the shape.

### F-08 (S2) Power icons are flat clip-art

- **Where:** deck and battle power buttons; `[07]` shows the deck row.
- **What:** some icons were reworked into painted art (Zeus's Bolts, Medusa's Gaze, Charybdis), but many are still flat vector symbols: Aegis is a shield with a star, Great Magnet a horseshoe magnet, Royal Decree a scroll with a seal, Great Bell a bell, Sharpshooter a pink crosshair, Field Hospital green crosses. Stampede is a featureless brown animal blob, Rockslide three potato shapes, Smoke Screen and Sandstorm plain circles.
- **Why it is a tell:** ART-6 (mixed styles side by side) and X-1 (stock metaphor icons that fit any game).
- **Fix:** finish the rework in the same painted toon style as Zeus's Bolts, and pick a moment instead of a symbol: Aegis as the bronze shield wall closing with a spark of impact, Sandstorm as a wall of sand swallowing a palm, Rockslide as boulders tumbling off a cliff edge, Stampede as two mammoths charging out of the frame. Keep the small corner badges (home, field, target); they work.

### F-09 (S2) Props and biomes borrowed across scenes

- **Where:** several scenes `[10]` `[11]`.
- **What:** the Bronze Siege scene puts a Mongolian yurt at Troy; the Bronze classic sets a Parthenon in front of a smoking volcano and repeats the temple twice in one view; Stone classic and Glacier Valley use tepees (a Plains stereotype in the Ice Age); the Modern classic harbour city and Monsoon River both have the same acacia; Alpine Viaduct Gorge has a stone pine and no gorge (the viaduct ends on two rock blocks in a flat meadow); Sabre Savanna mixes Utah arches, hoodoos and mesas with acacias; Misty Moor puts a ruined gothic abbey in the medieval age; the Aegean market stalls are duplicated; the same 3D cloud masses recur in Medieval classic, Zeppelin Docks, Windmill Polder and Future classic.
- **Why it is a tell:** ART-9 (a kit of parts reused without checking the place) and X-1.
- **Fix:** write a one-line place brief per scene (where on Earth or off it, what time of day, what happened here) and remove every prop that contradicts it: mudbrick or reed huts and mammoth-bone shelters for Stone, Bronze Age walls and a megaron for Troy, a working abbey for Misty Moor, a real ravine under the viaduct. Draw two or three cloud sets per age family instead of one global set.

### F-10 (S2) General avatar and emotes

- **Where:** VS screen, profile, emote wheel `[12]`.
- **What:** a flat SVG face with black outlines, blush dots and a horned Viking helmet, next to 3D toon troops.
- **Why it is a tell:** ART-6 (two styles) and X-1 (horned helmet is the stock "barbarian" cliché, and historically wrong).
- **Fix:** render the General from the same toon pipeline as the troops, with a face per age that matches the player's current age (a Stone chieftain with a bone torc, a Bronze strategos with a crested helmet). Emotes as the same head with real expressions.

### F-11 (S3, close to S2) Capsule show leftovers

- **Where:** `?dev=1&bare=1&autotap=perfect#capsuleBench/legendary-first`, `epic-new` `[09]`.
- **What:** the stage is now calm and good, but the Legendary walkout ends on a generic sawtooth mountain strip and a green band that is not the card's age scene. Thin gold orbit ellipses and dashed "summoning circles" sit under every reveal. The rare burst is cyan-electric, the "Perfect x3" ring is mint neon, "NEW EPIC" is glowing violet text and the holo foil is a rainbow gradient.
- **Why it is a tell:** X-1 (stock gacha vocabulary) and ART-8 (neon accents outside the palette).
- **Fix:** walk the Legendary out onto a slice of its own age's classic scene (Mammoth Matriarch onto the Stone ground and sky). Replace the orbit rings with a plinth that belongs to Ageborn, for example the stone sundial of the Sundial Capsule casting the light. Keep rarity colours to the A11 palette and the foil to a two-tone sheen in the card's age colour.

### F-12 (S3) Smaller scene notes

- **Treasure Cove** (Gunpowder): the fort sits on a uniform basalt block that reads as a wooden stockade, and its stair ends in the water. The Gunpowder classic umbrella-pine canopy seems to grow out of the base.
- **Glacier Valley** (Stone): the snow streaks on the mountains are uniform white sticks, and the waterfall starts in the middle of a cliff face.
- **Tar Pits ground**: at game scale the pits read as black holes in the lane `[01]`. Add a glossy rim and a slow bubble.
- **Medieval fights**: large translucent team-coloured shield bubbles wash over the scene. Reduce their opacity or show them as a rim only.
- **Splash**: the hourglass with crossed swords on a shield is a fairly generic emblem (X-1), and the troops are tiny on desktop. Otherwise the splash is good.
- **Home sky**: the same three-bump cloud stamp repeats (see F-04).

## 4. What is good now

- The troops share one toon render, outline and light, and the earlier ages have distinct heads, beards, women, ages and complexions.
- No extra fingers, melted props or pseudo-text anywhere I looked. Shield emblems are real symbols (a lambda, a paw, a sun).
- Turrets sit on a consistent plinth family; bases are clearly distinct per age.
- Windmill Polder, Harbour Town, the Industrial classic and Zeppelin Docks have a specific identity and read well at game scale.
- Card busts show each card's weapon, and the rarity frames are clean.
- The capsule stage is neutral slate with light used as a signal; the show is calmer and clearer than in audit 1.
- The splash is now game art with a path logo, not a stock gradient.
- The Home islands per arena are coherent as a set.
- The shipped fonts (Lilita One, Signika) give the game its own voice.

## 5. Open, not checked closely

Base skins one by one, the War Path map art, every evolve and power effect in battle at close range. A short follow-up pass should cover them before the next release.

## 6. Kort resumé til ejeren (dansk)

Kunsten er blevet markant bedre siden første audit: tropperne hænger sammen i stil, der er ingen klassiske AI-fejl som ekstra fingre eller volapyk-tekst, og flere baggrunde har nu en tydelig identitet. To ting vil en almindelig spiller dog straks lægge mærke til. Kampbanens jord følger arenaen i stedet for tidsalderen, så nye spillere ser fremtidsbyen og månebasen stå på tjæregrave og grønt græs. Og tre kort (Friar, Alchemist, Tragic Chorus) viser bagsiden af hovedet. Derefter kommer Cosmic og Future, der er ensartede i både baggrunde og hjelme, magtikonerne, der stadig er flad clipart ved siden af de malede kort, og nogle lånte rekvisitter som en mongolsk jurte ved Troja. Alle fund har et konkret forslag til en løsning, der hører til Ageborn.
