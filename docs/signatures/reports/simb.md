# Track SIM-B report: M3, the testudo and squads of four (queue items 51 and 52, drop 1)

Worktree `S/wt-sig-simb`, branch `sig-simb` (from `main-ipy06f` c05a3fd), lock tag `SIGB`, scratch `S/sig-simb/`.
Brief: `docs/signatures/jobs-2.md` (SIM-B) and `sim-1.md` section M3. Spec: DESIGN A18.17.6 (the Legion), A18.17.4 (the
coverage rule), A18.17.13 (the B3 order and versions), `docs/design-history/item45-testudo.md` (4.1, 5.2, 5.5, 5.6).

## Status (kept current; newest first)

- 2026-12-15 ~10:30 UTC: the perf bound passes alone under `quiet.sh`: the whole sim suite is green.
- 2026-12-15 ~10:20 UTC: **M3 done** (90c1b7b): the testudo and squads of four with 31 tests (see "Checks"); merged
  `main-ipy06f` (b6f4d52; the lead's M2 is not in it yet). Goldens 01-17 unchanged, `SIM_VERSION` 10.0.0. Next: merge
  `main-ipy06f` when the orchestrator reports the lead's M2 merged (expected conflicts: none in code by the lead's
  current diff; `docs/decisions.md` keeps both entries).
- 2026-12-15 ~09:59 UTC: WIP backup 2ccb262 (the code and tests before the machine lock let them run).

## What M3 built (for the other tracks)

