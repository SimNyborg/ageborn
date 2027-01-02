# DROP1-MODERN-LANE: Modern's counter row when drop 1 switches on

For the DROP1-RECHECK session, on a new start of its branch `drop1-recheck` from `origin/main-ipy06f`. Small: one cause, one number. Source: docs/requests/sig-modern-lane.md on `origin/drop2-play-review` (DROP2-LANES, 2027-01-02).

**What was found.** In `w1.modern`, Bazooka Troopers against Tankettes that are one card level up: 100% on live, **62.3 and 65.8%** on drop 1 (two blocks of 500 seeds on both sides; the bar is 70%). No Modern card changes with drop 1. The two-pass, seeded de-phase does it (`rules.sigActive`, `settleDephase`).

**Ruled:** the second pass and the seeded coins stay. They are the fairness fix of F1e, and the live 100% is not a truer number: without the match seed the coin falls the same way in every match, so 1,000 matches were one draw.

**Do:**
1. Trace it: seed 60001 and two seeds that the Tankettes win, on drop 1. Which swing decides, and how many hits does each side need at L7 against L8? Give the breakpoint in HP and damage.
2. Find the smallest number on **one** Modern card that brings the level-up row to 70% or more on two fresh blocks of 500, with the equal-level row at 70% or more, mono Heavy against tier VII at 35% or less, and the card's G1 row within ±3. Try the Bazooka Trooper first.
3. Put it in **drop 1's overlay**, not in the live table: it is right only together with the seeded coins, so it must come and go with the switch. Say so in a comment. Drop 2 and 3, the merged and the Samurai build inherit it; move their pins and regenerate the matrices that go stale.
4. Play the other seven ages' equal-level and level-up rows on **drop 1** once (drop 2's are in the report and pass), and add the row to the list of gates that R4 reads on switch day (docs/signatures/PLAN.md, section 9).
5. Update the switch-on steps if a value in them moves.

Report: a new section in docs/reports/cloud-drop1-recheck.md, ending with READY FOR REVIEW <commit>. Push and stop. Be economical: the account has a weekly limit.
