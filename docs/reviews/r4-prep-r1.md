FIX 505a136b

# R4-PREP, review round 1 (cloud reviewer, 2027-01-01)

**Summary.** The live game does not move at 0, no assertion was weakened, and all gates are green. Followed literally, the checklist leads to a switched-on game that builds and plays well: matches 1 and 2 are won in Chromium, and every test that fails is in a file the checklist names. It needs one more push because step 5 has the switch-on commit record wrong values. After the switch-on, "drop 0" silently compiles with drop 1's counter matrix under drop 0's content hash. Eleven recorded matches move for that reason alone, and the checklist says to overwrite them. The cure is a file copy, one line of code and some checklist text.

Nothing here harms the live game. Findings 1 and 2 should be in before the merge, because the checklist is this package's product. The rest can follow any time before R4.

## Findings

### 1. Drop 0 loses its own counter matrix at the switch-on, without a word (blocks the merge)

- **Where:** PLAN 9 R4 step 4 ("Optional, to keep drop 0 measurable"), step 5 (the recorded live matches); `src/content/drops.ts` `counterFileFor`, last lines.
- **What:** With drop 1 live and no `counters.sig0.json`, `contentFor({ signatures: 0 })` uses the live matrix, which is then drop 1's. The bots read the matrix, and the content hash (`ae96420f`) does not cover it. So every "before the drop" match is one that no released game ever played, under the right hash and with no warning.
- **Proof:** On the switched tree, 10 matches in `src/ai/test/signatures.live.test.ts` and the drop-0 row of `signatures3.identity.test.ts` fail. Both files already play `contentFor({ signatures: 0 })`. With `counters.sig0.json` generated and registered, all 11 pass on their **old** pins. Step 5's reason, "drop 0's Future match now plays drop 1", is therefore wrong, and re-pinning would replace good evidence with wrong numbers.
- **Also affected:** `referenceContent(1)`, the tools' "before the drop". The assignment (item 1) asked for that to stay measurable by name.
- **Fix:**
  1. Commit `src/content/generated/counters.sig0.json` now and register it as `0:` in `SIGNATURE_COUNTERS`. Its matrix is identical to today's `counters.json`; I compared a fresh `--signatures 0` run cell for cell. At 0 nothing reads it.
  2. Make `counterFileFor` throw for `drop < LIVE_SIGNATURE_DROP` with no registered file, naming the command that writes it.
  3. In step 4, drop "Optional" and add `--signatures 0` to the regenerate and `--check` lines. After 11.0.0 only its input hash changes.
  4. In step 5, remove the 10 matches and the identity row from the pins that move.

### 2. Step 5: four pins cannot "take the new value the failing test prints" (blocks the merge)

- **Where:** PLAN 9 R4 step 5.
- **What:** These compare object identity and need an edited assertion. The checklist does not say which edit:
  - `signatures.test.ts`, "compiles the live content from the live tables themselves": expects `live.raw` to be `raw`.
  - `signatures.test.ts`, "contentFor the live drop is `content` itself": also expects drop 0 to be `content`.
  - `merge15.test.ts`, "keeps the live game on eight ages": expects drop 0 to be the live content, twice.
  - `signatures.live.test.ts`, the fuzz case: expects its config's content to be drop 0's.
- **Fix:** Make the first three hold at 0 and at 1 now, as kind 3 was meant to:
  - Compare with `live.raw` and `live.meta` by `toEqual`, and compile from `live.raw`.
  - Delete the `{ signatures: 0 }` line; the `LIVE_SIGNATURE_DROP` line below it stays.
  - Use `{ signatures: LIVE_SIGNATURE_DROP }` in merge15.
  - Give the fuzz case drop 0's content by name. With finding 1 fixed its pins should hold too (not run).

  I made the edits to the first two files on the switched tree and both passed. In `signatures.drop3.test.ts`, `PINS[0]` should be compared with `contentFor({ signatures: 0 })`, so that drop 0's hash stays pinned.

### 3. Steps 6 and 7 contradict each other (does not block)

- **What:** Step 7 wants `npx vitest run` before the commit, but step 6 leaves `src/ai/test/paths.test.ts` and `tools/test/lead.test.ts` red for "their owners" to read, with no action. The commit would turn CI red on `main`. Step 6 also says "raise the budget" in `modesReplay.test.ts` without a number.
- **Fix:** Have both owners read them before R4, or build drop 0 by name in those two tests (both prototypes are off), with a note that drop 1 still has to be read. For `modesReplay.test.ts` write the number: `fastForward(20 * 60 * 20)` passes, 12 minutes does not.

### 4. Much of the pinning is wider than needed: 1,001 tests stop reading the live game (does not block; do it before R4)

