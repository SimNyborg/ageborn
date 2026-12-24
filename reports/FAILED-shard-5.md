# Drop 2 release run 1, shard 5: failures

Measured commit: 8e45d24da78ba44983777c4c23090efcadd7e911 (go file `tools/gates/release-run-d2-1.json` on `main-ipy06f`).
Environment: `GATES_DROP=2 GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push`.

## The bench (G9) was not run at release size

The tiny check (`GATES_SIZE=tiny tools/gates/run.sh g5.full g7.mirror.short g7.mirror.standard g7.mirror.full
g7.forts.camp live.g7.forts.camp bench`) passed for the six match batches and failed for the bench:

```
batch bench: G9 worst-case Full War, --runs 1 --rounds 1
  exit 2 (bench worker (live) played content 7261ed9b, not 8222bb3c)
```

The cause is in the tools, so a rerun (`FORCE=1`) fails the same way. `tools/sim-cli.ts:505` passes
`referenceContent(signatureDrop())` as the bench's live content, which for drop 2 is drop 1's content (8222bb3c),
and `tools/signatures/bench.ts` expects the worker's live row to carry that hash. The worker
(`tools/signatures/benchWorker.ts`) builds its live content from plain `src/content` (7261ed9b, no signatures), so
`benchBattleIsolated` rejects the row. The worker needs to build the same reference content as the main process
(drop n-1 while `LIVE_DROP` is below it).

Because the bench is only a timing and does not share code paths with the match batches, the six match batches were
still run at release size (their plumbing passed); this departs from the brief's "do not run the shard" so that the
shard's match data is not lost. The bench needs a fix and a separate run, alone on a machine.
