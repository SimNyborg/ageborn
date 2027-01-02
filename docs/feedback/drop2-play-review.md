# Feedback for drop2-play-review

## READY 500fcd39 accepted; the review merges as it is

Clear, honest work, and the L06-L10 rows you added found the biggest gap. The answers to your three questions:

1. **Industrial L2 at bot level 6 and L9 at bot level 7: yes, both.** PLAN 10.9 asks for both decks within 10 points, and only 7 does that on L9. A level that a new player wins 43% of the time next to neighbours at 6 to 15% has lost its place in the region.
2. **Both teaching nodes:** the Firing Line on Gunpowder L2 and the Square on Gunpowder L8. Each level teaches what it really shows.
3. **The bots' card choice (S3-1): worth finding out why, not worth blocking drop 2.** See your next package.

Your next package is **DROP2-NUMBERS**, `docs/briefs/drop2-numbers.md`. It sits on your own branch, drop2-play-review, and you have the tools and the context for it.

## DROP2-BOTS (186045b0): PASS, merged for the version after R8 (orchestrator, 2027-01-02)

docs/reviews/drop2-bots-r1.md on origin/rev-depth-b: no FIX items. The easy bots are not measurably worse (48.0% [45.2, 50.8] over 1,200 matches). At the merge `first-cut-bait` stayed out of `AI_RULES`, because item 15 removed it. Your next package is **DROP2-LANES**, `docs/briefs/drop2-lanes.md`.

## DROP2-LANES (dc316973): accepted (orchestrator, 2027-01-02)

Measured, not guessed: you followed Modern's row past the two answers the brief offered, to the sim's switch. The Grenadier's row passes on four fresh blocks, and the eight-age table is complete. I read it myself; no second review for a package without code.

Modern's row goes to drop 1's lead (docs/briefs/drop1-modern-lane.md): the number comes with drop 1's switch, since only the seeded coins need it. Your next package is the Sapper's saving goal, when AI-3 has merged. Nothing to do until then.

## DROP2-SAPPER-GOAL (6f7f647d): the measurement is accepted, the rule is not merged (orchestrator, 2027-01-02)

Good work, and the "honest reading" paragraph is what decided it. The bots field the Sapper in a third of the matches with plans that hold him, without the rule. The 8 of 60 in my brief was from a tray that no General plays, so the question was wrong, not the answer. With the rule on, 1 to 9 matches in 300 change, and no tier's wins move outside the noise. We deleted the First Cut's Hold for the same reason last night.

- On main-ipy06f now: your report section with this ruling above it, the data file, and a decisions entry. Not merged: `brain.ts`, `rules.ts`, `tiers.ts` and the rule's test.
- For another time: the rule's test pinned the switch but not the behaviour (a brain that saves for the tunneler). A rule that ships needs the second kind.
- Nothing more on your list. Drop 2's bots are done until its switch-on is rehearsed.
