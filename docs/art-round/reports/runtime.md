# Track RUNTIME report, art round December 2026

Brief: `docs/art-round/runtime-1.md` (job 1: the reviewer's asks on the opening bases and the aim); shared rules:
`docs/art-round/COMMON.md`. Reviewer's findings: `docs/art-round/reports/review.md`, job 1 items 2 and 3.

## State (kept current; read this first after a restart)

- Started 2026-12-08 09:00 UTC. Worktree `S/wt-runtime` (branch `runtime`, from `main-ipy06f` 05148a9).
  `S` = `/tmp/claude-0/s/448263306536/scratchpad`. Scratch and evidence: `S/runtime/` (not committed).
- Milestones: S1-a (opening bases: bound the empty slot), S2-b (opening bases: load the bases first), the aim (S2).
- Done: S1-a (code and tests). Next: S2-b, then the aim.

## S1-a: bound the empty base slot

- `src/render/battleView.ts`: `OPENING_BASE_WAIT_MS` = 1500. A base still waiting unseen for its opening sheet 1.5 s
  (wall clock, a timer from the view's making, i.e. the battle screen being up) after the view was made is drawn by its
  stand-in, fading in on its slot over `BASE_SWAP_FADE_MS`, as live drew it; when the sheet lands its base goes under the
  stand-in, which fades out (the cross-fade live had). A sheet in before the bound keeps the clean fade-in (no stand-in
  ever). A sheet landing while the stand-in is still fading in takes the fade over at the same alpha (no flash of the
  half-faded stand-in, no pop). The timer is cleared when the view goes.
- Tests (`src/render/test/matchArt.test.ts`, fail before, pass after): the bound (nothing at 1,499 ms, both stand-ins
  at 1,500 ms, fading in on the placeholders' slots, then the sheet's bases under them and the stand-ins fading out);
  a fast sheet never makes a stand-in, a view gone before the bound draws nothing, and the fade hand-over.
