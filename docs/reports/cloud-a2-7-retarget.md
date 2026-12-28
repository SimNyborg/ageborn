# Cloud builder A27-RETARGET: report

**Kort på dansk (til ejeren):**
En enhed, der stod fast foran en fjende, den ikke kunne nå, står ikke længere stille. Den skifter med det samme til den
bedste fjende inden for rækkevidde, hvis der er en. I 128 testkampe stod enheder før stille ved siden af en mulig fjende
77 gange (op til 12,6 sekunder ad gangen); nu sker det ikke. Reglen er slået til i det rigtige spil og i alle drops.
Review og orkestrator har godkendt den: de små balanceudsving fra de første målinger holdt ikke ved 4 gange flere
kampe, og ingen kort skal justeres. Reglen gør ikke simulationen langsommere. Den kommer med i release R7, og den
ændrer, hvordan kampene i spillet forløber. Du skal ikke gøre noget nu.

The A2.7 sticky-target hole (`docs/requests/wp2-sticky-target-out-of-reach.md`). Branch `a2-7-retarget`, from
`origin/main-ipy06f` 01189a3. **Save version: none** (no save change). `SIM_VERSION` 10.0.0 → **10.1.0**.

## Status

| Phase | State | Commit |
|---|---|---|
| Rule, flag, golden 19, tests, mutations | done | `01e983e` |
| Pins, content hashes, counter files (live, d1, d2) with re-duel proof | done | `01e983e` |
| Idle probe (128 seeds), replay-verify, side check | done | `01e983e` (tools), numbers here |
| DESIGN A2.7, decisions.md, this report | done | `b8411e9` |
| Push 2: review FIX 1, nits 2-4, probe re-run on head | done (round 2 PASS) | `4cfecee5` |
| Question 0 ruling recorded | done | `fb3741c3` |
| Balance smoke | done: two bars crossed at smoke size; not confirmed at 4x (question 0) | `4cec2bf` |
| Exploits smoke | done: one more bar crossed at smoke size; not confirmed at 4x | `9082f0f` |
| Gates drop 1 and 2 (base and after) | done: no gate verdict changes | this push |
| e2e determinism in Chromium | done: passes (goldens 01-19 in browser and Node) | `873c240` |
| Cost timing on a quiet machine | done: no cost (-2.0% a tick, +0.4% a match) | this push |
| Full suite before the final push: three pins outside the earlier scope re-recorded | done | this push |

## The rule

In `updateTarget` (`src/sim/systems/targeting.ts`), after the dead-or-invalid branch and before the 1 s re-check:

```ts
if (ctx.econ.reachRetarget && st.impactTick === 0 && !targetInRange(ctx, u, r, ai)) {
  const id = freshPick(ctx, u, r, a, ai, range);
  if (id !== NO_TARGET && id !== cur.id) {
    st.targetId = id;
    st.retargetTick = tick + retarget;
    return;
  }
}
```

- "Beyond reach" is `!targetInRange`, so Spotting's extra reach and the fort contact rule count.
- Candidates come from `freshPick`, the first-pick order (A2.7 classes, distance, id; forts per A16.14.2; base last).
- No switch while a windup is pending (`impactTick === 0`; `combat.ts` also calls `updateTarget` only then).
- A switch restarts the 1 s re-check.
- The base, bomber, siege-only and self-defence branches return earlier and are unchanged.
- With nothing in reach `freshPick` returns the current target or nothing, so the unit keeps it and walks.
- No new per-unit state, no allocation: `freshPick` scans in place.
- Ranged units get it too (the hole is the same); see decisions.md.

**Flag.** `battle.reachRetarget` (0 | 1, default 0): `RawBattleRules`, `BattleSchema`, `battleOf`, `EconomyRules`.
On in `src/content/raw/economy.ts` (live and every drop build from it), off on the frozen golden fixture.

## Goldens and versions

- Goldens 01-18 and `sig3c-first-cut`: files byte-identical (`git diff --stat` on `src/sim/test/golden/` shows only
  the new file). The sig3c test compares the doc with `simVersion` normalised (see decisions.md).
