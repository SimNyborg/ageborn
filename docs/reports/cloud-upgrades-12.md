# Cloud builder UPGRADES-12: report

Queue item 12, in-battle upgrade paths (owner yes on 2026-12-24). The design is
`docs/design-history/item12-upgrade-paths.md` Option C with its addendum of 2026-12-24 (sections A.1-A.8), which
holds every rule and number. Branch `upgrades-12`, from `main-ipy06f`. Everything sits behind the `upgradePaths`
switch, off in the live game.

## Status

| Phase | State | Commit |
|---|---|---|
| 0. Addendum against today's code | done | `Item 12 prototype, phase 0` |
| 1. Sim and content behind the switch | done | `7c58c4bb` (report in the next commit) |
| 2. AI | not started | |
| 3. UI | not started | |
| 4. Measurements and tuning | not started | |

## Feedback answered

- **save versions round 0 (FIX):** upgrades-12 makes no save change. No `SAVE_VERSION` bump, no `SaveDoc` field, no
  migration; the number v17-v20 list does not include this builder and none is needed. The in-battle state (turret
  ranks, War Council III picks) is never saved. The one schema file touched is the replay validator, see below.

## Phase 1: what was built

**The switch.** `src/content/upgradePaths.ts`: `LIVE_UPGRADE_PATHS = false` and `withUpgradePaths(content)`, a content
overlay like a signature drop. It replaces the War Council with War Council III (`src/content/raw/upgradePaths.ts`) and
adds the turret path table `turretPaths`. `src/content/index.ts` does not import it, so the live content, its hash,
the goldens and `SIM_VERSION` 10.0.0 are unchanged. The overlay gets its own 8-hex content hash (of the base hash and
the overlay tables), so a replay recorded with paths never plays on live content and the reverse. It composes with
every signature drop.

**The rules** (all integer, all data in `src/content/raw/upgradePaths.ts`):

- Turret ranks, the new `turretRank` command: rank I Reinforced (+20% damage, 100 gold), rank II Drilled Crew (+20%
  fire rate, 175), rank III Heavy Shot (×1.5 against armored and mech, a type mod used where the turret's own mods
  name none of the target's tags) or Tar Shot (snare 25% for 1.5 s, Legendaries half as long), 250. Paid at once, the
  underdog −20% as for research, ranks open on the Council's window table, a 1 s refit with no shot. Modernise keeps
  the path without a refit; Sell refunds 50% of the ranks with the turret. Rejections: `noTurret`, `mountLocked`,
  `turretBusy`, `rankMax`, `rankLocked`, `branchNeeded`, `noGold`, `badCommand`.
- War Council III: every line reaches rank III at 125 / 250 / 400 gold (the cheaper first tier). Troop picks belong to
  the class and apply to troops trained afterwards (the existing spawn snapshot); base, gold and turret picks apply at
  once. The 22 new picks: Veterans, Phalanx, Fire Arrows, Pierce, Marksmen, Quick Nock, Juggernaut, Breaker, Tank
  Killers, Harriers, Miracle, Banners; Thick Walls, Sally Port, Keep Walls, Bastion; Guildhall, Levy; Standing Orders,
  Master Gunners, Quartermasters, Last Stand Drill. Quick Loaders and Arsenal leave the Council (the turret path
  replaces them).
- The Mint (item 42, MINT-42) is never touched: no research pick reads or boosts its gold.

**Where the code is.** New: `src/sim/pathRules.ts` (compiled table), `src/sim/paths.ts` (every runtime rule),
`src/i18n/paths.en.json` (strings), the two tests below. Hooks of one or two lines, each marked "queue item 12
prototype", in the shared sim files: commands, damage, impacts, combat, projectiles, turrets, training, powers,
laststand, deaths, ascend, research, researchRules, observe, hashState, units, state, rules. New state (turret
`path`, side `miracleAge`, projectile and impact `path`) exists and is hashed only when used, the X0 pattern.

**Contracts.** `Command` gains `turretRank`; events gain `turretRanked` and `revived`; `TurretState.path?`,
`SideState.miracleAge?`; observation turrets become `ObservedTurret | null` with optional `rank`, `branch`,
`refitting`; content gains `TurretPathRules` and the new `ResearchEffect` kinds. Consumers that switch over these
unions were updated (`render/eventMapper.ts` ignores the two events for now, `ui/hud/model.ts` points a `turretRank`
rejection at the mounts).

## Decisions and why

- **Replay validator** (`src/save/replaySchema.ts`): one `turretRank` variant, so the type-parity test between
  `Command` and the replay schema holds. This is the precedent of the lead prototype (item 28), which added its
  commands the same way. It is not a save-schema change (no `SAVE_VERSION`, no `SaveDoc` field), and live replays
  never contain the command.
- **Content checks** (`src/content/schema.ts`): `turretPaths` is an optional content field with its own schema and a
  semantic check (prices rise, rank I costs less than a Council rank I, a branch is a type mod or a snare). The rule
  "rank I costs 150" reads 125 when the overlay is present.
- **Tank Killers** uses a second tag bonus (`damageVs2`), so Hunters' armored bonus and Tank Killers' mech bonus never
  leak onto each other; both sum inside the damage cap.
- **Juggernaut** cannot be knocked back or dragged; the design's "pulls" wording became plain knockback immunity,
  since a pull is a drag in today's code.
- **Breaker** is a structure type mod (×1.25 against bases and forts), outside the damage cap like other type mods.
- **Bastion** is read at spawn, also for summons, like every research effect.
- **Levy** lowers the train price only; the kill bounty stays on the card's cost, so it cannot be farmed.
- **Miracle** never revives forts or summons, works once per age per side, and a revived troop gives no bounty or XP.
- **Turret rank buffs** sum with research turret buffs inside the A18.2 caps (+35% damage, +25% attack speed).
- **A function-only import cycle** `research.ts` ↔ `paths.ts` (for `isUnderdog`): accepted, no module state is read
  at import time. The import-graph test passes.

## Tests (phase 1)

- `src/sim/test/paths.test.ts` (32 tests): the switch off (no paths on live content, `turretRank` rejected as
  `noTurret` without changing gold or the state hash, a whole live match creates no path state); every reject reason;
  prices, underdog, windows, refit; Reinforced and Drilled Crew numbers and the damage cap; Heavy Shot against armored
  and light; Tar Shot on a normal troop and a Legendary; Modernise keeps the path; Sell refund; observation and hash;
  determinism over a whole match with ranks and Council III picks; every Council III pick's effect.
- `src/content/test/upgradePaths.test.ts` (5 tests): the overlay validates (schema and semantic checks), broken paths
  are caught, every string key exists, the hash is new and the live hash unchanged, it composes with every drop.
- Goldens 01-18 and every existing sim, content and save test pass unchanged.

## Measurements

None yet (phase 4).

## Screenshots

None yet (phase 3).

## Not done yet

- Phase 2: the AI does not rank turrets or plan rank III research yet. The AI also reads `queueMax` directly in five
  places (brain, openings, scripted, book) and would ignore Guildhall's shorter queue; fixed in phase 2.
- Phase 3: no UI. The two new events are ignored by the render event mapper for now.
- Phase 4: no measurements.

## Questions

- `.gitignore` ignores every `reports/` folder (for tool output), so `docs/reports/` is ignored too. This report is
  force-added (`git add -f`) at the path the brief names; `.gitignore` itself is not changed. If the orchestrator
  wants reports tracked normally, a `!docs/reports/` line next to `!docs/art-round/reports/` would do it. MINT-42's
  phase 0 commit seems to have missed its report for the same reason.
