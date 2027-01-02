# DROP2-SWITCH-PREP: drop 2's switch-on, rehearsed

Cloud builder DROP1-RECHECK, branch `drop1-recheck` (restarted from `origin/main-ipy06f` 511548c7e), 2027-01-02. Brief:
`docs/briefs/drop2-switch-prep.md`. Nothing goes live here: the switch stays off on the branch, and the live content
hash stays `ae96420f`.

## Verdict

Drop 2 can be switched on with the steps now in PLAN-2 section 9. Drop 1's steps (PLAN 9 R4) still work as written. The
rehearsal found 26 vitest and 19 Chromium e2e failures with drops 1 and 2 on. 14 are pins that move as they should
(PLAN-2 section 9, step 5). The other 12 vitest failures and all 19 e2e failures were tests that assumed an older drop,
plus one tool fault. All are fixed on the branch and pass with the switch off and on. Two things to read before the day:
the Gunpowder lane row with the Heavy side a level up sits on its bar (below), and the rule chips on the Card detail
are now counted apart from item 61's control cap, a choice the lead should confirm (below).

## What I did

1. **Drop 1's steps as written**, in a scratch worktree of 511548c7e (`/home/user/d1rc-wt/r4`, never pushed): step 1's
   checks (all matrices fresh), the constants, SIM 11.0.0, the five matrices regenerated (about 16 minutes), the checks
   again, typecheck, lint, the whole vitest suite. Typecheck and lint were clean. Vitest: 12,570 tests, 15 failed. 14
   are step 5's listed pins (`upgradePaths.test.ts` now prints `060c4023`). The 15th, `signaturePolish.test.ts`, read
   the live content as drop 0. It is fixed (it names drop 0), and PLAN 9 R4 step 5 says so.
2. **Drop 2 on top**: `LIVE_SIGNATURE_DROP` 2, `LIVE_OVERLAYS = [drop1, drop2]`, SIM 11.1.0, the matrices for `""`,
   `--signatures 0`, `--signatures 1`, `--merge15 --signatures 2` and `--shogun --signatures 2` regenerated (about 18
   minutes), all `--check` clean. Then typecheck (0), lint (0), the whole vitest suite (26 failures), the build (0) and
   the whole Chromium e2e suite (808 run, 17 skipped, 19 failed, 41 minutes). Goldens kept their play at 11.1.0, so the
   minor version step holds.
3. **Sorted and fixed** every failure (the table below). The fixes were checked on the switched worktree (the changed
   files pass with drop 2 on) and on the branch (they pass with the switch off).
4. **Played the switched build** at 844 × 390 and 1280 × 720 (below).
5. **Wrote drop 2's switch-on as numbered steps** in PLAN-2 section 9, and a pointer in row 8.
6. **Read Gunpowder's and Industrial's lane rows** on drop 2 before the switch, as the day's reference.

## The failures, sorted

(a) a pin or recording that moves as it should, (b) a test that assumed an older drop, (c) a real fault.

