## AUDIO-ANNOUNCER round 1 (a82a825d): FIX

Reviewer: REV-AUDIO-ANNOUNCER (cloud). Branch `audio-announcer` at `a82a825d` (READY FOR REVIEW `2405ea95` plus the
report line), against its merge-base with `main-ipy06f`, `2b943a5a`. Brief `docs/briefs/audio-announcer.md`, report
`docs/reports/cloud-audio-announcer.md`.

**Summary.** The wiring is clean and does what the brief asks: one gate in the audio service, the three hooks, the 14
files shipped byte for byte by `install.py --ship-announcer`, and a switch that is truly off (a production build loads
exactly the same files as the merge-base over a whole battle). In a production build with `ANNOUNCER_LIVE` flipped
locally, "three, two, one, fight" start 2.5-6.6 ms before their numbers render, 687-707 ms apart. Typecheck, lint, the
unit suites and the new e2e spec are green, and the e2e spec fails when a hook is removed. Three things must be fixed
before this merges: the English-only guard lets a Danish game hear "Legendary!" (proved in the build), the AUDIO-3
prompt list renames six of DESIGN A18.17.18's sound ids, and the owner's listen-check for "Legendary!" points at a
page that has no sound. The swing change was rightly held back as a request; I verified the patch.

### What I ran (evidence)

- `npm ci`, `npm run typecheck` (0), `npm run lint` (0).
- `npx vitest run src/audio src/render src/app src/content tests/integrity`: 190 files, 3,164 passed, 2 skipped, 0
  failed. `npx vitest run src/capsule`: 15 files, 150 passed (`plan.test.ts` is touched).
- E2E: `E2E_BASE_URL=http://localhost:5300/ageborn/` (a `vite preview` of the branch's production build),
  `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test -c tests/e2e/playwright.local.config.ts
  tests/e2e/announcer.spec.ts --project=chromium --workers=1`: 3 passed. **Mutation:** with `this.announceCount(0)`
  removed from `runCountdown` and the build redone, the countdown test fails (`Expected - 1, Received + 0`: no
  "fight"). Reverted.
- Production builds: the branch as is (switch off), the branch with `ANNOUNCER_LIVE = true` (local edit, reverted,
  never committed) and the merge-base. Page instrumentation tags every fetched audio file through `decodeAudioData`
  and logs each `AudioBufferSourceNode.start` (including its scheduled lead) against the countdown's `data-count`
  and the Result screen.

### Scope (brief check 1): clean

Changed: `src/audio/{announcer,service,eleven.gen}.ts` and their tests, `src/app/controller.ts` (only `startBattle`,
`runCountdown` and two new private helpers), `src/render/eventMapper.ts`, one hunk in `src/render/battleView.ts`
(the `musicCue` case, line ~2927, and its import), `src/capsule/plan.ts`, `tools/audio/eleven/**`,
`public/audio/eleven/**`, new tests (`src/app/test/announcer.test.ts`, `src/render/test/announcerStinger.test.ts`,
`tests/e2e/announcer.spec.ts`), two small test edits outside the list (`src/capsule/test/plan.test.ts`,
`src/render/test/realSim.test.ts`, each needed by a listed change and declared in the report), docs (append-only to
`docs/decisions.md`, checked: no removed lines). Nothing in P1's files, `tools/audio/voice/**`,
`src/audio/voice.gen.ts`, `src/app/battle.ts`, `signatureFeel*`, `src/content/**`, `src/content/test/**` or
`docs/DESIGN.md`. The battle view hunk is in the action switch's `musicCue` case, not "around line 4092" as the brief
said, but it is the one place both the collapse's stinger beat (4092 calls `exec`) and an end without a collapse pass
through; it is ~200 lines from the knockback and falling-slide path (2677-2727), a separate hunk. Accepted.

### The announcer (brief check 2)

- **Off, nothing new loads.** Over a whole autopilot Quick Battle to the Result, the switch-off build and the
  merge-base build requested the same 302 paths (hashes normalised; `diff` empty). `play('announce_legendary')` and a
  `music.capsule` warm on the off build fetch nothing and start nothing.
- **Countdown, switch on (real `ANNOUNCER_LIVE = true`, no dev override).** Starts: three 2466 ms / "3" shown 2473;
  two 3160 / 3162; one 3866 / 3868; fight 4553 / 4556. Steps 693, 707, 687 ms (`COUNTDOWN_STEP_MS` 700).
- **Result.** Four production runs (the autopilot lost all four): `announce_defeat` starts, then `stinger.defeat.k4`
  starts 114, 114, 125 and 112 ms later, the Result screen 1.1-1.4 s after the line. Victory is covered by
  `announcerStinger.test.ts` and the e2e's either-outcome check, not by my builds. See finding 5 for the 0.1 s lead.
- **Legendary.** The plan puts `announce_legendary` at `flare[0] + 400` = 1,100 ms of the first walkout
  (`plan.test.ts`); the runner fires cues on the first frame past `atMs`. In the production build, after
  `music.setCue('music.capsule')` warmed the lines, `play('announce_legendary')` started the line within 1 ms. I could
  not play a real Legendary reveal end to end (finding 3).
- **English-only guard:** broken for the capsule route (finding 1). `warmAnnouncer('da')` then `announcerOn` is false
  on the countdown route, as tested.
- **Lite and Reduce motion** keep the lines: the countdown never reads them, and the Reduce filter in
  `updateCollapses` drops only freeze, slow motion, trauma, flashes and the camera punch, never `musicCue` (also
  unit-tested).
- **Volume and mute:** the voice bus feeds the master bus, then the limiter and the soft clipper (`mixer.ts`
  168-176), so the master volume, the voice volume (Settings has one) and the mute apply.
- **Ducking and clipping.** `announce` ducks the music 6 dB for the line plus 200 ms. Files (ffmpeg `loudnorm`):
  Ogg -16.0 to -17.3 LUFS, true peak -1.46 to -4.85 dBTP, in line with the narrator's files (-16.3 to -16.9 LUFS,
  -1.2 to -1.5 dBTP). AAC copies: same loudness, but `announce_defeat.805ec869.m4a` peaks at **-0.17 dBTP**
  (finding 4). As played (voice trim 0.5, master trim, limiter, soft clip) nothing can clip.

