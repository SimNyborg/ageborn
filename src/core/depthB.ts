/**
 * The release switch of item 58 phase B (`docs/design-history/item58-strategic-depth.md` change 3 steps 4a-6 and
 * change 5; the build list in `docs/feedback/depth-board.md`, "phase B go/no-go round 1").
 *
 * While {@link DEPTH_B_LIVE} is false the game plays exactly as before: the AI tiers keep their A7.3 rows, the floor
 * stays off, cards gain +5% a level, and matchmaking picks tiers and bot levels as A6.8 says, so every seeded match,
 * the content hash, the goldens and `SIM_VERSION` are unchanged. The headless tools measure the same behaviour with
 * the switch off (the AI rule `depth-b`, `tools/patches/item58-change5.json`).
 *
 * The switch-on is this one constant, set to true in a later data change after the orchestrator's gates. Here in
 * `core` because the AI (`src/ai`), the content (`src/content`) and the meta (`src/meta`) all read it, and `core` is
 * the one layer all three may import (DESIGN B2).
 */
export const DEPTH_B_LIVE = false;
