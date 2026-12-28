# Cloud builder AUDIO-ANNOUNCER: report

Branch `audio-announcer` (from `main-ipy06f` `daea4ebe`, merged with `main-ipy06f` `2b943a5a`). Brief:
`docs/briefs/audio-announcer.md`. Feedback: `docs/feedback/audio-announcer.md`. `S` = this session's scratch
folder (`/tmp/claude-0/s/747584223253/scratchpad`), not kept.

## What is done

### 1. The announcer at its three hooks (behind `ANNOUNCER_LIVE`, off)

- **The switch:** `src/audio/announcer.ts`. `ANNOUNCER_LIVE = false`; `?dev=1&announcer=1` turns it on for one page
  (`?dev=1&game=1&announcer=1&quick=short` for a Quick Battle, since `?dev=1` alone opens the dev page list).
- **The gate**, one place: `WebAudioService.announcerOn(line)` = the switch, the line ships, and its language is the
  game's (the English-only guard). Off, `warmAnnouncer` fetches nothing and nothing is said.
- **The countdown** (`src/app/controller.ts`): `startBattle` warms the lines with `i18n.locale`; `runCountdown` says
  `three` where `cd.value = 3` is set, `two` and `one` in `step()`, `fight` with `cd.value = 0`. A skipped countdown
  says no more.
- **The result** (`src/render/battleView.ts`, the `musicCue` case; `stingerLine` in `eventMapper.ts`): `victory` with
  `stinger.victory`, `defeat` with `stinger.defeat`, nothing on a draw. One hook covers the collapse's stinger beat and
  an end without a collapse.
- **A Legendary walkout** (`src/capsule/plan.ts`): the first reveal's walkout carries the cue `announce_legendary` at
  `beats.flare[0] + 400` (`LEGENDARY_ANNOUNCE_MS`). The show warms the lines when its cue `music.capsule` starts.
- **The 14 files** are shipped in the same change: `install.py --ship-announcer` (new: given alone it moves the held
  files byte for byte from their index and rewrites only the announcer list of `eleven.gen.ts`; md5 checked before and
  after). 126 KB on Pages, 70 KB of it Ogg; nothing loads them while the switch is off.
- Lite and Reduce motion keep the lines (tested); the master mute and the voice volume act through the voice bus.

### 2. The late-age swings: prepared as a request, not landed

The seven `sfx` fields alone turn ten hand-typed test rows (`src/content/test/cards.test.ts` A14.2,
`src/content/raw/raw.test.ts` A5) and the A13 integrity test (it reads DESIGN.md) red. Those files are forbidden or not
mine, so the branch would have been red. The whole change is one patch:
`docs/requests/audio-announcer-swing-families.patch` with `docs/requests/audio-announcer-swing-families.md` (the
fields, the two test tables with a `FIXTURE_SFX` map so the frozen fixture stays untouched, and the A13 row). With it
applied, `src/content src/sim tests/integrity` pass (136 files, 2,120 tests) and no golden, hash or counter file moves
(`git status` clean apart from the patched files). It still applies cleanly after the merge.

### 3. Item 55's audio findings AA-11 to AA-14 (audit 2, 5.10), measured on the shipped files

