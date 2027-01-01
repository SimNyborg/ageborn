# Feedback: item61-p3a

## Round 1 (ca20279d): FIX (one item)

Orchestrator, 2026-12-27. The cloud review (branch rev-item61-p3a, docs/reviews/item61-p3a-r1.md) follows in full. Fix finding 1 (the training match 1 VS must not gain a line: hide the AI level line on the tutorial VS) and take the cheap nits, then push and end your report with a new READY FOR REVIEW line.


Reviewer: REV-I61-p3a (cloud), 2026-12-27. Branch `origin/item61-p3a` at `ca20279d`, base = merge-base with
`origin/main-ipy06f` (`99bd700`). Both sides built with `npm run build` and served with `vite preview` (base 8481,
branch 8473).

### Summary

A clean, well-scoped package. VS lost the crumble banner, the mode and length share one pill, the AI's tier and level
share one plate, and "Plan Lv" reads "Average level"; every line the plan says to keep is still there. Profile is down
to four controls (Back, flag, Edit, More stats), the match rows open their replays, the page no longer scrolls at
844x390 and every control is at least 44 px. Gates and e2e are green and the new tests bite.

One thing blocks a PASS: the training match 1 VS now shows one line more than before ("Level 1" under Old Grogg). It
goes against the package's aim (the plan's target for other AI VS is base − 2) and puts a number on the very first screen of the game, before levels
are taught and with no level on the player's side to compare it with. It is a one-line fix. The rest are nits.

### Gates

| Check | Result |
|---|---|
| `npm run typecheck` | green |
| `npm run lint` | green |
| `npx vitest run src/ui src/app tests/integrity` | 173 files passed, 1 skipped (1934 tests) |
| Mutation 1: `arenaApplies` forced to false in `VsScreen.tsx` | `simple-vs.test.tsx` fails 2 tests (bites) |
| Mutation 2: old-build rows rendered as replay buttons in `ProfileScreen.tsx` | `simple-profile.test.tsx` fails 1 test (bites) |
| e2e `simple-vs`, `simple-profile`, `modes`, `flows`, `boot`, `onboarding`, `controls` (local config, chromium, 1 worker, against the branch preview) | 44 passed, 1 skipped |

### Scope

Every changed path is the package's own (`src/ui/screens/vs/**`, `src/ui/screens/profile/**`, the `ui.vs` and
`ui.profile` string sections, ui-plan 4.8 and 4.11) or one the plan allows: assertion-only edits in
`screens.test.tsx`, `interactions.test.tsx`, `general.test.tsx` and `strings.test.ts` (retired keys), one appended dev
gallery block in `src/dev/screens/page.tsx`, one `docs/decisions.md` entry, the report and its shots. No change to sim,
AI, meta, saves, economy or rules. No keys deleted; the unused ones (`ui.vs.planLevel`, `planLevelNone`, `ropeTitle`,
`ropeRow`, `ui.profile.editName`, `ui.profile.watch`, and `avatar.ui.edit` outside the package) are listed for the
orchestrator. `ui.vs.aiLevel` stays in use by Conquest. No hard-coded visuals outside the art path; no dead code found.
No way back removed: Change look lands on Customize › General and browser back returns to Profile with a typed name
kept.

### Targets

Measured with `tests/e2e/controls.ts` through the item 61 `gallery.mjs` on both builds (phone 844x390 / desk
1280x720). The base build matches `baseline.jsonl` on every row it shares.

| Target | Baseline | Measured (after) | Verdict |
|---|---|---|---|
| VS text, timed war vs AI (`g-vs-general`): base − 3 | 14 / 15 | 11 / 11 | met |
| VS text, Ranked (`g-vs-player`): base − 1 | 13 / 13 | 10 / 10 | met; Ranked is a timed war, so the banner goes too, as the plan's text says |
| VS text, other AI VS, Conquest Warden (`g-vs-warden`): base − 2 | 15 / 16 | 12 / 12 | met |
| VS text, other AI VS, Daily (`g-vs-daily`): base − 2 | 18 / 18 | 14 / 14 | met |
| VS text, other AI VS, Commander (`g-vs-commander`) | 14 / 14 (base build) | 10 / 10 | met |
| VS text, other AI VS, training match 1 (`g-vs-grogg`): base − 2 | 10 / 10 (base build) | 11 / 11 | **missed (+1), finding 1**; base − 2 cannot apply here, but it must not grow |
| VS controls | 0 | 0 | met |
| Profile chrome (`g-profile-mid`): ≤ 4 | 5 / 5 | 4 / 4 | met |
| Profile chrome, new player (`g-profile-new`) | 5 / 5 (base build) | 4 / 4 | met |
| Profile tiles (reported) | 6 / 11 | 5 / 11 | reported |
| Profile `[data-testid^="replay-"]` count 0 | 10+ | 0 | met |
| Profile page scroll at 844x390 | the screen body scrolled | no page scroll; only the match list scrolls | met |
| Every Profile control ≥ 44 px | yes | Edit 64x44, More stats 416x44, rows 353x52, panel buttons 48 | met |

