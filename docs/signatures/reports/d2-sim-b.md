# Track SIM-B2 report: Backstep, Tunnel, Overrun (signatures drop 2, milestone K2)

Branch `d2-sim-b` (from `main-ipy06f` 0fae5b3, M0 included: `AttackDef.focus` present). Brief: `docs/signatures/PLAN-2.md`
6.2. Spec: DESIGN A18.17.17, A18.17.13.

## Status (newest first)

- 2026-12-22: **K2 done and merge-ready.** Three kinds with 32 tests (`src/sim/test/signatures2b.*.test.ts`), every
  one inert on content without its field. Goldens 01-18 byte-identical, `SIM_VERSION` unchanged (10.0.0), the live
  hash test (`src/content/test/signatures.test.ts`) green, the whole `src/sim`, `src/content` and `src/ai` suites green.
  `main-ipy06f` merged in (a7d3ca2: docs only; SIM-A2's kinds were not on it yet, so no shared-file hunks were
  resolved against them).

## Commits

| Commit | What |
|---|---|
| 8712d26 | The rules: `sig2bRules.ts`, `systems/backstep.ts`, `systems/tunnel.ts`, `systems/overrun.ts`, the hooks |
| 89cbb3e | Backstep tests |
| 4fc9451 | Tunnel tests |
| ed1f003 | Overrun tests |
| a7d3ca2 | Merge `main-ipy06f` |
| (final) | Overrun's Hold rule, its test, this report |

## How to use each kind

All three are `AbilityDef` rows on a unit card (contracts from M0). The sim compiles them into
`UnitRules.sig2b: { backstep, tunnel, overrun } | null` (`src/sim/sig2bRules.ts`); a card with none of them gets null
and every rule below is skipped.

### Backstep

`{ kind: 'backstep', triggerLu: 30, hopLu: 60, hopMs: 300, everyMs: 5000 }` (Voltigeurs).

- Trigger, checked in B3 step 15 before the leaps move: an enemy **ground melee troop** (alive, not a fort, not
  underground, first attack shorter than `economy.formation.meleeRangeLu`, 100 lu without it; a troop with no attack is
  not melee) within `triggerLu` edge to edge, **ahead of or level with** the troop. A melee troop behind it never
  triggers a hop toward it.
- Conditions: no pending windup on any of its attacks, not stunned, not leaping, not air, cooldown over.
- The hop: the leap machinery (`leapFrom/To/Start/End`, `mode: 'leap'`), so melee cannot target or hit it meanwhile
  (`canHit`), it starts no attack and uses no ability. Landing p = max(0, p − hopLu): a short hop near its gate, none at
  it. The cooldown runs from the hop's start.
- **In play a shooter hops on the tick its shot leaves**: combat (step 8) starts a windup as soon as the melee troop
  is in range, so the first moment with no windup in step 15 is the tick the windup resolves. Tested.
- Event `backstep { id, fromX, toX }` at the hop's start; the view interpolates over `hopMs` (the leap's ticks).
- State `UnitRt.backstepTick`, present on Backstep troops only; the hash adds it and the leap fields (marker −61).

### Tunnel

`{ kind: 'tunnel', digMs: 1000, surfaceLu: 40, telegraphMs: 1500, powerBp: 5000 }` (Sapper).

- At spawn (`units.ts` → `initSig2b`): on Charge (and not air) the troop starts `digging` (event `tunnel digging` right
  after `unitSpawned`); on Hold or Fall back it starts `up` and never burrows later.
- `digging` until spawn + `digMs`: on the surface, hittable, blocks and is blocked, cannot act (combat, abilities and
  movement skip it).
- `under`: moves itself at `unitSpeed` (slows, the Siege march count; a stun holds it; the stance does not, it is
  committed) and leaves the ground file, so it neither blocks nor is blocked. Untargetable by troops, turrets and
  forts; no knockback, pull or drag; traps, EMP, Time Stop, called strikes, pounces, the testudo's foe check and the
  formation file ignore it. Powers (any impact with `power: true`, so Last Stand too) hit it at `powerBp`.
