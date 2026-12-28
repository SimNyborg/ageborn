## R6 SCREENS (4acc4b59): SHIP

Reviewer: cloud reviewer R6-SCREENS, 2026-12-28. Base: R5 = `origin/main` at `81a8eb12`. Head: `4acc4b59` on `main-ipy06f` (its only later commit, `2760c390`, is a feedback doc).

### Summary

Item 61 does what it promised on every screen that ships in R6. Each screen has one clear primary action and far fewer buttons than in R5 (Army 39 to 11 chrome controls at 844x390, Customize › General 31 to 14, Card Album 22 to 6, Home 24 to 17, Capsules tab 15 to 8, Profile 11 to 4). Tab roots (Army, Capsules, Progress, Customize) have no Back button. Every pushed screen still has one (Profile, Settings, Card detail, Album, Skirmish setup, War Path, Trophy Road, Feats, Record), and Esc or the browser's back on a tab root still goes to Battle. I found no new broken layout, no cut-off primary text, no dead end and no console error in the production builds. The capsule summary, the Result's labelled chips, the four Customize groups and the Album's age picker all read better than in R5.

Nothing blocks the release. One e2e spec fails on head: `overlap.spec.ts`, "army 1280x720", where the age name is cut by 2 px. You cannot see it in a screenshot, but the gate is red (finding 1). The other findings are small: the replay in Profile is hard to find now that rows only show a chevron, and three layout issues at 667x375 were already in R5.

### Checks run

- **Builds.** `npm ci` and `vite build` in two worktrees (base `81a8eb12`, head `4acc4b59`), each served by `vite preview` under `/ageborn/` (ports 5300 and 5301). Both start without errors.
- **Screen capture, gallery.** 41 variants from the `?dev=1#screens/...` gallery (Home and its modes, VS for four opponent types, Result in 10 states, Profile, Army, Card detail owned and not found, Album, Capsules tab, Progress, Settings, Trophy Road, Customize in every group). Each was shot with a new save and a full one (`new`, `maxed`) at 844x390, 1280x720 and 667x375, on base and head (348 shots). For each shot I counted controls with `tests/e2e/controls.ts`, checked for page errors, tap targets under 44 px, text cut by its box and page-wide horizontal scroll, and looked at base and head side by side.
- **Screen capture, real app.** I used the production build with no dev page for the screens themselves. A fresh player: loading screen and first screen at 844x390 and 390x844 (the portrait rotate prompt shows correctly on both builds). A returning player with the `?tester=1` "Everything unlocked" profile: Home, the Modes panel, the length chip menu, Skirmish setup, Profile, Settings (scrolled), Army and its More sheet, a card's detail, the Album, the Capsules tab, a full capsule show through to its summary and Done, Progress, Customize in its four groups, then a Quick Battle through VS to the Result (`?dev=1&game=1` only to fast-forward the match). The same flow ran on base where its screens allowed.
- **Ways back.** A script opened every pushed screen and checked it has Back and returns where it came from. It also pressed Esc and the browser's back on each tab root. All pass (finding 7 is a small Esc quirk).
- **Dark mode** (`prefers-color-scheme: dark`) at 844x390 on 8 screens: identical to the normal run, as `darkMode.spec` expects (the page declares only dark).
- **e2e on head** (`tests/e2e/playwright.local.config.ts`, `E2E_BASE_URL` = head preview, `--project=chromium --workers=1`, Chromium at `/opt/pw-browsers/chromium-1243`): controls 6/6, darkMode 2/2, flows 10/10, modes 5/5 (1 skipped by design: the Conquest board is folded), onboarding 1/1, overlap 56/57 (**1 failed**, finding 1), simple-army 13/13, simple-capsules 9/9, simple-customize 10/10, simple-home 24/24, simple-profile 8/8, simple-result 22/22, simple-vs 10/10, tester 3/3, ui-budget 344/344. In all 523 passed, 1 failed, 1 skipped (35.6 min).
- **CI.** The `check` job of the CI run on `4acc4b59` failed in `src/sim/test/paths.test.ts` ("plays deterministically: two runs with ranks and Council III picks give the same hash", 5.1 s). The `e2e` job was skipped. This is outside the screens dimension, so the release lead should look at it (likely the 5 s test timeout on a slow runner, since ranks and Council III are behind switches that stay off).
- **AI-tells pass** (`docs/research/ai-tells.md` Part 8) on the 66 new or changed English strings (`git diff 81a8eb12 4acc4b59 -- src/i18n`) and on every changed screen. New controls use the existing Button, Tabs, chip and sheet families and the ink rim. There are no new web defaults, emoji icons, glow, gradient text or uppercase kickers. The copy is plain, uses sentence case, verbs on buttons, no em dashes and none of the banned words. Three small wording nits are listed below (findings 5, 6 and 10).

