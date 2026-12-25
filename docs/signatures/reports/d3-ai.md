# Track AI-3 report: the bots' drop-3 rules (milestone A3)

Branch `d3-ai`, from `main-ipy06f` 6159b8b, merged up to `main-ipy06f` 9c12174 (M0 and G3a included; K3a, K3b, C3a
and C3b not out yet). Brief: `docs/signatures/PLAN-3.md` 6.5, DESIGN A18.17.18 "The AI".

## Status (newest first)

- 2026-12-25 ~13:10 UTC, first push: every rule of the tier table is built behind the switch and unit-tested on a fake
  drop-3 content (`src/ai/test/sig3Helpers.ts`) with synthetic observations. Live, drop-1 and drop-2 play is
  hash-identical to `main-ipy06f` 9c12174 (`signatures3.identity.test.ts`, plus the unchanged
  `signatures.live.test.ts` and every earlier AI test). Not yet done: the real-sim runs (they wait for K3a, K3b and
  C3a) and the `overrun_rush` smoke read (next push, see "Not done yet").

## What was built

| Commit | What |
|---|---|
| (first) | Book facts, observation fields, tier columns, `src/ai/sig3.ts`, the brain, counter and power hooks |
| (first) | `sig3Helpers.ts` (fake drop 3), `signatures3.rules.test.ts` (29 tests), `signatures3.identity.test.ts` (7 matches) |

### The switch

