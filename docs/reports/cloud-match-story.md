# Cloud builder MATCH-STORY: report

Queue item 58, change 6 part a, "The match story" (`docs/design-history/item58-strategic-depth.md` 3.3 change 6, SK14
in section 4) with the SK14 blame oracle the lead ruled on in `docs/feedback/depth-stakes.md`. Branch `match-story`,
from `main-ipy06f`. Logic and measurement only: no sim, contract, content hash, save, golden, i18n or `SIM_VERSION`
change, and nothing on screen yet. The Result card is part b, after item 61's wrap-up.

## Summary for the owner (Danish)

Kamphistorien er bygget som logik, men vises ikke endnu. Under en kamp noterer spillet nu (kun når funktionen er slået
til) hvem der havde den største hær, forskellen i basernes liv, hvornår hver side udviklede sig, Last Stand, Siege og
rebet, kampene, guld der lå stille, og hvad Granary, Market og en Mint gav tilbage. Bagefter finder den vendepunktet:
det sted, hvor vinderen tog føringen, og den begivenhed, der forklarer det. Målingen viser, at historien passer: siden,
der tog føringen ved vendepunktet, vandt 96,5% af kampene mellem to lige stærke AI'er og 99,5% af de skriptede par
(målet var 75% og 80%). Den anden halvdel, om resultatskærmens forklaring på et nederlag rammer den rigtige årsag,
klarer ikke målet: den rammer 69% (mål 80%), og rebet nævnes ved 87% af de nederlag, rebet afgjorde (mål 90%). Jeg har
vist, at målet ikke kan nås med den måling: når man spiller det samme nederlag om uden rebet med en lille forskel,
giver det et andet udfald hver fjerde gang. Jeg foreslår derfor en anden målestok (se nedenfor). Du skal ikke gøre
noget nu. Kortet på resultatskærmen kommer i del b.

## The switch

`MATCH_STORY_RELEASED` in `src/app/matchStorySwitch.ts`, false. `?dev=1&story=1` turns the recorder on (in a dev build
and on Pages alike, like `?dev=1&stakes=1`); `?dev=1&story=0` turns it off. With it off, `createBattle` makes no
recorder (`BattleHandle.story` is null) and nothing else changes. With it on, nothing shows yet: the recorder only
collects, and `battle.story.finish(outcome)` (called by the session's end) holds the `MatchStory` for part b.

## What was built

- `src/content/matchStory.ts`: the thresholds as data (sample once a second; the army lead rule ×1.25 and +100 gold
  for 5 s, the same as the skill board's `TIMELINE_RULES`; the decisive base lead 15 points with a 5-point floor; 3 s
  without contact ends a fight; idle gold above 400 for 20 s behind the flag; the moment window 15 s before to 5 s
  after the turning point; a fight names it at a 150-gold swing, a wave at 250 gold). Not in `schema.ts`, not in
  `compile.ts hashedSlice`, not re-exported from `src/content/index.ts`: the content hash is unchanged (the pins pass).
- `src/app/matchStory.ts`:
  - `sampleFrame(observation)`: both armies' value (trained troops only, card cost shared by a squad; no summons,
    forts or the dying), both bases' HP in bp as the bars show it, the seat's own gold and whether its whole army
    stands behind its own flag. It reads only `sim.observe(side)`, so it cannot see hidden state.
  - `MatchStoryRecorder`: `update(events, sim)` each tick reads the events and, every 20 ticks, one observation;
    `finish(outcome)` builds the `MatchStory`: the two lines (one value a second), markers (both sides' evolves, Last
    Stand, Overdrive, Siege, the rope's first bite per side), the army-lead changes and time held, the age race (mean
    evolve gap over the ages both raced), bounty gold, troop value killed and lost, the fights, idle gold (own side),
    what each economy pick returned, and the turning point.
  - The turning point is the last army-lead change at or before the winner's decisive base lead (the first sample of
    the final stretch where the winner leads by 15 points and never falls under 5 again); with no army-lead change
    before it, the decisive base lead itself (`by: 'base'`). Its moment is the first that applies in the window: the
    leader's Last Stand killing troops, the rope taking the other side, a fight the leader won by 150 gold or more (the
    biggest), a power that killed 150 gold or more, the leader's evolve, or a wave of 250 gold of fresh troops.
  - Economy returns: Granary and Market pay their income per tick from completion to the end; Forage and Bounty
    Hunters pay the share of each kill's bounty their rule added (the sim's formula in `deaths.ts` read back, so it is
    exact up to integer rounding); a Mint pays its `goldEarned` payouts against every Mint placed.
