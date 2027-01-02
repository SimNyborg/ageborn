# SMALL-FIXES-4: what a sweep of every gallery page found

For the R6-LEFTOVERS session, on its own branch `r6-leftovers`, started again from `origin/main-ipy06f`.

**How it was found.** `tests/e2e/overlap.spec.ts` scans 12 pages at four sizes. The match story stood unreadable under every War Path level on phones from R8 to R10, because no page showed it. So on 2027-01-02 the same collector ran once over all 193 gallery pages at 568x320, 667x375, 844x340, 844x390, 932x430 and 1280x720 (15 minutes, 4 pages at a time). Most of what it reports is accepted or is a moving piece caught mid-air. These are real:

| # | Where | What a player sees |
|---|---|---|
| 1 | Customize › General at 844x340 and 568x320 | **The player's own name is half hidden behind the portrait**; only the title ribbon under it reads |
| 2 | Army's band at 568x320 | The class icon covers the last digit of the price: 150 reads "15", 110 reads "11". Show the whole price or none |
| 3 | Army's band at 568x320 | The Fort slot's "400" is cut, and the Average level panel lies over the slot |
| 4 | Card detail at 568x320 | The rarity pill is cut to a star and a letter, in the header's row of pills |
| 5 | VS at 844x340 and 844x390 | A long personality line ("Has ended every age so far") runs onto the base's picture |

## Do

1. **Make the sweep a tool of the repo:** the same collector over every gallery page, switched on by an environment variable (off in CI), at those six sizes, with the accepted findings of `ALLOW` taken out and the moving pieces (`ui-collect`, the map's birds) left out. It prints a table of what is new. One command, named in the spec's header.
2. **Fix 1-5.** Look at each picture before and after, at all six sizes, with a long name ("Grand Marshal Thunderfoot") as well as a short one.
3. **Read the rest of the sweep** and say what else is real. Fix what is small; list what is not.
4. **Widen what CI checks:** `result-warPathLossStory`, `customize-general` and `vs-general` into `PAGES`, and 568x320 and 844x340 into `SIZES`, if the run stays under two minutes more. Otherwise choose, and say what you left out.

Typecheck (both configs), lint, the vitest files you touch, the e2e specs of the screens you touch. Report: a section in your report with the pictures' findings in words, ending with READY FOR REVIEW <commit>. Push and stop. Be economical: the weekly limit resets on 5 January 21:00 UTC.

## Added 2027-01-02 (R11 delta review, round 2)

6. **The wave tip counts troops that gather.** `TrickleDetector` (`src/app/trickle.ts`) counts every spawn 2 s apart, also while the player's army stands on Hold at the flag. In 5 of 57 measured losses it told a player who had gathered "units sent one by one fall one by one"; the in-battle hint "Save gold, then send them together." fires on the same count. Skip spawns while the player's stance is `hold` (the state it is fed needs `sides`), one unit test, and read `tools/heldLineTips.ts` before and after.
7. **The level badge's empty stars are easy to miss** at 568x320 and 667x375 (R11 screens review): pale on slate, 15 to 18 px. Give an empty star a darker well or outline so three places to fill read at a glance, on the Result's badge; check that the War Path map and the level sheet, which draw the same star, still look right. Do not make the stars larger: the row was fitted to the pixel in R11.
