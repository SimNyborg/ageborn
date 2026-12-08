# Item 55 audit: the AI tells in Ageborn

> Track TELLS, 2026-12-08. A read-only audit of the whole game against the catalogue in `docs/research/ai-tells.md`
> (tell IDs such as ART-6 or COPY-5 refer to it). No game file was changed. Fixes come in later jobs, through the
> tracks that own each part; anything that changes rules or structure is a proposal for the owner. Evidence (screens,
> contact sheets, spectrograms, measurements) lives in `/tmp/claude-0/s/448263306536/scratchpad/tells/` and is not
> committed; paths below are relative to that folder.

## 0. The ten findings a player would notice first

Ranked by how strongly a player would read each as AI-made, weighted by how often it is seen or heard.

| # | Finding | Tells | Strength | Batch |
|---|---|---|---|---|
| 1 | **The music is stock General MIDI**: every cue plays the FluidR3 soundfont, all eight battle cues share one 96-second form, tempo and theme, and the dynamics are flat (loudness range 1.3-7.1 LU across the cues). The owner already hears it as "AI-like" (item 53). (T-A1) | AUD-1, AUD-2, AUD-4 | high | B1 |
| 2 | **The game's fonts never ship**: no font file exists in the build, so every title, button, number, the logo and the evolve banner use the device's system font (Inter in all our screenshots, the first AI default Anthropic names). (T-U1) | UI-7 | high | Q2 |
| 3 | **The splash is the placeholder the owner rejected in item 3**: a gold triangle and two blocks on a plank over an indigo glow, the first frame of every visit. (T-U4) | ART-11, UI-1, X-5 | high | Q3 |
| 4 | **Sameness across the roster**: every human unit has the same face, and each age repeats one roster under new names, often with word-for-word the same card text (Pikeman = Graviton Halberdier; 280 description pairs over 80% alike). (T-R2, T-C2, T-D2) | GD-5, X-6 | medium-high | B2, P2 |
| 5 | **An indigo-violet second palette**: Collection, Customize, the War Council, the capsule stage and the splash sit on purple-blue gradients the design system never chose. (T-U3) | UI-1, UI-2 | medium-high | Q3 |
| 6 | **One General MIDI gunshot behind every gun and explosion**, from the musket to the howitzer. (T-A2) | AUD-1, AUD-7 | medium-high | B1 |
| 7 | **A text-to-speech narrator reading stock-epic lines** ("A new age dawns!", "Victory! The first of many."): 55 voiced lines, most of them heard in the first sessions. (T-A3, T-C4) | AUD-6, COPY-2 | medium | Q1, B1 |
| 8 | **Capsule and meter sprawl**: seven tiers, nine capsule kinds, crates, bags, stacks, six pity counters and patch-note notices to explain them. (T-D1, T-C7) | GD-2, GD-3 | medium | P1, Q1 |
| 9 | **Stock sci-fi names in the late ages**: 71% of Cosmic card names are built from stock space words (Star, Void, Ion, Warp, Nova, Tachyon), against the witty, specific names of the early ages. (T-C1) | COPY-5 | medium | Q1 |
| 10 | **Backdrops from one template and two art styles side by side**: every scene is the same hazy strip of evenly spaced props, and vector backdrops, power icons and avatar faces sit next to the toon renders. (T-R3, T-R4) | ART-9, ART-6 | medium | B3, B4 |

Below these: the dashboard density of chips, caps labels and stat tables (T-U5 to T-U7), squeezed and covered text
(T-U8), decorative glow (T-R5), soft portraits (T-R1), term drift and exclamation marks (T-C3, T-C5), grand cosmetic
names (T-C6), the +5% upgrades (T-D3), the generator names of the AI Commanders (T-C8) and Epic's Tailwind purple
(T-U2).

**What is not there.** None of the classic image-model errors (extra fingers, melted props, fake lettering), no
emoji, no em dashes, no chatbot residue and no "unleash your destiny" copy. The game reads as made by a careful team
whose type and music were left at their defaults, whose palette drifted toward the AI default in places, and whose
content was multiplied faster than it was made distinct.

## 1. Method

**What was checked.**

- **Every screen** of the dev screens page (`?dev=1#screens/<variant>/mid/<size>`) at 844 x 390 and 1280 x 720:
  129 variants at each size, 258 screenshots (`shots/screens/phone/`, `shots/screens/desktop/`, contact sheets in
  `sheets/s-*.png`).
- **The real flows** in the running game (`?dev=1&game=1` and `&autopilot=1`), at both sizes and DPR 2: the splash and
  the title as a new player meets them, the first battle with its prompts, a whole autopiloted onboarding battle to
  the result, and Home with the five tabs after onboarding (`shots/flow/`, `shots/home/`).
- **Battles in all eight ages** on the capture page (`?dev=1#capture`, both sides bots, the battle camera's game-scale
  width), three moments each, phone for all ages and desktop for five (`shots/ages/`).
- **The capsule show** on the capsule bench (`shots/capsule/`), the portrait and unit gallery (`shots/gallery/`), all
  201 card portraits and all 24 scene backdrops from the shipped files (`sheets/portraits_all.png`,
  `sheets/portraits_team.png`, `sheets/backdrops.png`).
