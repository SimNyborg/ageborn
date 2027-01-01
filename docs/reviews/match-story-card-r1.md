FIX 0ea1c37f

# MATCH-STORY-CARD, review round 1

Reviewer: cloud reviewer (same session as R7 SCREENS), 2027-01-01. Branch `origin/match-story-card` at 0ea1c37f (head
34800ce7 adds only the READY line). Production build, served at `/ageborn/`, opened with `?dev=1&story=1&stakes=1&game=1`.

## Verdict in short

The card is built carefully, the model is pure and tested, the switch-off Result is untouched, and no sentence blames
the player outright. It still needs a round before players see it, for three reasons. It reads as a finance dashboard,
not as a page of Ageborn (finding 1). It shows more than a player takes in after a battle (finding 2). And in two of my
three matches the card contradicts itself or the match (findings 3 and 4). None of this blocks R7: the switch stays off.

## What I ran

| Check | Result |
|---|---|
| `npm run typecheck` (both configs) | clean |
| `npx eslint .` | clean |
| `vitest run src/ui src/app tests/integrity` | 183 files passed, 1 skipped; 2,082 tests passed, 2 skipped |
| e2e matchStory, simple-result, overlap, ui-budget (Chromium, 1 worker, against my preview) | 431 passed (24 min) |
| Three matches played from Home (Ranked, dev autopilot on my side, natural fast-forward), Result at 844x390, 844x340, 667x375, 1280x720, the ledger sheet at 844x390 and 1280x720, the draw-in animation at normal speed (frames at 0, 120, 260, 420, 700, 1,500 ms) | findings below |
| Keyboard: focus the card, Enter, Escape; touch: tap at 1280x720 | the sheet opens, Escape closes it, focus returns to the card; the tap opens it |
| Switch off, two gallery Results (`result-win` 844x390, `result-loss` 1280x720) against `main-ipy06f` at 11c7c76d | DOM identical in both |
| Code: model imports, redraws, CSS | model imports only a type from `@/contracts`; the chart is built in `useMemo` keyed on the story, no animation frame loop; CSS notes in finding 9 |

The three matches, with what my own per-second log of the sim said (base HP, ages, Last Stand state):

| Match | What happened | What the card said |
|---|---|---|
| A, natural win, 6:54 | Even start; my base pulled ahead from about 1:30 and never lost it; I evolved at 1:08 and 3:11, they at 1:34 and 3:37; their Last Stand near the end | "You took the lead at 1:25", "Your troops won a fight at 1:10", Army lead 5:17 of 6:54, Age race 25 s ahead, Bounty +1,503 vs +1,740. True (26 s ahead; "25 s" is rounded). |
| B, loss at 0:52 (my base set to 0 at tick 1,000, the way the spec ends a match) | A short skirmish; the chart shows my army ahead at the start and again at about 0:45 | "They took the lead at 0:22", **Army lead 0:00 of 0:52**, Age race "No race", Bounty +137 vs +100. The number contradicts the chart (finding 3). |
| C, comeback win, 4:40 (my base cut to 20% at 1:20, then played out) | From 1:20 my base was far behind for about three minutes; it drew level around 4:00; their Last Stand near the end; I won | "You took the lead at 1:45", Army lead 2:51 of 4:40. At 1:45 I was losing the war on the base by 80%. The comeback, the real story, is not named (finding 4). |

## Findings

### 1. Blocks: it looks like a finance dashboard, not like Ageborn's war ledger

- **What:** a dark rounded box with a colour-swatch legend in its heading ("Army lead", "Base lead"), horizontal grid
  rules, a blue area fill above a zero line, a thin dashed second series, axis times at the ends, and under it three
  identical dark tiles with a small label and a big number. At 1280x720 the chart fills the box and the look is a
  trading app's (`02-win-1280x720.webp`). The pennants and the stamped coin are the only pieces that belong to the game.