- Golden 19 `19-reach-retarget`: fixture copy with the flag on (`tests/fixtures/reachRetarget.ts`), seed 1901, short,
  rush vs heavy; content hash ca4bec67; side 1 destroys the base at tick 6360. A companion test asserts at least 10
  beyond-reach → in-reach switches in it and that the same commands on the plain fixture end on a different hash.
- `SIM_VERSION` 10.1.0, a minor bump on the 7.4.0 precedent.

**Content hashes**

| Build | Before | After |
|---|---|---|
| live | 7261ed9b | ae96420f |
| drop 1 | d20a3fe7 | d4973043 |
| drop 2 | 30643b66 | 401860da |
| drop 3 | 5cd5e2f4 | b3a996a0 |
| merge15 d0 | e5483d3d | 05fd3905 |
| merge15 d2 | 49d39cb0 | 5bda8648 |
| shogun d2 | 070ecbec | 331c254c |
| shogun d3 | e0d234fc | 3c8e00dc |

Every pin that moved carries its old value in a comment ("A2.7 reach retarget (SIM_VERSION 10.1.0, 2026-12-27); was …").

**3b live digests** (`signatures3b.inert.test.ts`; the test also asserts the old values with the flag off)

| Digest | Before | After |
|---|---|---|
| modern | -1186723751 | -1135535379 |
| mix | -1729698247 | 983052984 |
| match seed 11 | [14128, 1888163515] | [9593, -1728910673] |
| match seed 12 | [8193, -1749367405] | [9358, -557237266] |
| future, cosmic | unchanged | unchanged |

**AI pins.** Live identity and fuzz pins re-recorded. Winner flips: moss III vs ledger V (1 → 0), warden X vs echo V
(0 → 1), fuzz 1 (1 → 0), fuzz 5 (1 → 0). All other pins changed ticks and hashes but kept their winner.

**One test plays reach-off content**, with the reason in the file: `signatures3a.war.test.ts`'s ORIGIN comparison for
drops 0-2 (the origin recording predates the rule). **The divers bar** (`signatures3.real.test.ts`) plays the real
drop-3 content with the rule on since push 2 (review FIX 1): its window is widened from 8 seeds (8100-8107, where the
rule re-rolled the dive damage to +18%) to 48 (8100-8147), where both expects pass (+2.1% dive damage, Bazookas 267
against 263), in about 25 s of its 120 s timeout.

## Tests (`src/sim/test/targeting.test.ts`, 11 tests)

1. Flag off on the fixture, on in live.
2. **Knockback into the leash.** Fixture Cuirassier patched to knockback 20; it throws Footman A to edge 16-36 (beyond
   reach, inside the leash) while Footman B stands in reach. Next tick it targets B and hits B. Flag off: it stays on
   A for 300 ticks without starting a swing (the reported hole).
3. **Cuirassier and Footmen, live content.** B moved to edge 24.4, A to 8 between swings: on, it switches to A; off,
   no attack for 60 ticks.
4. **Nothing in reach:** keeps A, walks forward, swings at A.
5. **No switch during a windup (full tick):** target stays A until impact, the hit lands on A, then it turns to B.
6. A direct `updateTarget` call with a pending `impactTick` leaves the target unchanged.
7. **Back at the 1 s re-check:** a priority-armored unit switches from an out-of-reach Tuskback to an in-reach Bonker
   with `retargetTick = tick + 20`; with the Tuskback back in reach it returns to it between that due tick and +20.
8. **Spotting:** a mortar with Spotting keeps a marked target inside its spotted reach for 15 ticks while a nearer
   marked target appears (spotExtra counts as in reach).
9. **The pick is from reach, not the leash** (push 2, review nit 2a): the knockback case with a third enemy, a
   Tuskback the armored-first Cuirassier prefers, standing 26 lu away (beyond reach, inside the leash): the switch goes
   to Footman B in reach.
10. **The contact rule** (nit 2b): a footman in a palisade's contact set, more than 16 lu from it edge to edge, with
    an enemy footman 8 lu away and the re-check held off, keeps the wall on a tick between two swings.
