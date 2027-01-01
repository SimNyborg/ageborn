# Drop 2 play review and War Path check (DROP2-PLAY-REVIEW)

The review is `docs/reviews/drop2-play-review.md`, the numbers are in `docs/reports/cloud-drop2-4b.md`.

- `w4w5/`: 4b, `sim-cli sigrows --signatures 2` on the Gunpowder and Industrial War Path levels (levels 1-5 and 6-10,
  200 seeds × 2 sides, both decks, drop 2 against drop 1), with the JSON gzipped, the wall times and, under
  `variants/`, the lever and card diagnoses on Industrial L2 and L9.
- `scans/`: the headless event scans (gzipped JSON): `scan-l02` (the L02 seed scan), `scan-levels` (every W4 and W5
  level), `scan-bots` and `scan-control` (the bots' use of each drop-2 mechanic).
- `tools/`: `eventScan.ts` (the headless scan; run from the repo root with `npx tsx`), and the browser scripts that
  ran from a scratch folder next to the repo: `play.mjs` (the 12 battles), `capture.mjs`, `shots.mjs` (`PICKS_PLAY`),
  `scan.mjs`, `lib.mjs` (from DROP2-STEP4's capture tools) and `sheet.py`. Paths and ports inside them are that run's.
- Images: `matrix-sheet.webp` (the 18-cell matrix, six cells per row), `matrix-warcry-lite.webp`,
  `play-focus-pile.webp`, `play-1280-focus.webp`, `play-tunnel-gate.webp`.
