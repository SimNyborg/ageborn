# Cloud builder RANKS-CODE: items 9 and 1 (ranks and rating), phases P0-P2

Branch `ranks-code`, from `origin/main-ipy06f` at `03d0b5f6`. Design: `docs/design-history/item9-item1-ranks-and-rating.md`.
Owner answers of 2026-12-24: the design's recommendation on all five questions.

## P0: the measuring step

### How this run reads the go/no-go (written before the full run)

The design's go/no-go (7.1) is copied here with the exact reading the tool (`npx tsx tools/sim-cli.ts rating --mode full`,
`tools/rating.ts`) applies. Nothing below was changed after the numbers came in.

1. **Level edge.** Tier V Balanced against itself on the A2.14 baseline plan, one side's cards +1 or +2 levels, at base
   levels L3, L5 and L8, Short and Standard, 200 matches per cell (100 seeds, both sides). Per base level the edge is the
   maximum-likelihood value of `E` in P(k levels up) = 1 / (1 + 10^(−kE/400)) over the four cells, with a profile-likelihood
   95% interval. **Pass** when both ends of the interval lie within ±30% of the estimate, at each level. The mirror (k = 0)
   is a 20-match sanity row: with mirrored seeds the two sides are symmetric, so it is 50% by construction and carries no
   information.
2. **Tier spacing.** Adjacent tiers 0-1 ... 9-10 head to head at L7, 200 matches per pair and format, both formats pooled.
   **Ordered** when every higher tier wins more than half. **Spacing** when each pair's implied points (400 · log10(p / (1 − p)))
   lie in 60-140. If a pair falls outside, the design's remedy applies ("otherwise the anchors are refitted as data first"):
   the refitted anchors (tier V kept at 1,300, the others placed by the measured cumulative points) become the stored anchors,
   and criterion 3 is judged on them.
3. **Model check.** 200 model players of strength 1,300 at equal levels per case, card edges −1, 0, +1, +2 against bots at
   L3, L5 and L8, arena clamp off (tiers 0-10), 600 rated battles each through the 6.4 rules (start 1,000, K 48 for 10 battles
   then 32, floor 100, the ±120 found-player spread, the warm-up after 3 losses). The truth uses the measured edge of the
   bot level's band and the measured tier strengths; the rule uses one stored `levelPoints` (the pooled measured edge,
   rounded to 10) and the stored anchors. **Pass** when the mean rating after battle 600 over the 200 players is within
   ±40 of 1,300 and the pooled win rate over battles 101-600 is 60 ± 3%, in every case. One player's rating has a standard
   deviation of about 50 at K 32 (reported), so "ends within ±40" is read as the mean over players; a single player cannot
   meet it reliably whatever the rules.
4. **Rank pacing.** From `tools/economy.ts`'s player models (engaged: 7 Ranked matches a day at 60%; casual: 3 a day),
   the days to each army's first rank, using the measured counting wins a day (every Ranked win counts, A15.5) and
   projecting past the run at the run's mean. **Pass** when the engaged player reaches the Hellas army in 4-10 days, the
   Medieval army in 25-45 days and the top in 1.8-2.8 years, and the casual player the top in 4-7 years.

On a fail, in this order (design 7.1): a level edge per level band, refitted anchors, K 64 while settling, thresholds
scaled. Still failing: stop after P0.

### Verdict: no-go. P1 and P2 are not built.

Criteria 1 and 4 pass. Criterion 2 fails, and criterion 3 still fails after every fallback the design lists, so this
branch stops after P0 as the brief says. Nothing a player sees has changed: no contract, save, meta, sim, AI or UI file
is touched, `SIM_VERSION`, the goldens and the content hash (`7261ed9b`) are unchanged, and no save version is taken
(v16 stays the newest; v17 is still free).

Run: `npx tsx tools/sim-cli.ts rating --mode full --offsets 1,2` (6,400 matches, 685 s on 3 workers, 0 crashes) and
`npx tsx tools/sim-cli.ts economy --seeds 30 --plan-days 0`. Bots: `src/ai`.

**1. The level edge: pass, but it is about 220 points, not 150.**

| Base level | +1 level (Short / Standard) | +2 levels (Short / Standard) | Edge per level | 95% interval |
|---|---|---|---|---|
| L3 | 83.0% / 84.5% | 94.3% / 95.5% | 267 | 238-299 (±12%) |
| L5 | 80.0% / 78.0% | 89.0% / 92.5% | 209 | 186-235 (±12%) |
| L8 | 80.3% / 78.0% | 87.5% / 89.5% | 194 | 172-218 (±12%) |
| all | | | 220 | 206-235 (±7%) |

One card level wins about 80% of matches between equal bots (A16.2 assumed about 70%, "20 points of win rate"). The
edge is larger at low levels. +2 levels gives less than twice +1 in Elo terms (about 85% of it), so a pure Elo model of
the edge is slightly off at large gaps; a per-band value is the design's first fallback and was tried below.

