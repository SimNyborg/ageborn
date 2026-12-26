# Item 55, second audit: the audio (AUDIT55-AUDIO, 2026-12-25)

Owner queue item 55: "Ageborn must look, read, sound and play like a game made by a team with taste" (CLAUDE.md, "No
AI tells"). The first audit (2026-12-08, `item55-ai-tells-audit.md`, T-A1 to T-A3) found stock General MIDI music,
one GM gunshot behind every gun and a text-to-speech narrator. This second audit measures what release R3 on `main`
(`84b0d16`) plays today. The rules are `docs/research/ai-tells.md` Part 7 (AUD-1 to AUD-8) and Part 8 rule 12, and
DESIGN A13.

The analysis scripts are in `docs/design-history/item55-audit-2/audio/` and their output in its `results/`
(`analyse.py` decodes every shipped file; `gm_sources.py` reads the effect recipes). Section 7 says how to re-run them.

**I cannot listen.** Every finding below rests on measurements, on the recipes in `tools/audio` and on the owner's
own reaction in item 53. Each finding says what was measured and what only an ear can confirm. Section 6 lists the
checks for the owner's listening session.

## 1. Summary

**The audio the player hears in R3 is, in substance, the audio the first audit flagged.** The music files measure
exactly as they did on 2026-12-08: the same lengths, tempo and loudness ranges. Every effect the live game plays is
still rendered by `tools/audio` from FluidR3 GM samples and synthesis. The recorded work of December is real and
measurably better, but none of it is switched on for players:

- the ElevenLabs test batch (a menu cue and ten effects) plays only behind `?dev=1&sound=eleven` and waits for the
  owner's choice;
- the 40 recorded signature cues (drops 1 and 2) are on sheets that the live game never loads, because
  `LIVE_SIGNATURE_DROP` is 0 (`src/content/raw/signatures/index.ts`).

What did change for players since the first audit: the narrator's lines were re-written and re-voiced (Q1), and the
mixer caps the worst crowd fatigue (`base_hit`, `fuse_hiss`).

| # | Finding | Sev. | Tells |
|---|---|---|---|
| AA-1 | The battle music is still stock GM, and all eight ages play one 96-second form at one tempo and one loudness | S1 | AUD-1, AUD-2, AUD-4 |
| AA-2 | One GM gunshot sample sits under 48 effects: every gun from the musket to the gatling, every explosion, mech deaths, 18 powers and the Epic and Legendary capsule bursts | S1 | AUD-1, AUD-7, X-1 |
| AA-3 | The most-heard small sounds are GM percussion: the UI click, confirm and pop (woodblock), the pierce hit (woodblock), the spawn (pizzicato), the coin (glockenspiel) | S2 | AUD-1 |
| AA-4 | The damage types do not sound different: the blunt, pierce, bullet and laser hits are all a low thump | S2 | AUD-7 |
| AA-5 | One swing whoosh serves 29 melee attacks in all eight ages, the Photon Knight and the Walker Mech included | S2 | AUD-7, X-1 |
| AA-6 | One 10.5-second battle ambience (crowd, shields, drums) plays under every age, Cosmic included | S2 | AUD-2, X-1 |
| AA-7 | The menu and capsule music are short, flat loops (46 s and 38 s), where players stay longest | S2 | AUD-2 |
| AA-8 | The big moments (eight evolve fanfares, victory, level up, the capsule reveal) are GM brass, celesta, choir and strings | S2 | AUD-1 |
| AA-9 | 55 text-to-speech lines are still live, 16 of them one template ("Heavies! Send X.") | S2 | AUD-6 |
| AA-10 | The late ages do not sound later: Future's and Cosmic's attacks are no brighter than Stone's, and their big powers boom on the musket's sample | S2 | AUD-1, X-1 |
| AA-11 | The Victory cartoon uses the stock gag sounds (sad trombone, ta-da, cuckoo birdies) | S3 | X-1 |
| AA-12 | Fatigue: frequent sounds whose variants are near copies (`heal_tick`, `hit_laser`, `coin_gain`, `ui_confirm`) and a pure 3.3 kHz `xp_tick` | S3 | AUD-7 |
| AA-13 | The battle music may now be too quiet to hear on a phone in a fight (about 15 LU under the hits) | S3, by ear | AUD-5 |
| AA-14 | Three battle cues peak above -1 dBTP | S3 | hygiene |

**Severity.** S1: most players hear it in their first session, and it reads as stock or "AI-like". S2: an attentive
player or a reviewer notices it, or it costs the game a sound identity it should have. S3: polish, hygiene or a
risk that needs an ear to confirm.

**The fix is mostly already built.** AA-2 to AA-5 and AA-8 shrink a lot once recorded effects replace the GM
renders. The test batch shows it: its pierce hit has a spectral centroid of 2,275 Hz against the live 348 Hz, and its
slash 3,257 Hz against 951 Hz (AA-4). The work that remains is the owner's choice of takes, the switch-on, and new
briefs for what no batch covers yet: the music, the guns, the ambience and the UI kit.

## 2. Method

**Inventory.** I parsed the shipped manifests (`src/audio/assets.gen.ts`, `recorded.gen.ts`, `eleven.gen.ts`,
`voice.gen.ts`), decoded every Ogg file in `public/audio` with ffmpeg (48 kHz), and cut every variant of every
sound id out of its sprite sheet.

- **Effects:** 459 ids on 15 sheets. 419 are rendered by `tools/audio/build.py` and live; 40 are recorded and not
  live. Variants per id: 3 for 269 ids, 4 for 10, 2 for 101 and 1 for 79 (the 1s are rare moments: powers,
  fanfares, the capsule show).
- **Music:** 10 cues, 10 layers (8 intensity, Overdrive, Siege) and 2 stingers, each also recorded in 8 keys.
- **Voice:** 55 narrator lines, 124.3 s in all (Kokoro).
- **Files:** 216 in all, counting the AAC copies.
- **Every id the game asks for is on a sheet.** I checked the content's `sfx` ids, the feel config and the views'
  `play()` calls against the manifests, and no live sound plays raw ZzFX, except as the fallback for the moment
  before a sheet has decoded.

**Measures** (`analyse.py`):

- **Per effect variant:** the loudest 200 ms window (BS.1770 K-weighting, the code of
  `tools/audio/eleven/audio_np.py`), the level as played (after the battle trim of -1.5 dB or the UI bus at 0.8),
  sample peak, clipped samples, crest factor, spectral centroid, energy shares in five bands, and the time to 5% of
  the peak.
- **Per id:** how alike its variants are (cosine of 24-band log spectra; correlation of the time envelopes).
- **Across ids:** near duplicates. A pair counts when its time envelopes correlate at 0.93 or more and its fine (1/24
  octave) spectra match at 0.97 or more, with a pitch shift of up to an octave allowed.
- **The recipes:** `gm_sources.py` reads `tools/audio/sfx/*.py` with Python's `ast` module and lists which ids
  reach which GM instrument sample. This is a lower bound: GM drum-kit notes called by number are not counted.
- **Music:** integrated loudness, loudness range (LRA), true peak, band shares, the loop seam, and whether the loop
  jump adds a click. Also a tempo estimate and, bar by bar (110 BPM, 4/4), the loudness and pitch-class profile,
  compared between the ages.
- **Phone:** a crude small-speaker model (two high passes at 450 Hz and a low pass at 9 kHz). It is a model, not a
  phone.
- **Voice:** integrated loudness and a rough pitch track (autocorrelation; octave errors are likely).
- **Metadata:** every container tag, and a string search of every file for generator names (AUD-8).
- **Fatigue:** the play counts come from AUDIO-3's fatigue tool (`tools/audio/fatigue.ts`, report
  `docs/art-round/reports/audio.md`, "AUDIO-3") and the sound census in the same report. I did not re-run them,
  because the tool needs `node_modules`, which this container does not have.

