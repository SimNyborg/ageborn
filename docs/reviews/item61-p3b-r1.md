## Item 61 P3B round 1 (74de10c1): PASS

Reviewer: cloud reviewer REV-I61-p3b, 2026-12-28. Branch `origin/item61-p3b` at 74de10c1, compared with its merge-base
with `origin/main-ipy06f` (9df6805). The branch also merges cleanly onto the current `main-ipy06f` (cb45edb).

The Result now asks "what next?" once. Watch replay is off the bar in every mode (Profile › Last matches is its home),
a Result with a capsule shows Open capsule, Next battle and Home, a War Path win shows only Continue, and every summary
chip carries a word ("+20 Amber", "Quest 2/3", "Clay Capsule 1/2", "Star 2"). Next battle stays one tap from every
Ladder, Quick, Skirmish and Ranked Result, win or loss, and the Result to next VS is no slower. The capsule extras land:
the Odds chip and Skip have 44 px hit areas with no visible change, and the summary's NEW tag reaches 4.8:1. The tilt
card's merge of its Warm-up match into the bar is a real improvement: on a phone the old card sat half below the fold
with its buttons cut off, and now it scrolls into view with one clear Watch. All targets are met, the gates and e2e are
green, and the tests bite. Only nits remain.

## Targets

Chrome counts with `tests/e2e/controls.ts`, settled (rewards landed, victory moment over), production builds.

| Target | Baseline | Measured (phone 844x390 / desk 1280x720) |
|---|---|---|
| Result with a capsule, action bar (g-result-win-mid) | 4 (Watch replay, Next battle, Home, Open capsule) | **3 / 3** (Next battle, Home, Open capsule) |
| Result with a capsule, whole screen | 5 settled (6 in baseline.jsonl at 2.2 s, with Tap to skip) | 4 / 4 (+ Rewards toggle) |
| War Path win (g-result-warPath-mid) | 3 settled (4 phone / 3 desk in baseline.jsonl) | **2 / 2** (Rewards, Continue) |
| Ranked loss with a capsule (q-m30, real flow) | 5 | **4** |
| Ranked loss, no capsule | 4 | 3 / 3 |
| Tilt card (real flow, phone) | 4 counted, but the card's two buttons were below the fold | 4 (Rewards, Watch, Warm-up match, Home), all in view |
| Capsule show Odds chip / Skip | 46x22 / 75x40 (both under 44) | no control under 44 px |
| Summary NEW tag contrast | 2.85:1 | 4.8:1 (#cf3f17 on white) |
| No control on any Result under 44 px, nothing off-screen or overlapping | | none found at 844x390, 1280x720 and 667x375 (12 Result states) |

Flow, production builds, phone 844x390 with touch, `Math.random` fixed at 0 on both sides, run side by side:

| Path | Before | After |
|---|---|---|
| (a) Ranked Result with a capsule, Next battle, to VS | 1 tap, 4.50 s | 1 tap, 4.59 s |
| (b) the same, Open capsule, show (Skip), summary's Next battle, to VS | 3 taps, 12.4 s | 3 taps, 11.8 s |

The differences are noise (the matchmaking search dominates). Esc on the Result goes Home on both builds. The capsule
summary opened from a Result shows a quiet text "Home" and a gold "Next battle" on both builds; `src/capsule/summary.tsx`
is untouched, so the carry-over input gate (`pressInRun`) is as it was. Profile › Last matches lists the matches, a row
opens its replay, and the replay's Back returns to Profile.

## Checks run

- Scope: every changed file is P3b's (`src/ui/screens/result/**`, `src/app/ui/ResultScreen.tsx`,
  `src/ui/screens/model/result.ts`, `ui.result` strings, ui-plan 2.5 and 4.9), the two `src/capsule/capsule.module.css`
  extras, or a shared file the plan allows (one appended dev-gallery block, Result-only assertions in four shared unit
  tests, `modes.spec.ts`, a `decisions.md` entry, the report and shots). No rule, economy, save, sim or AI change.
  `determinism.spec.ts`, `memory.spec.ts` and `helpers.ts` never opened a replay from the Result (grep), so leaving
  them is right. `ui.result.replay` is reported unused and parked in the retired list, as the plan asks.