| Piece | Where | Notes |
|---|---|---|
| Compiled rules | `src/sim/sigRules.ts`: `TestudoRules`, `SigUnitRules.testudo` | mlu, ticks, bp, a damage-type mask; null on every other unit |
| State | `UnitState.testudo` (the contract's `{ phase, since, aimedTick, relockTick }`) on legionaries only; `Ctx.shells` (derived, for the events) | created at spawn (`units.ts`), open |
| The phases | `src/sim/systems/testudo.ts` `testudoSystem`, B3 step 15 before movement (`step.ts`) | the module's table is the state machine |
| Damage | `damage.ts` `unitDamage` with `shellBp` | ×(1 − bp) in place of step 4 and Mail; steps 5-7 after it; min 1 HP |
| Drops | `damage.ts` `applyStatus` (stun), `impacts.ts` `applyKnock` (knockback, pull, drag), `forts.ts` `complete` (a scaffold's push-out) | `dropShell`: open at once, the relock wait |
| Pace | `movement.ts` `unitSpeed` with `shellPace` | ×`paceBp` closing or closed, 0 opening; after the slows, before the Siege march |
| No attacks | `combat.ts` with `shellShut` | the target is still kept; no swing starts while closing, closed or opening |
| Events | `testudo { id, phase }` on every change (a drop emits `open`); `formed` / `unformed { kind: 'testudo' }` per shell; `glanced { kind: 'testudo', by: id }` | a shell is a run of linked legionaries closing or closed, front first |
| Observation | `observe.ts` with `shellView` | `units[].testudo` while not open; `units[].formation: 'testudo'` while closing or closed |
| Hash | `hashState.ts`: marker −45, then phase, since, aimedTick, relockTick | legionaries only: goldens 01-17 keep their hashes |
| Glance kind | `signatures.ts` `glanceKind` | a closed legionary's own shell is `testudo` |
| Squads of four | the X0 code: `training.ts`, `units.ts`, `deaths.ts`, `duel.ts` read the count | no change needed; tests prove 4 |
| Tests | `src/sim/test/signatures.testudo.test.ts`, `signatures.squads.test.ts`, helper `legionHelpers.ts` | see "Checks" |

## Decisions inside the rules (to fold into DESIGN A18.17.6 at the next pass; DESIGN is the lead's)

Also in `docs/decisions.md` under "Signatures drop 1 (SIM-B)".

1. **The shell is each legionary's; the aim is the group's.** Linked legionaries (same card and side, centres within
   `linkLu`, both alive and not stunned) chain along the file into a group. A shot aimed at any member marks the whole
   group (`aimedTick`), so the group closes together and shares its quiet timer; the other conditions and the open
   triggers are each legionary's own. A front member in melee stays open while those behind it close under arrows.
2. **The 6-tick hold.** The rules move a shell on only once it has held its phase 6 ticks (`SHELL_DWELL_TICKS`; item
   45's static check "a unit changes phase at most once per 6 ticks"). Closing (8), opening (6) and the relock wait
   (40) are longer already; it only delays an open trigger in the first 6 ticks of closing or closed. A drop is at once.
3. **Open triggers apply while closing too** (after the hold): the shell turns to opening (the break plays) rather than
   completing.
4. **"An enemy ground unit within 50 lu" counts troops** (alive, not air, not forts). A fort is "something in reach":
   attack 0 has a target in range (a unit, a fort under the contact rule, the base) or a windup under way.
5. **Drops:** any stun, knockback, pull or drag, and a scaffold completing on top of a legionary (the push-out is a
   knockback event). Each restarts the relock wait, also on an open legionary: `relockMs` after the stun ends, or after
   the displacement. The relock wait after opening runs from the end of the opening phase.
6. **Aimed at** counts a started windup of a unit and a projectile in flight of a unit, turret or field tower whose
   target is the legionary and whose shot the roof stops (a splash ≤ 35 lu shot fired at it included; a shot Smoke
   Screen will make miss included: it is visible).
7. **Damage:** the factor replaces all of step 4 (resists, Cover, the Shield Wall, guard auras, Plating and Skirmish)
   and Mail/Hardened; steps 5-7 (the attacker's damage buff, mark, the phase) apply after it; at least 1 HP; temporary
   and innate shields absorb after the pipeline as before.
8. **The phases run at the start of B3 step 15, before movement,** so a new phase's pace applies on its own tick.

## Notes for the other tracks

- **VIEW:** the events are as `signatureFeel.ts` expects them: `testudo` closing, closed, opening, open (a drop emits
  `open` straight from closing, closed or opening); `formed { kind: 'testudo' }` arrives with the closing (so the gather
  eases in over the lock) and again, with the whole shell, whenever its members change; `unformed` names the
  legionaries that left (opened, dropped or died); `glanced { kind: 'testudo', by: id }` for each covered hit.
- **AI:** the observation carries `testudo` (closing, closed, opening) and `formation: 'testudo'` while closing or
  closed. The roof stops arcs and splash up to 35 lu, so arcs are no answer to a shell: blasts, a bigger splash,
  lasers, bullets, `coverPass` bolts, Shatter, melee, stuns, knockbacks, slows and powers are. The sim's test of which
  shots the shields stop is `roofStops(attack, rules)` in `src/sim/systems/testudo.ts` (the AI may not import the
  sim; the rule is A18.17.4 with the roof).
- **GATES:** G2's scenario "the testudo against siege bolts and melee" holds by the rules: the Scorpion's bolt
  (`coverPass`) is never aimed at or covered, and an enemy within 50 lu opens the shell.
- **CONTENT:** nothing to change; the drop-1 Legion row compiles to the A18.17.6 numbers (a test checks them).

## Checks

All heavy runs through `S/bin/heavy.sh SIGB` (the perf bound through `S/bin/quiet.sh SIGB`).

| Rule | Proof |
|---|---|
| The live game does not change | `src/sim/test/golden.test.ts` 23/23 (goldens 01-17 keep their hashes); `signatures.testudo.test.ts` "inert": no live or fixture card has the ability, units without it never carry the state, no `testudo` event or observation field |
| `SIM_VERSION` stays 10.0.0 | `replay.ts` untouched |
| New state only on units that use it, hashed then | `units.ts` creates `testudo` only from `sig.testudo`; `hashState.ts` hashes it only when present (marker −45); the test "a legionary's shell is hashed" |
| Integer maths, no RNG, no `Date`, layering | `eslint` on every touched file (the determinism and layer rules) clean; the module draws nothing from the RNG; the battle test replays to the same hashes |
| The state machine (each state) | `signatures.testudo.test.ts`: closing (aimed by a windup, by an arrow in flight, by a turret's projectile, by a field tower's shot; the roof's arcs and 35 lu splash), closed (×0.30, covered vs uncovered), opening (an enemy within 50 lu, the quiet 1.5 s, alone, Fall back, the base in reach at the gate in Siege), open after 0.3 s and the 2 s relock wait, dropped (a stun with the wait from its end; a knockback, a pull, a drag; a scaffold's push-out) |
| The link; one alone cannot close | the tests "one legionary alone never closes, nor do two more than 40 lu apart" and "alone opens it" |
| Half pace after the slows, before the Siege march; standing while opening | the test on `unitSpeed` |
| Item 45 static check 1: a unit changes phase at most once per 6 ticks (a drop is at once) | the battle test (two 150 s drop-1 battles: Javelineers, Cretan Archers, Hoplites, War Chariots, an Archer Tower, a Gorgon Bust, a Pyrgos Tower) and the unit tests' exact phase ticks |
| Static check 2: a closed legionary never starts an attack | the battle test (every legionary `attackStarted` comes while open) and "a legionary starts no attack while its shell closes, stands closed or opens" |
| Static check 3: the factor never meets another reduction | "covered shots take ×0.30 in place of step 4 and Mail": a card resist, a Cover troop, a guard aura and Mail give 1,560 open and exactly 720 closed; mark and the Siege factor after it |
| Static check 4: every covered hit deals at least 1 HP | the unit test (1 and 3 HP shots deal 1) and the battle test (every glanced hit ≥ 100 centi) |
| Squads of four | `signatures.squads.test.ts`: four members on one tick at p 20, pop 8 (2 each), value 50, the card waits for its whole pop, a member's bounty and XP on 50 gold, the duel harness (one Legion = four legionaries, identical result), the drop-1 row |
| Which shots the shields stop | the coverage rule on the attack (`roofStops`) agrees with the rule on its impact (`coverable` with the roof) on every attack of the drop-1 content; arrows, javelins, slings, bolts, nets and the Cretan arc stop; the Scorpion's bolt, the Onager, the Sun Mirror, the Gorgon Bust and melee pass |
| Typecheck and lint | `npx tsc -p tsconfig.json --noEmit` and `-p tsconfig.node.json` clean; `npx eslint` on the 16 touched or new files clean |
| The whole sim suite | `npx vitest run src/sim --testTimeout=120000`: 418 of 419 with the load average at 21 on 4 cores; the one failure, `perf.test.ts`'s timing bound (fixture content: the testudo pass returns at once there), passes alone under `quiet.sh` (10:28 UTC, load 1.5): 419 of 419 |

Battle probe (not committed; `S/sig-simb/probe2.log`): in the 150 s mid-lane battle the Legion with the testudo lost
64 legionaries for 14 kills, and without it (the ability removed) 67 for 13; near the gate 75 for 23 against 74 for
21. The scenario favours side 1 (more gold a second, two area shooters); the shell helps a little and never stalls:
a closed legionary with an enemy within 50 lu opens on the next pass (the longest such run is one tick, the
movement after the pass).