11. **The base** (nit 2c): a footman 10 lu from the enemy gate aimed at an enemy 26 lu behind it (beyond reach, inside
    the leash) turns to the base; with the flag off it keeps the enemy.

**Mutations** (each run, then reverted):

| Mutation | Red tests |
|---|---|
| M1 remove the switch | 5 |
| M2 drop the windup guard (`impactTick === 0`) | 1 (test 6; the caller guard in `combat.ts` hides it in a full tick) |
| M3 `spotExtra` → 0 in `targetInRange` | 1 (test 8) |
| M4 no re-check reset on a switch | 1 (test 7) |
| M5 ignore the flag | 2 |
| R1 (review) beyond reach as `cur.dist > range` instead of `!targetInRange` | 2 (tests 8 and 10) |
| R2 (review) pick from reach + leash (`freshPick(..., range + leash)`) | 3 (tests 7, 9 and 11) |
| M1 again, with the new tests | 7 (tests 2, 3, 5, 6, 7, 9, 11) |

## Idle probe (`tools/retargetProbe.ts`)

Live bot matches, seeds 1-128 (format and tier from the seed: short/standard, tiers III, V, VII, IX), same seeds
before (base) and after. First 32 seeds in brackets.

**Re-run in push 2.** The first "after" run (the earlier version of this table) was taken before the regenerated
counter files went in; the bots read those files, so it played other matches than the committed head. The table now
shows head 01e983e (unchanged since in `src/`) with nit 3's counting fix. Before is unchanged (no episode there had an
alternative for only one tick, so the fix moves nothing).

| Measure | Before | After (head) |
|---|---|---|
| Idle-with-alternative episodes | 77 in 45 matches [24 in 14] | **0** [0] |
| Longest idle beside an alternative | 252 ticks | 2 ticks (a one-tick arrival, switched the next tick) |
| Idle with nothing in reach | 74 | 71 |
| All target changes | 86,516 [21,722] | 88,000 [21,574] (**+1.7%** [-0.7%]) |
| Switches away from a live target | 1,285 [309] | 3,355 [842] (**+161%**) |
| Flips back within 1 s | 30 | 112 |
| Downgrades among those switches | 97 (7.55%) [25, 8.1%] | 121 (**3.61%**) [17, 2.0%] |
| Beyond-reach switches, melee / ranged | 692 / 73 | 2,160 / 202 |
| Downgrades among beyond-reach switches | 22 of 765 | 50 of 2,362 (2.12%) |

The two one-tick episodes the first table listed (seeds 96 and 123) belonged to the stale run and do not occur on
head; nit 3 would have moved them from "nothing in reach" to neither count.

**Against the brief's bars:**
- Idle-with-alternative → 0: met.
- Switches within ±5%: met for all target changes (+1.7%; -0.7% on the first 32 seeds), not for switches away from a
  live target (+161%). The review rules this the rule doing its job (87% are followed by a swing at the new target);
  no grace period (question 1, answered).
- Class downgrades at most 2%: the share of downgrades among switches falls from 7.6% to 3.6% (8.1% to 2.0% on the
  first 32 seeds); among the rule's own beyond-reach switches it is 2.1%.

## Counter files

Regenerated and proven by re-duel (`tools/retargetReduel.ts`: with the flag on, a fresh duel reproduces every changed
cell of the new file; with it off, every cell of the old file; plus an unchanged-cell sample).

| File | Hash before → after | Cells changed | Max change | Re-duel |
|---|---|---|---|---|
| `counters.json` | 53203c9e → 339bf5f5 | 1,356 of 25,600 | 5,373 bp | 678/678 on and off; 124/124 unchanged |
| `counters.sig1.json` | sig1-b0c59377 → sig1-c77c3aea | 532 | 2,090 bp | 266/266; 132/132 |
| `counters.sig2.json` | sig2-745cfbe2 → sig2-4e2b6395 | 340 | 1,721 bp | 170/170; 132/132 |