- **Where:** the 30 test files with a file-level `const content` (or `live`) `= contentFor({ signatures: 0 })`.
- **What:** On the switched tree I pointed those constants at drop 1. Of 1,073 tests, 1,001 passed unchanged and 72 needed drop 0. So 1,001 tests that could check the live game will check the old one instead.
- **What still guards the live game:** I planted eight faults in the switched tree, and all were caught. Content, integrity, audio and visual tests caught a wrong visual id, a wrong sound id, a missing keyword text, the Legion released without its manifest entry, a card held back by mistake, changed damage and changed pack speed. An unknown effect id in the event mapper was caught by drop 1's own render tests.
- **The holes that remain:**
  - `src/render/test/realSim.test.ts`: the only test that plays a whole match through the view and checks every effect, projectile, sound and cue against the DESIGN lists. On drop 1 it stops at `fx.stagger_daze`, which is missing from `A14_EFFECT_IDS` (`designIds.ts`).
  - `src/app/test/matchSetup.test.ts`: 19 of 20 tests hold on drop 1, yet the setups of matches 1 and 2, bot plans and bot forts are checked on drop 0 alone.
  - `src/content/test/forts.test.ts`: the static trap budget. Bronze reads 73% on drop 1 (pinned 74, band 60-120), so Bronze is inside, but the test stopped there and nothing will check the later ages on drop 1.
  - `src/sim/test/realContent.test.ts` (Full War on the live content) and `eventMapper.test.ts` (63 of 64 hold).
- **Fix:** In those five files run the block for drop 0 and for the live drop (`describe.each`, one entry while they are the same), and pin drop 0 only in the tests that need it. Add `fx.stagger_daze` to the id list.

### 5. "Drop 2's tests cover the same tools" is only partly true (does not block)

- **Where:** the 13 `it.runIf(DROP1_ABOVE_LIVE)` tests in 6 files.
- **What:** Skipping is right for the `counters.sig1.json` tests and the summons duel. For the tools in `signatures.switch.test.ts`, four things lose their check while drop 2 still uses them: the report's drop name and hash, `--live-rows`, the `live` variant playing exactly as the live game, and worker threads inheriting the drop. `signatures.formations.test.ts` does not replace the last one, because `setSignatureDrop(1)` clears the env once drop 1 is live. In `sigSwitch.test.ts` the unmerged `?sig=` preview also loses its test.
- **Fix:** Use `const ABOVE = LIVE_SIGNATURE_DROP + 1` in those tests instead of skipping. Only the card-specific lines (Woolly Rhino, Minotaur, Legion) need a drop-2 card.

### 6. The gate report calls the live drop's fresh matrix stale (does not block)

- **Where:** `tools/signatures/report.ts` `matrixFreshness`.
- **What:** After the switch-on, drop 1 reads `counters.json` (`f6de970e`), but the function expects `sig1-f6de970e`, so it returns `stale: true` for a file `--check` calls up to date.
- **Fix:** Leave out the `sig<n>-` prefix when `drop === LIVE_SIGNATURE_DROP`, as `tools/counters.ts` does, and test it at the live drop.

### 7. Two matrices are stale already, so regenerating them is not a version bump (does not block)

- **Where:** step 4, `counters.m15.sig2.json` and `counters.shogun.sig2.json`.
- **What:** `--check` fails on both on today's tree at 10.1.0. Regenerating moves 360 and 412 cells, by up to 39 points (the Corsair most). `counters.sig2.json` moves no cell. The switch-on commit would carry an unrelated change to the merged builds' bots.
- **Fix:** Regenerate both in a commit of their own before R4, and say so in step 4.

### 8. Smaller points in the checklist (do not block)

- **Order:** step 8's first half must run before step 2, but stands six steps later. Move it into step 1.
- **Step 8's expected difference is incomplete:** `title`, `params.signatures` and `params.cardFormat` differ too. All results match.
- **Step 8's Crossbowman row tests nothing:** a Medieval card in `w1.stone` reads 0.0 [0.0, 0.0]. Use a Medieval format or drop the card.
- **Time:** step 4 gives 2.5 minutes for one matrix. All four took 14.5 minutes side by side on 4 cores.
- **`npm run test:e2e` has 688 Chromium tests.** Say whether all are needed, or name the specs.
- **The report's count:** it says 30 failures in 14 files; I get 29 in 13. Every file is named in the checklist.

## The rehearsal

Throwaway worktree of 505a136b, steps as written.

