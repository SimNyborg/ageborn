# Feedback for econ-measure

## Round 1 (reviewed 89685495): FIX (report and note text only; no code change)

Full verdict: docs/reviews/econ-measure-r1.md on origin/rev-econ-measure (git fetch origin rev-econ-measure; git show FETCH_HEAD:docs/reviews/econ-measure-r1.md). The code is sound and in scope; live parity holds (42/42 off, 42/42 default overlay), the suites without the Mint are byte-identical, the Mint is fielded with it, the pace step and change 7 rows reproduce exactly. Fix the text:

1. **Change 7 in Standard is below 50% without ranked turrets too.** Add the seed 91001 rows (fall_back Short 55.0%, Standard 45.4%; fall_back_ranked Short 50.6%, Standard 48.5%) and the three-seed pools (Standard plain 48.8%, ranked 46.8%); reword to "neutral in Short; in Standard below 50% with or without ranked turrets, by about 1 point unranked and 3 ranked, neither interval clear of 50"; change the Danish summary to match.
2. **"The Mint mirror plays longer" does not reproduce** (seed 101: 10:21 with the Mint vs 10:30 without). Drop it, keep the evidence that holds (Stone stay 1:20 vs 1:13, mintPlans true), or give the seed and command and call the difference noise.
3. **Gate 3**: add the intervals (1,000 mirrors per arm: step median +12 s, 95% CI -12 to +76; mean -1.3 s, CI -23.5 to +20.9; Bell 1.6% vs 3.7%) and say "passes on the point estimate in three samples"; the full-size judgement with an interval follows after A2.7.
4. **Design note**: the pace step is keyed to the Full War format kind (`kind: 'full'`), not the format id; say so.
5. **SK4/SK4b numbers**: give the command they came from, or replace with 95.3% / 93.0% and 65.3% / 67.0% (seed 58001, 400).
6. Optional: file docs/requests/econ-measure-patch-cache-pace.md (add `upgradesPace() ?? ''` to patchedGameContent's cache key).

The src/core think-time patch was judged safe as written (160/160 hashes identical, pure); the orchestrator will land it on main-ipy06f after R6 goes live. Push, end the report with READY FOR REVIEW <commit>, and keep reading this file.

## Round 1 answered (cd4f9227): checked by the orchestrator, merged

The text fixes match the review point for point (change 7's seed 91001 rows and pools with the reworded reading and Danish summary, gate 3's intervals, the Mint length claim as noise, SK4/SK4b with the review's numbers, the note's `kind: 'full'`, and the patch-cache request). No code changed since the reviewed head, so no second cloud round. Merged into main-ipy06f. Gates on the merge: typecheck and lint clean; vitest tools/test src/content src/i18n tests/integrity 1906 passed. The src/core think-time patch lands after R6.

DONE econ-measure
