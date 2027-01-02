# Cloud report: CAUGHT-P0 (item 58 change 8, powers at the right moment): NO-GO

Builder DEPTH-B-RECHECK (TOP-TIERS session), branch `depth-b-recheck` started again from `origin/main-ipy06f`
70058fe0. Brief: `docs/briefs/caught-p0.md`; design: `docs/design-history/item58-strategic-depth.md` 3.3, change 8.

## Verdict

**No-go by the design's pass rule.** Two of the four go/no-go rows fail at full size and the rule is not what moves
them: `power_read` against the same script's value habit is **−3.3 points** (target +5 to +12), and baiting before
a wave is **−7.6 points** against a reader (target +5). SK13 passes, and the formation row was not run (the brief
stops the work at a clear failure). The rule also makes most held balls *stronger* against tier VII (the long-range
ball +12.4 points), the opposite of its target, because the bots cast untimed and lose the 10%. And it is rare where
it can matter: 6.4% of the bots' damaging casts have any committed troop in their zone at the start, and a player
facing Gunpowder or Industrial sees 0.09 and 0 commitments a minute.

**What a player would see:** a power cast into a chariot's charge or an aim line hits half again as hard, but in these
matches it almost never comes up, and holding the power to wait for it loses more than it gains.

## What is built (behind the switch, off everywhere)

- **The rule**, `src/sim/caught.ts`, data in `economy.power.committed` (absent: the game as today):
  `{ committedBp: 15000, controlBp: 15000, spoil: true, states: ['charging', 'aiming'], powerBp: 9000 }`. `powerBp`
  carries the design's "every damaging power −10%" as one lever instead of editing every power's numbers.
  - Committed: Momentum's run-up full or its charge swing pending (`charging`); an Aimed Shot windup pending
    (`aiming`, the attack's `aim` flag).
  - At the cast (`castPower`), the ids of the enemies committed in the telegraph are kept on the cast
    (`PowerCastState.committedIds`). The zone test is drop 3's `castCatches` ("judged at the cast"), shared, not
    rewritten.
  - Damage pipeline step 8, beside the Legendary ×0.5: × `committedBp` when caught (committed at the cast or at
    impact), × `powerBp` otherwise. Stun, snare and slow × `controlBp` when caught (`applyPowerStatus`). With `spoil`,
    a caught troop's pending windup is cancelled (`cancelWindups`, as a stun does).
  - Observation: `units[].aiming`, only in content with the rule. The cast's ids enter the state hash only when
    present.
- **Contracts and schema:** `CommittedRules`, `PowerEconomyRules.committed?`, `PowerCastState.committedIds?`,
  `Observation.units[].aiming?`; the content schema accepts the optional field. No `SIM_VERSION` bump.
- **Golden 20** (`20-caught-committed`): golden 18's drop-1 war on a fixture copy with the rule on, both sides
  casting their Home power into the first charge or aim they see. A test checks that it catches a charge and an aim
  at the cast, that at least one caught troop was no longer committed at impact, and that the same commands on the
  fixture without the rule end on another hash. `src/sim/test/caught.test.ts` covers the states, ×1.5 / ×0.9, the
  control scale, the spoil and content without the field.
- **Byte for byte without the switch:** `tools/simPerf/identity.ts` on the base tree and on this branch: **300 of 300
  matches identical** (final hash, commands, ticks, winner; 30 of them every tick) over live, drops 1-3, the merged
  and the Samurai builds. Goldens 01-19 unchanged; the content hash unchanged.
- **Scripts** (`tools/proxies.ts`): `powerHabit: 'read'`; `ctrbank_power_read` (the two-rule reference that casts only
  into 2 or more committed troops its zone covers, else holds up to the reload + 10 s, then its value habit);
  `read_hyst` / `read_hyst_slow` (the same on the frequency-neutral reference, 0.5 s and 3 s); `ctrbank_bait` (the
  reference with `bait_wave`'s bait, see below). Row tool `tools/caught/pair.ts`, counts `tools/caught/frequency.ts`,
  patch `tools/patches/caught-p0.json`.

## The rows (drop 1, level 7, Short, 800 matches a row, seeds 96000-96399 × 2 sides, fresh)

"Rule" is drop 1 with the patch, "none" drop 1 without it; the paired column is rule − none per seed. 0 crashed.

| Row | Target | Rule | None | Rule − none, paired [95%] | Verdict |
|---|---|---|---|---|---|
| `power_read` v the value habit (`ctrbank_power_read` v `steady_ctrbank`) | +5 to +12 | **46.7%** [43.3, 50.2] (−3.3) | 48.6% (−1.4) | −1.9 [−6.8, +2.9] | **fails** |
| Bait before the wave, v a reader (`ctrbank_bait` minus `steady_ctrbank`, each v `ctrbank_power_read`) | ≥ +5 | 45.7% − 53.3% = **−7.6** [−12.7, −2.5] | −9.2 [−14.1, −4.4] | | **fails** |
| The design's bait row (`bait_wave` minus `plain_wave` v tier VII) | ≥ +5 | 0.9% − 0.5% = +0.4 [−0.4, +1.2] | 0.0% − 0.0% | | cannot judge (both scripts lose 99% on drop 1) |
| SK13 for the rule (`read_hyst_slow` v `read_hyst`) | within 10 of 50 | 53.8% [50.3, 57.2] | 52.4% | +1.4 [−3.4, +6.2] | passes |
| `no_power` v `balanced` | loses 60-80% | 44.5% (loses 55.5%) | 43.4% | +1.1 [−1.2, +3.4] | fails, as without the rule (live: 30%, smoke) |
| Long-range ball v tier VII | −5 or more | 38.3% | 25.9% | **+12.4** [+8.3, +16.4] | fails (the wrong way) |
| Shield ball | −5 or more | 25.8% | 23.3% | +2.5 [−1.2, +6.2] | fails |
| Line ball | −5 or more | 26.4% | 23.8% | +2.7 [−1.1, +6.4] | fails |
| Cover ball | −5 or more | 23.6% | 25.3% | −1.6 [−5.1, +1.8] | fails |
| Cover ball, Gunpowder second (`short.medieval`) | −5 or more | 65.0% | 68.3% | −3.2 [−6.5, −0.0] | fails |
| Flag ball | −5 or more | 15.2% | 13.1% | +2.1 [−1.0, +5.1] | fails |
| Spot ball | −5 or more | 18.3% | 12.8% | +5.4 [+2.0, +8.9] | fails (the wrong way) |
| Formation ball | −5 or more | 19.8% | 20.4% | −0.6 [−4.1, +2.8] | fails |
| Drop 1's G6 formations still +2 to +8 | | | | | not run (stopped at the failures above) |

- **The bait row as designed cannot be read on drop 1:** `bait_wave` and `plain_wave` (bank 500, then all in) lose
  99-100% to tier VII, and in smoke 92-100% to tiers III and V and to the two-rule scripts. So I measured the bait
  with the board's reference script (`ctrbank_bait`, the same bait, the reference's bank) against the one opponent the
  bait is meant for, a reader that waits for commitment. It costs 7.6 points with the rule and 9.2 without; most likely the reader does not
  spend its power on the bait, so the 150 gold is simply lost (not traced).
- **Why `power_read` does not gain:** the rule rewards a cast into committed troops, but on drop 1 committed troops
  are rare (below), so the reader mostly holds for 10 s past its reload and then casts by the value habit anyway;
  the held time likely costs about what the caught bonus returns (not traced cast by cast). Without the rule the same script is −1.4; the rule adds
  nothing measurable (−1.9 [−6.8, +2.9]).
- **Why held balls get stronger:** tier VII's casts are untimed (the AI's read comes after a go), so the rule's −10% on
  every uncaught hit weakens the bot's answer to a ball. The design expected the rule to add a timing answer to the
  balls; without a bot that times its casts it takes one away.
