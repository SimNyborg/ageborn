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
- Next: master the menu cue and the voices (queued behind other tracks' quiet batches), install behind the dev switch,
  build the listening page (`S/audio/listen/index.html`), message the orchestrator.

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