- `npm run typecheck`, `npm run lint`: clean. `npx vitest run src/ui src/app src/capsule tests/integrity`: 191 files,
  2142 passed, 2 skipped.
- Mutations (reverted): dropping Next battle from the capsule row fails 7 tests (U2 included); a bare number on the
  Amber chip fails the chip test; the summary path after a War Path loss leading Home fails its test.
- e2e (`tests/e2e/playwright.local.config.ts`, chromium, 1 worker, against a `vite preview` of 74de10c1): boot,
  simple-result, modes, flows (including "3. capsule 1 opens" and "3b"), onboarding, tester, controls and ui-budget:
  boot 5 passed; the rest 390 passed, 1 skipped (the flows skip the builder also saw), 0 failed (22.2 min). The project's Playwright wants Chromium 1194, so
  the run used `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`.
- Copy and AI tells (Part 8): the six new strings are sentence case, plain, and name the game's own currencies and
  capsules; nothing generic or decorative was added. The only new colour (the NEW tag's #cf3f17) replaces a hex in the same CSS rule; nothing visual moved into logic.

## Findings

No FIX items.

1. **Nit: two identical "Quest done" chips.** `SummaryChip` (`src/ui/screens/result/ResultScreen.tsx`, case `quest`)
   draws one chip per quest, so a match that finishes two quests shows "Quest done" twice side by side (gallery
   result-win). With words the duplicate reads like a bug, and on 844x390 and 667x375 the chip row wraps to two lines.
   Fix: in `SummaryRow`, merge finished quests into one chip with a new key `ui.result.chip.questsDone` "{n} quests
   done" when n > 1 (keep "Quest done" for one), or put the quest's short name in each chip.
2. **Nit: Try Easy disappears once the capsule is opened.** On a War Path loss with a capsule after 3 losses in a row,
   the bar shows Open capsule, Try Easy, Home, but the summary's gold button then says "Try again" at the old
   difficulty (`resultPathAfterCapsule` ignores `tryEasy`). The report documents the choice. Fix if the lead agrees:
   pass `tryEasy` into `resultPathAfterCapsule` and let the summary's primary read "Try Easy" in that case, with the
   AppRoot handler calling the same `tryEasy` run.
3. **Nit: the tilt card's scroll leaves half a reward row at the top.** `StopCard` scrolls with `block: 'nearest'`, so
   on a phone the Trophies row shows only its lower edge above the Starter Capsule row (real-flow shot). It is a
   scrolling column, so nothing is lost, but it looks cut. Fix: scroll the column so the card's bottom meets the
   column's bottom and snap to a whole row, or let the existing mask fade cover the top edge.
4. **Nit: a cross-component selector.** `result.css` hides `[data-testid='reward-clay'] .ui-clay__text`, reaching into
   `Meters.tsx`'s markup. Fine for now; ask the Meters owner for a `caption={false}` prop so a later rename cannot
   bring "Clay meter 2/2" back under "Clay Capsule 1/2".
5. **Nit: comment number.** `capsule.module.css` says the NEW tag gives "4.7:1"; it is 4.8:1 (the report says 4.8).
6. **For P3a or the lead, not P3b:** Watch replay moved from 1 tap to 3 (Home, Profile, a match row), as the plan
   decided. The rows end in a chevron and say nothing about a replay, so a player looking for one has to guess. A small
   play icon or the word "Replay" on the row (P3a's file) would make the new home findable.

## Images for the owner

Before (left) and after (right), phone 844x390:

- `docs/reviews/item61-p3b/result-win-capsule-844.png`: a win with a capsule; Watch replay gone, chips with words.
- `docs/reviews/item61-p3b/result-tilt-card-real-flow-844.png`: the tilt card in a real match; before, its buttons were
  cut off below the fold, after, one Watch in view and the bar's "Warm-up match".
- `docs/reviews/item61-p3b/capsule-summary-new-tag-844.png`: the summary from a Result, with the darker NEW tag.

Also: `result-warpath-win-844.png` and `capsule-show-odds-skip-844.png` in the same folder.