**What a number can and cannot say.** A spectral match says two sounds are built alike, not that a listener
confuses them in a fight. A band share says where the energy is, not what it sounds like. Hummability, "epic
orchestral" genericness, the narrator's naturalness and the fatigue of a stream of sounds are judgements for an
ear. Section 6 lists them.

## 3. What is live, and what is not

| Layer | Live in R3 | Built, not live |
|---|---|---|
| Music | 8 age cues, menu, capsule, layers, stingers: FluidR3 GM plus synthesis (`tools/audio/music`) | ElevenLabs menu cue (dev switch) |
| Effects | 419 ids rendered from GM samples and synthesis (`tools/audio/sfx`) | 10 ElevenLabs effects (dev switch); 40 recorded signature cues (drop 0) |
| Voice | 55 Kokoro lines (re-voiced 2026-12-22) | ElevenLabs voices A and B (listening page) |

## 4. Findings

### AA-1. The battle music is still stock GM, one form in eight instrument sets (S1)

- **Where:** `public/audio/music/music.{stone…cosmic}.*.ogg`; recipe in `tools/audio/music/`, `tools/audio/lib/gm.py`.
- **What was measured** (`results/music.json`, `music_pairs.json`):
  - **One form.** All eight battle cues are 96.6 s long, at 110.3 BPM and in 44 bars, and they are mastered to
    -15.96 to -15.99 LUFS. Their bar-by-bar loudness curves correlate at 0.72 to 0.98 between ages (median about
    0.90), so the same 44 bars swell and dip at the same places in every age.
  - **Little shape.** The loudness range is 3.7 to 7.2 LU. Between the 5th and 95th percentile, a bar's loudness
    moves by only 4 to 7 LU across a cue.
  - **Mush.** 41 to 66% of the energy lies under 500 Hz (Stone 66%, Future 64%, Cosmic 62%), and only 6 to 14%
    above 2 kHz.
  - **Unchanged.** The numbers match the first audit's (96.6 s, LRA 3.7 to 7.1, menu 2.0, capsule 1.3). The files
    are the same.