Most-moved live cards (cells changed): hoplite 116, wooden horse 99, war chariot 76, tuskback 73, destrier knight 73,
cuirassier 71: the knockback and shove troops, as expected. Drop 3 has no counter file (none at base either).
`counters.m15.sig2.json` and `counters.shogun.sig2.json` are untouched as the brief says; they are now stale against the
new hashes and their tests only inform.

## Other checks

- **replay-verify:** goldens 01-14 pass; 15-19 and sig3c report "content matches no known content", exactly as on base
  (the tool knows only the game and fixture contents). Four live replays recorded after the change verify 4/4.
- **Side check** (`tools/retargetSides.ts`, 64 seeds, side 0 – side 1 – draws): tier VII vs VII 28-35-1 → 39-25-0;
  VII vs V 40-24-0 → 44-20-0. Within noise at 64 seeds; the rule has no side-dependent step (it reads no order other
  than the existing id tie-break). The balance smoke's mirror row below is the real test.
- **Suites:** vitest on `src/sim`, `src/content`, `src/ai`, `tests/integrity`: 173 files, 2,554 passed, 1 skipped.
  `tsc` clean, eslint clean on touched paths.
- **e2e determinism** (`tests/e2e/determinism.spec.ts`, Chromium, `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`): 1
  passed; its golden list includes golden 19's content. The spec's web server ran `npm run build` cleanly.

## Balance smoke (live, smoke size, same seeds; base 01189a3 vs after 01e983e)

**Two live bars are crossed at smoke size. Per the brief I stopped and reported; no card is retuned. Not confirmed at
4x the size (question 0).**

| Row | Bar | Base | After |
|---|---|---|---|
| `mirror.standard.finalBell` | ≤ 8% | 7.5% pass | **9.0% fail** |
| `mirror.standard.power.armyShare` | ≤ 40% | 37.5% pass | **40.6% fail** |
| `mirror.short.power.armyShare` | ≤ 40% | 32.3% pass | 38.2% pass (+5.9) |
| `mirror.standard.firstMover` (side bias) | 47-53% | 54.0% fail | 51.0% pass |
| `mirror.standard.window` | ≥ 80% | 70.5% fail | 80.0% pass |
| `mirror.short.window` | ≥ 80% | 91.5% | 96.0% |
| median length, short / standard | 7:00 / 10:30 ± 30 s | 7:19 / 10:23 | 7:27 / 10:43 |

Reading (a hypothesis, not proven): matches run longer (+8 s short, +20 s standard), which fits the rule (blocked troops now trade instead of
standing), and longer matches give more Final Bells and a larger power share of army damage. The Final Bell row is 15
→ 18 of 200 matches, inside sampling noise (about ±2 points); the two armyShare rows move the same way in both formats,
so that move is likely real. The side-bias row passes now (54.0 → 51.0).

**Cards.** Over 200 cards the net verdicts improve: 105 → 100 failing checks overall, card fails 87 → 82, mean |delta|
2.31 → 2.06 points, cards beyond ±6 points 14 → 12. 39 cards moved more than 3 points; the spread of the changes (SD
2.57) matches what two independent samples of this size give by chance (2.55), so most of these moves are noise, but
more cards than chance moved beyond 6.4 points (8 against about 2.5 expected), so these look real:

| Card | Win rate base → after (points) | Verdict |
|---|---|---|
| mammoth_matriarch (stone) | 36.4 → 47.5 (+11.1) | fail → fail (much closer) |
| squire_pair (medieval) | 44.5 → 52.3 (+7.8) | fail → fail |
| antimatter_rifler (cosmic) | 54.0 → 46.8 (-7.2) | fail → fail |
| greatsword_knight (medieval) | 55.0 → 47.9 (-7.1) | fail → fail |
| charybdis (bronze) | 48.5 → 55.5 (+7.0) | pass → fail |
| elk_chieftain (stone) | 41.9 → 48.6 (+6.8) | fail → fail |
| rhodian_slingers (bronze) | 49.5 → 56.0 (+6.5) | pass → fail |
| discus_thrower (bronze) | 50.9 → 57.4 (+6.5) | pass → fail |

Verdict flips across all checks: 32 fail → pass, 27 pass → fail (cards: 30 and 25).

