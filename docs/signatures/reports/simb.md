# Track SIM-B report: M3, the testudo and squads of four (queue items 51 and 52, drop 1)

Worktree `S/wt-sig-simb`, branch `sig-simb` (from `main-ipy06f` c05a3fd), lock tag `SIGB`, scratch `S/sig-simb/`.
Brief: `docs/signatures/jobs-2.md` (SIM-B) and `sim-1.md` section M3. Spec: DESIGN A18.17.6 (the Legion), A18.17.4 (the
coverage rule), A18.17.13 (the B3 order and versions), `docs/design-history/item45-testudo.md` (4.1, 5.2, 5.5, 5.6).

## Status (kept current; newest first)

- 2026-12-15 ~09:50 UTC: the testudo and squads of four written with their tests; waiting for the machine (REVIEW's
  quiet batch) to run them.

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

## Checks

(filled when the run is done)
