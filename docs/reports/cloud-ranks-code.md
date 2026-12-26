# Cloud builder RANKS-CODE: items 9 and 1 (ranks and rating), phases P0-P2

**DONE** (2026-12-25). The switched-on pass round 2 passed (REVIEW-3) and 3cac3b4 is merged into main-ipy06f. The last
commit fixes the carried copy nit ("New frame · Helm Frame" said frame twice; the label is now "Earned"). The ranks stay
behind the switch; the switch-on waits for the orchestrator, with item 58's P0 criterion 3 for the rating.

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
(430 points from II to III, 256 from IV to V, about 100 from V to X in all). The cause sits in `src/ai/tiers.ts`, in
three parts (corrected after REVIEW-3):

- the numeric rows (decision time, mistakes, actions, aim, power use, gold float) are interpolated between the listed
  rows at tiers 0, 1, 3, 5, 7 and 10;
- `counterDepth` and `maxTurrets` are **not** interpolated: they take the lower listed row (`lo.counterDepth`,
  `lo.maxTurrets`), so they step at I, III, V and VII and stay flat inside each pair, which matches the measured pairs
  at least as well as the interpolation does;
- most yes/no abilities switch on at odd tiers (III, V, VII, X), but some switch on at even ones: II (forts), IV
  (`punishThin`), VI (`econPlan`, `waveCommit`, `readsHeldLine`, one base turret) and VIII (two base turrets). The 4v3,
  6v5 and 8v7 pairs measure flat, so these even-tier switches add almost nothing.

