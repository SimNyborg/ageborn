# Item 55 audit: the AI tells in Ageborn

> WIP backup (2026-12-08, Track TELLS). Read-only audit of the whole game against the catalogue in
> `docs/research/ai-tells.md` (tell IDs such as ART-6 or COPY-5 refer to it). This draft holds the findings that need
> no browser: every UI string, the content names, the systems and economy, the shipped audio and the art files on
> disk. The screen findings (every screen at 844 x 390 and 1280 x 720, battles in all eight ages, the capsule show,
> the first launch) follow once the capture batch has run. Evidence lives in
> `/tmp/claude-0/s/448263306536/scratchpad/tells/` and is not committed.

## Findings so far

### Copy and naming

**T-C1. Late-age card names are built from stock sci-fi stems (COPY-5, X-1). Strength: medium.**
- Where: `src/i18n/content.en.json`, `card.*.name` for the Cosmic and Future ages.
- What: 25 of the 35 Cosmic card names (71%) and 13 of the 30 Future names (43%) are a stock space stem plus a noun:
  Star Legionnaire, Starwarden, Star Fighter, Star Mortar, Star Leviathan, Starfall, Starfall Battery, Starburst Gun,
  Void Skimmer, Void Whisperer, Ion Ranger, Ion Strike, Ion Turret, Warp Stalker, Warp Strike, Gravity Sage, Nova
  Thrower, Pulsar Pulse, Tachyon Lance, Antimatter Rifler; Plasma Lancer, Plasma Mortar, Pulse Laser, Pulse Trooper,
  Holo Decoy, Holo Projector. "Star" alone starts 11 card names. The early ages show the method the late ages lack:
  Bonker, Pebbler, Belly Bowman, Honk Ballista, Coehorn Crew, Congreve Rack, Powder Monkey, Grumpy Toad.
- Fix: rename the Cosmic and Future rosters with the early ages' method (a job, a material, a joke, a period word);
  at most one "Star" and one "Void" per age. Owner: copy.

**T-C2. Identical card text across ages (GD-5 showing through the copy). Strength: medium-high.**
- Where: `card.*.desc`. 280 pairs of descriptions are more than 80% identical; several are word for word the same:
  Pikeman = Graviton Halberdier ("Anti-heavy with reach. Brace: ... triple damage to armored and mech targets."),
  Grapeshot Gun = Starburst Gun, Friar = Field Surgeon; Shield Bearer and Barrier Trooper differ in one word.
- Why it reads as AI: the same card with a new name in each age is the oatmeal problem in its plainest form, and the
  card text proves it to anyone who reads two cards.
- Fix: a design pass (owner items 51 and 52 already ask for unique signatures); a copy-level guard: a test that fails
  when two cards of different ages share a description, so every age's version must say what is its own. Owner:
  design (rules), copy (text).

**T-C3. Term and number drift (COPY-8). Strength: low.**
- "Heals the two most wounded allies" (Friar) against "Heals the 2 most hurt allies" (Herbalist); "Lance charge" and
  "Charge" for the same rule; "Hits air", "Hits air too", "Hits ground and air"; "Blunt: deals less damage to armored
  targets" and "Blunt against armor". The age names follow three patterns: "Stone Age", "Bronze Age: Hellas", "Age of
  Muskets", "Industrial Age: Great War".
- Fix: a glossary and one description template per keyword. Owner: copy. Quick win.

**T-C4. The voiced first-time lines are stock epic (COPY-2, GD-9; voiced by TTS, AUD-6). Strength: medium.**
- Where: `narrator.firstEvolve` "A new age dawns!", `narrator.firstVictory` "Victory! The first of many.",
  `narrator.firstLegendary` "A Legendary joins your army!"; quick chat "What an epic battle!"; Kennel Master
  "unleashes".
