## MATCH-STORY round 2 (3d73f4ca): PASS

Reviewer REV-MATCH-STORY, 2026-12-28. Branch `origin/match-story` at its head 3d73f4ca (READY FOR REVIEW 194fb7e9;
the head adds only the report). Checked against round 1's findings (`docs/reviews/match-story-r1.md`) and the lead's
ruling, option (b), in `docs/feedback/match-story.md`.

**Summary.** All three round 1 findings are fixed. The two surviving mutants now turn red. The story model carries
the rope as a measured fact and has no cause or blame field. Live behaviour is unchanged, and every gate is green.
Against the merge-base with `main-ipy06f` (764c8d3f), the branch still touches only its own paths. The other paths in
a plain diff against the old base come from the merge of `main-ipy06f` into the branch.

### Round 1 findings

1. **FIX 1 (the turning point's bound): fixed.** New test "keeps the winner's change when the loser retakes the army
   lead after the decisive base lead (a late surge)". The mutant that drops the bound
   (`for (const c of changes) last = c;`) now fails exactly that test (1 failed, 26 passed). The other mutants still
   turn red: first change instead of last (the Last Stand test) and a read of hidden state (the proxy test).
2. **FIX 2 (the observing seat): fixed.** The real-match test now gives each recorder its own proxy view, records the
   seat of every `observe` call and asserts that it is the recorder's own seat. A new two-seat unit test checks that
   idle gold follows the recorder's own gold. The mutant `sim.observe(other(this.side))` now fails both tests
   (2 failed, 25 passed). The events comment in `event()` now says why the opponent's research, bounty and Mint
   returns are public.
3. **FIX 3 (SK14 part 2's explanation): fixed.** The report's part 2 section and its Danish summary are rewritten:
   the oracle is stable (88-92%), and the classifier's information is the limit. `docs/decisions.md` gets an appended
   correction, and the earlier entry is not edited (diff: additions only). `docs/reports/match-story-sk14.md` has a
   correction note at the top. The calibration proposal is withdrawn. One nit: the Danish summary says "historien
   viser vinderen" where it means the leader at the turning point ("lederen"). No action needed for merge.

### Ruling (b): no blame sentence

- `MatchStory` gains `rope: [StoryRope | null, StoryRope | null]` (start, damage and share of base damage per side),
  counted by two `DefeatCauseTracker`s inside the recorder, so the Result's numbers agree. `src/app/matchStory.ts` has
  no cause, blame or reason field. A grep for blame, cause and because finds only doc comments saying so.
- The turning point's `rope` moment remains ("the rope began to take the other side"). It is an event with a time,
  not a counterfactual claim, so it fits (b).
- The real-match test checks the story's rope facts against an independent `DefeatCauseTracker` fed the same events.
  Mutating `shareBp` by 1 bp turns that test red.
- Part b is still to come: the card's copy must keep to (b). The stakes line behind its own switch (change 2,
  "Siege began with the fight in your half.") is outside this package.

### Live behaviour and safety

- `git diff 764c8d3f origin/match-story --stat` covers only the package's files (battle.ts hook, `matchStory.ts`,
  the switch, the data file, `tools/matchStory.ts`, the tests and the docs). Nothing in `src/sim`, `src/ai`,
  `schema.ts`, `compile.ts`, `src/ui`, `src/app/ui`, `metaUi.ts`, `controller.ts` or `src/i18n`. `package.json` and the
  lockfile are unchanged.
- Since round 1, `src/app/battle.ts`, `src/app/matchStorySwitch.ts` (`MATCH_STORY_RELEASED = false`),
  `src/content/matchStory.ts` and `tools/matchStory.ts` are unchanged. With the switch off, no recorder is made, so
  the two new trackers cost nothing for players.
- With the switch on: `npx tsx tools/matchStory.ts --bench 6` gives 0.57 µs a tick for the recorder itself, and the
  same matches with and without it (the bench checks the hashes).

### Gates

- `npm run typecheck`: clean. `npm run lint`: clean.
- `npx vitest run src/app tools/test tests/integrity src/content src/sim/test/golden.test.ts
  src/sim/test/goldenFixtures.test.ts src/sim/test/replay.test.ts`: 169 files passed, 1 skipped; 2,404 tests passed,
  2 skipped. The content pins and goldens are included.
