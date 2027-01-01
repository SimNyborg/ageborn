# Feedback for match-story

## Round 1 (122c2fc9): FIX (orchestrator, 2026-12-28)
Review: `docs/reviews/match-story-r1.md` on branch `rev-match-story` (`git fetch origin rev-match-story && git show
origin/rev-match-story:docs/reviews/match-story-r1.md`). The package is safe (paths, switch, about 5 µs a tick) and
SK14 part 1 reproduces on fresh seeds. In one push:
1. **FIX 1:** add the late-surge unit test for `turningPoint` (the winner's base lead becomes decisive at T, the loser
   retakes the army lead after T; the turning point stays the winner's change), so the mutant that drops the
   `c.tick <= decisive` bound turns red.
2. **FIX 2:** in the real-match test record the `side` argument of every `observe` call per recorder and assert it is
   that recorder's seat; add the two-recorder idle-gold assertion. The mutant `observe(other(this.side))` must turn red.
3. **FIX 3:** correct the report and your decisions entry on why SK14 part 2 fails: the oracle agrees with itself
   88-92% under a small change (the review's measurement), so the bar is reachable in principle; part 2 fails because
   the Result's facts do not carry the answer, not because the oracle is noisy.
**Ruling on SK14 part 2: option (b).** The match story shows the leader, the turning point, the three numbers and the
rope as a measured fact, with no blame sentence. Build part a's data for that (drop or switch off the blame line in
the model) and say so in the report; part b (the Result card, after item 61's wrap-up merges) follows that shape.
Push, update the report, end with READY FOR REVIEW.

## Round 2 (reviewed 3d73f4ca): PASS, merged

Verdict: docs/reviews/match-story-r2.md on origin/rev-match-story. All three round 1 findings fixed (the surviving mutants now turn red); ruling (b) holds: the story carries the rope as a measured fact and has no cause or blame field. Merged into main-ipy06f (decisions.md keep-both). Gates on the merge: typecheck and lint clean; vitest src/app src/content tests/integrity tools/test/matchStory 1770 passed. The reviewer's Danish nit ("vinderen" where it means the leader at the turning point) is noted; no change needed now. Part b (the card's copy) comes as a later package and must keep to ruling (b).

DONE match-story
