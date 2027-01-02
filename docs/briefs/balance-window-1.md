# BALANCE-WINDOW-1: the numbers pass after drops 1 and 2, prepared now

For the DEPTH-B-RECHECK session, on its own branch `depth-b-recheck`, started again from `origin/main-ipy06f`. **Nothing goes live in this package.** It ends as one patch of numbers on drop 2's content, with its evidence, ready to merge the day after drop 2's switch-on. The owner approved fixing drop 1's list in the first round after its switch-on (docs/owner-queue.md, decision 3).

**Why now.** The strongest outlier in the game is live: with the Ursa Paladin in the plan a side wins 23.4 points more in the Medieval Age (800 matches, mine), and 27.5 on drop 1. A card like that is the opposite of strategy. MUSTER-P0 showed that a rule does not fix it; numbers must.

## Part A, half an hour first: is there a window without a rule?

Your count showed the killer's front and base damage jump after a Legendary falls. Play `ctrbank_leg2` with a push for 20 s after the foe's Legendary dies, no rule at all, against the same script without it: 800 matches, twice. If it is +3 or more on both sets, say so; the match story and a caption can then teach it truthfully. If not, drop it.

## Part B: the list

On drop 2's content (`--signatures 2`), one-age windows, all cards of Stone to Modern read once (the per-card rows), then tuned:

1. **Design 58 change 4's outliers:** Ursa Paladin, Torch Runner, Elk Chieftain, Hunting Wolves, and any other card outside ±6.
2. **Drop 1's list:** the Destrier Knight, the Kennel Master, the War Elephant, the Wedge's second hit against a braced front (PLAN.md 878, 914, 1014; PLAN-2.md 1002).
3. **Drop 2's list:** the Hussar first, with the Mammoth Matriarch; the Land Dreadnought's crew and the Harpoon Gunner's lost answer; the Wall Gunner against the heavies (PLAN-2.md 8.9 and the "Next steps" before section 9).

Rules: one number per card where it can be done, the smallest step that works. Content only, no new rule. Identity before strength: a card that is weaker and still does its one thing is right; one that is balanced and dull is wrong.

## Targets

- Every card's row: the point estimate within ±3, the 95% interval within ±6, on two fresh seed sets.
- Unchanged or better: the lane rows of every age (Gunpowder's level-up row stands at 71.3% against a bar of 70), G2 to G4, the held balls at most 45% against VII, spam, the War Path's bands (`tools/signatures/warPathMap.ts`), match length.
- No card's Strong or Weak line becomes false.

## Report

`docs/reports/cloud-balance-window-1.md`: a table with one row per changed number (card, number, before, after, why, its row before and after on both sets), what was left alone and why, and the release note a player would read, in plain words. The patch as `tools/patches/balance-window-1.json`, and the same numbers written out as the edit of the content files for the day.

End with READY FOR REVIEW <commit>. Push and stop. Be economical: the weekly limit resets on 5 January 21:00 UTC. If the whole list does not fit, do part A, the outliers and the lane check first, and say what is left.
