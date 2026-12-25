# d3-sim-a: SIM-A3 report (K3a: the delayed impact, Fuse, Dive)

**DONE d3-sim-a.** REVIEW-D3S round 4 passed 4762dc65 as merge-ready (32 of 32 mutations caught), and the orchestrator
merged it into `main-ipy06f` (6e54b9c4). My brief has no later PLAN-3 phase. Question 8 (a knock on the tick before a
search) stays open for the lead; the current rule is pinned by tests and needs no change unless the lead rules otherwise.

**Status:** K3a built and tested, merge-ready on my side. Every golden unchanged, `SIM_VERSION` unchanged; live play
(drop 0), drop 1, drop 2 and the frozen fixture play hash-identical to `origin/main-ipy06f` (f40ed382), proven in
`signatures3a.war.test.ts`. At 89fc06b9 (after merging `origin/main-ipy06f` ab0539ad): typecheck clean, `eslint src`
clean, the whole vitest suite green (501 files, 10,442 tests, 3 skipped) and `npm run build` green. `npm run lint` shows
49 errors, all in `docs/design-history/item55-audit-2/` from main-ipy06f (da207874), none in my paths.

## What was built

| Commit | What |
|---|---|
| c129a438 | The machinery, Fuse and Dive, with their hooks (first push) |
| (merge) | `origin/main-ipy06f` f40ed382 merged in (no `src/sim` change there; drop-2 numbers moved) |
| 4e52b4f4 | Tests: Fuse (22), Dive (23), battles, the scripted war and the inert proof (6) |
| f3cf1199 | Report, decisions, the m0-test request |
| f9b94456 | FIX round 1: tag −85 written in `hashState.ts`; the leap landing does not stand; order tests; requests |
| 54bb4a79 | FIX round 2: `signatures3a.pins.test.ts` (7 pins for the surviving mutations) |
| (merge) | `origin/main-ipy06f` ab0539ad merged in (PLAN-3 14.1; `decisions.md` conflict: both sections kept) |
| this push | The lead's rulings 14.1: "judged at the cast" (`caught` mark), knock/pull/drag pins, `rules.ts` comments |

