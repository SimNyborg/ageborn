SHIP ca81c3c1

# R9 SCREENS (ca81c3c1 against live R8, 545b4ed7)

Reviewer: cloud reviewer R7-SCREENS, 2027-01-02. Production builds of both, served at `/ageborn/`. Brief:
`docs/briefs/r9-release-reviews.md`, review 3. New faults only.

## Verdict

SHIP. The 568x320 work is a clear step up: Home's bottom row fits with the Ranked chip whole and Customize uncovered,
the full tray's cards reach 44 px (R8: 36x49), the power stacks above Charge inside the screen, the Capsules Odds button
and the Album grid fit, and the ledger card at 568x320 no longer overlaps itself. 667x375, 844x390 and 1280x720 look as
in R8 apart from the intended fixes. One new fault to fix soon, below; it does not block.

## Checked

| Screen | Sizes | Result |
|---|---|---|
| Home, Army, Capsules, Album | 568x320, 667x375, 844x390, 1280x720, R8 beside R9 | fits; no leaderboard on Home; 568x320 better than R8 (`r9-screens/568x320-r8-above-r9-below.webp`) |
| Battle, starter tray (first battle, fresh save) | same | starter card 44x59 at 568x320, nothing under 44 px elsewhere |
| Battle, full tray (Quick Battle at match 30) | same | every HUD button 44 px or more at every size (R8 at 568x320: four cards at 36x49); at 568x320 the power (44x44) sits above Charge, inside the screen (`568x320-full-tray.webp`) |
| Result with the story, a real win and a real loss | 568x320, 667x375 (and the others as in R8) | headlines true ("You took the lead at 2:09", "Their army led all match"); 667 and up unchanged |
| Settings and Credits | all four | as in R8 |

## Findings

### 1. Fix soon: at 568x320 the ledger card's bottom is hidden under the action bar

- **What:** the card at 568x320 was whole on the branch (4c619798), but in the candidate its lower edge and the recap
  box's bottom sit under the action bar; in a loss the ink runs into the cut (`r9-screens/ledger-568-bottom-hidden.webp`:
  left 4c619798, middle and right ca81c3c1).
- **Why:** short-phones push 4 added, below 340 px, a scrolling left column with `.result__left > * { flex-shrink: 0 }`
  (`result.css`, the last block). The recap no longer shrinks to fit, so the card takes its natural height and the rest
  scrolls, with the scrollbar hidden: nothing tells the player there is more.
- **Fix:** let the recap that holds the ledger keep shrinking there:
  `@container ui-root (max-height: 339px) { .result__left > .result__recap:has(.story-card) { flex-shrink: 1; min-height: 0; } }`
  (or exempt the recap from the rule), so the card fits the space as on 4c619798; add 568x320 with the story to the
  short-phones reach test, checking that the card's bottom is above the action bar.

### 2. Nit: the new Dive lines are cryptic

"Shoot the plane down; Back saves troops not fighting." and "shoot it down, or tap Back to pull out troops not yet
fighting" (both behind drop 3, off for players). The War Path tip reads well; the tutorial pair would read better as
"Shoot the plane down, or tap Back to pull out troops that are not fighting yet." (one sentence, no semicolon).

### 3. Nit: the Amber hint touches the opponent panel on Home at 568x320

The first-visit bubble "Amber: upgrades your cards" now sits on the "Opponent" label (the panel moved up with the new
bottom row). It goes when tapped, so it is a nit; nudge the bubble up 6 px or anchor it to the wallet's left.

## AI-tells pass (Part 8) on what is new

The new and changed strings (the Dive tips, the shorter leaderboard lines, the Firing Line and Square tips) are plain,
sentence case, without em dashes or stock words; "a Firing Line" now names the formation the game shows. Nothing new
looks generic or placeholder-like at game scale.
