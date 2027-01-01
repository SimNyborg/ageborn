FIX (level-step 0e92a5f0d5cc6c5adc87d99dc0fc28bd6d2b04a4; the head `b2af4128` only adds the READY line)

# LEVEL-STEP round 1 (item 58 phase B part 8a, the level step's call sites)

Reviewer REV-DEPTH-B, 2027-01-01. One S2 (the VS line collides with the VS emblem at 667x375), no S1. Everything else
the orchestrator asked about holds.

## How I checked

- Worktree at `0e92a5f0`. `main-ipy06f` has moved since the builder's merge (`ebc94563`); the branch needs a fresh
  merge before it lands, but nothing here touches the files main changed since.
- `tsc --noEmit`: pass. `eslint src tools tests`: clean.
- `vitest run src/meta src/ui/screens tools/test tests/integrity`: 175 files, 2,268 passed, 2 skipped.
- Mutation check of the switch-off fingerprints, one change at a time, each reverted after:
  1. the Commander's ±1 roll dropped on the switch-off path (`matchmaking.ts`): `levelStepOff` fails;
  2. `updateMmr` fed `tier + 1` on the switch-off path (`rewards.ts`): `levelStepOff` fails;
  3. the About line rendered without the switch (`SettingsScreen.tsx`): `vs/levelStep.test.tsx` fails;
  4. the found player's gap named without the switch (`VsScreen.tsx`): `vs/levelStep.test.tsx` fails.
  The fingerprints are real and cover Ladder opponents, MMR, the other modes, VS and Settings.
- Read the diff of `matchmaking.ts`, `rewards.ts`, `levelStep.ts` (unchanged), `VsScreen.tsx`, `SettingsScreen.tsx`,
  the strings and the new tests.
- Playwright on the dev screens page (`?dev=1&hold=1#screens/vs-player/mid/fill`) with `DEPTH_B_LIVE` flipped on in
  my worktree only and the found card's arena level forced to 2, so the fixture reads "Average level 3.9 · 2 above the
  arena" (the longest form the line takes below L10). Frames of exactly 844x390, 844x340, 667x375 and 1280x720.

## What holds

- **Switch off:** no change for a player. Every new branch in `matchmaking.ts`, `rewards.ts`, VS and Settings is gated
  on `DEPTH_B_LIVE`, and the four mutations above show the tests would catch a slip.
- **Switch on, matchmaking:** `ladderOpponent` calls `pickTierAndLevel` with the arena's tier range, bot level,
  `maxLevel` and the plan average for the war's format; the level goes to the labelled General, the Commander and
  the found player through `extra.level`. The ±1 roll still draws, so the stream after it is kept (tested: same
  opponent and plan at the same tier). The level stays in L1 to `economy.maxLevel` and within ±2 of the arena (tested,
  all lifts occur; L9/L10 arenas never pass L10). The Warden keeps his fixed tier and level. Warm-up still drops the
  tier after the pick.
- **Switch on, MMR:** `rewards.ts` moves MMR with `updateMmrVsRating` against `opponentRating(tier, opponent.level,
  plan average of the save before the match, that save's arena level)`. The inputs are the same ones matchmaking read
  (the same save state, `r.opponent.format`, the fought tier and level), and `tools/test/depthB.test.ts` checks that
  this rating equals the rating model's shown rating within 1 point (two roundings). I found no path where the player
  can change plan, cards or arena between the pick and the result without a new pick (the seed is keyed on
  `matchesPlayed`, so a cancelled search re-picks from the new save).
- **Strings:** the three new keys follow `docs/copy-guide.md` (sentence case, no em dash, no exclamation, plain
  words) and reuse item 61's pattern ("Level n · d above the arena"), so the AI card and the found player's card speak
  alike.
- **VS line, meaning and honesty:** "Average level 5.9 · 2 above the arena" uses the true mean of the cards the
  found player fields, and names only a gap upward, as item 58 3.3 says. It claims nothing a real player could not
  have (a player's cards above their arena's level is ordinary), so it fits the online preview rule. A new player
  reads "above the arena" the same way as on the AI card; the About line explains why levels differ.
- **VS line, fit:** one line at every size (241 px at phones, 276 px at 1280x720). At 844x390 it clears the VS
  emblem by 4.5 px, at 844x340 by 10 px, at 1280x720 by 55 px.

## FIX

**S2-1. At 667x375 the found player's level line runs into the VS emblem.** The pill starts at x 357 while the
emblem's crossed swords end at x 393 and y 307, so the pill's left end sits under the sword hilt and the "A" of
"Average" is cut (`docs/reviews/level-step-r1/vs-player-lift-667x375.jpg`). The report's fit check covered 844x390,
844x340 and 1280x720 but not 667x375, which the orchestrator named. At 844 wide the margin is only 4.5 px, so any
longer value (a Danish string in v1.1, a two-digit level) will collide there too.
Fix: let the gap drop to its own line when the card is narrow. For example render the line as two spans,
`Average level 5.9` and `2 above the arena`, with the separator hidden and the second span on a new line below a
container width (or when the card's half is narrower than the pill), keeping the pill inside its half with
`max-width` so it can never cross the emblem. Check again at 667x375, 844x340, 844x390 and 1280x720, and add
667x375 to the report's screenshots.

## Nits (no fix needed before merge)

1. **The MMR test re-derives the rating the way `rewards.ts` does**, so it cannot see a drift between matchmaking
   and the result. Add one assertion that ties the two ends: for picks without warm-up, `opponentRating` at the
   result equals `pickTierAndLevel(...).shown` for the same save, within 1 point. That is the property the
   orchestrator asked about; today only the tools test holds it, and only against the model.
2. **A found player's rating uses `opponent.level`, while its cards spread −1/0/+1 around it** (25/50/25). The mean
   is the level except where the spread is clamped: at L1 the mean sits above the level, at L10 below. The effect is
   small (part of a level at the edges only); say so in the report, or clamp the spread so the mean equals the level.
3. **Warm-up now stacks with a downward lift.** The pick chooses tier and level together, then warm-up drops the tier
   by one while keeping a lift that was chosen for the higher tier. The rating the MMR moves against stays correct
   (it reads the fought tier), so nothing drifts; the warm-up opponent is just a bit weaker than before. Worth one
   line in `docs/decisions.md`.

## Not checked

- The switch-on screenshots at 844x340 and 1280x720 come from my local flip, not from the builder's dev variant; the
  layout is the same code.
- Danish text length (v1.1).
