# LEVEL-STEP (item 58 phase B part 8a): the level step's call sites, behind DEPTH_B_LIVE

Branch `level-step`, from main-ipy06f f3e0b07c (merged again 2027-01-01). Everything is behind `DEPTH_B_LIVE` (off);
live play is unchanged.

## What is done
- `src/meta/matchmaking.ts`: request section 1. With the switch on, `ladderOpponent` picks tier and level together
  (`pickTierAndLevel`, the arena's tier range and bot level, the plan average over the war's ages); the level goes to
  the labelled General, the Commander and the found player (`recruit`), replacing the ±1 roll, which still draws. The
  Warden keeps his tier and level; warm-up still drops the tier.
- `src/meta/rewards.ts`: request section 2 (MMR against the opponent's shown rating).
- VS: the found player's level line names a lift above the arena ("Average level 5.9 · 2 above the arena"); a labelled
  AI keeps item 61's line, which already names its gap. Why not the "Cards Lv +n" pill: `docs/decisions.md`.
- Settings › About: the level step's line. Strings in `src/i18n/ui.en.json` (3 new keys).
- `src/ui/screens/fixtures/matches.ts`: the fix55 fixture levels (the gallery reads "Average level 3.9").
- `mmr.ts`, `onlinePlayer.ts` and the contracts needed no change (`SpecParts.level` already existed).

## Tests
- `src/meta/test/levelStepOff.test.ts` (switch off): 1,000 seeded Ladder calls, the MMR after each result, 500 picks of
  the other modes; fingerprints taken before the change (verified by running the test with the old matchmaking and
  rewards stashed).
- `src/meta/test/levelStepOn.test.ts` (meta loaded with the switch mocked off and on): bot within ±2 of the arena and
  in L1-`maxLevel` (all lifts −2..+2 occur), tier and level equal `pickTierAndLevel`, labelled cards at the level and
  found players' within ±1, same opponent and plan whenever the tier is the same (seeded stream kept), lift up for a
  player two levels above and down for one two below, never above L10 from arenas at L9/L10, Warden fixed, other modes
  equal the switch-off fingerprint, MMR equals `updateMmrVsRating`.
- `src/ui/screens/vs/levelStep.test.tsx`: the line function; VS and About with the switch off and mocked on.
- `tools/test/depthB.test.ts`: the game's `opponentRating` equals the rating model's shown rating within 1 point; the
  call sites exist once each and only behind the switch; the skill tier stays off the anchors.
- `src/ui/screens/vs/levelStepOn.test.tsx`: VS and About with the switch mocked on. Its own file because the test
  setup (`tests/setup/lazyPacks.ts`) loads the UI before a hoisted `vi.mock` applies, and swapping the mock mid-file
  (off, then on) was flaky under a loaded full run (the VS saw the switch off once); now the modules are reset once
  and loaded under the mock, stress-run 4 times beside a parallel sim suite without a failure.
- typecheck, lint, `npm run build` and the whole vitest suite pass (635 files, 12,138 tests, 2027-01-01). An earlier
  full run under load failed two timing budgets outside this package (`src/audio/test/prerender.test.ts` 300 ms,
  `src/sim/test/perf.test.ts`); they passed in the final run.

## Screenshots (switch on by a local edit, not committed; a local dev variant with a found player at L6 in Arena 4)
`docs/reports/cloud-level-step/`: on at 844x340 and 1280x720, the switch off at 844x390 (no gap), Settings on at
844x390. At every size (844x390, 844x340, 1280x720) the line stays on one line (24/30 px high); the found player's card
widens from 149 to 247 px on phones and stays inside its half, clear of the VS shield.

## Not done / for the orchestrator
- DEPTH-B-RECHECK's block "final anchors and levelPoints" is not yet in docs/reports/cloud-depth-b-recheck.md
  (origin/depth-b-recheck, checked 2027-01-01), so `src/content/levelStep.ts` is unchanged, as the feedback file says.
  The tests read `LEVEL_STEP_LADDER` and hold no anchor values, so the refit is a data change only.
- Owner-preview proposal (not built): `DEPTH_B_LIVE` is a core constant with no URL flag. A `?depthB=1` preview would
  need the switch read from a seam the sim, AI, content and meta can all import without DOM access, e.g. the build's
  owner-preview mode (`vite.config.ts` already has `ownerPreview`) defining `import.meta.env` at build time so the
  preview build at `/ageborn/preview/` ships with the switch on. That keeps determinism (a build constant, not a
  runtime flag) and the live build untouched.
- The criterion 3 re-run belongs to the rating package after the SIM 10.1.0 refit (critic).


## Round 1 (FIX, 2027-01-01)
1. **Gap clear of the VS emblem.** The found player's pill is two spans; where the half is narrow (width < 1,000 px
   or height < 480 px) "2 above the arena" takes a second line in gold and the separator hides; `max-width: 100%`
   keeps the pill in its half. New `tests/e2e/level-step-vs.spec.ts` (chromium, 4 passed) measures >= 8 px clearance
   and the pill inside the screen at 667x375, 844x340, 844x390 and 1280x720 with "Average level 10.0". The switch is
   a build constant, so the spec gives the real pill the markup `FoundLevel` renders with the switch on;
   `levelStepOn.test.tsx` checks that markup. Pictures: `cloud-level-step/r1-gap-667x375.jpg`, `r1-gap-844x390.jpg`.
2. **Nit 1:** `levelStepOn.test.ts` checks that `opponentRating` at the result equals `pickTierAndLevel(...).shown` within
   1 point for every non-warm-up pick (over 500 of the 1,000).
3. **Nits 2 and 3:** one decisions entry, no code.
- Note for the switch-on: with the gap on its own line the found player's VS card gains one text line on phones when
  lifted; `tests/e2e/simple-vs.spec.ts` counts lines with the switch off only.
- The pooled ladder numbers (DEPTH-B-RECHECK) stay for push 2, after that package has merged.


## Push 2 (2027-01-01): the pooled ladder table
- The pooled numbers are in: `src/content/levelStep.ts` takes DEPTH-B-RECHECK's block ("The block for LEVEL-STEP",
  docs/reports/cloud-depth-b-recheck.md, seeds 1 and 10001 pooled on SIM 10.1.0) with its comments: anchors
  [550, 631, 683, 996, 1094, 1300, 1342, 1429, 1436, 1440, 1453], levelPoints [150 ×5, 130 ×2, 140 ×4]. `range` 2,
  `liftCost` 30, `aim` 70 and `levelStepBp` stay; the header notes the refit. Data only, behind `DEPTH_B_LIVE` (off).
- No test of mine read the old table by value; `vitest src/meta src/content src/ui/screens/vs tests/integrity
  tools/test/depthB.test.ts` passes (1,818 tests), and the switch-off fingerprints hold (the table is not read off).

READY FOR REVIEW 0f6a25d7