**2. Tier spacing: fail. The AI tiers come in pairs of equal strength.**

| Pair | 1v0 | 2v1 | 3v2 | 4v3 | 5v4 | 6v5 | 7v6 | 8v7 | 9v8 | 10v9 |
|---|---|---|---|---|---|---|---|---|---|---|
| Higher tier wins (400 matches) | 69.3% | 53.5% | 92.3% | 48.8% | 81.4% | 49.9% | 59.5% | 49.5% | 56.5% | 46.4% |
| Points | 141 | 24 | 430 | −9 | 256 | −1 | 67 | −3 | 45 | −25 |

Tiers 3-4, 5-6, 7-8 and 9-10 play alike (within noise in both formats), and the steps between the pairs are uneven
(430 points from II to III, 256 from IV to V, about 100 from V to X in all). The cause is structural: `src/ai/tiers.ts`
interpolates its parameter rows at tiers 0, 1, 3, 5, 7 and 10 and switches its yes/no abilities on at III, V, VII and X,
so an even tier adds little to the odd tier below it. The `strength` tool only measures pairs two tiers apart (II, IV,
... X), which is why this was not seen before. Refitted anchors (tier V kept at 1,300, pooled where a pair measured
below zero so they never fall): 457, 598, 622, 1,048, 1,048, 1,300, 1,300, 1,364, 1,364, 1,395, 1,395, against A6.8's
800 ... 1,800. The strongest AI at equal levels is about 1,400, and the whole tier range is worth about four card levels.

**3. The rating model: fail after every fallback.** 200 model players of strength 1,300 per case, 600 battles, cases
L3/L5/L8 × card edge −1/0/+1/+2. "End" is the mean rating after 600 battles; "win" the win rate over battles 101-600.

| Step (cumulative) | Rating ends within ±40 | Win rate 60 ± 3% | Worst case |
|---|---|---|---|
| As designed (levelPoints 220, A6.8 anchors) | 0 of 12 (1,342-1,819) | 6 of 12 | L3 +2: ends 1,819, wins 92.7% |
| 1. A level edge per band (270 / 210 / 190) | 0 of 12 (1,342-1,722) | 6 of 12 | ends 1,710-1,722 at +1 and +2 |
| 2. + refitted anchors (the tier formula of 6.4) | 12 of 12 (1,284-1,314) | 0 of 12 | wins 72.5-92.7% |
| 2b. + the tier choice reading those anchors (my addition, see below) | 12 of 12 (1,296-1,317) | 5 of 12 | L3 +2: wins 92.7%; L3 −1: 51.8% |
| 3. + K 64 while settling | 12 of 12 (1,296-1,317) | 5 of 12 | as 2b |

What this says:

- **The rating itself works once the anchors are the measured ones.** From step 2 on, every model player ends within
  ±40 of its true strength at every card edge (1,284-1,317): the number measures play at equal levels and does not
  follow upgrades. That is the heart of item 1, and it holds.
- **What fails is the matchmaking target.** With refitted anchors the design's tier formula (which inverts the linear
  A6.8 anchors) picks opponents far too weak (72-93% wins). Step 2b is my reading of "refitted anchors" for matchmaking
  (the tier whose anchor is nearest rating + edge − 70, the same 60% target); it is not in the design's list, so it is
  reported but does not change the verdict. Even then the win rate misses 60% because there is no AI strong enough for a
  player whose cards are above the bots' (+1 level needs an opponent near 1,450 at equal levels, +2 near 1,670; tier X
  is about 1,400), and the gaps between tier pairs (430 and 256 points) leave some strengths with no opponent near 60%
  (the L5 strength sweep at step 2b: 50% at 1,000, 65% at 1,200, 77-85% at 1,600-1,700). The numbers in this table come
  from the committed command above (the report's "Fallback step" sections list every case).
- K 64 changes nothing (it only shortens the first 10 battles). The fourth fallback, scaled rank thresholds, concerns
  criterion 4, which passes.

**4. Rank pacing: pass.** 30 seeds; every Ranked win counts. The engaged player wins 4.18 a day (7 matches at 60%), the
casual one 1.79.

| | Hellas army | Medieval army | Musket | Great War | Air force | Sky navy | Star fleet | Top rank |
|---|---|---|---|---|---|---|---|---|
| Engaged (design 6.2) | day 7 (6) | 41 (34) | 110 (92) | 215 (180) | 356 (298) | 533 (446) | 746 (624) | 942 = 2.58 years (788) |
| Casual (design 6.2) | 17 (15) | 95 (85) | 257 (230) | 502 (450) | 831 (745) | 1,244 (1,115) | 1,740 (1,560) | 2,197 = 6.0 years (1,970) |

All 16 rows are within ±20% of the design's table and all four go/no-go rows pass (Hellas 7.2 days, Medieval 40.6
days, top 2.58 years, casual top 6.0 years). The design's table assumed 5 counting wins a day; the economy model's
engaged player plays only Ranked and wins 4.2, so every date is about 19% later than the table (inside the band, close
to its edge). All 39 promotions pay 16,380 Dust, about 2% of the engaged player's Dust over the climb.

