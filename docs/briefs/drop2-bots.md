You are cloud builder DROP2-BOTS for Ageborn, the same session and branch as DROP2-NUMBERS (`drop2-play-review`). DROP2-NUMBERS passed (docs/reviews/drop2-numbers-r1.md on origin/rev-depth-b); it merges into the version after R7.

**Why.** Your step 4 showed it: the bots almost never field the Steam Driller, the Steam Tractor and the Sapper, so a player meets half of drop 2's new rules only in their own deck. Between two cards of one group the one with the slightly higher matrix cell wins every train (the Driller's gap to the Harpoon Gunner is 46 bp, the Tractor's to the Steam Golem 239 bp).

**Build, in this order**

1. **Two words first** (nit 2 of the review). `warPath.teach.firingLine`: "Send two line troops together: side by side they kneel into a Firing Line and fire harder." `warPath.teach.square`: "When their cavalry charges, keep two line troops together: they close into a Square." Look at both Level previews at 667x375, 844x390 and 1280x720: two lines at most, nothing clipped. In the report, say that Gunpowder L2 and L7 are one job in the stand-in (nit 1).
2. **A near-tie rule in the train choice.** Not the flat repeat term: 1,000 bp would override real counter choices in every tray of the game. When two candidates of the same group score within a small band of each other (start at 300 bp; measure 250, 300 and 400), the one trained last loses the tie. Deterministic, integer, no new random draw. It acts only when drop 2's overlay is in the content, as the other drop 2 reads in `src/ai/signatures2.ts` do; the hook in `brain.ts` is one call. Live bots, drop 0 and drop 1 goldens, hashes and decisions do not move: prove it on 100 live and 50 drop 1 matches, hash for hash, and with the goldens.
3. **The Sapper.** His cells are all neutral, because the duel matrix cannot measure a tunnel, and `tunnelTrainBonus` takes 6,000 bp off outside Charge. Give him a read of the tunnel's worth (the enemy's turrets and Hold, as `tunnelOpen` already sees them), and keep the penalty. Smallest version that works. If it needs more than one small function, stop and describe it instead.

**Bars**
- Card beside its rival, tiers III, V and VII against V, 20 seeds x 2 sides: the Driller and the Tractor trained in at least 40 of 60-equivalent matches, their tells (Focus 4; a spoiled swing) in at least half; the Sapper at least 25 of 60. No single card falls to under a third of its group's trains because of the rule.
- The bots do not get worse: each tier against itself without the rule, 400 matches a tier at III, V, VII and IX on `w1.industrial` and the Standard War: 50% within +/-3, or better.
- G1 of every drop 2 card within its band, and the two Gunpowder lane rows from DROP2-NUMBERS unchanged (mono decks cannot tie, so they should be identical).
- Think time per decision within 3% of today.
- Rook, the Twins and Ledger in the War Path: which of them now show a Focus, a spoiled swing or a surfacing, in how many of 120 matches, and do the level rows stay within +/-10 (Industrial L7 sits at -8.0 already: read it first).

**Not yours:** content numbers, art, `src/sim/**`, the Samurai content. Requests go under docs/requests/.

**Finish:** typecheck, lint, `src/ai`, `src/content`, `src/sim`, `tools/test`, `tests/integrity`, build. Report section "DROP2-BOTS" in docs/reports/cloud-drop2-4b.md, a decisions entry, READY FOR REVIEW <a commit that exists>, push and stop. Be economical: the account has a weekly limit; skip rows that decide nothing.
