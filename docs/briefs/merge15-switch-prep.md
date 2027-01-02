# MERGE15-SWITCH-PREP: the day Future and Cosmic become one age, rehearsed

For the MERGE15 session, on its own branch `merge15`, started again from `origin/main-ipy06f`. **Nothing goes live in this package:** `MERGE15_LIVE` stays false on the branch. The Samurai Age stays out of it (`SHOGUN_LIVE` false throughout).

**Why now.** The merge ships in a release of its own right after drop 2's switch-on (design 6.3), and it carries this plan's riskiest change: it rewrites players' saves. Drop 2's rehearsal found 45 failures, 31 of them real work, all before anyone waited for it. This one should find more.

**Read first:** docs/signatures/PLAN.md section 9 R4 (drop 1's steps), docs/signatures/PLAN-2.md section 9 (drop 2's, from the rehearsal), docs/reports/cloud-drop2-switch-prep.md (the method to copy), and your own lists in docs/reports/cloud-merge15.md ("On the lists", "At the switch-on").

## Do

1. **On a scratch tree:** take drop 1's steps, then drop 2's, as written. Use the rehearsal's generated files where they are the same. If a step fails that passed there, say so.
2. **Switch the merge on** in one commit on top: the content, `AgeId` without `cosmic` (and `RetiredAgeId`), the save step registered after v18, the format strings, the scenes, the War Path's chapter, the hash pins, the matrices. Gather every item from your lists into it; an item you leave out gets a reason.
3. **The save, which matters most.** Migrate and then play on:
   - a fresh save, a mid save and a maxed save made by **R9's own build** (57e3e64c), not by fixtures;
   - a save with a Cosmic loadout and none in the Future, one the other way round, and one with three presets that differ;
   - a save with a Cosmic skin worn, Cosmic quests running, a Daily in a Cosmic window, and War Path stars in both regions;
   - an exported save from R9 imported into the new build.
   For each: nothing owned is lost (count cards, copies, levels, currencies, skins, stars before and after), every loadout is legal, the game boots into Home, a battle starts.
4. **The way back.** A revert after players' saves have moved to the new version leaves them with a build that refuses their save ("written by a newer build"). Write what a rollback does to a player on that day, try it in a browser, and propose the safest plan: for example, a fix-forward build that keeps the save step but switches the content back. This is a decision for the lead; give your recommendation with what you tried.
5. **Play it** at 844x390 and 1280x720: a Long War to the last age, the War Path's merged chapter and its boss, the Album, Army and Customize for the merged age, Home's island, the capsule odds. Look at the pictures yourself. Count what a player notices: names, twins, an empty slot, a wrong banner.
6. **Sort every failure** as the drop 2 report does: a pin that moves, a test that assumed the old ages, a real fault. Fix the last two on the branch so they hold with the switch off and on.
7. **Write the steps** as docs/design-history/item15-merge-future-cosmic.md section 6.3a, numbered, with the checks and the time each took.

## Rows to read on the switched content

The Future lane rows, mono Heavy against tier VII, the Long War's length and stay per age, and the nine twin pairs' win rates side by side. A row that fails is reported; it is not tuned here.

Two full vitest runs and one full Chromium e2e run are enough. Report: `docs/reports/cloud-merge15-switch-prep.md`, verdict first, what you did not check last. End with READY FOR REVIEW <commit>. Push to `merge15` only, and stop. Be economical: the weekly limit resets on 5 January 21:00 UTC.