- **Why:** ai-tells Part 8, rule 1 (would fit ten other games unchanged: X-1) and rule 8 (identical tiles: UI-6;
  colour swatch legend and grid are web chart defaults: rule 7). The game's own Result, Trophy Road and Codex use
  parchment, wood, banners, the lane and its bases. This card uses none of them.
- **Fix, in the same space (no bigger card):**
  1. Make the chart's ground the lane: a thin strip of the current age's lane texture as the zero line, your base
     glyph at its left end and theirs at its right (the minimap's `hud-mm-base` caps), so "above = toward their base"
     needs no legend.
  2. Draw the line as ink on the ledger's paper (the Codex parchment tone, a slightly uneven 2 px stroke, no area
     fill), and replace the grid rules with the ages: pale bands per age with the age glyph at the band's foot. Ages
     are the game's unit of time; minutes are not.
  3. Drop the swatch legend. With one line (finding 2) and the two bases at the ends it is not needed.
  4. Make the turning point the picture: the coin stamped on the line with its headline set beside it on the paper,
     not in a row below.
  5. The numbers, if any stay (finding 2), as a written line in the ledger's hand ("Evolved 25 s ahead"), not as tiles.

### 2. Blocks: too much for a player after battle 4; remove the base line and two of the three numbers from the card