### Before and after (`docs/reviews/r6-screens/`, R5 on the left, R6 on the right)

| File | What it shows |
|---|---|
| `01-home-844.webp` | Home, full save: capsule slots and the four-way length switch gone, one length chip |
| `02-army-844.webp` | Army: age stepper and More instead of 7 age chips, Undo, Auto-fill and Who beats whom; no Back on the tab root |
| `03-customize-844.webp` | Customize: 8 clipped tabs become 4 groups |
| `04-capsules-844.webp` | Capsules tab: one Odds, a 4-tile shelf with Show all, the Sundial in one sentence |
| `05-result-win-844.webp` | Result: Watch replay gone, chips with words ("+20 Amber", "Quest done") |
| `06-profile-844.webp` | Profile: one Edit, rows instead of play buttons, Favourite card and AI tiers behind More stats |
| `07-card-detail-844.webp` | Card detail: Capsule odds and the showcase controls gone |
| `08-album-844.webp` | Card Album: icon-only age chips become one labelled age picker and Filters |
| `09-modes-panel-844.webp` | Modes panel: "All options" gone, every mode one tap |
| `10-vs-844.webp` | VS: the crumble banner gone, mode and length in one pill, "Average level", the AI's level against the arena |
| `11-profile-667-record-cut.webp` | Finding 3: the record cut at 667x375 (R5 and R6 alike) |
| `12-capsule-summary-844.webp` | Capsule summary: four buttons become Done and Open next |

### Findings

1. **minor: `overlap.spec.ts` is red on head (Army age name cut by 2 px at 1280x720).**
   What: the item 59 overlap gate reports `cutByAncestor: div[age-stepper].army-step > ... > b.army-step__age "Bronze Age" (cut 2px)` for the `army` gallery variant at 1280x720. The other 56 overlap cases pass.
   Where: `src/ui/screens/warplan/warplan.css`, `.army-step__text` (`line-height: 1.1`) and `.army-step__age` (`overflow: hidden`).
   Why: a player cannot see 2 px of glyph overhang (I zoomed a 2x shot of that header and the name looks whole). But a red gate hides the next real overlap, and this is new in R6 (the stepper is new).
   How seen: `npx playwright test -c tests/e2e/playwright.local.config.ts overlap.spec.ts -g "army 1280x720"` against the head preview.
   Fix: give the age line room for its glyphs, for example `.army-step__age { line-height: 1.25; }` (or `padding-block: 1px`). Re-run the overlap spec at 844x390, 1280x720 and 667x375. Do not add an ALLOW entry for it.