- Fix: lines with the voice the Generals already have ("Grogg ready. Grogg nap first.", "Tea's getting cold.
  Charge!"); re-render the three narrator files. Owner: copy, then audio. Quick win.

**T-C5. Exclamation marks on routine toasts (COPY-7). Strength: low.**
- "Reward claimed!", "Copied!", "Save imported!", "Crafted!", "Skin crafted!", "New title!", "Complete!",
  "Unlocked!", "Opponent found!", "Forts!", "New units!", "Drag onto the battlefield!" (85 strings carry "!", most of
  them rightly: emotes, quick chat, the comic hit words, Victory).
- Fix: keep "!" for peaks (Victory, a Legendary, NEW, the hit words, chat); plain full stops or none on toasts and
  hints. Owner: copy. Quick win.

**T-C6. Grand stems in the premium cosmetics (COPY-5). Strength: low-medium.**
- Aeon Collection, Aeon Hourglass, Aeon Armour, Eternal Dawn, Starborn Halo, Chrono Hourglass Helm, Sun-Emperor
  Crown, Phoenix Mantle, Dragonscale Armour, Nebula Cape (stems in cosmetic names: Star 9, Nebula 4, Golden 4, Aeon 3,
  Holo 3). The cheaper items have the house voice (Teapot Golem, Pufferfish Balloon, Panda Paladin, Tin Can).
- Fix: name the top items with the same wit. Owner: copy.

**T-C7. Rule-change notices that read like patch notes (GD-2 symptom). Strength: medium.**
- `ui.notice.capsuleLadder.body` (258 characters: "Gold and Platinum join the ladder above Jade, and Aeon now
  holds 3 Legendaries. Jade no longer turns a Rare into a Legendary. Unopened Aeon Capsules keep what they hold, get
  100 Dust more and are now called Gold..."), `ui.notice.sundial.body`, `ui.info.supplyRule` ("The Supply Capsule has
  retired...").
- Why: dense rule text about systems changing under the player reads as machine-made complexity (see T-D1).
- Fix: shorter notices now; fewer systems later (T-D1). Owner: copy now, design later.

**T-C8. The AI Commanders' names come from a fantasy syllable generator (COPY-5). Strength: low.**
- `src/content/names.ts`: "Brak/Vel/Kel + ka/mir/wyn" and "Storm/Ember/Frost + fang/heart/crest" ("AI · Velwyn
  Stormfang"). They are labelled AI, so the read is honest, but the names are the generic generator kind.
- Fix: optional; tie the parts to the ages (a Stone first name with a Stone trade). Owner: copy. Low priority.

**What the copy already does right (keep):** no em dashes in any string, no emoji in strings, no "not just X, it's Y",
no "unleash your/embark on/elevate", no chatbot residue (one "???" is the hidden feat's deliberate name), short
tutorial prompts, and real voice in the Generals ("Money first. Manners later.") and the feats ("Commons can
conquer."). 3,643 strings, 17,230 words checked.

### UI and layout (from the code; the screens follow)

**T-U1. The game's fonts are never shipped (UI-7). Strength: high.**
- Where: `src/ui/theme.css` names `--ui-font-text: 'Inter', system-ui, ...` and `--ui-font-display: 'Barlow
  Condensed', 'Roboto Condensed', 'Arial Narrow', system-ui, ...`, but no `@font-face`, font file or font link exists
  in `src/`, `public/` or `index.html`.
- Effect: every player sees the device's system font in every title, button and number (Roboto on Android, San
  Francisco on iPhone and Mac, Segoe UI on Windows); the display face never appears. This machine has Inter installed,
  so every screenshot review so far has shown Inter, which is the first font Anthropic names as an AI default.
- Fix: choose a display face with character for titles, numbers and buttons and a readable text face, both under the
  OFL, self-hosted as woff2 with `font-display: swap` and preloaded; check them in the screenshots. Owner: UI.

**T-U2. Epic purple is Tailwind's purple-500 (UI-1). Strength: low.**
- `--ui-epic: #a855f7` is Tailwind's default `purple-500` (also in `icons.tsx`, the Result screen and the victory art);
  the old Aeon colour was `violet-500` (#8b5cf6). Purple for Epic is the genre's convention, so the risk is small; the
  exact framework default is the tell.
- Fix: an Epic purple from our own palette. Owner: UI. Quick win.

### Game design

**T-D1. Capsule and meter sprawl (GD-2, GD-3). Strength: medium-high. A proposal for the owner.**
- The currencies are few (Amber and Dust, plus copies and trophies), which is good. The sprawl is in the reward
  machinery: seven capsule tiers (Clay, Bronze, Silver, Jade, Gold, Platinum, Aeon), nine capsule kinds (Sundial,
  Supply, Trophy Road, Clay Meter, Age, Codex, Conquest, Age Unlock, War Path), Starter Capsules, Wardrobe Crates, a
  bag, stacks, summit strikes, six pity counters, the Clay meter, the War Chest, Codex Level, Trophy Road, Conquest
  stars, War Path stars, feats and titles. The rule notices (T-C7) and the Odds texts exist to explain it.
- Fix (proposal): fewer capsule kinds named by where they come from, four or five tiers, and the legacy notices
  retired. Owner: design, after the owner's decision.

**T-D2. Every age repeats the same roster with new names (GD-5). Strength: medium-high. A proposal for the owner.**
- See T-C2; owner items 51 and 52 already ask for unique signatures and synergies.

**T-D3. Upgrades are +5% HP and damage per level, ten levels (GD-4). Strength: low-medium. A proposal.**
- DESIGN A6.6; the tutorial says "+5% HP and damage". It is the Clash Royale model the owner chose; the trims at L4,
  L7 and L10 are the only visible steps.
- Fix (proposal): one visible behaviour step per card (at L5 or L10), so levels change play and not only numbers.

### Audio (measured with ffmpeg on the shipped files; listening is the owner's)

**T-A1. Stock General MIDI music with flat dynamics (AUD-1, AUD-2, AUD-4). Strength: high (the owner's own reading,
item 53).**
- Every cue is FluidR3_GM soundfont samples (`tools/audio/README.md`). All eight battle cues share one form, tempo and
  length (44 bars, 110 BPM, 96.6 s) and the same theme. Loudness range is low: battle cues 3.7-7.1 LU, the menu 2.0
  LU, the capsule room 1.3 LU; the waveform of `music.stone` is one even band for 96 seconds, and its spectrogram is a
  dense block below 500 Hz from start to end.
- Already done: item 53's quick fix lowered the music bus 0.55 to 0.31 (about 5 dB).
- Fix: item 53 and 54's plan (curated generated stems or recorded instrument samples, a theme players can hum,
  sections with dynamic contrast). Owner: audio.

**T-A2. One General MIDI gunshot behind every gun and explosion (AUD-1, AUD-7). Strength: medium-high.**
- `tools/audio/sfx/sounds.py`: GM program 127 ("Gunshot") pitched for the musket, rifle, carbine, MG, gatling,
  grapeshot, cannon and every explosion size; GM woodblock, toms and pizzicato for clicks, hits and spawns.
- Fix: per-weapon sources (recorded CC0 or generated and curated), three or more variants each. Owner: audio
  (items 53 and 54).

**T-A3. Text-to-speech narrator (AUD-6). Strength: medium, unverified by ear.**
- 55 lines rendered with Kokoro (voice "Lewis"). A rough pitch track (autocorrelation, not a listening test) shows
  normal pitch movement in most lines (8-11 semitones between the 10th and 90th percentile) but flat short calls:
  "Evolve!" 5.6, the War Path unlock lines about 2.
- Fix: the owner's A/B listen; re-voice or cut the flat lines (item 54). Owner: audio.

**Keep:** three variants and pitch and volume spread on frequent sounds, seamless loops, the phone-speaker check, and
a music level now under the effects.

### Art (from the files on disk; the screens follow)

**T-R1. Portraits and sheets are 256-colour palette PNGs without dither (ART-1, ART-4). Strength: to be judged in
the screens.**
- `art/blender/ageborn_art/sheet.py` quantizes every sheet and portrait (FASTOCTREE, no dither); the portraits are
  256 x 256 palette PNGs of about 15 KB. At twice their size, faces and cloth show blotchy bands and smeared edges,
  the look people describe as smeared AI faces. At small card sizes it may not show; the card detail and the capsule
  reveal decide.

**T-R2. One face for everyone (GD-5, X-6). Strength: medium-high.**
- Across the 201 portraits, every human unit has the same round head, nose and eye; ages and roles differ by hat,
  weapon and team colour only.

**T-R3. Backdrops share one template (ART-9, X-1). Strength: medium.**
- All 24 scenes: a big hazy sky over a strip of evenly spaced props along one horizon, the same ground band; rows of
  identical props (houses, trees, towers).
