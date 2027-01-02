# Request: let the announcer speak at the countdown, the result and a Legendary (AUDIO, P7, 2026-12-25)

**Status: done, and on for every player since 2027-01-01** (`ANNOUNCER_LIVE`, `src/audio/announcer.ts`; the owner asked
for it). Settings › Voices switches the announcer and the narrator together. What follows is the request as it was made.

From: Track AUDIO (branch `p7-audio`, item 55 audit 2 P7, the owner's listening-page answers E1).

To the owners of:

- `src/app/controller.ts` (the countdown);
- `src/render/eventMapper.ts` (the result's stinger beat);
- `src/capsule/plan.ts` or `src/capsule/capsuleStage.ts` (the Legendary walkout).

## Why

The owner chose the announcer's voice B, the female voice, on the listening page. "Defeat" was re-rendered sad
instead of breathy. The lines are in the game files now, and the audio service can say them, but no code asks for them
yet. A line has to be said where its moment happens, and those places are in your files.

## What AUDIO ships (`p7-audio`)

- `ELEVEN_ANNOUNCER` in `src/audio/eleven.gen.ts`. The lines are `three`, `two`, `one`, `fight`, `victory`, `defeat`
  and `legendary`: mono Opus with an AAC copy, about 70 KB in all, each with its text and language (`en`).
- Two duck-typed methods on the audio service (they are not in the contract):
  - `warmAnnouncer()` loads the seven lines. Before unlock it remembers to, and after it loads them at once (about
    1.5 MB decoded, kept).
  - `announce(line)` says a line on the voice bus, with the music ducked 6 dB under it, as under the narrator. It
    returns `false` and starts loading when the line is not decoded yet. It never throws.
- The countdown's words were cut from one take spoken on the 700 ms grid (`COUNTDOWN_STEP_MS`). Each word's clip
  is 0.77-0.86 s, so its tail runs about 0.1 s under the next word, as in the spoken take; the word itself lands on
  its step.

The lines are English. Until a Danish set is rendered (v1.1), announce only while the game's language matches:
`ELEVEN_ANNOUNCER[line].lang === i18n.locale`.

## The three hooks

A typed handle to keep it duck-typed:

```ts
const announcer = services.audio as { announce?(line: string): boolean; warmAnnouncer?(): void };
```

1. **The countdown** (`src/app/controller.ts`, `runCountdown`). Say the number as it appears:
   - `'three'` where `cd.value = 3` is set;
   - in `step()`, `'two'` and `'one'` where `cd.value = 2 - k` is set;
   - `'fight'` where `cd.value = 0` is set.

   For example `announcer.announce?.(['fight', 'one', 'two', 'three'][cd.value])`, called only for values 0 to 3.
   Warm the lines when a battle with a countdown starts (`startBattle`, before `runCountdown`):
   `announcer.warmAnnouncer?.()`. The tutorial has no countdown and stays silent.
2. **The result** (`src/render/eventMapper.ts`). At the stinger beat, where the destroyed base's `pendingEnd` plays
   `stinger.victory` or `stinger.defeat` (the `collapseBeat('stinger', ...)` path), and where a match ends without a
   collapse and the stinger plays at once: `'victory'` with `stinger.victory`, `'defeat'` with `stinger.defeat`. A
   draw says nothing. This is a view action, so the battle view does the call (`audio.announce?.(...)`) when it
   plays the stinger.
3. **A Legendary walkout** (`src/capsule/plan.ts` builds the cue at `beats.flare[0]` with `rarity_legendary`). On the
   first reveal of a Legendary card, say `'legendary'` about 400 ms after the flare, so it lands on the card rather
   than on the riser. The stage that plays the plan's cues does the call. The capsule screen warms the lines when it
   opens (`warmAnnouncer`).

## Limits

- One line at a time. The service does not queue them, and the caller's moments never overlap.
- Lite and Reduce motion keep the lines; they are sound, not motion.
- The mute and volume settings act through the voice bus, as for the narrator.

## Checked (AUDIO)

`src/audio/test/service.test.ts`:

- `warmAnnouncer` before unlock loads every line's Ogg file once after unlock;
- `announce` plays on the voice bus and returns `false` for an unknown line;
- a first call loads, and the next one speaks;
- every line is marked `en`.

## Update (R4 follow-up, audio release pass A6)

Until a hook calls `announce`, the 14 files are not deployed: they wait in `tools/audio/eleven/announcer/` with an
`announcer.json` index, and `ELEVEN_ANNOUNCER` is empty, so `announce` returns `false` and `warmAnnouncer` fetches
nothing. The change that lands the first hook ships them in the same commit: re-run `tools/audio/eleven/install.py`
with `--announcer ... --ship-announcer` (it puts them in `public/audio/eleven/` and lists them in `eleven.gen.ts`), or
move the files back and list them by hand from the index. The guard test in `src/audio/test/soundSet.test.ts` checks
both places. `decodedStats` now counts the decoded lines (`announce:<line>`).
