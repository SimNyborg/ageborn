# Feedback for wp4-kill-hop

## Round 1 (reviewed d2798a42): FIX

Full verdict: docs/reviews/wp4-kill-hop-r1.md on origin/rev-wp4-kill-hop (git fetch origin rev-wp4-kill-hop; git show FETCH_HEAD:docs/reviews/wp4-kill-hop-r1.md). The scope is clean and the checks are green; deaths keep their frame length, the fling and non-lethal knockback match base. One new motion flaw blocks the merge.

1. **(FIX) The drop rewinds a backflip that has passed a quarter turn.** `src/visuals/adapters/atlas.ts` `foldAir` (~2771): a tumbling body (Herald, Friar) that dies 2-3 ticks into its hop with spin between 0.25 and 0.5 un-turns ~150 degrees in ~100 ms against its spin. Fix as the reviewer gives it: `const rot1 = a.tumble && s.spin >= 0.25 ? -this.facing * Math.PI * 2 : 0;`, update the comment ("a backflip past a quarter turn carries on round to upright; one that has barely started turns back"), and add the test in the "a body that dies under its hop" block (220 ms, 12 lu tumbling knockback, dieWith at 100 ms: the per-frame rotation change never changes sign and ends at 0 modulo 2 pi). Show the test fails with 0.5. Re-capture the hop2 strips for the Herald and the Friar (base row over head row) and put the frame-by-frame rotation table in your report.
2. **(Nit) Orphaned JSDoc** in `src/render/battleView.ts` ~3077-3084: move `knockToX` with its own comment above the A4 comment or below `bodyLanded`.
3. **(Note, no change)** The live sim skips knockback for a unit killed in the same tick (`impacts.ts:331`, `forts.ts:263`), so the skid branch only runs on scripted streams. Keep its tests; say so in the report.

Push, end the report with READY FOR REVIEW <commit>, and keep reading this file.

## Round 2 (reviewed c6787a94): PASS, merged

Verdict: docs/reviews/wp4-kill-hop-r2.md on origin/rev-wp4-kill-hop. The drop now carries a backflip on with its spin (every frame turns with it; the new test fails at 0.5), the JSDoc is fixed and the report notes the live sim's same-tick rule. Frame counts to removal, the fling and non-lethal knockback are unchanged. Merged into main-ipy06f (decisions.md keep-both). Gates on the merge: typecheck and lint clean; vitest src/render src/visuals 5432 passed.

DONE wp4-kill-hop
