# Track RUNTIME report, art round December 2026

Brief: `docs/art-round/runtime-1.md` (job 1: the reviewer's asks on the opening bases and the aim); shared rules:
`docs/art-round/COMMON.md`. Reviewer's findings: `docs/art-round/reports/review.md`, job 1 items 2 and 3.

## State (kept current; read this first after a restart)

- Started 2026-12-08 09:00 UTC. Worktree `S/wt-runtime` (branch `runtime`, from `main-ipy06f` 05148a9).
  `S` = `/tmp/claude-0/s/448263306536/scratchpad`. Scratch and evidence: `S/runtime/` (not committed).
- Milestones: S1-a (opening bases: bound the empty slot), S2-b (opening bases: load the bases first), the aim (S2).
- Done: S1-a (abee586). S2-b code and tests committed; its browser runs are queued under the quiet lock
  (`S/runtime/bin/run-s2b.sh`, log `S/runtime/logs/s2b-batch.log`, results `S/runtime/fix2/*/summary.json`).
- Next: the S2-b numbers into this report, then the aim (code and unit tests in the worktree; probe runs next).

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

## S2-b: the opening bases load first

- **Order** (`src/visuals/provider.ts` `beginMatch` / `openingBasesFirst`, `adapters/worldAtlas.ts` `LoadGate`): a
  match's opening (the battle view's constructor and VS's `prefetchMatch` both call `beginMatch` first) starts the
  opening ages' plain base sheets that are not in yet, ahead of everything else, and the provider's opening gate holds
  every load asked for after them until they are in, at most `OPENING_BASES_FIRST_MS` (1 s): the decks' unit sheets
  and their extras (`AtlasAdapter.loadFile`), the turret, fort and next age's base sheets (`WorldAtlas.ensure`), and
  the damage bundles (`damageBundleReady`). Loads already on the way are not touched; a fast base lets the rest go
  almost at once; a lost one holds nothing up past the bound.
- **Outside Pixi's newest-first worker queue** (`worldAtlas.ts` `loadDirect`): the age world sheets (bases, turrets,
  forts) fetch their JSON and PNG on the main thread and decode the PNG with `createImageBitmap`, as Pixi's image
  workers do (same `ImageSource` settings and labels). Pixi's `WorkerManager._next` pops the newest request, so the
  base PNG asked for first was served last. The decoded copy counts in the memory hook as Pixi's cache counted it
  (`trackSource`); a released sheet disposes of its textures and closes its bitmap (`WorldSheet.dispose`); the page
  going away still closes them (`releaseDecoded`). Base skin models and decoration props keep the menus' shared loader.
- Unchanged: the art wait's give-up (`ART_WAIT_MS`), what is loaded and kept (the memory budget), the sim.
- Tests (`src/visuals/test/openingBases.test.ts`): the gate (held until the first loads settle or the bound, a failure
  releases it); a first world sheet starts at once while the others wait; a lease's unit file waits for the gate; the
  provider's opening asks only for the base until it lands, then the decks, turret, fort, next age's base and damage
  bundle (before: all of them at once), VS's warm-up alike, at most 1 s for a base that never lands, nothing held when
  the bases are in or for a forced tier; the direct loader (JSON then the PNG next to it, `createImageBitmap`, never
  `Assets.load`; counted while kept, closed when released; loads again when asked again).
