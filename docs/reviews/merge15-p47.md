FIX f238cbc0 (push 49: the typecheck fails, one line; push 47 at 3be43659 passes)

# MERGE15 pushes 47 and 49: the four Home cards, the gate rulings

Branch `merge15`, push 47 at 3be43659, checked against push 46 (9a559b9e) and the ruling "the Home starters" in
`docs/feedback/merge15.md` on `origin/main-ipy06f`.

**Verdict: FIX, for one line in push 49** (see the push 49 section at the end). **Push 47 alone passes:** the four cards carry exactly the ruled numbers, the card texts and item 15's tables agree with them,
and only Samurai content moves. My own seeds agree with the builder on the Powder Pots, the lane rows and the cover
ball's Final Bell share. One thing to note: on my seeds the cover ball's *win* row in `short.shogun` fails, at push 46
as well as at push 47. It is not caused by this push (finding 1).

## Numbers, texts and tables

| Card | Ruling | `table.ts` | Card text (`content.en.json`) | item 15 tables (3.x and the card table) |
|---|---|---|---|---|
| Powder Pots | 75 gold, cap 4, 1.5 s, 95 kept | `cost: 75`, `maxTargets: 4`, `durationMs: 1500`, `damage: 95`; comment "about 236" | "up to 4" | 75 · 40 s, cap 4, over 1.5 s, ~236 (94% / 27%) |
| Flooded Paddies | 25 s, 350 lu, 12 s, 4 a pulse, snare 50%, AI 5500; 75 and cap 6 kept | all six as ruled | "for 12 s" | 75 · 25 s, zone 350, 12 s (24 pulses), 4 a pulse, snare 50%, 96 in all |
| Pikes Down | 75, cap 3 | as ruled | "up to 3" | 75 · 40 s, cap 3 |
| Big Drum | cap 6, 108; 75, 35 s, 2 s kept | as ruled | "up to 6" | 75 · 35 s, cap 6, 108 and 12 d·s at the cap |

The diff from push 46 touches only `raw/shogun/table.ts`, the four strings, `shogun.test.ts`, item 15's doc, the
decisions and the report. In `shogun.test.ts` only the two pins with the age move: sh2 `3ce5751f` → `68ce873c` and sh3
`d8fbb6ad` → `389d370a`. The drop 3 pin (`760f5fa6`) and every live, drop and merged pin stay as they were.

## My rows (seeds of my own)

| Row | Bar | Builder | Mine |
|---|---|---|---|
| Powder Pots over an empty Home slot, w1.shogun, echo tier V mirror, sides alternating | ≥ +5, interval above 0 | +10.9 / +9.4 | **+8.1 [5.1, 11.2]** (1,000, seeds 40001-41000); **+10.4 [7.4, 13.4]** (1,000, seeds 60001-61000). Pass |
| Mono Anti-heavy vs mono Heavy one card level up, w1.shogun, 240 (`exploits --lane-level-up`, seed 20001) | ≥ 70% | 76.7% / 83.3% | **77.5% [71.8, 82.3]**. Pass |
| Mono Heavy vs tier VII / mono Anti-heavy vs mono Heavy, w1.shogun, 240 | ≤ 35% / ≥ 70% | 0.0-0.8% / 82.5% | **0.0% / 80.4%**. Pass |
| Cover ball's Final Bell share vs the Balanced script, w1.shogun, 400 | ≤ control + 2 | 16% against 4% + 2 | **15% against 3% + 2**. Fails; **my seeds agree with the builder** |
| Cover ball's Final Bell share, short.shogun | ≤ control + 2 | | 1% against 0% + 2. Pass |

## Findings

1. **Info, predates push 47: the cover ball's win row fails in `short.shogun` on my seeds.** Cover ball vs tier VII,
   400 a side:
   - push 47, seeds from 20001: **59.3% [54.4, 64.0]**
   - push 47, seeds from 1: **55.0% [50.1, 59.8]**
   - push 46 (3a314e7f), seeds from 20001: **54.8% [49.9, 59.6]**

   The bar is ≤ 45%. In w1.shogun the same row passes (10.3%). So the failure was there before the Pots changed, and
   push 47 moves it by +4.5 points, inside the noise. It contradicts "G5: every win-rate row passes" in the report,
   unless that reading was for w1.shogun only. Fix: the builder says in which formats G5 was read. If `short.shogun` was
   left out, the row joins the open release gates and the trace of the cover ball's Bell share (both are the same held
   ball living off its cheap Home power).

2. **Info, outside item 15: Modern's level-up lane row fails in the merged drop-2 build.** Mono Anti-heavy vs mono
   Heavy one level up in w1.modern: **66.3% [60.1, 71.9]** (bar ≥ 70%). The Samurai content does not touch Modern. It
   is of the same kind as the w1.gunpowder failure push 41 reported (13.8%), which my run reads at 76.3% (pass).
   Nothing for this push; it belongs with the drop-2 lane rows.

Not run: Flooded Paddies, Pikes Down and the Big Drum against the Pots (not asked), e2e, and a parity batch (as asked,
Samurai content only).

## Push 49 (8fe6275b, decisions 63f265c0 and d96c12aa, report f238cbc0)

**What it changes outside docs.** `src/dev/capture/scenario.ts` (a dev page), one string (the Castle Lord's Weak line),
`tools/signatures/static.ts` (G2 and G3) and `tools/test/shogunRows.test.ts`. Nothing in `src/` can move a match. The
capture page is dev only, and strings are outside the content hash. The four content hashes are the same before and
after: live `ae96420f`, drop 1 `d4973043`, drop 2 `a6c6e5b2`, Samurai `68ce873c`.

**The two gate changes do only what they say.** I ran G2 (with the scenarios, 5 seeds) and G3 on push 47 and on push
49, for each build:

| Build | G2 rows that change | G3 rows that change (the gate's own ages) |
|---|---|---|
| live | none (no G2 rows) | none (no signature ages) |
| drop 1 | none (163 rows) | Torch Runner and Thracian Raider fail → pass |
| drop 2 | none (261 rows) | Torch Runner and Thracian Raider fail → pass |
| Samurai | only Castle Lord ← Gate Mallet, fail → pass (by its Overrun scenario) | Torch Runner, Thracian Raider and the Pike Pair fail → pass |

That is what the report says. For information: if G3 is ever run over every age rather than the signature ages, the
price step would also pass the Trench Raider, Star Legionnaire and Void Skimmer (and in the Samurai build also the Photon
Knight and Hover Bike). No gate does that today.

**The string** ("A braced blade, a ball through his armor, and a Gate Mallet too big to ride through: ...") names the
same three counters as the data.

**Checks:** vitest `tools/test/shogunRows.test.ts` and `src/dev` 192 of 192 pass; eslint on the three changed code files
is clean; `tsc -p tsconfig.json` fails (finding 3).

3. **FIX (push 49): the new G3 test breaks the typecheck.** `tools/test/shogunRows.test.ts(67,28): error TS2352:
   Conversion of type '"shogun"[]' to type 'AgeId[]' may be a mistake` (`npx tsc -p tsconfig.json --noEmit` on
   f238cbc0). The report says both tsc configs are clean; they are not, so CI's `npm run typecheck` goes red. The test
   itself passes under vitest, which does not typecheck. Exact fix: `['shogun'] as unknown as AgeId[]` (or
   `[SHOGUN] as readonly AgeId[]` through the age's `PendingAgeId` constant, as the other Samurai tests do), then run
   `npm run typecheck`.
