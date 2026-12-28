# Cloud report: item 61 wrap-up (ITEM61-WRAP)

Branch `item61-wrap`, from `origin/main-ipy06f` at `4acc4b59`. The job: finish what the merged item 61 packages (P2,
P3a, P3b, P4, P5, P6) left: requests to files no package owned, review nits, retired strings, DESIGN and ui-plan text,
and a before/after index for the owner. P1's area (battle HUD, Pause, first-battle onboarding) is not touched.

Measuring: the "before" build is `4acc4b59` served with `vite preview` on port 8462, the "after" build this branch on
8463; shots at 844x390, 1280x720 and 667x375 with Playwright (gallery routes, dev toolbar hidden), counts with
`tests/e2e/controls.ts`.

## Part 1: requests

| Request | Done |
|---|---|
| `i61-p2-shell-wins.md` | `shellTabs` passes `wins: unlockWins(save)`. The next locked tab reads "1/2 wins" in `home-unlock` (shot checked at 844x390). Unit assertion in `warPathModel.test.ts`. |
| `i61-p2-result-next.md` | P3b had not taken it (`router.go({ id: 'modeSelect' })` was still there). `nextBattle()` without a request now resets to Home only; the `ResultInfo.request` comment in `router.ts` says so. Unit test in `simple-result.test.tsx`. |
| `item61-p4-skin-options-tile.md` | Each owned skin option's button carries `data-tile`. Card detail at 1280x720: 6 chrome before, 4 after (Back, More stats, Craft copy, Upgrade; the two skins are tiles). `simple-army.spec.ts` now caps Card detail at 4 on both sizes. |
| `i61-p6-edgefade.md` | `useStripFade(selected, pick, resizeKey)` is exported from `components/Tabs.tsx` and runs both `Tabs` and General's part strip; the local `useEdgeFade` is deleted. `Tabs` gains the wheel-to-sideways scroll General had. The stacked small button is a `stacked` prop on `Button` (`.ui-btn--stack` in `theme.css`); Shuffle and Undo use it. Measured: Shuffle is 52x54 (face 52x43) at 844x390 and 1280x720 and 46x54 at 667x375 on both builds, and the shots match. |

Each request has a "Done" line at its top. Checks: typecheck, lint, `vitest src/ui tests/integrity` (123 files,
1,524 passed), e2e `simple-army`, `simple-customize`, `customize` (34 passed).

## Part 2: review nits