### Screens and flows

Checked at 844x390 (deviceScaleFactor 2), 1280x720 and 667x375: Ladder vs AI, Ranked, Warden, Daily, training match 1,
Ladder vs AI with a level 2 above and 1 below the arena, Profile (returning and new player), the Edit panel and the More
stats panel. Nothing is cut off or overlapping that was not already so at base (the profile name is small at 667x375 on
both builds; match names now truncate a little less there). The gap plate "Tier II · Level 6 · 2 above the arena" fits
on one line at every size.

Real flow on a phone viewport (844x390, touch) from a returning save past onboarding: Home › profile chip › Profile;
Edit opens and Esc closes it; More stats opens and Esc closes it; Edit › type a name › Change look lands on Customize ›
General, browser back returns to Profile with the new name; Esc on Profile goes Home. No page errors. A fresh save is
covered by `onboarding.spec.ts` (green).

### Findings

**FIX**

1. **Training match 1 VS gains a line.** `src/ui/screens/vs/VsScreen.tsx`, the `vs-ai-level` span in the AI card
   (around line 348). It now renders on the tutorial VS too, so Old Grogg shows "Level 1": text goes from 10 to 11 where
   the target is base − 2, and the very first screen of the game shows a level before levels are taught, with no level
   on the player's side to compare it with (the player's "Average level" is already hidden when `tutorial`). Owner item
   58 Q3 is about the AI's level against the arena's, which does not apply to a scripted training match. Fix: wrap the
   span in the same guard the player's side uses, `{tutorial ? null : (<span class="vs__level" data-testid="vs-ai-level">…</span>)}`,
   update `simple-vs.test.tsx` to assert no `vs-ai-level` on the tutorial VS (and that every other AI VS still has it),
   amend the ui-plan 4.8 line ("Level 1" for a scripted General) to say the training matches show no level, and send
   the `g-vs-grogg` and `r-16-vs-match2` counts in the report (expected 10 and 9). Match 1 then stays at its baseline of
   10: it never had the banner, a second pill or a tier pill, so base − 2 cannot apply to it, and that is justified.

**Nits**

2. **Desktop Profile leaves half the left column empty.** At 1280x720 everything under More stats (about 360 px) is
   bare dark panel now that the favourite card, results by AI tier and milestones moved into the panel. It reads as
   unfinished next to the full match list. Suggest: from a tall viewport (for example `min-height: 600px`) show the
   favourite card and results by AI tier inline again as read-only content under the key figures (they add a tile, not
   chrome), keeping More stats for the rest; or let the identity card and key figures grow to fill the column.
3. **Empty match list does not fill its column.** For a new player "No matches yet" sits in a short box while the left
   column runs to More stats. Let `.prof-history` stretch to the column height when empty, as it does with rows.
4. **Literal durations.** The new row transitions in `profile.css` use `160ms var(--ui-ease-out)`; use the motion token
   (`var(--ui-dur-small-out)`, the same 160 ms) so the reduced-motion token overrides apply, as the plan asks for
   "motion only from existing tokens".
5. **"Lv" next to "Level".** "Both sides: every card Lv {n}" (`ui.vs.standardLevels`) now sits beside "Tier IV · Level 7"
   on the Daily VS. The plan keeps it as is, so no change here; flag it for the words pass so the screen uses one form.
6. **Pre-existing:** browser back with the Edit or More stats panel open leaves Profile for Home instead of closing the
   panel (same on base). And the More stats tier rows show the robot icon and the "AI" chip side by side (same on base).

### Images for the owner

- `docs/reviews/item61-p3a/vs-ladder-ai-844x390.png` (VS before and after, phone)
- `docs/reviews/item61-p3a/profile-844x390.png` (Profile before and after, phone)
- `docs/reviews/item61-p3a/after-edit-panel-and-arena-gap-844x390.png` (the new Edit panel and the arena gap plate)

## Round 2: PASS, merged

Orchestrator, 2026-12-28. The cloud review round 2 (branch rev-item61-p3a, docs/reviews/item61-p3a-r2.md) passed. Merged onto main-ipy06f (tsc clean; vitest src/ui, src/app, src/capsule, src/i18n, tests/integrity: 2,098 passed). Your package is done; the orchestrator handles the retired keys, the DESIGN text and the requests you listed.

DONE item61-p3a