- **Every UI string**: all 18 `src/i18n/*.en.json` files, 3,643 strings and 17,230 words, scanned for every copy tell
  that can be searched (dashes, exclamation marks, emoji, inflated words, the model's sentence shapes, residue, all
  caps, near-duplicates) and read by hand where it matters (`static/strings.json`).
- **Names**: cards, skins, cosmetics, scenes, base skins, Generals, titles, feats, capsule kinds and tiers, arenas,
  the AI Commander and online name generators (`src/content/names.ts`).
- **The look in code**: fonts, colour tokens and their hues, gradients, glows, blur and uppercase rules in every CSS
  file, emoji in the UI code, Tailwind's default palette.
- **Systems and economy**: DESIGN A1, A6 and A15.13, the save's top-level fields, the capsule kinds and tiers.
- **Audio**: every shipped music cue measured with ffmpeg (EBU R128 loudness and loudness range), spectrograms and
  waveforms of four cues, the effect designs in `tools/audio/sfx/`, and a rough pitch track of eleven narrator lines
  (`audio/`).

**What could not be judged.** I cannot listen: the audio findings rest on measurements, the pipeline's own recipe
and the owner's ear (item 53), and the narrator's delivery needs the owner's A/B listen. Motion is judged from stills
and short frame runs only. The fonts seen in these screenshots are this machine's (it has Inter installed), not a
phone's (T-U1).

**How strength is scored.** High: most players would notice it within a session and many would say "AI" or "cheap".
Medium: a player who looks closely, or a reviewer, would. Low: only a designer or a tell-hunter would.

## 2. Findings by area

### 2.1 Art

The troops, turrets, forts and bases share one toon render with one outline and one light, and nothing on the lane
shows the classic image-model errors (no extra fingers, no melted props, no fake lettering). The art tells are of the
other kind: sameness across a large set (T-R2, T-R3), a seam between two art styles (T-R4), and image hygiene
(T-R1).

**T-R2. One face for everyone (GD-5, X-6). Strength: medium-high.**
- Where: all 201 portraits (`sheets/portraits_all.png`) and the units on the lane.
- What: every human unit has the same round head, the same nose and the same eye; ages and roles differ only by hat,
  weapon and team colour. At card size a Stone hunter, a Medieval friar and a Modern medic are the same person in
  different hats. Owner item 51 ("all the units must be more unique") is the same complaint from the gameplay side.
- Fix: three to five head types and real variation inside an age (age, beard, nose, expression, body build), set in
  the art README and applied in the next troop wave. Owner: art.

**T-R3. Every backdrop follows one template (ART-9, X-1). Strength: medium.**
- Where: the 24 scenes (`sheets/backdrops.png`).
- What: a big hazy sky over one horizon strip of evenly spaced props on the same ground band; rows of identical
  houses, trees, towers and ships. Each scene is pleasant; side by side they read as one generator with eight themes.
  In battle (`sheets/ages-phone-1.png`, `sheets/ages-phone-2.png`) a soft haze washes out every age, light shafts fall
  from the top-left in Stone and Medieval, the Future city is white on white (its white robots blend into it), and
  the Cosmic age is the stock purple crystal field.
- Fix: vary the composition per scene (a near foreground piece, a landmark off-centre, depth layers that overlap,
  breaks in the strip), and no identical prop twice in one view. Owner: the world tracks.

**T-R4. Two art styles side by side (ART-6). Strength: medium.**
- Where: the toon 3D renders (troops, turrets, bases, portraits) sit next to flat vector art in the same frame:
  the backdrops and the title island (soft fills, no outlines), the Age Power icons (the Army row puts render
  portraits and vector power discs side by side, `shots/screens/desktop/army.png`), and the avatar faces on the VS,
  Result, emote and Profile screens (`sheets/s-phone-vsres.png`).
- Why: one asset family that looks like a different game is the trigger players name most (Anno 117, Doomscroll).
  Each family is fine; the seam is what shows.
- Fix: bring the families toward one look: the same outline colour rule and highlight shape on the vector art (A11),
  the power cards drawn from the power's in-battle effect or a rendered prop, and avatar faces shaded like the troops
  or rendered from the same heads (T-R2). Owner: art, UI.

**T-R5. Glow and light rays as decoration (ART-8). Strength: low-medium.**
- Where: the light shafts on the Stone and Medieval backdrops; the capsule stage, where every phase sits in white rays
  and the Legendary step adds a purple sphere, purple lightning and sparkles (`shots/capsule/legendary-first-15.png`);
  the Aeon drum's neon rings; the purple and mint glows on the Future and Cosmic troops.
- Why: when everything glows, nothing is emphasised, and soft rays and neon are the stock decoration of generated art.
- Fix: glow only where it signals an event (the reveal of the rarity itself, a power, a ready state); no rays on the
  backdrops; the capsule stage on a neutral ground so the tier colour and the card carry the moment. Owner: art, UI.