- **Why it matters:** this is T-A1 unchanged, the owner's "sounds very bad and AI-like" (item 53). AUD-1: stock
  soundfont timbre. AUD-2: one arrangement looped, no development, the same at minute two as at second ten. AUD-4:
  a dense block under 500 Hz. Part 8 rule 12 asks for sections that develop and real instrument timbres. The ages
  differ only in instrument set and key; proposal P4 ("Ages that sound different") is still open with the owner.
- **Fix:** items 53 and 54 as planned, with P4 decided first, because it changes the brief.
  - **Brief per age cue** (for recorded or curated generated stems):
    - 2:30 to 3:30, through-composed: an intro, A, B, a contrasting bridge with the lead dropped out, then A' with a
      key or texture lift. At least 8 LU between the quietest and the loudest section.
    - Built on the "Dawn March" motif (C5 G4 C5 E5), but with each age's own tempo and metre. Suggestions, not
      rules: Stone 92 BPM in 6/8 on frame drums; Bronze 100 BPM in 7/8, lyre and aulos; Gunpowder a 120 BPM fife
      march; Industrial a 104 BPM brass band; Cosmic 76 BPM in half time, choir and bells.
    - Arranged for space: little under 300 Hz beyond the bass line, and a clear lead between 500 Hz and 3 kHz.
    - Mastered near -21 LUFS, under -1.5 dBTP.
  - **Evolve transitions:** as the AUDIO plan already says (a stinger, or a cross-fade on a downbeat). P4 frees the
    cues from the shared-form rule.
- **For the ear:** whether the new cues are hummable and whether each age is recognisable with your eyes shut
  (section 6, checks 1 and 2).

### AA-2. One GM gunshot under 48 effects (S1)

- **Where:** `tools/audio/sfx/sounds.py` (`shot_musket`, `shot_cannon`, `shot_grapeshot`, `shot_rifle`, `shot_mg`,
  `explosion`, `hit_heavy`), the age waves (`_gun`, `_powder`, `_steam`, `_steel`), `sounds_powers.py` and
  `sounds_rarity_burst.py`; all read `GM["gunshot"]` (program 127). The full list is in `results/gm.json`.
- **What was measured:**
  - **Gunpowder (12 ids):** the musket, blunderbuss, dragoon, wall gun, cannon, carronade, grapeshot, and five
    powers.
  - **Industrial (7):** the carbine, gatling, armoured car MG, the Armoured Train's gun, and three powers.
  - **Modern (11):** the rifle, MG, SMG, pistol, assault gun, anti-tank gun, ghillie sniper, and four powers.
  - **Every age:** all three explosion sizes, the mech deaths (`die_mech`, `die_mech_l`), the iron base breaking,
    `base_destroyed`, Last Stand's fire, the trap blast, and `moment_boom`.
  - **Single powers in other ages:** Stone's `pw_meteor`, Medieval's `pw_undermine`, Future's `pw_lance`, Cosmic's
    `pw_ion` and `pw_starfall`, and the Bronze lightning `pw_bolts`.
  - **The capsule show:** `rarity_burst_epic` and `rarity_burst_legendary`.
  - **The spectra agree.** The musket, blunderbuss, dragoon and wall gun match at 0.993 to 0.998 with no pitch
    shift, and their envelopes correlate at 0.97 to 0.98. `explosion_m`, `explosion_l`, `shot_cannon`,
    `base_destroyed` and `shot_grapeshot` match at 0.99 or more (`results/dupes.json`).
- **Why it matters:** T-A2 unchanged. AUD-1 (a stock sample) and AUD-7 (one sound for many events). X-1: a gunshot
  pitched up and down fits ten other games. A musket, a howitzer, a lightning bolt from the sky and a Legendary's
  reveal should not share one sample. Each is a moment the game wants to own.
