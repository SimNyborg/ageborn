# Track SIG-CONTENT report: drop 1's content behind its release switch (queue items 51 and 52)

Worktree `S/wt-sig-content`, branch `sig-content` (from `main-ipy06f` abbe8b5). Brief: `docs/signatures/content-1.md`.

## Status (kept current; newest first)

- 2026-12-08 ~21:15 UTC: **C1 done**: the switch (`contentFor`), the empty drop-1 overlay and the live-hash tests.
  Next: C2 (schema and semantic checks), then C3 and C4 (rows and strings) together.

## Milestones

| # | Item | State | Commit |
|---|---|---|---|
| C1 | `contentFor({ signatures })`, `LIVE_SIGNATURE_DROP` 0, the overlay type and `applySignatures`, an empty `drop1.ts`, tests | done | see git log |
| C2 | Schema for the new fields and the semantic checks; `stripPresentation` drops `signature` and `aim` | next | |
| C3 | The drop-1 rows (60 cards, the Legion, the War Hound), `formation.links`, the meta patches | | |
| C4 | The strings in `src/i18n/content.en.json` | | |
| C5 | `tools/counters.ts --signatures 1` and `generated/counters.sig1.json` | | |

## How to use the switch (for GATES, AI, UI and VIEW)

- `import { contentFor } from '@/content'`. `contentFor({ signatures: 0 })` is the live `content` (the same
  object). `contentFor({ signatures: 1 })` is drop 1, compiled once on its first call and frozen. A drop that is not
  defined throws.
- `LIVE_SIGNATURE_DROP` (0 until the switch-on) and `LATEST_SIGNATURE_DROP` (1) are exported from `@/content`;
  `SIGNATURE_DROP_IDS` lists every accepted drop.
- `applySignatures(raw, meta, drop)` returns the patched raw and meta tables (copies; the inputs are never
  mutated; drop 0 returns the inputs themselves), for tools that compile their own content.
- `counterFileFor(drop)`: the drop's counter file (`generated/counters.sig<drop>.json` once C5 writes it, else the
  live one).
- `albumFor(drop)` and `albumNoFor(drop)` (`src/content/album.ts`): the Card Album with the drop's new cards (drop 1:
  the Legion as No. 321). `ALBUM` and `ALBUM_NO` stay live.
- `ageFlavourKeyFor(age, drop)` (`@/content`): the drop's lore line key where it has one (drop 1: Bronze).
- Bundle note for UI: gate the `?dev=1&sig=1` path on `import.meta.env.DEV` so production tree-shakes `contentFor`,
  the drop overlays and the drop's counter file.

## The overlay (`src/content/raw/signatures/`)

- `index.ts`: `LIVE_SIGNATURE_DROP`, the types (`SignatureOverlay`, `UnitPatch`, `AttackPatch`, `DeepPatch`,
  `MetaPatch`, `PlanSwap`), `SIGNATURE_DROPS`, `applySignatures`, `patchUnit`, `overlaysUpTo`.
- A unit patch is a shallow merge over the live row (an array field such as `abilities` replaces the whole array; a
  field set to `undefined` is removed), then `attackPatches` merge into single attacks by index, so a patch names only
  what the drop changes and every other number stays today's.
- Economy patches deep-merge (`{ formation: { links } }` keeps the ranks' fields). Meta patches: `rosterShape` (ages
  replaced whole), `cardArena` (added), `planSwaps` (a troop swapped in a General's War Plan; the release gate still
  applies, so an unreleased card in a plan is refilled as today).
- `drop1.ts`: drop 1 (empty at C1).

## Tests

- `src/content/test/signatures.test.ts`: the switch is off (`LIVE_SIGNATURE_DROP` 0); the live hash pinned
  (`7261ed9b`); the live content compiles from the live tables themselves; `contentFor({ signatures: 0 }) ===
  content`; every drop compiles once and frozen; undefined drops throw; a synthetic overlay (unit, attack, economy,
  roster, arena, plan and album patches) reaches the compiled content; frozen inputs are never mutated.
- Green at C1: `src/content` (17 files, 819 tests) and `src/sim/test/golden.test.ts`; both `tsc` projects; `eslint`
  on my paths.

## Open questions for the lead

- (none yet)