- `surfacing` once its front edge is `surfaceLu` from the enemy gate line (p = lane − surfaceLu − half; at once if
  already past it), for `telegraphMs`: on the surface, hittable, cannot act.
- `up`: plain troop from that tick (its siege rules, its death blast).
- `Observation.units[].burrowed: true` in the first three phases. Event `tunnel { id, phase }` on every change.
- State `UnitState.tunnel` on tunnelers only; hashed (marker −62).

### Overrun

`{ kind: 'overrun', maxSize: 'medium', trampleBp: 5000, everyMs: 2000 }` (Mammoth Matriarch).

- Blocking (step 15): enemy ground troops of size ≤ `maxSize` without Brace do not block it (`overrunPassable`).
  Braced = the card's `brace` **or a troop in a Square this tick** (it braces, A18.17.5). Larger troops, forts and the
  base stop it; its own allies still cap it as before.
- It keeps walking while it fights (its attacks run as usual). Engaged, it never walks back to a Hold or Fall back
  line (as every engaged troop); with nothing to fight it obeys the stance.
- Trample, at the start of step 13 (so it resolves with the damage): every passable enemy whose body **overlaps** its
  body (centre distance < sum of half-widths), not underground, takes trunc(attack-0 damage at its level × trampleBp /
  10,000) as a single hit (no `atk`: no type mods, no on-hit statuses, not coverable; its damage bonus and Hunters
  research apply), credited to the troop, and loses its pending windup; then that enemy waits `everyMs`. A stunned or
  leaping Overrun troop tramples nobody. A still troop with an enemy inside it does trample it (on purpose: "passes"
  is read as "is inside its body").
- Event `trampled { id, by }`.
- State `UnitRt.trampled` (pairs id, next tick; pruned as they expire) on Overrun troops only; hashed (marker −63).

## Shared-file hunks (for the merge with SIM-A2)

Every hunk is one condition or one call, with a comment naming A18.17.17:

| File | Hunk |
|---|---|
| `src/sim/rules.ts` | import `sig2bRules`; `UnitRules.sig2b` field; `sig2b: sig2bRules(def)` in the literal |
| `src/sim/state.ts` | `UnitRt.backstepTick?`, `UnitRt.trampled?` after `squareUntil?` |
| `src/sim/units.ts` | import; `if (r.sig2b) initSig2b(ctx, u, r.sig2b);` after the `unitSpawned` emit |
| `src/sim/hashState.ts` | after the testudo line: tunnel (−62), backstep (−61), trampled (−63) |
| `src/sim/observe.ts` | `burrowed` after the testudo spread |
| `src/sim/step.ts` | import; `overrunSystem(ctx)` before `impactSystem(ctx)` |
| `src/sim/spatial.ts` | `buildSpatial` skips `isUnder` units |
| `src/sim/damage.ts` | import `underPowerBp`; one line after the Legendary/strike step 8 in `unitDamage` |
| `src/sim/systems/movement.ts` | imports; tunnel and backstep lines before `isLeaping`; `isBurrowed` in `computeWant`'s stun check; Overrun's walk-while-engaged (the `return` became `if (!walksWhileFighting(r)) return;` with `else m.firing = true`); `m.want = m.engaged && want < 0 ? 0 : want`; `overrunPassable` in both foe loops of `planGround` |
| `src/sim/systems/combat.ts` | import; `isBurrowed(u)` in the skip line |
| `src/sim/systems/abilities.ts` | import; `isBurrowed(u)` in the skip line; `isUnder(e)` in `enemiesWithin`, `anyEnemyWithin`, `callStrike`, both `pounce` scans |
| `src/sim/systems/targeting.ts` | import; `canHit` returns `!isUnder(target)`; `isUnder` in `bomberTarget` and `densestP` |
| `src/sim/systems/impacts.ts` | import; `hittable` (`!imp.power && isUnder(e)`), `pullToCentre`, `applyKnock` |
| `src/sim/systems/forts.ts` | import; `isUnder(e)` in the scaffold push-out, the contact set, tower fire and traps |
| `src/sim/systems/testudo.ts` | import; `isUnder(e)` in `groundBodies` |

