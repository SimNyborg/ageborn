# Track AI-3 report: the bots' drop-3 rules (milestone A3)

Branch `d3-ai`, from `main-ipy06f` 6159b8b, merged up to `main-ipy06f` 9c12174 (M0 and G3a included; K3a, K3b, C3a
and C3b not out yet). Brief: `docs/signatures/PLAN-3.md` 6.5, DESIGN A18.17.18 "The AI".

## Status (newest first)

- 2026-12-25 ~20:45 UTC, merged `main-ipy06f` bd123bd (SIM-B3's real-dive follow-ups, GATES-3's chip names and
  `drop3Fixture`, CONTENT-3's buildTables order fix). Only `docs/decisions.md` conflicted (both sides kept). No AI
  code changed; src/ai, the goldens, the content signature test and tools/test pass (76 files, 985 tests), the 7
  identity rows and the real-sim tests still hold. GATES-3's `drop3Fixture` is a plumbing fixture with starting
  values, so the Board Bandit's read stays on my fixture until C3b's real row. C3b is not merged yet. Full vitest: 541 files passed (1 skipped), 10,910
  tests passed (3 skipped); `npm run build` OK.
- 2026-12-25 ~18:50 UTC, **the real-sim phase on Modern**: merged `main-ipy06f` with K3a, K3b and C3a (db0a46e1 and
  the pose re-file). The rules run on the real sim and C3a's Modern content; see "On the real sim (C3a)" below. New:
  `signatures3.real.test.ts` (3 tests) and `sig3OffContent` / `stripSig3` in `sig3Helpers.ts`. The Future's rules
  wait for C3b.
- 2026-12-25 ~17:25 UTC, merged `main-ipy06f` def64b6 (item 15's Future and Cosmic merge phase 1 behind its switch,
  and the lint ignore for `docs/`). The 7 identity rows still hold, `npm run lint` is clean again, and src/ai, the
  goldens, the content signature test and tools/test pass (68 files, 880 tests). K3a, K3b and C3a are not merged yet.
- 2026-12-25 ~15:20 UTC, merged `main-ipy06f` with the lead's rulings round 1 (PLAN-3 14.1). No ruling names AI-3;
  two confirm what the rules already assume: a stunned diver hangs and lands on its locked x (the hold break reads
  `diving.p`), and Fuse and Dive membership is judged at the cast (the AI reads only the records). Nothing to change.
- 2026-12-25 ~14:50 UTC, round 1 FIX answered (REVIEW-D3S, `docs/feedback/d3-ai.md`); `main-ipy06f` e5f0529 merged
  (MINT-42's AI hunks, clean). See "Round 1 FIX" below.
- 2026-12-25 ~13:12 UTC, third push: the whole vitest suite (478 files, 10,233 tests, 2 skipped) and `npm run build`
  pass on this branch. The inert half is done; the real-sim half waits for K3a, K3b and C3a in `main-ipy06f`. I poll
  `docs/feedback/d3-ai.md` and `main-ipy06f` every 15 minutes.
- 2026-12-25 ~13:03 UTC, second push (1b8ab15): the `overrun_rush` smoke read (Modern 20%, the Board Bandit fixture 100%; a
  request to the lead and CONTENT-3, `docs/requests/sig3-ai-board-bandit.md`).
- 2026-12-25 ~12:58 UTC, first push (ce192f8): every rule of the tier table is built behind the switch and unit-tested on a fake
  drop-3 content (`src/ai/test/sig3Helpers.ts`) with synthetic observations. Live, drop-1 and drop-2 play is
  hash-identical to `main-ipy06f` 9c12174 (`signatures3.identity.test.ts`, plus the unchanged
  `signatures.live.test.ts` and every earlier AI test). Not yet done: the real-sim runs (they wait for K3a, K3b and
  C3a) and the `overrun_rush` smoke read (next push, see "Not done yet").

## Round 1 FIX (REVIEW-D3S at b6259a5)

1. **The tests pin the design's numbers.** The expectations are now literals from A18.17.18: ×1.25 for both counter
   cells (each checked below the cap, so the factor shows), ×1.5 for the dive estimate, the planter and the pulse mark,
   4 s for the EMP window, 3 s (60 ticks) between the split's halves, 3 troops for the hold break, 300 lu (+ 20) for
   the EMP ball. The planter and the mark weight are tested through the brain's own `powerCtx` (tier V on, IV and drop
   2 off; the mark after two decisions that see the own Hermit's glint go out), and they move the power's value. A new
   tap test sends the bot back to Hold at the 80th tick after the EMP tap lands although the wall stays off. Your four
   surviving mutations now fail, and so do `MARKED_POWER_BP`, `DIVE_THREAT_BP`, `HOLD_BREAK_MIN` 3 → 2 and
   `EMP_BALL_LU` 300 → 200 (each run against `signatures3.rules.test.ts`, 31 tests).
2. **The drop-3 logic lives in `sig3.ts`.** Moved out of `brain.ts`: the tap state machine (`sig3Taps`, `commitTap`),
   the hardlight ball's flag (`empBallSpot`), the living-first reorder (`livingFirstOrder`) and the power weight
   (`sig3PowerWeight`); `DecisionTrace.sig3` is `Sig3Read` from `sig3.ts`. The stance block is back in its old shape
   (`falling` and `wantHold` inside the `if`, no `defendingFlag`); `brain.ts` keeps one call per hook and goes from
   +225 to +97 lines against `main-ipy06f`. One behaviour change came with it: a running tap now always goes back to
   Hold when it is over (before, it stayed on Charge when the plain stance read no longer wanted Hold). A tap restores
   the Hold it interrupted; the plain stance logic decides again after its dwell.

Nits:
- **Last Stand stays on top**: while a tap is offered or due, Last Stand scores `TAP_LAST_STAND_SCORE`, one above the
  tap (question 1 withdrawn).
- **Who re-records the identity rows**: the header of `signatures3.identity.test.ts` now names it (the track whose
  change moves a row, in the same commit, with the reason on the row; the lead approves in that track's review).
- **Checks this round**: both `tsc` configs clean; `npx eslint src/ai tools` clean; src/ai, the goldens, the content
  signature test and tools/test pass (68 files, 880 tests). `npm run lint` on the whole tree reports 48 errors, all in
  `.ts` files under `docs/design-history/item55-audit-2/design/` and `docs/reviews/d1r2-ui/` that came with
  `main-ipy06f` (da20787, "item 55 audit 2"), none in this branch's paths; for whoever owns the lint config or those
  files.
- **GATES-3's "nothing is cleared" test** fails once this branch is merged (it then clears `sig3Active`). That is
  GATES-3's to update; whoever merges second should expect it.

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
2. **Taps outrank every other action but Last Stand** (`TAP_SCORE`). A tap costs no gold and its window is a second or
   two; urgent trains scored up to about 52,000 in the test scenes and would have delayed it past the bomb. Trains and
   casts wait one decision interval. A tap that the lane does not show within 2 s (the command never landed) is
   dropped. While a tap runs, the plain stance and flag logic stay out of it, and it goes back to Hold when over.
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

### On the real sim (C3a, `contentFor({ signatures: 3 })`, `w1.modern`)

- **The facts.** C3a's book carries exactly the drop-3 facts the fake helper patched in for the five Modern drop-3
  cards (the Sticky Bomber's Fuse, the Dive Bomber's bomb dive and glint, the Bulldozer's medium Overrun, the Sandbag
  Carrier's Cover, the Assault Gun's stagger); `signatures3.real.test.ts` checks the kinds the rules key on, not the
  numbers, so CONTENT-3's tuning does not break it. C3a also gives Modern drop-1 and drop-2 signatures the fake lacked
  (Bazooka Shatter, Behemoth Hardened, Commando Raider, Ghillie Aimed, Tankette Momentum); the rule tests do not
  depend on them.
- **The records reach the bots.** The observation carries `fuse`, `diving` and `primed` on the real sim (counted in a
  scratch run: up to 1,560 unit-ticks with `fuse` and 640 with `diving` a match); `coverOff` waits for the Future's
  hardlight cards.
- **Determinism.** 16 General matches (Rook, Twins, Boomsworth, Warden, Ledger and Moss on their War Plans, tiers III
  to IX, 2 seeds each) and 18 with a drop-3 card forced into the epic slot all replay to the same hash and commands.
- **What moves.** A/B against the AI with drop 3 off (`sig3OffContent` plus `stripSig3`, the full strip list below),
  16 matches (Rook and Twins with their planters against Boomsworth and Warden, tiers V, VII and IX, 4 seeds): with the
  planting side off, the command stream changes in 11 of 16 (the planter trains with or after a front); with the side
  that receives the charges off, it never changes (0 of 16), although that side sees a planter on its lane for about
  300 ticks a match. The ×1.5 planter weight only reweighs a power's value, and its 5 casts a match did not flip. No
  winner changed in the 16 pairs. So on Modern the drop-3 AI shows mostly as the planter's train timing; the
  defender's reads are correct in the rule tests but rarely decisive here.
- **Dives are rare in bot play** (as REVIEW-D3S found): even with the Dive Bomber forced into the plan, it was trained
  in 1 of 9 matches (8 dives). Every dive hit a side on Charge, so the hold break (a VII+ tap from Hold) never had a
  case; the split (V+, against a primed diver with a banked wave) did not trigger either. Neither is a fault: both need
  a held ball under a bomb, which the Generals' Modern play seldom makes. G6's forced scenario (a held wall on Hold,
  ruling REVIEW-D3S 1) is where they will show.
- **`overrun_rush` on C3a's Modern** (the same proxy as below, against Echo, n = 20): Bulldozer with Infantry 20% and
  the Bulldozer alone 15% at tier VII; the Bulldozer alone 0% at tier III; 15% at tier VII with the signature rules
  off (GATES' current `sigOff`). Under the 25% bar, at smoke size.

### `overrun_rush` at smoke size (the done criterion; details and method in `docs/requests/sig3-ai-board-bandit.md`)

On the fake drop-3 content, against Echo at tier VII, n = 10 each (a scratch script over GATES' `playJob`, the
`tunnel_rush` mono strategy with a tray of only the rushing cards): Modern's Bulldozer with Infantry 20%, the Bulldozer
alone 20% (both under the 25% bar, at smoke size). A Future fixture with the Board Bandit at item 15's merge factor:
**100%** (6 of 6 against tier X, 10 of 10 with the AI's signature rules off); the same Bandit without Overrun 60%; a
White Knight rush 0%. So the Bandit's row rushes on this fixture with or without the AI's rules, and Overrun takes
it from 60% to 100%. A stopper train bonus, tried in a scratch copy up to +30,000, did not move it (the bot still trained
mostly White Knights), so I did not keep it. The request asks the lead to read it again on C3b's
real row and to use A18.17.18's content levers first.

## What "AI off" must strip (for GATES-3, `tools/lib/jobs.ts`)

Observation fields (`stripSignatures`): `units[].fuse`, `units[].diving`, `units[].coverOff`, `units[].primed`.

Book (`sigOffContent`): `sig3Active = false`. The per-card drop-3 facts (`fuse`, `dive`, `hardlight`, `empSwitch`,
`healTags`, `pulse`, `primed`, `deathBlast`, `timeStop`, `overrunSize`) live on `SigCard`, so the existing
`u.sig = null` already clears them, and with them the sample flags, the sweeper set and every rule that reads a card.
Two plain card facts stay, on purpose: `UnitCard.tags` and `size` (card data every content has, read by no rule while
`sig3Active` is false), and `formationBreaker`, which keeps the Strafer's dive bit as it keeps drop 1's shove bit; it
acts only against observed formations, which `stripSignatures` already removes.

## Not done yet

- **The Future on the real sim** waits for C3b: the hardlight wall and the EMP tap, heal tags, the Sky Hermit's
  marks, the Clock Titan's and the Strafer's glints, and the Board Bandit's `overrun_rush` read (100% on the fixture).
- GATES owns `tools/proxies.ts`, which has no overrun group yet, and `tools/lib/jobs.ts`, whose `sigOff` does not yet
  clear `sig3Active` or strip the drop-3 observation fields (GATES-3's `drop3OffBook` does, once merged).

## Questions for the lead

1. ~~Tap priority~~: answered in round 1 (Last Stand stays on top).
2. **Strike targeting.** Should a planter with a pending charge also rise in the strike target ranking (A2.9.9's best
   k), not only in the power's value? It is the counter the drop asks for ("stop the thrower within 2 s").
3. **The split's halves.** Half the gold, 3 s apart, is my reading. Do you want the halves sized by army value instead?
4. **The Board Bandit** (`docs/requests/sig3-ai-board-bandit.md`): its fixture row rushes at 100% with or without the
   AI's rules. Content levers first, as A18.17.18 lists them? And do you want the stopper bonus as an AI rule anyway?

## Summary

Phases done: the rules on fake observations (all tiers); the switch and its identity proof; review round 1 fixed
(round 2 PASS); the real-sim phase on Modern (K3a, K3b, C3a: facts, records, determinism, an A/B against the AI off,
`overrun_rush` 20% / 15%). Last pushed commit: the branch head after this report. Behind the switch: every drop-3 rule
(`sig3Active` is true only in `contentFor({ signatures: 3 })`; the live game, drops 1 and 2 are hash-identical).
Remaining: the Future's rules on the real sim and the Board Bandit's read, after C3b.

## Appendix: the `overrun_rush` smoke script

Save it as `docs/signatures/reports/overrun-smoke.ts` (the imports are relative to that folder) and run it from the
repository root with `npx tsx docs/signatures/reports/overrun-smoke.ts <n> <tier>` (`ONLY=<label part>` picks rows, `SIGOFF=1` turns the
bot's signature rules off). Kept here because `tools/` is GATES' path.

```ts
// overrun_rush at smoke size (A18.17.18 G5 proxy, AI-3's done criterion) on the fake drop-3 content.
// Proxy: the mono pattern on Charge (tunnel_rush's strategy; no tunneler in these ages, so it trains its tray at
// random) with a tray of only the overrunner (+ infantry on Modern), vs Echo at tier VII on the baseline plan.
import type { AgeId, CardId, CompiledContent, Loadout } from '../../../src/contracts';
import { fake3 } from '../../../src/ai/test/sig3Helpers';
import { playJob, type MatchJob } from '../../../tools/lib/jobs';
import { loadBots } from '../../../tools/lib/modules';
import { baselinePlan, clonePlan, type Plan } from '../../../tools/lib/plans';

function rushPlan(c: CompiledContent, tray: Partial<Record<AgeId, CardId[]>>): Plan {
  const plan = clonePlan(baselinePlan(c));
  for (const [age, l] of Object.entries(plan) as [AgeId, Loadout][]) {
    const want = tray[age];
    const units: (CardId | null)[] = want ? [...want] : l.units.filter((id) => id && c.units[id]?.group === 'infantry' && c.units[id]?.rarity === 'common' && !c.units[id]?.abilities.some((a) => a.kind === 'raider' || a.kind === 'tunnel'));
    while (units.length < l.units.length) units.push(null);
    l.units = units as Loadout['units'];
  }
  return plan;
}

const futureFixture: CompiledContent = (() => {
  const c = structuredClone(fake3) as CompiledContent;
  const u = c.units.void_skimmer;
  if (!u) throw new Error('no board bandit');
  // Item 15's merge brings Cosmic cards into the Future at x 33,200 / 44,800 (DESIGN A18.17.18 roster); the drop-3 row
  // drops its vsBaseDamage.
  const m = (x: number) => Math.trunc((x * 33200) / 44800);
  c.units.void_skimmer = { ...u, age: 'future', hp: m(u.hp), attacks: u.attacks.map(({ vsBaseDamage: _v, ...a }) => ({ ...a, damage: m(a.damage) })) };
  return c;
})();

const futureNoOverrun: CompiledContent = (() => {
  const c = structuredClone(futureFixture) as CompiledContent;
  const u = c.units.void_skimmer;
  if (!u) throw new Error('no board bandit');
  c.units.void_skimmer = { ...u, abilities: u.abilities.filter((a) => a.kind !== 'overrun') };
  return c;
})();

async function main(): Promise<void> {
  const bots = await loadBots();
  const n = Number(process.argv[2] ?? 20);
  const tier = Number(process.argv[3] ?? 7);
  const rows: [string, string, Partial<Record<AgeId, CardId[]>>][] = [
    ['modern bulldozer+infantry', 'w1.modern', { modern: ['bulldozer', 'trench_raider', 'sandbag_carrier'] }],
    ['modern bulldozer only', 'w1.modern', { modern: ['bulldozer'] }],
    ['future board bandit', 'w1.future', { future: ['void_skimmer'] }],
    ['future control: White Knight rush', 'w1.future', { future: ['photon_knight'] }],
    ['future control: Board Bandit without Overrun', 'w1.future', { future: ['void_skimmer'] }],
  ];
  const age: Record<string, AgeId> = { 'w1.modern': 'modern', 'w1.future': 'future' } as never;
  for (const [label, format, tray] of rows.filter((r) => !process.env.ONLY || r[0].includes(process.env.ONLY))) {
    // The Board Bandit is a Cosmic card on today's content (before item 15's merge): the Future fixture moves it there.
    const c = label.includes('without Overrun') ? futureNoOverrun : format === 'w1.future' ? futureFixture : fake3;
    const plan = rushPlan(c, tray);
    const base = baselinePlan(c);
    let wins = 0;
    let done = 0;
    for (let i = 0; i < n; i += 1) {
      const subject = (i % 2) as 0 | 1;
      const plans: [Plan, Plan] = subject === 0 ? [plan, base] : [base, plan];
      const proxy = { kind: 'proxy' as const, proxy: 'tunnel_rush' as const };
      const bot = { kind: 'bot' as const, generalId: 'echo', tier, ...(process.env.SIGOFF ? { sigOff: true } : {}) };
      const job: MatchJob = { id: i, tag: label, seed: 9000 + i, format, level: 7, plans, seats: subject === 0 ? [proxy, bot] : [bot, proxy], subject };
      const r = playJob(job, bots, c);
      const w = r.summary.winner;
      if (r.error) console.log('ERR', r.error);
      if (i === 0) console.log('  proxy trained', JSON.stringify(r.summary.sides[subject].trained), 'bot trained', JSON.stringify(r.summary.sides[1 - subject]?.trained), 'bot turrets', JSON.stringify(r.summary.sides[1 - subject]?.spent), 'reason', r.summary.reason, 'ticks', r.summary.ticks);
      if (w === subject) wins += 1;
      done += 1;
    }
    console.log(`${label} (${format}, ${age[format]}, vs Echo ${tier}): proxy wins ${wins}/${done} = ${Math.round((wins * 1000) / done) / 10}%`);
  }
}
void main();
```
