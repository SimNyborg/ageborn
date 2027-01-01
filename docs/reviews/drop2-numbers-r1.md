PASS (drop2-numbers 88cd85b41090708a319363a4e3701054234872d9; the head `0572b82f` adds a merge of main-ipy06f and the report's ready line, which names the merge `add88e5` instead of this commit)

# DROP2-NUMBERS round 1

Reviewer REV-DEPTH-B, 2027-01-01. Data only, behind the drop 2 switch. No FIX items; four nits. Section 5 is the list
the orchestrator needs for the drop 3 merge.

## 1. Live parity and the two identity rows

- The commit touches no file under `src/sim`, `src/core`, `src/save` or `src/contracts`, so SIM_VERSION, the goldens
  and the save version cannot move. On the branch head: live content hash `ae96420f` (as reported), drop 1 unchanged,
  drop 2 `a6c6e5b2`. `vitest run src/content tests/integrity src/sim src/save src/i18n` plus the identity test: 166
  files, 2,456 passed, 1 skipped.
- **Nobody meets the new levels while drop 2 is off.** `warPathLevels` is applied only inside the drop overlay
  (`src/content/raw/signatures/index.ts`). In the live content `wp.gunpowder.l02` and `l08` teach nothing and
  `wp.industrial.l02` and `l09` keep bot level 5. The Level preview reads the same compiled level, so it shows no
  tip. The two new i18n keys exist but nothing live reads them.
- **The Grenadier is the only cause of the two re-recorded rows.** Each case ran `signatures3.identity.test.ts`:
  - A: HP 253 with all three old matrices and the old rows: 7 of 7 pass, so the old values come back exactly.
  - B: HP 262 with the old matrices and the new rows: the `w1.gunpowder` Ledger V vs Tempest VII row matches, so the
    HP alone flips that window. The Standard Echo IX vs Warden VII row does not match.
  - C: HP 253 with the new matrices and the old rows: the Standard row still gives its old value, so the new matrix
    alone does not move it.
  - D: HP 262 with the new `counters.sig2.json` but the old item 15 files: 7 of 7 pass.

  So the Standard row needs both the 262 HP and the regenerated `counters.sig2.json`, whose 77 changed cells all
  involve the Grenadier. The item 15 files, with their A2.7 cells, do not reach either row.

## 2. The thin row: mono Anti-heavy against mono Heavy one level up

Two fresh blocks of 500 seeds, each seed on both sides (`laneRows.ts w1.gunpowder 60001,70001 500`, content
`a6c6e5b2`, 0 crashed). Blocks 10001 and 20001 (the earlier 2,000 matches) and 30001 to 50001 were already used.

| Row | Block 60001 | Block 70001 | Bar |
|---|---|---|---|
| Equal level | 73.8% [70.0, 77.6] | 75.8% [72.1, 79.5] | ≥ 70 |
| Heavy one card level up | 70.3% [66.3, 74.3] | 72.3% [68.4, 76.1] | ≥ 70 |
| Mono Heavy vs tier VII | 3.3% [2.2, 4.4] | 4.0% [2.8, 5.2] | ≤ 35 |

**Pooled, one level up, over 3,000 seeds** (the earlier 1,000 at 71.5%, the builder's two blocks of 500, and my two
of 500; seed-weighted, the interval from each block's own variance): **71.0% [69.4, 72.6]**. The lower bound is far
above 65%, so nothing needs doing. The point clears 70 and the lower bound sits 0.6 under it. That is the honest
reading of a row the 262 HP was chosen to put just over the bar. I searched for no new number.

## 3. The War Path

One fresh block, seed 7001, 200 seeds × 2 sides, both decks, drop 2 against drop 1 (`sigrows --signatures 2 --mode smoke
--short-seeds 0 --level-seeds 0 --mirror 0 --wp-regions gunpowder,industrial --wp-levels 10 --wp-seeds 200 --wp-ids
... --seed 7001`, 6,400 matches, 0 crashed):

| Level | Stand-in: drop 2 − drop 1 | Starter: drop 2 − drop 1 |
|---|---|---|
| Industrial L2 (bot 6) | +6.4 [0.1, 12.6] | +0.3 [−6.5, 7.0] |
| Industrial L7 | −8.0 [−13.0, −3.0] | −7.2 [−12.6, −1.9] |
| Industrial L9 (bot 7) | +3.6 [−1.2, 8.4] | +5.0 [0.1, 9.9] |
| Gunpowder L8 (teaches the Square) | +3.6 [−2.1, 9.4] | −0.3 [−6.3, 5.8] |

Every point is within ±10 on both decks. Industrial L7 stays the nearest to the line (the builder read −3.9 and −7.2,
I read −8.0 and −7.2).

**Where to teach the Square.** I read the builder's level scan (`scans/scan-levels.json.gz`, 120 matches a level,
both decks). The enemy charges in 116-120 of 120 matches on most Gunpowder and Industrial levels. The player's Square
forms at most on Gunpowder L5 (44 of 120) and L8 (42), then Industrial L2 (34), and far less elsewhere. **No level
shows it nearly every time.** The limit is the player keeping two line troops together when the charge lands, not
the level: the stand-in and the starter deck do not play the tip. L8 is a sound choice: the charge comes almost every
match, it is as high as L5 within noise, and the new player's win rate there is fair (48% in the scan, 54-61% in the rows above). The tip tells the player exactly the
move that forms the Square, so a player who reads it should see it more often than the stand-in. Moving the node would
not buy more Squares.

**The tips against `docs/copy-guide.md`:** one sentence each, sentence case, no em dash, no "Please", no
exclamation, and plain words. Both pass; one nit on consistency below.

## 4. The matrices

- `tools/counters.ts --check --signatures 2` with none, `--merge15` and `--shogun`: all three up to date
  (`sig2-35b1dc29`, `m15-sig2-b4ac4919`, `shogun-sig2-46cbca12`). The same holds on the trial merge in section 5.
- The re-duel proof for `counters.sig2.json`, rerun against the parent's file: 77 changed pairs (77 with the
  Grenadier), new cell 77/77, old cell 77/77, unchanged sample 134/134 both ways. The G2 cells match the report
  (Corsair 6969, Highlander 6703, Voltigeurs 6947 against him; he scores 7980 against the Cuirassier and 6720 against the Dragoon).

