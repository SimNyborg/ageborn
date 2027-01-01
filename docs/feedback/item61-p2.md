# Feedback: item61-p2

## Round 1 (f908f076): FIX (one item)

Orchestrator, 2026-12-28. The cloud review (branch rev-item61-p2, docs/reviews/item61-p2-r1.md, images under docs/reviews/item61-p2/ on that branch) follows in full. Fix finding 1 (every Skirmish difficulty button at least 44 px wide, and make your hit-area test check width as well as height). Also take nits 2 (one name for Last Base Standing on the chip and in the menu) and 3 (the Modes panel must show all five rows at 844x390 without a scroll, or make the scroll obvious) and 4 if cheap. Finding 5 (ui-budget.spec.ts UA-01) is the orchestrator's: it applies your listed replacement when it merges. Push and end your report with a new READY FOR REVIEW line.


Reviewer: cloud reviewer REV-I61-p2, 2026-12-28. Branch `origin/item61-p2` at `f908f076`, compared with its merge-base `99bd700` (Step 0). Both sides were built and served with `vite preview`. Before and after shots were taken at 844x390 (DPR 2), 1280x720 and 667x375, the chrome counts were measured with the item 61 capture scripts (`gallery.mjs`, `flow.mjs phone`) and `tests/e2e/controls.ts`, and the real flows were walked on a touch phone viewport.

### Summary

P2 does what the plan asks, and does it carefully. Home has lost its capsule slots and its three different setting controls: one chip opens a small, well-placed menu for length, difficulty or Daily tier. The Modes panel is five plain rows that only select. "All options" is gone, Ladder · vs AI is a real mode with no search, and the Mode select screen is now just the Skirmish setup. Every chrome target is met, and so is every Home state, at both sizes. Unlocks come one per visit: the first Home after onboarding shows the Ladder alone, and the War Path card arrives on the next visit. Back, Esc, browser back and taps outside close the menu and the sheet cleanly. No rules, saves, sim or AI changed. Typecheck, lint and the unit suites are green, and the named e2e specs pass. The tests bite.

One thing blocks a PASS. Three of the five difficulty buttons on the rebuilt Skirmish setup are narrower than 44 px, and the builder's own hit-area test only checks height (finding 1). The rest are nits.