Every card whose win rate moved more than 3 points (39 of 200):

| Card | Age | Base | After | Change | Verdict |
|---|---|---|---|---|---|
| mammoth_matriarch | stone | 36.4 | 47.5 | +11.1 | fail → fail |
| squire_pair | medieval | 44.5 | 52.2 | +7.8 | fail → fail |
| antimatter_rifler | cosmic | 54.0 | 46.8 | -7.2 | fail → fail |
| greatsword_knight | medieval | 55.0 | 47.9 | -7.1 | fail → fail |
| charybdis | bronze | 48.5 | 55.5 | +7.0 | pass → fail |
| elk_chieftain | stone | 41.9 | 48.6 | +6.8 | fail → fail |
| rhodian_slingers | bronze | 49.5 | 56.0 | +6.5 | pass → fail |
| discus_thrower | bronze | 50.9 | 57.4 | +6.5 | pass → fail |
| warhammer_sergeant | medieval | 49.5 | 55.8 | +6.2 | pass → fail |
| horse_artillery | gunpowder | 53.2 | 47.5 | -5.8 | fail → fail |
| longbow_volley | medieval | 42.2 | 47.8 | +5.5 | fail → fail |
| creeping_barrage | modern | 43.8 | 49.2 | +5.5 | fail → pass |
| drummer_boy | gunpowder | 43.6 | 48.5 | +4.9 | fail → pass |
| yeoman_archer | medieval | 45.8 | 50.5 | +4.8 | fail → pass |
| bolas_thrower | stone | 36.0 | 40.6 | +4.6 | fail → fail |
| balloon_admiral | gunpowder | 52.6 | 48.0 | -4.6 | fail → fail |
| medusa_gaze | bronze | 48.2 | 52.8 | +4.5 | fail → fail |
| sharpshooter | gunpowder | 55.0 | 50.5 | -4.5 | fail → pass |
| armoured_car | industrial | 46.2 | 50.8 | +4.5 | fail → pass |
| hydra | bronze | 51.1 | 55.4 | +4.2 | fail → fail |
| mortar_team | modern | 51.2 | 55.5 | +4.2 | pass → fail |
| sabertooth | stone | 45.4 | 49.4 | +4.0 | fail → pass |
| rocket_cart | gunpowder | 45.1 | 49.1 | +4.0 | fail → pass |
| sandbag_carrier | modern | 47.2 | 51.2 | +4.0 | fail → pass |
| torch_runner | stone | 46.9 | 50.8 | +3.9 | fail → pass |
| iron_mantlet | industrial | 50.5 | 46.8 | -3.8 | pass → fail |
| steam_driller | industrial | 50.0 | 46.2 | -3.8 | pass → fail |
| commando | modern | 50.5 | 54.2 | +3.8 | pass → fail |
| bulldog_sergeant | modern | 44.0 | 47.8 | +3.8 | fail → fail |
| nova_thrower | cosmic | 52.2 | 48.5 | -3.8 | pass → pass |
| atlatl_thrower | stone | 47.4 | 43.8 | -3.6 | fail → fail |
| pelt_rager | stone | 54.0 | 50.5 | -3.5 | fail → pass |
| ursa_paladin | medieval | 52.0 | 55.5 | +3.5 | fail → fail |
| alpine_climber | industrial | 47.5 | 51.0 | +3.5 | fail → pass |
| meteor_drizzle | cosmic | 40.1 | 36.8 | -3.4 | fail → fail |
| great_bell | medieval | 47.5 | 50.8 | +3.2 | fail → pass |
| grand_marshal | gunpowder | 50.8 | 47.5 | -3.2 | pass → fail |
| moonlings | cosmic | 50.8 | 47.5 | -3.2 | pass → pass |
| hide_shield | stone | 54.2 | 57.4 | +3.1 | fail → fail |

## Exploits smoke (live, smoke size, same seeds)

77 pass, 16 fail, 56 info on both sides. One verdict turns to fail, a third crossed live bar; one turns to pass.