New files (all mine):
- `src/sim/sig3aRules.ts`: `DelayedRt` (the record), `addDelayed` (pid from the shared id counter), `hashDelayed`
  (the records; `hashState.ts` writes tag −85 and calls it only while a record is pending), `blastAttack` (the Fuse blast's derived attack).
- `src/sim/systems/delayedImpact.ts`: replaces M0's empty `stepDelayed`. Arrivals in step 10 by pid among the shots,
  the carrier follow, the source check (the `caught` mark; `castCatches` and `catchOnMake` exported), the step-13 hook `sig3aImpact` (sticks
  charges, resolves blasts and landings), the observation view `sig3aView`.
- `src/sim/systems/fuse.ts`: `stickFuse` (the now share and the charge).
- `src/sim/systems/dive.ts`: `diveSearch` (step 7: search, point, lock), `diveWant` (step 15: flight and escort),
  `isStanding` (exported for AI and tests), `DIVE_GRID` (5).
- Tests: `src/sim/test/signatures3a.fuse.test.ts`, `signatures3a.dive.test.ts`, `signatures3a.war.test.ts`,
  `signatures3a.pins.test.ts`, `signatures3a.cast.test.ts`, and the
  helper `signatures3aHelpers.ts` (test data: the Sticky Bomber and Dive Bomber rows in the fixture's Modern, the
  merged Future Star Fighter in Future; named like drop 2's `signatures2aHelpers.ts`).

## The lead's rulings round 1 (PLAN-3 14.1), acted on in this push

- **1, judged at the cast:** built as ruled. A record carries `caught` (hashed). A new record checks the casts already
  running when it is made (`catchOnMake`: a stuck charge in step 13, a locked dive in step 7); the trailing
  `stepDelayed` call in step 10 marks every pending record whose living source stands in the zone of a cast started
  that tick (casts start in step 1); an arriving record checks the casts started on its own tick first. The blast or
  landing reads the mark; death and stun are read on that tick as before. `castCatches(ctx, cast, u)` is the zone test
  (telegraph running, harmful, can hit the unit, in the zone). Tests in `signatures3a.cast.test.ts`: a cast started
  one tick before the blast that lands after it duds; one started on the blast tick duds; walking into a running zone
  does not dud, walking out after the start still does; a cast running at the stick counts only with the planter in
  its zone then; the same for a dive (one tick before the landing; running at the lock). Six mutations of the rule
  (the old arrival-tick test, no mark at the start, none at the make, none on the arrival tick, any running cast, the
  Fuse's make) each fail the tests.
- **2 to 5:** kept as built; nothing to change.
- **6:** the lead changed `signatures3.m0.test.ts` on `d3-lead`; my request is answered.
- **7:** the stale comments in `rules.ts` (the `fuse` field, the drop-3 block, the compile-stub banner) now name the
  rules. Comments only.
- **REVIEW-D3S 2, standing after a displacement:** the Pounce leap (and Blink, which is Pounce: the Warp Stalker's
  `kind: 'pounce'`) and the Backstep hop land inside the movement step and count from the next search (f9b94456). A
  knockback, a pull and a drag land in step 13, before that tick's movement step, which `moved` measures; by the
  ruling's words ("a whole movement step without being displaced") such a troop counts at the next search if it then
  stood through step 15. Pinned in `signatures3a.pins.test.ts` (one case each: knockback, pull, drag). **Question 8**
  below if you want a knock on the tick before excluded as well.

## FIX round 2 (REVIEW-D3S, checked at f3cf119)

1. **Tag −85:** fixed in f9b94456 (pushed after f3cf119): `hashState.ts` writes the tag; `hashTags.test.ts` sees it.
2. **The seven surviving mutations** each have a pin in `src/sim/test/signatures3a.pins.test.ts`; I ran each
   mutation on this branch and each fails the file (then restored the source):
   - pid order (arrivals moved after the shots): a called strike fired before the swing hits the carrier before the
     blast, one fired after hits it after; a blast that kills its carrier leaves nothing for the later strike.
   - `moved === 0` dropped: a wave in Fall back (mode `retreat`) is never dived.
   - `powerHits` true for every sweep: a Rockslide (ground only) telegraph over the diver, which a ground troop under
     it is inside, does not spoil the dive.
   - level and buff at the lock: a level-7 diver with a +30% buff that ends 10 ticks into the telegraph hits for
     170 × level 7 × 1.3.
   - the flight rounding down: every tick of the flight is asserted (199,500 mlu over 40 ticks moves 4,988 first).
   - the blast's `coverPass` removed: `coverable` of the blast under a roof with a long range is false, and true
     without the flag.
- **Round-1 nits:** both done in f9b94456 (the leap or hop landing tick does not stand, with a test; the request for
  `devClearLane`).

## FIX round 1 (REVIEW-D3S, checked at c129a43)

1. **Tests:** they landed in 4e52b4f4 (after the reviewed commit): every Fuse and Dive case on 6.2's lists, each kind
   from both sides (a mirrored duel), in both creation orders (new this push) and as twins on both sides tick for tick
   (tie-break 7), plus the 80-troop battle counts. The reviewer's probe numbers are pinned: now 11,160, blast 26,040,
   secondary 13,020, bomb 17,000 and 8,500, strafe 7,000, the 40-tick lockout, the escort at 60 lu, `diving` in both
   frames. The order test of Fuse runs with the A9a de-phase off (it parts the orders on purpose, as in the mirror test).
2. **Tag −85** is now written in `hashState.ts`: `if (s.delayed !== undefined && s.delayed.length > 0)
   hashDelayed(h.int(-85), s.delayed);`; `hashDelayed` writes no tag and no empty check. `hashTags.test.ts` passes.
3. **The report:** this file (how to use, hunks, measurements, questions).
- **Nit, the leap landing:** fixed. `isStanding(ctx, u)` now refuses a troop whose Pounce leap or Backstep hop ended
  in the last movement step (its start plus the card's leap or hop ticks is the last tick); it stands from the next
  movement step on. Test: "does not count a troop that landed from a leap in the last movement step".
- **Nit, a swing that kills:** yes, by design (question 2): `fuse { phase: 'stuck' }` can name a carrier that dies in
  the same step 13. **VIEW-3:** draw the charge on the carrier only while it lives; after its death the charge is a
  point at the event's x until `blast` or `dud` (the observation drops `units[].fuse` with the unit).
- **Nit, `devClearLane`:** request `docs/requests/sig3-sim-a-devclearlane.md`.
- **Merge note:** keep both observe.ts lines (`sig3aView` and SIM-B3's `sig3bView`).

## Decisions

Appended to `docs/decisions.md` under "Signatures drop 3 (SIM-A3)". In short: one record type for both kinds; the
source check reads death and stun on the arrival tick and an enemy power judged at the cast (the lead's ruling 14.1.1); a charge sticks if its primary was alive and hittable before the now share;
the blast is a derived non-melee splash with `coverPass`; a dive "fires nothing" by dropping windups and holding the
next swings until the landing tick (no `combat.ts` hook); standing = `moved === 0` after a movement step; the escort
line is the front-most ground mover plus `escortLu`, or the gate plus `escortLu`; the dive impact is a called strike.

## Measurements

Event counts (`signatures3a.war.test.ts`, deterministic, the same on a second run):

| Run | Ticks | fuse stuck / blast / dud | bomb lock / strike / spoiled | strafe lock / strike / spoiled |
|---|---|---|---|---|
| 80 troops, mixed (riflemen, bazookas, gyrocopters, Star Fighters on both sides) | 2,530 | 28 / 12 / 16 | 4 / 0 / 4 | 8 / 8 / 0 |
| 80 troops, melee-heavy | 2,741 | 29 / 15 / 14 | 14 / 11 / 3 | 21 / 16 / 5 |
| Scripted war (Standard, seed 5, the rows in Stone at a Stone price) | 2,710 | 39 / 30 / 9 | 7 / 6 / 1 | 2 / 2 / 0 |

Every kind fires; every record made ends (blast, dud, strike or spoiled) or is still pending at the end (checked).

**Findings for T3/F3 (balance, not bugs):**
1. **The Dive Bomber dies in its dive against anti-air.** In the mixed battle all 4 bomb dives were spoiled, every
   time by the diver's death during the 2.0 s telegraph (a variant without gyrocopters: 6 of 6). The point is often
   200 lu or more inside the enemy army, so the 800 HP bomber flies into their rifles. In the melee-heavy battle 11 of
   14 land. The design wants anti-air to answer the dive; today it answers it every time. Worth a lever row.
2. **Many Fuse charges dud.** 16 of 28 and 14 of 29 in the battles (the 580 HP planter dies within 2.0 s in a melee
   brawl); 9 of 39 in the scripted war. Expected from the design (kill the thrower), but the share is high.

Inert proof: four wars (drop 0, 1, 2 on `contentFor`, and the frozen fixture; Standard, 7,877 to 11,727 ticks) give
the same hash every 1,000 ticks and at the end as on f40ed382 (measured there in a worktree with the same function
before any SIM-A3 change). Goldens 01-18 pass unchanged. On the fixture no delayed record is ever made and
`rules.sig3.dive` is false.

Cost: the inert path adds one `stepDelayed` call per projectile arrival (returns at its first line) and one field test
per impact and observed unit. A drop-2 Standard war (11,727 ticks, median of 5): 1.19 s and 1.38 s on this branch,
1.53 s and 1.34 s on base, so within noise.

## How to use (per kind)

**Fuse** (content: `AttackDef.fuse { delayMs, nowBp, blastBp, radius, needsPlanter }` on a unit's attack; compiled by
M0 to `AttackRules.fuse`). Nothing else to wire. A landed swing on a troop or fort deals `nowBp` of the hit and emits
`fuse { phase: 'stuck', id: carrier, by: planter, x, blastTick }`; on `blastTick` it emits `blast` (and the `hit`
events of the splash, `sourceCard` the planter, `sourceKind 'unit'`) or `dud` (nothing else). Observation: the
carrier's `units[].fuse = { tick, by }` (its earliest pending blast). Against the base the whole hit lands, no event.

**Dive** (content: an `AbilityDef { kind: 'dive', everyMs, searchLu, minTargets, telegraphMs, shape, halfLu, damage,
dmgType, maxTargets, sideLockoutMs, escortLu? }` in a unit's abilities, normally an air unit; M0 sets
`rules.sig3.dive`, `diveReadyTick` at spawn and the side's `diveLockTick`). Events: `dive { phase: 'telegraph' }` at
the lock, then `strike` (with the `hit` events, `sourceKind 'ability'`) or `spoiled` on `impactTick`; `x` is the
locked world x, `halfLu` in lu. Observation: the diver's `units[].diving = { p (observer frame, mlu), halfLu,
impactTick }`. `escortLu` only on a bomber that should ride its front; leave it out on a gunship.

**The delayed impact** (for any later kind): build a `NewDelayed` and call `addDelayed(ctx, rec)`; give it a `kind`
and extend `arrive` and `resolveDelayed` in `delayedImpact.ts`. It arrives in step 10 among the shots by pid and
resolves in step 13 through `impacts.ts`'s own `hittable` and `hitUnit`.

## Shared-file hunks (one hook per kind)

| File | Hunk |
|---|---|
| `state.ts` | `SimStateRt.delayed?: DelayedRt[]`; `Impact.delayed?: DelayedRt`; one type import |
| `hashState.ts` | `if (s.delayed !== undefined && s.delayed.length > 0) hashDelayed(h.int(-85), s.delayed);` before the return; one import |
| `observe.ts` | one spread `...sig3aView(ctx, u, side)` when a record exists or the unit has `diveAt`; one import |
| `systems/projectiles.ts` | `stepDelayed(ctx, p.pid)` before each arrival (tie-break 1); M0's trailing call kept, comment updated |
| `systems/impacts.ts` | after the base branch: `sig3aImpact(...)` when the impact is delayed or its attack has a fuse; one import |
| `systems/abilities.ts` | `if (r.dive) diveSearch(ctx, u, r, r.dive);` after the summon; one import |
| `systems/movement.ts` | the air move line: `diveWant(...)` for units with `r.dive`; one import |

Not touched: `rules.ts`, `units.ts`, `combat.ts`, contracts, content, `package.json`.

## Not done (outside K3a or my paths)

- The content overlay rows, the AI's use of Fuse and Dive, the view and audio of the events: other tracks.
- Golden `signatures-3`: the lead records it after the switch-on (A18.17.18).
- The lead's `signatures3.m0.test.ts` last case asserts that no dive ever locks in its whole war. It still passes
  (its scripted players never field the Mammoth Matriarch it gives a dive), so I left it alone, but it will fail the
  day they do. See question 6.

## Questions for the lead

1. **"Judged at the cast" for the source check.** I read it as: a power counts if its telegraph runs on the arrival
   tick (cast that tick or earlier, landed later) and the source stands in that cast's zone **on the arrival tick**.
   Item 58's change 8 judges membership at the cast's start. If you want that reading, the trailing `stepDelayed`
   call can mark each pending record caught by a cast started that tick (casts start in step 1, before any move), and
   the check then reads the mark; a cast started before the record existed would still need the arrival-tick test.
2. **A now share that kills.** The charge still sticks (the primary was alive when the swing resolved) and blows at
   the last x, everything secondary. The alternative is to stick only on a survivor.
3. **An underground carrier:** I hit everything around it at the secondary share (no primary). Say if the nearest
   neighbour should be the primary instead.
4. **The escort with no ground troop out:** the line is the gate plus `escortLu` (60 lu out), not the gate itself.
5. **A stunned diver in its dive** hangs where it is (and is spoiled if still stunned at the landing). If the stun ends
   before the landing it catches up (the rest of the way over the ticks left).
6. **`signatures3.m0.test.ts`:** please drop its `diveAt` and `diveLockTick` assertions (or move the dive off the
   Matriarch) before a scripted player can field it. Request: `docs/requests/sig3-sim-a-m0-test.md`.
7. **Stale comments in `rules.ts`** (yours): lines 265, 364-367 and 1055 still say no rule reads `fuse` and `dive`.

8. **(new) A knock on the tick before a search.** By the ruling's wording a troop knocked back, pulled or dragged in
   step 13 of the tick before a dive search, then still through step 15, counts at the search (it spent a whole
   movement step undisplaced). If "anything that moved never" should exclude it too, that needs one hashed field (the
   tick of the troop's last knock, set in `applyKnock`), present only in content with a dive; say so and I build it.

## Questions for the reviewer

- The power-telegraph zone test (`inTelegraph`) re-derives each power kind's zone; check it against `powers.ts`.
- The blast's cap is `areaMaxTargets` and its primary counts toward it (as every splash).

## Notes for other tracks

- **AI:** `isStanding(ctx, u)` (`systems/dive.ts`) is the exact standing rule; `castCatches(ctx, cast, u)` the exact
  zone test, true on the tick a cast starts if it catches a source (and a record's `caught` is the verdict). A diver locks only on ticks `% 5 === 0`.
- **View:** `fuse.x` and `dive.x` are world milli-lu; `dive.halfLu` and `diving.halfLu` are lu; `diving.p` is in the
  observer's frame. The diver is over its point on the tick before `impactTick` (it moves in step 15, the landing is
  step 10).
- **SIM-B3, SIM-C3:** hash tag −85 is taken. The step-13 hook sits right after the base branch of `resolveImpact`;
  the step-10 call now runs inside the arrival loop of `projectileSystem`.
