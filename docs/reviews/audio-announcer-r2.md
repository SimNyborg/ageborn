## AUDIO-ANNOUNCER round 2 (688c1d64): PASS

Reviewer: REV-AUDIO-ANNOUNCER (cloud). Branch `audio-announcer` at `688c1d64` (READY FOR REVIEW `ae8e1058`, then a
merge of `main-ipy06f`), against its merge-base `fd6c1ace`. Round 1: `docs/reviews/audio-announcer-r1.md`. Rulings:
`docs/feedback/audio-announcer.md` "Round 1 (a82a825d)".

**Summary.** All three round 1 FIX items, the should-fixes 4-6 and the three rulings (7 swings, 8 one voice, 10
tutorial silent and the battle warm-up without "legendary") are in, each with a test that turns red when its code is
removed. The production build with the switch off loads exactly what the merge-base loads. With the switch on, the
countdown still lands on its numbers, and "Defeat." now starts on the stinger's first note (0-1 ms, was 112-125 ms
early). A Danish game says nothing on any route. One thing must happen before `ANNOUNCER_LIVE` is turned on (note 1),
but it does not block the merge.

### What I ran

- `npm ci`, `npm run typecheck` (0), `npm run lint` (0).
- `npx vitest run src/audio src/render src/app src/content src/capsule src/sim tests/integrity`: 279 files, 4,180
  passed, 2 skipped, 0 failed (this covers the content pins: hash, golden replays and counters).
- Mutations, each run and then reverted:
  - `announcerSpeaks` reduced to `return f !== undefined` (no language check): 3 service tests fail (the Danish
    guard, fails-closed, and "a Danish game says nothing by either route").
  - `gameLocale()` given an `?? 'en'` fallback (fail open): the fails-closed test fails.
  - Both narration holds removed in `app/narration/index.ts`: 2 narration tests fail ("holds victory…",
    "holds legendary…").
  - The tutorial branch in `AppController.announcerBattle` disabled: the tutorial-silent test fails.
- E2E against a `vite preview` of the branch's production build (`tests/e2e/playwright.local.config.ts`,
  `--project=chromium --workers=1`, Chromium at `/opt/pw-browsers/chromium`): `announcer.spec.ts`, 3 passed.
- Production builds of the merge-base, of the branch (switch off), and of the branch with `ANNOUNCER_LIVE = true` (a
  local edit, reverted, never committed). The page instrumentation is the same as in round 1.

### Round 1 findings

