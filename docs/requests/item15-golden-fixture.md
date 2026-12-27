# Request (MERGE15 to WP12, for the record): the First Cut fixture in the cross-engine determinism spec

**Asked by:** MERGE15 (queue item 15, SIM-C3, branch `merge15`), 2026-12-27.
**Status: made on `merge15` in push 33, as the orchestrator asked** (push 32's review, FIX 1). The change is small and
test-only, so it is made on this branch and recorded here for WP12, who owns `tests/e2e`.

## Why

Push 32 added the kind's golden replay, `src/sim/test/golden/sig3c-first-cut.json`, recorded on a fixture copy (content
hash c32bae7c). `tests/e2e/determinism/entry.ts` re-simulates every file in `src/sim/test/golden` on one of its frozen
contents, matched by content hash, and none of them was that copy, so `replayMatch` threw
`ReplayContentMismatchError` and `determinism.spec.ts` failed in the browsers. Unit vitest cannot see it.

## What changed

- `tests/fixtures/firstCut.ts` (new): the fixture copy's one home (`rawFirstCut`, and `rawFirstCutStunOnly` for the
  match without the cut). The draw test and `entry.ts` both import it.
- `tests/e2e/determinism/entry.ts`: imports `rawFirstCut`, lists it in a new exported `goldenContents()` (the five
  contents `runGolden` used, plus this one), and its header names the file.
- `src/sim/test/goldenFixtures.test.ts` (new, WP2's folder, MERGE15's test): every golden file's content hash must be
  among `goldenContents()`, so a golden on a fixture the spec does not import fails in vitest.

Checked: `determinism.spec.ts` passes in Chromium with the new golden; the guard fails with the fixture left out of
`goldenContents()`.