- The smoke rows (40 matches) had read +7.5 for `power_read`; the full row reversed it, as the smoke rule warns.

## How often it happens (200 bot matches on drop 1 with the rule, tiers V-VII, Short and Standard)

- **Casts:** 3,248 damaging casts by the bots; **207 (6.4%)** had 1 or more enemy troop committed in their telegraph
  at the start (222 troops in all).
- **Commitments a player sees** (a troop starting to charge or aim, per minute of the owning side's time in the age):

| Age | Commitments | Side-minutes | Per minute |
|---|---|---|---|
| Stone | 370 | 484 | 0.76 |
| Bronze | 793 | 792 | 1.00 |
| Medieval | 1,898 | 1,207 | 1.57 |
| Gunpowder | 36 | 386 | **0.09** |
| Industrial | 0 | 561 | **0.00** |

So the rule is invisible in Gunpowder and Industrial (drop 1 gives those ages almost no chargers or aimers), marginal
in Stone (under one a minute), and only Medieval comes near the "more than one a minute" a player needs to learn it.

## Runs and wall time

Smoke rows (40 matches) first, then the full rows: 34 rows × 800 matches, 24-62 s each with 3 workers (about 25
minutes); the frequency run, 200 matches, about 3 minutes; the identity proof 3 × 100 matches, about 30 s each.

## What I chose not to do

- **The formation row (G6)** and value per gold: the brief stops at a clear failure, and two go/no-go rows failed at
  full size.
- **Tuning the levers** (`committedBp` 12,500, a shorter hold): the design names 12,500 for an overshoot, and the rows
  undershoot; a shorter hold would be a different script than the one the design specifies.
- **The AI read, the HUD pips and the hit-stop:** after a go only.

## Proposals

1. Keep the rule in the code behind its switch (it costs nothing off) or delete it; I lean to deleting, with golden
   20, if change 8 is dropped, since nothing else reads it.
2. If change 8 is to be tried again, it needs content first: committed states in Gunpowder and later ages (drop 1 has
   none there), and a bait script that is not too weak to measure. Then the same rows, with the bot's caught read on
   both sides for the held-ball row.
3. `no_power` loses only 55-57% on drop 1 with or without the rule (30% on live in smoke): that is drop 1's power
   value, outside this change, and worth a look in drop 1's own gate.

## Other files touched

- `tests/fixtures/caughtCommitted.ts` (new) and `tests/e2e/determinism/entry.ts`: golden 20's content joins the
  fixtures the cross-engine determinism spec replays on (`goldenFixtures.test.ts` requires every golden file to have
  one). The Playwright determinism spec itself was not run here.
- `src/save/test/store.test.ts`: "gives up replay space" pushed every golden file into the 20-replay ring and expected
  all of them; with 21 goldens it now takes the last 20 (`REPLAY_RING_SIZE`). A test fix only.

## Checks

Typecheck, lint, the whole vitest suite (653 files, 12,472 tests; the one failure was the store test above, fixed and
rerun with `src/save`: 304 tests) and `npm run build`. The identity proof above (300 of 300).

READY FOR REVIEW 3dc0ae59f99b2b9bcbe8b1acaebc272be617d103