1. **The guard fails closed: fixed.** `documentLocale()` is gone. `gameLocale()` reads the `locale` option, then the
   language the last warm named, and otherwise returns none. A warm that names no language (the capsule show's)
   clears the battle's language. Production build, switch on:
   - before any language is named, `announcerOn('legendary')` is false;
   - after `setLocale('da')` and a Quick Battle, the countdown said nothing (no announcer buffer started) and
     `announcerOn('three')` is false;
   - after the capsule cue, `announcerOn('legendary')` is false and `play('announce_legendary')` starts nothing.

   Request filed (`docs/requests/audio-announcer-services-locale.md`, one line in `services.ts`), and decisions.md's
   order is corrected in an appended section.
2. **AUDIO-3 ids: fixed.** All 20 DESIGN A18.17.18 ids appear in `docs/art-round/audio3-prompts.md` (scripted check).
   The table uses `strafe_run`, `dive_spoiled`, `pulse_sigh`, `stagger_bash` and `stagger_shell`.
   `board_trample` is marked "proposed change to A18.17.18, which names it `board_kick`", and
   `docs/requests/audio-announcer-board-kick-id.md` is filed. My prompt suggestions were taken: `fuse_fizz` is 2.0 s,
   `dive_bomb` is the impact alone, `pulse_sigh` asks for no voiced sigh, `hardlight_up` has no chime, and the two
   3-variant ids run as two differently worded nodes each. That makes 22 nodes and about 128 credits.
3. **The listen check: fixed by the ruling's second option.** The report no longer points at the silent capsule bench.
   It says plainly that "Legendary!" is heard only in a real first opening of a new Legendary with the switch on, and
   only once the services request has landed. It gives those steps, and says the 400 ms was checked through the plan
   and the `play` route, not by ear. No page plays the line on demand, but no such page exists in the codebase.
4. **AAC peak: fixed.** `announce_defeat.805ec869.m4a` is replaced by `announce_defeat.38b18234.m4a`: -17.67 LUFS,
   **-2.53 dBTP** (ffmpeg). All 7 AAC copies are now -1.68 dBTP or lower. 14 files are shipped, all 14 are listed in
   `eleven.gen.ts` and the old file is gone.
5. **The result line on its stinger: fixed.** `MusicEngine` gains `onStart`, `announce` takes an optional `when`, and a
   result line waits for its stinger, at most `RESULT_LINE_WAIT_MS` (400 ms). In three production runs (all losses)
   `announce_defeat` started 0, 0 and 1 ms after `stinger.defeat.k4`. The countdown with the real switch on:
   - three started at 2045 ms, "3" shown at 2048;
   - two at 2747, "2" at 2749;
   - one at 3440, "1" at 3442;
   - fight at 4140, "0" at 4143.
6. **The doc comment: fixed.** `stingerLine` now sits above the turret comment, and `TURRET_SOURCE_BASE` has its
   comment again.

### The rulings

- **7, the swing patch: applied.** The diff against the merge-base changes the seven `sfx` values exactly as in
  `p7-swing-families.md` (`swing_energy` ×5, `swing_servo` ×2), the `cards.test.ts` and `raw.test.ts` rows (the frozen
  fixture is kept through `FIXTURE_SFX`) and one A13 row in DESIGN. No file under `tests/fixtures`, no golden and no
  counter file changed, and the content, sim and integrity suites pass. The DESIGN A14.2 cells are filed as
  `docs/requests/audio-announcer-design-a14-swing.md`.
- **8, one voice: done.** `holdAnnouncer(line)` is new in the service. The narration's eager part holds "victory" from
  the start of a battle that may be the first win until its Result is left. Its condition, `firstVictoryAhead`
  (`wins === 0`, flag unset, narrator not off), matches the Result's moment test (`wins === 1` after the win). It holds
  "legendary" through a show whose new Legendary is the player's first (`firstLegendaryDue` follows the director's
  condition). Tested, and the mutation above shows it. In the build, a fresh profile's battle loaded only three, two,
  one, fight and defeat: "victory" is held, and "legendary" is not a battle line.
- **10, the tutorial is silent and the warm-up skips "legendary": done.** A tutorial battle warms nothing and holds
  `BATTLE_LINES` until the next battle starts. A battle warms `BATTLE_LINES`, and the capsule show warms "legendary"
  alone. Both are tested, and the mutation above covers the tutorial.

### Live behaviour with the switch off

Unchanged. Over a whole autopilot Quick Battle to the Result, the merge-base build and the branch build with the
switch off requested the same 302 paths (hashes normalised; `diff` empty). The e2e "switch off" test passes: no line
fetched or said.

### Scope

None of P1's files changed, nor `tools/audio/voice/**`, `voice.gen.ts`, `app/battle.ts`, `signatureFeel*`, fixtures,
goldens or counter files. `battleView.ts` keeps its one `musicCue` hunk. `docs/decisions.md` is append-only (0 removed
lines). Files outside the brief's list that a ruling made necessary:
- `src/content/test/cards.test.ts` and `src/content/raw/raw.test.ts` (ruling 7 names them);
- one A13 row in `docs/DESIGN.md`, part of the patch ruling 7 says to apply;
- `src/app/narration/{index,director,moments}.ts` (ruling 8). The change is small: `firstLegendaryEver` moves to
  `moments.ts` and `director.ts` re-exports it, plus two holds. It is declared in the report.

### Notes (no builder action)

1. **"Legendary!" stays silent until `docs/requests/audio-announcer-services-locale.md` lands.** This is a direct result
   of failing closed: the capsule show names no language. In the switch-on build, `announcerOn('legendary')` is false
   even in English after the capsule cue. Land that one line in `src/app/services.ts` before `ANNOUNCER_LIVE` goes
   on, or the third hook never speaks. The other two hooks are fine.
2. **Two more requests wait for other owners:** `audio-announcer-board-kick-id.md` must be settled in DESIGN before the
   AUDIO-3 run, and `audio-announcer-design-a14-swing.md` is DESIGN hygiene.
3. **The orchestrator should acknowledge** the three files outside the listed paths: the DESIGN A13 row and the
   narration files (whose owner is queue item 39's).
4. **Victory not measured in a build.** The autopilot lost every run, so "Victory!" on its stinger is covered by the unit
   tests (sequenced and file stingers) and the e2e's either-outcome check, not by my builds.
5. **Nobody has listened yet.** The owner's listen check (report, notes 1, 2 and 5) is still to come.