**T-R1. Portraits and sheets are 256-colour palette PNGs without dither (ART-1, ART-4). Strength: low-medium.**
- Where: `art/blender/ageborn_art/sheet.py` quantizes every unit sheet and portrait (`FASTOCTREE`, no dither; "no
  visible loss at game size"). The portraits are 256 x 256 palette PNGs of about 15 KB each (`public/art/portraits/`).
- What: at twice their size the faces and cloth break into blotchy bands with smeared edges (`sheets/grenadier_x2.png`),
  the look people describe as smeared AI faces.
- In the screens: at the card-tile size (72 CSS px at DPR 2, `sheets/portrait-crop-x3.png`) the portraits are soft
  and the shading breaks into patches, a muddier look than the crisp vector icons beside them; nothing in the game
  shows them much larger than they are stored. The crops also cut hats and heads at the frame edge on several cards.
- Fix: export the portraits as RGBA WebP (or dithered PNG) at twice the largest display size and check the bytes
  against the budget; frame every portrait on the head with the same margin. Owner: the art pipeline.

### 2.2 UI and layout

The menus are competent: a clear grammar, one gold primary on most screens, drawn icons, no emoji. What reads as
generated is the type (T-U1), an indigo-violet second palette that the design system never chose (T-U3), the first
frame every player sees (T-U4), and a density of chips, badges, caps labels and stat tables that makes several screens
look like a dashboard (T-U5 to T-U7).

**T-U1. The game's own fonts never ship, so every screen uses the device's system font (UI-7). Strength: high.**
- Where: `src/ui/theme.css` names `--ui-font-text: 'Inter', system-ui, ...` and `--ui-font-display: 'Barlow
  Condensed', 'Roboto Condensed', 'Arial Narrow', system-ui, ...`. No `@font-face`, font file or font package exists in
  `src/`, `public/`, `index.html` or `package.json`. The UI plan (3.3) chose both faces "self-hosted as subset woff2",
  with the system stack only "until the files ship (UI-7)"; they never shipped. The battle numbers, the mount labels,
  the power targeting and the capsule reveal words name `system-ui` directly (`src/render/feel/numbers.ts`,
  `src/render/mounts.ts`, `src/render/powerTargeting.ts`, `src/capsule/fx.ts`).
- Effect: a player sees Roboto (Android), San Francisco (iPhone, Mac) or Segoe UI (Windows) in every title, button and
  number, and the logo's letters (`Wordmark.tsx`, a 900-weight `<text>` squeezed to a fixed width with
  `lengthAdjust="spacingAndGlyphs"`) are a system font stretched to fit. This machine has Inter installed, so every
  screenshot review so far has seen Inter: the first font Anthropic names as an AI default.
- Seen in the screens: Chromium's own report (CSS `getPlatformFontsForNode`, `shots/screens/phone/home.fonts.json`)
  gives "Inter" for the screen titles whose CSS asks for Barlow Condensed. Every title, the logo, "VICTORY", "BATTLE"
  and the capsule names are Inter Black or Bold in the captures (`shots/flow/first-phone/b-title.png`,
  `shots/screens/phone/result-win.png`): the look of a web template, and the biggest single reason the menus read as
  generic. The evolve banner ("Medieval Age!", "Future Age!"), the moment DESIGN A1 calls the best of every match, is
  the same system font with a gold fill and an outline (`shots/flow/auto-phone/b00-ff900.png`).
- Fix: pick the faces again with the tells in mind (a display face with character for titles, numbers, buttons and the
  logo; a text face that is not Inter), ship them as subset woff2 under the OFL with `font-display: swap` and a
  preload, turn the logo's letters into paths so they never depend on a font, and point the canvas texts at the same
  faces. A test that fails when a `--ui-font-*` token names a face the build does not ship. Owner: UI.

**T-U4. The splash is still the placeholder the owner rejected in item 3 (ART-11, UI-1, X-5). Strength: high.**
- Where: `index.html` (`#splash`), the first frame of every visit (`shots/flow/first-phone/a00-639ms.png`).
- What: a gold triangle and a blue and a red block on a brown plank, a thin shimmering bar, on a dark indigo radial
  gradient (`#2f2b52` to `#1b1a2e`) with a gold glow. The owner described exactly this on 2026-10-03 (queue item 3:
  "flat blue and red blocks and a gold triangle on a plank, plus a thin grey bar") and asked for a real logo mark and
  wordmark and an animated loading scene. It looks like a placeholder made of primitives, which is what players read
  as unattended.
- Fix: item 3 as the owner asked it: the logo lockup (emblem and lettering as paths) and a small scene made of the
  game's own art (units marching, a base being built) with a lively progress element, on the game's slate; static
  HTML, CSS and images so it still paints at once. Owner: UI.

**T-U3. An indigo-violet second palette (UI-1, UI-2, X-3). Strength: medium-high.**
- Where: the Collection and Customize panels (`.col-panel` in `src/ui/screens/collection/collection.css`: a
  translucent gradient from `rgba(58, 53, 111, 0.85)` to `rgba(31, 27, 62, 0.9)`, about `#333062` on screen); the War
  Council panel in battle (`src/ui/hud/council.css`: `--cn-panel: #2a2150`, gradients `#5c4a8a` to `#2e2450`); the
  splash and the page colour (`index.html`: `#2f2b52`, `#1b1a2e`, `theme-color`); avatar and class-icon discs
  (`#2b2754`, `#3a356f`); the locked card tiles; the Aeon capsule's electric indigo (`--ui-tier-aeon: #5d3dff`) with
  its glow.