- `src/app/battle.ts`: five lines. The recorder is made when `o.story ?? matchStoryHere()` is true, fed in the
  existing `onTick` after the defeat-cause tracker, and closed in `onEnd`.
- `tools/matchStory.ts` (SK14) and `tools/test/matchStory.test.ts`, `src/app/test/matchStory.test.ts`.

## SK14, measured

`npx tsx tools/matchStory.ts` (defaults: 200 tier VII mirrors, 200 decisive pair matches, 200 replayed losses; Short
War, L7, seed 58,014; 153 s on 3 workers). Full output: `docs/reports/match-story-sk14.md`.

### Part 1: the story's leader (passes)

| Row | Turning-point leader wins | Target | Longer army lead wins | More troop value killed wins |
| --- | --- | --- | --- | --- |
| Tier VII mirror | 96.5% [93.0, 98.3] (n = 200) | ≥ 75% | 82.0% | 57.3% |
| Decisive pair (two-rule script vs plain) | 99.5% [97.2, 99.9] (n = 200) | ≥ 80% | **5.0%** | 96.5% |

At 1,000 mirrors: 97.2% [96.0, 98.1]. Every turning point was an army-lead change (none fell back to the base lead);
it comes a median 75 s before the decisive base lead and 135 s before the end. With the lowered moment thresholds,
179 of 200 turning points (90%) name an event (mirror: fight 125, wave 32, rope 17, power 3, evolve 2, none 21).

Worth knowing for part b: the design's other two candidates do not hold up. "The longer army lead" wins only 5% of
the decisive pairs (the banking script spends less time ahead and still wins), and "the larger trade total" wins only
57% of mirrors. So the card should lead with the turning point, and show "Army lead held 3:40 of 7:05" as a fact, not
as the reason.

### Part 2: the blame oracle (fails; the oracle itself is the limit)

For each of the first 200 decided mirrors, the loss is replayed on the same seed and bots with the rope's crumble at 0
(when the rope took the loser) and with Last Stand's blast at nothing for both sides (when the winner's horn killed the
loser's troops). The bots read the unpatched content and see the real rope in their observation, and the run checks
with state hashes once a second that every replay is the same match up to the first crumble or blast: **100%**
(191 of 191). The rope is the measured cause when its replay saves the loser (Final Bell or a win).

| Row | Value | Target |
| --- | --- | --- |
| `defeatCause` names the measured cause | 69.0% [62.3, 75.0] (n = 200) | ≥ 80% |
| Rope losses named the rope | 87.2% [79.0, 92.5] (n = 94) | ≥ 90% |
| Rope named, the replay found another cause (false positives) | 50 | reported |
| Their Last Stand named where it was the cause | 0 of 2 | reported |

At 600 losses (1,000 mirrors): 65.5% [61.6, 69.2] and 80.5% [75.4, 84.8] (n = 267), 155 false positives.

Why it fails, and why no threshold fixes it:

- **The oracle is unstable.** Two replays that differ only slightly disagree often. The same rope-off replay with the
  bots seeing the rope as off (instead of as it was) agrees with the first on the outcome in only 73.3% (n = 187;
  75.8% at n = 566). An ensemble of five rope-off replays (the plain one, and four where one bot's commands land 1 or
  2 ticks late from the first crumble, so the prefix stays identical) is unanimous in only 56.7% (62.0% at n = 566).
  Whether a loser survives without the rope is close to a coin flip for a third of the losses, so a deterministic
  reason cannot agree with a single replay much above about 75%.
- **No rule over what the Result can know does better.** The sweep (both oracles, in the full output) tries the rope's
  share of all base damage from 10% to 90%, its share of the HP left when it began, and a projection (would the base
  have lasted to the Bell at the troops' own damage rate after the rope began). The best agreement is 72-74% (at 70-75%
  of damage, or the projection at 200%), and recall then drops to 57-77%. Offline grids over share, the army and base
  gap at the rope's start, the time it ran and the projection also top out at 74% against the majority oracle.
- **The 40% rule is on the plateau.** Agreement is 68-69% from 35% to 50% (65.5-66.7% at n = 600); recall falls from
  89% to 80% across that range. Moving it buys nothing measurable.
- **The line still carries real information.** When the Result names the rope, the five-replay ensemble saves the
  loser in 63.0% of replays (59.8% at n = 600); when the rope took the loser but the Result does not name it, in
  25.1% (26.8%). On the losses where all five replays agree, agreement is 79.8% (n = 119) and rope recall 91.1%.
