# Track RUNTIME report, art round December 2026

Brief: `docs/art-round/runtime-1.md` (job 1: the reviewer's asks on the opening bases and the aim); shared rules:
`docs/art-round/COMMON.md`. Reviewer's findings: `docs/art-round/reports/review.md`, job 1 items 2 and 3.

## State (kept current; read this first after a restart)

- **Job 4** (brief `docs/art-round/runtime-4.md`: the countdown after the view's first drawn frames, the battle's heavy
  first seconds, the HUD deck cards at 667 x 375) started 2026-12-08 20:17 UTC by a new RUNTIME agent, on `runtime` =
  `main-ipy06f` 04f278c; done 22:47 UTC. Scratch `S/runtime/j4/`. Section "Job 4" at the end holds its state.
- **Job 3** (brief `docs/art-round/runtime-3.md`: Pause works during the art wait, a fast Restart, the boot spec)
  started 2026-12-08 17:05 UTC by a new RUNTIME agent, on `runtime` = `main-ipy06f` e365c9f. Scratch `S/runtime/j3/`.
  Section "Job 3" at the end holds the state of the work.
- **Job 2** (brief `docs/art-round/runtime-2.md`: S2-1, no stand-in flash at a slow opening, and three nits) started
  2026-12-08 13:53 UTC by a new RUNTIME agent, on `runtime` = `main-ipy06f` 2097dbd. Scratch `S/runtime/j2/` (`bin/`:
  `fix3.mjs` = the reviewer's `fix2c.mjs` plus the base sheet's loader stages, resource timings and long frames on the
  page's clock; `timeline.py` one run's timeline; `serve.sh` preview servers on 8173-8175 by exact PID; `qrun.sh` waits
  for no capture, quiet or e2e lock, then `quiet.sh`; `run-*.sh` the batches; `fix/` the runs; `logs/`). Builds:
  `S/runtime/j2/dist-head` (2097dbd, before). Section "Job 2" below holds the state of the work.
- Job 1 (done, below): started 2026-12-08 09:00 UTC. Worktree `S/wt-runtime` (branch `runtime`, from `main-ipy06f` 05148a9).
  `S` = `/tmp/claude-0/s/448263306536/scratchpad`. Scratch and evidence: `S/runtime/` (not committed).
- Milestones: S1-a (opening bases: bound the empty slot), S2-b (opening bases: load the bases first), the aim (S2).
- Commits: abee586 (S1-a), ac3152f (S2-b), c0cd3cb (the aim), 057facd and cbfd24e (work in progress), d8739c2 (the
  measured milestone: merge this one), then this report's last numbers.
- 11:25 UTC: job 1 done. All three measured and accepted (numbers below). Checks on d8739c2: render, visuals and
  integrity suites (91 files, 4376 tests) and the full unit suite (349 files, 8368 tests) pass; typecheck and lint
  clean; e2e under the e2e lock (memory, onboarding, modes, live, flows, boot, forts; production build of the branch,
  Chromium): 36 passed; the memory spec's wars peak at 435-458 MB, no base, turret or unit stand-in.
- Open: the cards' portraits on a slow link (a one-line change in `atlasPortrait.ts`, asked of the orchestrator at
  10:58, not answered); the Rifleman's 5 death frames in `dipstats.py` (explained in the aim section).
- Evidence: opening runs `S/runtime/fix2/*/summary.json` (+ `responses.json`, `samples.json`, `shot_*.jpg`; tables by
  `S/runtime/bin/s2b_table.py`, `s2b_kinds.py`), aim runs `S/runtime/frames/*_s3/aim.json` (numbers by
  `S/runtime/bin/aim_report.py`, `stepinfo.py`, `aim_compare.py`), boards `S/runtime/boards/`, logs `S/runtime/logs/`.

## S1-a: bound the empty base slot

- `src/render/battleView.ts`: `OPENING_BASE_WAIT_MS` = 1500. A base still waiting unseen for its opening sheet 1.5 s
  after the battle view's first frame (the battle screen being up) is drawn by its stand-in, fading in on its slot
  over `BASE_SWAP_FADE_MS`, as live drew it; when the sheet lands its base goes under the stand-in, which fades out
  (the cross-fade live had). A sheet in before the bound keeps the clean fade-in (no stand-in ever). A sheet landing
  while the stand-in is still fading in takes the fade over at the same alpha (no flash of the half-faded stand-in,
  no pop). The timer is cleared when the view goes.
- Counted from the first frame, not from the view's making (abee586 counted from the making): under CPU 4x a battle's
  set-up holds the page about 1.2 s after the view is made (view made at 1.2-1.3 s from the ask, first frame at
  2.4-2.6 s), so a bound from the making would show the stand-ins on the very first frame.
- Tests (`src/render/test/matchArt.test.ts`, fail before, pass after): the bound (nothing at 1,499 ms after the first
  frame, both stand-ins at 1,500 ms, fading in on the placeholders' slots, then the sheet's bases under them and the
  stand-ins fading out); a fast sheet never makes a stand-in, a view gone before the bound draws nothing, the fade
  hand-over; a battle opens its match (`beginMatch`) before it asks for any art, then its bases' sheets before the decks,
  turrets and damage bundles.
- In the browser runs (S2-b below) no stand-in was needed on the slow link: the bases were drawn on the battle
  view's first frames. In one fast run of six, on a loaded machine, the bound passed while the base was being made;
  the stand-ins were made and replaced before the next sample.

## S2-b: the opening bases load first

- **Order** (`src/visuals/provider.ts` `beginMatch` / `openingBasesFirst`, `adapters/worldAtlas.ts` `LoadGate`): a
  match's opening (the battle view's constructor and VS's `prefetchMatch` both call `beginMatch` first) starts the
  opening ages' plain base sheets that are not in yet, ahead of everything else, and the provider's opening gate holds
  every load asked for after them until they are in, at most `OPENING_BASES_FIRST_MS` (2.5 s): the decks' unit sheets
  and their extras (`AtlasAdapter.loadFile`), the turret, fort and next age's base sheets (`WorldAtlas.ensure`), and
  the damage bundles (`damageBundleReady`). Loads already on the way are not touched; a fast base lets the rest go
  almost at once; a lost one holds nothing up past the bound. (The bound was 1 s in ac3152f: under CPU 4x the set-up
  holds the page past it, so it ran out before the base's requests had even gone out; the base PNG then took 3.4-5.6 s.)
- **Outside Pixi's newest-first worker queue** (`worldAtlas.ts` `loadDirect`): the age world sheets (bases, turrets,
  forts) fetch their JSON and PNG on the main thread and decode the PNG with `createImageBitmap`, as Pixi's image
  workers do (same `ImageSource` settings and labels). Pixi's `WorkerManager._next` pops the newest request, so the
  base PNG asked for first was served last. The PNG goes out with the JSON (`x.json` and `x.png`; an image named
  otherwise is fetched once the JSON is read, the early one aborted, and closed if it was decoded all the same). The
  decoded copy counts in the memory hook as Pixi's cache counted it (`trackSource`); a released sheet disposes of its
  textures and closes its bitmap (`WorldSheet.dispose`); the page going away still closes them (`releaseDecoded`).
  Base skin models and decoration props keep the menus' shared loader.
- Unchanged: the art wait's give-up (`ART_WAIT_MS`), what is loaded and kept (the memory budget), the sim.
- Tests (`src/visuals/test/openingBases.test.ts`): the gate (held until the first loads settle or the bound, a failure
  releases it); a first world sheet starts at once while the others wait; a lease's unit file waits for the gate; the
  provider's opening asks only for the base until it lands, then the decks, turret, fort, next age's base and damage
  bundle (before: all of them at once), VS's warm-up alike, at most `OPENING_BASES_FIRST_MS` for a base that never
  lands, nothing held when the bases are in or for a forced tier; the direct loader (JSON and PNG at once,
  `createImageBitmap`, never `Assets.load`; counted while kept, closed when released; an image named otherwise, decoded
  before it is found unwanted, is closed; a failing JSON).

### Measured (the reviewer's method)

`S/runtime/bin/fix2.mjs` (the reviewer's `fix2.mjs`, plus request ask, answer and finish times): production builds
served by `vite preview`, a fresh context per run, CDP CPU 4x, 1.6 Mbps down / 150 ms RTT (and 12 Mbps / 40 ms), phone
844 x 390 at DPR 2, `quickBattle` after the boot settles; times in seconds from the battle's ask. Before = main-ipy06f
(05148a9); after = this branch's loader as committed (runs tagged after2-after5 in `S/runtime/fix2`, see the note
below). "Cards" = the HUD cards' portraits: a card draws its still once the still and its team layer are both in.

| Build | Opening, link | Runs | Base PNG done | Bases drawn | Stand-ins | Backdrop layers done | Cards: stills / team layers | Countdown "3" / clock |
|---|---|---|---|---|---|---|---|---|
| before | Medieval, 1.6 Mbps | 2 | 3.61; not in 25 s | 4.27; stand-ins at 18.37 | 0; 2 | 6.0-6.1 | 4.3-4.6 / 6.5-6.6 | 15.39-15.44 / 18.17-18.37 |
| before | Modern, 1.6 Mbps | 1 | not in 25 s | stand-ins at 18.30 | 2 | 5.8 | 4.6 / 6.5 | 15.38 / 18.30 |
| before | Medieval, 12 Mbps | 3 | 1.93-2.19 | 2.54-2.99 | 0 | 2.0-2.2 | 1.3-1.6 / 1.5-2.0 | 5.42-5.92 / 8.34-8.75 |
| after | Medieval, 1.6 Mbps | 17 | **1.46-1.63** (17 of 17 under 2 s) | 2.47-2.79 | 0 | 8.6-9.0 | 6.9-7.4 / 10.1-11.2 | 15.33-15.44 / 17.96-18.34 |
| after | Modern, 1.6 Mbps | 15 | **1.44-1.83** (15 of 15 under 2 s) | 2.37-3.00 | 0 | 8.4-8.9 | 7.0-7.4 / 10.1-11.1 | 15.33-15.54 / 18.05-18.50 |
| after | Medieval, 12 Mbps | 6 | 1.26-1.89 | 2.37-3.08 (fade-in) | made in 1 run, never on screen | 1.5-2.2 | 1.2-1.8 / 1.4-2.1 | 5.99-6.87 / 8.64-9.62 |

- **Acceptance met**: the base PNG lands in under 2 s in every slow run, Medieval and Modern (32 of 32), and both
  bases fade in at 2.4-3.0 s, with the first frames the battle view draws (its set-up holds the page until then); no
  slow run made a stand-in. Before, the base PNG came at 3.6 s in one run and not within 25 s in two, whose stand-ins
  drew only at the art wait's end (18.3 s). The art wait gives up as before (countdown 15.3-15.5 s, clock 18.0-18.5 s).
  Memory: the same sheets are loaded and kept; the decoded copies are counted (`trackSource`).
