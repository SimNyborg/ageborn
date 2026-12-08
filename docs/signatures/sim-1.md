# Track SIM (SIG-LEAD), drop 1: the sim kinds, the formations, the testudo, squads of four and the golden

The SIM track is the lead's (PLAN section 3). This brief is its plan, written so section 4 (the testudo and squads of
four) can be handed to a second agent (SIM-B) once the coverage code has landed (M1). The spec is `docs/DESIGN.md`
A18.17 (A18.17.3 rules, A18.17.4 the coverage rule, A18.17.5 formations, A18.17.6 the Legion, A18.17.13 the B3 order
and versions); the contracts are B15.3.

- **Worktree:** `S/wt-sig` (branch `sig`). **Ports:** 8185-8187. **Scratch:** `S/sig/`. **Lock tag:** `SIG`.
- **Report:** `docs/signatures/reports/lead.md`.
- **Owns:** `src/sim/**`, `src/contracts/**`, `tests/fixtures/signatures1.ts`, `src/sim/test/golden/18-*.json`.

## Rules

- **Inert until used.** Every rule acts only when the content carries its field; new state is created and hashed only
  on units that use it (`runUp` on Momentum troops, the shove count on shove attacks, the testudo on legionaries, the
  Square timer on `line` troops). Goldens 01-17 keep their hashes on every commit; `SIM_VERSION` stays 10.0.0 until
  the switch-on.
- Integer maths only (mlu, centi-HP, ticks, bp; `Math.trunc` after each multiply; every intermediate within ±2^31),
  no RNG draw, no `Date`, the B3 order of A18.17.13, O(n) per side per tick at most for the formation pass and O(k)
  per covered impact.
- Unit tests per rule (`src/sim/test/signatures.<family>.test.ts`) on small hand-built content (the `helpers.ts`
  patterns), each proving the rule and its counter, plus one test per family that the rule is off without its field.

## Where the code goes

| Piece | File |
|---|---|
| Compiled rules: `UnitRules` momentum, cover, hardened, raider, testudo, formation role; `AttackRules` arc, coverPass, shove, shatter, aim; `EconRules.links`; War Cry statuses on the periodic aura | `src/sim/rules.ts` |
| Runtime fields: `runUp`, charging, the formation of the tick (derived, unhashed), the testudo; per attack the shove count and the pending charge or shove swing | `src/sim/state.ts` |
| Spawn: run-up 0, Hardened into the flat cut (the larger of Mail and Hardened), the testudo state, squads of four | `src/sim/units.ts`, `systems/training.ts` |
| The formation pass (step 6): links, memberships by priority, Shield Wall reach, Phalanx, Pack, Wedge flags, the Square's threat and timer, `formed` / `unformed` | `src/sim/systems/formations.ts` (new) |
| The coverage rule and the cover lookup at impact | `src/sim/signatures.ts` (new) |
| Step 4: Cover, Shield Wall, kneel, testudo; Shatter's strip and skips; Hardened with Mail | `src/sim/damage.ts` |
| Charge and shove swings at attack start; no attack while the shell is closing, closed or opening; the Square's fire rate | `src/sim/systems/combat.ts` |
| Shove and Wedge knockbacks, the Wedge's second target, Shatter's strip, Plunder | `src/sim/systems/impacts.ts`, `damage.ts` |
| The run-up, the charge pace, the raider's blocking filter and `raidPast`, the testudo's phases and pace, the Pack's pace | `src/sim/systems/movement.ts` |
| The raider's target filter | `src/sim/systems/targeting.ts` |
| War Cry statuses | `src/sim/systems/abilities.ts` |
| Hash fields when present | `src/sim/hashState.ts` |
| `charging`, `formation`, `testudo` in the observation | `src/sim/observe.ts` |

## Milestones (commit per family; message the orchestrator at each)

### M1. The core (job 1)

1. The formation pass with the link rule and the Shield Wall, Phalanx, Wedge and Pack memberships (bonuses arrive with
   their families), `formed` / `unformed`.
2. Momentum: the run-up, its six resets, the charge pace, the charge swing and its hit, `charged`, the observation.
3. Cover: the coverage rule (A18.17.4: the sim now reads `projectile.arc`), the scan at impact, step 4's largest-of
   rule, the Shield Wall's reach and share, `glanced`.
4. Hardened: the flat cut with Mail's floor; the larger of Mail and Hardened.
5. Shatter: the strip and the skips.
6. Shove: the swing count, the knockback, the windup cancel; `attackStarted.shove`.

### M2. The other drop-1 kinds

Raider (blocking and target filters, `raidPast`, Plunder with `plundered`); War Cry statuses; siege range and Aimed
Shot checks (data; tests that a stun or a shove spoils an aim and that `coverPass` passes every shield and `minRange`
holds); the Phalanx, Wedge and Pack bonuses; the Firing Line (damage, the kneel) and the Square (threat, Brace,
`bonusBp` against chargers and leapers, half fire rate and pace, the 2 s hold), built and tested but off in drop 1's
content.

### M3. The testudo and squads of four (handover-ready: SIM-B)

Squads of four in training, bounty and pop (cost and pop ÷ 4), the duel harness and the generic squad code. The
`testudo` state machine of A18.17.6 (open, closing, closed, opening, dropped), "aimed at" from started windups and
homing projectiles of units, turrets and field towers, the link (another of the card within 40 lu; one alone cannot
close), the open triggers, the relock wait, the ×0.30 outside the floor with nothing stacked, half pace after slows,
no attacks, Fall back keeps it open, the shell opens at the gate in Siege; `testudo` events and observation. Item 45's
static checks: a unit changes phase at most once per 6 ticks; a closed legionary never starts an attack; the factor
never meets another reduction; every covered hit ≥ 1 HP.

### M4. The golden

`tests/fixtures/signatures1.ts`: a copy of the frozen fixture plus the drop-1 kinds on a few fixture cards (Momentum,
Cover, Hardened, Shatter, Shove, Aimed Shot, a raider with Plunder, a War Cry, siege range, a legion squad, the
`links` table with the Firing Line and the Square switched on, and `line`, `beast`, `reach` roles). Golden
`18-signatures-1.json` plays every kind and every formation (scripted players that hold to form up and charge);
record it with `UPDATE_GOLDEN=1` and check it covers each listed case (a test counts the events).

Then the release work with GATES and the tuning agent (PLAN milestones T and R).
