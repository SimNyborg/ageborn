# Track SIM-A2 report: Burn, Focus, Rampage, Spotting (signatures drop 2, milestone K1)

## Status

**K1 done, merge-ready** on `d2-sim-a` (2026-12-22). The four kinds are built in `src/sim/`, each inert on content
without its field; the Firing Line and the Square are tested on drop-2 numbers. Goldens 01-18 are byte-identical,
`SIM_VERSION` is unchanged, and the whole suite is green (414 files, 9,302 tests). Branch base: 0fae5b3 (M0), merged with
`main-ipy06f` at e1d1d06 (docs only, no conflict).

## What was built

| Commit | What |
|---|---|
| ce8b22b | The four kinds in the sim: `sig2aRules.ts` (compile), `systems/burn.ts`, `systems/focus.ts`, `systems/rampage.ts`, `systems/spotting.ts`, and one hook per kind in the shared files (listed below) |
| 48a92a6 | Tests: `signatures2a.burn.test.ts` (10), `signatures2a.focus.test.ts` (10), `signatures2a.rampage.test.ts` (6), `signatures2a.spotting.test.ts` (7); helper `signatures2aHelpers.ts` (`sig2aFixture` with `burn`, `spotting`, `links`) |
| 4c1e0ad | `signatures2a.lineSquare.test.ts` (6): the Firing Line and the Square on a fixture copy with the Fusilier, the Carbineer (the live row) and a Momentum Cuirassier, on drop 2's formation table. Nothing broke, so no sim change was needed |
| e00f82b | `signatures2a.smoke.test.ts`: a whole Stone war (golden 18's build-order players) with all four kinds on: two runs agree hash for hash, HP stays in bounds, and burn ticks, focus steps above 1, spotted shots and rampage stacks all occur |

Checks before the final push: `tsc` (both configs), `eslint src/sim`, the whole vitest suite, `golden.test.ts`,
`src/content/test/signatures.test.ts`.

## How to use each kind (for CONTENT-2, VIEW-2, AI-2, GATES-2)

**Burn.** Put `{ kind: 'burn', magnitudeBp: 1500, durationMs: 3000 }` in an attack's `onHit` and set
`economy.burn: { healBp: 5000 }`. Each target the hit lands on (area secondaries included) burns for 15% of its own hit
per second: the status's `amount` is centi per second, and each 0.5 s pulse deals half of it, six pulses for a 3 s burn.
Events: `statusApplied { kind: 'burn', ms }` on every (re)application, and each tick is a `hit` with `burn: true`,
credited to the source (`sourceId`, `sourceCard`, `sourceKind`, the hit's `dmgType`). Without `economy.burn`, the burn
still ticks, but heals are not halved.

**Focus.** Put `focus: { stepBp: 3000, maxBp: 25000, resetMs: 2000 }` on the attack (melee or shooting).
`attackStarted.focus` is the swing's step: 1, 2, ... and it stops at the first step that reaches the cap (6 at these
numbers). Damage is ×1.0, 1.3, 1.6, 1.9, 2.2, 2.5, 2.5, ... on the primary target only.

**Rampage.** Add `{ kind: 'rampage', perKillBp: 1000, maxStacks: 2, targetsPerStack: 1 }` to the card's `abilities`.
`UnitState.kills` exists on its troops only. Event `rampage { id, stacks }` fires when a stack is gained (twice at most);
kills beyond the cap still count in `kills`, but emit nothing.

**Spotting.** Set `economy.spotting: { extraLu: 100, marks: ['mark'] }`. Every troop whose first attack has a
`minRange` > 0 then gets the extra reach against enemies with a live timed `mark` status. The Flare Spotter's and the
Sunder cards' `onHit` marks provide it; no change on the spotter's own row. `projectileFired.spotted` is set when the shot
is beyond the shooter's own range.

## Shared-file hunks (all small and local; for the merge with SIM-B2)

| File | Hunks |
|---|---|
| `src/sim/rules.ts` | import from `./sig2aRules`; `AttackRules.focus` and its compile line; `UnitRules.rampage` and its compile line; `EconRules.burn`, `EconRules.spotting` and their two compile lines |
| `src/sim/state.ts` | `AttackRt.focusId/focusStep/focusTick`; `UnitRt.burnBy` and the new `BurnCredit` type; `ProjectileRt.focusBp/extraTargets`; `Impact.focusBp/extraTargets` (all optional) |
| `src/sim/damage.ts` | two imports; `healUnit` (burn scaling, 2 lines); `unitDamageBonusBp` (+ rampage term); `unitDamage` step 1 (focus, 2 lines); `fortDamage` (focus, 2 lines); `dealDamage(…, burn = false)` and the `burn` flag on its `hit`; `cancelWindups` (focus reset, 2 lines) |
| `src/sim/units.ts` | import; `initFocus(st, a)` in the attack map; `if (r.rampage) u.kills = 0` |
| `src/sim/hashState.ts` | tags −31 (focus state), −32 (kills), −33 (burn credit), −34 (shot focus), −35 (shot extra targets). **SIM-B2: please avoid −31 to −35** |
| `src/sim/systems/combat.ts` | three imports; `focusStart` at swing start and `focus` on `attackStarted`; `focusLand` and `extra` at the windup's end; the melee impact's two fields; the shot's target lookup, `spotted`, and three spread lines on `fireProjectile` |
| `src/sim/systems/projectiles.ts` | three `FireOpts` fields; two set lines on the projectile; `spotted` on `projectileFired`; `extraTargets` and `focusBp` copied to the impact |
| `src/sim/systems/impacts.ts` | two imports; `+ (imp.extraTargets ?? 0)` on the splash, cleave/pierce/followBehind, chain and line/gateZone counts; the `onHit` loop routes `burn` to `applyBurn`; `breakFocus(u.attacks)` in `applyKnock` |
| `src/sim/systems/status.ts` | import; `if (st.kind === 'burn') burnPulse(...)` before the expiry check |
| `src/sim/systems/deaths.ts` | import; `countKill` after the bounty |
| `src/sim/systems/targeting.ts` | import; `bestUnitCandidate` (the scan reach and the distance filter); the extra reach in `currentTarget`, `targetInRange` and `targetValidForImpact` |

## Open questions for the lead (decided within the plan; each is easy to change)

1. **Focus resets on the attacker.** "A stun, any knockback or stagger" is read as the Driller being stunned,
   knocked back, pulled, dragged or staggered (`cancelWindups`, `applyKnock`), not its target. A whiff (the target out of
   reach at the impact) also ends the run, so the hits are truly consecutive.
2. **Focus and structures.** The base is no focus target (no `focus` on `attackStarted`, no bonus; the base takes no
   first-hit bonus either). Forts take the focus bonus like troops, except from siege-only troops, which use their
   vs-base damage.
3. **The focus step stops at the cap.** It stops at the first step that reaches ×maxBp (6 now), so the event never shows
   7, 8, ... Say so if VIEW-2 wants the raw count.
4. **Burn credit on reapply.** The larger amount wins, and its source takes the credit; on a tie, the later hit does. A
   smaller burn only extends the expiry.
5. **Burn tick count.** A 3 s burn ticks exactly six times on the 0.5 s grid wherever it starts: the pulse on the expiry
   tick counts, so the total is always 45% of the hit.
6. **Burn ticks skip the pipeline** apart from shields and Mail/Hardened (which keep the −35% floor). No marks, resists,
   Cover, testudo or buffs: the hit that set it already went through them. No 1 HP minimum on a tick.
7. **B3 place of the ticks.** They run in the status pass (step 6), where regen really pulses in the code. A18.17.17's
   table says "step 7". The behaviour is the same, but DESIGN may want the wording fixed.
8. **Burn only from attacks.** A `burn` in a power's, trap's or pull's status list does nothing useful (no hit to take a
   share of). Item 12's Fire Arrows (research) will need its own path into `applyBurn`.