| Step | Result |
|---|---|
| 1 Start from green | OK. `npm ci`, typecheck, lint and vitest (12,118 passed, 3 skipped) |
| 2 Constants | OK. Content `d4973043` live, `ae96420f` for drop 0 |
| 3 Version | OK |
| 4 Generated files | Commands work and all four `--check` pass. New `counters.json` equals `counters.sig1.json` cell for cell. Golden test: 27 passed. Findings 1 and 7 |
| 5 Pins | 25 failures in 9 files, all named. 21 took the printed value, 4 cannot (finding 2), and 11 of the 21 should not move (finding 1) |
| 6 Four readings | 4 failures, as named. `modesReplay` passes at 20 minutes; `evolveReady` is 63 ticks late (limit 60); `paths` and `lead` stay red (finding 3) |
| 7 Checks | Typecheck, lint and build pass. Vitest cannot be green as written. e2e: onboarding, boot and determinism, 8 of 8 passed; the full suite was stopped as too slow here |
| 8 Smoke table | Results identical; finding 8 on the wording |
| 9 Browser | Matches 1 and 2 played at 844 x 390, both won; see below |
| 10 Docs | Read only. The text is clear; nothing written |

**In the browser with drop 1 on** (real time, the dev autopilot playing):
- **Match 1** is won in 2:22. Seven prompts showed, in order: kills earn gold, Pebbler, Rock Thrower, Evolve, Arrow Storm, Charge, Future. The first prompt was gone before my first reading. "Spear Hunters beat Heavies" did not show; this autopilot misses it on drop 0 too, because it builds the turret the moment the gold lands. At a tap every 0.7 to 1.5 s it shows on both drops.
- **Match 2** is won in 6:44. Stagger, Momentum and Cover each get their caption.
- **Unexplained on screen:** nothing that stays so. In match 1 the daze stars and the shield glyph appear without words by design. The Stagger caption is carried over and shows 7 s into match 2, with a Bonker in view but no fight yet, which is a little early.
- **Probably my script:** the Home power's info panel stayed open through match 2, most likely because the mouse rested on the button after the tap on Battle. I did not repeat it without a mouse.
- **Older, not from this package:** "Their turret shreds melee. Try Pebblers." points at the Longbowman in the Medieval Age.

## The tutorial: accept the new times

Put the measured times in `MATCH1_TIMING`; do not tune match 1. I played it headless at eight tapping speeds on both drops (six shown). The player won every time.

| A tap every | Drop 0 ends | Reaches the Future | Drop 1 ends | Reaches the Future |
|---|---|---|---|---|
| 0.5 s | 2:08 | yes | 2:15 | yes |
| 1 s | 2:04 | yes | 2:20 | yes |
| 1.5 s | 2:08 | yes | 2:22 | yes |
| 2.5 s | 1:57 | **no** | 2:14 | yes |
| 4 s | 2:00 | **no** | 2:19 | yes |
| 6 s | 2:35 | no | 2:46 | no |

- **Ordinary players gain by it.** Today someone who taps every 2.5 to 4 s topples Grogg before the last age and never sees "From clubs to lasers!", the payoff of the first match. With drop 1 they do.
- **The opening does not slow down.** The first kill comes 0.5 to 1 s later, and Medieval at most 4 s later. The extra time falls in the middle ages, where something new keeps arriving.
- **It is still short:** 2:22 against A8's own target of 3:00.
- **What to watch:** Gunpowder comes 9 s later at the pinned pace, and the two stretches without a prompt grow (1:04 to 1:32, then 1:38 to 2:17). If real players go quiet there, move one hint; do not change the numbers.

## Checked and fine

- **No weakened assertion** in the 42 changed test and fixture files. The reworded ones (`signatures2`, `mint`, `release`, `levelMarksAges`) still test what they name. The `release.test.ts` skip now waits for the Cosmic wave, which is what its save holds.
- **The live game at 0:** content hashes for live, drops 0-3, merge, Samurai and Mint match `origin/main-ipy06f` (5470b553), as does `SIM_VERSION` 10.1.0. The goldens pass. The 30 matches (short, standard, full; seeds 1-5; live and `--signatures 1`) are identical, final hashes included.
- **Fixtures:** `pausedWave.ts` lists only new units of live drops that are held back, and re-arms when the Legion is released. `allReleased.ts` opens the live tables and keeps a drop-0 twin.
- **Code:** `mintContentFor`'s live default, `report.ts`'s base tables and `referenceContent` are right and minimal. `counterFileFor` is right when the file exists (finding 1).
- **Gates on 505a136b:** typecheck, lint, vitest (632 files) and build pass.

## Not checked

- The full e2e suite, WebKit, and 1280 x 720 by hand.
- The rest of step 9: card detail chips and lines, the Stone L2 tip, the Legion missing from tray, Collection and capsule, sounds by ear, and a replay saved before the deploy.
- A complete vitest run after the re-pins; I re-ran eight of the changed files (141 tests passed). `signatures.live.test.ts` and `signatures3.identity.test.ts` were re-run with drop 0's own matrix instead.
- Matches played by a person; both browser matches used the autopilot.
