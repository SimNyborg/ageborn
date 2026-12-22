# Track AUDIO report, art round December 2026

Brief: `docs/art-round/audio-1.md` (owner queue items 53 and 54: music, effects and voices with ElevenLabs); shared
rules: `docs/art-round/COMMON.md`. `S` = `/tmp/claude-0/s/448263306536/scratchpad`.

## State (kept current; read this first after a restart)

- Worktree `S/wt-audio`, branch `audio`. Scratch `S/audio/`: `takes/` (the downloaded takes, never committed),
  `ledger/ledger.jsonl` (every estimate and run with its credits), `ledger/sessions.json` and `status/*_sigs.txt`
  (which generation is which take), `reports/` (measurements), `viz/` (spectrograms), `logs/`.
- ElevenLabs flow: **"Ageborn audio"** (`5QagDc59fyK1tPlCv2Xc`) in the owner's workspace holds every node of this
  track. Generated audio downloads from signed URLs on `elevenlabsusercontent.com` (reachable through the proxy).
- 2026-12-08 20:40-21:10 UTC: cleared by the orchestrator (owner: Creator plan, usage-based billing off; budget at
  most 60,000 credits this month); the test batch generated and downloaded (6,084 credits).
- 2026-12-15: resumed after a 6-day container outage. Three node creations for re-takes (hit_blunt, swing_whoosh,
  spawn_pop) were cut off by the outage; the flow showed none of them, so nothing was created or spent. 19:47 UTC, on
  the orchestrator's go: the three re-takes (12 credits). Heavy jobs run through `S/bin/heavy.sh AUDIO`.
- 2026-12-15 20:30 UTC: menu cue and voices mastered, the test batch installed behind the dev switch. The machine
  then paused for about 6 days; resumed 2026-12-21 10:15 UTC (scratch intact), merged `main-ipy06f`, re-ran the voice
  masters (countdown words cut on the 700 ms grid) and the checks, built the listening page.
- Listening page: `S/audio/listen/index.html` (one self-contained file, 9.2 MB, 42 clips), and as a private artifact:
  https://claude.ai/artifact/WppyrCyjzfDfCADrDerD9s (the owner's account; shared from its Share menu). Its inputs:
  `S/audio/listen/page.json` (Danish texts, picks, ledger rows). Checked in Chromium at 400 and 1280 px: plays, no
  console errors, no sideways scroll (`S/audio/shots/`).
- Checks on the dev switch (2026-12-21): typecheck clean, eslint on `src/audio` and `tools/audio` clean, `src/audio`
  and `tests/integrity` 28 files, 296 tests passed (1 skipped).
- Next: the owner's answers (menu take, voice A or B, the effects). The full plan waits for them and for item 55's P4
  (own music per age: plan evolve transitions as a stinger or a downbeat cross-fade). Adaptive layers: keep the siege
  heartbeat, drop intensity and overdrive for the new cues (orchestrator, 2026-12-15; into decisions.md with the full
  run).

## Money