9. **Rampage's extra targets** apply to every multi-target area: the count of cleave, pierce and chain, and the cap of
   splash, follow-behind, line and gate zone. They are fixed when the swing lands or the shot leaves.
10. **Rampage kills** count `killerKind` `unit` only: the troop's attacks, riders included, and its burns. Called
    strikes and death blasts (`ability`), powers and turrets do not count, nor does a kill whose killer died before the
    death pass.
11. **Spotting** reads timed statuses only: a Dread aura's mark (`auraMarkBp`) does not spot. Only attack 0 gains the
    reach, never the self-defence scan, and forts (which take no status) are never spotted.
12. **`economy.burn.healBp` is clamped to 0-10,000**, so a typo cannot turn Burn into a heal boost.

## Notes for the other tracks

- **VIEW-2:** the events are `hit.burn`, `statusApplied { kind: 'burn' }` (again on every reapply),
  `attackStarted.focus`, `rampage { id, stacks }` and `projectileFired.spotted`. A burn tick's `hit` carries the
  source's `dmgType` (the Lindworm's breath is `blast`).
- **AI-2:** the observation does not show statuses, so a bot cannot see a burn or a mark, nor a troop's `kills`.
  If a rule needs them, ask the lead for a contract field. `burnBy` and `kills` are on the sim state.
- **GATES-2 and CONTENT-2:** `sig2aFixture` in `src/sim/test/signatures2aHelpers.ts` shows the economy fields, and the
  smoke test is a ready Stone war with all four kinds on.
- **SIM-B2:** hash tags −31 to −35 are taken. `Impact` and `ProjectileRt` have two new optional fields; a Tunnel or
  Overrun trample that copies an impact (`{ ...imp }`, as the Wedge does) carries them along.
