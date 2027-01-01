# Request: the Grenadier at 262 HP in signatures drop 2 (from MERGE15, ruling 2 on push 41)

**To:** drop 2's balance lead, as its own small package. **File:** `src/content/raw/signatures/drop2.ts:121` only.
**When:** before drop 2 switches on; R7 and merge15 do not wait for it.

**Why.** The new level-up lane row (`exploits --lane-level-up`: mono Anti-heavy against a mono Heavy one card level up)
fails in w1.gunpowder on drop 2 only: 13.8% (live drop 0 94.2%, drop 1 90.8%). The cause is a 1 HP breakpoint: inside
Smoke Screen, a Cuirassier one level up deals 339.7 with its charge and one plain hit, and an L7 Grenadier has 328.9
HP. At 262 HP (from 253) he has 340.6 and survives to the third hit. He is the Cuirassier's first named counter.

**Measured by the orchestrator** (262 HP, drop 2, 2,000 matches, two seed blocks): one level up 72.1% and 70.9%
(together 71.5% [68.7, 74.3]); equal level 75.0% and 72.6%; mono Heavy vs tier VII 4.1% and 3.9%. 270 HP adds nothing.

**Measure there:** the two Gunpowder lane rows on two fresh blocks of 500 seeds; the Grenadier's G1 row within ±3; in
G2 the rows of his named counters (Corsair, Highlander, Voltigeurs) and of the cards that name him (Cuirassier,
Dragoon); the drop 2 matrix and every pin containing drop 2. Both item 15 matrices (`counters.m15.sig2.json`,
`counters.shogun.sig2.json`) go stale too: regenerate them in the same push.
