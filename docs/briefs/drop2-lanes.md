# DROP2-LANES: two level-up lane rows before drop 2 switches on

For the DROP2-BOTS session, on its own branch `drop2-play-review` (merge `origin/main-ipy06f` first; your bot package passed and is merged for the version after R8). Small: numbers of one or two cards, their rows, pins and matrices. Nothing live moves.

1. **The Grenadier at 262 HP**, as docs/requests/drop2-grenadier-hp.md asks (on `origin/merge15` until that branch merges; the file to change is `src/content/raw/signatures/drop2.ts`). Measure what it lists, on two fresh seed blocks that neither the orchestrator nor MERGE15 used.
2. **Modern's level-up row:** mono Anti-heavy against mono Heavy one card level up in w1.modern reads 66.3% [60.1, 71.9] in the merged drop 2 build; the bar is 70% (docs/reviews/merge15-p47.md on `origin/rev-r7-parity`, finding 2).
   - First read it on live content, drop 1 and drop 2, two blocks of 500 each, so that we know whose it is.
   - If drop 2 makes it, find the cause the way the Grenadier's was found (a hit-count breakpoint one level up, named in HP and damage) and propose the smallest number that clears 70% on both blocks, with G1 within ±3 and the G2 rows of the cards it touches. Build it in the same push if it is one number on one drop 2 card.
   - If live content fails too, change nothing: write the cause and the smallest fix into docs/requests/live-modern-lane.md for the next live balance round.
3. Then all eight ages' level-up rows once on drop 2, so that the table in your report is complete.

Not in this package: the Sapper's saving goal. The reviewer's answer is that the card's worth belongs in the counter goal (docs/reviews/drop2-bots-r1.md, 4). AI-3 is changing that code now; it comes after.

Report: a new section in your report, ending with READY FOR REVIEW <commit>. Push and stop. Be economical: the account has a weekly limit.
