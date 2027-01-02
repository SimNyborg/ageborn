# R10 release reviews: two of them

Candidate: the commit named in the wake message, on `main-ipy06f`, against live R9 (`main` at `57e3e64c`). Every package in it has passed its own review; these two look at the sum. Verdict first line: `SHIP (<commit>)` or `FIX`, findings ranked, and only what blocks is a FIX. Push to your own branch, then stop. Be economical: the weekly limit resets on 5 January 21:00 UTC.

**What a player meets that R9 does not have:**
- Four War Path levels one tier easier (Bronze L3 and L7, Gunpowder L1 and L3), and Pip instead of Moss on Gunpowder L1.
- Bots at tiers VIII to X build one turret on spare gold, not more, and put the gold into troops.
- The level sheet says how the General plays, where it said "Plays by the same rules as you".
- After a loss against a line that held, without a siege troop sent, the Result names one the player has, or one to add.
- The Result's tip on phones under 700 px wide: the button under the text.
- At 568x320: taps in Army's band, Home's arena chip, the first-visit Amber caption beside its chip.

All else is behind a switch or in tools and tests.

1. **Parity and code** (`rev-r7-parity` → docs/reviews/r10-parity.md). Live matches at tiers I to VII play as in R9, command for command: about 300 seeded matches over the formats. Tiers VIII to X differ, and only by the turret rule. Of the 96 War Path levels on both difficulties, exactly the levels the two changes touch play differently; list them. `BOARD_RULES_VERSION` went to 3: say whether a stored run from R9 is refused or replayed, and whether that is right while the leaderboard is closed. Then read the `src` diff: the guarded tick listeners in `session.ts` (can a swallowed error hide a broken match?), the held-line detector's cost per tick, switches off, saves v18 both ways.
2. **Screens** (`rev-r7-screens` → docs/reviews/r10-screens.md). Production builds of both at 568x320, 667x375, 844x390 and 1280x720: the level sheet for every General, the Result with each tip (gallery `result-heldLine`, `result-heldLineAdd`, `result-heavyGap`), Army's band, Home on a first visit. Lose one real match against Moss without a siege troop and read what the Result says. Is every General's line true of how they play? New faults only, and the "AI tells" pass on the new lines.
