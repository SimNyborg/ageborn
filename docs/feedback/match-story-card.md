# Feedback for match-story-card

## Round 1 (reviewed 0ea1c37f): FIX

Full verdict: docs/reviews/match-story-card-r1.md on origin/rev-r7-screens (c68438f4), images beside it. The code is clean, the switch-off Result is untouched and 431 e2e tests pass. But the card looks like a finance dashboard, says too much, and was wrong in two of three real matches. The orchestrator agrees with every finding. In order:

1. **Say less (finding 2, with the orchestrator's ruling).** The card becomes: one headline, one inked line on the lane, the pennants, the coin, and at most one short written line ("Evolved 25 s ahead"). The base lead line, the "Army lead" and "Bounty" tiles and the moment line move to the sheet. The owner wants every screen as simple and friendly as possible; a player after battle 4 must get the story in three seconds, without a legend.
2. **Make it ours (finding 1).** Same space, no bigger card: the lane as the chart's ground with your base at the left end and theirs at the right, ink on the ledger's paper, pale age bands instead of grid lines and minutes, the coin with its headline beside it as the picture. No legend, no tiles, no area fill. Look at the Codex, Trophy Road and the minimap strip first, and put the card next to them in your report's screenshots. Draw two quick variants, choose one and say why.
3. **The line and the words must agree (finding 3).** Draw the line through the same rule as `armyLeadOf`: inside the even band it lies on zero. Add the test the reviewer describes (time above the band equals the held time within one sample). A held time of zero never reads "0:00 of 0:52".
4. **Name the comeback (finding 4).** The turning point is chosen from both series: when the base lead changes sign for good in the last third and the side that was behind wins, that flip is the turning point; otherwise the last army lead change that held. The rule lives where part a put it, so run part a's SK14 oracle again on the new rule and report its score before and after. Add the comeback case to the model tests. Try it on at least ten real matches from Home (natural endings, both results) and write each match's true story in one line beside what the card said; that table goes in the report.
5. Findings 5, 6 and 7 (the chips over the plot, the cut Siege label, the screen reader label) ride along.
6. Nits 8 and 9: take them. Name the sheet "The war's ledger" in its title only; the card needs no name.
7. **Finding 10, a live nit this package takes:** the wallet chip that drops over the Rewards panel while the rewards count up. Fix it as the reviewer writes (the panel as the collect layer's root). It is the one change players will see, so keep it in its own commit with its own before and after shots at the four sizes; it also merges only after R7.

Gates as in round 1, plus the matchStory spec updated to the new card. End with READY FOR REVIEW <commit>.
