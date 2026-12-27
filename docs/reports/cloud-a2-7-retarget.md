# Cloud builder A27-RETARGET: report

**Kort på dansk (til ejeren):**
En enhed, der stod fast foran en fjende, den ikke kunne nå, står ikke længere stille. Den skifter med det samme til den
bedste fjende inden for rækkevidde, hvis der er en. I 128 testkampe stod enheder før stille ved siden af en mulig fjende
77 gange (op til 12,6 sekunder ad gangen); nu sker det ikke. Reglen er slået til i det rigtige spil og i drop 1 og 2.
Balance- og gate-målingerne kører stadig og står nedenfor, når de er færdige. Du skal ikke gøre noget nu.

The A2.7 sticky-target hole (`docs/requests/wp2-sticky-target-out-of-reach.md`). Branch `a2-7-retarget`, from
`origin/main-ipy06f` 01189a3. **Save version: none** (no save change). `SIM_VERSION` 10.0.0 → **10.1.0**.

## Status

| Phase | State | Commit |
|---|---|---|
| Rule, flag, golden 19, tests, mutations | done | `01e983e` |
| Pins, content hashes, counter files (live, d1, d2) with re-duel proof | done | `01e983e` |
| Idle probe (128 seeds), replay-verify, side check | done | `01e983e` (tools), numbers here |
| DESIGN A2.7, decisions.md, this report | done | this push |
| Balance smoke, exploits smoke, gates drop 1 and 2 (base and after) | running | |
| e2e determinism in Chromium | done: passes (goldens 01-19 in browser and Node) | this push |
| Cost timing on a quiet machine | pending (after the batch) | |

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

**Two tests now play reach-off content**, with the reason in the file:
- `signatures3a.war.test.ts`: the ORIGIN comparison for drops 0-2 (the origin recording predates the rule).
- `signatures3.real.test.ts`: the divers bar. On its 8-seed window it reads +18% with the rule on; over 48 seeds it is
  +2.1% on and -0.6% off. The bar's question is the AI's divers counter, not the targeting rule.

## Tests (`src/sim/test/targeting.test.ts`, 8 tests)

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

**Mutations** (each run, then reverted):

| Mutation | Red tests |
|---|---|
| M1 remove the switch | 5 |
| M2 drop the windup guard (`impactTick === 0`) | 1 (test 6; the caller guard in `combat.ts` hides it in a full tick) |
| M3 `spotExtra` → 0 in `targetInRange` | 1 (test 8) |
| M4 no re-check reset on a switch | 1 (test 7) |
| M5 ignore the flag | 2 |

## Idle probe (`tools/retargetProbe.ts`)

Live bot matches, seeds 1-128 (format and tier from the seed: short/standard, tiers III, V, VII, IX), same seeds
before (base) and after. First 32 seeds in brackets.

| Measure | Before | After |
|---|---|---|
| Idle-with-alternative episodes | 77 in 45 matches [24 in 14] | 2 [0] |
| of those, alternative in reach 2+ ticks | 77 | **0** |
| Longest idle beside an alternative | 252 ticks | 2 ticks |
| Idle with nothing in reach | 74 | 86 |
| All target changes | 86,516 | 88,664 (**+2.48%**) |
| Switches away from a live target | 1,285 [309] | 3,326 [829] (**+159%**) |
| Flips back within 1 s | 30 | 106 |
| Downgrades among those switches | 97 (7.55%) | 144 (**4.33%**) |
| Beyond-reach switches, melee / ranged | 692 / 73 | 2,107 / 218 |
| Downgrades among beyond-reach switches | 22 | 46 of 2,325 (1.98%) |

The two "after" episodes (seed 96 carbineer → steam golem, seed 123 friar → destrier knight) are the alternative
arriving on the tick the probe counts; the unit switches the next tick.

**Against the brief's bars:**
- Idle-with-alternative → 0: met (0 episodes lasting more than the one tick it takes).
- Switches within ±5%: met for all target changes (+2.5%), **not met** for switches away from a live target (+159%).
  The cause is the rule itself: every knockback or shove that puts the target just out of reach now gives the unit a
  new target, where before it stood still. I read the brief's bar as "the rule must not churn targets overall"; if it
  means voluntary switches, this design cannot meet it. A softer variant (switch only after the target has stayed out
  of reach for N ticks) would cut the count but bring back short idles. Not built; a question below.
- Class downgrades at most 2%: met for the rule's own switches (1.98%); the share among all voluntary switches fell.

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

## Balance, exploits and gates (running)

Pending: base and after on the same seeds, smoke size. Will list every card or row that moves more than 3 points, the
mirror side-bias row, and any verdict change in the drop 1 and drop 2 gates.

## Cost

Base: 34.3-35.3 µs a tick over 32 matches (noise about 3%). The after figure needs a quiet machine and is pending.

## Questions

1. The ±5% switch bar: met for all target changes, not for switches away from a live target (+159%). Is that reading
   right, or do you want the grace-period variant measured?