| Row | Bar | Base | After |
|---|---|---|---|
| `exploit.duel.no_research.standard` | wins ≤ 30% | 27.0% pass | **37.0% fail** |
| `exploit.duel.no_research.short` | wins ≤ 30% | 51.0% fail | 42.0% fail |
| `exploit.power.no_power.standard` | wins 20-40% | 42.0% fail | 36.0% pass |
| `exploit.power.no_power.short` | wins 20-40% | 29.0% | 38.0% |
| `exploit.diff.few_then_evolve.4.short` | wins ≤ 10% | 11.0% fail | 16.0% fail |
| `exploit.flag_ball.short` / `.standard` | wins ≤ 45% | 20.0% / 8.0% | 30.0% / 18.0% |
| `exploit.shield_ball.short` / `.standard` | wins ≤ 45% | 27.0% / 45.0% | 36.0% / 34.0% |
| `exploit.longrange_ball.standard` | wins ≤ 45% | 40.0% | 45.0% |

These are every row that moved more than 3 points (100 matches a row, so one run's 95% interval is about ±9
points). The no-research rows move in opposite directions in the two formats (+10 standard, -9 short), which reads as
noise. The ball rows are mixed (flag and long range rise, shield rises in short and falls in standard); none crosses
its bar.

## Gates, drop 1 and drop 2 (smoke size, for information)

`tools/gates/run.sh` with `GATES_DROP` 1 and 2, `GATES_EXCEPT=bench`, base 01189a3 and head, same seeds. Each run reads
its own counter matrix (base: sig1-b0c59377 / sig2-745cfbe2; head: sig1-c77c3aea / sig2-4e2b6395; none stale).

**No gate changes verdict.** Drop 1: 3 pass, 8 fail, 2 skipped, 3 info on both. Drop 2: 4 pass, 7 fail, 2 skipped, 3
info on both. Row counts inside the gates:

| Gate | Drop 1 base → head | Drop 2 base → head |
|---|---|---|
| G1 | 19 pass, 4 fail → 20, 3 | 12, 2 → 13, 1 |
| G1P | 3, 2 → 4, 1 | 5, 0 → 5, 0 |
| G5 | 21, 3 → 22, 2 | 53, 6 → 55, 4 |
| G6 | 25, 18 → 23, 20 | 20, 15 → 19, 16 |
| G7 | 181, 10 → 186, 7 | 190, 5 → 189, 6 |
| G2, G3, G4, G8, LEG, SIG | unchanged | unchanged |

Rows that change verdict: 19 of 527 in drop 1, 10 of 539 in drop 2, most of them moves of 1-3 points across a bar.
Drop 1 (format: row, base → head):

| Row | Base | Head |
|---|---|---|
| G1 hunting_wolves (drop − live) | fail, 6.1 pts | pass, 4.1 |
| G1 bolas_thrower (drop − live) | pass, 2.0 | fail, 5.5 |
| G1 boulder_hurler (drop − live) | fail, 8.0 | pass, 3.1 |
| G1P greatsword_knight for destrier_knight | fail, -8.4 | pass, -4.0 |
| G5 Cover ball, Final Bell vs Balanced (standard) | fail, 6% | pass, 2% |
| G6 pack → kennel_master | pass, 2.5 | fail, 0.0 |
| G6 phalanx → phalangite | pass, 2.5 | fail, 0.3 |
| G6 shieldWall → hide_shield | fail, 11.5 | pass, 5.8 |
| G6 wedge → tuskback | pass, 2.0 | fail, 1.0 |
| G7 camp vs the wall Bell Δ (stone) | info, -7.5 | fail, -8.5 |
| G7 camp vs the wall (bronze) | fail, -3.1 | pass, -1.0 |
| G7 camp vs the wall Bell Δ (medieval) | fail, -8.5 | pass, -2.3 |
| G7 No power vs Balanced (standard) | pass, 39.0% | fail, 41.0% |
| G7 No research vs Balanced (standard) | fail, 34.0% | pass, 29.0% |
| G7 Flag ball vs tier VII (standard) | fail, +7.0 vs live | pass, -4.0 |
| G7 Line ball vs tier VII (short) | fail, +6.0 vs live | pass, +2.0 |
| G7 Standard War matches 8:30-12:30 | info, 67.0% | fail, 63.0% |
| G7 Standard War first-mover (side 0) | info, 53.5% | pass, 50.8% |
| G7 enemy army touched by one cast (standard) | fail, 40.7% | info, 41.9% |