- **What a player gets in three seconds without the legend:** the headline ("You took the lead at 1:25") and maybe
  "blue up is good". Two series on one small plot (the card's plot is 34-40 px tall at 844x390), a legend, pennants on
  two rails, a coin, a moment line, three labelled numbers and a scroll button, next to a rewards panel that already
  counts four things, is too much.
- **Remove from the card:**
  - The base lead line: keep it in the sheet only. Its job on the card is taken by the headline once finding 4 picks
    the right turning point.
  - The "Army lead 5:17 of 6:54" tile: the chart already shows it, and in match B it contradicts the chart.
  - The "Bounty +1,503 vs +1,740" tile: next to a victory it reads as "you did worse" (match A), it is not the story,
    and "Bounty" is the least known of the game's words. Move it to the sheet.
  - Keep at most one number, "Age race", written as a line (it is the one number that is Ageborn's own).
  - The moment line under the headline ("Your troops won a fight at 1:10") can go to the sheet; the headline alone is
    the sentence the brief asked for.
- **Result:** headline, one inked line on the lane, pennants, coin, one short line. That is what the card's size can
  carry, and it halves the CSS (finding 9).

### 3. Blocks: "Army lead 0:00 of 0:52" while the chart shows you ahead twice

- **What:** in match B the blue line is above the zero line from 0:00 to about 0:10 and again around 0:45, but the
  tile and the sheet say you held the army lead for 0:00 (`04-short-loss-armylead-0-667x375.webp`).
- **Where:** the number comes from `armyLeadOf` in `src/app/matchStory.ts` (a lead counts only past `leadRatioX100`,
  `leadMinGold` and `leadHoldSec`); the line is the raw difference (`armyLead: f.army[0] - f.army[1]`) drawn by
  `points()` in `story/model.ts`.
- **Why:** a player who sees the two disagree stops trusting the whole card.
- **Fix:** draw the line through the same rule: inside the "even" band (ratio and minimum gold) clamp it to the zero
  line, or draw the band as a pale strip around zero so a small raw lead visibly sits inside "even". Add a model test
  that the time the drawn line spends above the band equals `armyLeadMs[me]` within one sample. Also, when the held
  time is 0, say "They held the army lead all match" instead of "You held the army lead for 0:00 of 0:52".

### 4. Blocks: the turning point misses a comeback

- **What:** in match C the card says "You took the lead at 1:45". At 1:45 my base was at 20% and theirs near full; the
  base drew level about 4:00 and I won. The turning point that happened is the base coming back, and the card's own
  string for it exists (`stakes.story.tp.base.me`, "Your base pulled clear at {time}") but was not chosen
  (`05-comeback-turning-point-844x390.webp`).
- **Fix:** choose the turning point from both series: when the base lead changed sign in the last third of the match
  and the side that ended ahead on the base won, the base flip is the turning point; otherwise the last army lead
  change that held. Add the comeback case to `story/test/model.test.ts` (a story whose base gap is below zero from 25%
  to 85% of the match and the player wins).

### 5. Minor: the "You" and "Them" chips cover the first part of the card's chart

On the card the two chips sit on top of the plot's left edge and hide the lines from 0:00 to about 0:40 in a 6:54 match,
and most of a short match (`01-win-844x390.webp`, `04-…`). Finding 1.1 removes them (the bases at the ends say who is
who). If they stay, move them outside the plot.

### 6. Minor: the Siege label is cut off at the sheet's right edge

"Siege 6:3" at 844x390 (`03-sheet-siege-label-cut-844x390.webp`). When the Siege line is in the last 10% of the plot,
anchor its label to the line's left (`text-anchor: end`) instead of its right.

### 7. Minor: the screen reader hears only "Open the war ledger"

The card is a button with `aria-label="Open the war ledger"`, so its visible story (headline and numbers) is hidden from
a screen reader. Drop the `aria-label`, let the button's text be read, and add the verb with `aria-describedby`
pointing at a visually hidden "Opens the war ledger". Keyboard and Escape work; focus returns to the card. The Result's
primary action (Open capsule, or Next battle) keeps its yellow style and its focus with the card on, so the card does
not compete with it.

### 8. Nit: copy

- "No race" reads oddly when neither side evolved; say "No evolves yet" or leave the number out.
- `stakes.story.idle.some` ("2:10 sitting on over 400 gold with your army behind your flag") points at the player's
  own play. It is in the sheet only and is factual, but it is the one line close to blame; phrase it as the gold
  ("400 gold waited behind your flag for 2:10") or drop it.
- "War ledger" is the fifth "War" name (after War Plan, War Path, War Council and War Chest). "Ledger" alone, or "The
  war's ledger" in the title only, keeps it from blurring with War Path.
- "Army lead", "Base lead", "Bounty", "Turning point" fit the glossary and clash with nothing; "Bounty" matches the
  research text ("kill bounty").

### 9. Nit: code

- The model is pure and `src/ui` imports nothing from `src/app` at runtime; `story/test/model.test.ts` imports the
  `MatchStory` type from `@/app/matchStory`. Lint allows it (tests), but a fixture typed as `LedgerStory` keeps the
  rule clean for tests too.
- `story.css` (775 non-empty lines, 108 top-level rules, 8 keyframes) is about twice what the card needs, not several
  times: the Reduce-motion rules are written twice (setting and OS query, lines 700-720), and three separate
  `@container ui-root (max-height: 480px)` blocks can be one. Findings 1 and 2 remove the legend, the second line, the
  tiles and their phone overrides, which should bring it near half.
- `.result__recapBody:has(.story-card) .result__mvp` in `story.css` hides the Result's MVP tile on phones from another
  file. Put that rule in `result.css`, where the MVP tile lives.

### 10. The live nit (main-ipy06f too): the Amber and Dust chip sits over the Rewards panel at 844x390

- **What:** while the rewards count up, the wallet chip drops in at the top right and overlaps the Rewards panel's top
  edge and its first row (`06-amber-chip-over-rewards-844x390.webp`). The chip is placed by `collect.css` at the
  header's middle (`top: calc(var(--ui-safe-t) + var(--ui-header-h) / 2)`), but the Result has no header bar, so it
  lands on the panel.
- **Fix (Result-owned):** pass the Rewards panel as the collect layer's root: in `ResultScreen.tsx` add
  `root: rewardsRef.current` to both `collect({...})` calls and give the rewards panel `position: relative` in
  `result.css`. The chip then drops into the panel's own heading row on the right, which is empty beside "Rewards", and
  the pieces still fly from the pills inside the panel. Check at 844x390, 844x340, 667x375 and 1280x720 that the chip
  sits inside the panel's heading row and covers no reward row.

## What must change before PASS

Findings 1 to 4. 5 to 7 should ride along. 8 to 10 are nits (10 is a live nit on main-ipy06f that this package can
take).
