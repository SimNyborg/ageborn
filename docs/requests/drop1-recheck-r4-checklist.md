# Request from DROP1-RECHECK: four missing steps in PLAN 9 R4's switch-on checklist

To: the owner of `docs/signatures/PLAN.md` (the lead / the orchestrator). From the R4 dry run in
`docs/reports/cloud-drop1-recheck.md` ("R4 dry run"), on f3e0b07 in a throwaway worktree.

R4 names `LIVE_SIGNATURE_DROP` 1 and `SIM_VERSION` 11.0.0. On today's tree that is not enough:

1. `src/content/raw/signatures/index.ts`: `LIVE_OVERLAYS` must become `[drop1]` (with its import). With the constant
   alone, 364 test files fail at import ("Unknown signature drop 1 (defined: 0-0)").
2. `src/content/drops.ts`: `contentFor({ signatures: n })` lays drops 1..n over the live content, which then already
   holds drop 1, so drop 1 is applied twice ("amazon_rider is not in kettle's bronze plan", "footman has no resist").
   It needs the pre-drop base, or the overlays from `LIVE_SIGNATURE_DROP + 1` on.
3. The held-back Legion (`released: false`) enters the live content and has no `unit.legion` manifest entry
   (`tests/integrity/ids.test.ts`, `release.test.ts`, `manifest.test.ts`): a manifest entry, or the release gate
   keeps it out of the live manifest check.
4. The tools' live drop: `tools/lib/signatures.ts` and `tools/gates/lists.ts` still measure drop 1 against the live
   game, which is now drop 1 (no changed ages; 25 tool tests fail). This is code, not a setting.

Both counter matrices go stale at 11.0.0 (their input hash carries `SIM_VERSION`): regenerate `counters.json` on drop
1, and regenerate or delete `counters.sig1.json` (R4 already says it goes, with its lazy import).

With 1 and both matrices regenerated, 135 tests in 55 files fail; the report sorts them into these breaks, expected
re-pins and drop-0 pins.
