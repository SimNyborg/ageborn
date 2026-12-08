# Track RUNTIME report, art round December 2026

Brief: `docs/art-round/runtime-1.md` (job 1: the reviewer's asks on the opening bases and the aim); shared rules:
`docs/art-round/COMMON.md`. Reviewer's findings: `docs/art-round/reports/review.md`, job 1 items 2 and 3.

## State (kept current; read this first after a restart)

- Started 2026-12-08 09:00 UTC. Worktree `S/wt-runtime` (branch `runtime`, from `main-ipy06f` 05148a9).
  `S` = `/tmp/claude-0/s/448263306536/scratchpad`. Scratch and evidence: `S/runtime/` (not committed).
- Milestones: S1-a (opening bases: bound the empty slot), S2-b (opening bases: load the bases first), the aim (S2).
- Done: S1-a (abee586), S2-b (ac3152f), the aim (c0cd3cb), each with its unit tests.
- 10:20 UTC, work in progress (committed for durability, not yet checked): the refinements after the first browser
  runs (S1-a's bound counted from the view's first frame; S2-b's base PNG fetched with its JSON, the opening gate's bound
  2.5 s; the aim's recovery and death easing back an against-way lean). Browser runs of them: aim probes done (tag s3,
  `S/runtime/frames/*_s3/aim.json`: acceptance met but for 5 death frames, see the aim section); S2-b runs (after2,
  `S/runtime/fix2/*after2*/summary.json`, log `S/runtime/logs/final-batch.log`) running under the quiet lock.
- Next: the S2-b numbers into this report; merge main-ipy06f, the visuals, render and integrity suites, typecheck, lint;
  milestone commit and message; then the e2e specs under the e2e lock (`S/runtime/bin/run-e2e.sh` through
  `S/runtime/bin/e2e_lock.sh`) and the full unit suite.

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

## The aim (S2): lean into the shot on the aimed frames, stand up on the base pose, one clip per hovering target

- **The lean** (`src/visuals/adapters/atlas.ts`, the view's update; `atlasAim.ts`): an aimed variant (`_up45`,
  `_up70`, `_down`) leans either way on its own aimed frames, through its release while its weapon is up, so the shot
  leaves along the drawn weapon; it leans only its own way (`aimedLean`, as since 97eb915) on its base clip's frames and
  between shots. Which frames are the base clip's is read from the sheet, not guessed: the pipeline reuses the base
  clip's frame where an aimed frame's weight is 0 (`aimed.py`), so the variant's texture at that step *is* the base
  clip's (`aimedFrame`; the Rifleman's `BaaaaaaaBB`, the Ion Ranger's `BaaaaaaaB`, the Rail Gunner's B `aaaaaaaaB`).
  The two-way window ends `AIMED_LEAN_RETURN_MS` (140 ms; 190 under Reduce motion) before the base clip's first frame
  after the release (or the clip's end), the time the spring takes to stand up from any lean (`aimedLeanEnd`), so the
  base pose never shows leaned the other way; `holdOwnWay` bounds what a recovery too short for that would leave over
  on those trailing frames (no real sheet needs it: the direct shooters' recoveries leave 176-300 ms). A lean against
  the clip's way turns at most `LEAN_MAX_RATE_DEG_S` (170 deg/s, 5.7 degrees a 30 fps frame): it only eases the Ion
  Ranger's swing from attack_b leaned 14 up into up45 leaned 14 down (8.6 degrees a frame without). Leans that go the
  clip's own way (down-aimed flyers at steep lines, every base clip, ground-only shooters) take exactly the old path.
- **The clip** (`pickAimedClip`): chosen by its two-way reach again (drawn angle plus or minus the lean), with the
  last shot's level kept within `AIMED_SLACK_DEG`, so a hovering target keeps one clip.
- Unit tests (`src/visuals/test/aimedClips.test.ts`; the review's dip runs rebuilt with the Rifleman's and the Ion
  Ranger's own clip timings, drawn angles, release points and base-pose frames, a flyer 190 lu ahead and 130 up, shots
  every second, the battle view's per-frame lean at 30 fps): before (main-ipy06f) the Rifleman alternates the base
  clip and up45 and misses by 23.3 degrees, the Ion Ranger by 26.6; after, the Rifleman plays up45 on every shot (A and
  B), misses 0.8-3.5 degrees at the release (0.8-3.6 at the review's sample, the release step's last), leans 14 down at
  the release and never under 0 on the 88 base-pose frames; the Ion Ranger misses 6.3 on its up45 shots, never under 0
  on base-pose frames; the largest lean step is 5.7 (Rifleman) and 6.0 (Ion: its unchanged attack_b lean-in with the
  counter-lean, the same as before).
