FIX edc679c8 (head 95844728)

# Review: DROP2-TELLS round 1

Reviewer: cloud reviewer, battle look and motion. The branch served with `tools/art/serveTree.mjs` (no edits), the
`sigfx` real-sim scenes `r.driller`, `r.mantlet` and `r.marshal` frame-stepped at 844x390 and 1280x720, default, Lite
and Reduce motion, looked at before reading the report. Playwright Chromium with SwiftShader, DPR 2. All of it is
behind the drop 2 switch, so it does not hold up R7.

## Findings

1. **Blocks: the Shield Wall does not read as a wall at game scale.** What: when the two Iron Mantlets lock, the tell
   is a pale steel-blue strip at ground level behind their feet. At 844x390 and 1280x720 it reads as a stretched team
   ring: the boots and team rings cover most of it, and at game scale the seams and rivets cannot be seen. Only the
   formation glyph over their heads says "wall", and that is the same badge every formation has. Forming and breaking
   both go unnoticed without the caption. How seen: `drop2-tells-r1/shieldwall-r-mantlet-844-game-scale.webp`,
   `drop2-tells-r1/shieldwall-band-zoom-844.webp` (2x). Fix, one effect, no new system: move the tell from the ground
   to the shields. While the wall stands, draw one lit steel edge (a bright 2-3 px highlight line with a rivet dot at
   each end) across the front faces of the two shields at shield height, joining them into one plate. On forming,
   sweep it in from one shield to the other (about 150 ms). On breaking, split it at the seam and drop the two halves
   with a short spark (about 200 ms). Drop the ground band, or keep it only as a faint shadow. In Reduce motion use the
   line without the sweep; in Lite use the line without the sparks.

2. **Blocks: the Focus pip sits on the HP bars.** What: with the pip moved to the Driller's weapon tip, at 844x390 it
   is drawn at head height between the two troops, right on the HP bars. At step 2 the target's orange bar covers half
   of the "2". At step 3 the "3" overlaps the end of the Driller's own blue bar. At step 4 the "4" sits under the
   target's bar. How seen: `drop2-tells-r1/focus-pip-over-hp-bars-844.webp`. Fix: keep the pip's x at the weapon tip,
   but place it below the HP bar row: for example at the tip's own height plus about 12 lu, clamped to at least 8 lu
   below the lower edge of either unit's HP bar. Draw it above the bars in z so a bar can never cover it. Check it
   against a short and a tall target.

## Checks

- **Focus bit on the drill (item 1):** pass. The steel bit at step 2 and the hot cone from step 3 now sit on the drill
  at chest height and follow the Driller's lunge (`focus-bit-on-drill-844.webp`). The ground-line bit from the round 1
  review is gone. Finding 2 is about the pip only. I saw one target height only (the scene's); I did not stage a tall
  target.
- **Reset pip from the live pip (item 2):** not re-judged beyond finding 2; the reset now uses the same tip anchor, so
  it starts where the live pip is.
- **War Cry rim in Lite (item 3):** pass. The team rim shows around the Grand Marshal's cry in Lite. Cost: one extra
  ring sprite for 520 ms per cry, which Lite skipped before; negligible.
- **Live parity (item 4):** pass. `contact.tip` is optional and set only on the Focus bit's and reset's fx actions.
  Every other fx action takes the old path unchanged (`tipOf` is null without `tip`), and drop 0 content has no Focus,
  Shield Wall on the Mantlet or War Cry rim change.
- **Merges:** merges cleanly with `origin/main-ipy06f` (`git merge-tree`, no conflict). With battle-frame (043413e3)
  only `docs/decisions.md` conflicts (both append entries; keep both). `battleView.ts` merges cleanly.
- **Gates:** `npm run typecheck` (both configs) 0; `vitest run src/render tests/integrity`: 87 files, 1,441 passed,
  1 skipped.
