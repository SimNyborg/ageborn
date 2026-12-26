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
- 2026-12-24: AUDIO-3 on branch `audio-3` (from `main-ipy06f` `c42faf0`). The fatigue tool is committed, the
  signature sheets' warm-up is in place, and the live crowd-fatigue caps are set; see the AUDIO-3 section at the end.
  No ElevenLabs call was made.
- 2026-12-25: UI-SOUNDS on branch `ui-sounds` (from `main-ipy06f` `62b4e92`): the ranks', the frame's, the level
  mark's and the Mint's own sounds. One run, 80 credits (December 6,392 of 60,000). Listening page:
  https://claude.ai/artifact/Gd6WHxVLRc2fBEvhmuyyvu. The Mint's wiring waits in `docs/requests/mint-42-sounds.*`
  for `mint-42`; the warm-up calls wait for the switch-on jobs. See the UI-SOUNDS section at the end.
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

## AUDIO-3 (2026-12-24): the fatigue tool, the signature warm-up, the crowd-fatigue pass

- Branch `audio-3`, from `main-ipy06f` `c42faf0`. Commits:
  - `17c501d`: the tool and the warm-up;
  - `64eabb7`: the caps;
  - the merge of `d2-audio` (`303a52f`, AUDIO-2's recordings), so `audio-3` carries both. In the two conflicts both
    sides are kept. The numbers on the merged tree are in part 4.
- No ElevenLabs call: no credits spent. The December total stays 6,312 of the 60,000 cap.

### 1. The fatigue tool

`tools/audio/fatigue.ts`. The README section "The fatigue check" says how to run it:

```sh
npx tsx tools/audio/fatigue.ts --set live|drop1|drop2 [--seeds 3] [--only <battle>] [--ids a,b] [--json <file>]
```

**What it does.**

- It plays battles headless and feeds their events to the battle view's real `EventMapper`, as `battleView.ts` does.
- It replays every sound the mapper asks for through the director's gap gate and the audio service's real
  `VoicePolicy` (per-sound limits, stacks, the 32-voice cap, the burst rule).
- For each sound it counts:
  - starts per minute;
  - the most starts in any 5 s and in any 1 s;
  - the shortest time between two starts;
  - its duty, meaning the share of the battle in which it sounds.

**The sets.**

- `live`: AI against AI in one-age windows from Medieval to Cosmic, 3 seeds each.
  - Both seats are the Balanced General at tier VII, cards at level 7.
  - The decks are the A2.14 baseline filled to seven troops.
  - Three siege crowds hit an undefended gate for a minute: Medieval, Industrial with four Sappers, and Cosmic.
- `drop1`: Bronze and Medieval AI battles with Belly Bowmen and Crossbowmen in the decks, plus an aim crowd.
- `drop2`: AUDIO-2's battles (`docs/signatures/reports/d2-audio.md`).
  - With `d2-audio` merged, it plays drop 2's own recorded cues; without it the set says that the stand-ins play.

**Not counted.**

- The view's own sounds outside the mapper: the damage layers, the line clash, the ambience and the music.
- Fading off screen: every sound counts as heard. The numbers are an upper bound.

### 2. The warm-up

- `WebAudioService.warmSignatures(drop)` in `src/audio/service.ts` preloads the signature sheets of drops 1 to `drop`.
  - The sheets come from `signatureDropOf(group)` in `sounds.ts`: `signatures` is drop 1, `signatures2` drop 2.
  - So a battle's first signature cue plays its recording instead of the ZzFX fallback.
- **Before unlock** it remembers the drop and loads the sheets right after the boot sheets.
- **After unlock** it loads them at once.
- **Asked again**, it loads only a higher drop's sheets. Loaded sheets are kept.
- **Drop 0 or a bad number** does nothing, so the live game today still loads no signature sheet (the R2 rule).
- It is duck-typed, like `setBattleAmbience`, because the `AudioService` contract is frozen.
- Its test (`files.test.ts`) checks it before and after unlock: once per sheet, no others, and nothing for drop 0.

**Where the call goes (for the switch-on job).** In `src/app/main.tsx`, inside `createView`, just before
`new BattleView({`:

```ts
// a drop's battle warms its signature sheets, so its first cue plays the recording (AUDIO-3)
(services.audio as { warmSignatures?(drop: number): void }).warmSignatures?.(Math.max(LIVE_SIGNATURE_DROP, signatureDropFromUrl(search)));
```

- `signatureDropFromUrl` is already imported in `main.tsx`.
- `search` is `main.tsx`'s `window.location.search`.
- `LIVE_SIGNATURE_DROP` comes from `@/content`.
- The call runs for every battle view (a match, a replay, a spectated war). After the first it does nothing.
- On today's live game (drop 0, no `?sig=`) it does nothing.

### 3. The crowd-fatigue pass

I measured with the tool before and after:

- **`base_hit`**: the live set.
- **The Sapper's `fuse_hiss`**: the Industrial siege crowd. The baseline decks never field the Sapper, an Epic, so the
  AI battles did not ask for it.
- **Drop 1's `aim_draw`**: the drop-1 set, plus the Crossbowmen in AUDIO-2's Lindworm crowd.

The numbers are in `S/audio/fatigue/{live,drop1}_{before,after}.{txt,json}`.

The caps are per sound, in `src/audio/sounds.ts`. Each is a retrigger gap across all troops and a voice limit; the
feel config's own gates stay.

| Sound | Was | Now | Why |
|---|---|---|---|
| `base_hit` | 4 voices, 40 ms (the feel config's 90 ms gate) | 2 voices, one start per 600 ms | A siege drummed up to 5 times a second, four deep: 0.52 s thumps overlapping, 90-97% of a siege. Now each thump lands on its own, a pounding rhythm, a little slower than the base's shake (500 ms). |
| `fuse_hiss` | 4 voices, 40 ms | 1 voice, one per 800 ms | Four Sappers at a gate hissed 57% of the time (a 5 kHz hiss, 0.59 s). Their fuses are in step, so one hiss now stands for all. |
| `aim_draw` | 2 voices, 300 ms | 1 voice, one per 500 ms | Belly Bowmen on both sides drew in stacked pairs, up to 3 a second. |

**Before → after.**

| Sound | Battle | Starts per min | Most in 5 s | Most in 1 s | Duty |
|---|---|---|---|---|---|
| `base_hit` | Medieval, AI (17 min) | 2.0 → 2.0 | 4 → 4 | 2 → 1 | 1.8% → 1.7% |
| `base_hit` | Gunpowder, AI (17 min) | 3.9 → 1.8 | 20 → 7 | 6 → 2 | 2.0% → 1.5% |
| `base_hit` | Industrial, AI (18 min) | 0.8 → 0.8 | 4 → 3 | 2 → 2 | 0.7% → 0.7% |
| `base_hit` | Modern, AI (18 min) | 5.0 → 3.9 | 10 → 6 | 3 → 2 | 3.8% → 3.4% |
| `base_hit` | Future, AI (17 min) | 3.8 → 2.2 | 15 → 6 | 5 → 2 | 2.4% → 1.9% |
| `base_hit` | Cosmic, AI (17 min) | 14.1 → 7.7 | 20 → 7 | 5 → 2 | 9.1% → 6.7% |
| `base_hit` | Medieval siege crowd | 204 → 73 | 20 → 8 | 5 → 2 | 89% → 64% |
| `base_hit` | Industrial siege crowd (46 s; the base falls) | 84 → 55 | 9 → 6 | 3 → 2 | 54% → 48% |
| `base_hit` | Cosmic siege crowd | 174 → 74 | 15 → 8 | 3 → 2 | 97% → 65% |
| `fuse_hiss` | Industrial siege crowd, four Sappers | 87 → 29 | 9 → 3 | 3 → 1 | 57% → 29% |
| `aim_draw` | Bronze, AI, drop 1 (18 min) | 17.5 → 15.9 | 8 → 7 | 3 → 2 | 15% → 14% |
| `aim_draw` | Medieval aim crowd, drop 1 | 7 → 6 | 3 → 2 | 2 → 1 | 6.0% → 5.5% |

**What a player hears now.**

- **A siege pounds about once a second**, every thump distinct. The first hit after a quiet spell always plays. The
  off-screen alarm (`alert_base`) and the shake are unchanged.
- **The aim draw no longer stacks.** Three Crossbowmen firing all the time still draw about a quarter of the time (26
  a minute in the Lindworm crowd). That is the tell doing its job: an aimed shot warns before it lands. If the owner
  finds it tiring, the next step is your own side's draw a few dB softer, which is a VIEW change to the aim rule.
- `base_hit` is also the fort structures' and traps' death sound (`fortKit.ts`). A fort falling within 600 ms of a base
  hit is now silent; that is rare, since forts stand in the lane.

**Seen, not capped (each battle's texture; for the listening pass):**

- the ordinary hit sounds at their densest: `hit_laser` 119 a minute in Future, 15 in its busiest second;
- the gun shots' duty: `shot_musket` and `shot_rifle` about 28%, `shot_ion` 22%;
- `heal_tick`: 34 a minute at 20% duty in Gunpowder, behind its own 220 ms gate.

### 4. On the merged tree (`audio-3` with `d2-audio`)

All three sets ran on the merged tree (`S/audio/fatigue/merged_{live,drop1,drop2}.{txt,json}`):

- **`live` and `drop1`:** identical to the numbers above for `base_hit`, `fuse_hiss` and `aim_draw`. Drop 2's changes
  touch only drop-2 rules and sounds.
- **`drop2`:** drop 2's own recorded cues now play, not the stand-ins. Main's sim, AI and content changes since
  AUDIO-2's base (formations, impacts, the AI's signature rules, drop 1's tuning) change the battles themselves, so
  the counts differ from `d2-audio.md`'s. Every cap still holds:
  - `glance_ricochet` (Industrial AI): 14.1 a minute, at most 2 a second.
  - `armour_ping` (Gunpowder AI): 7.1 a minute, at most 6 a second; the new battles asked for it 138 times, against
    440 before.
  - `focus_drill`: 4.1 a minute, 7 in the busiest 5 s.
  - `shield_shatter_metal`: 3.8 a minute, at most 1 a second.
  - `burn_crackle` (the Lindworm crowd): 31 a minute, at most 2 a second.
  - The tunnel stages: one each per Sapper.
  - Under the new caps:
    - `base_hit` stays at most 2 a second in every drop-2 battle. Gunpowder's AI battles now siege more: 25 a minute,
      22% duty.
    - `fuse_hiss` with six Sappers stays at most 1 a second.

Checks on the merged tree:

- `npx tsc -p tsconfig.json` and `-p tsconfig.node.json`: pass.
- eslint on the audio, render, soundboard and tool files of both branches: pass.
- vitest, 24 files and 944 tests, all pass:
  - `src/audio`, all of it;
  - `src/render/test/signatures`, `signatures2`, `signaturesReal`, `eventMapper`, `battleView` and `feel`;
  - `tests/integrity/ids.test.ts`;
  - `src/content/test/signatures`, `signatures.drop2` and `cards`.

## UI-SOUNDS (2026-12-25): the reward moments and the Mint

Three switched-off features waited for their own sounds: the ranks (items 9+1), the level marks (P3) and the Mint
(item 42). Each one's release is blocked by a test until its real sounds exist.

- Branch `ui-sounds`, from `main-ipy06f` `62b4e92`. Commits:
  - `b22ae9e`: the sounds, the manifest, the warm-up and the tests;
  - the commit with this section, which adds the Mint request (`docs/requests/mint-42-sounds.md` and `.patch`).
- Owner's listening page: https://claude.ai/artifact/Gd6WHxVLRc2fBEvhmuyyvu (file
  `S/audio/listen_ui3/belonningslyde.html`, 755 KB). Every clip is cut from the shipped sheets. Built by
  `S/audio/bin/ui3_listen.py` and checked in Chromium at 400 and 1280 px: plays, no console errors, no sideways scroll.

### Money

One estimate, then one run: 15 sound-effect nodes (Sound Effects v3) with 4 takes each, which is 60 takes, with
`generations_count` left at its default.

| When (UTC) | What | Estimate | Spent |
|---|---|---:|---:|
| 12-25 12:22 | 15 nodes: rank roll, stamp, ring, star tick, brass and seal; frame swish and clack; mark tap, bits and click; mint press, shutter, collapse and coin spill | 264 | 80 |

December so far: test batch 6,096, F1-AUDIO 112, AUDIO-2 104, UI-SOUNDS 80. That is **6,392 of the 60,000 cap**.

### The seven cues

Levels are the loudest 200 ms (LUFS), the measure the other sheets use. Timings are measured on the shipped files.

| Id | Moment | Timing | Length, variants | Level | Made of |
|---|---|---|---|---:|---|
| `rank_up` | The Result's rank step | stamp at 365 ms | 1.125 s, 2 | -20 | a snare roll swelling from 120 ms, a wood stamp on parchment with a low thump, a small ring on the glint (G7 or C7) |
| `rank_top` | Rank 40, once per player | stamp at 620 ms; star ticks at 0.90, 1.32, 1.74, 2.16 and 2.58 s on C6, D6, E6, G6 and C7; brass from 2.78 s | 4.4 s, 1 | -17 | a longer roll, a heavier stamp with a seal, a glockenspiel tick per star, one low brass chord in C major |
| `frame_on` | A new frame slams on | clack at 290 ms | 0.6 s, 2 | -23 | a heavy ring's swish (down 4 semitones) into a metal rim's clack |
| `mark_arrive` | A level mark pops on at L4, L7 or L10 | starts on the pop | 0.375-0.525 s, 3 | -22 | an ivory click (2 variants) or a clay tap, with the mark's small bits settling |
| `mint_payout` | A payout lands | on the event | 0.58 s, 3 | -25 | a coin press's chunk (down 3-4 semitones) under a coin's clink |
| `mint_close` | The Mint runs dry and shuts | on the event | 0.69 s, 2 | -28 | a shutter latched, one faint coin glint |
| `mint_collapse` | The Mint falls | on the event | 1.4 s, 2 | -20 | timbers falling, then coins spilling |

**Next to the existing sounds:**

- The ranks sit between the upgrade and the victory:
  - `rank_up` (-20) is between `upgrade_slam` (-19) and `rarity_burst_rare` (-21), and well under `victory_jingle`
    (-16). The brief asked for something rarer than a capsule but smaller than a victory.
  - `rank_top` (-17) is level with `level_up` (-17.9) and just under the victory.
  - Its notes and its brass are in C major, the key of the capsule and upgrade sounds.
- `mark_arrive` is played 4 dB down by the showcase. It lands between `level_up` (170 ms before) and `upgrade_slam`
  (160 ms after) and sits under both; the listening page plays that sequence.
- The Mint's cues match the levels of the sounds they replace:
  - `mint_payout` -25 against `coin_gain` -26;
  - `mint_close` -28 against `fort_decay` -27;
  - `mint_collapse` -20 against `fort_collapse` -20.

**AI-tells pass:**

- No stock fanfare and no generic whoosh. The only "fanfare" is `rank_top`'s: one glockenspiel note per star, laid on
  the stars' own timing, and a single brass chord.
- The only swish is `frame_on`'s short ring swish under its clack.
- Each cue is layered from separate takes on its screen's timing. The materials come from the briefs: wood on
  parchment, ivory and clay, a coin press.
- Distinctness check (`S/audio/bin/distinct.py` over the F1, AUDIO-2 and UI-SOUNDS masters): the only new pair in
  the 14 closest is `mint_close` with `shield_shatter` (0.18). They play in different places: a building shutting,
  and a shield breaking in a fight.

### In the code

- **Groups and buses** (`src/audio/sounds.ts`):
  - `rewards` (`REWARD_SOUND_IDS`) plays on the UI bus and is untrimmed in battle. The exception is `mark_arrive`,
    which plays on the effects bus with its showcase neighbours.
  - `mint` (`MINT_SOUND_IDS`) plays on the effects bus, with the battle trim.
  - Every cue has a ZzFX fallback with 3 variants.
- **Sheets** (`recorded.gen.ts`, `public/audio/sfx-rec/`). Each is an Opus `.ogg` with an AAC `.m4a` alternative:
  - `rewards`: 47.8 KB, 9.7 s;
  - `mint`: 32.3 KB, 6.4 s.
  - The recorded total is now 4.198 MiB, under the 4.25 MiB budget.
- **Loading.**
  - Neither sheet boots. `rewards` is a kept sheet, never released while idle.
  - New `WebAudioService.warmSheets(names)` preloads named sheets: right after the boot sheets before unlock, at once
    after it, and each sheet only once. `warmSignatures` now uses it.
  - It is duck-typed, because the `AudioService` contract is frozen.
- **Release blocks:**
  - `src/ui/screens/test/ranks.test.tsx` now reads the merged `sfxFiles` from `@/audio`, so the recorded sheets count.
    Before, it read only `SFX_FILES` from `assets.gen`, which never holds recordings.
  - The level mark's entry in `src/visuals/levelMarks/sounds.ts` is no longer a placeholder.
    `src/visuals/test/levelMarksRelease.test.ts` checks the real sound and its file, and still checks that a
    placeholder would play its stand-in.
  - These are the smallest edits to UI's and visuals' files that let the blocks pass.
- **Tests:**
  - `files.test.ts` checks the two sheets (variants, lengths, timing floors, sizes) and the warm-up, before and after
    unlock.
  - `sounds.test.ts` adds the A13 groups (466 ids). It lets `rank_top` run to 4.5 s, and lets the rewards use the UI
    bus.
  - `designIds.ts` lists the seven ids.
  - The soundboard titles the two groups.
- **`master_sfx.py`** gains three options:
  - `ramp_db`: a gain ramp across a layer, which turns a decaying roll into a swell;
  - `norm_db`: normalises a layer before its gain;
  - `keep_start`: the final trim keeps leading silence, so a cue's impact stays at its screen's time.
  - The recipe with notes is `tools/audio/eleven/ui3_batch.json`.

**Local switch-on check** (switches put back afterwards):

- With `content.ranks.enabled = true` (`src/content/ranks.ts`) and `LEVEL_MARKS_LIVE = true`, the ranks release block
  and the level-mark gate tests pass (4 tests).
- With `LIVE_MINT = true`, in a throwaway worktree of `mint-42` with this branch's audio and the patch, the Mint's
  gate fails only on its 8 visuals (the Blender rigs). No sound entry is left.

### The Mint (delivered here, merged with `mint-42`)

`docs/requests/mint-42-sounds.md` and `docs/requests/mint-42-sounds.patch` (against `mint-42` `87e52e98`, five
files). To apply it: merge `ui-sounds`, then `git apply docs/requests/mint-42-sounds.patch`. It does this:

- the payout, the close and the fall play the Mint's own sounds;
- the Mint's `sfx.die` is `mint_collapse`;
- `MINT_SOUNDS` lists them as real.

The eight fort-template sounds stay as the fort family's own. In a mint-42 tree with the patch: eslint passes, and
vitest passes (17 files, 291 tests).

### For the switch-on jobs: the warm-up calls (not made here)

Both calls go in `src/app/main.tsx`, which is not AUDIO's file:

1. **Rewards.** After the services are built, when the ranks or the level marks are live:

   ```ts
   // the rank and level-mark moments play their recordings from the first one (UI-SOUNDS)
   if (services.content.ranks.enabled || levelMarksEnabled())
     (services.audio as { warmSheets?(sheets: readonly string[]): void }).warmSheets?.(['rewards']);
   ```

   `levelMarksEnabled` comes from `@/visuals/levelMarks/switch`, as `src/app/boot.ts` already imports it.

   This one matters. Without it, the first `rank_up` of a session plays the ZzFX fallback, and so does `rank_top`,
   which a player hears only once.
2. **The Mint.** In `createView`, before `new BattleView({`, next to AUDIO-3's `warmSignatures` call, when the
   battle's content carries a Mint: `warmSheets(['mint'])`. After the first call it does nothing.

### For the lead: the DESIGN A13 row

Only the sound ids are in backticks, so `tests/integrity/ids.test.ts` reads exactly them:

```
| Reward moments and the Mint (UI-SOUNDS, 2026-12-25, recorded: public/audio/sfx-rec) | Ranks: `rank_up` (the Result's rank step: a snare roll into a wood stamp 365 ms after the call, a small ring on the glint), `rank_top` (rank 40, once per player: the stamp at 620 ms, a rising note per star from 900 ms, a brass close in C). `frame_on` (a new frame slams on: a ring's swish into a rim's clack at 290 ms). Level marks: `mark_arrive` (a mark pops on at L4, L7 or L10: an ivory click or a clay tap and its bits; the showcase plays it 4 dB down). The Mint: `mint_payout` (a payout lands: a press's chunk under a coin's clink), `mint_close` (it runs dry: a shutter latched), `mint_collapse` (it falls: timbers, then spilling coins) |
```

### Checks (on `b22ae9e`)

- `npx tsc -p tsconfig.json` and `-p tsconfig.node.json`: pass.
- eslint on `src/audio`, the soundboard page, `designIds.ts`, `ranks.test.tsx`, `src/visuals/levelMarks` and
  `levelMarksRelease.test.ts`: pass.
- vitest, 80 files and 4,442 tests, all pass:
  - `src/audio`;
  - `ranks.test.tsx` and `levelMarksRelease`;
  - `src/visuals/test`;
  - the render tests `eventMapper`, `signatures`, `signatures2`, `realSim` and `showcase`;
  - `tests/integrity/ids.test.ts`.

## P7 (item 55 audit 2, 2026-12-25): music and sounds of our own

The brief: `docs/design-history/item55-audit-2.md` section 5.7 (rules in 5.0) and the audio audit
`docs/design-history/item55-audit-2-audio.md`. Branch `p7-audio`, from `main-ipy06f` `f2ba3e4e`.

### Money

| When (UTC) | What | Estimate | Spent |
|---|---|---:|---:|
| 12-25 19:22 | Run A, 20 effect nodes: flintlock, heavy wall gun, blunderbuss, rifle crack, bolt clack, pistol, MG, SMG, Gatling and armoured-car bursts, three blast bodies, the lance, ion and starfall impacts, laser hit, scorch tick, bullet hit, servo swing. 62 of 80 takes; the queue limit refused 18, which were not retried | 475 | 111 |
| 12-25 19:42 | Run B1, 8 nodes: the four 30 s era beds (loop on), energy swing, wooden token tap, soft token, brass latch. 32 of 32 takes | 3,487 for B1 and B2 | 816 |
| 12-25 19:47 | Run B2, 12 nodes: the ambience one-shots, three per era. 48 of 48 takes | (above) | 244 |
| 12-25 20:23 | E1 follow-up: the menu revision (Music v2.5, 80 s, two from the prompt alone and two with take 1 as the audio reference) and voice B's Defeat, Victory and Legendary, three takes each | 4,563 | 2,562 |
| 12-25 23:04 | The `music.shogun` gate: Music v2.5, 120 s, instrumental, 4 takes (the estimate shows the undiscounted music price, as the menu revision's did; each take was charged 900) | 6,600 | 3,600 |
| | **P7 so far** | 15,125 | **7,333** |

December so far: 13,725 of the 60,000 cap. The takes are in scratch (`S/audio/takes_p7/`, 142 takes, and
`S/audio/takes_p7c/`, the music and voice takes, each with `index.json`); the plan, node map and run statuses are in
`S/audio/p7/`.

### Step 1: the tools and the takes (`9316cd33`)

- `tools/audio/audit/analyse.py` and `gm_sources.py`: the maintained copies of the audit's scripts, with the spectrum
  method fixed. The frames now cover the whole clip, with centred padding. The audit's frames started at the first
  sample, where the Hann window is zero, so they weighted the attack to almost nothing and dropped the tail.
  - On R3 the hits now measure blunt 484, slash 2,113, pierce 824, bullet 1,237 and laser 703 Hz. The audit had 336
    to 951.
  - `--whole` (one periodogram per clip) gives 489, 2,134, 843, 1,256 and 707, exactly the review's whole-clip numbers.
- The four paid menu takes are in the repo, mastered whole (`master_music.py --whole`: -21 LUFS, -1.5 dBTP, the
  ending kept): `ELEVEN_MENU_TAKES`, `public/audio/eleven/music.menu.take1..4`, about 480 KB each as Opus.

### Step 2: the owner's picks switched on

The owner's answers (E1, relayed by the orchestrator): menu take 1; all ten new battle sounds are "much better";
voice B for the announcer, with "Defeat" re-rendered sad rather than seductive.

- `LIVE_PICKS` in `src/audio/soundSet.ts` is the one line that decides what of the test batch every player hears.
  `tools/audio/eleven/switch_on.py` writes it and refuses ids the batch does not have. The dev switch still plays
  the whole batch.
- Live now:
  - all ten effects (`base_hit`, `coin_gain`, `die_bio`, `hit_blunt`, `hit_heavy`, `hit_pierce`, `hit_slash`,
    `spawn_pop`, `swing_whoosh`, `ui_click`);
  - `music.menu` from take 1. It is looped (`master_music.py` on the take's best bar window, 21.57 s + 43.14 s, -21
    LUFS loop, true peak -7.9 dBTP, the seam at -219 dB) and installed in place of take 3.
- What changes at boot: the batch's sheet (69 KB, 13.9 s, about 2.7 MB decoded) loads with the boot sheets, as it
  did behind the dev switch.
- The other three takes are mastered as loops in scratch (`S/audio/masters/menu_loops/`), so another pick is one
  `install.py` run away.
- The announcer has no place in the game yet: no countdown, result or reveal code plays a voice. It comes as its own
  step with the re-rendered "Defeat" (below).

### The menu revision (the owner's pick, 2026-12-25)

- The owner asked for take 1 with a softer flute and a clearer, singable hook. One batch: four 80-s takes of Music
  v2.5, two from the revised prompt alone and two with take 1 wired in as the audio reference (2,400 credits), plus
  voice B's Defeat, Victory and Legendary, three takes each (162 credits). December: 10,125 of 60,000.
- The reference worked. "Ny A" (`mYHxhYfst0KphvoPjB7H`) is in D major like take 1, with a 0.955 pitch-profile match to
  it and softer attacks (attack measure 1.99 against take 1's 2.69). The owner picked it on the page
  (https://claude.ai/artifact/BtR9iaK54g95Pu5usqpXif).
- `music.menu` is now Ny A, looped on a 28-bar window (6.66 s + 67.12 s, -21 LUFS, true peak -9.1 dBTP, the seam at
  -212 dB). The four paid takes stay in the repo whole (`ELEVEN_MENU_TAKES`).

### Step 3a: the weapon, impact, hit, swing and UI families

The takes are curated into recipe sources, `tools/audio/sources/p7/`: 70 takes, 2 MB, mono 16-bit FLAC, cut by
`eleven/curate_sources.py` from `eleven/p7_sources.json`. Takes that were near-silent or missed the brief were
dropped: one blunderbuss, two bullet hits, one pistol. `kit.take()` loads them, so `build.py` re-renders the sheets
from the recipes as before.

- **Toolchain.** fluidsynth and fluid-soundfont-gm came from apt, with a venv in scratch. A local render of three
  shipped ids matched the shipped files at a waveform correlation of 0.98-0.99.
- **The recipes:**
  - `_powder()` and `shot_musket` use a recorded flintlock report: the wall gun its heavy take, the blunderbuss its
    own.
  - `explosion()` uses one of three sized blast bodies, and the cannons, the train gun, the big guns, five powers and
    both capsule bursts swap their GM blast for a blast body.
  - `pw_lance`, `pw_ion` and the starfall's shards have their own impacts.
  - The rifle, carbine, ghillie and pistol use a recorded crack, and the rifle family a recorded bolt or lever clack.
  - `shot_mg`, `shot_smg`, `shot_gatling` and `car_mg` play recorded 3-5 round bursts. The train gun is a turret
    cannon with splash, so it takes the mid blast body instead of a burst.
  - `hit_laser`: the sizzle is 5 dB up, plus a recorded strike per variant and a scorch tick. `hit_bullet` gets a
    recorded smack.
  - `ui_confirm` is a wooden token and a brass latch: 280 ms, 3 variants, where it was 1.02 s and 2 variants.
    `ui_pop` is the soft token.
  - `ui_click` and `coin_gain` stay the test-batch takes the owner picked. The coin from the `mint_payout` clink is
    superseded by that pick.
  - New ids `swing_servo` and `swing_energy` go in the battle sheet, lazily rendered as ZzFX until it decodes. The
    seven content rows are remapped through `docs/requests/p7-swing-families.md`.
- **No recipe reaches the GM gunshot any more** (`gm_sources.py`: 48 ids in R3, none now).
- **Rebuilt sheets:** battle, capsule, cosmic, future, gunpowder, industrial, match, medieval, modern, stone and ui.
  - To keep the battle sheet under its 330 KB budget (336,819 of 337,920 bytes), `explosion_s/m`, `hit_bullet`,
    `hit_laser` and the swings got `max_s` caps.
  - Total effects: 3,836 KB, where it was 3,803 KB.
- **The analysis on the rebuilt sheets** (`tools/audio/audit/analyse.py`, centroid and the 2-6 kHz share):

  | Id | Centroid before (Hz) | Centroid after (Hz) | 2-6 kHz before | 2-6 kHz after |
  |---|---:|---:|---:|---:|
  | `hit_laser` | 703 | 2,597 | 2.3% | 9.8% |
  | `hit_bullet` | 1,237 | 1,488 | 16.6% | 18.9% |
  | `shot_musket` | 442 | 751 | | |
  | `shot_blunderbuss` | 447 | 1,162 | | |
  | `pw_starfall` | 300 | 4,324 | | |

  - Near-duplicate pairs fell from 508 to 364. `explosion_m`/`explosion_l` and `base_destroyed`/`explosion_l` are no
    longer pairs.
  - The flintlocks are less alike (musket and blunderbuss: spectral cosine 0.995 to 0.949) but still within the
    audit's pair threshold, as two black-powder reports will be. Check E4 (one gun or many) decides by ear.
  - The cannon and the mid explosion now share a blast body (0.98). A muzzle-loading cannon family (a rolling tail,
    the carriage creak) is the next batch's.
- **Checks:**
  - tsc passes (both configs); eslint passes on `src/audio` and `designIds.ts`.
  - vitest on `src/audio` passes: 14 files, 218 tests. The boot pre-render budget test passed again once the two
    swings render lazily (31 lazy ids). The A13 count is 468.
  - `tests/integrity/ids.test.ts`, `eventMapper` and `feel` pass.

### Step 3b: the era ambience (AA-6)

- **Four era beds** replace the one 10.5 s battle ambience that played under every age:
  - ancient: Stone, Bronze;
  - black powder: Medieval, Gunpowder (and the Samurai Age's cue, when it exists);
  - machine: Industrial, Modern;
  - far future: the Future, and Cosmic until the merge.
- **The beds** were generated as 30 s seamless loops and mastered by `eleven/master_eras.py` from `eleven/eras.json`.
  - Each is levelled to the old bed's loop (-38.4 LUFS integrated).
  - Their distant events are squeezed by a slow 3:1 compressor above the median level + 4 dB. The powder bed's
    loudness range fell from 15.4 to 7.0 LU, the machine bed's from 10.7 to 6.1; the ancient and future beds are 2.3
    and 2.0.
  - Each gets 0.25 s margins from its own wrap, so the loop window is [0.25 s, 30 s].
- **The one-shots:** three far events per era, two takes each, cut to 2.6 s, their loudest 200 ms 5 LU over the bed.
  The officer's whistle and the far zaps are low-passed for distance.
- **The sheets:** `public/audio/sfx-rec/era_*.ogg`, about 230 KB and 46 s each, installed with `install_rec.py`, which
  now writes loop windows.
  - Each era's sheet loads with its age's music (`SHEETS_FOR_CUE`), only the current era. That is about 8.9 MB
    decoded while it plays; the old era's sheet is released like an age's.
- **The service** (`service.ts`):
  - `eraOfCue` maps the battle cue to its era. `setBattleAmbience` loops that era's bed once its sheet has decoded,
    and plays `ambience_battle` until then.
  - When the battle evolves into the next era, the new bed cross-fades in and the old one fades out and stops.
  - While the ambience plays, a far one-shot comes every 3 to 9 s, random gap and order, never the same twice running,
    panned at random, as loud as the ambience. With files it waits for its era's sheet, never a ZzFX stand-in.
  - The battle view's 250 ms level updates drive all of it, so no call site changes.
- **Tests:**
  - `service.test.ts`: the era's bed, the cross-fade on an era change, the one-shot cadence and order.
  - `files.test.ts`: the four sheets, the loop windows, two takes per one-shot. Each era sheet counts on its own
    against the download budget, since one loads at a time.
  - `sounds.test.ts`: the A13 ids, 484 of them.

**A13 row** (for the lead; only the ids in backticks):

```
| Era ambience (P7, 2026-12-25, recorded: public/audio/sfx-rec) | Beds, 30 s seamless loops in place of `ambience_battle` while the battle's music is in their era: `ambience_ancient` (Stone, Bronze: a far crowd, hide drums and horns in the wind), `ambience_powder` (Medieval, Gunpowder: far volleys and cannon softened by distance, fifes), `ambience_machine` (Industrial, Modern: an artillery rumble, engines, whistles), `ambience_future` (Future: hums, a deep drone, far zaps). Far one-shots, one every 3 to 9 s in random order: `amb_ancient_horn`, `amb_ancient_cry`, `amb_ancient_drums`, `amb_powder_volley`, `amb_powder_cannon`, `amb_powder_fife`, `amb_machine_shell`, `amb_machine_whistle`, `amb_machine_engine`, `amb_future_zap`, `amb_future_flyby`, `amb_future_pulse` |
```

Checks: tsc passes (both configs); eslint passes on `src/audio`, the soundboard page and `designIds.ts`; vitest passes
on `src/audio`, `tests/integrity/ids.test.ts`, `battleView`, `eventMapper` and `feel` (18 files, 356 tests).

### The announcer, voice B (E1)

- **The lines** are in voice B, the owner's pick: `three`, `two`, `one` and `fight` (the words of the countdown take
  the owner heard, cut on the 700 ms grid), `victory`, `legendary`, and the new `defeat`.
- **The new Defeat** is take `CM33enVknnHM3WbyYTku`: a short sigh, then a voiced "Defeat" falling from 256 to 174 Hz,
  with the gap after the sigh cut to 150 ms. The old take was nearly whispered (6-10% voiced frames, 70-90% of its
  energy above 2 kHz), which is what read as seductive. The owner has not answered on it yet; it stays on the page.
- **Mastering:** -16 LUFS as the narrator's lines, under -1.5 dBTP; mono Opus 64 kbps with an AAC copy, about 70 KB in
  all. `install.py --announcer` writes `ELEVEN_ANNOUNCER` in `eleven.gen.ts`, each line with its text and language
  (`en`).
- **The service:**
  - `warmAnnouncer()` loads the lines: before unlock it remembers to.
  - `announce(line)` says a line on the voice bus with the music ducked 6 dB, as under the narrator. It returns false
    and loads the line when it is not decoded yet.
  - Both are duck-typed.
- **The hooks** (the countdown in `src/app/controller.ts`, the stinger beat in `src/render/eventMapper.ts`, the
  Legendary walkout in `src/capsule/`) are other packages' files: `docs/requests/p7-announcer-hooks.md` says where
  and how. They announce only while the game speaks English.
- **Checks:** tsc passes; eslint passes on `src/audio`; vitest passes on `src/audio` (14 files, 222 tests, two new
  announcer tests).

### Step 5: the voice lines to re-render (after P4 COPY)

`origin/fix55-copy` (`d4632d31`) changes none of the 40 narrator lines' strings yet, so nothing needs re-rendering
for it today. When P4's rewrites land:

| Line | What happens |
|---|---|
| `tutorial.m1.evolve` ("Evolve!") | Unvoiced; the subtitle stays (AA-9: the flattest line, 3.9 semitones) |
| `tutorial.hint.heaviesStopInfantry` ("Heavies! Send {card}.", 16 renders) | Unvoiced. If P4 and the tutorial owner make it one voiced "Heavies!" with the card's name on screen, that one line is rendered |
| `tutorial.upgrade.gain` ("+5% HP and damage") | Re-rendered once P4 rewrites it without the stat (never read a stat aloud) |
| The narrator's A/B | Six lines rendered in voice B, the owner's announcer pick (5.7 said voice A; E1 came after it): `narrator.firstEvolve`, `narrator.firstVictory`, `narrator.firstLegendary`, `tutorial.m1.sendBonker`, `tutorial.m1.killsEarnGold`, `tutorial.m1.arrowStorm`. About 300-400 credits at 2 takes, on a page beside Kokoro's |

### Music: the `music.shogun` gate (2026-12-25)

The owner's P4 decision: every age gets its own music, `music.shogun` first as the gate. The prompt is the Samurai
brief's (`item15-samurai-age.md` section 8) in physical words only. It names no culture or genre and none of the
banned words, and asks for no voices. It describes jo, ha and kyu, the held breath, and the flute and lute in
heterophony with no chords or pads (node `pwsmTD9EDXEbyyadB7JH` on the flow). There are four takes of 120 s; they are
in `S/audio/takes_p7c/music/shogun/`, and the masters (whole, -21 LUFS, a low shelf at 140 Hz) are in
`S/audio/masters/shogun/`.

The takes, measured (`S/audio/bin/p7_shogun.py`). Loudness, range, peak and the phone gap are on the masters.
Tempo, key and stops are on the raw takes.

| Take | Tempo, key | Shape (loudness per 8 s) | Held breaths (stops of 0.12-0.7 s) | Low shelf | LRA | Phone gap | Centroid |
|---|---|---|---|---:|---:|---:|---:|
| 1 `Xfk9` | 108, C# minor | about 50 s of spaced single strokes with rests (-28), then the band (-19.5) to the end: the clearest jo to ha | none found | -7 dB | 6.7 | -3.7 | 451 Hz |
| 2 `CTkf` | 109, Bb minor | full band, a quieter middle (50-90 s), full again | 20, 38, 95, 100 s | -3 dB | 10.9 | -0.1 | 782 Hz |
| 3 `VHeZ` | 108, A major | even, a slight build | 22, 29 s (short) | -4 dB | 2.4 | -1.8 | 460 Hz |
| 4 `l8ku` | 108, F minor (weak) | full, a quieter middle (48-80 s), strongest at the end | 27, 34, 47 s | -3 dB | 5.9 | -0.3 | 740 Hz |

- **Against the neighbours.** The shipped Medieval and Gunpowder cues sound alike to the measurement: a timbre
  likeness of 0.90 between the two (cosine of the mean-removed 24-band profiles). Every Samurai take sits apart
  from both (-0.04 to -0.86), so on the measurement each is its own colour. The ear decides the rest.
- **What the measurement cannot answer.** The by-ear checks of the brief's curation sheet:
  - a bamboo flute, not a shakuhachi, piccolo or fife;
  - a buzzing lute, not a guitar, oud or pipa tremolo;
  - no gong, tails included;
  - no voice of any kind.
  These are on the owner's page as "listen for" points.
- **Not in any take: the Ageborn motif.** The prompt carried no reference, so no take quotes the Dawn March. After
  the owner's pick, the brief's route applies: first the picked take as the audio reference with the motif, and if
  that does not carry it, the bed with the motif played over it by our own instrument.
- **Key.** No take landed in F, the key the evolve chain gives the age (Medieval E, Samurai F, Gunpowder F#). It is
  fixed after the pick: a shift of a semitone or two, or the fanfare bridge carries the change (the brief lets the
  cues not share a form).
- **Loop.** `music_loop.py` finds 60-88 s windows in the second half of every take. The brief's "then back to jo"
  is a loop from the end of kyu back to the take's start, cut on a whole bar after the pick.
- **The gate page** (Danish, for the owner): https://claude.ai/artifact/H1JeuYi963iaMspahQd49C
  (`S/audio/listen_shogun/samuraimusik.html`, built by `S/audio/bin/p7_listen_shogun.py`). It has each take whole and
  back to back with 15 s of Medieval and 15 s of Gunpowder around its densest 30 s, all at -21 LUFS, each take's
  loudness silhouette, and a measured lean: take 1 fits the slow-to-sudden plan best; 2 and 4 have the held breaths.
- **Next, after the owner's pick:** Stone, Bronze and Medieval in one batch at 4 takes each (about 10,800 credits;
  December would end near 24,500 of 60,000), then the motif, key and loop work on the picked Samurai take.
