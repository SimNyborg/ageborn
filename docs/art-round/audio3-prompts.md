# AUDIO-3: the ElevenLabs run for the 20 drop-3 sounds (prepared, not run)

Prepared by AUDIO-ANNOUNCER on 2026-12-28 for `docs/signatures/PLAN-3.md` 6.7 (the 20 ids of DESIGN A18.17.18 in a
`signatures3` sheet). **Nothing here has been run.** The orchestrator runs it from its own session under one approval
(AUDIO-2's pattern) and hands the takes to the builder who curates, masters and registers them.

## The run

- **Flow:** "Ageborn audio" (`5QagDc59fyK1tPlCv2Xc`), the flow of every earlier batch. Copy 20 nodes from AUDIO-2's
  (`d2_batch.json`'s cues) and re-prompt them in one batch update, as AUDIO-2 did.
- **Model:** Sound Effects v3 (`eleven_text_to_sound_v3`), the model of the test batch, F1-AUDIO and AUDIO-2.
- **Per node:**
  - duration: the seconds in the table (0.5-1.5 s; the tool rounds to its own steps);
  - prompt influence: 0.7 (high, so the take follows the material and the era; the earlier batches drifted to low
    "whomps" and sub-bass thumps when the prompt was loose);
  - loop: off;
  - takes: the default 4 (`generations_count` left at its default). Never repeat a call to retry: it charges again.
  - Check the exact field names on the node (`creative_get_model_schema` for `eleven_text_to_sound_v3`) before the
    update: this file names the settings, not the connector's keys.
- **One run:** 20 nodes × 4 takes = 80 takes, priced first with `estimate_only`.
- **Cost:** about 3.3 credits per second per take at list price, halved by the MCP discount AUDIO-2 saw (1 credit for
  a take of 0.5-0.8 s, 2 for 1.0-1.5 s). The table's lengths add up to 17.1 s: 9 nodes of 1.0-1.5 s (2 credits a take) and 11 of
  0.5-0.8 s (1 credit), so 80 takes cost about 116 credits (AUDIO-2: 104). December so far: 6,392 of the 60,000 cap, plus the E1 follow-up's 2,562 (`docs/art-round/reports/audio.md`).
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

| # | Id (proposed) | Beat | Age | Seconds | Level | Prompt | Listen for |
|---:|---|---|---|---:|---:|---|---|
| 1 | `fuse_stick` | `fuse` phase `stuck`: the Sticky Bomber slaps a charge on a hull | Modern | 0.5 | -27 | A heavy wet slap of a sticky canvas bomb pressed onto a steel tank hull, a dull metallic thunk with a tacky squelch, close and dry, no explosion | A slap on metal, not a punch: the player hears "something is stuck to it" |
| 2 | `fuse_fizz` | the 2 s between `stuck` and `blast` (the view runs it as the fizz, rising) | Modern | 1.5 | -31 | A short 1940s cloth fuse burning fast: a sputtering, spitting hiss with small crackles that rises in pitch and urgency, close, dry, no explosion at the end | A sputter that climbs; quiet enough to sit under a fight, clear enough to warn |
| 3 | `fuse_blast` | `fuse` phase `blast` | Modern | 1.0 | -21 | A compact shaped-charge blast on a steel hull: a sharp crack, a metallic bang and a short rattle of fragments, punchy mid range, no long rumble | Sharper and shorter than `explosion_m`; the crack carries on a phone |
| 4 | `fuse_dud` | `fuse` phase `dud`: the planter died or was stunned | Modern | 0.6 | -29 | A fuse fizzling out: the hiss chokes, a weak pop and a puff of smoke, then silence, a little comic but not cartoonish | Disappointment in a sound: the player's counter worked |
| 5 | `dive_fall` | `dive` phase `telegraph`: the diver falls across its shadow for 2 s | Modern (see below) | 1.5 | -28 | A 1940s propeller dive bomber starting its dive: the radial engine's note rising into a howling wail, heard from the ground, no bomb, no siren melody | A rising howl that says "it is coming down here"; not the existing `dive_whistle` (that is the bomb's whistle) |
| 6 | `dive_bomb` | `dive` phase `strike`, shape `bomb` | Modern | 1.0 | -20 | A single aerial bomb landing on a dug-in position: a short whistle cut by a heavy blast, dirt and gravel thrown up, punchy, not a long rumble | One big impact, the loudest cue of the drop |
| 7 | `dive_strafe` | `dive` phase `strike`, shape `strafe` | Future | 1.0 | -22 | A sleek future fighter strafing a line: a fast passing whoosh with a stitched line of bright energy bolts hitting the ground in a row, left to right, clean and electric | A row of hits that travels, so the line reads before the dust clears |
| 8 | `dive_spoil` | `dive` phase `spoiled`: the diver was stopped | both | 0.7 | -29 | An aircraft engine coughing and sputtering out as it pulls away, a stutter and a falling whine, no crash | The dive gave up: falling, not exploding |
| 9 | `hardlight_glance` | a shot glances off the Barrier Trooper's hardlight wall | Future | 0.5 | -29 | A bolt glancing off a hardlight force wall: a soft glassy ping with a short electric shimmer and a hum, bright but small, close | Glassy, not metal: it must not sound like `armour_ping` or `glance_ricochet` |
| 10 | `hardlight_down` | `hardlight` `on: false`: the EMP switches the wall off | Future | 0.7 | -27 | A hardlight wall shutting down: a descending electric whine, a crackle of static and a soft glassy collapse into silence | The wall is gone: the window to push |
| 11 | `hardlight_up` | `hardlight` `on: true`: the wall boots up again | Future | 0.7 | -28 | A hardlight wall powering back up: a rising clean hum, two soft chime tones and a glassy settle, calm and confident | The window has closed; the mirror of `hardlight_down` |
| 12 | `emp_switch` | the EMP pulse that switches hardlight (the Saboteur's pulse, with its stun) | Future | 1.0 | -24 | An electromagnetic pulse going off: a deep electric thump, a crackling discharge spreading outward and a few dying sparks, like a power station tripping, no siren | A thump that spreads; distinct from `emp_pulse` (the stun's cue): this one reads as "switching things off" |
| 13 | `sand_glance` | a shot thuds into the Sandbag Carrier's cover | Modern | 0.5 | -29 | A rifle bullet thudding into a canvas sandbag: a soft dull thump with a hiss of sand spilling, close, dry, no ricochet whine | "Bullets thud into the sand" (its card line); soft, frequent, never tiring |
| 14 | `hermit_sigh` | the Sky Hermit's pulse (`timeStop` with `statuses`, the Heavy Sigh) | Future | 1.5 | -26 | A deep, slow, very old breath out that becomes a low droning hum, as if the air itself turns heavy, a slight downward pitch bend, no words, no ghostly choir | An old man's sigh that weighs the air down, not a horror moan |
| 15 | `geode_burst` | the Crystal Guard's Death Blast (`onDeathExplode`) | Future | 0.8 | -22 | A large crystal slab bursting apart: a sharp crack, glassy shards scattering and a bright ringing tail, punchy, no deep boom | Crystal, not glass bottles; three takes that crack differently |
| 16 | `board_trample` | the Board Bandit's Overrun kick on a small troop it rides over | Future | 0.5 | -27 | A hover board skating over someone: a quick rising whoosh of a hover jet with a light kick thud in the middle, playful and fast | A pass, not a crash; three takes that differ. Not the existing `board_kick` (its attack) |
| 17 | `bash_stagger` | the Deckhand's Disc Bash (`shove` every 3rd blow) | Future | 0.5 | -25 | A round deflector disc slammed into a body: a resonant metallic thump with a short electric buzz, solid and close | A heavier, brighter version of drop 1's `stagger_thud`: the third blow is special |
| 18 | `shell_stagger` | the Assault Gun's HE shell (`shove` on the splash shell) | Modern | 0.6 | -24 | A high-explosive tank shell landing close: a hard concussive bang with a shove of air and a clatter of debris, short, no long rumble | A shove you hear: punchier than its normal shell |
| 19 | `charge_rise_tracks` | the Tankette's Tracked Rush (`charged` on, Modern) | Modern | 1.0 | -27 | A small tracked tankette surging forward: a petrol engine revving up, clanking steel tracks speeding up on gravel, close | The rush starts; Modern's member of `charge_rise_*` |
| 20 | `charge_rise_hover` | the Hover Tank's run (`charged` on, Future) | Future | 1.0 | -27 | A hover tank skimming forward: a smooth rising turbine hum with a soft air cushion rush and a faint chime as it reaches speed | The Future's charge: smooth where the Tankette clanks |

Primed is silent (PLAN-3 6.7): no node.

**Proposed names.** The ids follow drop 1 and 2's patterns (`charge_rise_<age or drive>`, `<material>_glance`,
`stagger_thud`); the builder may rename them before registering, but two names are taken already: `board_kick` (the
Board Bandit's attack, Cosmic wave) and `emp_pulse` (the EMP stun), so the trample and the switch need their own.
`dive_whistle` (the Dive Bomber's attack) stays the bomb's whistle; `dive_fall` is the 2 s telegraph above it.

**Open question for the orchestrator.** PLAN-3 counts one telegraph fall, but both divers telegraph: the Dive Bomber
(Modern) and the Strafer (Future). A propeller howl under a Future fighter would break the age-true rule. Either add a
21st node in the same run (`dive_fall_jet`: "A sleek future fighter tipping into a shallow dive: a clean rising turbine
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
  `geode_burst`, `board_trample` and `sand_glance` correlate under 0.95 (AA-12: near copies tire the ear).
- Fatigue: play each cue back to back with its age's set and in a busy battle (`tools/audio/fatigue.ts`, AUDIO-3's tool)
  before the sheet is called done; cap the frequent ones (`soundGapMs`) as AUDIO-2 did.
- Register the ids in `src/audio/sounds.ts` (group `signatures3`, a ZzFX fallback each) and add the drop-3 case to
  `src/audio/test/registry.test.ts`: every drop-3 beat plays its own cue, no stand-in.