- **Fix:** one source per weapon family, with three or more takes each, on the existing ids (the manifest swaps
  files without touching callers). Briefs:
  - **Flintlock family** (musket, wall gun, dragoon, blunderbuss): the flint's snap and the pan's flash hiss, then
    a woody black-powder boom with a short smoky tail. The blunderbuss wider and trashier, the wall gun heavier.
    150 to 700 ms.
  - **Muzzle-loading cannon** (cannon, carronade, sea mortar, salute): a deep thump with a long rolling tail and a
    wooden carriage recoil creak. The carronade shorter and fatter, the mortar more "thoomp" than crack.
  - **Breech and rifle** (rifle, carbine, ghillie): a dry, supersonic crack with a bolt or lever clack after it. The
    ghillie farther away, with an echo.
  - **Automatic** (MG, SMG, gatling, car MG): recorded bursts, not a retriggered single shot. Each a 3-to-5-round
    clip with its own rhythm: the gatling has a crank whir, the SMG is light and fast, the MG heavy.
  - **Explosions:** three sizes with different bodies (a sharp pop and debris; a mid boom and dirt; a deep ground
    shake with a long tail), none built on a gunshot.
  - **Late-age powers and the capsule bursts:** see AA-10 and AA-8.

### AA-3. The most-heard small sounds are GM percussion (S2)

- **Where:** `results/gm.json`. GM woodblock (program 115) is under `ui_click`, `ui_confirm`, `ui_pop`, `emote_pop`,
  `node_drop`, `hit_pierce`, `spawn_pop`, `trap_snap` and `cap_strike_tick`. GM pizzicato is under `spawn_pop`. The
  GM glockenspiel is under `coin_gain`, `level_up`, `fort_complete`, `research_done`, `ui_unlock` and the six
  capsule climbs.
- **What it means:** AUDIO's census puts `ui_click` first outside battle (it is called from 25 places in the code). Inside
  battle, `hit_pierce` takes 6.7% of all plays, `spawn_pop` 3.5% and `coin_gain` 1.1%. These are the sounds a player
  hears hundreds of times a session.
- **Why it matters:** AUD-1. A soundfont woodblock and glockenspiel are among the most recognisable stock timbres
  there are, and they carry the game's tactile feel.
- **Fix:** a small UI kit from one family of real materials that belongs to the game's look, recorded or
  curated-generated, with three takes each.
  - **The material:** for example, a carved wooden token set on a tabletop map and a soft brass latch, in keeping
    with the War Plan's map and the capsule's metal. The UI track picks the exact material against `ui-plan.md`.
  - **Taps and confirms:** `ui_click` is a dry wooden tap of 40 to 80 ms with a little body. `ui_confirm` adds a
    brass latch, under 350 ms. `ui_pop` is a softer, rounder tap.
  - **The spawn:** a cloth-and-leather "step forward" with the age's own accent (a hide drum in Stone, a bronze
    shield knock in Bronze …), so that even the spawn says which age you are in.
  - **The coin:** a real coin clink, not a glockenspiel. The pitch climb on multi-kills stays.
  - The test batch already holds a `ui_click`, a `spawn_pop` and a `coin_gain` (AA-12 has a caution on the coin).

### AA-4. The damage types do not sound different (S2)