- Last Stand: their horn was the measured cause in only 2 of 200 losses (5 of 600) and the classifier named none (its
  rule needs 8 kills); too rare to judge.

The decisive pair's losses, reported beside it (scripts, not the gate): agreement 93.0%, rope recall 6 of 7.

### Frame cost

`npx tsx tools/matchStory.ts --bench 20`: the same 20 mirrors with and without the recorder (and a check that the
match hashes are identical, so the recorder never changes a match): 196 ms against 195 ms a match, within noise; the
recorder timed inside the match costs 0.33 µs a tick, 3.0 ms over a whole 7-minute match. A tick is 50 ms at speed 1.

## Decisions where the brief left a choice

1. **Public state only, by construction.** The sampler takes an `Observation` from `sim.observe(side)`; the recorder's
   sim type exposes only `state.tick` and `observe`. The real-match test wraps the sim in a proxy that throws on any
   other read, and counts one observation a second per seat.
2. **The turning point's leader is the side that took the army lead**, timed where its lead began (the start of the
   5-second hold), not where the hold confirmed it: that is the moment a player would recognise.
3. **The army lead rule is the skill board's** (`TIMELINE_RULES`), copied into the data file, so SK6's lead changes and
   the story's are the same count.
4. **Moment thresholds lowered after measuring** (fight 300 → 150, wave added at 250): at 300, 47% of turning points had
   no event in the window because tier VII lead changes are small (100-500 gold). The design rule "the definitions
   change first" applies to the leader bar, which passed either way.
5. **The Last Stand oracle turns the blast off for both sides** (the sim has no per-side switch, and `src/sim` is not
   mine). It can only under-credit the winner's horn. Last Stand losses were too rare for this to matter.
6. **`DEFEAT_ROPE_SHARE_BP` stays at 40%.** The brief asked to tune it against the oracle; the sweep shows a plateau, and
   `src/app/defeatCause.ts` is not in my paths. No request filed, because no change is proposed.
7. **The report goes to `reports/` (ignored) and a copy of this run to `docs/reports/match-story-sk14.md`.** The tool
   is standalone (`npx tsx tools/matchStory.ts`) because `tools/sim-cli.ts` is not mine; it is its own worker entry
   through `tools/lib/worker-boot.mjs`.

## Proposal for SK14's second half (for the lead)

The single-replay oracle cannot support an 80% bar: its own two-replay agreement is about 75%. Three options, my
recommendation first:

1. **Measure calibration against the five-replay ensemble instead of agreement with one replay.** Bar: when the Result
   names the rope, the rope-off ensemble saves the loser in ≥ 55% of replays, and at least 25 points more often than
   when the rope took the loser but was not named. Today: 63.0% against 25.1% (59.8% against 26.8% at n = 600): passes.
   Keep the ≥ 80% agreement bar only on the losses the ensemble is unanimous about (today 79.8%, n = 119; 74.8%,
   n = 385 at 600, so that part is borderline).
2. **Make the rope line a pure fact** ("The rope took 62% of your walls", always true and exactly measured) and drop the
   blame bar. This needs copy work in part b.
3. Keep the bar and accept that it fails, with the 40% rule as the best available.

## Tests and checks

- `src/app/test/matchStory.test.ts` (15): the switch; the sampler (valuation, sides, flag, determinism); the army lead
  and the decisive lead rules; the age race; the turning point with a Last Stand moment, the base fallback, a draw;
  fight splitting; idle gold; Granary and Bounty Hunters returns; real AI matches (only `state.tick` and `observe`
  read, once a second, the same story twice, both seats agree); `createBattle` off by default and on with
  `story: true`, closed by the session's end.
- `tools/test/matchStory.test.ts` (10): jobs, replay content (only the crumble or the blast changes; the live content
  untouched), which losses get replays, the reducers, the projection, and a real loss replayed rope-off and jittered,
  identical up to the first crumble.
- `npm run typecheck`, `npm run lint`: clean. Whole `npx vitest run`: 621 files passed, 1 skipped (11,953 tests), goldens
  and content pins included. `npm run build`: passes.
- No screenshots: nothing is drawn in part a.

## Not done

- The Result card (part b), its strings and the Playwright review.
- Last Stand as a blame cause cannot be judged at this sample size (2-5 cases).

## Questions for the orchestrator

1. Which of the three proposals above should SK14's second half use?
2. Should part b's rope line move to the fact wording (proposal 2), whichever bar is chosen?

READY FOR REVIEW 2c9387a9