- Why: the design system (`theme.css`, ui-plan 3.2 and 3.7) chose a neutral dark slate so the art and the reserved
  colours carry the colour. The indigo-violet surfaces are the colour most named as the AI default, and a whole tab
  (Customize, `sheets/s-desktop-cust.png`) sits on one.
- Fix: Collection, Customize, the Council and the splash on the slate surfaces (`--ui-surface-*`); violet kept for
  Epic and the Cosmic age only. Owner: UI. Quick win.

**T-U5. Mode select is a row of identical cards with rainbow headers (UI-6, UI-10). Strength: medium.**
- Where: `shots/screens/phone/modeSelect.png`. Quick Battle green, Ladder blue, Conquest red, the next card yellow:
  glossy header bars of the same shape in rotating colours, each card with its own gold "Battle". Red here means
  nothing destructive, against the game's own grammar.
- Fix: one panel per mode with its own art or emblem, colour by meaning only, one primary on the screen. Owner: UI.

**T-U6. Chips, badges and caps labels everywhere (UI-4, UI-8). Strength: medium.**
- Where: Army tiles carry five or six marks each (cost coin, class badge, level, rarity gem, cooldown, slot);
  status dots ("● ONLINE", "● CONNECTED"); 98 CSS rules set `text-transform: uppercase` (WAR PATH, ARENA 4, RANKED,
  ONLINE, OPPONENT, TRAINING MATCH, AVAILABLE · 6, LOCKED · 19, STRONG VS, WEAK VS, BATTLE WHEEL, STARTER EMOTES,
  INFANTRY, RANGED, AGE POWER); the onboarding tip "New: 3 decks. Tap one to switch." overlaps the "IN BATTLE" title
  on Army and the format line on Home at both sizes (`shots/screens/*/army.png`, `home.png`).
- Fix: caps only for the few short tags the UI plan allows (3.3); class words in sentence case under the name; one
  status mark per item; the tip placed so it never covers a label. Owner: UI.

**T-U7. Spreadsheet stats on the card detail (UI-9, GD-4). Strength: low-medium.**
- Where: every card detail shows eight to ten numbers in a two-column table (HP, Damage, Attack every, Damage per
  second, Range, Speed, Army size, Train time, Splash, Cost; `sheets/s-phone-cards1.png`); the Profile is a grid of
  identical stat tiles with icons.
- Fix: the three numbers that decide (for example HP, damage per second, range) as large figures with icons; the rest
  behind "More". Owner: UI.

**T-U8. Squeezed and covered text (X-5). Strength: low-medium.**
- Where: card names squeezed sideways to fit their tile ("Longbowman" in the battle tray, `shots/flow/auto-phone/
  b00-ff900.png`), the logo's letters stretched by `lengthAdjust`, a level badge over "Pulse Trooper" (`b01-ff900.png`),
  the "Evolving..." pill over the gold counter, and the onboarding tip over labels (T-U6).
- Why: distorted letters and labels that cover numbers read as output nobody looked at.
- Fix: names wrap to two lines or scale down evenly to the 11 px floor (ui-plan 3.3 already says so); pills and tips
  placed so they never cover a number or a title. Owner: UI. Quick win.

