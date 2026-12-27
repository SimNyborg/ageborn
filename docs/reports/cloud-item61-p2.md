# Cloud report: item 61 P2, Home, modes and navigation (ITEM61-P2)

Home har færre knapper: krigslængde og sværhedsgrad er nu én knap, der åbner en lille menu, og kapsel-pladserne er væk fra Home (de ligger under fanen Kapsler).
Mode-panelet vælger bare en mode med ét tryk, og der er en ny mode, "Ladder mod AI", hvor man stiger i arenaer mod en AI uden at vente på en modspiller.
Nye ting dukker op én ad gangen: efter træningen ser man kun Ladder, og War Path-kortet kommer ved næste besøg; Skirmish har sin egen enkle opsætningsskærm.

Branch `item61-p2`, from Step 0's commit `99bd700` (origin/main-ipy06f has not moved since, so no merge was needed).

## Targets (chrome controls, `tests/e2e/controls.ts`)

Baseline is `docs/design-history/item61/baseline.jsonl`; "after" is my capture with the same scripts (`gallery.mjs`, `flow.mjs phone`, `flow2.mjs phone|desk meta`) against a preview of this branch. Tiles in brackets where there are any.

| Screen | Baseline phone / desk | Target | After phone / desk |
|---|---|---|---|
| Home, Ranked (`g-home-mid`, `q-m01-home`) | 20 (+4) / 20 (+4) | 17 | **17 / 17** |
| Home, Ladder · vs AI (new) | (Ranked 20) | 17 | **≤ 17** (simple-home.spec) |
| Home, Quick (`g-home-quick-mid`) | 18 (+4) / 18 (+4) | 17 | **17 / 17** |
| Home, Daily (`g-home-daily-mid`) | 19 (+4) / 19 (+4) | 17 | **17 / 17** |
| Home, Last Base Standing (`g-home-last-mid`) | 21 (+4) / 21 (+4) | 17 | **17 / 17** |
| Home, Skirmish (`g-home-skirmish-mid`) | 17 (+4) / 17 (+4) | 17 | **17 / 17** |
| Home, first visit after onboarding (`r-21b`, real flow) | 20 (+2) | 16 | **16** |
| Home, War Path card's visit (`g-home-campaign-mid`) | 19 (+4) / 19 (+4) | 16 | **16 / 16** |
| Home, new player (`g-home-new`) | 18 / 18 | | 15 / 15 |
| Modes panel, its own root (`q-m02`) | 5 / 7 | 6 | **5 / 6** (on a phone the Skirmish row sits below the fold; the panel scrolls) |
| Skirmish setup, its own root (`g-modeSelect-mid`) | 14 at 1280x720 | 11 | **9 / 9** (Play is in the action bar, outside the root) |
| Mode select page as a whole | 17 / 17 | | 11 (+10 General tiles) / 11 (+10) |

