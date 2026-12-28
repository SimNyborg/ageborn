# AUDIO-3: the ElevenLabs run for the 20 drop-3 sounds (prepared, not run)

Prepared by AUDIO-ANNOUNCER on 2026-12-28 for `docs/signatures/PLAN-3.md` 6.7 (the 20 ids of DESIGN A18.17.18 in a
`signatures3` sheet), revised after review r1 (`docs/reviews/audio-announcer-r1.md`, FIX 2 and its suggestions): the ids
are DESIGN's, but for one proposed change marked below. **Nothing here has been run.** The orchestrator runs it from its own session under one approval
(AUDIO-2's pattern) and hands the takes to the builder who curates, masters and registers them.

## The run

- **Flow:** "Ageborn audio" (`5QagDc59fyK1tPlCv2Xc`), the flow of every earlier batch. Copy 20 nodes from AUDIO-2's
  (`d2_batch.json`'s cues) and re-prompt them in one batch update, as AUDIO-2 did.
- **Model:** Sound Effects v3 (`eleven_text_to_sound_v3`), the model of the test batch, F1-AUDIO and AUDIO-2.
- **22 nodes for 20 ids:** the two ids that need three curated variants of a frequent sound (`geode_burst`, the Board
  Bandit's kick) each get two nodes worded differently (15a/15b, 16a/16b), because four takes of one prompt tend to be
  near copies (AA-12); the curator picks the three variants across both nodes.
- **Per node:**
  - duration: the seconds in the table (0.5-2.0 s; the tool rounds to its own steps);
  - prompt influence: 0.7 (high, so the take follows the material and the era; the earlier batches drifted to low
    "whomps" and sub-bass thumps when the prompt was loose);
  - loop: off;
  - takes: the default 4 (`generations_count` left at its default). Never repeat a call to retry: it charges again.
  - Check the exact field names on the node (`creative_get_model_schema` for `eleven_text_to_sound_v3`) before the
    update: this file names the settings, not the connector's keys.
- **One run:** 22 nodes × 4 takes = 88 takes, priced first with `estimate_only`.
- **Cost:** about 3.3 credits per second per take at list price, halved by the MCP discount AUDIO-2 saw (1 credit for
  a take of 0.5-0.8 s, 2 for 1.0-1.5 s; a 2.0 s take should be about 3, not yet seen). The table's lengths add up to
  18.9 s: 13 nodes of 0.5-0.8 s (1 credit a take), 8 of 1.0-1.5 s (2) and one of 2.0 s (about 3), so 88 takes cost
  about 128 credits (AUDIO-2: 104); with the 21st id below, about 136. The `estimate_only` price is the one to trust. December so far: 6,392 of the 60,000 cap, plus the E1 follow-up's 2,562 (`docs/art-round/reports/audio.md`).
- **Rules for every prompt** (from the earlier batches' lessons, `docs/art-round/reports/audio.md` and
  `docs/signatures/reports/d2-audio.md`):
  - one dry, close sound, no music, no voice, no room tail, no "cinematic" sweetening;
  - the body in the mid band (300 Hz-5 kHz): a phone speaker loses what sits under 200 Hz, and the hits must stay
    the loudest beat, so these sit under them (levels below);
  - **age-true**: Modern sounds like the 1940s (sputtering fuses, piston engines, valve radios, canvas and steel),
    the Future like the future as it was promised in the 1950s and 60s (clean hums, chimes, servo whirs, glassy
    light), never a modern phone beep or a game "power-up" stock sound.

## The 20 nodes

"Level" is the mastering target: the loudest 200 ms window in LUFS, as in `d2_batch.json` (the hits sit at -22/-23,
the heavy hit at -19.5). "Beat" is the event the view maps (DESIGN A18.17.18 `events.ts`). Every cue needs three
variants after curation; the geode and the board kick are frequent, so their three must differ in shape, not only in
pitch (AA-12).

| # | Id (DESIGN A18.17.18) | Beat | Age | Seconds | Level | Prompt | Listen for |
|---:|---|---|---|---:|---:|---|---|
| 1 | `fuse_stick` | `fuse` phase `stuck`: the Sticky Bomber slaps a charge on a hull | Modern | 0.5 | -27 | A heavy wet slap of a sticky canvas bomb pressed onto a steel tank hull, a dull metallic thunk with a tacky squelch, close and dry, no explosion | A slap on metal, not a punch: the player hears "something is stuck to it" |
| 2 | `fuse_fizz` | the 2 s between `stuck` and `blast` (the view runs it as the fizz, rising; DESIGN reads its rate from `blastTick`) | Modern | 2.0 | -31 | A short 1940s cloth fuse burning fast: a sputtering, spitting hiss with small crackles that rises in pitch and urgency over two seconds, close, dry, no explosion at the end | A sputter that climbs and fills the whole 2 s window (1.5 s with loop off would leave a gap before the blast); quiet enough to sit under a fight, clear enough to warn |
| 3 | `fuse_blast` | `fuse` phase `blast` | Modern | 1.0 | -21 | A compact shaped-charge blast on a steel hull: a sharp crack, a metallic bang and a short rattle of fragments, punchy mid range, no long rumble | Sharper and shorter than `explosion_m`; the crack carries on a phone |
| 4 | `fuse_dud` | `fuse` phase `dud`: the planter died or was stunned | Modern | 0.6 | -29 | A fuse fizzling out: the hiss chokes, a weak pop and a puff of smoke, then silence, a little comic but not cartoonish | Disappointment in a sound: the player's counter worked |
| 5 | `dive_fall` | `dive` phase `telegraph`: the diver falls across its shadow for 2 s | Modern (see below) | 1.5 | -28 | A 1940s propeller dive bomber starting its dive: the radial engine's note rising into a howling wail, heard from the ground, no bomb, no siren melody | A rising howl that says "it is coming down here"; not the existing `dive_whistle` (that is the bomb's whistle) |
| 6 | `dive_bomb` | `dive` phase `strike`, shape `bomb` | Modern | 1.0 | -20 | A single aerial bomb landing on a dug-in position: the impact alone, a heavy blast with dirt and gravel thrown up, punchy, no whistle before it, not a long rumble | One big impact, the loudest cue of the drop; no whistle (the Dive Bomber's attack already plays `dive_whistle`) |
| 7 | `strafe_run` | `dive` phase `strike`, shape `strafe` | Future | 1.0 | -22 | A sleek future fighter strafing a line: a fast passing whoosh with a stitched line of bright energy bolts hitting the ground in a row, left to right, clean and electric | A row of hits that travels, so the line reads before the dust clears |
| 8 | `dive_spoiled` | `dive` phase `spoiled`: the diver was stopped | both | 0.7 | -29 | An aircraft engine coughing and sputtering out as it pulls away, a stutter and a falling whine, no crash | The dive gave up: falling, not exploding |
| 9 | `hardlight_glance` | a shot glances off the Barrier Trooper's hardlight wall | Future | 0.5 | -29 | A bolt glancing off a hardlight force wall: a soft glassy ping with a short electric shimmer and a hum, bright but small, close | Glassy, not metal: it must not sound like `armour_ping` or `glance_ricochet` |
| 10 | `hardlight_down` | `hardlight` `on: false`: the EMP switches the wall off | Future | 0.7 | -27 | A hardlight wall shutting down: a descending electric whine, a crackle of static and a soft glassy collapse into silence | The wall is gone: the window to push |
| 11 | `hardlight_up` | `hardlight` `on: true`: the wall boots up again | Future | 0.7 | -28 | A hardlight wall powering back up: a rising clean hum that settles into a steady glassy tone, calm and confident | The window has closed; the mirror of `hardlight_down`. Not a UI confirm (no chime tones) |
| 12 | `emp_switch` | the EMP pulse that switches hardlight (the Saboteur's pulse, with its stun) | Future | 1.0 | -24 | An electromagnetic pulse going off: a deep electric thump, a crackling discharge spreading outward and a few dying sparks, like a power station tripping, no siren | A thump that spreads; distinct from `emp_pulse` (the stun's cue): this one reads as "switching things off" |
| 13 | `sand_glance` | a shot thuds into the Sandbag Carrier's cover | Modern | 0.5 | -29 | A rifle bullet thudding into a canvas sandbag: a soft dull thump with a hiss of sand spilling, close, dry, no ricochet whine | "Bullets thud into the sand" (its card line); soft, frequent, never tiring |
| 14 | `pulse_sigh` | the Sky Hermit's pulse (`timeStop` with `statuses`, the Heavy Sigh) | Future | 1.5 | -26 | A deep, slow rush of air breathing out that becomes a low droning hum, as if the air itself turns heavy, a slight downward pitch bend, not a human voice, no vocal tone, no words, no ghostly choir | Air that weighs down, not a voiced sigh: the narrator and the announcer are the only voices, so a voiced take would sound like a third character |
| 15a | `geode_burst` | the Crystal Guard's Death Blast (`onDeathExplode`) | Future | 0.8 | -22 | A large crystal slab cracking in two: a sharp crack, glassy shards scattering and a bright ringing tail, punchy, no deep boom | Crystal, not glass bottles |
| 15b | `geode_burst` | the same | Future | 0.8 | -22 | A geode bursting into shards: a hard crystalline snap, a spray of small ringing fragments falling around it, bright and close, no deep boom | Shaped unlike 15a (a burst, not a split), so the three curated variants differ in shape, not only in pitch |
| 16a | `board_trample` (**proposed change to A18.17.18**, which names it `board_kick`) | the Board Bandit's Overrun kick on a small troop it rides over | Future | 0.5 | -27 | A hover board skating over someone: a quick rising whoosh of a hover jet with a light kick thud in the middle, playful and fast | A pass, not a crash |
| 16b | `board_trample` (as 16a) | the same | Future | 0.5 | -27 | A hover skateboard grinding across a small soldier's helmet: a short scrape of metal on metal, a hover jet's hiss passing overhead, quick and cheeky | Shaped unlike 16a (a grind, not a kick), so the three variants differ; not the existing `board_kick` |
| 17 | `stagger_bash` | the Deckhand's Disc Bash (`shove` every 3rd blow) | Future | 0.5 | -25 | A round deflector disc slammed into a body: a resonant metallic thump with a short electric buzz, solid and close | A heavier, brighter version of drop 1's `stagger_thud`: the third blow is special |
| 18 | `stagger_shell` | the Assault Gun's HE shell (`shove` on the splash shell) | Modern | 0.6 | -24 | A high-explosive tank shell landing close: a hard concussive bang with a shove of air and a clatter of debris, short, no long rumble | A shove you hear: punchier than its normal shell |
| 19 | `charge_rise_tracks` | the Tankette's Tracked Rush (`charged` on, Modern) | Modern | 1.0 | -27 | A small tracked tankette surging forward: a petrol engine revving up, clanking steel tracks speeding up on gravel, close | The rush starts; Modern's member of `charge_rise_*` |
| 20 | `charge_rise_hover` | the Hover Tank's run (`charged` on, Future) | Future | 1.0 | -27 | A hover tank skimming forward: a smooth rising turbine hum with a soft air cushion rush and a faint chime as it reaches speed | The Future's charge: smooth where the Tankette clanks |

Primed is silent (PLAN-3 6.7): no node.

**The ids are DESIGN A18.17.18's** (line 6892), as VIEW-3 and the drop-3 registry case will look for them, with one
exception. DESIGN names the Board Bandit's Overrun kick `board_kick` (3 variants), but `board_kick` is already the Board
Bandit's attack (`src/audio/sounds.ts`, the Cosmic wave; `src/content/raw/cosmic.ts`), so the run renders it as
`board_trample` and `docs/requests/audio-announcer-board-kick-id.md` asks the lead to rename it in DESIGN before the
run (or to choose another name; the nodes' name is only a label until the takes are registered). `emp_switch` does not
collide with `emp_pulse` (the EMP stun). `dive_whistle` (the Dive Bomber's attack) stays the bomb's whistle; `dive_fall`
is the 2 s telegraph above it.

**Open question for the orchestrator** (review r1 agrees with the 21st node). PLAN-3 counts one telegraph fall, but
both divers telegraph: the Dive Bomber (Modern) and the Strafer (Future). A propeller howl under a Future fighter would
break the age-true rule. Either add a 21st id in the same run (`dive_fall_jet`, a 23rd node, not in DESIGN yet: "A sleek future fighter tipping into a shallow dive: a clean rising turbine
whine with a soft electric shimmer, heard from the ground, no weapons", 1.5 s, -28; about 8 more credits), or let the
view pitch and filter `dive_fall` for the Strafer. I recommend the 21st node: it costs little and the Strafer's line
is its whole tell.

## After the run (for the curating builder)

- Download every take (signed URLs on `elevenlabsusercontent.com`), index them with the prompt, model, credits and
  SHA-256, and keep them in scratch, never in the repository (`docs/art-round/reports/audio.md`, "State").
- Curate three variants per cue and master them with `tools/audio/eleven/master_sfx.py` into a `d3_batch.json` in the
  shape of `d2_batch.json` (target, high pass, `max_s`, `fade_s`, a note, the takes and any layers); then
  `install_rec.py` for the `signatures3` sheet and `recorded.gen.ts`.
- Measure each master as AUDIO-2 did: length, envelope, spectral centroid, the phone gap through the 350 Hz-12 kHz
  model, and true peak under -1.5 dBTP (item 55's AA-14 lesson).
- Distinctness: run `S/audio/bin/distinct.py` against the F1, AUDIO-2 and UI-SOUNDS masters; check the three takes of
  `geode_burst`, `board_trample` (or the name the lead gives it) and `sand_glance` correlate under 0.95 (AA-12: near copies tire the ear).
- Fatigue: play each cue back to back with its age's set and in a busy battle (`tools/audio/fatigue.ts`, AUDIO-3's tool)
  before the sheet is called done; cap the frequent ones (`soundGapMs`) as AUDIO-2 did.
- Register the ids in `src/audio/sounds.ts` (group `signatures3`, a ZzFX fallback each) and add the drop-3 case to
  `src/audio/test/registry.test.ts`: every drop-3 beat plays its own cue, no stand-in.
