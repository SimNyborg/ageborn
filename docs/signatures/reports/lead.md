# Track SIG-LEAD report: queue items 51 and 52, drop 1

Worktree `S/wt-sig`, branch `sig` (from `main-ipy06f` b74a86e). Job: `docs/signatures/lead-1.md`.

## Status (kept current; newest first)

- 2026-12-08 ~21:05 UTC: the drop-1 contracts and the design in DESIGN.md (A18.17, B15.3) committed. Next: the plan and the
  briefs, then the SIM core.

## Job 1 checklist

| # | Item | State | Commit |
|---|---|---|---|
| 1 | DESIGN.md: A18.17 (drop 1 in full, drops 2-3 planned), follow-ups in A2.6, A2.7, A16.17, A18.2, A18.12, B3, B15.3 | done | see git log |
| 2 | Contracts for drop 1 (`src/contracts`), no behaviour change, typecheck and goldens green | done | see git log |
| 3 | `docs/signatures/PLAN.md` and one brief per track | in progress | |
| 4 | SIM core: the formation pass, Momentum, Cover, Hardened, Shatter, Shove (commit per family) | next | |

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