**T-U2. Epic purple is Tailwind's default purple-500 (UI-1). Strength: low.**
- Where: `--ui-epic: #a855f7` (`theme.css`, `icons.tsx`, the Result screen, the victory art); the old Aeon colour was
  violet-500 (#8b5cf6). Purple for Epic is the genre's convention, so the risk is small; the exact framework default is
  the tell. Fix: an Epic purple from our own palette. Owner: UI. Quick win.

### 2.3 Copy and naming

**T-C1. Late-age card names are built from stock sci-fi stems (COPY-5, X-1). Strength: medium.**
- Where: `src/i18n/content.en.json`, `card.*.name`.
- What: 25 of the 35 Cosmic card names (71%) and 13 of the 30 Future names (43%) are a stock space stem plus a noun:
  Star Legionnaire, Starwarden, Star Fighter, Star Mortar, Star Leviathan, Starfall, Starfall Battery, Starburst Gun,
  Void Skimmer, Void Whisperer, Ion Ranger, Ion Strike, Ion Turret, Warp Stalker, Warp Strike, Gravity Sage, Nova
  Thrower, Pulsar Pulse, Tachyon Lance, Antimatter Rifler; Plasma Lancer, Plasma Mortar, Pulse Laser, Pulse Trooper,
  Holo Decoy, Holo Projector. "Star" starts 11 card names. The early ages show the method the late ages lack: Bonker,
  Pebbler, Belly Bowman, Honk Ballista, Coehorn Crew, Congreve Rack, Powder Monkey, Grumpy Toad.
- Fix: rename the Cosmic and Future rosters by the early ages' method (a job, a material, a joke, a word of the
  period's own future-talk); at most one "Star" and one "Void" per age. The ids stay. Owner: copy. Quick win.

**T-C2. Identical card text across ages (GD-5 showing through the copy). Strength: medium-high.**
- Where: `card.*.desc`. 280 pairs of the 339 descriptions are more than 80% alike; several are word for word the same:
  Pikeman and Graviton Halberdier ("Anti-heavy with reach. Brace: immune to knockback and charge bonuses. Deals triple
  damage to armored and mech targets."), Grapeshot Gun and Starburst Gun, Friar and Field Surgeon; Shield Bearer and
  Barrier Trooper differ in one word.
- Why it reads as AI: the same card with a new name in each age is the oatmeal problem in its plainest form, and the
  card text proves it to anyone who reads two cards.
- Fix: the design side is T-D2. On the copy side, a test that fails when two cards of different ages share a
  description, so each age's version has to say what is its own. Owner: design (rules), copy (text).

**T-C3. Term and number drift (COPY-8). Strength: low.**
- "Heals the two most wounded allies" (Friar) against "Heals the 2 most hurt allies" (Herbalist); "Lance charge" and
  "Charge" for one rule; "Hits air", "Hits air too", "Hits ground and air"; "Blunt: deals less damage to armored
  targets" and "Blunt against armor". The age names follow three patterns: "Stone Age", "Bronze Age: Hellas", "Age of
  Muskets", "Industrial Age: Great War".
- Fix: a glossary and one sentence template per keyword in the copy guide. Owner: copy. Quick win.

**T-C4. The voiced first-time lines are stock epic (COPY-2, GD-9; read by text-to-speech, AUD-6). Strength: medium.**
- Where: `narrator.firstEvolve` "A new age dawns!", `narrator.firstVictory` "Victory! The first of many.",
  `narrator.firstLegendary` "A Legendary joins your army!"; also quick chat "What an epic battle!" and Kennel Master
  "unleashes".
- Fix: lines in the voice the Generals already have ("Grogg ready. Grogg nap first.", "Tea's getting cold. Charge!"),
  then re-render the three narrator files. Owner: copy, then audio. Quick win.

**T-C5. Exclamation marks on routine toasts (COPY-7). Strength: low.**
- "Reward claimed!", "Copied!", "Save imported!", "Crafted!", "Skin crafted!", "New title!", "Complete!", "Unlocked!",
  "Opponent found!", "Forts!", "New units!", "Drag onto the battlefield!". 85 strings carry "!", most of them rightly
  (emotes, quick chat, the comic hit words, Victory).
- Fix: "!" only at peaks (Victory, a Legendary, NEW, the hit words, chat); toasts and hints without. Owner: copy.

**T-C6. Grand stems in the premium cosmetics (COPY-5). Strength: low-medium.**
- Aeon Collection, Aeon Hourglass, Aeon Armour, Eternal Dawn, Starborn Halo, Chrono Hourglass Helm, Sun-Emperor
  Crown, Phoenix Mantle, Dragonscale Armour, Nebula Cape (stems across cosmetic names: Star 9, Nebula 4, Golden 4,
  Aeon 3, Holo 3). The cheaper items have the house voice: Teapot Golem, Pufferfish Balloon, Panda Paladin, Tin Can.
- Fix: name the top items with the same wit. Owner: copy.

**T-C7. Rule-change notices that read like patch notes (a symptom of T-D1). Strength: medium.**
- `ui.notice.capsuleLadder.body` (258 characters: "Gold and Platinum join the ladder above Jade, and Aeon now holds 3
  Legendaries. Jade no longer turns a Rare into a Legendary. Unopened Aeon Capsules keep what they hold, get 100 Dust
  more and are now called Gold..."), `ui.notice.sundial.body`, `ui.info.supplyRule` ("The Supply Capsule has
  retired...").
- Fix: shorter notices now (what changed for you, in one line); fewer systems later (T-D1). Owner: copy now.

**T-C8. The AI Commanders' names come from a fantasy syllable generator (COPY-5). Strength: low.**
- `src/content/names.ts`: "Brak/Vel/Kel + ka/mir/wyn" and "Storm/Ember/Frost + fang/heart/crest" ("AI · Velwyn
  Stormfang"). They are labelled AI, so the read is honest, but they are the generator kind of name. Fix (optional):
  tie the parts to the ages. Owner: copy.

### 2.4 Game design

**T-D1. Capsule and meter sprawl (GD-2, GD-3). Strength: medium. A proposal for the owner.**
- The currencies are few (Amber and Dust, plus copies and trophies), which is right. The sprawl is in the reward
  machinery: seven capsule tiers (Clay, Bronze, Silver, Jade, Gold, Platinum, Aeon), nine capsule kinds (Sundial,
  Supply, Trophy Road, Clay Meter, Age, Codex, Conquest, Age Unlock, War Path), Starter Capsules, Wardrobe Crates, a
  bag, stacks, summit strikes, six pity counters, the Clay meter, the War Chest, Codex Level, Trophy Road, Conquest
  stars, War Path stars, feats and titles. The notices (T-C7) and the long Odds texts exist to explain it, and A15.13
  already had to cap the meters on Home and Result.
- Proposal: fewer capsule kinds, named by where they come from; four or five tiers; legacy notices retired. Owner:
  design, after the owner decides.

**T-D2. Each age repeats one roster under new names (GD-5). Strength: medium-high. A proposal for the owner.**
- See T-C2 and T-R2. Owner items 51 and 52 already ask for unique signatures and synergies. Proposal: every card has
  at least one rule or behaviour that no card of another age has, or it merges with its twin.

**T-D3. Upgrades are +5% HP and damage per level over ten levels (GD-4). Strength: low-medium. A proposal.**
- DESIGN A6.6; the tutorial says "+5% HP and damage". It is the Clash Royale model the owner chose; the ring trims at
  L4, L7 and L10 are the only visible steps. Proposal: one visible behaviour step per card (at L5 or L10), so a level
  changes play as well as numbers.

**What the design already does right (keep):** a real hook of its own ("From clubs to lasers in one battle"; evolving
as the best moment of every match), eleven named Generals that play differently, only two spendable currencies,
honest odds and no timers on Home.

### 2.5 Audio

**T-A1. Stock General MIDI music with flat dynamics, one form in every age (AUD-1, AUD-2, AUD-4). Strength: high.**
- Where: `public/audio/music/`; recipe in `tools/audio/README.md`.
- What: every cue plays FluidR3_GM soundfont samples (with a few synthesized layers). All eight battle cues share one form, tempo, length and theme (44
  bars, 110 BPM, 96.6 s). Their loudness range is low (3.7-7.1 LU; the menu 2.0 LU, the capsule room 1.3 LU). The
  waveform of `music.stone` is one even band for 96 seconds and its spectrogram a dense block below 500 Hz from start to
  end (`audio/music.stone.wave.png`, `audio/music.stone.spec.png`). This is the owner's "very bad and AI-like" (item
  53) in measurable form: stock timbre, loops without dynamic shape, mush in the low mids.
- Already done: item 53's quick fix lowered the music bus from 0.55 to 0.31 (about 5 dB); the music now sits under the
  effects.
- Fix: items 53 and 54 (curated generated stems or recorded instrument samples, a theme players can hum, sections with
  dynamic contrast, ages that differ in more than instruments). Owner: audio.

**T-A2. One General MIDI gunshot behind every gun and explosion (AUD-1, AUD-7). Strength: medium-high.**
- Where: `tools/audio/sfx/sounds.py`: GM program 127 ("Gunshot") pitched for the musket, rifle, carbine, MG, gatling,
  grapeshot, cannon and every explosion size; GM woodblock, toms and pizzicato make the clicks, hits and spawns.
- Fix: a source per weapon family (recorded CC0 or generated and curated), three or more variants each. Owner: audio
  (items 53 and 54).

**T-A3. A text-to-speech narrator (AUD-6). Strength: medium, unverified by ear.**
- 55 lines rendered with Kokoro (voice "Lewis", owner item 39). A rough pitch track (autocorrelation; not a listening
  test, octave errors likely) shows normal movement in most lines (8-11 semitones between the 10th and 90th percentile)
  but flat short calls: "Evolve!" 5.6 semitones, the War Path unlock lines about 2 (`audio/f0.py`).
- Fix: the owner's A/B listen of the flat lines against a designed voice (item 54); re-voice or cut the flat ones.
  Owner: audio.

**What the audio already does right (keep):** three variants and a pitch and volume spread on frequent sounds,
seamless loops, the phone-speaker check, and the music level under the effects.

### 2.6 What already avoids the tells

Keep these; they are what a team with taste looks like, and several are rare in AI-made games.

- **The copy's voice.** No em dashes, no emoji, no "unleash your" or "embark on", no "not just X, it's Y", no chatbot
  residue in 3,643 strings; short tutorial prompts; Generals and feats with real character ("Grogg ready. Grogg nap
  first.", "Money first. Manners later.", "Commons can conquer."); the early ages' card names (Bonker, Pebbler,
  Belly Bowman, Honk Ballista, Coehorn Crew).
- **Drawn icons and emotes.** No emoji anywhere in the UI; the class, currency and system icons are one drawn set
  (`icons.tsx`), and the 24 collected emotes are small animated characters with a mascot (Pebble), not stock faces.
- **The colour grammar.** Gold means go, green spend, red destructive, slate neutral, in most screens (the exceptions
  are T-U3 and T-U5).
- **One render pipeline for the troops and the world.** Every troop, turret, fort and base is a toon render with the
  same outline and light (the detail-standard waves), so the lane does not mix rendering tiers.
- **The comic moments.** The Result vignettes ("SPLAT!", "BONK!", the pie, the rain cloud) and the hit words are
  specific jokes, not generic celebration.
- **The design's own hook** ("From clubs to lasers in one battle"), eleven Generals that play differently, only two
  spendable currencies, honest odds, no timers on Home, and a simulated online player with human timing that is never
  mean.
- **Audio craft where it is not the soundfont:** three variants and pitch and volume spread on frequent sounds,
  seamless loops, a phone-speaker check, and the music now under the effects.

## 3. Fix batches

Each batch can go to one track as one job. Sizes are rough agent-days.

### 3.1 Quick wins (copy and small UI; no rule changes)

| Batch | Holds | Owner | Size |
|---|---|---|---|
| Q1 Copy pass | T-C1 (rename the Cosmic and Future rosters by method; ids stay), T-C3 (glossary, keyword templates, one pattern for age names), T-C4 (three narrator lines, "epic battle", "unleashes"), T-C5 (exclamation marks), T-C6 (premium cosmetic names), T-C7 (short notices); plus the string lint and the "no shared description across ages" test (section 4). The three narrator files are re-rendered with the current voice until item 54 decides the voice. | copy (any track with the copy guide), audio for the re-render | 1 |
| Q2 Fonts and type | T-U1: choose the faces (a display face with character, a text face that is not Inter; OFL), subset woff2 with Danish letters, `@font-face` with `font-display: swap` and a preload, the logo's letters as paths, the canvas texts (battle numbers, mount labels, power targeting, capsule words) on the same faces, the font test; screenshots on both sizes | UI | 1 |
| Q3 Palette and splash | T-U3 (Collection, Customize, the War Council and the capsule stage onto the slate surfaces; violet only for Epic and the Cosmic age), T-U4 (the splash as item 3 asked: the logo lockup as paths and a small scene of the game's own art with a lively progress element, on the slate; still static so it paints at once), T-U2 (an Epic purple of our own) | UI | 1 |
| Q4 Calmer screens | T-U5 (mode select without rainbow headers, one primary), T-U6 (caps only for short tags, one status mark per item, the tip placed off the labels), T-U7 (three key stats large, the rest behind "More"), T-U8 (no squeezed names, nothing covering numbers) | UI | 1-2 |
| Q5 Portrait export | T-R1: RGBA WebP or dithered PNG at twice the largest display size, a consistent head-and-shoulders frame, the byte budget checked | art pipeline | 0.5 |

### 3.2 Big ones (re-renders, redesigns, audio)

| Batch | Holds | Owner | Size |
|---|---|---|---|
| B1 Music, effects and voice | T-A1, T-A2, T-A3: items 53 and 54 as planned (the owner's ElevenLabs plan decides the route); a theme players can hum, real sections and dynamics, ages that differ in more than instruments, a source per weapon family, the narrator's flat lines | audio | 2-4 (already sized in item 53) |
| B2 Faces | T-R2: three to five head types and variation inside each age, written into the art README, then applied with the next troop wave (portraits re-render with them) | art | 3-5 |
| B3 Backdrop composition | T-R3: a composition pass over the 24 scenes (foreground pieces, off-centre landmarks, overlapping depth, no repeated prop in one view) | world tracks | 2-3 |
| B4 One art family | T-R4 and T-R5: the vector families (power icons, avatar faces, emotes, the title island) brought to the troops' outline and highlight rules or replaced by renders; glow only where it signals | art, UI | 2-3 |

### 3.3 Proposals for the owner (rules or structure)

| Proposal | What it would change | Why |
|---|---|---|
| P1 Fewer capsules | Merge the nine capsule kinds into a few named by their source, four or five tiers instead of seven, retire the legacy notices | T-D1: the reward machinery is the most "generated" part of the design; it needs paragraphs to explain |
| P2 Every card its own | Each card gets a rule or behaviour no card of another age has, or merges with its twin; identical descriptions become impossible (a test) | T-D2, T-C2, owner items 51 and 52 |
| P3 Levels that show | One visible behaviour step per card at L5 or L10 in place of a plain +5% | T-D3 |
| P4 Ages that sound different | Each age gets its own cue (form, tempo, theme variation), not one 96-second arrangement in eight instrument sets; this changes A13's "one form so an evolve cross-fades at the same point" rule | T-A1; item 53 may decide it anyway |

**Order.** Q1, Q2 and Q3 first: they are cheap, need no Blender slot and fix the three things every player sees in
the first minute (the splash, the type, the palette) plus the copy. B1 is already queued as items 53 and 54. Then Q4
and Q5, then B2 to B4 with the art round's waves. The proposals go to the owner with the next status.

## 4. Prevention: proposed text for the standing guides

Item 55 step 4. This audit changes no file; the orchestrator applies these in a later job (the owner of each guide
reviews its wording). The source is the twelve rules of `docs/research/ai-tells.md` Part 8.

**`CLAUDE.md`, a new hard rule after "Intuitive UI and satisfying motion":**

> - **No AI tells** (owner item 55; `docs/research/ai-tells.md`). Ageborn must look, read, sound and play like a game
>   made by a team with taste. Every asset, name, string, sound and system needs a reason that belongs to Ageborn: if
>   it would fit ten other games unchanged, redo it. Nothing ships before it has been seen at game scale next to its
>   neighbours. Placeholders and generator residue are tagged and blocked from a release. Every review runs the "AI
>   tells" pass (ai-tells.md Part 8). Disclosure stays honest: this is about taste, never about hiding how the game
>   is made.

**`docs/ui-principles-short.md`, a rule 23 under "Colour and components":**

> 23. No web defaults (ai-tells.md UI-1 to UI-11): the game's own fonts ship and load, everywhere the game draws text
>     (menus, logo, battle, capsule show); no indigo or violet buttons or backgrounds outside a reserved colour; no
>     glass panels; no emoji as icons; no gradient text; no uppercase pill kickers; no default form controls. The most
>     important thing on a screen looks the most important; colour by meaning; every animation has a job.

**The art README (`art/blender/README.md`, "Detail standard") and `docs/art-style.md`, an "AI tells" check:**

> One measured look per set, checked on a contact sheet with its neighbours (ART-6). Detail concentrates at the focal
> points and every material reads in greyscale at game scale (ART-1, ART-5). Faces vary inside an age: head shape, age,
> beard, nose, expression, build (T-R2). Hands countable, grips closed, straps attached at both ends, buildings
> buildable (ART-2, ART-3). No baked text or invented glyphs (ART-7). Glow only as an event signal (ART-8). Backdrops
> vary their composition and never repeat a prop in one view (ART-9). A shipped sheet shows no banding at the largest
> size the game draws it (T-R1).

**A copy guide (`docs/copy-guide.md`, new; it does not exist yet):**

> Voice: plain, specific, a little funny, like the Generals. Buttons are verbs; sentence case; no em dashes; "!" only
> at a real peak. Banned in UI copy: unleash, elevate, embark, epic (except the rarity), ultimate, forge your,
> testament, realm, delve, "not just X, it's Y", triplets that are not real lists. One term per concept (a glossary).
> Names by method: tied to the age, the job, the material or a joke; checked against the LLM name pool (Elara, Elias
> Thorne, Kael, Lyra, Void-, Star-, Aether-, Nexus-); at most one stock stem per age. Flavour lines hold one concrete
> detail or are cut. A card's description says what is its own; no two cards of different ages share one. Danish is
> read by a native speaker in the game.

**The strict reviewer's rubric (the REVIEW track's brief):** an "AI tells" pass that asks the twelve rules as yes/no
questions per item and cites the tell IDs of every "no", next to the six art criteria.

**Tests that would hold the line (proposals, `tests/integrity`):** a string lint (no U+2014, the banned list, chatbot
residue, raw keys); no two cards of different ages with the same description; every font a `--ui-font-*` token names
is shipped; placeholder art and audio tagged in data and refused in a release build.

## 5. Kort resumé til ejeren

Jeg har gennemgået hele spillet for tegn på, at det ser ud som noget AI har lavet: alle skærme på telefon og
computer, kampe i alle otte tidsaldre, kortenes billeder, baggrunde, ikoner, alle tekster og navne, systemerne og
lyden. Undersøgelsen bag (hvad folk kalder AI-tegn, med kilder) ligger i `docs/research/ai-tells.md`.

**Det vigtigste, der skal rettes:**
1. **Musikken** lyder som standard-MIDI, og alle tidsaldre spiller den samme melodi i samme form med flad dynamik.
   Det er punkt 53 og 54 (ny musik og lyd), som allerede står i køen.
2. **Skrifttyperne** bliver aldrig sendt med spillet, så alle overskrifter, knapper, logoet og "Medieval Age!" står
   med telefonens standardskrift. Det får menuerne til at ligne en hjemmeside-skabelon. Det er en hurtig rettelse.
3. **Indlæsningsskærmen** er stadig den med trekanten og de to klodser på en planke, som du bad om at få skiftet ud
   (punkt 3). Det er det første, alle ser.
4. **Alle menneskelige enheder har det samme ansigt**, og mange kort findes i hver tidsalder med et nyt navn og præcis
   samme tekst.
5. **En lilla-blå farve** på Customize, Card Album, rådet i kampen og kapsel-scenen, som ikke hører til spillets
   farver. Lilla er den farve, folk oftest forbinder med AI-design.
6. **Ét og samme MIDI-skud** bruges til alle våben og eksplosioner.
7. **Fortællerstemmen** er computerstemme (Kokoro) og siger standardlinjer som "A new age dawns!".
8. **Mange slags kapsler og tællere**, som kræver lange forklaringer.
9. **Navnene i Cosmic-alderen** er standard sci-fi ("Star ...", "Void ...", "Ion ..."), mens de tidlige aldre har
   sjove, præcise navne.
10. **Baggrundene** følger alle samme skabelon, og to tegnestile står side om side.

**Det gode:** teksterne er rene og har personlighed (Generalerne, feats), der er ingen emoji og ingen typiske
AI-ord, ikonerne er tegnet til spillet, og der er kun to valutaer.

**Hvad sker der nu:** hurtige rettelser først (tekster og navne, skrifttyper, farver og indlæsningsskærm), derefter
musik og lyd (punkt 53/54), ansigter og baggrunde. Fire ting kræver dit ja eller nej, fordi de ændrer spillets
regler eller opbygning: færre slags kapsler, at hvert kort får noget helt sit eget i hver tidsalder, at
opgraderinger giver et synligt nyt trin i stedet for kun +5%, og at hver tidsalder får sin egen musik i stedet for
samme melodi med nye instrumenter. Reglerne, der skal forhindre AI-tegn fremover, er
foreslået til CLAUDE.md, UI-principperne, kunst-guiden og en ny tekst-guide.