### The files (brief check 3): pass

All 14 present in `public/audio/eleven/`, Ogg Opus and AAC for each line, listed in `ELEVEN_ANNOUNCER` with
`seconds`, `bytes` and `lang: "en"`; 5.8-16.3 KB each, 70 KB of Ogg. On a clean merge-base worktree,
`python3 tools/audio/eleven/install.py --ship-announcer` (the branch's script) produced an identical
`src/audio/eleven.gen.ts` and 14 byte-identical files (`cmp`), and removed the held folder, as on the branch.

### The seven `sfx` fields (brief check 4): held back as a request; the request is right

The branch changes no content file. I checked why: with only the seven fields applied, `cards.test.ts`, `raw.test.ts`
and `tests/integrity/ids.test.ts` fail (11 tests, matching the report's 7 + 3 + 1), and those files are forbidden or not
the builder's. `docs/requests/audio-announcer-swing-families.patch` applies cleanly to the branch head and changes
exactly the seven `sfx` values from `p7-swing-families.md` (`swing_energy` ×5, `swing_servo` ×2), nothing else in those
rows, the test tables (with a `FIXTURE_SFX` map so the frozen fixture stays untouched) and the A13 row. With it applied:
`npx vitest run src/content src/sim tests/integrity src/audio/test/registry.test.ts`: 137 files, 2,129 passed, 1
skipped, and `git status` shows only the five patched files (no hash, golden or counter file). Both sounds are
registered (`sounds.ts` 408-409, battle sheet in `assets.gen.ts`). The orchestrator should apply it (finding 7).

### AA-11 to AA-14 (brief check 5): claims verified, none in the builder's paths

- AA-11 open: `moment_wahwah`, `moment_tada`, `moment_dizzy` are still match-sheet renders (`assets.gen.ts` 271-283).
- AA-12 partly open: I measured `heal_tick` envelope correlation 0.996-0.998 with 98 % of energy at 0.5-2 kHz
  (claim: 0.995-0.998, 98 %); `xp_tick` 97 % at 2-6 kHz with centroids 2.3-2.9 kHz (claim: 99 %, 3.0-3.7 kHz; a
  method difference, same conclusion). I did not re-measure `hit_laser` or `ui_confirm`.
- AA-13: an ear check, correctly left open.
- AA-14 open: true peaks Gunpowder -0.58, Industrial -0.74, Stone -0.77 dBTP (claim -0.6/-0.7/-0.8). The files are in
  `public/audio/music`, not this package's.

### Findings

**FIX**

1. **The English-only guard lets a Danish game hear "Legendary!".** `src/audio/service.ts` `gameLocale()` reads
   `o.locale?.()`, then the last `warmAnnouncer(locale)`, then `<html lang>`. The app never passes `locale`
   (`src/app/services.ts` calls `createWebAudioService()` bare), `<html lang>` is always `en` (nothing updates it),
   and the capsule route warms with no locale (`music.setCue('music.capsule')` → `warmAnnouncer()`). Proved in the
   production build with the switch on: after `services.i18n.setLocale('da')`, `announcerOn('legendary')` is `true`
   (`i18n.locale` "da", `<html lang>` "en"). The same happens after a language change, since the last battle's
   locale is kept. Harmless while the switch is off and Danish is not offered, but it is exactly the case the guard
   exists for. **Fix:** (a) in `service.ts`, fail closed: drop the `documentLocale()` fallback, so a line speaks only
   when a caller has named the game's language; (b) file a one-line request for `src/app/services.ts` to pass
   `locale: () => appI18n.locale` to `createWebAudioService` (audio may not import i18n, B2), which then wins over
   the cached value; (c) a unit test: a service with `locale: () => 'da'` says nothing through `play('announce_*')`
   even after `warmAnnouncer('en')`. Also correct `docs/decisions.md`'s order ("else the `locale` option": the code
   reads the option first).
2. **The AUDIO-3 prompt list renames six of DESIGN A18.17.18's sound ids.** DESIGN line 6892 names `strafe_run`,
   `dive_spoiled`, `pulse_sigh`, `board_kick` (3 variants), `stagger_bash` and `stagger_shell`;
   `docs/art-round/audio3-prompts.md` uses `dive_strafe`, `dive_spoil`, `hermit_sigh`, `board_trample`,
   `bash_stagger` and `shell_stagger`, and calls the others "proposed" without saying they differ from DESIGN. The
   orchestrator names nodes and takes from this file, and VIEW-3 and the drop-3 registry case will look for the
   DESIGN ids. The `board_kick` clash is real (`sounds.ts` 924, the Board Bandit's attack in `cosmic.ts` 163), and
   worth raising. **Fix:** use the DESIGN ids in the table for the five that collide with nothing; for the Board
   Bandit's kick, keep `board_trample` as the proposal but mark it plainly as a change to A18.17.18 and file it as
   a request (`docs/requests/audio-announcer-board-kick-id.md`), so the lead renames it in DESIGN before the run.
3. **Listen-check note 3 points the owner at a silent page.** The report says to hear "Legendary!" at
   `?dev=1&announcer=1#capsuleBench`, but `src/dev/capsuleBench/page.tsx` line 124 plays the show on a `FakeAudio`:
   nothing is heard there, with or without the switch. The owner is not a developer and would follow it as written.
   **Fix:** replace the note with a path that plays real audio (the real capsule screen with a dev save that holds a
   capsule with a guaranteed new Legendary, if one exists; otherwise say plainly that "Legendary!" can only be heard
   once the switch is on in a real opening, and give those steps), and say in the report that the 400 ms placement
   was checked through the plan and the `play` route, not heard in a reveal.

**Should fix (non-blocking, this round if convenient)**

4. **One AAC copy peaks above -1 dBTP.** `public/audio/eleven/announce_defeat.805ec869.m4a`: -0.17 dBTP (its Ogg
   -1.46). The report says "the announcer's lines all peak at -1.5 dBTP or lower", true only for the Ogg files. Safari
   and iOS play the AAC copy. In play it runs about 20 dB down through a limiter, so nothing clips, but it is the
   AA-14 hygiene rule the package cites. **Fix:** re-encode that AAC from its master with about -1.5 dB of headroom
   (or a true-peak limiter at -1.5 dBTP) through `tools/audio/eleven`, update its hash and `eleven.gen.ts`, and
   correct the report's sentence.
5. **The result line starts about 0.1 s before its stinger.** Measured 112-125 ms in four production runs: `announce`
   starts at `ctx.currentTime`, while the stinger cue is scheduled through the music engine (`LOOKAHEAD_S` 0.2).
   "Defeat." therefore leads the stinger's first note instead of sitting on it. Leave it for the owner's ear check, or
   start the line at the stinger's scheduled start: e.g. give `announce` an optional `when`, or have the `announce_*`
   route of `play` delay result lines by the engine's lead.
6. **A misplaced doc comment.** `src/render/eventMapper.ts` 64-71: `stingerLine` and its JSDoc were inserted between
   the "Turret source ids" comment and `TURRET_SOURCE_BASE`, so the turret comment now sits on `stingerLine` (two
   stacked JSDoc blocks) and the constant has none. **Fix:** move `stingerLine` above the turret comment.

**For the orchestrator (no builder action)**

7. **Apply the swing patch** (`git apply docs/requests/audio-announcer-swing-families.patch`): verified above. The brief
   asked for the seven fields but forbade the test tables they need; the request resolves that. DESIGN A14.2 still
   lists those seven units with `swing_whoosh` (no test reads it); update those cells in the same pass.
8. **Two voices on a first Legendary and a first win.** On the player's first Legendary the announcer says
   "Legendary!" at 1.1 s of the walkout and the narrator says "A Legendary! Try not to look too smug." at 4.8 s
   (`walkout_bass` 4,000 + `FIRST_LEGENDARY_DELAY_MS` 800). On the first win, "Victory!" ends about 0.6 s before the
   narrator's first-victory line (Result + 700 ms). They do not overlap, but two voices naming the same moment
   within four seconds may read as unedited. Add it to the owner's listen check; if it grates, let the announcer
   stand down while a narrator moment is due (the narration director knows, `director.ts` 334-351).
9. **AUDIO-3, the 21st node:** I agree with the builder; a propeller howl under the Strafer breaks the age-true rule,
   and 8 credits is cheap.
10. **Small notes.** `warmAnnouncer` in a battle loads all seven lines, "legendary" included (16 KB it cannot use
    there). The tutorial says "Victory!" although `p7-announcer-hooks.md` says "the tutorial ... stays silent" (that
    sentence was about its missing countdown; the builder's reading is defensible, and the owner can judge it by ear).

### AUDIO-3 prompt list (brief check 6)

Complete against PLAN-3 6.7 and A18.17.18: 20 rows, one per id (with the naming issue in finding 2), primed silent,
each with its beat, age, length, level target and a "listen for" line. The prompts are specific to role and age (a
1940s cloth fuse, a radial-engine dive, a hardlight wall that must not sound like `armour_ping`), and none is a
generic "epic whoosh". The node settings are plausible: Sound Effects v3, 0.5-1.5 s, prompt influence 0.7, loop off,
4 takes, priced first with `estimate_only`, with a reminder to read the real field names from the model schema. The
cost sum (17.1 s, about 116 credits) adds up. Suggestions for the orchestrator before the run:

- `fuse_fizz`: the fizz covers the 2 s between `stuck` and `blast`, and DESIGN reads its rate from `blastTick`. Render
  2.0 s, or a 1.0 s take with loop on that the view can repeat at its rate; 1.5 s with loop off leaves a gap.
- `dive_bomb`: drop "a short whistle". The Dive Bomber's attack already plays `dive_whistle`, so the bomb would
  whistle twice. Ask for the impact alone.
- `hermit_sigh` (`pulse_sigh`): add "not a human voice, no vocal tone": a "breath out" prompt can come back as a
  voiced sigh, which the narrator and announcer make sound like a third character.
- The two 3-variant ids (`geode_burst`, the board kick): four takes of one prompt tend to be near copies (AA-12). Run
  each as two nodes with different wording (for example "a crystal slab cracking in two" and "a geode bursting
  into shards") so the three curated variants differ in shape, not only in pitch.
- `hardlight_up`: "two soft chime tones" risks reading as a UI confirm. Prefer "a rising hum that settles into a
  steady glassy tone".

### Verdict

FIX: findings 1-3. Findings 4-6 are cheap and worth doing in the same push. After the fixes, re-run
`src/audio/test/service.test.ts`, the e2e spec and the production-build check of the guard (`setLocale('da')` →
`announcerOn('legendary')` must be `false`).