## 5. Trial merge with origin/d3-content (b609a55c) and origin/main-ipy06f (07f7a14e)

Order: `0572b82f` + main (clean) + d3-content. **One conflict:** `src/content/test/shogun.test.ts`, the block of build
pins. Both sides rewrote it: DROP2-NUMBERS re-pinned the builds on top of drop 2, and drop 3's Future content
re-pinned drop 3 and made `signatures: 3` imply the merge.

**Resolve it as follows.** Take d3-content's structure (drop 3 implies the merge, one build), keep DROP2-NUMBERS'
drop 2 pins and re-pin the two builds that contain both:

| Pin in `shogun.test.ts` | DROP2-NUMBERS | d3-content | After the merge |
|---|---|---|---|
| `contentFor({ signatures: 3 }).hash` | 449f2134 | 95c1688e | **760f5fa6** |
| `signatures: 3, merge15: true` | 833fc720 | the same object as `signatures: 3` | d3-content's line |
| `s2.hash` (drop 2 with the Samurai Age) | 60691516 | 7c714c7a | **60691516** |
| `s3.hash` (drop 3 with the Samurai Age) | 9e287832 | 45432cb8 | **7e2f5720** |

With those, `vitest run src/content src/ai/test/signatures3.identity.test.ts` passes on the merge (37 files, 1,081
tests). Nothing else goes stale: `merge15.test.ts`, `signatures.drop3.test.ts` (it pins drop 2's `a6c6e5b2`), the
`signatures.drop3.*` tests from d3-content and the identity rows all pass. d3-content changes no generated file.

**Matrices:** the three drop 2 files stay up to date after the merge (no regeneration). **No drop 3 matrix exists on
either branch** (`counters.sig3.json` and `counters.m15.sig3.json` are missing, `--check` says so). So none goes stale
now. Whoever makes them must make them after this merge, from the Grenadier at 262:

```
npx tsx tools/counters.ts --signatures 3
npx tsx tools/counters.ts --signatures 3 --merge15   # only if the merged build keeps its own file
```

To recompute the pins after any later content change: `npx tsx -e "import { contentFor } from './src/content/drops';
console.log(contentFor({ signatures: 3 }).hash, contentFor({ signatures: 2, shogun: true }).hash, contentFor({
signatures: 3, shogun: true }).hash)"`.

## 6. Step 4, advice for the next package

The cause is right: the swap rows show it cleanly, because the Driller and the Tractor train every match in their
rival's slot and almost never beside it. The train score has no term that tells two same-group cards apart except
the matrix cell, so a 46 bp gap decides every train. A flat 1,000 bp repeat term is not the smallest fix: it overrides
real counter preferences up to 1,000 bp in every tray of the game and changes every live bot and golden. Smaller and
sounder is a near-tie rule: only when two same-group candidates score within a small band (about 300 bp, above the
Tractor's 239), the one trained last loses the tie. It can stay behind the drop 2 switch by gating it on the drop 2
overlay being in the content, as the signature rules already are, so live bots and goldens do not move. The Sapper is
a separate problem (its neutral cells and the off-Charge penalty), and the builder's tunnel-aware hint is the right
direction for it.

## Nits

1. **Gunpowder L2 and L7 are one job in the stand-in.** They read identically in the report (+5.5 and +4.4 on both)
   and in the level scan (0 Squares, 9 charges, 82 wins each): same General, tier, level and format, and the stand-in
   plays no modifiers. L7's row is not a second reading. Say so in the report.
2. **The two tips name their rule differently.** The Square tip names "a Square", but the Firing Line tip never says
   "Firing Line", though the chip and the event use the name. Suggest "Send two line troops together: side by side they
   kneel into a Firing Line and fire harder." Also "Their cavalry charges: …" can read as a noun ("their charges");
   "When their cavalry charges, keep two line troops together: they close into a Square." reads in one pass.
3. **The ready line names the merge `add88e5`, not the reviewed commit `88cd85b4`** (as the orchestrator noted).
4. **Industrial L7 is the row to watch** at the next content change: −8.0 on the stand-in here, with its interval
   down to −13.

## Not checked

- The Level previews at 844x390 and 1280x720: not looked at (the builder's screenshots are `numbers/teach-*.webp`).
- The item 15 files' re-duel (I reran only `counters.sig2.json`; `--check` covers the other two).
- The full vitest suite and `npm run build` (the builder's run; I ran the suites above).