Taken means changed on this branch; every change was shot before and after at 844x390, 1280x720 and 667x375 (and
800x360 for General's strip).

| Package and nit | Taken or left | What, and why |
|---|---|---|
| P2 r2 nit 1: Standard levels hidden at 667x375 | taken | On phones under 700 px wide and 480 px high the options column is tighter (gaps 3 px, notes 3 px padding). The toggle's top moved from 315 to 284 px, so 27 px of it show above the action bar (top 311), as the review asked. Chrome on the setup at 667x375: 10 before, 11 after (the toggle is now in view). Every picker keeps its 44 px options. |
| P2 r2 nit 2: unused `.skirmish__row--diff` class | left | Harmless, says the review; no rule refers to it. |
| P3b r1 nit 1: two identical "Quest done" chips | taken | Two or more finished quests share one chip, "2 quests done" (new key `ui.result.chip.questsDone`); one stays "Quest done". The chip row no longer wraps at 844x390 on a two-quest win. Unit tests for one and two. |
| P3b r1 nit 2: Try Easy gone after the capsule | taken | `resultOffersTryEasy` (one rule for the bar and the summary) and `resultPathAfterCapsule(info, tryEasy)`: after 3 War Path losses the capsule summary's primary reads "Try Easy" and runs the same Easy retry. `AppRoot`'s capsule-summary label (not the battle or onboarding part) passes the flag. Unit test. |
| P3b r1 nit 3: half a reward row above the tilt card | taken | `stopCardScroll` brings the card's bottom to the column's bottom, then hides the row cut at the top edge whole (or shows it whole when the card would not fit); the few pixels this can need past the column's end become room under the card. It runs when the card lands and again after the last reward step's own scroll (1.8 s). Measured in the real page at 844x390: the cut row ends exactly at the column's top (before: 9 px of it showed). |
| P3b r1 nit 4: cross-component selector on the Clay meter | taken | `ClayMeter` has `caption={false}`; the Result's staged Clay row uses it and the CSS reach into `Meters.tsx` is gone. Unit assertion: no "Clay meter" text in that row. |
| P3b r1 nit 5: "4.7:1" comment | taken | Now "4.8:1" in `capsule.module.css`. |
| P3b r1 finding 6: no replay cue on Profile's rows | taken | Each playable row ends in the shared `Pill` with a play glyph and "Replay" (new key `ui.profile.replay`) instead of a bare chevron; where the list is 420 px or narrower (phones) the pill shows the glyph alone, so opponent names keep their width (part 2b: the overlap gate caught "Captain Kettle" cut at 844x390 with a notch). Rows from an older version keep "Older version". Profile chrome unchanged (4 at every size; the rows are tiles). |
| P3a r2 nit 1: tier bars end at different x | taken | `.prof-tier__wl` has a 64 px right-aligned column: all six bars end at the same x at 1280x720. |
| P3a r2 nit 2: literal 300 ms | taken | `.prof-glance` uses `var(--ui-dur-medium)`. |
| P3a r2 nit 3: robot and AI chip on all six tier rows | taken | The heading already says "Results by AI tier"; each row shows the robot icon only. Match rows keep their AI badge (A7.1). |
| P3a r1 nit 5: "Lv" beside "Level" on the Daily VS | taken | `ui.vs.standardLevels` reads "Every card at level {n}", the wording the Home plate already uses for Skirmish. "Both sides: every card at level {n}" was tried first and wrapped the VS foot row to two lines at 667x375; the shorter text fits on one line at every size. |
| P3a r1 nit 6 / r2: back with a panel open | left | Pre-existing, more than one line (router and panel focus). |
| P4 r2 nit A: copy bars below the fold in Stone Age states | left | Pre-existing and a layout task by the review's own words. |
| P4 r2 nit B: Auto-fill toast counts other ages | taken | When slots in more than one age changed the toast says so: "Auto-filled 10 slots across 5 ages" (new key `ui.army.autoFilledAges`). Unit test. |
| P4 r2 nit C: advisor 80x42 on desktop | taken | 44 px minimum on desktop (80x44 at 1280x720); phones were already 44. The "+1" the review measured as 18x36 is the second, screen-reader-only issue button inside a 1 px clip, not a visible control. |
| P4 "far age jumps" | left | An owner question, as the brief says. |
| P5 r2 nit 1: report contradicts itself | taken | `docs/reports/cloud-item61-p5.md` lines on "Full" and the Graphics heading now say what round 1 shipped. |
| P5 r2 nit 2: Quests title's accessible name | already done | The orchestrator fixed it on merge; the R6 review then shortened it to "How quests arrive" (part 2b). |
| P5 r2 nit 3: "Show all" pushes the Sundial below the fold | taken | Shown all on a phone, the shelf ends in a "Show less" tile (a tile like "+N", `data-tile`, hidden where the whole shelf fits). Chrome on the tab unchanged (3 own controls plus the tab bar). Unit test. |
| P6 r2 N1: nothing of Hat shows at 667 | taken | Under 700 px wide the part tabs are 44 px with 5 px gaps and a 16 px fade: Beard shows whole and a sliver of Hat peeks out, while Top stays off screen, so the chrome count stays 14 in the gallery (General's cap of 18 holds). 800x360 and 844x390 are unchanged. |
| P6 r2 N2: `lastSegment` written during render | taken | Moved into an effect on the tab. |
| P6 r2 N3: segment row depends on MockLayout | taken | A comment on `MockLayout` and a unit test that every segment panel hosts the row. |
| P6 r2 N4: Backdrops' "Scene" heading vs Bases | left | Backdrops has two sections (the age's scene and "Sky · all ages"), so its first heading names the first section; Bases has one. I tried removing it: the scene grid then reads as unlabelled next to the labelled skies. |
| P6 r2 N5: Quotes preview cut by the tab bar | left | Pre-existing (the same before item 61) and not a one-line change. |

Seen on the way, not changed: at 667x375 the VS shield overlaps the left edge of the AI's "Tier IV · Level 7" plate
(the same on the before build; P3a's layout).

## Part 2b: R6 screens review extras (feedback file, 2026-12-28)

Findings 2 and 6 were already in part 2. Finding 1 came with the merge of `main-ipy06f` (44851fa9).

| Finding | Done | What, and measured |
|---|---|---|
| 3: record cut at 667x375 | yes | `KeyStats` passes a text figure's length as `--chars`; the figure takes the smaller of its size and what fits its tile (a display digit is about 0.6 em). Profile at 667x375, gallery `profile/mid`: "58-35-3" was 90 px in an 87 px box (cut), now 20.8 px type, 87 in 87. "910-480-32" would get 14.5 px. 844x390 and 1280x720 keep 22 and 26 px. Card detail uses the same component and is unchanged where it fits. |
| 4: power tags overlap at 667x375 | yes | Under 700 px wide the Home and Field tags show their glyph and colour only (the slot's label still names it). Shot `army/maxed` 667x375: the two tags sit apart. Chrome unchanged (11). |
| 5: difficulty chip says only "Normal" | yes | The chip reads "Normal difficulty" (Quick Battle) and "Veteran difficulty" (Daily), new key `ui.home.difficultyChip`; its accessible name is "Normal difficulty. Change" (`ui.home.choiceChipText`), so the visible text sits inside it. Fits on one line at 667x375. Home chrome stays 17. |
| 7: Esc on the quest rule also leaves Progress | yes | A toast anchored to what was tapped now takes the first Escape (it closes, the screen stays); the next Escape goes to Battle. Top-centre toasts, such as "Press back again to leave", leave Escape alone. The Quests title's toast is now anchored to the title. Unit test (fails without the fix). |
| 8: quote tiles break words | yes | A quote's picture takes the tile's width (it was a 56 px square on phones), the words wrap whole in 10.5 px type, and at most 3 whole lines show with an ellipsis. Checked by rendering the tile with the built CSS: "This was a great invention." fits on 3 lines. |
| 10: three strings | yes | `ui.quest.queueInfo` "How quests arrive" (it contains the visible "Quests"; kept, see part 3), `ui.vs.avgLevelNone` "Average level: none yet", `ui.result.chip.star` "Star {n} of 3" (the star is 1-3 in `contracts/meta.ts`). |

Also in part 2b: `tests/e2e/overlap.spec.ts` loses its accepted finding "a locked tab's opening level is a badge on its
glyph" (home-campaign 844x390): since part 1 the locked Capsules tab shows "1/2 wins" under its glyph, so the badge is
gone and the gate called the entry stale.

Checks for part 2b: typecheck, lint, vitest `src/ui src/capsule src/i18n` (112 files, 1,472 passed) and `src/app
tests/integrity` (81 files, 691 passed), e2e `simple-home`, `simple-profile`, `simple-army`, `simple-capsules`,
`overlap`, `modes`, `darkMode`, `simple-vs` (126 passed; the two overlap failures of the first run are the two fixes
above, rerun green).

## Part 3: retired strings

A grep over `src` and `tests` (quoted keys and template prefixes) found every key in `strings.test.ts`'s P2, P3a,
P3b, P4 and P5 lists unused, with two exceptions. There is no P6 list.

- Deleted from `ui.en.json` (42): the P4 list (10), the P3a list (6), the P5 list without `ui.quest.queueInfo` (7), the
  P2 list (18) and the P3b list (1). `ui.mode.quick` and `ui.mode.conquest` were left empty and went too.
- Deleted from `avatar.en.json`: `avatar.ui.edit`. From `warpath.en.json`: `warPath.ui.skirmishSetUp`,
  `warPath.ui.moreOptions`, `warPath.ui.conquestOpen` and `warPath.ui.warPathStars` (the P2 and P5 reports name them;
  no reader left). `warPath.ui.unlock.ladderCampaign` stays (the unlock line and the narration test read it).
- Kept: `ui.quest.queueInfo` is the Quests title's accessible name (`home/parts.tsx`), now "How quests arrive"; it is
  off the retired list (the R6 code review's nit 2). `ui.capsules.clayNote` was only named in `copyLint.test.ts`'s
  Ranked list; that list now checks the Clay line that replaced it, `ui.clay.left` and `ui.clay.leftOne`.
- `strings.test.ts` keeps the older lists (the Friend Duel line and item 55's five tiers), which are not item 61's.
  There are no other locale files yet (English only).

Each JSON file was edited line by line and checked against the parsed original minus the deleted keys.
Checks: typecheck, lint, vitest `src/ui src/capsule`, the two content tests that read `warpath.en.json`,
`src/app/test`, `src/i18n` and `tests/integrity` (all green).

## Part 2c: R6 flows review extras (feedback file, second round)

| Finding | Done | What, and measured |
|---|---|---|
| 3: the NEW dot on a Customize group tab is cut at the top | yes | `[data-testid='cust-groups'] .ui-tab__badge { top: 2px; right: 2px; }` in `customize.css`: the strip scrolls sideways and clips above its top edge. Measured with a dot on Battlefield at 844x390 and 667x375: the dot's top was at y 53 with the strip's clip at 56 (3 px cut), now at 59, whole. |
| 5: Back from a card opened on the capsule summary lands under it | yes | A tile's tap now parks the show (`CapsuleShows.park`) instead of forgetting it; `follow` watches the router: when the card is left with Back (the stack is back at its depth), the same record shows again and opens on its summary (`atSummary`: the runner's new `startAtSummary` jumps every earlier step to its end state without effects, sounds or music, the first-Legendary walkout too, since it was seen). Any other move from the card (Use, a tab, a jump) forgets the summary, and the Result keeps its "stay" rule for that case. Coming back to a summary opened from the Result, its Done continues the Result's path again. Tests: `capsuleFlow.test.ts` (park, Back, close, a jump elsewhere), `runner.test.ts` (`startAtSummary` silent, even for a first Legendary) and a new e2e `capsule-card-back.spec.ts` in the real app (Capsules tab, open, tap Bonker, Back: the summary with Done, no Skip; Done closes it and clears the stored record). Shot at 844x390 checked. |

The summary's Amber counter plays its collect moment again on the way back (visual only; the save is not touched).

## Part 4: DESIGN and ui-plan

`docs/DESIGN.md`, each edit short and marked "item 61 (2026-12-27)", the earlier text kept as history where it
explains a later line:

- P2: A2 (the length picker is one chip), A7.1 "Where" (the Modes panel's Ladder · vs AI row instead of the full
  Mode select's Ladder card), A8 (the unlock order after the onboarding: the Ladder alone, then the Campaign card, then
  Capsules at 2 wins), A9 #2 Home (one choice chip per plate choice; no capsule slots, the Capsules tab's badge), A9 #3
  Mode select (the Skirmish setup alone, no speed row; the five plain rows that only select), A15.13 (no capsule tray
  on Home; no Sundial count there), A15.9's Profile line (Ladder · vs AI).
- P3a: A9 #4 VS (no controls, the merged pill and plate, "Average level", "Every card at level {n}", no crumble
  banner) and A9 #13 Profile (four controls, Edit and More stats, a row opens its replay, a play-glyph pill).
- P3b: A9 #7 Result buttons (one primary, at most one other forward action and Home; Watch replay lives in Profile ›
  Last matches) and A15.6's tilt row (Warm-up match is the action bar's Next battle, relabelled).
- P4: "age tabs" becomes "an age stepper" in the War Plan line of A9 and both A18.9.3 lines.
- P5: A6.3's Sundial line and A15.3's Sundial row (the one sentence, "Full: ..." at the cap, "Next Sundial capsule at
  17:40." at 0), A15.3's quest row ("behind the panel title"), the forbidden-copy note's example, and new A9 rows 22
  (Capsules tab) and 23 (Progress tab); A9 #15 Settings gets the four panels.
- P6: A9 #19 Customize gets the four groups, the segments and the one age chip.

Where a report and the code disagree, the code wins: the Profile row's cue is a play-glyph pill with "Replay" only on
a wide list (part 2b), not the chevron P3a's report describes; VS's Standard levels line reads "Every card at level
{n}" (part 2), not "All cards at level 8".

`docs/ui-plan.md`: the packages had already updated their own sections (2.2, 2.3, 2.5, 2.6, 4.1, 4.1b, 4.2-4.6,
4.8-4.11). I checked 4.5's desktop General (19, 20 after a change; it says so) and changed one row: 4.11's match row now
names the play-glyph pill. The plan's P1 rows (stance, HUD, Pause) are not touched.

## Part 5: owner index

`docs/design-history/item61/owner-pairs.json`: 14 pairs, `{screen, before, after, note}`, images under
`docs/design-history/item61/pairs/` (28 webp files at 844x390, quality 80, 714 KiB in all).

"Before" is the measuring baseline itself, commit 99bd7008 (item 61 Step 0, the state the audit and the plan counted),
built and served from a clean `git archive`; "after" is this branch. Both are shot from the same screens gallery fixtures
(`?dev=1&hold=1#screens/<variant>/mid/fill`) at 844x390, so each pair shows the same data. I chose this over the
packages' own before shots because those came from different builds and fixtures, which would make the counts in the
notes incomparable.

Control counts (chrome plus content tiles, `tests/e2e/controls.ts`, in the 844x390 viewport), before → after: Home
24 → 17, Modes sheet 5 → 6, Mode select 17 → 11 (+10 general tiles), VS 0 → 0, Result 5 → 4, Profile 5 → 4, Army
19 → 12, Card detail 7 → 4, Card Album 14 → 6, Capsules tab 9 → 8, Progress 8 → 6, Settings 9 → 12, Customize General
18 → 14, Customize Bases 17 → 10. Settings is the one that rises on its first screen; its note says why. Each note
was checked against both screenshots and the code (the Army note first claimed Undo and Auto-fill moved into More;
they did not, they show only when they can act, and the note says so now).

The capsule summary (item 61's first fix, b650ae07) is not a pair: it predates the Step 0 baseline, so no build from
the same base shows it before.

## Final checks

- Merged `origin/main-ipy06f` at 7aea4fe1 (ship-ready, merge15, drop2-step4) without conflicts, as merge d08c3a9a.
- Before the merge: typecheck, lint and build clean; vitest over src/ui src/app src/capsule src/i18n tests/integrity:
  193 files, 2166 passed, 2 skipped; e2e (chromium, one worker) over capsule-card-back, controls, darkMode, flows,
  modes, overlap, simple-army, simple-capsules, simple-customize, simple-home, simple-profile, simple-result, simple-vs
  and ui-budget: 521 passed, 1 skipped (31.8 min).
- After the merge: typecheck, lint and build clean; the same vitest set: 194 files, 2170 passed, 2 skipped; e2e
  capsule-card-back, simple-capsules, flows and the new founder spec: 34 passed.

## Not done, and questions

- P1 (first battle, HUD, Pause) is not in this job, and none of its files were touched; its retired-string list, if it
  adds one, stays for P1.
- P4's "far age jumps" nit is left, as the brief says.
- Settings is the one screen whose first-screen count rose (9 to 12, the Game panel's own switches); I think that is
  right, since the switches are the settings themselves, but the owner may want to see it.
- No questions block the review.

READY FOR REVIEW d08c3a9a