Every rule checks `CardBook.sig3Active` (via `sig3On`), which is true only when some card carries a drop-3 fact:
`AttackDef.fuse`, a `dive` ability, `cover.hardlight`, `emp.hardlightOffMs > 0`, `heal.tags`, a `timeStop` that
applies a `mark` status (the pulse), or `SignatureDef.primed`. Three facts are annotations only and never make a card
a signature card on their own, because live and earlier content already have them: `deathBlast` (`onDeathExplode`),
`timeStop` (`freezeMs > 0`) and `overrunSize` (drop 2's `overrun.maxSize`). Live, drop-1 and drop-2 books read
`sig3Active` false and carry no drop-3 fact on any card (tested).

### The book (`book.ts`) and the view (`view.ts`)

- `SigCard` gains `fuse`, `dive { shape, half, telegraphTicks }`, `hardlight`, `empSwitch { radius, offTicks }`,
  `healTags`, `pulse { radius, markTicks, markBp }`, `primed`, and the annotations `deathBlast`, `timeStop`,
  `overrunSize`. `UnitCard` gains `tags` and `size` (plain card data, needed for heal tags, mechs and overrun limits).
  `formationBreaker` also counts a dive (the Strafer; the Dive Bomber already counted as a bomber).
- `SeenUnit` gains the four observation fields, only when present: `fuse { tick, by }`, `diving { p, half, impactTick }`
  (half in milli-lu), `coverOff` and `primed`.

### The tier columns (`tiers.ts`)

`sig3Answers` from III, `sig3Plans` from V, `sig3Timing` from VII (A18.17.18's three bands).

### The rules (`sig3.ts`), and where the brain uses them

| Tier | Rule | How |
|---|---|---|
| all | A diver in its telegraph ×1.5 in the pressure sum | `diveThreatExtra`: its locked point within the pressure radius with an own ground troop under it; the ×1 it already counts where it flies is not counted twice |
| III+ | The Sticky Bomber trains with or after a front | `fuseTrainBonus`: −8,000 while no fronting ground troop is out or queued |
| III+ | Anti-air ×1.25 against a scouted diver; the EMP switch ×1.25 against a hardlight wall | `sig3Cell` in `counterScore`, sample flags `diver` and `hardlight` from the book |
| III+ | A plan's healer matches its army's tags | `healTagsBonus`: −6,000 while no own troop (out or queued) carries the healer's tags |
| III+ | An unblocked overrunner is a base threat | `overrunThreat`: each overrunner in the bot's half beyond the pressure radius with no own troop above its size, no braced troop and no built fort between it and the gate counts at its value in the turret pressure (the raider read's pattern) |
| V+ | A planter ×1.5 in a power's value | `PowerContext.sig3Bp`: the enemies named as `by` on own units' pending fuses |
| V+ | No Hold to form up under a diver without own anti-air | `holdToFormUp` returns false while `diverOverhead` |
| V+ | Charge for at most 4 s into a `coverOff` wall when own shooters reach it | A Charge tap from Hold (`sig3Taps`, kind `emp`), back to Hold at its flag once the wall is on again or 4 s passed and the stance gap allows |
| V+ | Living troops ahead of mechs into a scouted EMP | `livingFirstWanted` (EMP on the lane or on the public Scouted list; own front-most ground troop a mech or none; no living troop queued) lifts the best living train above the best mech train, in a banked wave or a burst |
| V+ | Split a banked wave against a primed diver or Clock Titan, or a Moon Whale | `Sig3Track.splitGate`: the first half (half the gold) goes as a wave, then 3 s without trains, then the second half within 10 s; one split per spending spree |
| V+ | A power on enemies the own Sky Hermit's pulse marked | `Sig3Track.observe` reads the own Hermit's glint going out and marks the enemies in its radius for the mark's time minus one decision interval; `sig3Bp` ×1.5 |
| VII+ | Break the hold under a locked bomb | A Charge tap (kind `dive`) when a bomb's locked point covers at least 3 own held, unengaged ground troops and a command landing next tick leaves enough ticks for the slowest of them to walk `halfLu`; never for a strafe; back to Hold once the bomb has landed and at least the 3 s stance gap has passed |
| VII+ | No held ball behind own hardlight within 300 lu of a scouted EMP Saboteur | `hardlightFlagLimit`: the flag backs off to the Saboteur's position − 300 − 20 lu; where that is behind the nearest legal flag, the bot does not hold (it charges) |
| VII+ | Bait a primed Time Stop, EMP or pulse with the cheapest card | Drop 1's Home-power bait machinery with a `cycle` flag: banks, trains the cheapest card, released once no such glint is lit |

Every stance rule only offers a command while `View.stanceReady`, so the stance gap (`AI_STANCE_GAP_TICKS` 60),
the reaction floor, the decision interval and the snapshot delay all hold. The generals' plan swaps are CONTENT-3's
data (`PlanSwap`), nothing in the AI. No raid guard.

## Decisions (also in `docs/decisions.md`, "Signatures drop 3 (AI-3)")

1. **The dive estimate at every tier.** A18.17.18 puts "Estimates" outside the tier table, like drop 1's charging ×2,
   so it applies at every tier on drop-3 content.
2. **Taps outrank every other action** (`TAP_SCORE`). A tap costs no gold and its window is a second or two; urgent
   trains scored up to about 52,000 in the test scenes and would have delayed it past the bomb. Trains, casts and Last
   Stand wait one decision interval. A tap that the lane does not show within 2 s (the command never landed) is
   dropped. While a tap runs, the plain stance and flag logic stay out of it; if the plain read stops wanting Hold, the
   tap ends and the Charge becomes the bot's own.
3. **The split is a gold split.** The brief says "split a banked wave (at least 3 s apart)": the first half is half
   the gold at the start, then a 3 s pause, then the rest as a wave within 10 s.
4. **Pulse marks are inferred.** The observation has no mark field, so the bot reads its own Hermit's glint going out
   and counts a mark conservatively (its duration minus one decision interval).
5. **The sweeper read** (the Moon Whale) is limited to Legendary `followBehind` cones in ages that carry drop-3 facts,
   so the Lindworm and older cones keep drop 2's play on a drop-3 content.
6. **The hardlight ball's limit** clamps the flag both when the bot takes Hold and when it moves the flag; below the
   nearest legal flag it does not hold.
7. **The planter and mark weights act through the power's value only.** The strike target ranking (`strikeK`) is
   unchanged, so a strike picks a planter only when it is also among the best targets by the old ranking (a limitation;
   see the questions).
8. **Lesson 3** (Cover, hardlight Cover and stagger fronts count in the held-ball read) needed no change:
   `shieldWall` reads every `cover` ability (hardlight included) and `lineFrontValue` reads `cover` and `shove` (the
   Assault Gun's splash stagger, the Deckhand's bash). Tested on the fake content.

## Measurements

- `signatures3.identity.test.ts`: 7 fixed bot-vs-bot matches recorded on `main-ipy06f` 9c12174 and replayed on this
  branch with the same command stream and final hash: live `w1.modern` and `w1.future`, drop-1 `short`, drop-2
  `w1.gunpowder`, `w1.industrial`, `w1.modern` and `standard`.
- `signatures.live.test.ts` (12 matches and 6 fuzz cases) and the other AI tests pass unchanged; `golden.test.ts` and
  `src/content/test/signatures.test.ts` pass.
- Two whole matches on the fake drop-3 content (`w1.modern`, `w1.future`, tiers VII and IX) end and replay to the same
  hash. The sim has only the M0 stubs, so these show only that nothing throws and the rules stay deterministic.

## What "AI off" must strip (for GATES-3, `tools/lib/jobs.ts`)

Observation fields (`stripSignatures`): `units[].fuse`, `units[].diving`, `units[].coverOff`, `units[].primed`.

Book (`sigOffContent`): `sig3Active = false`. The per-card drop-3 facts (`fuse`, `dive`, `hardlight`, `empSwitch`,
`healTags`, `pulse`, `primed`, `deathBlast`, `timeStop`, `overrunSize`) live on `SigCard`, so the existing
`u.sig = null` already clears them, and with them the sample flags, the sweeper set and every rule that reads a card.
Two plain card facts stay, on purpose: `UnitCard.tags` and `size` (card data every content has, read by no rule while
`sig3Active` is false), and `formationBreaker`, which keeps the Strafer's dive bit as it keeps drop 1's shove bit; it
acts only against observed formations, which `stripSignatures` already removes.

## Not done yet

- **The real sim.** K3a, K3b and C3a are not in `main-ipy06f` yet (only the M0 stubs). Once they are merged, the
  rules run on the real Modern content and the fake helpers' Modern patches are checked against C3a's numbers. The
  Future's rules wait for C3b.
- **`overrun_rush` at smoke size** on Modern (the Bulldozer) and on a Future fixture (the Board Bandit). GATES owns
  `tools/proxies.ts`, which has no overrun group yet; I will run the read from a scratch script on the fake content
  (the sim plays drop 2's Overrun already) and report the numbers here, then again on C3a.
- The full vitest suite and `npm run build` run before the final push.

## Questions for the lead

1. **Tap priority.** I let a tap outrank every action, Last Stand and casts included, for one decision interval.
   Should Last Stand keep its place above it?
2. **Strike targeting.** Should a planter with a pending charge also rise in the strike target ranking (A2.9.9's best
   k), not only in the power's value? It is the counter the drop asks for ("stop the thrower within 2 s").
3. **The split's halves.** Half the gold, 3 s apart, is my reading. Do you want the halves sized by army value instead?

## Summary

Phases done: the rules on fake observations (all tiers), the switch and its identity proof. Last pushed commit: see
the branch head. Behind the switch: every drop-3 rule (`sig3Active` false on all content today). Remaining: the
`overrun_rush` smoke read, the real-sim runs after K3a, K3b and C3a (the Future after C3b), the full suite and build.