So "interpolate the rows" is not the whole remedy: item 58 should first test which of these carries the pairing (for
example an A/B with `counterDepth` interpolated against today) before retuning. The `strength` tool only measures pairs
two tiers apart (II, IV, ... X), which is why this was not seen before. Refitted anchors (tier V kept at 1,300, pooled where a pair measured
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
- Each seed plays both seatings (mirrored seeds), so the two matches of a seed are correlated: the binomial intervals of
  the edge cells and the tier pairs are somewhat too narrow (the effective sample of a 200-match cell lies between 100
  and 200). No verdict changes: the edge interval would widen to at most about ±17%, still inside ±30%, and the flat
  pairs stay flat (REVIEW-3's re-run with fresh seeds 7001 landed within about one standard error of every cell).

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

## Feedback FIX, phase 0 round 2 (REVIEW-3, answered)

1. The "Tier spacing" paragraph now states that `counterDepth` and `maxTurrets` take the lower listed row (they step at
   I, III, V and VII), that abilities also switch on at II, IV, VI and VIII, and that item 58 should test which of these
   carries the pairing (an A/B with `counterDepth` interpolated) before retuning. Checked against `src/ai/tiers.ts`
   (`FORT_FROM` 2, `PUNISH_THIN_FROM` 4, `CRAFT_FROM` 6, `baseTurrets` 2 from 8; `lo.counterDepth`, `lo.maxTurrets`).
2. The caveat on the mirrored seeds is added under Caveats.

## Feedback FIX, phase 0 round 1 (answered)

The lead's FIX of 2026-12-24 in `docs/feedback/ranks-code.md`:

1. *Build the ranks alone (item 9), with the rating kept hidden as today; save v17; write the split into the design as an
   addendum; keep the rating's code paths out of P1.* Done in P1 below. The addendum is
   `docs/design-history/item9-item1-ranks-and-rating.md` "Addendum A" (what is built, what waits for item 58, the small
   decisions made while building). Save v17 holds only `stats.countingWins`; no `rating`, `showRatings`, `meta/rating.ts`,
   `arenaEdge` or rating string exists on the branch.
2. *The rating and its matchmaking wait for queue item 58; build none of the three options; keep `tools/rating.ts` as
   it is.* Nothing of the three is built, and `tools/rating.ts` is unchanged since the P0 commit.
3. *Run every visible string past `docs/copy-guide.md` with P2's screens.* See P2.

## P1: the rules for the ranks (save v17)

**Save version: v17** (the one reserved for this branch). One step, `src/save/migrations/v17.ts`: `stats.countingWins =
stats.wins` when the doc has no valid count (a re-run keeps it); `mmr` and everything else stay as they are; the store
writes `ageborn.backup.pre-v17` first. Frozen fixture `src/save/test/fixtures/v17.json` (the v16 fixture migrated).

| Part | What |
|---|---|
| Contracts (WP0) | `ProfileStats.countingWins`; `RewardStep { kind: 'rank'; rank; frame: string \| null; dust }`; `OnlinePlayer.rank?`, `frame?` (presentation only, outside every hash) |
| Content (WP1) | `content.ranks` = `{ enabled: false, list (40), armyKeys }` (`content/ranks.ts`); the nine service frames in `cosmetics.frames` with `rank` and `released: false`; `FrameDef.codexLevel` optional; `names.online.rankBands` and `frameOddsBp`; schema rows (40 rising ranks, frame links both ways, bands, odds sum 10,000, 8 Codex + 9 service frames); `rank.army.<age>` and `frame.<id>.name` strings; `ranksPreview(content)` for dev pages and tests |
| Meta (WP7) | `meta/ranks.ts`: `rankAt`, `rankOf`, `rankProgress`, `opensArmy`, `addCountingWin` (hooked into `applyMatchResultAt` right after the War Chest, on the same `isCountingWin`), `fillRankFrames` (from `tickTimersAt`; flag `rank.frameEquipped`), `onlineRankFor` (drawn after every existing draw of `onlinePlayerFor`) |
| Save (WP8) | v17, the schema's `countingWins`, the replay schema's optional `rank` and `frame` |
| Tools | `tools/economy.ts` records the counting wins at each arena's first arrival and checks the rank there against the found players' band |

**The switch.** `content.ranks.enabled` is false, so with this branch a player sees nothing new: the count runs (from
v17 on), but no promotion step, no Dust, no frame and no found-player rank. Tested: with the switch off the reward steps,
currencies, cosmetics, the load fill and the found player are exactly as before; with it on (`ranksPreview`) a crossing
stages one step with 20 × n Dust and the frame, the whole climb pays 16,380 Dust in 39 steps and grants each of the nine
frames once, the auto-wear rule holds, an unreleased frame is never granted or worn by a found player, and 200 found
players per arena keep their name, avatar, trophies, banner and flag.

**Economy** (`npx tsx tools/sim-cli.ts economy`, 30 seeds, 10 min): all 27 rank rows pass, the same numbers as P0 (4.18
counting wins a day engaged, top after 2.58 years; casual 6.0 years). The new band rows pass in all eight arenas: the
engaged player reaches Arena 1-8 at ranks 1, 2, 4, 6, 7, 9, 10 and 11, inside every band and one or two below the band's
usual rank (the model plays only Ranked; real players add War Path and Daily wins, so the usual ranks look right). The
one failing economy row ("Focused War Plan at L7", 99 days against about 42) is an existing gate this item does not touch
(it reads 82 with `--plan-days 0`, the P0 run's flag).

**Decisions** (also in the addendum, A.3): the switch is named `ranks.enabled`, because the design's
`ladder.rating.levelFair` belongs to the rating; the armies are a fixed list, not `AGE_ORDER`; the found player's rank
draw (60% within one of the usual rank, 25% below, 15% above) and frame draw; a granted service frame joins
`cosmetics.fresh` under its plain id, which the existing NEW-pip code ignores until P2's Frame row reads it.

**Tests added:** `src/meta/test/ranks.test.ts` (19), `src/save/test/ranksMigration.test.ts` (6), rank rows in
`src/content/test/ranks.test.ts` (a rank name never equals another name in the game; "Lieutenant" is also War Path's
mini-boss role label, a word and not a name, noted for the copy pass) and `tools/test/economy.test.ts`. Updated:
`narratorMigration.test.ts` (the chain now runs on to v17), `content/test/meta.test.ts` (8 Codex + 9 service frames),
`profileArt.test.ts` (the Codex frame tests read the Codex frames).

## P2: the screens for the ranks (behind the switch)

Nothing below shows in the live game: every surface checks `content.ranks.enabled`, which is false. The dev screens
page shows them with `&ranks=1` (for example `/?dev=1&ranks=1#screens/profile/mid/1280x720`), which swaps the content
for `ranksPreview(content)`.

| Surface | What it shows |
|---|---|
| Profile | The 104 px avatar wears its rank badge; the rank's name under the title; a **Rank** card: badge, name, army, "7 of 40", the line, the bar with "10 wins to Lochagos" (or "Top rank"), the nine service frames (earned or locked with "Rank 11: Man-at-Arms"), **See all ranks** (the forty by army, yours marked, the wins each needs) and an info panel on what counts |
| Result | A promotion is its own step before the progress bar: the badge stamps in (anticipation, squash and settle; a fade under Reduce motion), "Promoted", the name and line, its Dust (which joins the wallet moment); the first rank of an army says "Called up: Medieval army"; a frame rank shows the frame with **Wear it** or "Wearing it". The portrait wears the badge |
| VS (ranked) | Both cards wear their badge and frame; the found player's come from its rank and frame, never an unreleased frame |
| Home | The found card's avatar wears badge and frame; the 32 px profile avatar its frame only |
| Customize › Frame | A **Service frames** row above the **Codex frames**: released frames only, locked ones name their rank, a frame a promotion granted wears NEW for that visit and leaves the NEW list |

**Art.** `src/ui/components/avatar/rankArt.ts` holds stand-ins only: the nine frames as the Codex frames' ring in the
army's material colour with a plain crest and seat, and the badges as the army's shape with 1-5 countable marks (the
top rank an anchor with five stars). `RANK_ART_PLACEHOLDER` is true, every badge carries `data-placeholder="rank-art"`,
and a test fails if the switch goes on or a service frame is released while it is true. RANKS-ART replaced this file in
P3 (below); the ids are design 6.8's.

**Copy.** Every new string checked against `docs/copy-guide.md`: sentence case, buttons are verbs ("See all ranks",
"Wear it"), no em dash, no exclamation mark (a promotion is not on the copy lint's list of peaks, so "Promoted" has
none), "Daily Challenge" and "War Path" as the glossary spells them. The rank names and lines are the design's drafts
(design 6.9's pass is RANKS-ART's or the lead's call); a test checks that no quick-chat line mentions a rank or rating.
The known clash "Lieutenant" (a rank, and War Path's mini-boss role label) stays allow-listed for that pass.

**Screenshots** (Playwright, 844x390 and 1280x720, `mid` and `maxed` saves): Profile, the All ranks list, Result with
a promotion (with and without a frame), VS against a found player, Home's found card and Customize › Frame. Fixed after
looking: the army headings in the list were taller rows (now their own line), the Hellas studs and Great War chevrons
were too small to count, the badge on VS overlapped the name and the Player chip (it now sits on the frame's seat), the
VS badge did not shrink with the phone layout's 96 px portraits (it is now 28% of the avatar's rendered width), and
the frame strip showed reached frames as locked before the load fill had run.

**Tests added:** `src/ui/screens/test/ranks.test.tsx` (13: the switch off shows nothing anywhere; the UI rank model
equals meta's for every count; found players never show an unreleased frame; the placeholder gate; Profile's card, the
list, the top rank; Result's step, Wear it and the portrait; VS; Customize's row, NEW and the lock; no rank word in
quick chat), and in `profileArt.test.ts` the tone test now covers the nine service frames and every badge.

**Checks before the P2 push:** `npm run typecheck` and `npm run lint` clean, the whole vitest suite green (443 files,
9,801 tests, 2 skipped; the sim goldens and SIM_VERSION untouched), `npm run build` clean.

## P3: the art swap (pushed after RANKS-ART's 770695d)

The orchestrator's GO of 2026-12-25. `origin/main-ipy06f` merged in (P0-P2 were already on it), then `ranks-art`
770695d. One conflict, `avatar/ProfileArt.tsx`: ranks-art's side kept, so one frame table holds the Codex frames and
`avatar/serviceFrames.ts`.

- **Deleted:** `src/ui/components/RankBadge.tsx` (`RankBadge`, `RankedAvatar`), `src/ui/components/avatar/rankArt.ts`
  and its `rank.css`. `RANK_ART_PLACEHOLDER` and `data-placeholder="rank-art"` are gone with them: all rank art is now
  final (badges, nine frames), so no placeholder flag is left anywhere.
- **The screens use ranks-art's API:** `RankBadge` with `badgeForRank(index)` on the Rank card, the All ranks list and
  the Result step; `RankSeat` on Profile (104), the Result's portrait, VS (150) and Home's found card (44). The Result
  step's stamp is `rank`, or `grand` for rank 40 (Large). The call-up now plays `FrameSwap` (design 6.10): when the
  promotion put the frame on, from the army before's service frame; when the player taps **Wear it**, from what they
  wore.
- **Fluid portraits:** `RankSeat` takes a size in px, but VS's phone queries shrink the portrait to 96, 68 or 56 px and
  the Result's portrait is `clamp(76px, 20vh, 132px)` (70 px on a phone). `vs.css` and `result.css` size the seat and
  its badge to match (28% of the portrait, 16 px at least), so the badge stays on the portrait. Seen at 844x390: VS
  seat 96 px with a 27 px badge, Result 70 px with 20 px, Home's found card 44 px with 16 px.
- **Tests:** `ranks.test.tsx`'s placeholder gate is replaced by "the final art matches the rank table" (one drawn
  frame per service frame in content; `badgeForRank` gives every rank's army, grade and top) and "no placeholder tag
  on screen"; the Result test checks that Wear it plays the swap. In `profileArt.test.ts` the Codex tone test goes back
  to the Codex frames (its limit is 0.385); the service frames keep ranks-art's own tone test (`serviceFrames.test.ts`,
  limit 0.42, which Planet's comet outline #18695a needs), and the "every frame is drawn" test still covers all
  seventeen. My placeholder badge tests went with the placeholder; ranks-art's `rankBadge.test.tsx` covers the badges.
- **The switch stays off** (`content.ranks.enabled = false`, the nine service frames unreleased).

**Screenshots** with `&ranks=1` at 844x390 and 1280x720: Profile, All ranks, Result with the Man-at-Arms call-up
(before and after Wear it), VS against the found player, Home's found card, Customize › Frame. Fixed after looking:
the Result's badge sat beside the shrunken portrait and VS's beside the 96 px one (both fixed by the fluid seat
above).

**Checks before the P3 push:** `npm run typecheck` and `npm run lint` clean, the whole vitest suite green (459 files,
9,973 tests, 2 skipped; the sim goldens and SIM_VERSION untouched), `npm run build` clean. Save version: v17, unchanged.

## P3 round 2: the rank sounds, the gallery nits, and what remains

REVIEW-3 passed P3 (merged as b8385ca into main-ipy06f) and asked for the sounds' status, a release block for them, and
the list of what remains.

### The rank moments' sounds: none is made yet

Design 6.10 names `rank_up` and `frame_on`; rank 40's Large moment gets its own `rank_top`. None is in the sound
manifest (`src/audio/sounds.ts`) or a recorded sheet (`assets.gen.ts`). The screens call them now (`RANK_SOUNDS` in
`ui/screens/model/ranks.ts`); the audio service drops an id it does not know (`stats.dropped.unknown`), so the moments
play silent until the audio track adds them, with no change to the screens.

| Id | Moment | When it is called | Length | The feel |
|---|---|---|---|---|
| `rank_up` | A promotion's stamp on the Result (Medium, at most 2 s) | When the rank step appears; the badge lifts and glows for 120 ms and stamps down 365 ms after the call | 0.8-1.2 s | A short snare roll (about 300 ms, rising) into one firm stamp, wood on parchment with a low thump, then a small bright ring as the glint shows. Proud, not a fanfare: it is rarer than a capsule but smaller than a victory. UI bus, `maxVoices: 1` |
| `rank_top` | Rank 40, Lord High Admiral (Large, about 4 s) | When the step appears; the stamp lands 620 ms in, the five stars tick from 900 ms, one every ~420 ms, gold rays turn until about 4.5 s | 3.5-4.5 s | A longer roll into a heavier stamp, five rising ticks for the stars (or a caller-pitched tick), and a short brass close. The one rank moment allowed to be grand. UI bus, once per player |
| `frame_on` | The call-up's frame swap (the first rank of an army with a frame, or Wear it) | 760 ms after the swap starts, when the new frame starts to slam on (at once under Reduce motion); the impact is 290 ms after the call | 0.4-0.6 s | A quick whoosh in and a solid clack, like a metal rim seating on a plate, in the army's material if variants are made (bone, bronze, steel...). UI bus, `maxVoices: 1` |

The old frame's drop is silent; the rating's count ticks reuse the existing ticks (design 6.10), and the rating waits for
item 58 anyway.

**Release block:** `ranks.test.tsx` fails if `content.ranks.enabled` is true while any of the three ids is missing from
the manifest or the recorded sheet, the same rule 3 as the art had. If the audio track ships a final ZzFX design
without a recorded sheet, it relaxes that one line. A second test checks that the Result calls `rank_up`, `rank_top`
for rank 40, and `frame_on` when the frame lands after Wear it.

### The two nits

- **N1:** the screens page's "Home ranked: opponent found" now uses the online fixture (Kenji_77, Lochagos, the Crest
  frame) instead of whatever the preview services return (`rankedPreview` takes an optional opponent), so the found
  card always shows badge and frame with `&ranks=1`.
- **N2:** the "Result: promoted to" variants set the save's counting wins to the new rank's, so the portrait wears the
  new badge beside the promotion.

**Checks before this push:** `npm run typecheck` and `npm run lint` clean, the whole vitest suite green (465 files,
10,090 tests, 2 skipped; sim goldens and SIM_VERSION untouched), `npm run build` clean. Save version: v17. Seen at
844x390 and 1280x720: Home's found card and the promoted Result.

## The switched-on pass through the real game (orchestrator's GO, 2026-12-25)

The switch was flipped in the working tree only (`ranks.enabled = true`, the nine service frames released), never
committed: `git checkout` restored both files before the tests and the commit. The game ran from `npm run dev`
(`?dev=1&game=1`), not the screens gallery, at 844x390 and 1280x720.

**A Ranked win that promotes.** A save past onboarding with 169 counting wins (rank 10, Strategos), wearing the Crest
frame, pressed Battle: the search found a player, VS, and the match was played to its end by the dev autopilot (the
real AI at tier V on your side) against the real Ranked opponent, with the dev fast-forward. Four real wins in four
tries, each time:
- the Result's **Promoted** step: Man-at-Arms, "Called up: Medieval army", +220 Dust, the Helm frame;
- with a service frame worn (Crest) the Helm frame went on by itself and the step read "Wearing it" after the swap;
  with a Codex frame worn (Bark) it stayed on until **Wear it**, which swapped the frame in;
- the save afterwards: 170 counting wins, the Helm frame owned and marked NEW, worn; Home, Profile (Man-at-Arms, 11 of
  40, "46 wins to Knight Bachelor", three frames earned), All ranks and Customize › Frame (the Helm tile marked New,
  cleared after the visit) all agreed.

**VS and Home's found card** with the online opponent the search found: both cards wear badge and frame; the found
card's 44 px avatar now carries its badge in the corner (below).

**The first load of an existing save** (the v16 and v17 fixtures written to localStorage, then a real boot):

| Save | After the load |
|---|---|
| v16 fixture (16 wins, wears Bark) | migrated to v17, 16 counting wins (rank 4, Leader of Fifty); the Tusk frame (rank 2) owned and NEW; Bark kept |
| v17 fixture (16 counting wins, wears Bark) | the same: Tusk owned and NEW, Bark kept |
| v16 fixture wearing no frame | the same, and Tusk worn (a profile with no frame gets the highest one once) |

No page errors in any run.

**Fixed after looking:**
- **REVIEW-3's nit: the found card's badge covered the mouth.** On an avatar where the 16 px badge is more than 30% of
  the width (the found card's 44 px), `RankSeat` now puts it on the frame's bottom right corner
  (`badgeInCorner`, class `rk-seat--corner`); 56 px and up keep it at the bottom centre. Its API is unchanged; a test in
  `rankBadge.test.tsx` covers it.
- **The frame preview after the swap** had a lighter rim than before it (the swap draws the avatar with its colour rim
  under the frame). Once the swap has played (1.4 s, or the 450 ms fade under Reduce motion) the plain framed avatar
  returns; the Result test checks it.

Nothing else needed a fix. The switch-on is one data change, and the release block holds: with the switch flipped
locally, `ranks.test.tsx` failed on the three missing sounds, as it should.

**Checks before this push:** `npm run typecheck` and `npm run lint` clean with the switch back off, the whole vitest
suite green (465 files, 10,091 tests, 2 skipped; sim goldens and SIM_VERSION untouched), `npm run build` clean. Save
version: v17.

Screenshots: `docs/reports/img/ranks-code-real-phone.jpg` (844x390: found card, VS, the Result's promotion, Profile,
All ranks, Customize › Frame, Profile and Customize after loading the v17 and v16 fixtures),
`docs/reports/img/ranks-code-real-desktop.jpg` (1280x720: found card, VS, the promotion before and after Wear it,
Profile, Customize after loading the v16 fixture) and `docs/reports/img/ranks-code-found-corner.png` (the corner badge).

## The switched-on pass, round 2 (REVIEW-3's FIX, 2026-12-25)

Checked again with the switch flipped in the working tree only (never committed), in the real game, on a notched phone
(Chromium's safe-area override: 47 px left and right, 21 px bottom, as on the owner's iPhone) and at 1280x720.

**1. The Promoted step on a notched phone.** The Dust amount now sits on the "Promoted" title line, so the frame row
runs the card's full width under the text; "New frame", the frame's name and "Wearing it" keep to one line each
(`white-space: nowrap`, with an ellipsis only as the last guard), and **Wear it** / "Wearing it" sit at the row's right
end. Seen at 844x390 with the insets before and after Wear it for Helm (rank 11) and for the longest name, Admiralty
Frame (rank 40, Lord High Admiral, whose line takes two lines), at 812x375 with 50 px insets (the smallest notched
iPhone in landscape) and at 1280x720: everything on one line. Only at 740x330 with 47 px insets, narrower than any
notched iPhone, does "Helm Frame" end in an ellipsis.

**2. VS names the rank.** Each ranked VS card shows the rank's name under the player's name (6.1, 6.11), in the rank
card's gold display face: "Strategos" and "Leader of Five" at 844x390 with the insets, "Admiral of the Fleet" and
"Leader of a Hundred" at 1280x720. Under 340 px of height the found player's arena label drops (6.11's fallback; seen
at 740x330). Addendum A.3 now says so.

**3. The release is one data change.** The tests about the off state no longer read the live data:
- `ui/screens/test/ranks.test.tsx`: "never shows a found player an unreleased frame" and "with the ranks switch off"
  use their own switched-off copy (switch off, `released: false` on the nine frames); a new test, "the release is one
  data change", applies the release to a copy (switch on, `released` removed) and checks every rank surface and rule on
  it, and that no rank sound is missing.
- `content/test/meta.test.ts`: the frames test checks that the nine service frames are released exactly when the
  switch is on, which holds before and after the release.
- Running the whole suite with the switch flipped found eight more such tests, which I fixed the same way: six in my
  `meta/test/ranks.test.ts` (an explicit off copy, and a switch-on copy with the frames still unreleased), and two Dust
  checks in `meta/test/feats.test.ts` and `meta/test/conquest.test.ts` (outside my files: a feat win or a Conquest star
  win also counts toward the ranks, so they now add the Dust of a promotion the same win brings; none while the switch
  is off).
- With the switch flipped locally (`enabled: true`, `released` removed from the nine frames, nothing else), the whole
  suite passes: 522 files, 10,715 tests, 3 skipped. With it off, the same.

**Nits.** Customize › General: the preview now wears the player's badge in the frame's seat, as Profile does (seen at
844x390 with the insets and at 1280x720; a test covers it, and none shows with the switch off). The copy nit ("frame"
twice) is for 6.9's copy pass and is listed under "What remains".

**Checks before this push:** with the switch back off, `npm run typecheck` and `npm run lint` clean, the whole vitest
suite green (522 files, 10,715 tests, 3 skipped; sim goldens and SIM_VERSION untouched), `npm run build` clean. No sim,
AI or content data change. Save version: v17 (main has since moved to v18; my rank fields are unchanged).

Screenshots: `docs/reports/img/ranks-code-notch-phone.jpg` (notched phone: the Promoted step for Helm before and after
Wear it, the same for Admiralty, VS at 844x390 and 740x330, the Promoted step at 812x375 with 50 px insets, Customize's
preview) and `docs/reports/img/ranks-code-notch-desktop.jpg` (1280x720: the Promoted step for Admiralty, VS, Customize).

## What remains before the switch goes on (design 7.1)

Design 7.1's P3 ends with "the frames are released and the switch goes on in one release". The ranks (item 9) need:

1. ~~The three sounds~~: done. UI-SOUNDS shipped `rank_up`, `rank_top` and `frame_on` (merged into main as e5f0529b);
   the release block passes with the switch on.
2. **Design 6.9's copy pass** on the forty rank names and lines, still the design's drafts (the lead's or the
   owner's call; "Lieutenant" also names War Path's mini-boss role and stays allow-listed until then). REVIEW-3's copy
   nit is fixed: the Promoted step's label `ui.rank.newFrame` now reads "Earned", so the row says "Earned · Helm Frame".
3. **The release itself, as one data change:** `content.ranks.enabled = true` in `src/content/ranks.ts` and `released`
   removed from the nine service frames in `src/content/cosmetics.ts`. Nothing else: the whole suite passes with exactly
   that change (checked in the switched-on round 2 above). Players' counts have run since save v17; on their first load
   after the release each gets the frames of the ranks they reached, and a player with no frame wears the highest. No
   migration is needed.
4. **The owner's check** (7.1's last row): the owner plays Ranked for a few days and reads the ladder, for names and
   pacing.

The art (P3) is done and passed. Not part of the ranks' release: the rating, its glyph on screen and level-fair
matchmaking wait for queue item 58 (Addendum A.2), with `tools/rating.ts` as the measure. I stop here: the switch-on and
the owner's Ranked check are the orchestrator's and the owner's call.
