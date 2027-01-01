# Feedback: item61-p5

## Round 1 (91d01eeb): FIX (five items)

Orchestrator, 2026-12-27. The local review follows in full. Fix the FIX items (keep the owner's 2026-10-07 "no caption" decision and DESIGN A15.3's "Full" wording on a full Sundial), take the cheap nits, push and end your report with a new READY FOR REVIEW line. Screenshot paths in the review point at the reviewer's machine; reproduce them with your own captures.


**Summary.** All chrome targets are met: Capsules tab 8 with at most 5 tiles and one Odds entry, Progress 11, Settings 4 panels (5 with the board). Nothing a player uses often got harder to reach, because Army still has the Album button. Gates and e2e are green: tsc and eslint exit 0, and every vitest and e2e failure was a timeout under load (load 22-40 on 4 cores) that passed on rerun. Five FIXes block a PASS. Two break the polish bar ("Show all" on phones, the armed Swap reflowing the row), two break DESIGN or owner rules (a full Sundial no longer says "Full", the quest caption reverses the 2026-10-07 decision), and one is a missing line in the report.

| Target | Base | After (phone / desk) | Result |
|---|---|---|---|
| Capsules tab chrome 8 | 9 / 9 | 8 / 8 (667: 8) | met |
| Shelf tiles incl. "+N" at most 5 | 5 / 6 | 5 / 5, all whole at 667-844 | met |
| Odds entries on the tab: 1 | 2 | 1 (stage "Odds") | met |
| Progress at most 11 (real tab shell) | 14 / 14 | 11 / 11 | met (at cap) |
| Progress with board: +1 | 8 / 9 | 6 / 6 (no tab bar) | met |
| Settings panels 4 (5 with board) | 5 / 6 | 4 / 5 | met |
| Settings first view at 844: reminder, Sound, start of Game | no | yes (Default speed ends y=243) | met; at 667 Game is below the fold |
| New controls under 44 px / text under 12 px | - | 0 / 0 | met |
| Forced dark: no recolour | - | 0 px diff | met |

### FIX
1. **"Show all" seems to add only one capsule on phones.** Where: Capsules shelf (`capsules.css` shelf row, shown-all state). Why: tiles are sized to exactly 5. After the tap, "+N" becomes one capsule tile and the rest sit off-screen right, with no partial tile and no scrollbar on touch (scrollWidth 903 against clientWidth 500 at 844). Fix: in the shown-all state, let the row wrap onto more lines, as desktop already does. This also fixes NIT 6.
2. **Arming Swap reflows the quest row.** Where: `home/parts.tsx:221-238`, `progress.css:81-88`. Why: the button grows from 88 to 150 px. At 844 the bar shrinks by about 45 %; at 667 the name wraps ("Win 2 / battles") and the bar shrinks to about 10 px. The plan says Swap arms "in place". Fix: keep the button's width fixed. Put "Swap?" on the button and "1 left today" on a small second line inside it (at least 12 px), so the row never reflows. Check it at 667x375.
3. **A full Sundial must say "Full".** Where: `SundialCard.tsx`. Why: DESIGN A15.3 (lines 2652 and 2676) lists "the copy says when a bank is full" as a safeguard for minors. Fix: at the cap, show "Full: your next 34 battles each bring a capsule, win or lose." (new key). Add a unit test for the full state. Note the A15.3 wording in the report's DESIGN edits.
4. **The quest caption reverses an owner decision.** Where: Progress Quests panel (`parts.tsx` QuestsPanel). Why: DESIGN A15.3 line 2639 (owner, 2026-10-07) keeps the queue rule behind a tap with "no caption under the list". The plan's own stance is to keep an owner decision wherever a cut would reverse one. The caption is also cryptic out of context. Fix: remove the caption and make the Quests panel title a button that shows the same rule as the toast (no extra chrome, so Progress stays at 11). Log it in `docs/decisions.md` and the report as a DESIGN line edit ("behind the panel title" instead of "the panel's i"). If the orchestrator wants the "i" back instead, Progress becomes 12 and needs a justified budget row.
5. **One unused key is not reported.** Where: `docs/reports/cloud-item61-p5.md` "Unused keys". Why: `warPath.ui.warPathStars` (`src/i18n/warpath.en.json:290`) lost its only reader with the Progress row, and `strings.test.ts` scans only `ui.en.json`. Fix: add it to the list.