### Caveats

- The tiers and the edge are measured bot against bot (tier V Balanced, the baseline plan). How a human's results move
  with card levels and tiers may differ; this is the measure the design chose, and the only one available offline.
- 200 matches per edge cell and 400 per tier pair, as the design set before the run. The edge interval (±12%) is well
  inside the gate; the tier pairs that read about 50% do so in both formats, so the pairing is not noise.

### What was built in P0 (committed)

- `tools/rating.ts` and the `rating` command in `tools/sim-cli.ts`: the level-edge cells, the maximum-likelihood edge
  with a profile interval, adjacent tiers head to head, refitted (monotone) anchors, the 6.4 rating model with its
  options (`tierChoice`, `kSettling`, and `levelRange` for the bot level as a fine step, outside the design), the
  design's fallbacks in order, two info rows outside the design, and the report sections. Tests in
  `tools/test/rating.test.ts`.
- `tools/lib/jobs.ts`: `MatchJob.levels`, per-side card levels (absent: both sides at `level`, as before).
- `tools/economy.ts`: counting wins per run and the rank pacing rows (`rankPacingChecks`, design 6.2's table and the
  P0 rows), with tests in `tools/test/economy.test.ts`.
- `src/content/raw/ranks.ts` and `RankDef` in `src/content/types.ts`: the 40 ranks of design 6.2 as data (ids, armies,
  grades, wins, Dust, the frame ids `tusk`, `crest`, `helm`, `gorget`, `red_tab`, `wings`, `pennant`, `planet`,
  `admiralty` at ranks 2, 6, 11, 16, 21, 26, 31, 36, 40), with a frozen-copy test (`src/content/test/ranks.test.ts`).
  The table is not part of the compiled content yet (nothing reads it but the economy tool), so it changes nothing in
  the game; it fixes the ids the art branch (RANKS-ART) draws for.
- `src/i18n/content.en.json`: the 80 rank strings of design 6.2 (`rank.<id>.name`, `rank.<id>.line`), the design's
  drafts word for word, so the key tests hold; they still need the copy pass (design 6.9). `src/content/test/strings.test.ts`
  counts the rank keys as used.
- `tools/README.md`: the `rating` row and the economy note.

Checks before the push: `npm run typecheck`, `npm run lint` and `npm run build` clean; the whole vitest suite (440 files,
about 9,760 tests) green after the rank strings were added (the first full run caught the missing keys).

### Not done

P1 (contracts, save v17, meta ranks and rating, simulated players, the migration) and P2 (the screens) are not built,
because of the no-go. No screenshots: nothing visible changed.

### Questions for the lead and the owner

1. **Ranks without the rating?** Item 9 passed its own check (pacing) and does not depend on the rating: ranks count
   wins, never the rating. The go/no-go is written for both items together, so I did not split them on my own. If the
   lead agrees, P1 and P2 for the ranks alone (counting wins, the 40 ranks, frames as unreleased data, the Promoted
   step, the Profile Rank card, frames and badges on avatars) can be built next on this branch, with the rating left
   hidden as today.
2. **How to make the rating's matchmaking work.** Three ways, best first:
   - **Use the bot's card level as the fine step.** One level is worth about 220 points, and the ladder already rolls the
     bot level ±1 (A6.8). A matchmaker that picks tier and bot level together (the refitted anchors plus the band's edge
     per level, nearest to rating + edge − 70) passes the model check on the measured numbers (the two rows marked
     "outside the design" in the `rating` report, not part of the go/no-go): with the bot level within ±2 of the
     arena's, all 12 cases end at 1,296-1,312 with 59.6-60.6% wins, and the strength sweep from 900 to 1,700 stays at
     59.8-60.8%; within ±1, every case passes except card edge +2 (65-73% wins). It would change
     `meta/matchmaking.ts` only, not the AI or the sim. Untested beyond the model: a bot two levels above the arena's
     shows on VS as a better-levelled opponent, which the owner may or may not want; and the design would need this as
     a written change before P1.
   - Retune the AI tiers so each tier is a real step (an AI change: battles change, outside this job).
   - Show the rating but keep today's hidden tier choice (the 60% target then holds only as well as it does today).
3. **The size of the level edge** (80% wins for one level, 95% at L3 for two) is larger than A16.2 assumed. It matters
   beyond this item: matchmaking by trophies alone, the War Path and the Daily's fairness all lean on it.