- **Fast link**: the fade-in is kept (bases drawn at 2.4-3.1 s). The countdown starts about 0.5 s later than before
  (5.99-6.87 s against 5.42-5.92): the decks' sheets start once the bases are in instead of at the ask. Under a heavily
  loaded main thread the S1-a bound can pass while the base is being made; the stand-ins were then made and replaced
  before the next sample (one run of six).
- **Side effect on the slow link, not fixed**: the held-back loads go out together when the gate opens (about 2.1 s),
  as main-thread fetches, and the browser serves fetches ahead of the image elements the battle screen asked for
  meanwhile (its backdrop layers, the cards' portraits). So the backdrop layers land at 8.4-9.0 s instead of 5.8-6.1,
  and the cards draw their stills at 10.1-11.2 s instead of 6.5-6.6 (a card's team layer is only asked once its still
  is in). All of it lands before the countdown, while the art wait holds the battle. Tried and dropped (after6, 10
  slow and 4 fast runs): the held-back world sheets' PNGs as plain image elements brought the backdrop back to
  5.2-6.9 s but put the cards' team layers behind them (9.7-12.8 s), and the fast link got worse (stand-ins on screen
  in 2 of 4 runs, countdown 6.3-7.9 s), so the committed loader keeps the fetches. A follow-up outside my files would
  fix the cards: `atlasPortrait.ts` asking for a still and its team layer at once (asked of the orchestrator, 10:58).
- **Note on the runs**: a preview server started at 10:18 kept port 8173 (my script stored the PID of the subshell,
  not of the server), so the runs tagged after3, after4 and after5 measured the same build as after2; they count as
  after runs above. The servers now start with `exec` and every batch checks that the port serves its own build;
  after6 is the only variant measured on its own build.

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
- **Cuts and deaths while leaned against the clip's way** (after the first probe runs: 96 base-pose frames under 0 in
  the Rifleman's run): a hit pose or a walk-on no longer cuts an aimed shot's recovery while its lean still goes
  against the clip's way by more than a degree (`leaningAgainst`), so the base pose that follows is never drawn leaned
  down; the sim's next attack, a stun or a death still take over at once. A death keeps the lean in the fall as before,
  except one against the last aimed clip's way, which eases back at the capped rate (it froze through the whole fall).
- **The clip** (`pickAimedClip`): chosen by its two-way reach again (drawn angle plus or minus the lean), with the
  last shot's level kept within `AIMED_SLACK_DEG`, so a hovering target keeps one clip.
- Unit tests (`src/visuals/test/aimedClips.test.ts`; the review's dip runs rebuilt with the Rifleman's and the Ion
  Ranger's own clip timings, drawn angles, release points and base-pose frames, a flyer 190 lu ahead and 130 up, shots
  every second, the battle view's per-frame lean at 30 fps): before (main-ipy06f) the Rifleman alternates the base
  clip and up45 and misses by 23.3 degrees, the Ion Ranger by 26.6; after, the Rifleman plays up45 on every shot,
  misses 0.8-3.5 degrees at the release, never under 0 on the base-pose frames, also with the sim's long wind-up and a
  blow just after each release; a Rifleman killed leaning 10+ degrees into an up-aimed shot is upright within 150 ms
  of its death; the Ion Ranger misses 6.3 on its up45 shots; the largest lean step is 5.7 (Rifleman) and 6.0 (Ion:
  its unchanged attack_b lean-in, the same as before).

### Measured on the reviewer's probe runs

The reviewer's tools on the reviewer's scenarios (`S/runtime/bin/rcap.mjs`, `scen-aim.json` = the review's `dip_*`,
`aimgs_*` and `down_*` runs, the probe page uncommitted in the worktree during the runs only), 30 fps, numbers by
`dipstats.py` and `shotlines.py` (`S/runtime/bin/aim_report.py`, `stepinfo.py`, `aim_compare.py`). Logs:
`S/runtime/frames/*_s3/aim.json` (after), `S/review/frames/*_{before,after}` (the reviewer's 9183c2c and 97eb915).
Boards (after only; the reviewer's raw frames are gone): `S/runtime/boards/aim_rifle_shot1_after.png` (a shot leaned
into, upright from the base-pose frames), `aim_rifle_shot2_death_after.png` (killed mid-lean),
`aim_ion_swing_after.png` (up45 then attack_b).

| Run | Clips, shot by shot | Miss at the release, aimed shots (deg) | Base-pose frames under 0 | Largest lean step |
|---|---|---|---|---|
| dip_rifle | up45 x4 (A, B, A, B) | 1.0, 0.4, 5.6 | 0 of 21 (idle, aimed first/last); see the death below | 5.5 |
| aimgs_rifle | up45 x4 | 1.0, 0.4, 5.6 | 0 of 21; the death below | 5.5 |
| dip_rail | up45 x3 (B, A, B) | 4.5, 1.5 (third: target gone) | 0 of 135 (walk, idle, aimed first/last) | 5.5 |
| dip_ion | c_up45, up45 x3, attack_b x3 | 0.8, 4.4, 4.4, 3.7 | 0 of 30 (hit, idle, aimed first/last) | 6.0 |
| aimgs_ion | c_up45, up45 x2, attack_b | 0.8, 4.4, 4.4 | 0 of 19 | 6.0 |
| dip_pulse | c_up45, up45 x3, attack_b x3 | 2.1, 4.1, 7.3, 4.5 | 0 of 30 | 6.0 |
| down_jet, down_drone, down_fighter, dip_ground | as main-ipy06f | as main-ipy06f | as main-ipy06f | 0 of 181, 181, 181, 211 frames differ |

For comparison, the reviewer's runs: 97eb915 missed by 20.5 on average (max 25.7, Ion) with the Rifleman's level clip
alternating; 9183c2c had the dip (122 Rifleman base-pose frames under -1, 40 Ion) and a 10.4-degree step.

- **The 6.0-degree step** of the Ion Ranger and the Pulse Trooper is their attack_b's lean-in (2.9 to 8.9 in one
  frame), a base clip leaning its own way: the same frame in 97eb915's runs (5.999 both).
- **The Rifleman's death**: `dipstats.py` counts every frame that is not an aimed clip's interior as a base-pose frame,
  the die clip's too, and reports 5 frames under -1 (167 ms) in dip_rifle and aimgs_rifle: the Rifleman is killed
  during its up45 wind-up while leaning 13.9 down into the shot, the killing blow's hitstop holds 2 frames, then the
  lean eases upright at 2.2, 5.5, 4.0 and 1.8 degrees a frame (above -1 167 ms after the blow; c0cd3cb froze it for the
  whole 88-frame fall). Zero frames would take a 14-degree snap inside the hitstop, against the 6-degree step bound,
  so I kept the ease. No base-pose frame as the brief names them (an aimed clip's first and last frame, the gap
  between shots) is under 0 in any run.
- **Ion Ranger and Pulse Trooper**: their attack_b has no aimed variant, so the sim's alternation of attack and
  attack_b shows up45 leaned 14 down, then attack_b leaned 14 up: a 28-degree swing between shots (as in 9183c2c,
  where it stepped 10.4 degrees a frame), now eased at 5.7-6.0 degrees a frame. 97eb915 had half that swing because
  its up45 never leaned down, at the cost of missing by 20-26 degrees. Ending the swing takes an up45 attack_b (art)
  or a variant choice that prefers the aimed clip when the target is high (render, not mine); not in this job.
- **Nit, the haze interim: not done.** With the bases first, the bases fade in with the battle view's first frames in every
  slow run measured, and a stand-in covers any longer wait after 1.5 s; a haze shown for a few frames would read as a
  flicker.

## Job 2: no stand-in flash at a slow opening (S2-1), and the opening's nits

Brief: `docs/art-round/runtime-2.md`; the reviewer's finding: `docs/art-round/reports/review.md`, job 3 item 1 (S2-1 and
nits 1, 2 and 4; nit 3, the Ion Ranger's and Pulse Trooper's attack_b, is art and not mine).

### State

