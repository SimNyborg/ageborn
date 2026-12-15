# Track SIG-LEAD report: queue items 51 and 52, drop 1

Worktree `S/wt-sig`, branch `sig` (from `main-ipy06f` b74a86e). Job: `docs/signatures/lead-1.md`.

## Status (kept current; newest first)

- 2026-12-08 ~21:25 UTC: **SIM M1 done** (the job 1 core): the formation pass and Momentum (c14c9f0), Cover and the
  coverage rule (2a9a4eb), Hardened (e135843), Shatter (b6f71f8), Shove (3c34b18); merged `main-ipy06f` (4a0af1d).
  38 new unit tests (formations 12, Momentum 9, Cover 9, Hardened 4, Shatter 4, Shove 4); the full sim suite
  (37 files, 388 tests) green; goldens 01-17 unchanged; `SIM_VERSION` 10.0.0. Next (M2): Raider and Plunder, War
  Cry statuses, the siege-range and Aimed Shot checks, the Wedge's second target, the Firing Line and the Square.
- 2026-12-08 ~21:30 UTC: the plan and the eight briefs committed (`docs/signatures/PLAN.md`, `sim-1.md`, `content-1.md`,
  `ai-1.md`, `gates-1.md`, `view-1.md`, `ui-1.md`, `art-1.md`, `audio-1.md`); the orchestrator can launch the tracks.
  Next: the SIM core (M1), one commit per family.
- 2026-12-08 ~21:05 UTC: the drop-1 contracts and the design in DESIGN.md (A18.17, B15.3) committed (8ee0b2c).

## Job 1 checklist

| # | Item | State | Commit |
|---|---|---|---|
| 1 | DESIGN.md: A18.17 (drop 1 in full, drops 2-3 planned), follow-ups in A2.6, A2.7, A16.17, A18.2, A18.12, B3, B15.3 | done | 8ee0b2c |
| 2 | Contracts for drop 1 (`src/contracts`), no behaviour change, typecheck and goldens green | done | 8ee0b2c |
| 3 | `docs/signatures/PLAN.md` and one brief per track | done | 2a2a8ac |
| 4 | SIM core: the formation pass, Momentum, Cover, Hardened, Shatter, Shove (commit per family) | done | c14c9f0, 2a9a4eb, e135843, b6f71f8, 3c34b18 |

## SIM M1: what was built (for the other tracks)

| Piece | Where | Notes |
|---|---|---|
| Compiled rules | `src/sim/sigRules.ts` (`SigUnitRules`, `LinkRules`, `DMG_BIT`, `ROLE_*`, `FORM_*`) | `UnitRules.sig`, `AttackRules.{arc,coverPass,shatter,aim,shove}`, `EconRules.{links,momentumStall}`, `SimRules.sigActive` |
| The formation pass | `src/sim/systems/formations.ts`, B3 step 6 after the statuses | Shield Wall, Phalanx, Wedge, Pack; `formed` / `unformed`; `ctx.coverers`; skipped when `sigActive` is false |
| Coverage rule, cover lookup, Momentum helpers | `src/sim/signatures.ts` | `coverable(imp, roof, maxSplash)` is ready for the testudo's roof (M3) |
| Step 4 | `src/sim/damage.ts` `unitDamage` | returns `{ dmg, modBp, glance }`; largest-of rule only when a shield is in play |
| Momentum | `systems/movement.ts` (run-up, pace), `systems/combat.ts` (charge swing), `systems/impacts.ts` (knockback reset) | the stall is `battle.momentumStallTicks` (default 5) |
| Shove | `systems/combat.ts`, `systems/impacts.ts`, `systems/projectiles.ts` | `AttackRt.swings` and `shoveSwing` exist only on shove attacks |
| Hash | `src/sim/hashState.ts` | `runUp`/`stall`, `chargeSwing`, `swings`/`shoveSwing`, a projectile's `shoveKb`: only when present |
| Observation | `src/sim/observe.ts` | `charging`, `formation` (testudo in M3) |
| Tests | `src/sim/test/signatures.*.test.ts`, helper `sigHelpers.ts` (`sigFixture`, `LINKS`) | |

Decisions inside M1 (beyond DESIGN A18.17, to fold in at the next DESIGN pass): a stunned Cover troop holds no shield
up; the covered troop's centre must be level with or behind the shield's (a troop ahead of the shield is not covered);
a Phalanx's `formed.ids` list its front shield first, though only the spear is a member; first-hit research (Trample)
rides the charge swing of a Momentum troop.

## Notes for the tracks

- The W2-W4 art waves already rendered their ages' pose clips (`pipeline.POSE_CLIPS`): the Medieval four exist, the
  W1 re-renders are the ART job's first work (`art-1.md`).

## Decisions taken as lead (also in `docs/decisions.md` when the plan lands)

- **The release switch is a content overlay**, not a flag on live rows: the drop's rows live in
  `src/content/raw/signatures/` and `compileContent` applies them only when asked (`LIVE_SIGNATURE_DROP` 0). So the live
  content hash, stored replays, the counter matrix and goldens 01-17 cannot move before the switch.
- **`UnitDef.signature`** (family, strong and weak keys, named counters) was added to the drop-1 contracts beyond the
  design's list: the chips, the "Strong:" / "Weak:" lines and gate G2 need the named counters as data, and gating
  them on content keeps every screen unchanged until the switch.
- **Events:** `charged` carries `on` (both edges of a charge, so the view never infers the end); `attackStarted` gains
  `charge` and `shove` so the view plays the right variant at the swing's start.
- **The render event mapper** got a no-op case for the new events (its exhaustive switch would not compile otherwise);
  the FX and VIEW track replaces it.

## Checks run

- `tsc` (both projects) green; `eslint src/contracts src/render/eventMapper.ts` green.
- `vitest run src/contracts src/sim/test/golden.test.ts src/save/test/schema.test.ts src/render/test/eventMapper.test.ts`:
  4 files, 125 tests passed; the 17 goldens keep their hashes (`SIM_VERSION` stays 10.0.0).