Other rows that moved are not mine and are timing in the capture: `g-result-*` ±1 (the "Tap to skip" button is there or not), `q-m33-capsule-upgrade-tap` desk +2, `r-13b-home-hub1-settled` +1 (the Army unlock pointer's Open button was still up when the shot was taken; its timer is unchanged at 6 s).

## What changed

- **Choice chips** (`home/plate.tsx`): the length segments, Quick Battle's difficulty stepper and Daily's tier segments are each one 44 px chip showing the current value; a tap opens a small menu next to the plate (rows with a check, a detail line, the win chip, a padlock on a locked length that says which arena opens it, the Last Base Standing info button). Arrow keys move, Escape closes and returns the focus, Tab closes.
- **Ladder · vs AI**: a fifth Home mode (`ladderAi`, in the existing `ui-homeMode.<id>` flags, no save change). The plate shows the AI General that `prepareMatch` will pick, with the AI chip and tier; Battle goes straight to VS.
- **Modes panel**: five plain rows (Ranked; Ladder · vs AI, Quick Battle, Daily Challenge, Skirmish), every row one tap that selects. No "All options", no "Set up" or "Open board" side buttons. Skirmish opens its setup on the first tap, until one setup has been played.
- **Mode select is the Skirmish setup**: General grid, difficulty, war length, Standard levels, Play. No mode cards and no speed row (the match uses the speed from Settings). On a phone in landscape the two halves sit side by side, so everything is above Play. `ModeArt.tsx` and the card CSS are deleted.
- **No capsule slots on Home**; the Capsules tab's badge and the Result lead to the capsules.
- **One new thing per visit**: `UNLOCK_ORDER` puts the War Path card right after the Ladder; the double "Ladder and War Path" pointer is gone.
- **Locked tab progress**: `TabBar` can show "2/4 wins" (needs the shell request below).
- **Deck hint** on the first three visits instead of the first one.
- **Router**: tapping the active tab after a jump that landed as its only entry returns it to its root (the optional Step 0 fix).
- **Plate text sizes**: the plate's over-line and the menu's detail lines are at least 12 px.
- **Short phones** (item 43): below 340 px of height the chip steps down to 38 px (36 below 300), as the rows it replaced did, so the plate stays under the top bar at 745x250 (it measured 2 px higher than before the change).

## Decisions (also in `docs/decisions.md`)

- The chip reads the option's name ("Normal"), not "Normal IV": the tier is on the opponent row right above it.
- `ui.home.lengthChip` was not added: the chip shows the format's name, and `ui.home.choiceChip` ("{title}: {value}. Change") is the label for screen readers.
- The deck hint counts its three visits across Home and Army, since both show the same hint.
- The Skirmish setup's count is taken on its own root, so Play (in the action bar) is not part of it.
- Ladder · vs AI's row shows the same reward line as Ranked ("Trophies and capsules"); its description ("Climb the arenas against AI Generals, no waiting.") is in the row's label for screen readers, as the other rows do.

## Strings

Added: `ui.lock.winsProgress` "{n}/{max} wins", `ui.home.choiceChip`, `ui.home.lengthTitle` "War length", `ui.home.difficultyTitle` "Difficulty", `ui.home.difficultyRow` "{tier} · {general}", `ui.switcher.ladderAi` "Climb the arenas against AI Generals, no waiting.". Changed: `ui.mode.skirmish.standardLevelsHint` "Every card on both sides at level {n}", `ui.hub.skirmishStd` "every card at level {n}". AI-tells pass done: sentence case, no abbreviations, no em dashes, each string names something only Ageborn has (the length names, the tiers, the Generals).

**Unused now (not deleted, listed for the copy owner):** `ui.hub.difficulty`, `ui.hub.easier`, `ui.hub.harder`, `ui.mode.title`, `ui.mode.speed`, `ui.mode.start`, `ui.mode.quick.title`, `ui.mode.quick.help`, `ui.mode.ladder.help`, `ui.mode.ladder.winPays`, `ui.mode.conquest.title`, `ui.mode.conquest.open`, `ui.mode.conquest.rules`, `ui.mode.skirmish.help`, `ui.mode.skirmish.setup`, `ui.mode.daily.wonToday`, `ui.mode.daily.rules`, `ui.mode.daily.bankReady` (all in the `retired` set of `strings.test.ts`). In `warpath.en.json` (not mine): `warPath.ui.skirmishSetUp`, `warPath.ui.moreOptions`, `warPath.ui.conquestOpen` and the combined Ladder and War Path line `warPath.ui.unlock.ladderCampaign` (still named in `src/audio/voice.gen.ts`). `ui.modesPanel.friendSoon` was already unused before P2. There were no `ui.modesPanel.all*` keys left to retire.

## Tests

- Unit: new `src/ui/screens/test/simple-home.test.tsx`; updated `interactions`, `screens`, `a15`, `warPathModel`, `strings`, `router` tests and `components/test/foundations.test.tsx` (the wins tag). Full suite: 611 files, 11,817 tests passed, 3 skipped.
- e2e (Chromium, `tests/e2e/playwright.local.config.ts` with `E2E_BASE_URL` on my preview): new `simple-home.spec.ts` (23 tests: chrome caps on every Home mode at 844x390 and 1280x720, the panel, the length menu's place, focus and row heights, the setup's count and hit areas at four sizes) passes; `modes`, `flows`, `onboarding`, `tester`, `homeLive`, `army`, `darkMode`, `ux`, `controls`, `boot` pass (`tester.spec.ts` is shared: only its Home assertions changed).
- `npm run typecheck`, `npm run lint` and `npm run build` are clean.

**`ui-budget.spec.ts` rows to change (not edited, as asked):**

1. `UA-01: every Mode select picker button can be hit` fails at all four sizes: it looks for `quick-difficulty`, `ladder-format` and `daily-difficulty` radios (12 of them) on `modeSelect`, which are gone. Replace the segment list with `['skirmish-difficulty', 'skirmish-format']` and `expect(res.length).toBe(8)`. The same check runs green in `simple-home.spec.ts`.
2. Item 43 (`home`, `home-last`, `home-quick`, `home-daily` at 745x250) failed on my first build and passes after the short-phone step above; no row change needed.
3. Optional: add `home-ladderAi` to item 43's `PLATES` list and to the Home rows (`{ name: 'home-ladderAi', hash: 'screens/home-ladderAi/mid/{vp}', strict: true, primary: true, home: true }`); the gallery variant is appended in `src/dev/screens/page.tsx`.

## Shots

Committed phone shots (844x390) in `docs/design-history/item61/p2/`: `home-len-open`, `home-quick-open`, `home-ladderAi`, `home-sheet`, `skirmish-setup`, `first-visit-after-onboarding`. I also looked at the desktop shots, the Daily and Last Base Standing menus and the War Path card's visit; they are not committed.

## Not done

- The next locked tab still reads "4 wins" in the game until `shell.ts` passes `wins` (request below). The component and its test are done.
- WebKit and the phone WebKit project were not run here (only Chromium is installed in this container).
- `docs/DESIGN.md` was not edited (not mine). It needs: A9 #3 (Mode select is now the Skirmish setup alone, no speed row), the Modes panel text (rows only select; Ladder · vs AI), A15.13's Home budget (no capsule slots), and the unlock order in A8 / ui-plan 2.6 (War Path card right after the Ladder). `docs/ui-plan.md` 2.2, 2.3, 2.6 and 4.1 are updated.

## Requests

- `docs/requests/i61-p2-shell-wins.md`: `shellTabs` should pass `wins: unlockWins(save)`.
- `docs/requests/i61-p2-result-next.md` (P3b): "Next battle" without a match request should go Home, not to `modeSelect`, which is now the Skirmish setup.

## Questions

None blocking. One for the owner when convenient: the Ladder · vs AI mode gives trophies like Ranked does (it is the same Ladder). If trophies should later come only from play against people, that is a small rule change in the meta layer, not in P2's files.

READY FOR REVIEW 6df9995
