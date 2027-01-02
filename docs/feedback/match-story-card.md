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

## Round 2 (reviewed d4d70f06): FIX, three headline rules; the look has passed

Full verdict: docs/reviews/match-story-card-r2.md on origin/rev-r7-screens (9109f9c5). The card now looks like Ageborn and earns its place on the Result. What is left: in three of the reviewer's eight matches the words and the picture told different stories. I agree with all of it:

1. **A draw names the army when one army led for more than half of the match** (finding 1): "Their army led; both bases fell together" or "Your army led; both bases fell together". "Neither side pulled clear" stays for draws where neither did.
2. **"For good"** (finding 2): when the winner had already led for more than a quarter of the match before the last change, "You took the lead for good at 5:11", and the same for the foe.
3. **A comeback is dated where it began** (finding 3): the last time the base gap was at its deepest before it turned for good. "You came back from 3:50", the coin there, and in the sheet "Your base drew level at 5:41." The rule that decides whether it is a comeback stays.
4. **A lead taken in the first 30 s and never lost** (finding 4): "Their army led all match" or "Your army led all match".
5. **The wallet chip** gets 4 px of air above the first reward row (finding 6, in the live commit ef91c05 or one that follows it on its own, so that the two live lines can merge without the card).

**One rule above the four:** the headline may never name a side whose ink is the smaller on the card. Write it as a property test over the recorded matches: for every win, loss and draw in your fixtures and in 200 headless matches, the side the headline favours led for at least as long as the other, or the headline is the comeback. If a case breaks it, tell me the case before you write a fifth rule.

Strings follow docs/copy-guide.md; the longest must fit one line at 667x375. End with READY FOR REVIEW <commit>, push and stop.

## Round 3 (5bfc427f), read by the orchestrator: two things, then the last review

The four rules read well, and the shorter wordings are better than mine. Running the property over 200 matches and bringing the 29 breaks back instead of hiding them is exactly what I asked for.

1. **The fifth rule: "You turned the war at 6:48."** In all 29 cases the loser's army had been the larger for longer and the winner took over late. That is not a fault in the picture, it is the story: their ink, then yours. So when the last leader's ink is the smaller and the comeback rule does not apply, the headline is "You turned the war at 6:48" or "They turned the war at 5:52", with the coin where it is now. It comes before "took the lead" and "led for good" in the order of rules. The property then reads: the headline favours the side with the larger ink, or it says that the war turned or that someone came back. Bar: 200 of 200, from both seats, and keep the 200-match run behind its variable as you have it.
2. **The wallet chip is cut off (live, fd32c32).** In all four of your "after" pictures the chip's upper edge is sliced flat where the panel begins; only its lower part shows. Something above the collect layer still clips it. The chip must be whole: give it its place without clipping, either riding the edge with nothing cut, or inside the heading row with 4 px to the first reward row. Choose the one that looks deliberate at 667x375. Add a check to the e2e spec that no ancestor cuts the chip's box at the four sizes, and look at the new pictures before you commit them. Keep the live change to its own commits.

Then READY FOR REVIEW <commit>; the screens reviewer takes one last look at the whole.

## After R8's screens review: the ledger at 568x320 (orchestrator, 2027-01-02)

The card is on for every player from R8. Start from `origin/main-ipy06f`. Two small things, one push:

1. **568x320 (docs/reviews/r8-screens.md on origin/rev-r7-screens, finding 1):** on the smallest phone the short line is drawn across the lane and the coin and is cut, and the bottom pennants hang under the card. Under 340 px of height drop the short line (the sheet has it) and the bottom pennant rail, and let the chart take the card's height. Add 568x320 to `matchStory.spec.ts`'s sizes with its "nothing overlaps" check, in a win, a loss and a comeback. Look at the picture yourself: it must still say at a glance who led.
2. **The wallet chip check is flaky** (finding 4, `matchStory.spec.ts`, 1280x720): wait until the chip's entrance has ended (its `getAnimations()` are done) before the probe.

Be economical: no wider pass. End with READY FOR REVIEW <commit> in your report, push and stop.

## Round 6 (4c619798): the card passes at 568x320; two fixes (orchestrator, 2027-01-02)

Full verdict: docs/reviews/match-story-568.md on origin/rev-r7-screens (54c2801a). The smallest phone is clean and 667x375 and up are unchanged. In one push:

1. **The turning point belongs to the winner** (finding 3). Your forced loss was not an artefact: in 3 to 4% of decided matches the loser's army takes the last lead before the winner's decisive tick, and a Defeat then says "You turned the war at 1:29". That is false, and it is live from R8. In `turningPoint` (`src/app/matchStory.ts`): when the last change is not the winner's, the story is the base, led by the winner, at the decisive tick (`stakes.story.tp.base.*`). The recorder test he describes, and the headline read for both players. Then read SK14 again: the winner leads the turning point in every decided match.
2. **The chip check** (finding 4): "no animation left" is also true before the entrance starts. Wait for the entrance to run, then for its `finished`, and probe at once; or a `data-landed` mark from the collect layer. Show `--repeat-each=5` at every size green.

End with READY FOR REVIEW <commit>, push and stop.

## Round 7 (043b2fc5): PASS, merged for the version after R8 (orchestrator, 2027-01-02)

The winner leads the turning point in every decided match, the property test holds it over 200 real ones, and the chip check waits for its chip. I read the change myself. Nothing more to do.