- **Where:** `hit_blunt`, `hit_slash`, `hit_pierce`, `hit_bullet` and `hit_laser` on the battle sheet (A13, "Hits and
  deaths"; A14.2 maps every attack to one of them).
- **What was measured** (`results/views.json`, `sfx.json`):
  - **Centroids:** blunt 336 Hz, pierce 348 Hz, laser 523 Hz, bullet 597 Hz, slash 951 Hz.
  - **Energy under 500 Hz:** blunt 86%, pierce 79%, slash 76%, laser 65%.
  - **Energy at 2 to 6 kHz:** pierce 0.4%, laser 2.3%, blunt 2.5%. This is the range where the ear hears what a
    thing is made of.
  - **Band profiles:** pierce, bullet and laser match at 0.98 to 0.99.
  - **The likely cause:** the combat pass (queue item 38) gave every hit a body layer under 200 Hz, to make the
    impact the loudest beat. It succeeded: on full-range speakers the hits sit 9 to 10 LU over the swing, about 6 LU
    on the phone model (`phone.json`). But the body now dominates every class.
- **Why it matters:** AUD-7 ("distinct sounds per event class"). A13 maps damage types to hit sounds so that a
  player hears what beats what: pierce against cavalry, laser against mechs. A laser impact that is a low thump,
  like a club's, throws that away. It is also generic: one thud for every kind of hit.
- **Fix:** keep the shared body layer but turn it down 4 to 6 dB, and give each class a transient signature above
  1 kHz.
  - **Pierce:** a sharp "thock" into leather or wood, plus the rattle of an arrow shaft (1.5 to 4 kHz).
  - **Slash:** a bright edge bite and a short metal scrape (2 to 6 kHz).
  - **Bullet:** a snap and a short whine or zing on some takes.
  - **Laser:** a sizzle and scorch hiss, with a falling zap from 3 kHz to 1 kHz.
  - **Blunt:** stays the one that lives low.
  - The ElevenLabs takes already move this way: pierce at 2,275 Hz, slash at 3,257 Hz (`results/eleven.json`). The
    batch has no bullet or laser hit yet; add them.

### AA-5. One swing whoosh for 29 melee attacks in every age (S2)

- **Where:** `sfx: 'swing_whoosh'` in `src/content/raw/*.ts`: Stone 8, Bronze 4, Medieval 5, Gunpowder 2,
  Industrial 2, Modern 1, Future 4 and Cosmic 3: 29 attack rows. Among them
  are the Photon Knight, the Walker Mech, the Chrono Titan, the EMP Saboteur, the Warp Stalker, the Star Legionnaire
  and the Graviton Halberdier.
- **What was measured:** one id with three variants, 166 ms long, 81% of its energy at 500 Hz to 2 kHz, and quiet by
  design (-33.5 LUFS as played, 9 to 10 LU under the hits).
- **Why it matters:** AUD-7 and X-1. Many signature troops have their own attack sound (the Stone, Medieval and
  Cosmic waves gave many their own), but the 29 rows that do not swing a caveman's club, a halberd and a light sword with
  one sound. The whoosh is quiet, so this costs identity rather than comfort.
- **Fix:** five whoosh families on new ids, with the content rows remapped.
  - **Wood and bone** (Stone): a heavy, low "vwoom".
  - **Bronze and iron blades** (Bronze, Medieval): a thin whistle with a faint ring.
  - **Sabre and bayonet** (Gunpowder, Industrial, Modern): quick and bright.
  - **Servo and hydraulic** (the Walker Mech, the Chrono Titan): a motor whine and a pneumatic hiss before the blow.
  - **Energy blade** (Photon Knight, Warp Stalker, Star Legionnaire): a hum with a Doppler rise and fall.
  - Each family gets three takes, 120 to 250 ms, at the current level.

### AA-6. One battle ambience under every age (S2)

- **Where:** `ambience_battle` (`tools/audio/sfx/sounds_combat.py`): a crowd's murmur, far shouts, clinks, shield
  knocks and drums, one 10.5 s loop, one variant.
- **What was measured:** the loop is click-free (the splice adds +0.2 dB of high-band energy, `sfx.json`). 91% of
  its energy is at 120 Hz to 2 kHz. Its events sit on a fixed 10.5 s circle.
- **Why it matters:** X-1 and AUD-2. In Cosmic and Future the far battle is still shields and drums. Fixed events
  on a 10.5 s circle are the kind of loop an ear catches in a long war: a Long War lasts tens of minutes, and
  AUDIO-3's one-age windows ran 17 to 18 minutes.
- **Fix:** four era beds.
  - Ancient (Stone, Bronze): a crowd, horns, hide drums.
  - Black powder (Medieval, Gunpowder): a crowd, distant volleys, fifes.
  - Machine (Industrial, Modern): artillery rumble, engines, whistles.
  - Far future (Future, Cosmic): hums, distant zaps, a low drone.
  - Each bed is a seamless loop of 30 to 45 s with no distinct events in it. The distinct events go in a separate
    random layer that the view triggers sparsely (every 3 to 9 s, random order). The level stays as it is.

### AA-7. The menu and capsule music are short, flat loops (S2)

- **Where:** `music.menu` (a 45.7 s loop, LRA 2.0 LU, 84 BPM) and `music.capsule` (a 38.4 s loop, LRA 1.3 LU).
- **Why it matters:** AUD-2. Players stay longest in the menus: the War Plan, the Collection, Customize. Ten
  minutes there is about 13 passes of one 46 s loop with almost no dynamic shape. The ElevenLabs menu take is longer
  (62.6 s, a 47.9 s loop) but still a short loop.
- **Fix:**
  - **Menu:** a menu cue of 2.5 to 3.5 minutes with an A, B and C, or a pool of two or three cues the engine
    rotates, with a 10 to 20 s silence or a quiet ambient bed between passes.
  - **Capsule room:** a build in two parts that follows the show (a waiting loop, and a rise when the hammer
    phase starts), on the motif.

### AA-8. The big moments are GM fanfares (S2)

- **Where:** `evolve_fanfare_<age>` (8; GM brass, trumpet, horn, timpani, oboe, pan flute, choir); `victory_jingle`,
  `level_up` and `region_open` (GM brass, trumpet, glockenspiel); and the capsule reveal: `rarity_*` and
  `rarity_burst_*` (GM celesta, choir, strings, harp, glockenspiel, timpani, and the GM gunshot of AA-2). See
  `results/gm.json`.
- **What is already right:** they are on the motif. `motifFanfare` and the arrangements quote the opening of "Dawn
  March", which AUD-3's rule asks for (a motif reused across the ages, the stingers and the capsule). Keep that.
- **Why it matters:** AUD-1. These are the moments CLAUDE.md asks to be exciting (the "honest and exciting reveal"),
  and they are where stock timbre shows most: a GM celesta and GM choir on a Legendary reveal, a GM trumpet on a
  level up.
- **Fix:** re-perform the motif with recorded or curated-generated instruments.
  - **Per age:** one fanfare per age in that age's instrument (the A13 arrangement table), on the motif, and in the
    key it plays in now.
  - **The capsule ladder:** one instrument family that grows tier by tier. A wooden chime, then brass, then glass,
    then a choir at Legendary and Aeon. Its biggest boom is its own: a low drum hit with a cymbal swell, not a
    gunshot.
  - Pitch stays fixed (`MUSICAL`), so the fanfares stay in tune with the music.

### AA-9. 55 text-to-speech lines are still live (S2)

- **Where:** `src/audio/voice.gen.ts`, `public/audio/voice/`. The recipe is Kokoro v1.0, blended 0.7 `bm_lewis` +
  0.3 `am_onyx`, at speed 0.88.
- **What changed (good):** Q1 rewrote the stock-epic lines. "A new age dawns!" is now "New age! The old spears go to
  the museum.", and "Victory! The first of many." is now "Victory! Somebody tell their General." They were
  re-rendered on 2026-12-22.
- **What was measured** (`results/voice.json`): all lines sit at -15.8 to -16.9 LUFS. The pitch range from the 10th
  to the 90th percentile is 3.9 to 10.9 semitones.
  - **The flattest lines:** "Evolve!" (3.9 st, the single word the tutorial uses for its biggest moment), "Open the
    Council: research more gold" (5.6) and "Heavies! Send Bazooka Trooper." (6.7).
  - **The template:** 16 lines are the one template "Heavies! Send <card>.", the same prosody heard again with a new
    name.
  - **Numbers read aloud:** "+5% HP and damage" is read out.
- **Why it matters:** AUD-6, "identical delivery of repeated lines", and "few voiced lines". The first sessions are
  where these play, so they are part of a new player's first impression.
- **Fix:**
  - Voice only what gains from a voice: the three first-time moments and a handful of tutorial steps.
  - Show the rest as subtitles with a wordless vocal cue: a short "hup!" or "oi!" in the General's voice.
  - Replace "Heavies! Send X." with one voiced "Heavies!" and the card's name highlighted on screen.
  - Cut "Evolve!" as a voiced word, or record it as a shout with real energy.
  - Never read a stat aloud.
  - The owner's A/B of the ElevenLabs voices A and B against Kokoro decides the voice (section 6, check 6).

### AA-10. The late ages do not sound later (S2)

- **What was measured** (`results/views.json`; a coarse five-band view, so treat it as a pointer):
  - **Centroids:** the median spectral centroid of each age's own attack sounds (powers and fanfares left out) is
    Stone 768 Hz, Bronze 849, Medieval 1,353, Gunpowder 489, Industrial 805, Modern 583, Future 644 and Cosmic 772.
  - **Band profiles:** Future's band profile matches Gunpowder's at 0.998. Future and Cosmic, the ages of lasers and
    plasma, are no brighter or airier than Stone.
  - **Borrowed booms:** five of the late or magical powers boom on the GM gunshot (AA-2): `pw_lance`, `pw_ion`,
    `pw_starfall`, `pw_railgun` and `pw_bolts`.
  - **The music:** on top of this, every age plays the same form (AA-1).
- **Why it matters:** the owner's question "do the ages sound alike?". X-1: the late ages are where the art and copy
  audits also found generic sci-fi. A player should hear the jump from Modern to Future at the first shot.
- **Fix:** a short sound palette per age, written into A13 next to the arrangement table: the materials, the
  instruments and one or two signature textures. For example:
  - **Future:** clean synthetic transients, a capacitor whine before a shot, a sizzle and hum, a stereo spread on the
    beams.
  - **Cosmic:** glassy, crystalline and resonant, with low "space" subs and reversed swells.
  - Re-brief the late powers' impacts against that palette. A Future or Cosmic shot or power should not reuse a
    gunpowder-age source.

### AA-11. The Victory cartoon uses the stock gag sounds (S3)

- **Where:** the match sheet: `moment_wahwah` (GM trombone, the sad trombone), `moment_tada` (GM brass and
  glockenspiel), `moment_dizzy` (birdies) and `moment_cluck`.
- **Why it matters:** X-1. The sad trombone and the ta-da are the most reused sound gags there are. The cartoon (A9
  #7) is a good, specific idea; its sounds are not.
- **Fix:** perform the gag on the losing age's own instrument. The wah-wah on an aulos in Bronze, a crumhorn in
  Medieval, a tuba in Industrial, a detuned synth in Future. The dizzy birds become the age's creature: pterodactyl
  squeaks in Stone, pigeons in Industrial, drones beeping in Future. One take per age, so each cartoon is the age's
  joke.

### AA-12. Fatigue: near-copy variants and a pure-tone tick (S3)

- **Where and what** (`results/sfx.json`; the counts are from AUDIO-3):
  - **`hit_laser`:** 119 plays a minute in Future, 15 in its busiest second. Its three variants have envelopes that
    correlate at 0.995. The ±8% pitch spread is all that tells them apart.
  - **`heal_tick`:** 34 a minute at 20% duty in Gunpowder. Its envelopes correlate at 0.999, and 99% of its energy
    sits at 500 Hz to 2 kHz, a near-pure tone.
  - **`coin_gain`:** 3 variants with a spectral match of 0.997. The climb by pitch is by design, but the take under
    it is the same.
  - **`ui_confirm`:** 2 variants that match at 0.999, each 1.02 s long, for a frequent action.
  - **`xp_tick`:** all its energy at 2 to 6 kHz, centroid 3.3 kHz, a beep.
  - **Two more** from AUDIO-3: `shot_musket` and `shot_rifle` sound about 28% of a battle.
- **Why it matters:** AUD-7 asks for three or more real variants, not one shape pitched three ways. A pure tone
  repeated tires the ear fastest.
- **Fix:**
  - Three takes that differ in shape for `hit_laser` and `heal_tick`. The heal becomes a soft breathy shimmer with no
    pitched core.
  - `ui_confirm` under 350 ms.
  - `xp_tick` gets a little noise or a second partial, so it is not a sine beep.
  - The gun duty is a question for the listening session (check 5), not a cap yet.
  - A caution for the test batch: its `coin_gain` puts 96% of its energy above 6 kHz (centroid 10.5 kHz). On a
    phone it may sound shrill when it repeats; listen before choosing it.

### AA-13. The battle music may now be too quiet in a fight (S3, by ear)

- **What was measured** (`results/music.json`, `phone.json`): as played, the battle cues come out at about -38
  LUFS integrated. That is the -16 LUFS file, the -12 dB `FILE_GAIN_DB` for battle and the music bus at 0.31; the
  master trim is common to everything and left out. Their loudest 200 ms reach about -35. The hits sit at -21 to -25
  as played, 10 to 14 LU over the music's loudest moments. On the phone model the music loses another 2 to 4 LU
  (most of its energy is under 500 Hz, AA-1), so a fight may cover it entirely.
- **Why it matters:** AUD-5 wants the music under the effects, and item 53's quick fix put it there. That was the
  owner's request and matches the plan (cues near -21 LUFS). But music no one can hear in a fight cannot carry the
  ages' identity. This is a risk, not a measured fault.
- **Fix:** none before the ear check. When the new cues come, arrange them for space (AA-1), so they can sit 6 to
  8 LU under the hits and still be heard, rather than turning the mush down further.

### AA-14. Three battle cues peak above -1 dBTP (S3)

- **What was measured:** true peaks of -0.58 dBTP (Gunpowder), -0.74 (Industrial) and -0.77 (Stone). The other cues
  are at -1.0 or lower. No effect clips: no sample is at full scale, and every effect peaks under -1 dBFS.
- **Fix:** master the new cues under -1.5 dBTP, as the ElevenLabs pipeline already does (`master_music.py`).

## 5. What already avoids the tells (keep)

- **No generator residue (AUD-8).** The 216 shipped files carry only encoder tags ("Lavc libopus", the M4A brand). No
  file contains a generator's name or a prompt, and the file names are sound ids and hashes.
- **Levels by role.** Inside each group the loudest-200-ms levels step by role. UI: hover -36, click -29, confirm -27,
  the region opening -20. Battle: whoosh -33, hits -25 to -21, the big explosion -20. The capsule show climbs from
  -33 to -15 in steps. No neighbour jumps outside its role. The recorded signature cues sit within 1 to 2 LU of the
  rendered sounds they join (median -27.6 and -28.5 against the battle sheet's -26.6).
- **Clean files.** No clipping, and every effect peaks under -1 dBFS. All 20 music loops and the ambience jump
  without a click (the splice adds -1.8 to +2.0 dB of high-band energy against the straight continuation).
- **The motif in the stingers and fanfares (AUD-3's rule).**
- **The mixer.** Per-sound voice limits and retrigger gaps, stacks instead of collapses, the off-view fade, panning,
  and AUDIO-3's caps on `base_hit`, `fuse_hiss` and `aim_draw`.
- **Variants.** 279 ids have three or more variants, and every sound gets a pitch and volume spread at play, unless
  it must stay in tune.
- **The December recordings.** They measure as the brief asked. The test batch separates the hit classes (AA-4), and
  the signature cues match their neighbours' levels. The audit's main ask is to put them in front of players.

## 6. The owner's listening session

About 30 minutes, with headphones and then a phone speaker. Ten checks, in order of importance.

1. **Hum test (AA-1, AUD-3).** Play `music.medieval` once, wait a minute and hum the tune. Can you? Then the
   ElevenLabs menu take: same question.
2. **Ages with eyes shut (AA-1, AA-10).** Someone plays 10 s of three random age cues and one shot from each age.
   Can you name the ages?
3. **One gun or many (AA-2).** In Gunpowder, a musket, a wall gun and a cannon in a row. Do they sound like three
   weapons, or one sound at three sizes?
4. **The hit classes (AA-4).** In a Future battle, a Walker Mech's hit (blunt) and a Pulse Trooper's (laser). Can
   you hear which one is the laser?
5. **A long fight (AA-6, AA-12).** Five minutes of a Future and a Gunpowder battle on a phone. Does anything
   repeat audibly (a shout in the ambience, the laser hits, the heal ticks, the guns)? Is anything tiring?
6. **The narrator (AA-9).** The tutorial's first match with the sound on. Which lines sound like a machine? Then
   voices A and B on the AUDIO listening page.
7. **Music in a fight (AA-13).** On a phone, in a big fight: can you hear the music at all? Should it be there?
8. **The capsule reveal (AA-8).** Open a capsule up to Epic or Legendary. Does the reveal feel big, and does it feel
   like Ageborn?
9. **The Victory cartoon (AA-11).** Win twice. Do the wah-wah and ta-da read as our joke, or as any game's?
10. **The test batch.** With `?dev=1&sound=eleven`, compare the ten effects with the live ones. Note the coin
    (AA-12): is it too sharp on a phone?

## 7. Fix order and re-running the analysis

1. **Switch on what exists.** The owner's picks from the test batch (menu, ten effects, the voice), then
   `LIVE_SIGNATURE_DROP` with the signature mechanics (a design decision outside audio). This fixes part of AA-3
   and AA-4 and puts 50 recorded cues in front of players.
2. **P4, then the music** (AA-1, AA-7, AA-13, AA-14): the owner decides P4; AUDIO briefs the cues per AA-1.
3. **Weapon and impact families** (AA-2, AA-4, AA-10): one batch of the gun, cannon, explosion and hit families,
   with the late-age palette written into A13 first.
4. **Identity per age** (AA-5, AA-6, AA-8, AA-11): the whoosh families, the era ambience, the fanfares and the
   cartoon gags.
5. **Fatigue and voice** (AA-9, AA-12): fewer lines, real variants, the short confirm.

**Re-running.** From the repository root, with numpy and ffmpeg:

```sh
python3 docs/design-history/item55-audit-2/audio/analyse.py                  # all results (about 2 minutes)
python3 docs/design-history/item55-audit-2/audio/analyse.py --views          # only the views on saved results
python3 docs/design-history/item55-audit-2/audio/gm_sources.py > docs/design-history/item55-audit-2/audio/results/gm.json
```

After a new release, re-run both and compare `music.json` (form, LRA), `gm.json` (the gunshot list should shrink
to nothing) and `views.json` (the hit family).

## 8. Kort resumé til ejeren

Jeg har målt al lyd og musik, som spillet afspiller i R3: 459 lydeffekter, 22 musikstykker og lag og 55 fortællerlinjer.
Jeg kan ikke lytte, så alt bygger på målinger, og afsnit 6 er en liste over det, du selv skal lytte efter (cirka en
halv time).

Det vigtigste er, at spilleren stadig hører næsten det samme som ved første audit den 8. december. Musikken er
uændret: General MIDI-instrumenter, og alle otte tidsaldre spiller det samme stykke på 96 sekunder i samme tempo med
nye instrumenter. Næsten alle lydeffekter laves stadig af de samme standardlyde. Én General MIDI-skudlyd ligger under
48 effekter, fra musketten til maskingeværet, alle eksplosioner og endda Episk og Legendarisk i kapslen. De nye
optagne lyde fra december er gode og måler, som de skal, men ingen af dem er slået til for spillerne. Testpakken
kræver dit valg, og de 40 signaturlyde venter på, at signaturerne bliver slået til.

Derudover: Skadetyperne lyder ens (et laserslag er et dumpt bump som en kølle), 29 nærkæmpere i alle tidsaldre deler
én svuplyd, baggrundslyden fra slaget er den samme med skjolde og trommer i alle tidsaldre, menu- og kapselmusikken
er korte løkker, og 16 af fortællerens linjer er den samme skabelon.

Det, der allerede er godt, og som skal blive: ingen spor af AI-værktøjer i filerne, ingen forvrængning, løkker uden
klik, niveauer, der passer til hver lyds rolle, og et tema, der går igen i fanfarerne.

Det, du skal gøre: Lyt efter listen i afsnit 6, vælg fra ElevenLabs-testpakken, og tag stilling til forslag P4 (egen
musik til hver tidsalder). Resten kan lydsporet klare bagefter.
