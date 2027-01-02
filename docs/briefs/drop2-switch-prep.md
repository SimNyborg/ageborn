# DROP2-SWITCH-PREP: drop 2's switch-on, rehearsed

For the DROP1-RECHECK session (you did the same for drop 1, and it took the risk out of the day), on its own branch `drop1-recheck`, started again from `origin/main-ipy06f` (ca81c3c1 or later; your DROP1-MODERN-LANE is in it). Nothing goes live here.

**Why.** Drop 1 waits only for the owner's yes. Drop 2 comes right after it, and nobody has turned its switch yet. Your rehearsal of drop 1 found 55 failing test files and two real faults while there was still time.

**Do:**
1. In a scratch tree, first take drop 1's switch-on steps (PLAN section 9 R4) as they stand. **Report any step that no longer works**: 20 packages have merged since you wrote them. Fix the steps and the guarded code on your branch.
2. On top of that, set `LIVE_SIGNATURE_DROP` to 2 and do PLAN-2's switch-on row (section 3 R2 and step 8 of its order of work): version, goldens, matrices, pins.
3. Run typecheck, lint, the whole vitest suite, the build and the Chromium e2e suite. Sort every failure: (a) a pin or a recording that moves as it should, (b) a test that assumed an older drop, (c) a real fault. Fix (b) and (c) now, in a way that is right with the switch off and on.
4. Play it at 844x390 and 1280x720: a fresh save through matches 1 to 3, a maxed save's Standard War through Gunpowder and Industrial, the card details and the album for the two ages, Gunpowder L2 and L8 of the War Path. Look for a missing string, art, sound or chip.
5. Write drop 2's switch-on as numbered steps in PLAN-2 (as section 9 R4 does for drop 1), with the list of pins, the two raiders held back (Powder Monkey, Dispatch Rider: the owner's ruling) and the rows to read on the day, your lane rows among them.

With the switches off the game must stay byte for byte as it is (live content hash `ae96420f`).

Report: docs/reports/cloud-drop2-switch-prep.md, ending with READY FOR REVIEW <commit>. Push and stop. Be economical: the account has a weekly limit until 5 January 21:00 UTC; run the full suites twice, not after every fix.