| Test | Kind | What | Done |
|---|---|---|---|
| `signatures.test.ts` (3), `merge15.test.ts`, `shogun.test.ts` | a | the live hash → `effad0e1`, the constant → 2 | PLAN-2 9 step 5 |
| `upgradePaths.test.ts` | a | default overlay hash → `a0f43f93` | step 5 |
| `ui3Inert.test.ts` (2), `signatures3.hash.test.ts` (2) | a | live match recordings | step 5 |
| `levelStepOff.test.ts` (2), `levelStepOn.test.ts` | a | opponents picked on live content | step 5 |
| `boardRules.test.ts` | a | new pin `effad0e1.11.1.0.b2` | step 5 |
| `signaturePolish.test.ts` (2) | b | read live content as drop 0 | names drop 0 |
| `drop2Fix.test.ts` | b | "the live Voltigeurs never move": drop 2 gives them Backstep | drop 0's Voltigeurs |
| `a17.test.ts` (the Sapper) | b | drop 2's Sapper tunnels | drop 0's Sapper |
| `targeting.test.ts` (the reviewer's trace) | b | the drops change the Cuirassier and the Footman | drop 0's pair |
| `signatures.drop2.schema.test.ts` | b | "live content carries none of drop 2's fields" | drop 1 carries none; live carries them once drop 2 is live |
| `signatures.drop2.test.ts` | b | drop 2's matrix prefix `sig2-` | no prefix once drop 2 is live |
| `tools/test/proxies.test.ts` (shield ball) | b | the Highlander's Shield Wall becomes Frenzy, so Gunpowder has no Shield Wall Common | the test names that age |
| `mint.switch.test.ts` | b | `--mint` is off for merged drops, and drop 3 (the drop above 2) is always merged | plays the Mint on an unmerged drop |
| `signatures.switch.test.ts` (2) | b | the same: drop 3's card and its merged title | a drop-3 card (Sticky Bomber), title may go on |
| `signatures.report.test.ts` (matrix freshness) | c | `matrixFreshness` threw for a merged drop ("drop 3's Future patches need merged rows"), so the gate table of drop 3, or of any `--merge15` run, crashed | `tools/signatures/report.ts` reads the merged tables and the `m15-`/`shogun-` file; test covers drop 3 and a merged drop 2 |
| e2e `ui-budget.spec.ts` (16: card-pikeman, card-bonker, card-mammoth, card-locked × 4 sizes) | b | the keyword and formation chips are 28 px pills; the check measured the pill, not its 48 px `::before` target | allow-list entry with the reason |
| e2e `simple-army.spec.ts` (2) | b, with a choice | the Card detail's rule chips pushed it over item 61's cap (5-6 against 4) | rule chips counted apart, at most 2 (decisions.md) |
| e2e `album-place.spec.ts` (844 × 390) | b | the fixed 1,400 px scroll left no whole row in view once the rows changed height | brings the next row to 130 px first |

The e2e failures come from drop 1's chips (Stagger and Phalanx on the Bonker, Stone and Medieval cards), so drop 1's
day would very likely have hit them in CI too. That is inferred, not run on drop 1 alone. PLAN 9 R4 step 5 now says so.

**The control cap (a choice for the lead).** With a live drop the Card detail shows up to two rule chips (a keyword, a
formation) beside Back, Craft, Upgrade and More stats. I treated them as part of the card's text, one tap to a rule, and
capped them on their own. If item 61's cap should include them, the Card detail needs a layout change, not a test change.

**Also found while fixing.** PLAN 9 R4 step 4 planned to delete `counters.sig1.json` after drop 1's switch-on. That would
break drop 2's switch-on: once drop 2 is live, drop 1 is below the live drop and `counterFileFor` throws without its
file. Step 4 now says not to, PLAN-2 row 8's removal of `counters.sig2.json` is replaced the same way, and
`docs/decisions.md` records it.

## The rows to read on the day

Lane rows (`laneRows.ts`, block 60001, 250 seeds, drop 2 on today's tree, content `effad0e1`):

| Age | Anti-heavy vs Heavy, equal (≥ 70%) | Heavy one level up (≥ 70%) | mono Heavy vs tier VII (≤ 35%) |
|---|---|---|---|
| Gunpowder | 71.8% [66.3, 77.3] | **69.6% [63.9, 75.3]** | 3.8% |
| Industrial | 100% | 100% | 0.4% |

Gunpowder's level-up row sits on its bar. Read it at 500 seeds on the day (PLAN-2 section 9, step 9). If it stays under
70%, it is the lead's call before the switch. The other six ages are not changed by drop 2's overlay; step 9 reads all
eight on the switched content anyway.

## Played on the switched build (drops 1 and 2 on)

Screenshots are in `reports/d2sp/play/` on the scratch tree, not committed. What I played, with `?dev=1` and the dev
autopilot at both sizes:

- **A fresh save, matches 1 to 3:** all three won, with no console errors, no raw string keys and no broken images.
- **A maxed save** (`?tester=1`, Everything unlocked):
  - Standard War reached Gunpowder and Industrial at both sizes (a win at 844 × 390, a loss at 1280 × 720, which is
    fine).
  - War Path Gunpowder L2 was won at both sizes. Its sheet shows drop 2's Firing Line tip.
  - War Path Gunpowder L8 (Ada & Ivo, no Economy research) was won at both sizes. The battle shows drop 2's keyword
    caption (Momentum) in Gunpowder.
  - Album: Gunpowder and Industrial show every card's keyword chip.
  - Card details for twelve Gunpowder and Industrial cards: each shows its chips (Frenzy, Backstep, Hook, Firing Line
    with Square, Tunnel, Shatter, Squad, Stagger with Phalanx, Momentum with Wedge, Cover with Shield Wall · Phalanx),
    its sig text and its Strong and Weak lines.
  - Powder Monkey and Dispatch Rider keep today's text under their Raider chip.
  - No raw keys and no console errors.
- **Not checked:** sound (the run was headless) and art fallbacks, beyond no console error and no broken image. The
  visual manifest tests in the vitest suite cover the drops' visuals.

## The switch off

The branch keeps `LIVE_SIGNATURE_DROP` 0 and SIM 10.1.0. No content data changed: the diff touches tests, one tool
(`tools/signatures/report.ts`), e2e specs and docs. The final run at 0 is below. It includes `signatures.test.ts`,
which holds the live hash at `ae96420f`.

The final run on the branch, with the switch off and after every fix:

- `npm run typecheck`: 0
- `npm run lint`: 0
- `npx vitest run`: 12,464 tests, 0 failed, 3 skipped
- `npm run build`: 0
- The three changed e2e specs (`ui-budget`, `simple-army`, `album-place`, Chromium): 359 passed

The changed vitest and e2e files also passed on the switched worktree with drop 2 on: 8 vitest files, 206 tests; the
two drop-2 content tests, 34 tests; the three e2e specs, 359. I did not rerun the whole suites with the switch on
after the fixes: the brief allows two full runs, and those were stage B and this one.

## Files

- `src/render/test/signaturePolish.test.ts`, `src/render/test/drop2Fix.test.ts` (tests only in `src/render`)
- `src/sim/test/a17.test.ts`, `src/sim/test/targeting.test.ts`
- `src/content/test/signatures.drop2.schema.test.ts`, `src/content/test/signatures.drop2.test.ts`
- `tools/signatures/report.ts`, `tools/test/{mint.switch,proxies,signatures.report,signatures.switch}.test.ts`
- `tests/e2e/{ui-budget,simple-army,album-place}.spec.ts`
- `docs/signatures/PLAN-2.md` (section 9, row 8), `docs/signatures/PLAN.md` (R4 steps 4 and 5), `docs/decisions.md`
- No change to `tools/sim-cli.ts`, `package.json`, the lockfile or `src/ui/hud`.

READY FOR REVIEW 8a38aad25
