FIX 4c619798

# The ledger at 568x320 and the wallet-chip check (after R8 SCREENS findings 1 and 4)

Reviewer: cloud reviewer (R7/R8 SCREENS session), 2027-01-02. `origin/match-story-card` at 4c619798 (head 28ef1825
adds the report). Production build, three real Ranked matches from Home.

## Verdict

FIX, for the test only. Finding 1 is fixed: at 568x320 the card is clean in a win, a loss and a comeback, and 667x375 and
up are unchanged. Finding 4 is not: the wallet-chip check still fails at random (2 of 8 chip runs in one repeat). Players
see nothing of that, so the card itself could ship; the release gate should not stay flaky. One rule question (a loser
can be named as the one who turned the war) is answered below with a fix.

## 1. 568x320: fixed

- Win ("You took the lead at 1:44"), loss ("Their army led all match") and comeback ("You came back from 2:26") at
  568x320 (`match-story-568/568x320-win-loss-comeback.webp`): the short line, the bottom rail and the recap heading are
  gone there, the chart fills the card, nothing overlaps and no pennant hangs out. Who led reads from the headline and
  from the ink above or below the lane.
- 667x375 and up are as in R8: the comeback still shows "Your base was down to 20%" and the bottom rail
  (`match-story-568/667x375-comeback-unchanged.webp`).

## 2. Blocks (the gate): the wallet-chip check is still flaky

- **What:** `matchStory.spec.ts:234`, run twice over (`--repeat-each=2`, production build, 1 worker): the chip case
  failed at 844x340 and at 1280x720 in the second pass; the probe reported every ancestor up to `HTML` as cutting the
  chip, so it measured a chip that was not yet (or no longer) in its place on screen.
- **Why:** the new wait, "every animation on the chip has ended", is also true before the entrance animation has
  started (an empty `getAnimations()` list) and after the chip has been moved out, so it can pass at the wrong moment.
- **Fix:** wait for the entrance itself: poll until `getAnimations().length > 0`, then await
  `Promise.all(w.getAnimations().map((a) => a.finished))` inside `evaluate`, and probe at once; or have the collect
  layer set `data-landed` on the chip when it arrives and wait for that attribute. Then run the case with
  `--repeat-each=5` before calling it fixed.

## 3. The loser who "turned the war": yes, a real loss can show it

- **What the rule does:** `turningPoint` in `src/app/matchStory.ts` takes the last army lead change before the winner's
  decisive tick, whoever made it (`leader = last.side`). The forced spec loss shows it because the match ends the moment
  a base is set to 0, but a real match can too: the loser's army can take the army lead shortly before the winner's
  base lead becomes decisive (a late surge while their base is already falling). The report's own SK14 numbers say the
  turning-point leader is the loser in 3-4% of decided mirrors (96-97% won). In those matches the loser's card reads "You
  turned the war at …" or "You took the lead at …" over a Defeat, which is false to the player.
- **What it should say:** the turning point must belong to the winner. Take the winner's last lead change before the
  decisive tick; if the loser's army led after it, the winner won on the base, so say that: "Their base pulled clear at
  {time}" on the loser's card, "Your base pulled clear at {time}" on the winner's (the strings exist:
  `stakes.story.tp.base.*`), at the decisive tick.
- **Fix:** in `turningPoint`, when `last` is not the winner's, return `{ by: 'base', leader: winner, atMs:
  ms(decisive) }`; add a recorder test where the loser's army leads over the last minute and the winner's base wins, and
  assert the headline favours the winner. SK14's "turning-point leader won" should then be 100% by construction.