- 17:05 UTC: **job 2 done.** S2-1 done and measured (46f21dd: the bound run by the view's frames); nits 1 and 3 done
  and measured (e25b5ca), nit 2 measured and dropped; the stress batch, the forced runs on the frame build, the unit
  suites and the e2e specs run (below). One e2e step fails on the head build as well (boot.spec, below): reported to the
  orchestrator, not job 2's.
- Evidence: runs `S/runtime/j2/fix/<format>_<vp>_<build>[_shots|_cast]_<name>/` (`summary.json`, `samples.json`,
  `ld.json` the loader stages and resource timings, `loaf.json` long frames, `cast/` screencast frames); tables by
  `S/runtime/j2/bin/table.py`, `accept.py`, `timeline.py` (run with `.venv-blender/bin/python -I` for the casts); boards
  `S/runtime/j2/boards/`; logs `S/runtime/j2/logs/`.

### S2-1: the two changes

- **The bound counts from the battle screen on screen** (`src/render/battleView.ts`, `OPENING_SCREEN_FRAMES` = 2): the
  view's first frame is drawn while the page still shows the screen before, and reaches the screen about half a second
  later (the GPU side: no main-thread task runs in that gap); the bound starts at the view's second frame, which can only
  begin once the first is on screen. Measured in 7 screencast runs (5 mine, head and S2-1, phone and desktop; 3 of the
  reviewer's): the second frame comes 0.01-0.07 s after the first painted frame of the battle screen (the first frame
  0.49-0.85 s before it). A live match's catch-up step is not counted as a frame.
- **The stand-in only for a sheet still on the network** (`openingBound`, `OPENING_BASE_BUILD_WAIT_MS` = 1000): at the
  bound, a pending base whose sheet's bytes are all in waits up to 1 s more for its base (decoded, parsed and made on a
  busy main thread); one still on the network shows its stand-in at the bound, as before. The provider tells which
  (`baseSheetArrived`, duck-typed): `WorldAtlas.bytesIn` is true once the sheet's JSON is read and its image's body is
  in (`loadDirect`'s `arrived` hook, before the decode), or once it is loaded.
- **The view's frames run the wait, not a timer** (`openingFrame`, after the first measurements): in the forced runs the
  bound's timer task ran 0.16 s late behind the loads the opening gate had just let go, and the stand-in it made waited
  for the next frame (0.2 s more): the empty slot was on screen 1.74-1.85 s. A frame past the bound makes the stand-in
  and draws it at once. For the reviewer's sampler: `pendingWait` and `pendingTimer` are gone; the wait's state is
  `openingPhase` (`screen`, `bound`, `build`, then null) and `openingAt` (the page's clock when the bound started).
- Tests (fail before, pass after): `src/render/test/matchArt.test.ts` (the bound from the frame after the first, a
  catch-up step not counted; bytes in at the bound: no stand-in for up to 1 s more, the base made inside that is the
  clean fade-in, one not made by then fades its stand-in in; bytes still on the network at the bound: the stand-in then,
  as before; each side by its own sheet; the wait run by the frames on the page's clock), `src/visuals/test/
  openingBases.test.ts` (`bytesIn` and `arrival` through a sheet's load: the image's body alone or the JSON alone is not
  enough, a sheet naming another image counts that image's body, a failed image never counts; the provider's
  `baseSheetArrived`, false with a forced tier).

### S2-1 measured

The reviewer's runs (`S/review/j3/bin/run-a.sh`, `run-a3.sh`) on my copy of their tools (`fix3.mjs` = `fix2c.mjs` plus
the page-side loader stages): production builds by `vite preview`, a fresh context per run, CDP CPU 4x, phone 844 x 390
and desktop 1280 x 720 at DPR 2, the slow link 1.6 Mbps / 150 ms (and 12 Mbps / 40 ms); times in s from the battle's
ask. Head = `runtime` before job 2 (2097dbd, `dist-head`), S2-1 = db08b01 (`dist-s21`, the timer version; the frame
version `dist-s21f` follows in batch S). Batches D1 (14:30) and A (14:35-14:53, head and S2-1 alternating), the machine
quiet (no Blender, no capture). "Empty" = the slot empty on screen: from the battle screen on screen (the second frame)
to both slots drawing something.

| Build, runs | Base PNG done | Battle on screen | Stand-in flash | Base drawn | Empty slot on screen |
|---|---|---|---|---|---|
| head, phone Medieval, 9 (D1 c1, d1; A 7) | 1.69-1.80 | 1.27-1.41 | 1 of 9 (d1: 2.34 to 2.84) | 2.33-2.84 | 0.99-1.10 |
| S2-1, phone Medieval, 11 (D1 c1, c2, d1, d2; A 7) | 1.67-1.77 | 1.18-1.47 | **0 of 11** | 2.28-2.47 | 0.95-1.16 |
| head, desktop Medieval, 3 (D1 dc1; A a1, a2) | 1.84-1.89 | 1.27-1.42 | 3 of 3 (2.37-2.62 to 3.39-3.50) | 3.39-3.50 | 1.15-1.20 |
| S2-1, desktop Medieval, 3 | 1.85-1.90 | 1.26-1.63 | **0 of 3** | 2.85-3.02 | 1.44-1.64 |
| S2-1, phone Modern, 3 | 1.55-1.58 | 1.32-1.46 | 0 of 3 | 2.25-2.29 | 0.83-0.93 |
| S2-1, phone Medieval, fast link, 3 | 1.60-1.66 | 1.42-1.50 | 0 of 3 (fade-in) | 2.33-2.53 | 0.86-1.03 |

- **Acceptance, no stand-in in any run whose base PNG is in within 2.5 s of the ask:** met on the S2-1 build, 0 of 14
  slow-link Medieval runs (11 phone, 3 desktop), every PNG in at 1.67-1.90 s. The head build flashed in 4 of 12 (the
  3 desktop runs and 1 phone run; the quiet machine of batch A made the phone race rare, so batch S repeats it at CPU 6x).
  Board: `S/runtime/j2/boards/s21_desktop_head_vs_s21.jpg` (screencast frames of the base slot, desktop: head empty,
  then the stand-in keep from 2.8 to 3.2 s, then the new Keep; S2-1 empty, then the Keep fading in at 3.2 s).
- **Being built:** the base's bytes are in at 1.6-1.9 s and the base is drawn 0.6-1.2 s later (the decode alone took
  0.25-1.15 s on the page, the parse and the base another 0.3 s): on the desktop that is past the 1.5 s bound in all 3
  runs, inside the build wait. The empty slot on screen is at most 1.64 s (target: at most about 2.5 s while built).
- **The forced runs** (the PNG held 6 s on the slow link and 4 s on the fast one, or blocked; timer version): as
  before, the stand-ins at the bound, the sheet's bases cross-fading over them when it lands (held 6 s: PNG 8.14, bases
  8.49, stand-ins gone 8.63; held 4 s: 4.96, 5.67, 5.88), a blocked PNG's stand-in at its failure (1.76). The stand-ins
  came 1.74 and 1.85 s after the battle screen was on screen, past the 1.5 s target by the late timer (above): the
  frame version is measured again in batch S.
- Unchanged: the countdown and the clock (slow link: the art wait gives up, countdown at 15.30-15.47 and clock at
  17.68-18.14, head 15.31-15.48 and 17.79-18.05; fast link 6.28-6.55 and 8.84-9.17), the cards (all four at 7.86-8.05 s on the slow link) and
  the backdrop layers (9.25-9.62 s): the nits below.

### S2-1 again, under stress and on the frame build

Batch S (15:29-15:43, quiet): head against the frame build (`dist-s21f` = 46f21dd), alternating. The phone at CPU 6x
does not make the race likelier (head 0 of 5 too: its first frame comes later as well), the desktop does:

| Build, runs | Base PNG done | Stand-in flash | Base drawn | Empty slot on screen |
|---|---|---|---|---|
| head, desktop, 3 | 1.69-1.86 | 3 of 3 (2.43-2.49 to 3.16-3.23) | 3.16-3.23 | 1.10-1.29 |
| S2-1 frames, desktop, 3 | 1.69-1.89 | **0 of 3** | 2.75-2.87 | 1.50-1.58 |
| head, phone CPU 6x, 5 | 1.73-1.83 | 0 of 5 | 2.57-2.72 | 1.01-1.16 |
| S2-1 frames, phone CPU 6x, 5 / CPU 4x, 2 | 1.69-1.82 | **0 of 7** | 2.27-2.77 | 0.92-1.12 |

**All slow-link Medieval runs whose base PNG was in within 2.5 s of the ask (every one here: 1.67-2.35 s), every S2-1
build (timer, frames, with the nits): 0 stand-ins in 36 runs (30 phone, 6 desktop). Head: 7 of 20 (6 of 6 desktop, 1 of
14 phone).**

The forced runs on the frame build (the PNG held 6 s on the slow link and 4 s on the fast one, blocked, and a held run
with a screencast): as before, the stand-ins after the bound and the sheet's bases cross-fading over them when it lands
(held 6 s: stand-ins 2.88, PNG 8.04, bases 8.38, stand-ins gone 8.52; held 4 s: 2.86, 4.78, 5.45, 5.65), a blocked PNG's
stand-in at its failure (1.58). The stand-ins are made and start fading in **1.61-1.66 s after the battle screen is on
screen** (the bound, then the frame it passes in: 0.1-0.24 s apart while the opening's loads run; the timer version
1.74-1.85). In the screencast run they reach the screen 0.25 s later still (battle screen painted 1.19 s, the stand-in
faint at 3.12, whole at 3.39: `S/runtime/j2/boards/s21f_phone_hold6_standin_fine.jpg`): on this CPU-4x SwiftShader
profile a newly made view's first frames take that long, as before. The bound cannot come earlier without breaking the
main acceptance: a 1.2 s bound would pass before a PNG in at 2.4-2.5 s of the ask had been read.

### The nits

Batch N (15:00-15:07, the machine quiet): S2-1 alone (`dist-s21`) against S2-1 with nits 1 and 3 (`dist-n13`) and with
nits 1, 2 and 3 (`dist-n123`), alternating; slow link phone Medieval x4 each, fast link x3 each of n13 and n123, and the
War Path's VS flow (the reviewer's `vsrun.mjs`: a save past Stone and Bronze, Medieval L1 through Play and VS, the
throttle from the tap) on s21 and n13.

| Build | Slow link: HUD cards, all four drawn | Backdrop layers in | Base PNG (page) / base drawn | Stand-ins | Fast link: countdown "3" / base drawn |
|---|---|---|---|---|---|
| S2-1 (s21) | 7.86-8.03 (live 7.7-8.6) | 9.40-9.54 (live 6.0-6.7) | 1.63-1.65 / 2.44-2.54 | 0 of 4 | 6.28-6.55 / 2.33-2.53 (batch A) |
| + nits 1, 3 (n13) | **3.88-3.95** | **4.92-5.02** | 1.63-1.66 / 2.31-3.03 | 0 of 4 | 6.19-6.45 / 2.23-2.48 |
| + nit 2 (n123) | 3.90-4.00 | 4.94-5.02 | 1.62-1.66 / 2.42-3.01 | 0 of 4 | 5.82-6.31 / 2.60-2.85 |

War Path VS flow (Medieval L1, slow link): the HUD cards drawn at **9.78 s, the battle view's first frame** (n13), against
26.84 / 28.37 s, first / all (s21; the reviewer measured 27.35 / 29.23 on a8ec763 and 28.28 / 29.04 live). The
countdown and clock as before (24.08 / 26.48 against 23.76 / 26.25).

- **Why they waited.** The opening scene's four layer images (asked at 1.45 s) and the HUD's card stills (1.22 s) were
  asked before the decks' sheets went out (2.28 s, when the opening gate opened), but as image elements they go out at
  low priority: the browser queued them behind the decks' high-priority fetches (the scene's layers landed at 7.8-9.4 s,
  the stills at 2.0-7.8 s; in the War Path flow the stills, asked when the battle opened at 10.35 s, came in at
  26.7-29.2 s behind the decks VS had started).
- **Nit 1, done** (`src/visuals/backdrops/sceneFiles.ts`): a scene image is asked for at `fetchPriority` high, as the
  fetches beside it are (the lane's layers and ground, VS's and Customize's stills; what the screen shows next). The
  layers now land in about 5 s, before live's 6.0-6.7.
- **Nit 3, done** (`src/visuals/adapters/atlasPortrait.ts`, `src/visuals/provider.ts`, and the orchestrator-approved
  diff in `src/app/metaUi.ts` and its test): the card stills are asked for at high priority too (the Quick Battle's
  cards come at 3.9 s instead of 7.9-8.0), and VS's warm-up (`prefetchMatch`) takes the HUD's cards (`cards`: your
  units in the opening age, from `warmMatchArt`) and loads their stills through the opening gate, right after the bases
  and ahead of the decks' sheets (`warmCardStills`, `warmStillPortrait`): in the run they were asked at 1.09 s of VS and
  in by 2.64 s, and the battle's HUD drew its cards from them on its first frame. Only the player's cards: both decks'
  stills would overflow the stills cache (24) and evict the player's own.
- **Nit 2, not done.** Opening the gate once the bases' bytes are in (instead of parsed) moved the fast link's countdown
  about 0.25 s earlier (5.82-6.31 against 6.19-6.45), but the decks' loads then compete with the base's decode, parse and
  making on the phone's main thread: the base faded in 0.3-0.4 s later on the fast link (2.60-2.85 against 2.23-2.48),
  which is what S2-1 is about; the reviewer had called the countdown fine as it is. Dropped, with the `arrival` API it
  needed.
- Tests (fail before, pass after): `src/visuals/test/openingBases.test.ts` (nit 1: a scene image at high priority; nit
  3: VS asks for the HUD cards' stills right after the bases, ahead of the decks' sheets, at high priority, the foe's
  cards not), `src/app/test/metaUi.test.ts` (the warm-up passes your units in the opening age as `cards`).

### Checks

- Unit tests, on 51ef90a (the nits, merged with `main-ipy06f` 3ebbf1e): render, visuals and integrity suites 91 files,
  4383 tests pass (on the S2-1 tree); the full suite 349 files, 8373 tests pass, but for `src/sim/test/perf.test.ts`
  timing out at a load average of 18 (two Blender renders and a capture batch beside it), which passes alone. Typecheck
  and lint clean.
- e2e, under the e2e lock (`S/runtime/j2/bin/run-e2e.sh`: a production build of 51ef90a's tree previewed on 8173,
  Chromium at `/opt/pw-browsers/chromium`, 2 workers): memory, onboarding, modes, live, flows, boot and forts specs,
  35 of 36 pass; the memory spec's wars peak at 435-464 MB (job 1: 435-458), no unit, turret or base stand-in. The one
  failure, boot.spec "the Quick Battle dev route starts a Short War vs an AI-labeled General", fails the same way on
  the head build before job 2 (2097dbd: 4 of 4 runs, and 4 of 4 on this branch; job 1's run at d8739c2 passed it):
  after Restart the test clicks Pause 0.9 s later, while the restarted battle still waits for its decks' unit sheets
  (the old battle's hold let them go; the art wait took about 2 s in `S/runtime/j2/bin/restartprobe.mjs`,
  `logs/restartprobe-head.json`), and the session ignores a pause before it runs, so `quit` never shows. A race in the
  test step (or a Pause that does nothing during the art wait), outside RUNTIME's files: for the orchestrator.

## Job 3: Pause works during the art wait, a fast Restart, the boot spec

Brief: `docs/art-round/runtime-3.md`. Scratch and evidence: `S/runtime/j3/` (not committed).

### State

- 19:15 UTC: **job 3 done.** Item 1, Pause during the art wait: 4208d3e. Item 2, a fast Restart: the wait was the damage kit's
  bake, starved of idle time in Chromium (not the decks' sheets, not jobs 1-2); fixed in 90ad99a (a shared file, the
  diff approved by the orchestrator); with it a Restart's art is in 0.11-0.27 s instead of 2.1-2.4 s, and VS lasts
  3.7-3.9 s instead of its 8 s bound. The approved follow-up, VS warming the opening age's damage bundle: b753eb2 (the
  battle after VS opens with no art wait); 2045ead fixes a test it touched. Item 3: boot.spec's Quick Battle route 4 of
  4 and the six specs 30 of 30, on 5fe458d and again on the last build (ab5cec0); WebKit is not installed here.
- Commits: 4208d3e, 90ad99a, 5fe458d (a test bound), b753eb2, 2045ead; reports 12daa0f, c3bb202, ef283db, 3928c37
  and this one.
- Checks on 2045ead: the integrity, visuals, render and app suites 126 files, 4713 tests pass; the full suite on
  b753eb2 349 of 350 files (8391 tests), the one failure the lazyArt test 2045ead fixes; typecheck and lint clean.
- Evidence (not committed): `S/runtime/j3/` = `bin/` (the tools: `restart.mjs`, `kitprobe.mjs`, `frames.mjs`,
  `vsprobe.mjs`, `shots.mjs`, `table.py`, the `run-*.sh` batches and the lock wrappers), `runs/` (batch R), `frames/`
  (F), `vs/` (V, V2), `shots/` (the screenshots), `logs/`.

### 1. Pause works during the art wait

The finding was a dead button: while a battle waits for its decks' unit sheets (G7, up to `ART_WAIT_MS` = 15 s on a slow
link) its HUD is up, and the session ignored a pause before it ran (`BattleSessionImpl.pause` only paused a `running`
session). The HUD even showed the Play icon ("Resume") then, as its model read every status but `running` as paused.

- **The session** (`src/app/session.ts`): a player's pause in `ready` (before the start) takes effect at once: status
  `paused` (reason `player`), so the pause menu opens. `start` honours it: the session is marked started and stays
  paused (no platform `gameplayStart` until it runs); Resume then runs it. Resume before the start goes back to `ready`,
  and the start runs it as usual. A hidden tab or a system pause before the start changes nothing (`start` already
  pauses a battle that starts hidden). The state machine: `ready` ⇄ `paused` before the start, then `ready`/`paused` →
  `running` ⇄ `paused` → `ended` → `disposed`, with one `started` flag; nothing else changed (ticks, commands, the
  replay: a paused session runs no tick and takes no command, as before).
- **The HUD's button** reads Pause while the clock waits to start (the art wait, the countdown) and Resume once paused:
  the session's HUD model counts `ready` as not paused (it counted it as paused, so the button showed Play then).
- **The controller** (`src/app/controller.ts`): `pauseBattle` is the player's pause for the battle on screen (the HUD's
  button and P through `BattleScreen`, the back button through `MetaHost`, which did nothing before the battle ran):
  during "3-2-1" the countdown ends and the battle starts paused (as before); during the art wait the pause holds the
  start. When the art lands on a held battle it starts paused, without its countdown (Resume runs it at once, as after a
  pause during the countdown). `retreat` is the player's Retreat (the app's pause card, WP9's Pause overlay, the live
  menu): a battle that has not started (art wait or countdown) starts now, so the Retreat lands on its first tick
  instead of being dropped (it was: `issue` ignores a session that is not running).
- **Restart and Quit** from the menu during the wait work as over a running battle (they dispose the battle).
- **A live (Ranked) match** keeps its rule: no pause, ever. Before the start the player's pause (the back button; P and
  the HUD's menu button open the live menu in the HUD itself) asks for the menu (`pauseAsks`), the clock is not held,
  and the countdown runs on (`pauseBattle` skips no countdown for a live match). The live menu's Retreat before the
  start starts the match and retreats at once (it did nothing). The opponent's persona runs on the session's frames as
  before.
- Tests, fail before and pass after (12 of 12 failed on the old app code): `src/app/test/session.test.ts` (the held
  pause, the start keeping it, Resume before and after the start, the platform calls, the HUD's paused flag),
  `liveSession.test.ts` (before the start the pause asks for the menu and the match starts on time),
  `controller.test.ts` (the art lands on a held battle: started paused, no countdown; Resume during the wait: the
  countdown then; Retreat during the wait and during the countdown; Restart and Quit), `metaUi.test.ts` (WP9's Pause
  overlay opens at once during the wait, Resume closes it, its Retreat ends the battle at once), and the new
  `battleScreen.test.tsx` (the app's battle screen with the real HUD in the tiny DOM: the button reads Pause, the tap
  opens the card with Resume, Retreat, Restart and Quit, the button then reads Resume, each action works).

- **Screenshots** (`S/runtime/j3/bin/shots.mjs` by `run-shots.sh`, the capture lock, 18:47-18:49; a production build
  of 5fe458d with the decks' unit sheets held back 14 s so the art wait lasts; phone 844 x 390 and desktop 1280 x 720 at
  DPR 2; `S/runtime/j3/shots/<vp>_<name>.png`): A1 the HUD during the art wait, its button showing Pause; A2 after a
  tap, the app's pause card (Paused: Resume, Retreat, Restart, Quit) over the waiting battle, the button showing Play;
  A3 waiting again after Resume; A4 the countdown with the Pause button; B1-B3 Mode select's Quick Battle in the meta
  flow: WP9's Pause overlay during the wait (Battle time 0:00, Scouted (0), Retreat, Quit battle, Settings, Resume),
  then waiting again; C1 a Ranked match during the wait, where the back button opened the live menu ("No pause in live
  matches") and the clock was not held.
- Seen in passing, not changed (not this job's files): on the desktop, WP9's Pause overlay for a Skirmish fits four
  buttons in its 600 px card and Settings overlaps "Quit battle" (`desktop_B2_meta_wait_pause_overlay.png`); it is the
  same over a running battle (the overlay does not depend on the session's status). In C1 an Age Power tooltip covers
  the live menu's Retreat: a capture artefact (the mouse rested where Home's Battle button was; no hover on touch).

### 2. A fast Restart: the wait was the damage kit, not the decks' sheets

- **What a Restart waits for** (`S/runtime/j3/bin/restart.mjs`: a Quick Battle restarted three times the Restart
  button's way, `controller.quickBattle(format)`, sampling the controller's art wait and each piece of the view's
  `artReady`; production builds): no unit sheet is fetched again (0 unit files after each Restart: the old battle's hold
  lets go and the new view's hold leases the same sheets in the same task, which cancels their unload), the decks' hold
  settles in 0.12-0.14 s, the bases are in, the gate holds nothing. The art wait is the view's damage wait
  (`DAMAGE_BUNDLE_WAIT_MS` = 2 s) for the damage kit's bake (`bakeDamageKit`, item 40), which runs out at its bound: art
  in 2.2-2.3 s after the ask on the head build, 2.1-2.2 s on the build from before job 1 (05148a9, the same at CPU 1x).
  So the opening gate of jobs 1-2 never held a Restart, and the 2 s are older than job 1.
- **Why the kit never finishes** (`kitprobe.mjs`): the kit bakes in idle callbacks (`requestIdleCallback`, timeout
  500 ms). In Chromium a page that draws every frame has no idle time: all 50 of 50 callbacks over 30 s ran at their
  timeout, with `timeRemaining()` 0, so each baked one part (the loop's minimum), and the kit was still unbaked 30 s
  into the battle. Every battle opened meanwhile, the first and each Restart, waited out the full 2 s for it. Safari has
  no `requestIdleCallback` and already bakes 8 ms slices on a timer.
- **The fix** (`src/visuals/damage/unitDamage.ts` `whenIdle`, 90ad99a; a shared file, the exact diff approved by the
  orchestrator): a callback run at its timeout gets the same fixed slice (`KIT_SLICE_MS`, 8 ms) as the timer fallback.
  At CPU 1x the kit is then baked in one slice during the art wait (done 1.1 s after the ask, then its one upload); at
  CPU 4x 4.1-7.3 s after the ask, in the countdown (batches R and F; before: 34-41 s, during the third battle). Test:
  `src/visuals/test/damageFx.test.ts` (every callback at its timeout with no time left: before, 7 of 44 parts in 7
  callbacks; after, all 44).

#### The kit fix's cost in frames, and what a player saw (batch F; the orchestrator's two questions)

`S/runtime/j3/bin/run-f.sh` (18:03-18:11, the quiet lock): `frames.mjs`, a cold page's first Quick Battle, CPU 4x,
phone and desktop at DPR 2, 30 s from the ask; every animation frame on the page's clock, every idle callback (start,
length, timed out), the kit's last upload (`flushAll`), the parts the battle baked on the spot (a part a view asked for
that was not baked yet) and every page upload; the player's side trains a unit every 1.5 s, so the lane fights and
units take marks. Head (4208d3e, the kit unfixed) against the fix, 3 runs each, alternating. Data
`S/runtime/j3/frames/<vp>_<build>_f<n>/data.json`; tables by `table.py f`.

| Build | Viewport | Kit baked (s from the ask) | Idle callbacks in 30 s (all at their timeout): kit work | Countdown frames: p50 / max ms; frames over 2x p50 | First 5 s of the battle: p50 / max; over 2x p50 | Damage parts baked on the spot | Page uploads: by views / at `flushAll` |
|---|---|---|---|---|---|---|---|
| head | phone | not in 30 s (3 of 3) | 55-56, one part each: 53-61 ms in all | 100-117 / 150; 0 | 50-83 / 467-550; 4, 5, 7 | 1-2 (`dmg.strip.cloth3` at 13.5-13.7 s, `cloth1`) | 6-7 / 0 |
| fix | phone | 4.4-6.1 (in the countdown) | 10-12: 4-5 slices of 7-17 ms, then done; 44-55 ms in all | 117-133 / 183-267; 0 | 67 / 550-583; 4, 8, 5 | 0 | 3-4 / 2 |
| head | desktop | not in 30 s (3 of 3) | 46-50, one part each: 49-86 ms in all | 233-283 / 333-383; 0 | 100-117 / 533-667; 3, 3, 4 | 2 | 6-8 / 0 |
| fix | desktop | 4.1-7.3 (in the countdown; once at the start) | 10-11: 4-6 slices of 7-14 ms, then done; 40-57 ms in all | 233-283 / 317-433; 0 | 100-133 / 500-733; 2, 4, 4 | 0 | 3 / 2 |

- **Frame time.** No frame of the countdown is longer than twice its run's median in any run, before or after (0 of
  12). After the fix 2-4 countdown frames a run hold a kit slice: 100-433 ms against medians of 117-283 ms, within the
  countdown's own spread. The long ones are long by their own work: the 267 ms phone frame (median 133) was a 176 ms
  long animation frame whose rAF callbacks took 109 ms and a timer 29 ms, the slice 7 ms of it; the 217 ms one had rAF
  work of 105 ms and a 9 ms slice. A slice at CPU 4x is 7-17 ms of main-thread time (the 8 ms budget is wall time; a
  part can overrun it), one every 0.6-0.8 s, 4-6 in all; the `flushAll` (1-14 ms, two pages) once at the end, in the
  countdown in 5 of 6 runs and in the battle's start frame in one (desktop: 733 ms; the start frame is 533-667 ms
  without it). The first 5 s of the battle have as many frames over twice the median before (26 in 6 runs) as after
  (27), and kit work fell into one of them after the start in 1 of 6 runs (a 133 ms frame, median 67). So no new hitch
  shows; on this software-GL profile frames are 50-280 ms long whatever the kit does. For scale: Safari (no
  `requestIdleCallback`) has always baked the kit in 8 ms slices every 16 ms; the fix gives a starved Chromium page one
  such slice per 500 ms timeout.
- **What a player saw.** Before the fix, Chromium battles showed complete damage: a mark or strip the kit had not baked
  yet was baked on the spot the moment a unit first needed it (`PartNode.set`: `baker.get`, then the view's `flush`),
  so the marks looked the same; but those first hits (13-17 s into the battle here: `dmg.strip.cloth3`,
  `dmg.strip.cloth1`) baked mid-battle and each re-uploaded its 512 px atlas page, which is what the kit exists to
  avoid (W0), and every battle's opening waited out the kit's 2 s bound, VS its 8 s bound (batch V below). After the
  fix the same marks, baked before the clock starts and uploaded once (two pages at `flushAll`); nothing of the kit
  bakes in the battle (0 on the spot).

#### VS waited for the kit too (batch V)

VS waits for its warm-up (`warmMatchArt`; `WARM_WAIT_MS` = 8 s at most), and the warm-up waits for the kit's bake
(`prefetchMatch`). `S/runtime/j3/bin/run-v.sh` (18:28-18:33, the quiet lock): `vsprobe.mjs`, Home's Battle (Ranked: the
search, VS against the found player, the battle) on a cold page with a veteran profile, CPU 4x, phone and desktop at
DPR 2, head against the fix, 2 runs each; times in s. The search's own length varies (6.9-10.4 s from the tap), so the
times below count from VS on screen.

| Build | Viewport | VS on screen | Kit at the battle's start | Battle's art wait | VS on screen to clock running |
|---|---|---|---|---|---|
| head | phone | 9.05, 9.11 | not baked | 1.42, 1.38 | 12.99, 12.94 |
| fix | phone | **3.73, 3.76** | baked | 0.98, 1.08 | **7.21, 7.30** |
| head | desktop | 9.00, 9.21 | not baked | 1.64, 1.72 | 13.80, 14.31 |
| fix | desktop | **3.78, 3.91** | baked | 1.53, 1.36 | **8.22, 8.08** |

- Before the fix VS stayed up until its 8 s bound ran out, every time (the online VS is 2.6 s, `VS_ONLINE_MS`); with it
  VS is 3.7-3.9 s (2.6 s plus the decks' sheets at CPU 4x), and the clock runs 5.6-6.2 s sooner. The same holds for
  every match started through VS (War Path, Daily, Conquest, Skirmish), and before the fix for every one of a session
  while the kit stayed unbaked.
- The battle's art wait after VS (1.0-1.5 s with the fix) was the opening age's damage bundle, which the battle view
  asks for when it is made and VS did not warm: the follow-up below (approved by the orchestrator) takes it off.

#### Follow-up: VS warms the opening age's damage bundle (batch V2)

- **The change** (`src/visuals/provider.ts` `prefetchMatch`, b753eb2): VS's warm-up asks for the opening age's damage
  bundle (`damageBundleReady(age)`, through the opening gate after the bases, as the battle view asks for it) and waits
  for it with the rest of its warm-up. Test (`src/visuals/test/openingBases.test.ts`, fails before: VS asked for no
  bundle; passes after): VS asks for `art/damage/<age>.json` once, after the base sheet, and when its warm-up settles
  the battle view's own ask finds it in.
- **Measured** (`run-v2.sh`, 18:49-18:55, the quiet lock; the same runs as batch V, the kit fix without (`dist-p2`) and
  with the warm-up (`dist-p3`), 3 runs each; every match opened in Stone, whose bundle is 220 KB):

| Build | Viewport | VS on screen | Bundle fetched (s after VS shows) | Battle's art wait | VS on screen to clock running |
|---|---|---|---|---|---|
| kit fix | phone | 3.80-4.04 | 3.03-3.08, by the battle | 1.07-1.12 | 7.41-7.74 |
| + bundle warm-up | phone | 3.71-3.96 | 0.10-0.13, by VS | **0.00** | **6.36-6.52** |
| kit fix | desktop | 3.72-4.99 | 3.06-4.31, by the battle | 1.41-1.66 | 8.38-9.45 |
| + bundle warm-up | desktop | 3.86-4.72 | 0.13-0.17, by VS | **0.00** | **6.97-7.90** |

- The battle after VS now opens with all its art in (no art wait: its countdown starts on its first frame), and the
  clock runs 1.0-1.5 s sooner; VS itself is as long as before (the bundle is in well before the decks' sheets). With
  the kit fix, VS on screen to the clock running went from 12.9-14.3 s (head) to 6.4-7.9 s.

#### Restart measured (batch R)

`S/runtime/j3/bin/run-r.sh` (17:53-18:03, the quiet lock, load 1.1-2.5): production builds by `vite preview`, a fresh
context per run, CDP CPU 4x, no network throttle, phone 844 x 390 and desktop 1280 x 720 at DPR 2. Each run boots the
game, opens a Quick Battle and restarts it three times the Restart button's way, each battle having run 5 s; times in s
from each battle's ask. Builds: before job 1 (05148a9, `dist-before`), head (4208d3e: the pause fix, the kit unfixed),
the kit fix (= 90ad99a's `unitDamage.ts`). Two runs each, alternating. Table by `S/runtime/j3/bin/table.py r`; data
`S/runtime/j3/runs/<vp>_<build>_r<n>/`.

| Build | Viewport | First battle: art in | Restarts (6): art in = countdown "3" | Restarts: clock running | Unit files fetched on a Restart |
|---|---|---|---|---|---|
| before job 1 | phone | 2.71-2.74 | 2.07-2.25 | 4.54-4.79 | 0 |
| before job 1 | desktop | 2.84-2.90 | 2.10-2.42 | 4.97-5.35 | 0 |
| head | phone | 2.66-2.93 | 2.10-2.23 | 4.49-4.80 | 0 |
| head | desktop | 2.68-3.15 | 2.13-2.40 | 5.05-5.28 | 0 |
| kit fix | phone | 2.80-2.85 | **0.11-0.17** | **2.39-2.68** | 0 |
| kit fix | desktop | 2.92-3.28 | **0.17-0.27** | **2.83-3.52** | 0 |

- **A Restart now opens about 2 s sooner than before job 1**: its art is in 0.11-0.27 s after the ask (2.07-2.42 s
  before, every one of them the kit's 2 s bound), and the clock runs once the 2.1 s countdown is over. The decks' hold
  settles in 0.09-0.25 s in every build: nothing is fetched or decoded again.
- **A cold page's first battle is unchanged** (art in 2.7-3.3 s in every build): at CPU 4x the kit is baked 4.1-5.8 s
  after the ask, during the countdown, past its 2 s wait; the decks' hold itself takes 2.3-3.2 s there. Before the fix
  (both older builds alike) the kit was baked only during the third Restart, 34-41 s after the first ask (one part a
  callback); with it, every battle from the second on opens without waiting for it.

### 3. The boot spec, and the e2e specs

- `tests/e2e/boot.spec.ts`, "the Quick Battle dev route", is unchanged: its Pause right after Restart now lands while
  the restarted battle still waits for its art or counts down, and opens the pause card either way (item 1); and with
  the kit fix the restarted battle's art is in within about 0.2 s anyway (item 2). It passes because the flow is right.
- `S/runtime/j3/bin/run-e2e.sh` under the e2e lock (18:13-18:21; REVIEW's capture batch ran beside it, load 4-5): a
  production build of 5fe458d previewed on 8173 (port 4173 checked free), Chromium at `/opt/pw-browsers/chromium`,
  2 workers: boot, flows, modes, live, onboarding and memory specs, **30 of 30 pass** (7.3 min); the memory spec's wars
  peak at 432, 439 and 462 MB (budget 600; job 1 435-458, job 2 435-464), no unit, turret or base stand-in. Then
  boot.spec's Quick Battle route 4 more times on its own: **4 of 4 pass** (6.4-6.6 s each; job 2 had it fail 4 of 4 at
  the 90 s timeout, on the head build as well). Log `S/runtime/j3/logs/run-e2e.log`.
- Again on the last build (ab5cec0 = 2045ead's code: the bundle warm-up in), 19:05-19:13 under the e2e lock: **30 of
  30 pass** (7.4 min), the wars peak at 433, 451 and 452 MB; boot's Quick Battle route **4 of 4** (28.8 s). Log
  `S/runtime/j3/logs/run-e2e.log` (the first run's: `run-e2e-5fe458d.log`).
- WebKit: not installed on this machine (`/opt/pw-browsers` has Chromium only) and nothing may be installed, so the
  WebKit run of boot.spec and flows.spec is CI's (its `webkit` and `webkit-phone` projects run both).

## Job 4: the countdown after the view's first frames, the heavy first seconds, the HUD cards at 667 x 375

Brief: `docs/art-round/runtime-4.md`; the reviewer's S2: `docs/art-round/reports/review.md`, job 5 item 1 (S2 a and b,
and the deck cards seen in passing). Scratch and evidence: `S/runtime/j4/` (not committed): `bin/` the tools,
`dist-head` the build of 04f278c (a clean export, `tree-head`), `runs/`, `shots/`, `logs/`.

### State

- 22:47 UTC: job 4 done. All three items coded, unit-tested and measured: items 1 and 2 in batches A, B2, B3 and B4,
  item 3 in batches C and C2. Commits: 2ec7134 (item 1: the countdown after the view's first two frames), 84ed537 and fc37233
  (item 2: Graphics Auto's page verdict and severe drop), 1ce00c3 (item 1: the countdown steps on frames), c08892c
  (item 1: the start inside a frame on every path), 7cf7d8b (item 3: the class gem on tiny cards, its e2e test),
  11b6cfe (item 1: the countdown counts on the frames' own times, after batch B3).
- Item 1 in short: "3" after VS 650-683 ms on the phone (head 234-250), within 10 % of "2" and "1" in 11 of 13
  countdowns in batch B4 (head 1 of 16 in batch B3); the two left are the desktop after VS on 217-233 ms frames, where
  each step already lands on the frame nearest its time. Item 2: a Restart runs at Lite from its first frame, the
  first battle drops 2-5 s sooner. Item 3: at 667 x 375 the class gem covers no name or cost (before: every card's
  name).
- Checks on the last tree (832d20d, the code of 11b6cfe, merged with `main-ipy06f` 0667358): the full unit suite 351
  files, 8417 tests pass (2 skipped); typecheck and lint clean; the e2e specs in the e2e lock (`run-e2e.sh`, a
  production build of f5241f9, the same code, Chromium, 2 workers: hud, ux, boot, flows, modes, live, onboarding,
  memory) 54 passed in 9.9 min, among them the new HUD card test and "a Quick Battle opens with 3-2-1 Fight! before
  the sim runs"; the memory spec's wars peak at 432-457 MB with no unit, turret or base stand-in.
- For the owner, a two-minute check on the phone: item 2's last part below.

### 1. The countdown starts once the battle screen is on screen

- **The change** (2ec7134): the controller starts the countdown (or, with none, the clock) once the art is in, as
  before, and then once the battle view has drawn its first two frames (`AppController.whenShown`,
  `BattleSession.shown`, `BattleView.shown`, `SHOWN_AFTER_FRAMES` = 2): `shown` resolves as the view's third frame
  begins, so "3" is set at the start of a frame after the set-up frame and the one after it, and its 700 ms run from
  there. A live match's catch-up step is no drawn frame. The wait is bounded by `ART_WAIT_MS` (a hidden page draws no
  frames; its battle then starts paused, as before). Pause, Retreat, the dev fast-forward, Restart and Quit work during
  it as during the art wait. Nothing in the sim, the replays or the session's ticks changes: the countdown is
  presentation before the first tick.
- Tests, fail before and pass after (7 of 8; the eighth, a pause meanwhile, passes before too and guards the flow):
  `src/app/test/controller.test.ts` (the countdown waits for the frames, then "3", "2", "1" and the clock; art and frames
  in either order; a pause, the fast-forward, a Retreat, a Restart, the bound), `src/render/test/battleView.test.ts`
  (`shown` resolves as the third frame begins, a catch-up step not counted, null once drawn, released when the view goes).

- **The steps on the frames** (1ce00c3, after batch A below): each step is due `COUNTDOWN_STEP_MS` after the one before,
  counted from the frame "3" is set in, and lands on the frame nearest its time, one step a frame (the session's
  `frameTiming`; a session driven by hand, as in the unit tests, keeps the timers, and a timer still takes a step
  `COUNTDOWN_LATE_MS` (400 ms) after its gap when no frame comes, as on a hidden page). Batch A showed why: a timer's
  step waits for the main thread and then for the frame after it, so each number showed its 700 ms plus about a frame,
  and "3", in the battle's first and heaviest frames, came out 8-17 % longer than "1" after VS. Tests, fail before
  and pass after (4 of 5; the fifth, a pause, guards the flow): `src/app/test/controller.test.ts` (at 250 ms frames
  each number on the frame nearest its time; at 60 fps to the frame; one step a frame; the backstop timer).

#### Item 1 measured (batch A, then batch B2)

The reviewer's runs (`S/runtime/j4/bin/frames6.mjs` = the reviewer's `frames5.mjs` plus the view's preset, the canvas's
size, the countdown number's text and animated opacity on every frame, and long animation frames with their scripts):
production builds by `vite preview`, a fresh context per run, CDP CPU 4x, no network throttle, phone 844 x 390 and
desktop 1280 x 720 at DPR 2; restart mode (a cold Quick Battle, `standard.medieval`, then three Restarts the Restart
button's way) and vs mode (Home's Battle, Ranked, a veteran save, through VS). "3", "2", "1" = how long each number
showed, the reviewer's way (from the frame its value is first seen to the frame the next one is; for "3" from the
later of that and the set-up frame's end); "3 / mean" = "3" against the mean of "2" and "1". Tables by
`S/runtime/j4/bin/accept6.py`; data `S/runtime/j4/runs/a/` and `runs/b/`.

Batch A (21:02-21:13, the quiet lock, load 3-4 from the runs themselves): head = 04f278c, items 1-2 = fc37233 (the
countdown after the first frames on timers, before 1ce00c3).

| Opening | Build | Runs | Set-up frame (ms) | "3" from the route (s) | "3" / "2" / "1" (ms) | "3" / mean | Within 10 % |
|---|---|---|---|---|---|---|---|
| after VS, phone | head | 2 | 1767-1916 | 0.00 | 250 / 833-867 / 800-816 | 0.30-0.31 | 0 of 2 |
| after VS, phone | items 1-2 | 2 | 1683 | 1.95-1.97 | 867-900 / 850-867 / 733 | 1.08-1.14 | 1 of 2 |
| after VS, desktop | head | 1 | 1617 | 0.00 | 350 / 1167 / 1000 | 0.32 | 0 of 1 |
| after VS, desktop | items 1-2 | 1 | 3416 | 3.78 | 1050 / 950 / 850 | 1.17 | 0 of 1 |
| Restart, phone | head | 6 | 183-267 | 0.00 | 617-733 / 734-867 / 716-833 | 0.80-0.95 | 2 of 6 |
| Restart, phone | items 1-2 | 6 | 83-133 | 0.12-0.18 | 717-784 / 733-767 / 717-750 | 0.95-1.06 | 6 of 6 |
| Restart, desktop | head | 3 | 400-433 | 0.00 | 650-683 / 967-1033 / 784-800 | 0.72-0.77 | 0 of 3 |
| Restart, desktop | items 1-2 | 3 | 100-200 | 0.20-0.35 | 783-867 / 767-816 / 799-800 | 0.98-1.11 | 2 of 3 |
| cold Quick Battle, phone | head | 2 | 1150-1267 | 3.18-3.45 | 834-884 / 816-916 / 817-867 | 0.96-1.05 | 2 of 2 |
| cold Quick Battle, phone | items 1-2 | 2 | 1183-1750 | 3.32-3.88 | 717-767 / 750-766 / 700-733 | 0.98-1.03 | 2 of 2 |
| cold Quick Battle, desktop | head | 1 | 1150 | 4.37 | 983 / 900 / 716 | 1.22 | 0 of 1 |
| cold Quick Battle, desktop | items 1-2 | 1 | 1267 | 4.47 | 817 / 733 / 700 | 1.14 | 0 of 1 |

- **"3" has its time back.** After VS it showed 250-350 ms on head (the reviewer: 220-300 ms) and now 867-1050 ms; on a
  Restart it is as long as "2" and "1" on the phone (6 of 6 within 10 %, head 2 of 6). The countdown now begins 1.95 s
  (phone) and 3.8 s (desktop; that run's VS ended late, 5.3 s, with art still arriving) after the route, on the view's
  third frame, instead of under the set-up frame.
- **What was left was the frames, not the start**: on timers each number showed 700 ms plus about a frame (timer
  lateness on a busy main thread, then the frame after it). At High a phone frame here is 83-120 ms and a desktop one
  200-330 ms, at Lite 33-50 and 67-125, and Auto drops during the countdown after VS: "3" ran at High, "1" at Lite, so
  "3" came out 8-17 % longer than "1". Replaying batch A's own frames through the frame-driven rule gives "3" / mean
  1.02-1.04 after VS and 0.96-1.04 on a Restart (phone), the desktop VS run 0.82 (its 250-330 ms frames). Batch B2
  measures 1ce00c3.
- The cold Quick Battle is unchanged by design: its art wait (3.2-4.5 s here) has the view's frames drawn long before.

Batch B2 (21:24-21:35, the quiet lock, but beside another track's capture batch and a Blender render: load 5-9, so the
frames were 1.5-3 times batch A's and erratic; head against 1ce00c3, the countdown on frames; data `runs/b/`):

| Opening | Build | Runs | "3" / "2" / "1" (ms) | "3" / mean | Within 10 % |
|---|---|---|---|---|---|
| after VS, phone | head | 2 | 217-400 / 817-833 / 816-850 | 0.26-0.49 | 0 of 2 |
| after VS, phone | 1ce00c3 | 2 | 783-784 / 650-683 / 634-733 | 1.13-1.19 | 0 of 2 |
| after VS, desktop | head | 2 | 434-600 / 1083-1117 / 933-1133 | 0.43-0.53 | 0 of 2 |
| after VS, desktop | 1ce00c3 | 2 (1 with all three) | 733 / 650-684 / 633-816 | 0.98 | 1 of 1 |
| Restart, phone | head | 3 | 649-717 / 817-900 / 700-883 | 0.77-0.94 | 1 of 3 |
| Restart, phone | 1ce00c3 | 3 | 716-733 / 683-684 / 666-716 | 1.04-1.06 | 3 of 3 |
| Restart, desktop | head | 3 | 716-950 / 917-1184 / 1117-1166 | 0.66-0.92 | 1 of 3 |
| Restart, desktop | 1ce00c3 | 3 | 683-734 / 750-817 / 566-667 | 0.96-1.12 | 2 of 3 |
| cold Quick Battle, phone | head | 1 | 800 / 983 / 800 | 0.90 | 0 of 1 |
| cold Quick Battle, phone | 1ce00c3 | 1 | 450 / 700 / 683 | 0.65 | 0 of 1 |

- On frames the numbers are 650-830 ms where head's are 800-1180 (head's steps carry a frame of lateness each): the
  steps keep their 700 ms. Under this load the frames were erratic (a frame of 50 ms, then one of 130), and a step
  lands on the frame its last interval says is nearest, so single numbers still move by up to half a frame.
- The cold Quick Battle's 450 ms "3" showed a gap that c08892c closes: its art wait ended between frames, after a long
  task, and the countdown counted "3" from the start of the last frame, about 250 ms before. The start now runs inside
  the next frame on every path (`whenShown`), so "3" is counted from the frame it is set in. Test: controller.test.ts
  (an art wait that ends between frames). Batch B3 measures c08892c.

Batch B3 (22:02-22:11, the quiet lock, no Blender slot held, load 2.0-4.4: the quietest batch; head against c08892c;
data `runs/b3/`):

| Opening | Build | Runs | "3" / "2" / "1" (ms) | "3" / mean | Within 10 % |
|---|---|---|---|---|---|
| after VS, phone | head | 2 | 234-250 / 816-916 / 817-867 | 0.28-0.29 | 0 of 2 |
| after VS, phone | c08892c | 2 | 700-750 / 684-717 / 666-683 | 1.00-1.11 | 1 of 2 |
| after VS, desktop | head | 2 | 367-383 / 1067-1100 / 1100-1117 | 0.34-0.35 | 0 of 2 |
| after VS, desktop | c08892c | 2 | 750-800 / 683-734 / 667-683 | 1.06-1.19 | 1 of 2 |
| Restart, phone | head | 6 | 583-767 / 717-883 / 734-883 | 0.71-0.91 | 1 of 6 |
| Restart, phone | c08892c | 6 | 684-717 / 683-716 / 683-733 | 0.97-1.04 | 6 of 6 |
| Restart, desktop | head | 3 | 616-800 / 717-1033 / 866-1267 | 0.65-0.88 | 0 of 3 |
| Restart, desktop | c08892c | 3 | 650-700 / 716-750 / 649-700 | 0.90-1.00 | 2 of 3 |
| cold Quick Battle, phone | head | 2 | 883-950 / 833-867 / 700-717 | 1.13-1.23 | 0 of 2 |
| cold Quick Battle, phone | c08892c | 2 | 683-750 / 650-717 / 766 | 0.92-1.06 | 2 of 2 |
| cold Quick Battle, desktop | head | 1 | 1216 / 834 / 900 | 1.40 | 0 of 1 |
| cold Quick Battle, desktop | c08892c | 1 | 750 / 666 / 734 | 1.07 | 1 of 1 |

- 13 of 16 countdowns within 10 % (head: 1 of 16); every Restart on the phone and the cold path now are. The Restart
  on the desktop just outside (0.897) is a frame's rounding: at 83 ms frames each step lands up to 42 ms from its time.
- **After VS "3" still ran 50-125 ms long** (4 of 4 runs here, 2 of 2 in batch B2), more than a frame's rounding. The
  session took each frame's time from when the Pixi ticker's callbacks ran (`performance.now`), not from the frame's
  own timestamp, and in the countdown's first frame after VS, right after the set-up frame, they ran late: the long
  animation frame entries show the rendering starting 26-43 ms after the frame's timestamp, behind a timer task.
  Working back from the frames each step landed on (`S/runtime/j4/bin/t0off.py`), the countdown's start
  was taken at least 8-33 ms and up to 41-150 ms after its frame's own time in 4 of the 6 runs after VS (B2, B3; the
  other two leave it open). "3" was then due that much later on the frames' own clock, which the reviewer's measure
  and the number's CSS animation both use.
- **The frames' own times** (11b6cfe): the ticker scheduler now gives each callback the frame's own time too (the
  browser's frame timestamp: Pixi's `lastTime` plus `elapsedMS` while its listeners run; `pixiHost.ts`
  `frameTime`), and `BattleSession.frameTiming` uses it, so the countdown counts on the frames' own clock. The
  session's frame clock (`frameMs`, how many ticks a frame runs) still counts from when the callbacks run, as before:
  nothing in the sim, the replays or the ticks changes. Tests, fail before and pass after: `pixiHost.test.ts` (the
  frame's own time; the time the callbacks run when the ticker does not say), `session.test.ts` (`frameTiming` by the
  frames' own times), `controller.test.ts` (a frame whose callbacks ran 60 ms late: "2" 700 ms after "3", was 800).

Batch B4 (22:19-22:27, the quiet lock, no Blender slot held, load 2.4-4.4; c08892c against 11b6cfe, alternating; data
`runs/b4/`):

| Opening | Build | Runs | "3" / "2" / "1" (ms) | "3" / mean | Within 10 % |
|---|---|---|---|---|---|
| after VS, phone | c08892c | 3 | 700-834 / 533-816 / 600-717 | 0.99-1.33 | 1 of 3 |
| after VS, phone | 11b6cfe | 3 | 650-683 / 684-767 / 650-734 | 0.92-0.98 | 3 of 3 |
| after VS, desktop | c08892c | 2 | 766-783 / 650-667 / 650-666 | 1.17-1.18 | 0 of 2 |
| after VS, desktop | 11b6cfe | 2 | 750-767 / 617-650 / 633-650 | 1.15-1.23 | 0 of 2 |
| Restart, phone | c08892c | 3 | 684-717 / 683-716 / 683-717 | 0.97-1.05 | 3 of 3 |
| Restart, phone | 11b6cfe | 3 | 683-700 / 700-717 / 683-733 | 0.94-1.00 | 3 of 3 |
| Restart, desktop | c08892c | 3 | 700-717 / 666-700 / 683-750 | 1.01-1.04 | 3 of 3 |
| Restart, desktop | 11b6cfe | 3 | 666-716 / 717-767 / 650-717 | 0.93-1.05 | 3 of 3 |
| cold Quick Battle, phone | c08892c | 1 | 634 / 883 / 600 | 0.86 | 0 of 1 |
| cold Quick Battle, phone | 11b6cfe | 1 | 650 / 784 / 650 | 0.91 | 1 of 1 |
| cold Quick Battle, desktop | c08892c | 1 | 750 / 650 / 767 | 1.06 | 1 of 1 |
| cold Quick Battle, desktop | 11b6cfe | 1 | 733 / 733 / 667 | 1.05 | 1 of 1 |

- **After VS on the phone "3" is now as long as "2" and "1"**: 3 of 3 within 10 % (0.92-0.98), against 1 of 3 for
  c08892c in the same batch (0.99-1.33, "3" up to 834 ms). Working back from the steps, 11b6cfe's countdown starts on
  its frame's own time in every run after VS (each run's range holds 0), where c08892c's started 41-116 ms after it
  in 2 of 3. With 11b6cfe 11 of 13 countdowns are within 10 % (c08892c 8 of 13; head 1 of 16 in batch B3).
- **The two left are the desktop after VS, and they are the frames, not the timing**: the countdown's first second
  there runs at High on 217-233 ms frames (this machine draws a 2560 x 1440 canvas in software), so a number can only
  change every 217-233 ms. In each run "2" landed on the frame nearest its time, 50-67 ms after it (the frame before
  was 166-184 ms early), "1" within 16 ms of its time, and "3" / mean comes out 1.15-1.23 because "2" is then that
  much shorter. No step rule can do better on these frames; at 60 fps every step lands within 8 ms of its time
  (controller.test.ts). On a phone that holds High there are no such frames; on one that does not, the battles after
  the first start at Lite (item 2).
- Every Restart, phone and desktop, stays within 10 % (6 of 6 per build), and the cold Quick Battle too.

### 2. The battle's heavy first seconds

#### What they are

- **The step down is Graphics Auto.** Auto starts every battle view at High (DPR 2, three parallax layers, shadows,
  Legendary auras; owner feedback 2026-10-03) and drops it to Lite when the average frame over a 3 s window exceeds
  20 ms, after a 1.5 s warm-up: 4.5 s of frames. On this machine that is every battle: batch A's frames per second from
  the set-up frame's end ran at 83-117 ms (phone) and 200-233 ms (desktop) and dropped in one step when the view's
  preset went to Lite, at 4.7-4.9 s from the route on a Restart, 5.8-6.1 s on a cold Quick Battle, 6.6-7.7 s after VS.
  The same runs with Graphics forced (head, phone): High stays at 100-117 ms for the whole battle, Lite runs at 33 ms
  from the first frame, with no heavy seconds. A Restart's view started at High again and paid the 4.5 s again.
- **Why High costs 3-4 times Lite here** (Chrome traces of the opening, `S/runtime/j4/bin/trace6.mjs` and `trace6.py`,
  batch A2, CPU 4x, phone; `S/runtime/j4/traces/`): this Chromium composites the page in software (viz's
  `SoftwareRenderer`), so in every frame's commit the page reads the WebGL canvas back (`GLES2::ReadPixels` in
  `LayerTreeHost::DoUpdateLayers`) and waits until SwiftShader, on the CPU in the GPU process, has drawn the frame
  (`ContextVk::finishImpl`). In the first 5 s from the battle route the page's main thread was busy 4.4-5.0 s, of
  which 2.2-3.0 s waiting for the GPU process (`WaitForGetOffset`), 0.8-1.1 s script and 0.3-0.4 s layout and commit;
  the GPU process was busy 2.1-2.9 s, the software compositor 0.3-1.2 s. At DPR 2 the canvas has 4 times the pixels to
  draw, read back and composite.
- **The set-up frame** (the view's first frame, which holds the screen before) is not the preset: after VS it was
  1.7-1.9 s at High and 2.1 s with Graphics forced to Lite. Its long frame (LoAF) holds the battle's construction in
  one task (VS's timer calls `beginBattle`: the sim, the bots, the view's constructor, the HUD's mount; 420-630 ms of
  script at CPU 4x), the view's first render (320-480 ms of animation-frame script), then the first draw's GPU work
  (the opening's first texture uploads and SwiftShader's shader compiles: 0.5-1.4 s in the traces) and the software
  compositor's first draw of the new screen (0.3-1.0 s). On a Restart, with everything on the GPU and compiled, it is
  83-433 ms.

- **What the set-up frame's script is** (a V8 CPU profile of the opening after VS on a source-mapped build of fc37233,
  `S/runtime/j4/bin/prof6.mjs`, `profreport.mjs`, `profcallers.mjs`, batch B2, CPU 4x under load, so the times are
  inflated; `S/runtime/j4/profiles/`): besides the browser's own work (`(program)`, half of it), Pixi's first upload of
  the textures the view draws (`texImage2D` from `GlTextureSystem.bindSource`, 319 ms), the base collapse's warm-up
  (`warmCollapse` and its fracture and dry run, `visuals/adapters/world/collapse`, about 115 ms, once per page, when
  the first base view is made), the HUD's first render with its fitted labels (`TopBar.tsx` `foeNameEl`, `Tray.tsx`
  card name fit: about 120 ms of forced layouts), the HUD cards' stills (`atlasPortrait.ts` `renderStillPortrait`'s
  `toDataURL`, 29 ms) and the first shader links (`getProgramParameter`, 24 ms). The uploads (`uploads6.mjs`, CPU 1x):
  after VS the decks' unit sheets go up during VS, one a frame (18 uploads, 1.4-26 ms each); the set-up frame then
  uploads 26 more, about 140 ms at CPU 1x: the opening scene's backdrop layers (three webp images, 1.2-2.1k px wide,
  65 ms), a 2048 px canvas page (47 ms), the base skin's image (11 ms), the decorations and small canvases.
- **The next cut, not made here** (for the orchestrator): upload the opening scene's layers, the base skins and the
  canvas pages during VS, one a frame, as the unit sheets already are (visuals: the provider's warm-up and
  `gpuUpload.ts`); that moves the set-up frame's biggest script cost into VS's frames, on a phone too. `warmCollapse`
  is best left where it is: the set-up frame holds the screen anyway, and an idle callback would run it at its
  timeout in the battle (Chromium leaves a battle no idle time, job 3), a hitch in play instead.

#### The change (84ed537, fc37233)

- **The page keeps Auto's verdict** (`AutoVerdict` in `src/render/presets.ts`, kept by `main.tsx` for the page): once
  a battle view's Auto has dropped to Lite within its first 20 s of frames (`AUTO_VERDICT_EARLY_MS`), the views made
  after it start at Lite (`BattleViewOptions.autoStart`), so a Restart or the next match does not spend its first
  seconds at High again. A later drop (a big fight, a hot phone) stays that battle's own, as before, and the next one
  tries High again: the owner wants High on phones that can hold it. A reload measures again; an explicit Graphics
  setting never reads it.
- **A device far over the limit drops sooner**: an average over twice the limit (40 ms, under 25 fps) over the
  window's first second drops then, not after the full 3 s window. The warm-up and the 20 ms / 3 s rule are unchanged,
  so a device near the limit is judged as before (`AutoPresetMonitor`, `severeAfterMs`, `severe`).
- Not changed: the set-up frame. Its script is the battle's construction and first render; spreading those over
  frames or building the battle during VS would move the stall into VS's animation, and its GPU part is SwiftShader's.
  On a phone it should be far shorter (below); only a device can say how long.
- Tests (fail before, pass after; 2 guard the unchanged rule): `src/render/test/autoPreset.test.ts`.
- For the orchestrator: DESIGN B16 (the presets table's Auto row, "Lite on mobile or when the average frame time over
  3 s exceeds 20 ms", already out of date since 2026-10-03) and decisions.md's 2026-09-27 presets entry want these two
  additions; the wording is in `presets.ts`.

#### Item 2 measured (batch A; the frame times in ms, the medians of each run's frames)

| Opening | Build | Runs | First 5 s after the set-up frame | Auto drops to Lite (s from the route) | The clock starts | The clock's first 3 s: median / max |
|---|---|---|---|---|---|---|
| Restart, phone | head | 6 | 83-100 | 4.67-4.77 | 2.42-2.60 | 83-100 / 100-133 |
| Restart, phone | items 1-2 | 6 | 33 | at the start | 2.33-2.42 | 33-50 / 50-83 |
| Restart, desktop | head | 3 | 200 | 4.73-4.92 | 2.85-2.88 | 83-133 / 217-233 |
| Restart, desktop | items 1-2 | 3 | 83-125 | at the start | 2.58-2.78 | 83-117 / 133-233 |
| after VS, phone | head | 2 | 100-117 | 6.55-6.77 | 3.65-3.85 | 117 / 333-383 |
| after VS, phone | items 1-2 | 2 | 50 | 4.12 | 4.43 | 42-50 / 317-367 |
| after VS, desktop | head | 1 | 217 | 7.65 | 4.13 | 225 / 367 |
| after VS, desktop | items 1-2 | 1 | 233 | 6.28 | 6.63 | 117 / 533 |
| cold Quick Battle, phone | head | 2 | 100-117 | 5.75-5.93 | 5.75-6.02 | 50 / 500 |
| cold Quick Battle, phone | items 1-2 | 2 | 33-50 | 3.72-4.32 | 5.57-6.07 | 50 / 417-483 |
| Restart, phone, Graphics High (head) | head | 3 | 100 | never | 2.30-2.53 | 100 / 117 |
| Restart, phone, Graphics Lite (head) | head | 3 | 33 | at the start | 2.20-2.25 | 33 / 50-67 |

- **Every battle's clock now starts at Lite on this machine**: a Restart runs at Lite from its first frame (the
  phone's frames 33 ms instead of 83-100 ms for 4.7 s), and the first battle of a page drops 1.4-2.6 s sooner, before
  its clock starts (after VS at 4.1 s, the clock at 4.4 s; head ran the clock's first 3 s at High, 117 ms frames on
  the phone and 225 ms on the desktop). After VS the clock starts 0.6-2.5 s later than on head: the countdown now
  waits for the set-up frame instead of running under it (item 1).
- The max frames in the clock's first seconds after VS and on a cold page (317-533 ms) are the opening's own work (the
  decks' sheets landing and uploading, the first fights' first effects), in both builds.
- Batch B3 (the quietest, load 2.0-4.4; c08892c against head; the median frame per second from the set-up frame's end)
  confirms it. A Restart: Lite from its first frame, the phone's frames 33-50 ms for the first 6 s (head 100-108 until
  Auto dropped at 4.7-4.8 s), the desktop's 67-83 ms (head 242-275 until 5.2-5.8 s). The first battle drops 2-5 s
  sooner: after VS at 4.0-4.2 s on the phone (head 6.6-6.9 s) and 4.4-4.5 s on the desktop (head 8.6-9.4 s), about as
  its clock starts (3.9-4.3 s); a cold Quick Battle at 3.8-3.9 s on the phone (head 5.9-6.3 s) and 4.25 s on the
  desktop (head 7.35 s), before its clock starts.

#### What a real phone should show, and what only a device can tell

- On a phone the GPU draws the canvas and composites the page itself: no readback, no CPU raster. High at DPR 2 costs
  the GPU little and the main thread about what Lite does (the particle cap and auras aside), so Auto should hold
  High on a recent phone and there should be no heavy first seconds at all; on a weak phone that does drop, every
  battle after the first now opens at Lite, and the first drops after about 2.5 s of frames when it is far over.
- The set-up frame's script (the battle's construction and first render, about 1 s here at CPU 4x) is real work on a
  phone too, but shorter; its GPU part there is the first upload of the opening's textures and the first compile of
  the battle canvas's shaders (its own WebGL context: Home's island draws on another).
- **For the owner** (a two-minute check on the phone): (1) from Home, play a Ranked battle: after VS, does the battle
  appear at once, or does VS freeze for a moment first? Does "3, 2, 1, Fight!" tick evenly? (2) In the first seconds
  of the battle, does the picture stutter and then become smooth? (3) Pause, Restart (a Skirmish from Mode select):
  the same questions. A freeze after VS or a stutter in the first seconds would be worth a profile on the device.

### 3. The HUD deck cards at 667 x 375

- **What it was** (batch C, `S/runtime/j4/bin/hudcards.mjs`, the capture lock: a returning player's Quick Battle as
  `tests/e2e/hud.spec.ts` sets it up, the four Stone starters and the tightest tray (seven troops, the Fort button and
  both powers); phones at DPR 2 with touch, desktop at DPR 1; each card's box, its class disc, its cost pill and the
  name's words): at 667 x 375 the seven slots get 272 px, so a card is 35 x 47 px (the tightest tray: 227 px, 29 x 39).
  Below a 380 px cards area the class icon sits under the cost row (`top: 20px`, made for 48 px cards at 800 x 360); on
  a 47 px card that is the name's band: the disc covered the name on 4 of 4 starter cards and 7 of 7 in the tightest
  tray. At 844 x 390, 844 x 340, 800 x 360 and 1280 x 720 no disc touched a name.
- **The change** (`src/ui/hud/hud.css`, the orchestrator-approved HUD change; CSS only): on tiny cards (a cards area
  of at most 350 px, a card under about 46 px wide) the class disc sits on the card's top-right corner like a gem,
  resting on the card's top border, 12 of its 16 px above it, and 3 px past its right edge (the gap to the next card is
  4-5 px), so it covers neither the cost nor the name, even on the tightest tray's 29 px cards where a three-digit cost
  pill fills the card's width; the card then clips its own layers (the art, the training wipe, the affordable fill,
  rounded as the card) instead of its contents, and the hold ring fits the card. While the counter tab ("Beats heavy")
  shows above the card, the gem steps aside: the tab carries the same glyph. Every other size is unchanged (the same
  boxes before and after at all four budget sizes, both trays). Card art, cost pill, name and every target keep their
  sizes.
- Test (`tests/e2e/hud.spec.ts`, fails before at 667 x 375, passes after): at 667 x 375 and the four budget sizes, both
  trays, every card's class disc stays off the cost pill (as a disc against a stadium) and off every word of the name,
  inside the screen and clear of the next card.
- **Measured** (batch C2, 21:59-22:01, the capture lock: the gem as committed, d0dfaed, against head's captures from
  batch C, the same script and states; data `S/runtime/j4/shots/cards/head.json` and `j4d.json`, before-and-after boards
  `S/runtime/j4/boards/cards_final/`): at 667 x 375 the disc covers no name (the starters: 4 of 4 before, 0 after; the
  tightest tray: 7 of 7 before, 0 after) and no cost pill (the disc's edge stays 2.1-5.9 px from the pill on the
  starters, 1.0-2.9 px from the tightest tray's three-digit pills), inside the screen and off the next card. At
  844 x 390, 844 x 340, 800 x 360 and 1280 x 720, both trays, every card's box and disc is where it was before (to
  0.1 px): no disc over a name or a cost there, before or after.
- **Not fixed, older than the badge** (a tray layout question for WP9 and the owner): at 667 x 375 the cards are 35 x 47
  px (the tightest tray 29 x 39), under the 44 px target width before and after; seven slots, the stance's three buttons
  (an owner request), the power dock and the left cluster leave the cards 272 px (227 px). A single long word cannot
  reach the card's width even condensed to the 62 % floor ("Tuskback" loses part of its last letter, before and after),
  and in the tightest tray a two-line name's first line sits under the cost pill (6 of 7 names cut, before and after).
  The budget sizes (`docs/ui-principles-short.md` 5) do not include 667 x 375.