The owner's rule: no real money, ever. Usage-based billing is off (owner, 2026-12-08), so an empty balance makes calls
fail instead of charging. The orchestrator's cap: 60,000 credits for Ageborn this month; the test batch was planned at
about 13,500. Every run below was priced with `estimate_only` first; "Spent" is what the run reported per generation
(`credit_costs`, whole credits; the status's exact prices add up to about 6 less). `generations_count` stays at its
default (4 takes for music and effects, 2 for speech, 1 for a voice design).

| When (UTC) | What | Estimate | Spent |
|---|---|---:|---:|
| 12-08 20:54 | `music.menu`, 80 s, Music v2.5, 4 takes | 8,800 | 4,800 |
| 12-08 20:55 | 10 effects (hit_blunt, hit_slash, hit_pierce, hit_heavy, swing_whoosh, spawn_pop, die_bio, coin_gain, base_hit, ui_click), 0.5-0.9 s, Sound Effects v3, 4 takes each | 273 | 88 |
| 12-08 20:56 | 2 voice designs (announcer A, B), Voice Design v3 | 700 | 700 |
| 12-08 21:02 | announcer lines, TTS v4: 4 lines x 2 voices x 2 takes | 496 | 496 |
| 12-15 19:47 | re-takes: hit_blunt, swing_whoosh, spawn_pop with sharper prompts, 0.5 s, 4 takes each (the connector applied a 50% launch discount) | 33 | 12 |
| | **Total** | | **6,096** |

Unit prices measured: music about 900 credits per minute per take (the estimate said 1,650: estimates for music run
high), effects about 3.3 credits per second per take, a voice design 350, speech about 1 credit per character.

## The sound census (which effects players hear most)

A scratch test ran six Short Wars of the real sim through the battle view with the recording audio fake (2,163 s of
battle, 27,468 plays, 77 ids; Stone, Bronze and Medieval mostly). Most played, ignoring `ui_deny` (an artefact of the
scripted players' refused orders): `hit_blunt` 9.5%, `base_hit` 7.9%, `swing_whoosh` 7.3%, `hit_pierce` 6.7%,
`squire_jab` 5.7%, `hit_slash` 4.2%, `mat_armour` 4.2%, `spawn_pop` 3.5%, `dagger_stab` 3.5%, `hit_heavy` 3.3%,
`kill_accent` 3.3%, `shield_bash` 3.2%, `die_bio` 2.9%, `flail_smash` 2.7%, `mat_wood` 2.3%, `kopis_hack` 2.2%,
`torch_jab` 1.5%, `shot_sling` 1.4%, `heal_tick` 1.2%, `coin_gain` 1.1%, `shot_bow` 1.1%, `xp_tick` 1.1%. Outside
battle `ui_click` is the commonest. The test batch takes ten of these (above).

## The pipeline (`tools/audio/eleven/`, numpy and ffmpeg only)

- `fetch.py`: downloads finished generations (from a saved run status, or compact signed-URL lines) into
  `S/audio/takes/<kind>/<name>/<generation>.mp3` with an index (prompt, model, credits, SHA-256).
- `audio_np.py`: BS.1770 loudness (checked against ffmpeg's `ebur128`: -15.30 LUFS both, LRA 5.96 against 6.0), true
  peak, bands, presence peak, phone-speaker gap, a look-ahead limiter, 24-bit WAV masters.
- `measure.py`: the numerical listening test for takes (`S/audio/reports/measure_takes.json`).

## Curation of the effects (`tools/audio/eleven/test_batch.json`, `master_sfx.py`)

Every take measured (`measure.py`); the masters keep the in-house targets of each id (loudest 200 ms window, peak
ceiling, high pass), so a new sound replaces an old one at the same loudness, and lengths are capped near the in-house
ones so dense fights do not smear (AUD-4). Masters: `S/audio/masters/sfx/<id>.<k>.wav`, numbers in `index.json`.

| Id | Kept | Why |
|---|---|---|
| hit_blunt | 3 layered variants | All 8 takes of two club prompts were sub-bass thumps (energy under 80 Hz, 11-21 LU lost on a phone). The best (BMak) is the body; an octave-down wooden knock from three ui_click takes gives the mid-band punch: phone gap -2.9 LU, centroid 650-820 Hz |
| hit_slash | 3 of 4 | one take nearly silent |
| hit_pierce | 3 of 4 | one take a sub rumble |
| hit_heavy | 4 of 4 | |
| swing_whoosh | 3 of 8 | both prompts gave low 'whomps'; a 160 Hz high pass and a 5 dB air shelf make the best three swishes |
| spawn_pop | the 4 re-takes | the first prompt's boot thuds lost 8-10 LU on a phone; the gravel scuffs lose 3-5 |
| die_bio | 4 of 4 | male grunts: 150 Hz high pass and +4 dB at 1.4 kHz for phones |
| coin_gain | 4 of 4 | bright (centroid about 10 kHz); the 2-5 kHz harshness dip applied (2-6 dB) |
| base_hit | 4 of 4 | |
| ui_click | 3 of 4 | one take a low thud |

## The dev switch

`?dev=1&sound=eleven` (`src/audio/soundSet.ts`): the service plays the test batch's files (`src/audio/eleven.gen.ts`,
written by `install.py`; files in `public/audio/eleven/`) in place of the shipped ones for the ids and cues it covers;
without the switch nothing changes. The extra sheet loads with the boot sheets and is never let go of. `build.py`
prunes only `public/audio/sfx` and `music`, so a full in-house rebuild keeps the test files.

## The menu cue (`music_loop.py`, `master_music.py`)

All four takes came out at about 100 BPM in D major, as asked (beat-tracked 99.7-100.2 BPM; key correlation
0.69-0.84). Loop windows on whole bars, scored by how alike the 8 beats before the jump and the 4 after sound:

| Take | Shape (LRA) | Best loop | Score | Note |
|---|---|---|---:|---|
| 1 `9QlS` | builds from quiet (6.0 LU) | 21.6-64.7 s, 18 bars | 0.48 | the most development |
| 2 `FRNS` | a quiet stretch at 8-16 s, big build (9.4 LU) | 24.0-72.2 s, 20 bars | 0.43 | the most dynamic |
| 3 `ISIZ` | even energy (4.4 LU) | 14.4-62.3 s, 20 bars | **0.66** | **in the game test** |
| 4 `aHMl` | flat (2.3 LU) | 22.8-70.7 s, 20 bars | 0.64 | |

Take 3 is the build's: the intro (0-14.4 s) plays once, then the 47.93 s loop; the last 0.3 s before the jump
cross-fade into the loop start (the jump lined up to the best phase, 0.75 ms), and the 0.3 s after the end repeat the
start, so the seam is exact (-217 dB) for any decoder delay up to 0.3 s. EQ: -1.5 dB at 250 Hz, +2 dB at 3 kHz,
+1.5 dB shelf from 7 kHz (the takes are dark: 2-5 kHz 22-33 dB under the total). Loudness -21.0 LUFS over the loop,
LRA 4.0, true peak -10.5 dBTP. The shipped menu cue measures -17.0 LUFS (LRA 2.0) and plays at `FILE_GAIN_DB.menu`
-4 dB, so the new one plays at 0 dB to sound as loud in the game (`ELEVEN_MUSIC_GAIN_DB`): the A/B compares the music,
not the level. Files: Ogg 375 KB + AAC 443 KB (the shipped cue is 278 KB; B16's 700 KB per cue holds).

## The announcer (`master_voice.py`)

Both voices are designed (Voice Design v3) from descriptions; the TTS nodes take them through the flow's voice port
(checked on the node: `voice` connected to the design node). Each line mastered to -12 LUFS in its loudest 200 ms
window (about the narrator's level) under -2 dBTP; the countdown kept as one take, so its build-up keeps its levels, cut
into its four words and laid on the game's 700 ms grid (a word still sounding when the next starts is faded out in
40 ms, as the narrator cuts a line). Picks by the delivery numbers (the wider pitch range, the more voiced):

| Line | Voice A pick | Voice B pick |
|---|---|---|
| countdown | `bMOK` (range 22 st) | `5QuX` (14.7 st; its words fit the grid best) |
| victory | `02P4` (22 st) | `LHfg` (15.7 st) |
| defeat | `MPXN` (whispered: the "[softly]" tag gave both voices a near-whisper) | `yvTf` |
| legendary | `DxyP` (20.4 st) | `OduJ` (14.9 st) |

Voice A's shouted lines sit around 250-300 Hz (a raised, excited baritone); B around 300-340 Hz, and 210 Hz soft.

## The listening page (`listen.py`, `listen_page.html`)

Danish, for the owner: the menu cue before and after (level-matched, played through the loop point), all four takes,
a 15 s fight with the old and the new effects over the shipped Stone battle cue at the game's mix (music 20.7 dB under
the effects), every effect before and after at its designed loudness, both announcer voices alone and in context (the
countdown over the Stone cue's opening, "Victory!" over the victory stinger, "Legendary!" after the Legendary burst,
the music ducked 6 dB as the narrator ducks it), and the ledger. Three questions for the owner: which menu take,
voice A or B (or no announcer), and whether the new effects are better.
