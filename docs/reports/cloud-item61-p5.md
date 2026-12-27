Capsules-fanen har nu kun én Odds-knap (ved siden af Åbn), og Sundial-kortet siger én klar sætning: "Dine næste 5 kampe giver hver en kapsel, vind eller tab".
Progress viser ikke længere War Path-stjerner og kortalbum (de har deres egne steder), og "Swap" er et ord med to tryk i stedet for en pil. Knappen ændrer ikke bredde, når man trykker.
Indstillinger er samlet i fire paneler: Lyd, Spil, Gem og Om (plus Leaderboard, når det er slået til).

# Item 61 P5: Capsules tab, Progress and Settings (findings 7, 13, 19)

## Review round 1: answers

| Item | What I did |
|---|---|
| FIX 1 "Show all" on phones | The cap and "+N" are CSS now and apply only on phones (container height 480 or less). "Show all" wraps the row onto more lines; every tile is on screen (e2e checks it at 844 and 667). |
| FIX 2 Swap reflows the row | Swap has a fixed width (96 px). Armed, it shows "Swap?" over "1 left today" (12 px). The e2e spec checks that the button width, the row height and the bar width do not change, at 844x390, 667x375 and 1280x720. |
| FIX 3 a full Sundial says "Full" | "Full: your next 34 battles each bring a capsule, win or lose." (new key `sundialFullBattles`); unit test added. DESIGN A15.3's "the copy says when a bank is full" is kept. |
| FIX 4 the quest caption | The caption is gone. The Quests panel's title is the tap (a small info mark after "Quests"; the same toast). **Note:** the title is a button, so `controls.ts` counts it: Progress is **12** on q-m09, not 11. See "Decision for the orchestrator" below. |
| FIX 5 unused key | `warPath.ui.warPathStars` is added to the list. |
| NIT 1 tests | Unit tests for Edge scroll with `matchMedia` stubbed both ways and for the 4 s lapse (fake timers). |
| NIT 2 outside tap | Any tap outside the armed Swap disarms it (e2e checks it). |
| NIT 3 Sundial time | "Next Sundial capsule at 5:00 PM." |
| NIT 4 dead branch | Gone: a Sundial with no next time is full. `sundialNone` is retired. |
| NIT 5 raw colour | `--ui-primary-light` in my new CSS (the `is-best` border's colour is older). |
| NIT 6 desktop shelf | Taller screens show every tile and no "+N". |
| NIT 7 Settings at 1280 | A small "Graphics" heading under the rule. I did not move the graphics rows to Sound: the plan puts them in Game. |
| NIT 8 Settings at 667 | Two columns from 640 px; 667x375 shows Sound and Game side by side (shot checked). |
| NIT 9 Swap weight | Tertiary (a text button) until armed, 52 px tall (`m`). |
| NIT 10 album specs | Kept the Feats › Cards path: `army-album` opens the Album at an age (and on Missing when that age has locked cards), which changes what the jump tests measure, and P4 is reworking that header. |
| NIT 11 board shot | Retaken, scrolled to the Leaderboard panel. |
| NIT 12, 13 | For the orchestrator; older tickets, not P5. |

**Decision for the orchestrator (FIX 4):** with the owner's "one tap, no caption" rule, Progress at q-m09 is 12: Quests
title, three Swaps, Trophy Road, Feats, Record and five tabs. Any visible tap to the rule is one control (the "i" or the
title). A budget row of 12 for Progress (13 with the board) keeps the owner's rule. The only way to reach 11 would be
the caption, which the review rejected.

Branch `item61-p5`, built from `origin/main-ipy06f` at `99bd700` (Step 0). Plan section: "P5" in
`docs/design-history/item61/simplicity-plan.md`.

## What I built

**Capsules tab** (`src/ui/screens/capsules/**`)
- One Odds entry: the stage's Odds button beside Open. The header "i" (`odds-open`) is gone.
- The Sundial card keeps its dial and says one sentence (`sundialLine` in `SundialCard.tsx`): n = free capsules left +
  ready capsules, "Your next {n} battles each bring a capsule, win or lose." ("Your next battle brings a capsule, win or
  lose." for one; "Full: your next 34 battles ..." at the cap). At 0: "Next Sundial capsule at 17:40." and, when not
  today, "Next Sundial capsule Mon at 03:10." A local clock time,
  never a countdown; the card still re-renders only at minute boundaries. "5 of 34 ready", "Next one at" and
  "Next 10 capsules don't use the Sundial" are gone; the info panel keeps the rule and its exceptions.
- The Clay row in plain words over its pips: "1 more trophy battle without a capsule makes a Clay Capsule." (one/other).
  Still shown only after the first pip.
- The shelf shows whole tiles only. On phones (container height 480 or less) `SHELF_TILES = 5`, the fifth a "+N" tile
  ("Show all", label "Show 2 more") when more wait; a tap shows every tile, wrapped onto more rows. Taller screens wrap
  and show every tile with no "+N". Tiles take a fifth of the shelf's width (max 108 px), so five whole tiles fit beside
  the stage from 667 px wide.
- The five-tier notice: unchanged. Back: gone since Step 0.

**Progress** (`src/ui/screens/progress/**`, `home/parts.tsx` QuestsPanel and QuestRow)
- The ↻ is a "Swap" text button (tertiary, 96 x 52 px). The first tap arms it in place: a secondary face with "Swap?"
  over "1 left today", same width; the second tap swaps. The arm lapses after `SWAP_ARM_MS` (4 s) or on a tap anywhere
  else; one quest armed at a time. No meta change.
- The "How quests arrive" icon is gone; the Quests title is the tap to the same rule (no caption, owner 2026-10-07).
- The War Path stars and Card Album rows are gone. Kept: Quests, War Chest, Trophy Road, Leaderboard (item 41, while on),
  Feats, Record.

**Settings** (`src/ui/screens/settings/**`): four panels, every row in one place.

| Place | Rows |
|---|---|
| Top, only when due | Backup reminder and "Back up" (unchanged) |
| Sound | Master, Music, Effects, Menus, Narrator, Voice (while the narrator is on) |
| Game | Default speed, Auto camera, Edge scroll (only with a hovering mouse), Mute opponents, Quick reveal, Break reminder, Vibration; an ink rule and a small "Graphics" heading; Quality, Reduce motion, Screen shake, Hit pause, Damage numbers, Team colours |
| Save | Copy save code, Download save file, Import, Reset, Export event log, tester note, live note |
| Leaderboard (board on) | `BoardSettings` unchanged, after Save |
| About | AI lines (and the board line), founder line, For parents, Capsule odds, Credits |

Layout: one column when narrow; from 640 px Sound and a stack of Save, Leaderboard and About on the left, Game on the
right; from 1100 px three columns. At 844x390 the reminder, Sound and the start of Game (Default speed and three
toggles) show without scrolling. The live bar over a running live battle is unchanged.

## Targets (chrome, measured with `tests/e2e/controls.ts`; baseline from `item61/baseline.jsonl`)

| Target | Screen | Baseline | Now |
|---|---|---|---|
| Capsules tab 8 (with the tab bar) | g-capsules-tab-mid, phone and desk | 9 | **8** |
| Capsules tiles ≤ 5 incl. "+N" (phone) | g-capsules-tab-mid phone / desk | 5 / 6 | **5** / 6 (desk shows every tile, NIT 6) |
| (same screen family) | g-capsules-mid, -ladder, -sundial, -sundial-full | 4, 5, 5, 4 | 3, 4, 4, 3 |
| (first capsule) | r-22-capsules-tab-real phone | 8 | 7 |
| Progress ≤ 11 (with the tab bar) | q-m09-progress phone | 14 | **12** (the Quests title tap, FIX 4; see above) |
| Progress, gallery | g-progress-mid phone / desk | 8 / 8 | 6 / 6 |
| Progress + board (+1) | g-progress-board-mid phone / desk | 8 / 9 | 7 / 7 |
| Settings panels 4, or 5 with the leaderboard | settings-mid / settings-board-mid | 5 / 6 | **4 / 5** |

Notes on the measurements:
- `q-m10-quest-reroll` reads 11 before and 12 after: the flow script clicks Swap once, which now only arms it, so the
  shot shows the armed state with all three Swap buttons. After the second tap (the real swap)
  the row's Swap goes, as before; the unit and e2e tests cover it.
- `q-m19-odds-sheet` is missing from the after run: the flow script opened the odds through the header "i", which is
  gone. The same sheet opens from the stage's Odds (`odds-open-stage`); my own shot `odds-sheet_phone.png` shows it.
  The script (`flow2.mjs`/`flow.mjs`, not P5's) should click `odds-open-stage`.
- Settings' chrome count at phone rose (q-m05: 12 to 14, g-settings-mid: 9 to 12) because the top of Game now shows above
  the fold beside Sound. Desk went from 31 to 29. The Settings target is the panel count.
- Edge scroll shows in the headless captures because headless Chromium reports a hovering fine pointer; on a touch
  phone it is hidden.

## Decisions where the plan left a choice

- `ui.capsules.sundialNextAtDay` "Next capsule {day} at {time}." added: with only `sundialNextAt` a time on another day
  would read "Next capsule at Tue 03:10."
- A full Sundial says "Your next 34 battles each bring a capsule, win or lose." (true), so the separate "Full" goes.
- "+N" shows the rest in place rather than opening a capsule (a "+N" that opens one would be a second Open).
- Armed Swap stays a secondary with a gold label (not a green or gold button), so the row's Claim stays the one
  emphasised action.
- Settings' Game panel separates play rows and graphics rows with an ink rule instead of a "Graphics" sub-heading (the
  plan retires `ui.settings.graphics`). The rule is opaque ink because the rims gate forbids a translucent hairline.
- Edge scroll is hidden without a hovering fine pointer (`fineMouse()`), per the plan's "(desktop)" and ui-plan 4.10.

## Files outside the P5 list that I changed (assertions about P5 screens only)

- `tests/e2e/album.spec.ts`, `tests/e2e/album-jump-engines.spec.ts`: they opened the Album through Progress › Card
  Album; now Progress › Feats › Cards (same screen, no age preset).
- `tests/e2e/controls.spec.ts` (Step 0's): the Capsules shelf's tile labels may now include the "+N" ("Show 2 more").
- `src/ui/screens/test/interactions.test.tsx`: the Capsules, Sundial, quest and Progress assertions.
- `src/i18n/ui.en.json`: only P5's sections (`ui.capsules`, `ui.clay`, `ui.quest`, `ui.settings`).

## Tests

- New: `src/ui/screens/test/simple-capsules.test.tsx` (19, with the round 1 additions: the sentence with free, ready and both, one and zero, the
  weekday; the Clay line; one Odds; the "+N" tile; Progress rows; Swap's two taps; Settings panels and rows) and
  `tests/e2e/simple-capsules.spec.ts` (9, at 844x390, 667x375 and 1280x720: Swap in place and its outside-tap disarm, chrome caps, whole tiles, "+N", 44 px hit areas, Swap
  arming and lapsing, Settings panels and the phone fold).
- Updated: `interactions.test.tsx`, `capsuleLadder.test.tsx` (the shelf now needs "+N" to show all ten),
  `strings.test.ts` (the retired keys below), `sundial.spec.ts`, `flows.spec.ts`.
- Run: typecheck, lint, the whole vitest suite (see the final line below), e2e `simple-capsules`, `sundial`,
  `controls.spec`, `flows.spec`, `onboarding.spec`, `album.spec`, `album-jump-engines` (all passed against a preview of
  this build, Chromium).
- `ux.spec.ts` has no quest swap test today (the plan named it); the swap e2e lives in `simple-capsules.spec.ts`.

## Shots

Committed (phone, 844x390): `docs/design-history/item61/p5/capsules-tab_after_phone.png`, `progress_after_phone.png`,
`progress-swap-armed_after_phone.png`, `settings_after_phone.png`, `settings-board_after_phone.png` (scrolled to the Leaderboard), `capsules-shelf-all_after_phone.png` (after "Show all"). I also looked at
1280x720, 667x375 (round 1; 800x360 in round 0) and 390x844 shots of each screen, the odds sheet, the shelf shown in full and the empty tab.

## Requests and notes for the orchestrator

- **Unused keys** (delete once after the last merge): in `ui.en.json` (listed in `strings.test.ts`'s retired set)
  `ui.capsules.clayNote`, `ui.capsules.sundialFull`, `ui.capsules.sundialNext`, `ui.capsules.sundialNextDay`,
  `ui.capsules.sundialReady`, `ui.capsules.sundialNone`, `ui.settings.gameplay`; in `warpath.en.json`
  `warPath.ui.warPathStars` (its only reader was the Progress row). `ui.quest.queueInfo` is in use again (the title's
  label) and `ui.settings.graphics` too (the Graphics heading). Still used, so not retired:
  `ui.home.freeCapsules` (ModeSelectScreen, Home's capsule tray) and `ui.clay.progress` (`ClayMeter` on the Result).
- **ui-budget rows**: Capsules tab 8 chrome / 5 tiles on phones; Progress 12 with the tab bar (+1 board, +1 per Claim);
  Settings 4 panels (5 with the board).
- **DESIGN edits** for the lead's pass: A6.3's Sundial line (the one sentence; "Full: ..." at the cap keeps A15.3's
  "the copy says when a bank is full"), A15.3 line 2639 ("behind the panel title" instead of "the panel's i"), A9
  Capsules, Progress and Settings rows as above. ui-plan 4.1b, 4.6 (tab) and 4.10 are updated on this branch.
- **Capture scripts**: the odds step should click `odds-open-stage`, and the quest step should tap Swap twice.
- The Home capsule tray in `home/parts.tsx` (P2's part of the file) still has its own `odds-open` "i"; P2 removes the
  tray from Home.

## Not done

- Nothing in the P5 section is left open. Owner decisions: none in this section.


READY FOR REVIEW 761cef6