New files: `src/sim/sig2bRules.ts`, `src/sim/systems/backstep.ts`, `src/sim/systems/tunnel.ts`,
`src/sim/systems/overrun.ts`, `src/sim/test/signatures2b.{backstep,tunnel,overrun}.test.ts`.

## Checks

- `npx tsc -p tsconfig.json --noEmit`, `npx tsc -p tsconfig.node.json --noEmit`, `npx eslint src/sim`: clean.
- `vitest run src/sim src/content src/ai`: green, goldens 01-18 included (see the status line for the final run).
- Tests per kind: Backstep 11 (trigger, ranged/no-attack/behind never trigger, the windup rule, the fight timing, stun,
  the 5 s cooldown, the gate, side 1, squads, hashing, the switch); Tunnel 11 (every phase and its tick, travel speed
  and stun, the stance rule and no second burrow, troops/turrets/towers/walls under it, digging is hittable, it blocks
  nobody under, powers at 50% and no other blast, no knockback, traps, hashing, the switch); Overrun 10 (who blocks
  and who does not, walking while fighting, Brace and the Square, maxSize small, forts and the base, the damage and its
  cadence, the windup, overlap only and stun, Hold, hashing, the switch).

## Open questions for the lead

1. **Backstep only from melee ahead.** A melee troop behind the Voltigeur (a leaper that landed behind it, a raider)
   does not trigger the hop, since hopping toward the gate would hop toward it. Say if a hop should go *away* from
   the threat instead.
2. **Backstep and leapers.** A Sabertooth mid-pounce is a melee troop like any other: if it lands within 30 lu the
   Voltigeur hops (if not in a windup). A leaping enemy in the air is not excluded from the trigger. Fine for G2's
   "Backstep against fast melee and leapers"? 
3. **Tunnel and Last Stand.** Last Stand impacts carry `power: true`, so they hit an underground tunneler at 50% like a
   power. Death blasts and called strikes (troop abilities) do not reach it. Confirm.
4. **Tunnel under the Dread aura.** Foe auras (the Dread slow and mark) still reach a tunneler underground (the aura
   pass in `status.ts` is not filtered). Small; say if it should be.
5. **Overrun's trample cadence** is per enemy per `everyMs` while the bodies overlap; an enemy the Mammoth stands still
   on (both stopped by a large troop ahead) keeps being trampled every 2 s. That reads well ("it is under her feet")
   but is a damage source G1 should see.
6. **A Square braces against Overrun.** I read "without Brace" to include the Square (A18.17.5 gives its members
   Brace's knockback resist). Confirm.

## Notes for the other tracks

- **VIEW-2:** `backstep.fromX/toX` with the card's `hopMs` (the unit's `mode` is `leap` for `hopMs / 50` ticks);
  `tunnel` phases arrive in order digging → under → surfacing → up (no `up` for a tunneler that dies first); while
  `under` the unit's `x` moves every tick (`mode: 'walk'`), so a trail can follow `x`; `trampled` comes before the
  trample's `hit` in the same tick.
- **AI-2:** `burrowed` is true from spawn (on Charge) until `up`; an underground tunneler cannot be targeted, so a
  bot's answer is a power (50%) or gate defenders/turrets at the surfacing point (the last `surfaceLu` + half-width of
  the lane) during the 1.5 s telegraph.
- **CONTENT-2 / GATES-2:** the Sapper needs Charge at spawn to tunnel; a bot or test that spawns it on Hold sees a
  walking Sapper. The Mammoth's trample uses attack 0 (the stomp), never the riders.
