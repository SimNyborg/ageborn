# DROP2-SAPPER-GOAL: the bot saves for the Sapper when he is worth it

For the DROP2-BOTS session, on its own branch `drop2-play-review`, started again from `origin/main-ipy06f` (ca81c3c1 or later; all your pushes are in it). Small: one rule, drop 2 content only.

**Why.** The Sapper tunnels under the line and comes up at the enemy's gate. On drop 2 the bots field him in 8 of 60 matches, because he costs more than the bot has when it picks. A player who never meets him never learns the answer to him.

**Ruled** (docs/reviews/drop2-bots-r1.md, section 4, on `origin/rev-depth-b`): do not use AI-3's Epic ask. It saves for a card whether or not the card is any good in the match, and it cost the bot wins. The card's worth goes into the **counter goal**: the bot saves for the Sapper only when his tunnel worth (your number, already in `signatures2.ts`) beats the best card it can afford now by the counter edge. At most once an age.

**Do:**
1. Read how the counter goal works after AI-3's merge (`brain.ts`), then add the worth there, behind a rule in `AI_RULES` so that it can be measured against itself off.
2. Measure on fresh seeds, drop 2, tiers III, V and VII with plans that hold the Sapper: the share of matches he is fielded in, and the bot's wins with the rule on against off, at least 300 matches a tier. It ships when he shows in at least 25% of those matches and the rule costs no more than 2 points at any tier.
3. If the worth is never high enough, say why (a turret in the way, the gold, the timing) and stop. Do not raise the worth to reach the number.
4. Live, drop 1 and plans without the Sapper must play tick for tick as before (your identity rows).
5. The Steam Driller and the Steam Tractor are in the same list of rarely fielded cards. Only read their share once with the rule on; no change.

Report: a new section in your report, ending with READY FOR REVIEW <commit>. Push and stop. Be economical: the account has a weekly limit until 5 January 21:00 UTC.