2. **minor: a replay in Profile is hard to find now.**
   What: since item 61, Profile › Last matches is the only place to watch a replay (Watch replay left the Result). Each row is the button, but the row only shows a chevron, which reads as "open details", not "watch".
   Where: `src/ui/screens/profile/ProfileScreen.tsx` around lines 302-312 (the row's `ChevronIcon`). Shot: `06-profile-844.webp`.
   Why: recognition over recall (`ui-principles-short.md`). R5 showed a play button on every row; a player who wants to rewatch a win now has to guess.
   Fix: put the existing play glyph at the row's end in place of the chevron (keep the one tap and the `ui.profile.watchRow` label). Or add a short "Watch" word in the row, styled like the other row text.

3. **minor (also in R5): the win-loss-draw record is cut at 667x375.**
   What: "910–480–32" shows as "910–480–" in Profile's middle stat box at 667x375 for a long record.
   Where: `src/ui/screens/profile/profile.css`, `.prof-stat` value. Shot: `11-profile-667-record-cut.webp`.
   Why: a number that is cut off is wrong information. It is not new, but Profile was reworked in R6 and kept it.
   Fix: let the value shrink to fit (`font-size: clamp(...)` against the box, or a smaller step below 700 px wide), or drop the draws into the label line when the box is narrow.

4. **minor (also in R5): the power badges overlap on the Army band at 667x375.**
   What: on the Army band at 667x375, the Field power's "Field" badge covers the Home power's "Home" badge (it reads "Hom").
   Where: the Army band's power slots (`src/ui/screens/warplan/`). Gallery `army/maxed/667x375`.
   Fix: shorten both badges to their icons below 700 px wide, or give the two power slots the 4 px gap the troop slots have.

5. **nit: the difficulty chip on Home says only "Normal".**
   What: with Quick Battle or Daily selected, the plate's chip reads "Normal". The word "Difficulty" appears only in its menu and in the aria label ("Difficulty: Normal. Change").
   Where: `src/ui/screens/home/` plate chip, `ui.home.choiceChip` and `ui.home.difficultyTitle`.
   Fix: show "Normal difficulty" on the chip, or put the small "Difficulty" title above it the way the opponent block shows "Opponent".

6. **nit: the Result can show two identical "Quest done" chips.**
   What: the win fixture ends with "+20 Amber · Quest done · Quest done" (the second chip wraps to a new line at 844x390).
   Fix: merge them into one chip, "2 quests done" (a new plural key next to `ui.result.chip.questDone`).

7. **nit: Esc on an open tooltip also leaves the tab.**
   What: on Progress, opening the quest info (i) and pressing Esc closes the tooltip and also goes to Battle in the same keypress.
   Fix: let an open toast or tooltip take the first Esc.

8. **nit (also in R5): quote tiles in the capsule summary break words.**
   What: a won quote shows as "great / invent / ion." with its first line cut at the top (R5: "agree / s.").
   Where: the summary's quote tile (capsule show summary). Shot: `12-capsule-summary-844.webp`.
   Fix: `hyphens: auto` or `overflow-wrap: normal` with a smaller font for that tile, and clamp to 3 whole lines.

9. **nit: CI is red on `4acc4b59`** (see Checks). This is not a screens issue, but it is noted here so the release does not go out on a red run without someone looking at it.

10. **nit: three strings.** `ui.quest.queueInfo` "Quests: how quests arrive" repeats itself; "How quests arrive" is enough (it is an aria label). `ui.vs.avgLevelNone` "Average level -" reads like a glitch; use "Average level: none yet". `ui.result.chip.star` "Star {n}" says less than the War Path row beside it ("Bronze Age stars 30/30"); "Star {n} of 3" is clearer if the chip is kept.

Not findings (checked and fine): the transient overlap of the wallet pills on the capsule summary is the Amber flying into the wallet and settles in about 1.5 s. The Result's chip pop overlaps its neighbour only during the pop. The gallery's Home at 390x844 is broken on both builds, but the real app shows the rotate prompt there. A loss with a Sundial capsule shows Open capsule as the primary in the real app (the gallery fixture has no capsule service, so it shows Next battle). Skirmish setup has Back and Esc returns Home. "Supply allowance left" next to the Sundial sentence is the legacy bank (A6.3), not a contradiction.