Drop 2:

| Row | Base | Head |
|---|---|---|
| G1 bronze_cannon (drop − live) | fail, 6.3 pts | pass, 4.6 |
| G5 Legion screen vs tier VII (standard) | fail, +4.0 vs live | pass, +2.0 |
| G5 Line ball vs Formation ball (short) | fail, 26.0% | pass, 25.0% |
| G6 firingLine → carbineer | pass, 3.5 | fail, 0.3 |
| G6 wedge → cuirassier (forced) | fail, 1.0 | pass, 2.8 |
| G6 square → fusilier | pass, 2.3 | fail, 0.5 |
| G7 camp vs the wall Bell Δ (gunpowder) | pass, 3.3 | info, 5.5 |
| G7 No power vs Balanced (standard) | fail, 47.0% | pass, 37.5% |
| G7 No research vs Balanced (standard) | pass, 30.0% | fail, 31.0% |
| G7 Standard War first-mover (side 0) | info, 55.8% | fail, 53.5% |

Two rows read oddly: the drop-2 first-mover row moves toward 50% (55.8 → 53.5) yet turns from info to fail, and the
drop-1 "touched by one cast" row moves 1 point yet turns from fail to info. Their verdicts follow the gate tool's own
logic for those rows, which I have not traced. The G6 rows that turn to fail
are signature values (pack, phalanx, wedge, firingLine, square) falling toward 0 by 1-3 points, inside their intervals.

## Cost

`tools/retargetProbe.ts --seeds 32 --time` on the quiet container after every batch, base and head alternating, three
runs each:

| Run | Base µs a tick | Head µs a tick |
|---|---|---|
| 1 | 33.32 | 32.55 |
| 2 | 31.96 | 31.51 |
| 3 | 32.23 | 31.51 |
| mean | 32.50 | 31.86 (**-2.0%**) |

Per match: base 347.1 ms, head 348.4 ms (+0.4%); head's 32 matches run 2.4% more ticks (349,906 against 341,693), as
the balance smoke's longer matches showed. Within the 2% bar either way: the rule adds no measurable cost a tick.

## Pins re-recorded in the final push

The full suite before the final push found three tests outside the paths covered earlier, each a live-match pin that
passes on base:
- `src/tutorial/test/ui3Inert.test.ts`: the live, drop-1 and drop-2 final hashes (seed 7) re-recorded; a new case asserts
  the old three with `reachRetarget` 0.
- `src/render/test/signatures3.hash.test.ts`: the live sim, view and effects digests (seed 11) re-recorded; the old ones
  are kept as `liveReachOff` and pass with the switch off, so VIEW-3's inertness claim still holds. The drop-2 pin did
  not move.
- `tools/test/lead.test.ts`: on seed 5 the `lead_spam` habit now gets one `notLeading` rejection: a Strike it sent from
  an observation 3 ticks before its led troop died arrives after the death (traced: died at 4686, rejected at 4689).
  The habit's promise ("never sends what the sim would reject on the observation it has") still holds; the test now
  accepts a `notLeading` only within the proxy's 6-tick delay after a led troop's death, and still demands zero for
  every other lead rejection.

## Questions

0. **Answered (round 2): accepted, no retune, the flag stays on.** At 4x the smoke size none of the three crossings
   holds and base already fails those bars at that size (`docs/reports/a27-confirm-a.md`); of the eight flagged cards
   only Mammoth Matriarch (+4.9) and probably Elk Chieftain (+3.2) move for real, both toward 50
   (`docs/reports/a27-confirm-b.md`). Recorded in decisions.md.

1. Answered by the review: the extra switches are the rule doing its job; no grace period.

READY TO MERGE (READY FOR REVIEW: the commit that adds this line, on top of fb3741c3)