Two changes make common actions one tap longer: changing the war length (chip, then row) and opening a capsule from Home (Capsules tab, then the capsule). The plan prescribes both (A9 #2's fallback "now always"; capsule slots leave Home, and the tab and its badge become their home), so I count them as justified, not as findings. The owner summary should still say so plainly. Starting a battle, changing mode and switching decks cost the same taps as before. Skirmish is quicker to reach: one row instead of All options, then Set up.

### Gates

| Check | Result |
|---|---|
| `npm run typecheck`, `npm run lint` | clean |
| `npx vitest run src/ui src/app tests/integrity` | 172 files, 1,928 passed, 2 skipped |
| e2e, Chromium, `--workers=1`, against the branch preview: `simple-home`, `homeLive`, `modes`, `onboarding`, `army`, `flows`, `darkMode`, `ux`, `controls`, `boot`, `tester`, `ui-budget` | 407 passed, 1 skipped, 4 failed. The 4 are `ui-budget` UA-01 at four sizes: the old Mode select radios no longer exist. The builder reported the row change (see nit 5) |
| Mutations | `ladderAi` request given `online: true`: 2 tests in `simple-home.test.tsx` fail. `DECK_HINT_VISITS` set to 99: the deck hint test in `interactions.test.tsx` fails. Both restored |
| Merge with current `origin/main-ipy06f` (`e952ece`, four feedback commits ahead of the base) | `git merge-tree` reports no conflicts |

### Targets (chrome, `controls.ts`)

Baseline from `baseline.jsonl`, confirmed by my own capture of the base build. Measured on the branch build at 844x390 / 1280x720.

| State | Target | Baseline | Measured |
|---|---|---|---|
| Home, Ranked (`g-home-mid`) | 17 | 20 (+4 tiles) | 17 / 17, 0 tiles |
| Home, Ladder · vs AI (new, `home-ladderAi`) | 17 | (Ranked 20) | 17 / 17 |
| Home, Quick | 17 | 18 (+4) | 17 / 17 |
| Home, Daily | 17 | 19 (+4) | 17 / 17 |
| Home, Last Base Standing | 17 | 21 (+4) | 17 / 17 |
| Home, Skirmish | 17 | 17 (+4) | 17 / 17 |
| Home, first visit after onboarding (`r-21b`, real flow) | 16 | 20 (+2) | 16 |
| Home, the War Path card's visit (`g-home-campaign-mid`) | 16 | 19 (+4) | 16 / 16 |
| Home, new player (`g-home-new`) | none | 18 | 15 / 15 |
| Modes panel | 6 | 5 / 7 | 5 rows + Close (spec caps it at 6 at both sizes, green). On a phone the Skirmish row is below the fold (nit 3) |
| Skirmish setup (1280x720) | 11 (14 − 3) | 14 | 9 on its own root; 11 for the whole page including Back and Play (+10 General tiles) |

No new controls under 44 px tall anywhere on Home; no low-contrast text found by the counter. Small text (11 px) on Home is down from 6 to 3-4 items, all AI chips and the arena tag, which no item 61 package changes.

### Findings

**FIX**

1. **Skirmish setup: difficulty buttons narrower than 44 px.** `src/ui/screens/modeSelect/ModeSelectScreen.tsx` and `modeSelect.css`, the `skirmish-difficulty` segmented control. Measured widths: Easy 30, Hard 31, Expert 41 px at 667x375 and 844x390; Easy 32, Hard 34 px at 1280x720 (all 44 px tall). This breaks the plan's "every target at least 44 px (48 preferred, rule 5)", and Easy and Hard are the buttons a new Skirmish player taps. The screen is new in this package, so the miss is P2's. `simple-home.spec.ts` ("every difficulty and length button can be hit") only checks `offsetHeight` and hit-testing, so it stays green. Fix: let the difficulty segments share the full width of the settings column, the way Format already does (each segment `flex: 1 1 0` with `min-width: 48px`; if five do not fit next to the "Difficulty" label at 667 px, put the label above the control). Then add `offsetWidth >= 44` to the spec's check, and use the same check in the UA-01 replacement the report proposes for `ui-budget.spec.ts`.

**Nits**

2. **The length chip and its menu use two names for one choice.** `home/plate.tsx` `LengthChip`: the chip shows `ui.hub.format.last` ("No clock"), while the menu row and the info caption call it "Last Base Standing". A player picks "Last Base Standing" and the chip then reads "No clock". Recognition over recall: use one name. Show the row's own name on the chip (`formatName(content, t, p.format)`, which fits the 220 px chip), or rename the row "No clock" with "Last Base Standing · 7 ages" as its detail.
3. **Modes panel on phones: Skirmish is below the fold.** At 844x390 four rows show and Skirmish needs a scroll; at 667x375 Daily is half cut. The cut row hints that the list scrolls, and Skirmish was two taps deep before, so this is not a regression. But this is now the only list of modes, and five rows almost fit: reducing the row height (about 64 to 56 px) and the space around the group headings on short screens would show all five at 390 px.
4. **Skirmish setup on desktop looks sparse.** At 1280x720 both segmented controls are the small size, pushed to the right edge, with a wide empty band between the label and the control and a half-empty screen below. After fix 1, consider the medium size for the two pickers at regular widths, so the screen reads as a finished setup page and not a phone layout stretched out. Polish, not a blocker.
5. **`ui-budget.spec.ts` UA-01 is red until its row changes.** This is expected: the builder may not edit that file and listed the replacement in the report. The orchestrator should apply it together with the width check from finding 1, or main's e2e goes red on merge.
6. **The Ladder · vs AI row shows the same reward line as Ranked** ("Trophies and capsules"); only the AI chip and the "vs AI" heading tell them apart, and the "no waiting" line lives only in the aria label. This is acceptable under the owner's 2026-10-07 rule (no description lines in the panel), and the switcher reads "Ladder / vs AI". Noted for the owner, no change asked.
7. **Known and filed, not P2 defects:** the next locked tab still reads "4 wins" until `shell.ts` passes `wins` (`docs/requests/i61-p2-shell-wins.md`); Result's "Next battle" without a request still goes to `modeSelect` (`docs/requests/i61-p2-result-next.md`); the unused keys are listed in the report and in the `retired` set of `strings.test.ts`. The open owner question in the report (Ladder · vs AI gives trophies like Ranked) is a fair one to pass on.

### Scope check

All source changes are in P2's paths: `home/**`, `modeSelect/**`, `warPath/ModesSheet.tsx`, `shared/Decks.tsx`, `model/{homeMode,warPath}.ts` (the mode union, `battleRequest` and `UNLOCK_ORDER` only), `components/Nav.tsx` and `router.ts` (the optional Step 0 fix, as the plan allows), plus its own i18n sections. The other changes are allowed by "How every package works": its own ui-plan sections, one `decisions.md` entry, one appended gallery state in `src/dev/screens/page.tsx`, assertions about its own screens in shared tests (`interactions`, `screens`, `a15`, `warPathModel`, `strings`, `router`, `foundations`, `flows.spec`, `onboarding.spec`, `tester.spec`, `modes.spec`), the new `simple-home` unit and e2e tests, its shots and two requests. No `package.json`, lockfile, DESIGN, sim, AI, meta or save change. Strings go through i18n, follow the copy guide (sentence case, "level" instead of "Lv", no em dashes), and pass the AI-tells read: every new line names Ageborn's own lengths, tiers and Generals. No visuals are hard-coded outside the existing components and icons. `ModeArt.tsx` and the mode-card CSS are deleted, `CapsuleSlots` is fully removed, and `LengthPicker` stays because `online.tsx` still uses it. No way back was removed: Conquest keeps its row while the fold is off, and the setup is reachable from the Skirmish row and the plate's Change.

### Flows walked (844x390, touch)

- Fresh save through onboarding (`flow.mjs`): the first Home shows the Ladder unlock line alone, with no War Path card and no capsule slots, and the Capsules tab carries a badge ("2"), which is where the capsules now live. The War Path card's own visit shows its unlock line and ring.
- Returning save: the chip opens its menu, and a row picks and closes it ("Medium War"). Browser back closes the menu and stays on Home, and so does a tap outside. Esc closes the Modes sheet. The first tap on Skirmish opens the setup, and browser back returns to Home with Ranked still selected. Ladder · vs AI selects ("Ladder / vs AI"), and Battle goes straight to VS with no search. No page errors.

### Images for the owner

- `docs/reviews/item61-p2/home-ranked_phone.png`: Home before and after (capsule slots gone, one length chip).
- `docs/reviews/item61-p2/home-length-chip_phone.png`: the four length segments before, the chip and its menu after.
- `docs/reviews/item61-p2/modes-sheet_phone.png`: the Modes panel before (All options) and after (five rows, Ladder · vs AI).
- `docs/reviews/item61-p2/mode-select-skirmish-setup_desk.png`: "Choose a battle" before, the Skirmish setup after (finding 1's narrow difficulty buttons are visible here).

## Round 2: PASS, merged (orchestrator, 2026-12-28)

Review `docs/reviews/item61-p2-r2.md` (on `rev-item61-p2`) passed 570201e9. Merged into main-ipy06f with the
report's UA-01 row applied (the Skirmish setup's 8 picker buttons, width and height). Nit 1 (at 667x375 the Standard
levels row starts where the action bar begins) goes to the item 61 wrap-up. Nothing more for this branch.

DONE item61-p2