| Finding | State | Measured | In my paths? |
|---|---|---|---|
| AA-11 Victory cartoon's stock gags | **Open** | `moment_wahwah`, `moment_tada`, `moment_dizzy` are still the match sheet's renders (`assets.gen.ts`) | No (`public/audio/sfx`, `tools/audio/sfx`). Needs a take per age (the audit's fix) |
| AA-12 near-copy variants, `xp_tick` beep | **Partly fixed** | `hit_laser` envelopes now correlate 0.90-0.92 (was 0.995); `ui_confirm` 3 variants, 0.275 s, 0.40-0.81 (was 2 × 1.02 s, 0.999); the coin players hear is the ElevenLabs pick (4 takes, 0.01-0.59). Still open: `heal_tick` 0.995-0.998, 98 % at 0.5-2 kHz; `xp_tick` 99 % at 2-6 kHz, centroid 3.0-3.7 kHz | No (battle sheet). A candidate for the next ElevenLabs batch |
| AA-13 music level in a fight | **Ear check, not done** | Unchanged by this package; under a line the music ducks 6 dB more | No |
| AA-14 three cues above -1 dBTP | **Open** | Gunpowder -0.6, Industrial -0.7, Stone -0.8 dBTP (others ≤ -1.0). In play they run 22 dB down (file gain -12, bus 0.31) in Web Audio's float path, so nothing clips; it is file hygiene | No (`public/audio/music`). The announcer's lines all peak at -1.5 dBTP or lower |

None of the four could be fixed inside this package's paths. The measurement script: `S/aa/measure.py` (scratch).

### 4. AUDIO-3 prepared: `docs/art-round/audio3-prompts.md`

20 nodes (Sound Effects v3, 4 takes, prompt influence 0.7, loop off, 0.5-1.5 s), one prompt per id with its beat,
age, level target and what to listen for; about 116 credits. Not run. One open question there (below).

## Decisions where the brief left a choice

- **Two routes to one gate.** The countdown calls `announcerOn` and `announce` on `services.audio`. The battle view's
  audio is the live match's silenceable wrapper (`src/app/live/silence.ts`, not mine), which forwards no duck-typed
  method, and the capsule show plays its plan's cues with `play` (`runner.ts`, not mine). So the stinger and the
  walkout send `announce_<line>` through `play`, and the service routes it to the same gate. Bonus: a live match's
  silent catch-up holds the result line back, as it does every sound.
- **The language** reaches the service through `warmAnnouncer(locale)`, the `locale` option or `<html lang>`.
- **Every battle warms the lines**, the tutorial too, so its result says "Victory!" (the request only named the
  countdown battles).
- **The swing change waits** as a request (above) rather than a red branch or edits in forbidden files.

## Edits outside the listed paths (small, each needed by a listed change)

- `src/capsule/test/plan.test.ts`: the first walkout's cue list gains `announce_legendary` (and its 400 ms), the A13
  list allows it, the repeat walkout must not have it.
- `src/render/test/realSim.test.ts`: `announce_victory` / `announce_defeat` are skipped in the A13 sound check (voice
  lines, not effects).
- New tests: `src/app/test/announcer.test.ts`, `src/render/test/announcerStinger.test.ts`, `tests/e2e/announcer.spec.ts`
  (a new spec, as the brief asked; flows and live specs untouched).
- `src/audio/test/service.test.ts` and `soundSet.test.ts` (mine): the A6 hold tests became shipped-and-gated tests.

## What was measured and tested

- **Unit:** the countdown calls `announce` with `three, two, one, fight` on 3, 2, 1, 0 with the announcer on and never
  with it off, a skip says no more, a fake audio without the methods is fine (`announcer.test.ts`); the result line
  with its stinger, collapse or not, draw silent, Reduce motion and Lite keep it, off says nothing
  (`announcerStinger.test.ts`); the service: off fetches and says nothing, the Danish guard, the language fallback, the
  `play` route, the voice bus (`service.test.ts`); the plan's cue (`plan.test.ts`).
- **Full suite** before the last fix: 622 files, 11,941 passed, 1 failed (`realSim`'s A13 check, fixed above); after
  the merge the touched and neighbouring suites (62 files, 673 tests) pass; typecheck, `npm run lint` and
  `npm run build` pass.
- **E2E** (`tests/e2e/announcer.spec.ts`, Chromium, three runs in a row green): with the switch on, the four words
  start in order, each 0-120 ms before its number renders, 550-900 ms apart (the 700 ms grid, so no word waited for a
  load); the result says `victory` or `defeat` once, matching the outcome; with the switch off no line is fetched or
  said. `ux.spec.ts` (the countdown's own test) still passes.
- **Levels, as played** (before the master trim common to all): a line -22 LUFS (files -16 to -17 LUFS, voice trim
  0.5); the battle music -38, -44 under the duck, so the words sit about 16 LU over it; the victory stinger -28, -34
  under the duck, the line 12 LU over it. Worst-case peaks of line plus stinger add to about -9.5 dBFS after the master
  trim: well under the limiter, nothing clips.
- **Screenshots** with the switch on at 844×390 and 1280×720 during the countdown and after "Fight!": the screen is as
  before (this package draws nothing). Kept in scratch, not committed: `S/shots/countdown-844x390.png`,
  `S/shots/fight-1280x720.png`.

## Listen-check notes (for the owner and REVIEW; this container has no audio output)

1. `?dev=1&game=1&announcer=1&quick=short`, sound on, tap once: "Three! Two! One! Fight!" on the numbers. Each word's
   tail runs about 0.1 s under the next, as in the spoken take. Does "Fight!" land as the troops can move?
2. Win and lose a Quick Battle: "Victory!" with the fanfare, the sad "Defeat." with its stinger. The stinger dips 6 dB
   under the voice for 1.4-2.2 s. Too much dip, or does the voice need it?
3. A capsule with a new Legendary (`?dev=1&announcer=1#capsuleBench`): "Legendary!" about 0.4 s after the flare,
   on the card. Too early or late?
4. Switch the game to Danish (v1.1): the announcer must stay silent.

## What is not done

- The swing sounds (waiting for the patch to be applied by an owner of the test tables and DESIGN).
- AA-11, the rest of AA-12, AA-13 and AA-14 (outside my paths; measured above).
- Nobody has listened to the lines at their beats yet.

## Questions for the orchestrator

1. Apply `docs/requests/audio-announcer-swing-families.patch` (content tables and the A13 row), or route it to the
   owners of `src/content/test` and DESIGN?
2. AUDIO-3: one telegraph fall for both divers, or a 21st node for the Strafer (about 8 credits)? I recommend the 21st.
3. Should `app/live/silence.ts` forward `announcerOn` and `announce` later, so every hook can use the duck-typed path?
   Not needed now: the `play` route works and respects the silent catch-up.

READY FOR REVIEW 2405ea95
