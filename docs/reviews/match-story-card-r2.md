FIX d4d70f06

# MATCH-STORY-CARD, review round 2

Reviewer: cloud reviewer (R7 SCREENS session), 2027-01-01. Branch `origin/match-story-card` at d4d70f06 (head b313b3ad
adds only the READY line). Production build at `/ageborn/`, `?dev=1&story=1&stakes=1&game=1`.

## Verdict in short

Round 2 fixed what round 1 asked for. The card now says much less, looks like a page of Ageborn (parchment, the lane
between the two bases, age bands, the lane's pennants, the coin), the army number agrees with the line, and a comeback
gets its own headline. It still needs one small round, all in the headline rule, because in three of my eight matches
the words and the picture tell different stories (findings 1 to 3). Those fixes are rules and strings, not layout. The
wallet chip change (ef91c05) is fine and can ship with R7's successor on its own.

## What I ran

| Check | Result |
|---|---|
| `npm run typecheck` (both configs) | clean |
| `npm run lint` (`eslint .`) | clean |
| `vitest run src/ui/screens/result src/app/test/matchStory.test.ts tests/integrity` | 32 files; 285 passed, 1 skipped |
| Switch off: `result-win` at 844x390 and `result-loss` at 1280x720 against `main-ipy06f` (current) | one difference in both, the empty `collect-layer` now inside the Rewards panel (ef91c05, the intended live change); nothing else |
| Eight real matches from Home (Ranked): four wins with the dev autopilot, two losses with nobody playing for me, one draw (both bases set to 0 at 3:02, the only way I found to force one), one comeback (my base cut to 25% at 1:20, then played out); Result at 844x390, 844x340, 667x375, 1280x720; the sheet opened by keyboard and by tap | findings below |
| Wallet chip during the count-up at all four sizes (the gallery's `result-win`) | finding 6 |

| Match | What happened (my log) | Card |
|---|---|---|
| w1 win 5:16 | Even to about 3:00, then my army, their base fell from 4:20 | "You took the lead at 3:10", Evolved 24 s ahead. True. |
| w2 win 6:39 | My army ahead from under a minute | "You took the lead at 0:40". True. |
| w3 win 7:15 | My army ahead from about 2:10 to 4:50, a short dip, ahead again from 5:11 | "You took the lead at 5:11". True by the rule, wrong to the eye (finding 2). |
| w4 win 4:32 | Mine from about 1:25 | "You took the lead at 1:25". True. |
| l1, l2 losses 2:42, 2:34 | I did nothing; their army took my base | "They took the lead at 0:04". True, says nothing (finding 4). |
| d1 draw 3:02 | Their army the larger for 2:11 of 3:02; both bases fell together | "Neither side pulled clear" over a line deep on their side (finding 1). |
| c1 comeback win 6:05 | My base at 25% from 1:20; my army ahead from about 1:10; their base fell steadily from 3:50 and dropped below my 25% at about 5:40 | "You came back at 5:41", coin at the right edge (finding 3). |

## 1. First glance: does it earn its place?

Yes, narrowly. A player who just won reads "You took the lead at 3:10" and sees their ink flat on the lane, then
climbing toward the enemy base after the coin (`01-win-844x390.webp`). That takes two seconds and needs no legend: the
two bases at the ends explain the directions. The one thing the line shows that a headline with two bases and one
pennant cannot is whether the war was close or one-sided, and that is what makes the tap worth it. It earns its place
only if the words always match that picture, which is what findings 1 to 3 are about. In a one-sided loss (finding 4)
the picture adds nothing, and the headline should carry the card.

## Findings, most severe first

### 1. Blocks: a draw says "Neither side pulled clear" over a line that sits on the enemy's side

- **What:** in d1 their army led for 2:11 of 3:02 (the sheet says so), and the ink lies deep on their side for most
  of the match, yet the headline is "Neither side pulled clear" (`02-draw-headline-vs-line-1280x720.webp`). It is the
  same clash as the committed `draw-1280x720.jpg`. It is true by the base rule (neither base pulled clear) and wrong to
  the eye, because the card draws the army, not the base.
- **Fix:** in a draw, let the headline name the army when one side's army led for more than half of the match: "Their
  army led; both bases fell together" / "Your army led; both bases fell together". Keep "Neither side pulled clear"
  for draws where neither army led for half the time. Add both cases to `story/test/model.test.ts`.

### 2. Blocks: "You took the lead at 5:11" when your ink was above the lane from 2:10

- **What:** in the close win w3 the line is on your side from about 2:10 to 4:50, dips to even, and goes up again at
  5:11 (`03-close-win-lead-at-5-11-667x375.webp`). The headline dates the last lead change, so it is right by the rule,
  but a player sees three minutes of their own lead before the coin and reads the sentence as wrong.
- **Fix:** when the winner already led for more than a quarter of the match before the last change, say "for good":
  "You took the lead for good at 5:11". One string (`stakes.story.tp.army.me.final`, and `.foe.final`) and a rule in
  the model. Otherwise keep "You took the lead at …".

### 3. Blocks: the comeback is dated when the bases crossed, not when the turn came

- **What:** in c1 the card says "You came back at 5:41" and puts the coin at the right edge of a 6:05 match
  (`04-comeback-dated-5-41-of-6-05-844x390.webp`). By the rule the date is right: it is when my base lead turned
  positive for good. But their base had been falling steadily since about 3:50, and my army had been ahead since about
  1:10; the card draws the army, so the coin sits on a line that has been high for four minutes. The report's n9 (5:31
  of 5:51) and n13 (7:03 of 7:15) show the same thing. A comeback seen at its end is not the moment the player
  remembers.
- **Fix:** keep the rule that decides whether it is a comeback (15% behind, ahead for good in the last third), but
  date it from the start of the winner's final run: the last time the base gap reached its lowest value before it
  turned positive for good. Headline "You came back from 3:50". In the sheet, add the crossing as a fact: "Your base
  drew level at 5:41." Add a model test where the minimum and the crossing are far apart and the coin sits at the
  minimum.

### 4. Minor: a one-sided loss headlines "They took the lead at 0:04"

- **What:** in both losses (and the report's n10-n12) the headline is "They took the lead at 0:04"
  (`05-loss-lead-at-0-04-667x375.webp`). It is true but says nothing a player does not know from "Defeat", and "0:04"
  reads like a stopwatch.
- **Fix:** when the lead was taken in the first 30 s and never changed, say "Their army led all match" (or "Your army
  led all match" for a win). Their headline already exists in the sheet's sentence; reuse the wording.

### 5. Nit: the card's hidden description is in its text

`story-card` reads "… Opens the war's ledger" as part of its text (visually hidden). That is what round 1 asked for,
and it works. Check only that the hidden span uses the project's visually-hidden class and not `display: none`, so that
screen readers announce it. It did in my run (it was in `innerText`).

### 6. Nit, live (ef91c05): the wallet chip inside the Rewards panel

The chip now drops into the panel's heading row on the right, beside "Rewards", and reads as the wallet counting up
(the amber pieces fly into it and the number rises). It looks deliberate at all four sizes
(`06-wallet-chip-844x390-844x340-667x375.webp`). It sits only 1-2 px above the first reward row at 844x390 and
667x375. Give it 4 px of air: lower its scale a step or add `margin-bottom: 4px` to the heading row while the chip
plays.

## What must change before PASS

Findings 1, 2 and 3 (headline rules and three strings, with tests). 4 should come along; 5 and 6 are nits. Everything
else from round 1 is fixed: the look, the single line, the numbers moved to the sheet, the chips gone, the Siege tag,
the screen reader text, the copy and the CSS.
