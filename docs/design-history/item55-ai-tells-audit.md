# Item 55 audit: the AI tells in Ageborn

> Track TELLS, 2026-12-08. A read-only audit of the whole game against the catalogue in `docs/research/ai-tells.md`
> (tell IDs such as ART-6 or COPY-5 refer to it). No game file was changed. Fixes come in later jobs, through the
> tracks that own each part; anything that changes rules or structure is a proposal for the owner. Evidence (screens,
> contact sheets, spectrograms, measurements) lives in `/tmp/claude-0/s/448263306536/scratchpad/tells/` and is not
> committed; paths below are relative to that folder.

## 0. The ten findings a player would notice first

Ranked by how strongly a player would read each as AI-made, weighted by how often it is seen.

<!-- RANKING -->

## 1. Method

**What was checked.**

- **Every screen** of the dev screens page (`?dev=1#screens/<variant>/mid/<size>`) at 844 x 390 and 1280 x 720:
  <!-- SCREEN-COUNT --> (`shots/screens/phone/`, `shots/screens/desktop/`, contact sheets in `sheets/s-*.png`).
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

<!-- ART-SCREENS -->

**T-R1. Portraits and sheets are 256-colour palette PNGs without dither (ART-1, ART-4).**
- Where: `art/blender/ageborn_art/sheet.py` quantizes every unit sheet and portrait (`FASTOCTREE`, no dither; "no
  visible loss at game size"). The portraits are 256 x 256 palette PNGs of about 15 KB each (`public/art/portraits/`).
- What: at twice their size the faces and cloth break into blotchy bands with smeared edges (`sheets/grenadier_x2.png`),
  the look people describe as smeared AI faces.
<!-- T-R1-SCREENS -->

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
- Fix: vary the composition per scene (a near foreground piece, a landmark off-centre, depth layers that overlap,
  breaks in the strip), and no identical prop twice in one view. Owner: the world tracks.

### 2.2 UI and layout

<!-- UI-SCREENS -->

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
<!-- T-U1-SCREENS -->
- Fix: pick the faces again with the tells in mind (a display face with character for titles, numbers, buttons and the
  logo; a text face that is not Inter), ship them as subset woff2 under the OFL with `font-display: swap` and a
  preload, turn the logo's letters into paths so they never depend on a font, and point the canvas texts at the same
  faces. A test that fails when a `--ui-font-*` token names a face the build does not ship. Owner: UI.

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

**T-D1. Capsule and meter sprawl (GD-2, GD-3). Strength: medium-high. A proposal for the owner.**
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
- What: every cue plays FluidR3_GM soundfont samples. All eight battle cues share one form, tempo, length and theme (44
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

<!-- KEEP -->

## 3. Fix batches

<!-- BATCHES -->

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

<!-- DANISH -->