### NIT
1. **Two behaviours have no unit test.** Hiding Edge scroll on touch (M5 survives) and the armed Swap lapsing (M6 survives the unit tests) are not tested. Add tests that stub `matchMedia` both ways and use fake timers for the 4 s lapse.
2. **The armed Swap ignores taps elsewhere.** It only lapses after 4 s or on leaving the screen. Disarm it on any outside tap.
3. **The Sundial time can be untrue.** "Next capsule at 5:00 PM" is not always right, because the Clay row below may bring one sooner. Use "Next Sundial capsule at 5:00 PM."
4. **Dead branch.** `SundialCard.tsx:65` (`sundialNone`) cannot be reached. Drop it and retire the key, or comment it as a guard.
5. **Raw colour.** `capsules.css:246` and `progress.css:87` use `rgb(255, 227, 154)`. Use `--ui-primary-light` (`theme.css:84`).
6. **The desktop shelf hides tiles it has room for.** At 1280 it caps at 5 and hides 2 behind "+2", with about 250 px empty below. Cap only where the row cannot wrap.
7. **Settings at 1280 pushes the graphics rows below the fold.** The merged Game column has 13 rows. Add a small "Graphics" text sub-heading at the ink rule. Consider moving the graphics rows to the Sound column.
8. **Settings at 667 drops to one column.** The breakpoint is 700 px. Lower it to about 640 px and confirm that 667x375 shows two columns.
9. **Swap's size and weight.** Swap is 44 px tall beside Claim's 48. Make it 48 and give it a tertiary style, so Claim stays the only emphasised action.
10. **The Album specs take a detour.** `album.spec.ts:51-53` and `album-jump-engines.spec.ts:116-118` reach the Album through Progress > Feats > Cards. Use `army-album`. P4 may touch the same lines, so expect a small conflict.
11. **The board shot shows nothing new.** `settings-board_after_phone.png` is byte-identical to `settings_after_phone.png`. Scroll to the Leaderboard panel before the shot.
12. **For the orchestrator.** `docs/design-history/item61/scripts/flow2.mjs:124` should click `odds-open-stage`, and the quest step should tap Swap twice.
13. **Older than this branch (own tickets, not P5).** Browser or Android back with a sheet open also leaves the screen (`src/ui/history.ts`; repro in `flows/backprobe.mjs`). Shelf tiles are 72 or 87 px tall. At 844 the Clay row sits partly under the tab bar.

### Before/after for the owner
- /tmp/claude-0/s/448263306536/scratchpad/rev7/i61-p5-1/shots/p5-capsules-tab_844_before-after.png
- /tmp/claude-0/s/448263306536/scratchpad/rev7/i61-p5-1/shots/p5-progress-tabshell-returning_844_before-after.png
- /tmp/claude-0/s/448263306536/scratchpad/rev7/i61-p5-1/shots/p5-settings-returning_844_before-after.png

## Round 2: PASS, merged

Orchestrator, 2026-12-28. The cloud review round 2 (branch rev-item61-p5, docs/reviews/item61-p5-r2.md) passed. Merged onto main-ipy06f (tsc clean; vitest src/ui, src/app, src/capsule, src/i18n, tests/integrity: 2,117 passed). The orchestrator accepts the Progress budget of 12 (13 with the board), as the review recommends, and fixed nit 2 in the merge (the Quests title's accessible name now starts with its visible label: "Quests: how quests arrive"). Your package is done.

DONE item61-p5
