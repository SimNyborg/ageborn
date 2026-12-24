# REVIEW report, art round December 2026

Reviewer: REVIEW (strict art director). Brief: `docs/art-round/review-1.md`; shared rules: `docs/art-round/COMMON.md`.

## State (kept current; read this first after a restart)

- Job 1 started 2026-12-06 20:36 UTC. Worktree `S/wt-review` (branch `review`, at `main-ipy06f` 247efa9 plus the
  briefs commit df05a8f).
- Before tree: `S/wt-review-before`, detached at 9183c2c (`origin/main`, live since 2026-11-17 22:38 UTC), with the
  `node_modules` and `.venv-blender` symlinks.
- Evidence: `S/review/` (not committed). `S` = `/tmp/claude-0/s/448263306536/scratchpad`.
- Capture setup (kept for the next jobs):
  - probe page `src/dev/reviewprobe/page.tsx` in both trees, uncommitted: the capture page plus troop skins per side
    (`skins0=card:skin,...`) and `__capture.aim()`, the aim state of each unit view (clip and frame drawn, the lean as
    drawn, the line to the target);
  - `S/review/rcap.mjs` (battleCapture.mjs on the probe, with JPEG frames, in-page crops and an aim log),
    `S/review/scen-j1.json`, `S/review/scen-sweep.json`, `S/review/itemboard.py` (sheet frames before/after at game
    scale), `S/review/dipboard.py` and `S/review/dipstats.py` (the dip runs);
  - dev servers: after on 8170, before on 8171 (`tools/art/serveTree.mjs`, caches in `S/review/vite-cache-*`; PIDs in
    `S/review/logs/serve-*.pid`).
- Done: job 1 complete (verdict at the end).
- Note for reruns: `vite preview` must be started with `cd` outside the backgrounded list, or `$!` is a subshell
  and the server survives its kill (it happened once; stopped by exact PID afterwards).
- **Job 2** (brief `docs/art-round/review-2.md`: the gate for world wave A part 2) started 2026-12-08 08:55 UTC by a
  new REVIEW agent after the container restart. Branch `review` = `main-ipy06f` 05148a9 (WORLD-A's whole part 2 is
  in it). Before = `S/wt-review-before` (9183c2c), unchanged.
  - Probe page (both trees, uncommitted): job 1's page plus base skins per side (`bskin0=stone:mossy_den`,
    `bskin1=`) and decorations per side in anchor order (`deco0=fern,lion_statue,knight_statue`; `-` leaves an
    anchor empty), set on the side's `look` before the sim is made.
  - Job 2 scratch: `S/review/j2/` (`rcap2.mjs` = rcap.mjs plus camera cuts `shots: [[frame, shot]]`, frames by
    `snapAt` and PNG frames by `pngAt`; `gen_scen.py` writes `scen-j2.json`; `wboard.py` makes before/after sheet
    boards at game scale; `run-*.sh` the batches; `frames/`, `boards/`, `metrics/`).
  - Servers: after on 8170 (pid 3640), before on 8171 (pid 3664), `tools/art/serveTree.mjs`, caches
    `S/review/vite-cache-817x`; the PIDs in `S/review/logs/serve-*.pid` are the node processes (the `$!` of the
    backgrounded `cd && nohup` list was a subshell again; corrected by hand). Stopped at the end of job 2.
  - **Done: job 2 complete (verdict at its end): the gate is not passed (3.03 → 3.36 over 35 items, nothing under
    3).** The 13 items other than the decorations would pass on their own (3.52). One S1 for the decorations (S1-a the
    eight kept-look props, S1-b the new shapes at 50 px) and 5 nits.
  - For the re-check (job 3): batches A-D are rerunnable as they are (`run-a.sh` to `run-d.sh`; the after tree needs
    its server restarted after a merge). The decoration re-check is `scen-j2.json` `d_*` plus `screens-j2.json`
    `deco_*`; its before frames (live) are kept in `frames/` and `screens/`. Boards: `S/review/j2/boards/`.
- **Job 3** (brief `docs/art-round/review-3.md`: re-check Track RUNTIME's fixes, then world wave B's milestone 1)
  started 2026-12-08 12:50 UTC by a new REVIEW agent after another container restart. Branch `review` = `main-ipy06f`
  a8ec763 (RUNTIME's abee586, ac3152f, c0cd3cb, d8739c2 and the orchestrator's 6984c46 are in it).
  - Job 3 scratch: `S/review/j3/` (`bin/`: `build.sh`, `servers.sh`, `fix2.mjs` = job 1's plus RUNTIME's request times
    plus the view's first frame, the HUD cards as drawn and `--delay-base`/`--block-base`, `run-a.sh` the opening runs;
    `rcap.mjs`, `run-aim.sh`, `aimstats.py` the aim runs; `fix2/`, `frames/`, `boards/`, `logs/`).
  - Builds: after = `S/review/j3/dist-after` (a8ec763, without the probe page); live = `S/review/dist-before`
    (9183c2c, job 1's). Preview servers on 8170 (after) and 8171 (live), started with `exec` (the PID file is the
    server's), each port checked to serve its build's entry script, stopped by PID at the end of each batch.
  - Probe page (uncommitted, this tree only): job 2's plus `basePose` (an aimed clip drawing its base clip's frame,
    read from the sheet) and the shot's release time `rel` in the aim log. Dev server for the aim runs on 8172.
  - **Item 1 done (14:00 UTC): RUNTIME's fixes pass** (S1-a, S2-b, the aim, and 6984c46; one S2 for the stand-in flash
    and 4 nits; verdict table at the end of item 1). Raw frames deleted; boards in `S/review/j3/boards/` and
    `boards/open/`; the runs' summaries, samples and request logs kept in `S/review/j3/fix2/`, the aim logs in
    `S/review/j3/frames/`. Builds kept: `S/review/j3/dist-{after,d8739c2,noport}` (the exports in `tree-*`).
  - **Item 2 done (14:10 UTC): milestone 1 reviewed** (3.09 -> 3.53 over 4 items, nothing under 3; roll out after
    two S2s: the shared plinth, and the Keep's mount zone and light split). Scenarios `S/review/j3/m1/scen-m1.json`
    (`gen_scen_m1.py` plus `m_pour_phone`), runner `run-m1.sh` (inside `S/bin/capture.sh`: after = this worktree on
    8170, before = live on 8171; dev servers started with exec, stopped by PID), boards `S/review/j3/m1/boards/`, raw
    frames `S/review/j3/m1/frames/` (to delete once the re-check is done).
  - **Queue done (15:35 UTC): the re-check of world wave A part 2** (the decoration pass and nits 1-4, d8594c5).
    S1 is closed; the decorations 3.27 → 3.40 and the part 3.36 → 3.44, nothing under 3. The gate is not passed by
    the number, because OUT and MOT, which contracts set, hold the decorations. Recommended: release with a recorded
    exception.
    Captures in `S/review/j3/deco/` (`run-deco.sh` inside `S/bin/capture.sh`; dev server on 8170 by exec, stopped by
    PID), boards in `S/review/j3/deco/boards/`, scores in `S/review/j3/deco/scores/scores.py`.
- **Job 4** (brief `docs/art-round/review-4.md`: the gate for world wave B, then RUNTIME's job 2) started 2026-12-08
  16:47 UTC by a new REVIEW agent. Branch `review` = `main-ipy06f` f04940b (world-b 6cbbaad, world-c 5df8af9 and
  runtime 680354a are in it). Before = `S/wt-review-before` (9183c2c), unchanged.
  - Job 4 scratch: `S/review/j4/` (`bin/`: `gen_scen_j4.py` writes `scen-j4.json`; `run.sh` = the dev servers on 8170
    (after) and 8171 (live) started with exec, each port checked by the Medieval and Gunpowder base sheets' byte
    sizes, rcap2.mjs with `--locks`, both servers stopped by PID; `chain-a.sh` the three battle batches A1-A3 inside
    `S/bin/capture.sh`; `wboard.py` job 2's sheet boards; `frames/`, `boards/`, `metrics/`, `logs/`).
  - The Keep reuses job 3's scenarios (`S/review/j3/m1/scen-m1.json`) with the tag `now`, so its boards have three
    rows: live, reviewed (b458a56), now.
  - Cleaned at the start: job 3's comparison builds `dist-d8739c2`, `dist-noport` and their `tree-*` exports, and the
    decoration re-check's raw frames (its boards are kept). `S/review/j3/dist-after` (a8ec763) is kept for RUNTIME's
    job 2 re-check.
  - **Item 1 done (18:30 UTC): wave B does not pass the gate** (3.10 -> 3.41 over 32 items, nothing under 3; S1 the
    forts, S2 the Star Fort's split and the Gunpowder starters); verdict 06c7795, complete with Customize (batch C,
    18:11-18:25) and the frame time (batch D, 18:25-18:29) at bbf0c27; messaged. For a re-check: the live frames of the
    `b_*`, `f_*`, `t_*` and `s_*` runs are kept in `S/review/j4/frames/*_before`.
  - **Item 2 done (18:55 UTC): RUNTIME's job 2 passes** (S2-1: 0 stand-ins in 9 slow Medieval runs, forced runs as
    before; nit 1 the layers at about 5.0 s; nit 3 the cards at about 3.9 s and on VS's first frame; nit 2 accepted
    as dropped). Batch E 18:32-18:47 (`S/review/j4/rt/bin/run-e.sh`, quiet); results `S/review/j4/rt/fix/`, boards
    `rt/boards/`. Build kept: `S/review/j4/rt/dist-after` (fdc94dd). All preview and dev servers stopped by PID.
  - **Job 4 is complete** (both items, verdicts messaged; afa7514). Open for a re-check: WORLD-B's fort pass (S1) and
    S2-1/S2-2. Kept for it in `S/review/j4/frames/`: every live run (`*_before`), and this round's after frames of the
    forts (`f_*_after`), the Star Fort (`b_star_fort_*_after`) and the Gunpowder starters (`t_gp1_phone_after`), so the
    re-check's boards can show live, this round and the pass (as job 3 did for the decorations). Scratch: 986 MB.
- **Job 5** (brief `docs/art-round/review-5.md`: RUNTIME's job 3, then WORLD-B's fort pass, then wave C's gate, each as
  its track delivers) started 2026-12-08 18:50 UTC by the same REVIEW agent. Scratch `S/review/j5/`. Branch `review`
  at `main-ipy06f` a2231fa (merged 20:33; later `main-ipy06f` commits are RUNTIME's job 4, other tracks' briefs and
  evidence, and no wave C art).
  - **Item 1 (RUNTIME's job 3) done at 19:50: it passes and can ship**, with one S2 for RUNTIME's next job (verdict at
    the end of Job 5's item 1). Builds: `S/review/j5/dist-final` (4b39f87) and live `S/review/dist-before` kept; the
    5cc82ca and fdc94dd builds deleted once item 1 was done; `j5/bin/serve.sh start NAME:PORT`
    (vite preview by exec, the entry script checked) and `stop NAME`; runners `pause5.mjs`, `frames5.mjs` (tables
    `ftable5.py`, `pieces5.py`), `pausecard5.mjs`; batches `run-*.sh`, chained by `chain5*.sh`.
  - **Item 2 (WORLD-B's fort pass) done at 20:45: wave B 3.41 -> 3.45, not passed by the number; recommended to ship
    with a recorded exception** (accepted, `main-ipy06f` b74a86e). Boards `S/review/j5/boards-i2/`, scores
    `S/review/j5/scores/scores5.py`; job 4's raw frames deleted once boarded (the boards stay in `S/review/j4/boards/`).
  - **Item 3 (wave C's gate) done at 21:00: 37 items 3.07 -> 3.44, not passed by the number; recommended to ship with a
    recorded exception** (the orchestrator's decision: waves B and C ship with recorded exceptions in the release
    candidate `main-ipy06f` 19bc466; the S2s and nits go to the finish wave). The Modern classic's frame time ran at
    21:18-21:21 UTC: no regression. Scenarios `S/review/j5/scen-c.json` (`j5/bin/gen_scen_c.py`); frames `S/review/j5/frames/`: the live side deleted
    once boarded, the `*_after` side (a2231fa) kept as a non-HD baseline on these seeds for Track HD's review; boards
    `S/review/j5/boards-i3/`; Customize `S/review/j5/screens/`; look_world `S/review/j5/metrics/lw_wc.json`; scores `S/review/j5/scores/scoresc.py`.
    `j5/bin/run-cap2.sh SCEN NAMES after[:tag],before[:tag] [OUT]` captures under any tag.
- **Job 6** (brief `docs/art-round/review-6.md`: RUNTIME's job 4, then the live game under the merged signature work,
  then the world HD tier) started 2026-12-15 09:15 UTC by a new REVIEW agent. Branch `review` = `main-ipy06f` d41d203
  (fast-forward; SIG-ART's aimData fix 722912f is in it). Before = live `main` 19bc466: `S/wt-review-before` was moved
  from 9183c2c to 19bc466 (detached) and given the after tree's probe page, so both trees capture with the same page.
  - Scratch `S/review/j6/`: `bin/` (`build.sh TREE NAME`, `serve.sh start NAME:PORT`/`stop NAME` for the production
    builds, `frames6.mjs` = RUNTIME's runner frozen, `accept7.py` my own countdown and Auto table, `auto7.mjs` the
    Auto verdict scenarios, `hudcards.mjs` = RUNTIME's, `gen_scen_j6.py` -> `scen-j6.json`, `run-cap6.sh`,
    `pairdiff.py` the frame pairs, `sheetcmp.py` the sheets' live clips, `chunks.py` the initial load, `legion7.mjs`
    the Legion's requests; `chain*.sh` the batches), `runs/`, `frames/`, `boards/`, `metrics/`, `shots/`, `logs/`.
  - Builds: `S/review/j6/dist-after` (d41d203), `dist-head` (05ed62d = `main-ipy06f` b6f4d52 merged at 10:36) and
    `dist-live` (19bc466), art and audio linked to each tree.
  - **Item 1 done (10:04 UTC): RUNTIME's job 4 passes and can ship** (fc8d611). **Item 2 done (12:50 UTC): `main-ipy06f`
    can ship with the signature work inside, at b6f4d52** (0 S1, 0 S2, 4 nits). **Item 3 done (14:30 UTC): the world
    HD tier can ship** once HD's 121ae43 is merged (0 S1, 0 S2, 4 nits), judged on fa94bbf: `S/wt-review-before` was
    moved to fa94bbf (detached) and built as `dist-hdfinal`. Item 3's tools: `bin/hdsheets.py`, `hdring.py`,
    `hdframepair.py` (the sheets), `gen_scen_hd.py` -> `scen-hd.json`, `rcap6.mjs`, `run-hdcap.sh`, `hdalign.py`,
    `hdpair.py`, `hdskins.py` (the look; frames `hdframes/`, boards `boards/hd/`), `hdrules7.mjs` (`--ranked`,
    `--shots`), `hdflow.mjs`, `hdonboard.mjs`, `hdcustom.mjs` (the rules and flows), `frames6hd.mjs`, `openhd.py`,
    `ft7.mjs`, `ft7_table.py` (the opening, frame time), `e2e/` and `run-memhd.sh` (HD's memory spec).
  - Cleaned at 12:47 (REVIEW was at its 1.5 GB): item 2's JPEG frames (the pair numbers are in `metrics/pair*.txt`,
    the boards in `boards/pairs/`, the lossless PNG frames kept), `dist-after`, and job 5's raw frames
    (`S/review/j5/frames`, boarded in `j5/boards-i3`; Track HD made its own 1x captures). Scratch now 769 MB.
  - Lessons: run each capture as its own `capture.sh` call behind a 1 s poll for free locks (`chain8.sh`), since
    others' quiet batches come back to back; and repeat a frame pair's live run before calling a difference real (the
    probe page's ambient phases follow the load order).
- **Job 7** (brief `docs/art-round/review-7.md`: item 55's look (POLISH), world wave D's gate, the HD release, the small
  live changes and the live game under the signatures round, then FACES' Medieval pilot when the orchestrator sends it)
  started 2026-12-21 10:30 UTC by a new REVIEW agent. Branch `review` = `main-ipy06f` ec1f521 (fast-forward). Live
  reference = `main` b6f4d52: `S/wt-review-before` moved from fa94bbf to b6f4d52 (detached), with the after tree's probe
  page, so both trees capture with the same page.
  - Scratch `S/review/j7/`: `bin/` (`build.sh TREE NAME` and `serve.sh start NAME:PORT`/`stop NAME`, job 6's for
    `j7/dist-*`; `scr7.mjs` every screen of the dev gallery with the text-fit facts of every visible text element,
    `fitdiff.py` their live/after diff, `scrboard.py` the pairs; `flow7.mjs` the splash, a battle's numbers and evolve
    banner, the capsule show, the Result over the battle, the rotate screen; `boot7.mjs` and `run-boot.sh` first paint;
    `violet.py` the colour literals by hue; `gen_scen_d.py` -> `scen-d.json` (wave D) and `gen_scen_j7.py` ->
    `scen-j7.json` (item 4), both for `run-capd.sh` (rcap6.mjs on the probe page; tags `before`, `after1x` with
    `worldhd=0`, `afterhd` with `worldhd=1`)), `runs/`, `frames/`, `boards/`, `metrics/`, `logs/`.
  - The probe page (uncommitted, both trees) takes `worldhd=0` now: the provider's `worldHd: false`, so the after tree,
    where the HD tier is released, can be captured at 1x beside live.
  - Builds: `dist-live` (b6f4d52) and `dist-after` (ec1f521), art and audio linked to each tree.
  - Cleaned at the start: job 6's `hdframes` (319 MB, boarded in `j6/boards/hd`).
  - **Item 1 done (13:38 UTC): item 55's look can ship** once POLISH's 9dd7992 (the profile name's line height) is
    merged and CI's ui-budget passes (0 S1, 1 S2: the violet scrim behind a Result that keeps its battle, confirmed on a
    real Ladder Victory at 14:18; 6 nits). **Item 2 done (13:45): wave D 3.02 -> 3.38 over 38 items, ship with a
    recorded exception** (0 S1, 3 S2: the standard bases' collapse kits are the old models', the bases, the traps; 2
    nits). **Item 4 done (14:12): passes but for 1 S1**, the determinism spec's bundle missing golden 18's fixture (the
    orchestrator's d45f374 adds it). **Item 3 done (14:20): the released world HD tier can ship** (0 S1, 0 S2).
    **Item 5 done (14:30): FACES' pilot can roll out** once lids stop following complexion (0 S1, 2 S2, 2 nits).
  - Judged on ec1f521 (items 1-4); `review` then merged main-ipy06f d91bc16 for item 5. d91bc16 adds HD's 45e506d (only
    an opening-age base's HD sheet lingers) and SIM's 1a9a78a (a drop-1 shove rule), which I did not re-check; CI on the
    release candidate covers the goldens and the determinism spec.
  - Later tools: `bin/cards8.mjs` (a card detail reached from the Card Album), `flow7.mjs` jobs `win`, `bubble` and
    `ladderwin`, `batchG.sh` (the Ladder Victory and a second live run as the control), `scores/scoresd.py` (wave D's
    scores, `scenes.json` the scenes').
  - Cleaned at 14:30 (the scratch was at 3.1 GB): the killed ui-budget run, the boarded JPEG frames of every capture (the
    lossless PNG frames kept) and the raw gallery screenshots (their facts, the 844 x 390 pairs and the crops kept).
    `S/review` now 1.8 GB.
  - Lessons: one chain at a time (a second chain with the same lock tag ran inside my own quiet batch); `serve.sh` keys
    its PID files by build name, so two scripts serving the same build stop each other's servers; the gallery's
    Result screens never draw the battle-behind variant, and its fixture saves never show the Medieval card names, so
    a flow capture has to cover them.
- **Job 8** (brief `docs/art-round/review-8.md`: POLISH's jobs 4-6, FACES' roll-out, WORLD-D's jobs 3 and 4, the live
  game under rounds 4-6, SIG-AI's jobs 2 and 3) started 2026-12-22 20:21 UTC by job 7's agent after a context reset.
  Branch `review` = `main-ipy06f` 85e8ae7 (fast-forward). Live reference = `main` 35372c9 (released 17:17 UTC):
  `S/wt-review-before` moved from b6f4d52 to 35372c9 (detached), with the after tree's probe page.
  - Scratch `S/review/j8/` (`bin/`, `logs/`, `runs/`, `frames/`, `boards/`, `metrics/`, `scores/`); `bin/` is j7's with
    the paths moved, plus `tests8.sh` (item 4's tests and the touched units'), `chainA8.sh` (both builds, then
    tests8), `chainB8.sh` (five `capture.sh` calls: the gallery on both builds at 844 x 390 and 1280 x 720, the flows
    `ladderwin,trays,slow,splash`, then `scen-j8.json` before and after at 1x). `flow7.mjs` gains `trays` (the
    onboarding battle at 667 x 375, 800 x 360, 844 x 390 and 1280 x 720 with the tray names' facts); `ladderwin` also
    sets the real Ladder Result's class to win and draw over its battle.
  - Cleaned at the start: j7's frames, builds and flow PNGs (`S/review` 1.8 GB -> 1.2 GB). Later (the log is
    `S/review/j8/logs/cleanup.txt`): the gallery's raw screenshots and pairs except the cited ones (contact boards and
    facts kept), the splash shots, jobs 4-6's boarded raw folders and old builds, job 8's two builds.
  - Later tools: `bin/chainB8b.sh` (the flows, then 14 battle scenes), `bin/chainC8.sh`, `chainD8.sh`, `chainF8.sh`,
    `chainH8.sh` (item 5's runs, `heavy.sh`), `bin/chainE8b.sh` and `bin/ballwatch.mjs` (item 5's replays in the app's
    replay viewer), `bin/chainU8.sh` (ui-budget), `bin/cmp_ordinary.py`, `bin/feat_by_complexion.py`,
    `bin/boards8.sh`; item 5's scratch scripts `item5/ordinary.ts` and `item5/ballmatch.ts` (copied into each tree's
    untracked `rvscratch/`).
  - Lessons: a capture chain file edited while it runs keeps running its old text (bash holds the old inode), so
    re-queue a changed chain instead; the War Path's tier V+ levels and both grids are the cheapest way to see what an
    ordinary player meets (about 10 minutes a tree at this load).
- **Job 10** (brief `S/briefs/review-10.md`, the review for release R2) started 2026-12-23 21:41 UTC by job 8's agent.
  Branch `review` = `orch-check` b1349a3 (round 8, fast-forward; it already held job 8's report). Before = live `main`
  35372c9 in `S/wt-review-before` (unchanged). Scratch `S/review/j10/` (`bin/`, `logs/`, `item1/`...); `S/review`
  may hold up to 2 GB this job. WebKit is not installed on this machine (CI-FIX found the same), so the WebKit sheet
  budget is judged the way CI-FIX measured it: Chromium with an iPhone Safari user agent, which takes WebKit's rules.
  - Item 1's bot batch: `bin/chainAI10.sh` runs `item1/botfeel.ts` (each tree's untracked `rvscratch/`) through
    `heavy.sh` on both trees, the same seeds; results `item1/feel_{after,before}.txt`.
  - State at 08:30 UTC on the 24th (after the container's restart overnight): every item has its verdict.
    - `review` is fast-forwarded to `orch-check` 459fd75, and `dist-after` is rebuilt from it.
    - The Q5 tray S2's names half is re-checked (POLISH job 9).
    - Open: the stills half (FACES' re-framed stills, POLISH job 10's portraits at CSS size x DPR). For it, run
      `bin/run-tray.sh <tag>` and `bin/run-tray2.sh <tag> 844x390 --insets 47` inside `capture.sh`.
  - Lessons:
    - From 23:30 to 00:20 the machine ran at load 45-50 (three ui-budget runs, Blender, tsx matrices). Specs then fail
      on test timeouts only: re-run them with `--last-failed` when the load drops.
    - A capture batch's first page on a cold dev server needs a long `goto` timeout (240 s here).
    - The dev gallery's VS states advance to the Result before a loaded page settles.
    - `?dev=1` alone opens the dev page list; the game needs `&game=1`.

## Job 1: the W4 review's fixes and two runtime fixes (before the next release)

Under review: `main-ipy06f` 247efa9 = 1d64c8a (the W4 review's fixes), 97eb915 (rifle dip), d9c16bf (opening bases).
Before = 9183c2c (live). Same seeds both sides, DPR 2, phone 844 x 390 and desktop 1280 x 720, x3 crops of the
game-scale frames, sheet boards at game scale (1.83 px/lu) x2-x5.

### 1. The W4 review's fixes (1d64c8a)

Battles: `cos_a` (seed 64: Ion Ranger and Graviton Halberdier beside the Star Legionnaire and Hover Tank, against
Crystal Guard, Void Skimmer, Nova Thrower, Asteroid Golem), `cos_c` (seed 66: Star Leviathan with Moonlings, against
the Mothership and a Star Fighter), `fsk_a` (seed 61: Space Cadet and Chrome Rail on the blue side against a plain
Pulse Trooper and Rail Gunner on the orange side), `fsk_b` (seed 63: Grandfather Clock against a plain Chrono Titan).
Phone frame runs (every 4th step) and desktop stills.

Scores, before → after (SS, MAT, SHD, OUT, READ, MOT; mean):

| Item | Before | After | What changed at game scale; what still holds it back |
|---|---|---|---|
| Star Leviathan (S1) | 3 3 3 4 3 4 = 3.33 | 4 3 4 4 4 4 = 3.83 | The speckle is gone: no dots on head or belly, no rows of short creases, no star dust. Broad folds (flank, neck, brow, cheek, each tail segment, back and crown) give the hull a structure that reads at phone scale; the constellations sit on the dark back stripe; the matte hull keeps the lit back from washing into a pale plateau. Holds back: the folds' lit lips are close to white at desktop scale, so they read a little as pale streaks rather than lit hide (nit A). |
| Grandfather Clock (nit 1) | 3 3 4 4 3 4 = 3.50 | 4 3 4 4 4 4 = 3.83 | The ivory dial with hands fills the halo: the legendary now reads as a clock at a glance, not as a brown gear. The dial is the brightest flat area of the unit, which is right for the sign. |
| Chrome Rail (nit 2) | 3 3 4 4 3 4 = 3.50 | 4 3 4 4 3 4 = 3.67 | The heat-sink fins stand 1.8x taller: a comb above the rails that breaks the silhouette. The sky band along the rails is hard to see at game scale. Still grey on grey beside the plain Rail Gunner; acceptable for an epic. |
| Space Cadet (nit 2) | 3 3 3 4 3 4 = 3.33 | 4 3 3 4 4 4 = 3.67 | The magenta barrel fins read at phone scale as the skin's sign (with the muzzle ring and antenna ball): a retro ray gun beside the plain trooper. |
| Ion Ranger (nit 3) | 4 3 4 4 4 4 = 3.83 | 4 4 4 4 4 4 = 4.00 | Two team-cloth ridges with lit upper edges and team-dark creases break the hood (flat 0.182 → 0.159, micro 4.33 → 4.59). Subtle at phone scale, visible at x3. |
| Graviton Halberdier (nit 3) | 4 3 4 4 4 4 = 3.83 | 4 4 4 4 4 4 = 4.00 | Two star-white bands break the long dark haft; the crescent's lit edge runs along its whole outer curve. Both read at x3, the bands also at phone scale. |

- Mean of the six changed items: before 3.56, after 3.83. No item under 3 in SS, MAT, SHD, OUT or READ: **the W4
  gate holds**. The Cosmic starters (Ion Ranger, Graviton Halberdier) are at 4.0.
- Checks (my own runs): `look_check --all-frames` on all six sheets, core and extras: colour rule at most 1.12%
  (Star Leviathan), the Halberdier's core 0.12% → 0.58%; Star Leviathan flat 0.206 / micro 3.68 / edge 0.464 /
  highlight 0.065 (core), on the rider floors (0.28 / 3.6 / 0.45 / 0.05). Skin parity (`skin_parity.py`, A5.8):
  Grandfather Clock IoU min 0.986, Chrome Rail 0.959, Space Cadet 0.968, weapon IoU 1.0 on all, all ok. Sheet pixels:
  Chrome Rail core +0.6%, extras -0.4%; Space Cadet core +0.5% (within +2%).
- Nit A (optional polish, no gate impact): the Star Leviathan's fold lips one value step darker (lilac rather than
  near-white), or the dark crease a little wider, so each fold reads as lit hide over a shadow rather than a pale
  line. Not needed for the release.
- Evidence: `S/review/boards/*_items.png` and `*_x4.png`/`*_x5.png` (sheet frames before above after),
  `S/review/boards/pairs/` (`cos_a_phone_*`, `cos_c_phone_*`, `fsk_a_phone_*`, `fsk_b_phone_*`, `*_desktop_*`: full
  frames and x3 crops), `S/review/boards/fsk_a_desk0_pair.png`, `S/review/metrics/` (look_check and parity output).

**Verdict, item 1: PASS.**

### 2. Runtime fix 1, the rifle dip (97eb915)

Method: the probe page logs every sim step the shooter's clip and frame drawn, the lean as drawn (`aimTilt`), and the
line from the muzzle as drawn to its target (`aim.ts` `lineDegXY`). Runs of 7 s (210 steps), shooter at level 1
against a level-10 flyer so it fires at least three times, before and after on the same seed; a tracked camera at
560 lu (about 1.6x game scale) and a game-scale run (923 lu) of the Ion Ranger and the Rifleman. "Miss" is the drawn
weapon's angle (clip aim plus lean, through the body) minus the shot's line, at the shot's impact frame.

| Shooter vs target | Lean under −1° on base-pose frames after an up-aimed shot (frames of 210) | Lean change between shots | Mean miss at the release (max) |
|---|---|---|---|
| Ion Ranger vs Attack Drone | 40 (1.33 s) → **0** | 28° → 14° | 6.5° (16.5°) → **20.5° (25.7°)** |
| Pulse Trooper vs Attack Drone | 59 (1.97 s) → **0** | 28° → 14° | 5.4° (17.4°) → **21.6° (28.3°)** |
| Rail Gunner vs Attack Drone | 22 (0.73 s) → **0** | 2° → **14°** | 3.0° (4.5°) → **26.9° (28.4°)** |
| Rifleman vs Gyrocopter | 122 (4.07 s) → **0** | 2° → **14°** | 0.5° (1.0°) → **22.1° (22.9°)** |
| Antimatter Rifler vs Asteroid Golem (ground only) | 0 → 0 | 8° → 8° | 0.1° → 0.1° (identical, as expected) |

- **What the fix set out to do, it does.** No lean under level on any base-pose frame after an up-aimed shot, for all
  four up-aimers (the Rifleman held its rifle in the ground for 4 of 7 s before). The lean never flips sign; its step
  per frame is at most 6° (10.4° before), so no pop at the clip changes. The ground-only shooter is unchanged frame for
  frame.
- **But the error moved into the shot.** An up-aimed variant may no longer lean down, and the clip is now chosen by
  what it reaches with a one-way lean. In these runs the flyer sits 19-26° above the up45 clip's raised muzzle,
  which that clip (drawn at 45°, lean 0) overshoots by 19-28°, and 36-41° above the level clip's lower muzzle, which
  the base clip (lean +14 at most, drawn 12-21°) undershoots by 16-28°. So the drawn rifle and its tracer now part by
  about 20-27° at every anti-air shot (0.5-6.5° before). At game scale the tracer visibly leaves the barrel sideways:
  `S/review/boards/dip/rifle_gamescale_shots.png`, `ion_impact_50-53.png`.
- **And the shooters with two aimed attack clips now rock.** The Rifleman and the Rail Gunner fired up45 on every shot
  before (lean −14, barrel 31-33°). Now the lean-aware choice sits on its boundary at these lines and alternates the
  base clip leaned up (barrel 12-15°) with up45 (45°): a 30° swing of the barrel and a 14° body rock from shot to shot
  at a hovering target. The Ion Ranger and Pulse Trooper still alternate (their attack_b has no aimed variant), now 0
  ↔ +14 instead of −14 ↔ +14.

**Verdict, fix 1: PASS for the release, with an S2 ask.** It is net better than live: the dip held the weapon under
level for 0.7-4.1 s of each 7 s run (10-58% of the time), pointing into the ground at a flyer, which reads as broken;
the new fault is confined to the shot's own frames and the weapon still points up at the flyer. But it is a visible
regression in shot alignment and steadiness and should be fixed in this round:

- **S2 ask (render/visuals, presentation only).** Let an aimed variant lean against its own way on its aimed frames
  only, and keep `aimedLean`'s one-way clamp for its base-pose frames (its first and last frames, which are the base
  clip's) and the gap between shots; the lean spring eases between them, so the body settles into the aim while the
  weapon swings up and stands up again in the recovery. With that, choose the clip with the two-way reach again (as
  before the fix), so a hovering target keeps one level. Acceptance on the probe runs (`S/review/scen-j1.json`
  `dip_*`, `aimgs_*`; `dipstats.py`, `shotlines.py`): no lean under 0 on a base-pose frame after an up-aimed shot
  (as now); miss at the release within 8° on aimed shots; the Rifleman and the Rail Gunner on one aimed level shot
  after shot; lean step per frame at most 6°.
- Evidence: `S/review/boards/dip/` (`ion_36-75.png`, `ion_shot_49-54.png`, `ion_impact_50-53.png`, `ion_92-99.png`,
  `*_cycle.png`, `rifle_gamescale_shots.png`), the logs `S/review/frames/{dip,aimgs}_*_{before,after}/aim.json`.

### 3. Runtime fix 2, the opening bases (d9c16bf)

Method: production builds of both trees (`vite build`, base `/ageborn/`, served by `vite preview`), a fresh browser
context per run (cold cache), CDP CPU 4x and network 1.6 Mbps down / 150 ms RTT (and 12 Mbps / 40 ms), phone 844 x 390
at DPR 2 (one desktop pair). The page boots under the throttle (Stone and Bronze, about 22 s), then the dev hook asks
for `quickBattle('standard.medieval')` (and `short.modern`); a sampler reads every ~50 ms the battle view's bases
(pending, alpha, mounts), the provider's live stand-in count, the countdown and the clock. Times are from the ask; the
battle screen is up at about 1.2-1.6 s. Script `S/review/fix2.mjs`, results `S/review/fix2/*/summary.json`,
`samples.json`, `responses.json`, screenshots `shot_*.jpg`.

| Run | Before (live): what the lane shows | After: what the lane shows |
|---|---|---|
| Medieval, 1.6 Mbps (1) | stand-ins 1.6 → 38.5 s, then the bases | **no base 1.4 → 18.6 s**, stand-ins 18.6 → 36.2 s, then the bases |
| Medieval, 1.6 Mbps (2) | stand-ins 2.1 → 37.3 s | **no base 1.2 → 18.5 s**, stand-ins → 36.7 s |
| Medieval, 1.6 Mbps (3) | stand-ins 1.7 → 36.3 s | no base 1.2 → 4.2 s, the bases fade in (no stand-in) |
| Modern, 1.6 Mbps | stand-ins 1.6 → 4.2 s | **no base 1.3 → 18.3 s**, stand-ins → 33.0 s |
| Medieval, desktop, 1.6 Mbps | stand-ins 1.5 s → past the run's 26 s | **no base 1.2 → 18.6 s**, stand-ins → past 26 s |
| Medieval, 12 Mbps / 40 ms | stand-ins 1.5 → 2.4 s | no base 1.6 → 3.0 s, fade in to 3.3 s (no stand-in) |

In every slow run the art wait gives up at 15.4-15.7 s ("3"), and the clock runs at 18.0-18.6 s.

- **Fast connection: the fix works as meant.** About 1.4 s of an empty slot during the art wait, then the real base
  fades in over 0.4 s, well before the countdown; no stand-in flash (live: 0.9 s of stand-ins, then a cross-fade).
- **Slow connection: worse than live.** In 4 of 5 slow runs the lane shows no base for about 17 s: the whole art wait
  and the whole "3, 2, 1, Fight!" countdown. No keep, no flag, no torch; the HUD is fully up meanwhile (both bases'
  bars at 100%, the cards, Council and Evolve, the clock frozen at 12:30), so it reads as **broken** (the base is
  missing), not as loading. At "Fight!" the stand-ins pop in anyway (the art wait gave up, as the commit intends) and
  stay until the real bases land at 33-37 s, as in live. Turrets: no mount markers in either tree until the battle
  runs (a pending base has no mounts, live's stand-in shows none either during the wait), so no difference there.
- **Cause: asked first, loaded last.** The base sheet's JSON arrives at 1.3-1.7 s, but its 42-44 KB PNG lands at
  32-37.5 s in 6 of 8 slow runs, after about 6-7 MB of unit sheets. World and unit sheets both load through Pixi
  `Assets.load`, whose image workers (4 here, `navigator.hardwareConcurrency`) take the newest request first
  (`WorkerManager._next` pops its queue). Asking for the base before the decks now puts its PNG at the bottom of
  that stack; in live it was asked after the decks and sometimes landed early (2.7 s in the Modern run). The same
  holds for VS's `prefetchMatch`, which asks for the base sheet with the unit sheets and waits at most 8 s.

**Verdict, fix 2: not as shipped. S1 ask before this release (or ship without d9c16bf):**

- **S1-a, bound the empty slot.** If the opening base sheet is not in about 1.5 s after the battle screen is up, draw
  the stand-in as live did (then cross-fade when the sheet lands). A slow load is then never worse than live, and a
  fast one keeps the clean fade-in.
- **S2-b, load the bases first for real.** Make the two opening base sheets (about 45 KB each) load before the decks'
  unit sheets: start the hold's unit requests once the base sheets are in (or after about 1 s), or load world sheet
  images outside Pixi's newest-first worker queue (`preferWorkers: false` for them, or a plain `fetch` plus
  `createImageBitmap`). At 1.6 Mbps and 150 ms the base would then land in well under a second, so the stand-in of
  S1-a would rarely show. Do the same in `prefetchMatch` for VS. Acceptance: at 1.6 Mbps / 150 ms / CPU 4x, the
  base PNG in under 2 s in 5 of 5 runs, both Medieval and Modern.
- Optional (nit) for the rare long wait: instead of nothing or the code stand-in, a soft interim in the base slot
  (a dust or haze bank at the base's footprint that the base fades in over), presentation only and a few KB.
- Crumble and collapse after a pending opening work: the player's own Medieval base, made from the sheet after a
  pending start, goes through 66/33/12% and collapses as live (`S/review/fix2/own_crumble_pair.png`).
- Evidence: `S/review/fix2/medieval_phone_wait.png` (live's stand-in vs the empty slot at 6 s; both at 18.3 s),
  `medieval_phone_timeline.png`, `fast12_open.png`, `crumble_after.png`.

### 4. Regression sweep

Future and Cosmic battles, phone and desktop at DPR 2, before and after on the same seeds (`S/review/scen-sweep.json`,
`scen-dmg.json`, the `down_*` runs in `scen-j1.json`):

- **Skins:** Synthwave, Kaiju Walker, Space Cadet, Chrome Rail and Grandfather Clock (Future), Starlight Legionnaire,
  Shadow Stalker and Classic Saucer (Cosmic) in mixed battles (`sweep_*`): all draw from their sheets, animate and
  die as before; only the three re-rendered skins differ.
- **Aim:** up-aimers as in item 2. Down-aimed flyers (Jetpack Trooper, Attack Drone, Star Fighter against ground
  troops): identical frame for frame before and after in these runs (their lines, -46° to -75°, are steeper than the
  down clips, so the new one-way rule never binds). The ground-only Antimatter Rifler: 210 of 210 frames identical.
- **Damage marks:** the Star Leviathan tracked from 100% to death (`dmg_lev_*`) and the Grandfather Clock from 100% to
  death (`dmg_clock_*`): marks and sparks on visible surfaces at every stage, on the new folds and beside the new
  dial; HP curves identical before and after (the sim is untouched).
- **Bases' crumble and collapse:** Future and Cosmic bases with four turrets through 60/30/10% and a collapse, phone
  and desktop (`base_*`): the same as live; the only pixel differences are flyers whose lean changed by the aim rule
  (an Attack Drone and a Star Fighter, a few degrees). In the app after a pending opening, the player's own Medieval
  base crumbles and collapses as live (item 3).
- Nothing broken by the fixes beyond what items 2 and 3 report.
- Evidence: `S/review/boards/sweep_*`, `base_*_pair.png`, `dmg_lev_stages.png`, `dmg_clock_stages.png`,
  `diff_base_*.png`.

### What I could not check

- Real devices (iPhone Safari, Android Chrome): all runs are Chromium with SwiftShader WebGL on this machine.
- The real network to GitHub Pages: fix 2 was measured on local production builds with CDP throttling (HTTP/1.1,
  six connections). The newest-first order is in Pixi's worker queue, so it holds on Pages too, but the exact times
  will differ.
- The VS flows (online Battle, War Path) on a slow network: not measured; from the code, `prefetchMatch` asks for
  the base sheet together with the unit sheets and VS waits at most 8 s, so a slow link can still open on a pending
  base there.
- A down-aimed shooter whose line lies between its level and down clips (the one-way rule would bind): not hit by
  these runs.
- Frame time and the memory e2e were not re-run (the sheets moved at most +0.6% in pixels; the runtime fixes add no
  textures). Sound was not judged. The Carbineer was not measured (the Rifleman stands for the brief's one Industrial
  or Modern rifleman).

## Verdict, job 1 (summary)

| Fix | Verdict | Asks |
|---|---|---|
| W4 review's fixes (1d64c8a) | **PASS** (6 items, mean 3.56 → 3.83, none under 3) | nit A (Leviathan fold lips) |
| Rifle dip (97eb915) | **PASS for the release** (no dip, no sign flip) | **S2**: shot alignment (20-27° off the tracer) and the Rifleman's and Rail Gunner's shot-to-shot rock |
| Opening bases (d9c16bf) | **Not as shipped**: fine on 12 Mbps, ~17 s empty base slot at 1.6 Mbps | **S1**: fall back to the stand-in after ~1.5 s; **S2**: load the base sheets first; nit: a haze interim |

Counts: 6 art items scored (6 pass); 2 runtime fixes (1 pass with an S2, 1 needs an S1); asks: 1 S1, 2 S2, 2 nits.

## Job 2: the gate for world wave A part 2 (Stone and Bronze)

Under review: `main-ipy06f` 05148a9 with WORLD-A's part 2 (29fafd4 Stone base S2, ef86ffe the 22 decorations, ee1cf34
and 7602333 the six base skins, 4577f27 the scene birds and Glacier Valley, 91fdfd6 the code flocks, 78d718b the
evidence). Before = 9183c2c (live). WORLD-A's claims: `docs/art-round/reports/world-a.md` (35 items, wave 3.05 →
3.51, nothing under 3).

Method: my own captures of both trees on the same seeds, at DPR 2, phone 844 x 390 and desktop 1280 x 720, game scale
(923 and 1,400 lu across), with x3 crops:
- the battle through the probe page (`S/review/j2/scen-j2.json`):
  - each base and skin with turrets on all eight mounts and a fort per side, at crumble 0 and 3 on both sides, 1 and 2
    on the blue side, and through the blue side's collapse;
  - the decorations, three per side on the bases' anchors;
  - the five scenes over the birds' loop (a 16-frame burst for the flap and a sparse run for the drift);
- Customize and Home through `tools/art/screenCapture.mjs`;
- sheet boards (before above after, composed as the game draws them at 1.83 px/lu) with `S/review/j2/wboard.py`.

### Checks I ran myself (no browser)

- `look_world.py` on all 35 sheets (22 decorations, the Stone base, 6 skins and their 6 kits) against 9183c2c:
  **no failure** (contract, pixels, colour, team per frame and visible, orange). Output
  `S/review/j2/metrics/look_world_all.json`. The numbers match WORLD-A's report (for example the Stone base's
  visible team 6.60% (6.55), orange 0.80 / 6.83 (0.80 / 6.77); the Ziggurat's orange 4.89 / 5.75 (13.47 / 13.39); the
  Knight Helm's visible team 30.56% (19.96), the Knight Statue's 18.50% (10.42)).
- `scenes/sizes.py`: OK; the five scenes 72.4-100.8 KB of 110, colour rule at most 1.07% on a strip.
- **Budgets:** decoration atlas `thumbs.webp` 89,620 B (87.5 KiB of 90, +10.2 KB over live); base-skin thumbnail
  atlas 64,476 B (63.0 KiB of 70); skin sheets 44.6-85.3 KiB of 100 (the Bone Lodge 48.2 → 85.3, the Acropolis
  46.3 → 77.3, the Ziggurat 63.5 → 76.5, the Mossy Den 49.4 → 60.1, the Colossus 39.8 → 44.6, the Frost Cave 54.6 →
  46.9); kits 9.1-10.7 KiB of 15. **All within budget.**
- Tests: the orchestrator's full suite on 98701e6 (05148a9 adds only the briefs): 348 files, 8,352 tests passed, 2
  skipped (`S/logs/fullsuite-98701e6.log`); typecheck clean. Not rerun (my branch adds only this report).

### What I captured

All under `S/bin/quiet.sh`, both trees, no failed run (scripts and logs in `S/review/j2/`):
- **Batch A** (`run-a.sh`, 28 runs): `b_<base>_{phone,desktop}` for the Stone base and the six skins. All eight mounts
  carry the age's turrets, a fort stands on each side; stills at crumble 0 (both sides), 1, 2, 3 (blue) and 3
  (orange); the blue side's collapse every 5 frames for 3 s.
- **Batch B** (36 runs): the decorations in battle (`d_1`-`d_4`: three per side on the anchors, phone and desktop) and
  the five scenes (`s_<age>_<scene>_{phone,desktop}`: WORLD-A's framings, a 16-frame burst for the flap, the drift to
  5 s).
- **Batch C** (`tools/art/screenCapture.mjs`, 26 screens a tree): Home; Customize's Decorations stage with all 24 props
  (eight groups on the phone, four on the desktop); the Bases page with each skin equipped (phone; four on the
  desktop) and its cards and thumbnails.
- **Batch D**: the code flocks in the real app (`flocks_app.mjs`: a Quick Battle in `w1.<age>`, desktop 1280 x 720
  with the HUD, 12 shots a second apart, the six ages with birds; the phone once) and the frame time (below).

### Scores

Mine, before → after (SS MAT SHD OUT READ MOT and the mean), at game scale: battle on the phone and the desktop with x3
crops, cross-checked on Customize's stage and in the thumbnails. MOT is unchanged where the motion did not change.
Script and table: `S/review/j2/scores/scores.py`.

| Group | Item | Before: SS MAT SHD OUT READ MOT (mean) | After (mean) | What holds it back |
|---|---|---|---|---|
| Base | Stone base (S2) | 3.5 3.0 3.6 3.8 3.4 3.5 (3.47) | 3.8 3.5 3.9 3.8 3.9 3.5 (3.73) | the strata stop at the turret boxes, so the column under the mounts reads plainer; the bands' lit lips are one weight (at desktop scale a little like drawn lines); the rock between bands is a flat fill |
| Decoration | Fern | 2.7 2.8 2.9 3.0 3.0 3.1 (2.92) | 3.4 3.4 3.5 3.2 3.4 3.1 (3.33) | the toadstools (5-7 lu) sit at the mound's front edge: a small pale accent at 50 px; the soft prop line |
| Decoration | Lion Statue | 2.7 2.8 2.9 3.0 2.9 2.9 (2.87) | 3.5 3.4 3.6 3.2 3.5 2.9 (3.35) | the darker mane reads; the marble ball on a marble plinth is a weak value step; no idle |
| Decoration | Knight Statue | 2.8 3.0 3.0 3.1 3.0 3.1 (3.00) | 3.6 3.5 3.6 3.3 3.7 3.1 (3.47) | the team-dark tabard is the strongest new shape of the batch; the grey body still close to its plinth |
| Decoration | Wise Owl | 2.9 3.0 3.0 3.1 3.1 3.1 (3.03) | 3.4 3.5 3.6 3.2 3.4 3.1 (3.37) | the gilt plate reads gold on dark; small (9 x 3.4 lu); the verdigris body stays mid-value |
| Decoration | Star Walker | 3.0 3.0 3.0 3.1 3.2 3.1 (3.07) | 3.4 3.0 3.0 3.1 3.3 3.1 (3.15) | shipped look: no lifts; the lilac planet reads on the dark plinth |
| Decoration | Hide Banner | 2.8 3.0 3.0 3.0 3.0 3.2 (3.00) | 3.1 3.0 3.0 3.0 3.0 3.2 (3.05) | shipped look; the cairn at the pole's foot is grey on the grey-brown ground: it reads on the stage, not at 50 px in battle |
| Decoration | Royal Standard | 2.9 3.0 3.0 3.1 3.1 3.2 (3.05) | 3.1 3.0 3.0 3.1 3.1 3.2 (3.08) | shipped look; the two-step foot inside the old outline is barely a change at game scale |
| Decoration | Regiment Colours | 2.9 3.0 3.0 3.1 3.1 3.2 (3.05) | 3.2 3.0 3.0 3.1 3.1 3.2 (3.10) | shipped look; the stone step and iron collar read as a grey band on the pole's foot |
| Decoration | Neon Banner | 3.0 3.1 3.1 3.2 3.2 3.3 (3.15) | 3.2 3.1 3.1 3.2 3.2 3.3 (3.18) | shipped look; the mint display on the foot reads as a thin mint line |
| Decoration | Iron Brazier | 2.8 3.0 3.0 3.0 3.0 3.3 (3.02) | 3.6 3.5 3.6 3.3 3.7 3.3 (3.50) | the pale hearth stone gives the prop a clear base and a value step; the best of the batch |
| Decoration | Gas Lamp | 2.8 3.0 3.0 3.0 3.0 3.1 (2.98) | 3.2 3.4 3.5 3.2 3.2 3.1 (3.27) | the sign (5.4 x 3.8 lu, about 10 x 7 device px) beside the dark post reads as a speck |
| Decoration | Plasma Brazier | 2.9 3.0 3.1 3.1 3.1 3.3 (3.08) | 3.4 3.5 3.5 3.2 3.4 3.3 (3.38) | the chrome collar reads as a light band; the orb and post as before |
| Decoration | Mammoth Tusks | 2.8 3.0 3.0 3.0 3.0 3.0 (2.97) | 3.2 3.0 3.0 3.0 3.1 3.0 (3.05) | shipped look; the dark knot at the crossed tips reads as a dark apex |
| Decoration | Knight Helm | 2.9 3.0 3.0 3.1 3.1 3.2 (3.05) | 3.6 3.1 3.0 3.1 3.5 3.2 (3.25) | shipped look, but the team heater shield on the post is a real new shape (and +10.6 points of team) |
| Decoration | Golden Cup | 2.8 3.0 3.0 3.0 3.0 3.0 (2.97) | 3.4 3.5 3.5 3.2 3.4 3.0 (3.33) | the green laurel at the bowl's foot reads; no idle |
| Decoration | Star Trophy | 2.9 3.0 3.1 3.1 3.1 3.2 (3.07) | 3.3 3.4 3.5 3.2 3.3 3.2 (3.32) | the cream moon on the pale orbit ring is a weak value step: in battle it reads as a brighter part of the ring (it shows on the desktop stage) |
| Decoration | Shield Rack | 2.9 3.0 3.0 3.0 3.0 3.0 (2.98) | 3.2 3.0 3.0 3.0 3.0 3.0 (3.03) | shipped look; the steel helmet on the post reads as a grey smudge over the crossed blades |
| Decoration | Olive Tree | 2.7 2.8 2.8 3.0 2.9 3.0 (2.87) | 3.5 3.5 3.5 3.2 3.5 3.0 (3.37) | the pale amphora at the trunk's foot reads; the canopy clumps take a lit top |
| Decoration | Topiary | 2.6 2.8 2.9 3.0 2.9 3.0 (2.87) | 3.5 3.5 3.6 3.2 3.5 3.0 (3.38) | the white dove is a clear value step on the dark hedge |
| Decoration | Potted Cactus | 2.8 3.0 3.0 3.0 3.0 3.0 (2.97) | 3.2 3.4 3.4 3.2 3.2 3.0 (3.23) | the pup is green on green: no value step at 50 px in battle (a ball at the rim on the desktop stage) |
| Decoration | Bonsai | 2.8 3.0 3.0 3.0 3.0 3.0 (2.97) | 3.5 3.5 3.5 3.2 3.5 3.0 (3.37) | the pale scholar's stone with its dark hole reads in the tray |
| Decoration | Crystal Flower | 2.8 3.0 3.0 3.0 3.0 3.2 (3.00) | 3.4 3.5 3.5 3.2 3.4 3.2 (3.37) | the shards give the pot a crown; they share the bloom's pale mint |
| Base skin | Frost Cave | 3.4 3.0 3.2 3.5 3.3 3.3 (3.28) | 3.6 3.4 3.6 3.5 3.6 3.3 (3.50) | the strata replace the dark flat stones; the grey rock is still large and plain between the ice |
| Base skin | Mossy Den | 3.7 3.2 3.2 3.5 3.5 3.4 (3.42) | 3.7 3.5 3.5 3.5 3.6 3.4 (3.53) | a finish change (the trunk's core shadow, moss clumps): small at game scale |
| Base skin | Mammoth Bone Lodge | 3.7 3.2 3.2 3.4 3.4 3.5 (3.40) | 3.7 3.5 3.5 3.4 3.5 3.5 (3.52) | the bones are cleaner and whiter, but the skull pile stays busy at phone scale; sheet 48 → 85 KB for a small step |
| Base skin | Gilded Ziggurat | 3.7 3.3 3.3 3.5 3.5 3.5 (3.47) | 3.7 3.5 3.5 3.5 3.7 3.5 (3.57) | the duller terracotta clears the blue side of orange (13.5 → 4.9%) but the tiers lose a little warmth |
| Base skin | Acropolis Temple | 3.7 3.2 3.2 3.5 3.5 3.5 (3.43) | 3.7 3.4 3.7 3.5 3.6 3.5 (3.57) | the cliff's masses are modelled now (the clearest step of the six); the marble temple as before |
| Base skin | Colossus Lighthouse | 3.8 3.4 3.3 3.6 3.6 3.6 (3.55) | 3.8 3.5 3.5 3.6 3.6 3.6 (3.60) | a finish change on the tower and blocks; nearly the shipped look at game scale |
| Scene | Stone classic: crows | 2.3 2.8 2.8 3.0 2.0 3.0 (2.65) | 3.5 3.2 3.2 3.4 3.8 3.7 (3.47) | birds now (V, M, down, glide); 15-20 CSS px, soft at the props atlas' density |
| Scene | Glacier Valley: eagle, crevasses | 3.0 3.0 3.2 3.2 2.8 3.0 (3.03) | 3.5 3.2 3.3 3.4 3.6 3.6 (3.43) | the eagle soars broad and dark over the ice; the crevasse rows vary but still read as rows of dashes |
| Scene | Sabre Savanna: vultures | 2.3 2.8 2.8 3.0 2.0 3.0 (2.65) | 3.5 3.2 3.2 3.4 3.8 3.6 (3.45) | birds now; dark on the pale sky |
| Scene | Aegean Harbour: gulls | 2.3 2.8 2.8 2.8 2.0 3.0 (2.62) | 3.5 3.3 3.2 3.2 3.6 3.7 (3.42) | gulls now (white, grey wings, dark tips); pale on a pale sky, so the edge is soft |
| Scene | City Siege: crows | 2.3 2.8 2.8 3.0 2.0 3.0 (2.65) | 3.5 3.2 3.2 3.4 3.8 3.6 (3.45) | birds now, dark on the walls |
| Flocks | Code flocks (six ages) | 2.2 2.5 2.5 3.0 1.8 3.0 (2.50) | 3.6 3.1 3.1 3.4 4.0 3.7 (3.48) | a school of fish became a flock of birds in loose V, each in its own phase |

**Part 2's mean over 35 items: 3.03 → 3.36.** By group:
- the Stone base 3.47 → 3.73;
- the 22 decorations 3.00 → 3.27 (the 14 lifted 2.97 → 3.36; the 8 that kept the shipped look 3.04 → 3.11);
- the six skins 3.43 → 3.55;
- the five scenes' birds 2.72 → 3.44;
- the code flocks 2.50 → 3.48.

Everything but the decorations: 3.09 → 3.52. Every item is better than live, and none sits under 3 in SS, MAT, SHD,
OUT or READ (seven decorations sit on 3.0 in one or more).

Against WORLD-A's own scores (3.05 → 3.51): within about 0.1 on the base, the skins, the scenes and the flocks. On the
decorations I am 0.2 lower (3.27 against 3.47), and that decides the gate. A decoration is about 50 CSS px tall in a
phone battle (100 device px, the 1x sheet drawn 1.49x), and at that size the lifts read as a slightly crisper prop
rather than a new one. Eight of the 22 new shapes do not read there (below), and the eight kept-look props changed
little. Their outlines are the shipped prop line, a mid-value line with a soft fringe, so OUT moves by 0.2 at most.
The desktop Customize stage draws them about 1.5 times larger; there most new shapes show, and I credited that in SS.

### The gate (audit 7.4)

- No item under 3 in SS, MAT, SHD, OUT or READ: **met**.
- The part's mean at least 3.5: **not met: 3.36** (4.85 item-points short; with the other 13 items as they are, the
  decorations would need a mean of 3.49).
- The Stone base held to 3.8 in spirit: **3.73, accepted.** S2 is closed: the dashes are gone, and broad strata with a
  lit top and a dark underside read at phone scale. What keeps it under 3.8 is the plain turret boxes (by design) and
  MOT (as in part 1).

**Verdict: part 2 does not pass the gate.** The base, the six skins, the five scenes' birds and the code flocks would
pass on their own (13 items, 3.52, nothing under 3). The 22 decorations hold the part under 3.5.

### The decorations: the new shapes at 50 px, and the team trade

The pilot review's S2 asked every decoration for a new shape of at least 4 lu with a clear value step at about 50 px.
In a phone battle (`S/review/j2/boards/deco/d1-d4_phone.png`, `weak_shapes_x4.png`):
- **Reads clearly (9):**
  - the Knight Statue's tabard;
  - the Wise Owl's plate;
  - the Iron Brazier's hearth stone;
  - the Knight Helm's team shield;
  - the Golden Cup's laurel;
  - the Olive Tree's amphora;
  - the Topiary's dove;
  - the Bonsai's scholar's stone;
  - the Lion's darker mane (its ball is marble on a marble plinth).
- **Reads weakly (5):** the Fern's toadstools, the Star Walker's planet, the Plasma Brazier's collar, the Mammoth
  Tusks' knot and the Crystal Flower's shards.
- **Does not read at 50 px (8):**
  - the Hide Banner's cairn (grey on the grey ground);
  - the Royal Standard's two-step foot;
  - the Regiment Colours' step and collar;
  - the Neon Banner's display (a thin mint line);
  - the Gas Lamp's sign (3.8 lu tall: about 7 device px);
  - the Star Trophy's moon (pale on the pale ring);
  - the Shield Rack's helmet (a grey smudge on the blades);
  - the Potted Cactus's pup (green on green).

  Most of these show on the desktop Customize stage (`boards/screens/deco_*_desktop_stage.png`).

**The team trade (the brief's question).** Keeping team share is right: "never less team than today" is a contract, and
on these eight props the team colour is the point. But keeping the shipped look is not the only way to keep the share.
As built, it leaves them as the part's weakest items (3.03-3.25, mean 3.11), with new shapes that mostly vanish at
game scale. A better answer is already in this wave:
- the Knight Helm put its new shape in the side's colour: +10.6 points of team, the best of the eight at 3.25;
- the Knight Statue's team-dark tabard paid for the full lifts: +8.1 points, 3.47.

So pay for the lifts with team area instead of skipping them:
- **Make the new shape carry team where it fits:** the tusks' leather knot in team-dark; a team plume on the rack's
  helmet, or a second shield in team; a team patch or stripe on the Star Walker's suit; a team-dyed strip on the Hide
  Banner's cairn.
- **Or grow the small team zone** by the 1.6-2.5 points the lifts cost: the sun disc, the chest badge, the tusks' and
  the rack's shields.
- **On the three banners** (team cloth 48-67%): lift only what is not cloth (pole, finial, foot, plinth: kinds, cavity,
  top light, core shadow). Try leaving the cloth's material as shipped (no team kind, `team_core` 0) and measure with
  look_world. The foot's new shape can then be a real value step (for example a pale dressed-stone block under a
  dark collar), where today it hides inside the old outline.

### Findings by severity, with asks

**S1 (before part 2 can pass): the decoration pass** (WORLD-A; presentation only; re-render, look_world against
9183c2c as before, the atlas within 90 KB):
- **S1-a:** the eight kept-look props to the standard with their team share kept, as above.
- **S1-b:** every new shape a clear value step at 50 px in a phone battle. The step must be at least 6 lu across its
  short side where the prop allows, and light on a dark part or dark on a light one (not the prop's own value). This
  covers the eight in the third list above, and the weak five where it is cheap. On the banners and the
  small-team-zone props the step goes inside the old outline or is paid with team area (S1-a). For example:
  - the Gas Lamp's sign 8 x 5 lu in cream with a dark rim (or lit glass);
  - the Cactus's pup with its own pink bloom, or a pale saucer under the pot;
  - the Star Trophy's moon in warm gold off the pale ring;
  - a pale limestone cairn with dark gaps;
  - the rack's helmet with a dark visor slot or a team plume.
- **Target:** the decorations' mean 3.5 (each at least 3.3). By my estimate S1-a and S1-b alone bring them to about
  3.40 and the part to about 3.44. The rest has to come from the lifted props whose only change reads small at 50 px
  (the Fern, the Lion's ball, the Owl, the Cup, the Plasma Brazier, the Crystal Flower): a stronger top-light and
  shadow split, or a second clear accent.
- **Acceptance:** my re-check on the same scenarios (`S/review/j2/scen-j2.json` `d_*`, `screens-j2.json` `deco_*`; the
  before frames are kept); the part's mean at least 3.5 with nothing under 3.

**No S2.**

**Nits (optional, no gate impact):**
1. **The Stone base:** a few strata lips with a chipped or darker edge, so that at desktop scale the bands read as rock
   ledges rather than drawn lines.
2. **Glacier Valley:** the crevasse rows vary now but still read as rows of dashes. Fewer, longer, curved crevasses
   with a lit lip would read as ice.
3. **The code flocks** fly 420-520 lu up. In the desktop game they cross half under the HUD's top-left panel and
   behind the timeline's home button (`boards/flocks_app_desktop_a.png`, `_b.png`), and a phone never sees them. A band
   60-100 lu lower would show them fully under the HUD and give the phone's sky some life. That is drift code, not path
   data, so it needs the orchestrator's approval.
4. **Home and the War Path (UI, outside part 2):** their birds (`src/ui/screens/warPath/skyArt.tsx`, `Flock`) still
   draw the side view, which at Home's size reads as a fish next to the battle's new gull-wing birds
   (`boards/screens/home_phone_leftedge_x3.png`, Reduce motion on; judge them in motion too). Align them with the
   gull-wing look when the UI is next open.
5. **Sheet sizes:** the Bone Lodge's sheet grew from 48 to 85 KiB and the Acropolis's from 46 to 77 KiB, for a small
   step at game scale. Both are within budget, but an equipped skin's sheet is what a war's opening waits for (job 1's
   S1-a and S2-b). If a lower palette or dither setting brings them nearer 65 KiB with no visible loss, take it.

Seen, out of scope: Medieval's classic scene and the other side-view scenes keep their fish-like birds until their
waves (WORLD-A's list of ten).

### The contracts in battle

- **Mounts:** all eight turrets sit on their mounts on the Stone base and on all six skins, before and after alike,
  through crumble 0-3; the forts stand in place.
- **Flags, lights and smoke:** present and placed as before on every base and skin, on both sides. The horn is
  contract-equal (look_world, `hornLu`) but not seen, because it plays on an event.
- **Footprints:** the skins' silhouettes match before and after at game scale on both sides, and the skins' footprint
  test passes in the suite.
- **Crumble and collapse:** every base and skin crumbles through stages 1-3 and collapses as live, with the new kits
  (the Colossus's kit is unchanged byte for byte): `boards/bases/*_crumble.png`, `*_collapse.png`.
- **Team colours and the orange check by eye:** the team zones read blue and orange on both sides, and no part of a
  blue-side skin reads as the orange team. Two blue-side parts are duller than live, which helps: the Ziggurat's
  terracotta (look_world orange 13.5% → 4.9%) and the Bone Lodge's beads (0.63% → 0.54%).
- **Decorations:** on both sides' anchors, mirrored for side 1, with the team zones tinted per side.

### Frame time

I measured the Stone classic, the scene every new player sees, with WORLD-A's method (`S/review/j2/ft.mjs`: the
sandbox's real-sim battle, phone 844 x 390 at DPR 2, CPU 4x, 15 s windows, the two trees alternating, three pairs).
Results (`S/review/j2/metrics/ft_classic.json`):
- before: 72.8, 69.0 and 67.3 ms (mean 69.7);
- after: 65.3, 69.4 and 65.1 ms (mean 66.6);
- the median is 66.7 ms in all six runs; p95 is 100 ms (one before run 150).

No change beyond the noise, which confirms WORLD-A's result.

### What I could not check

- **Real devices:** SwiftShader WebGL on this machine only.
- **Home:** it shows no decorations and no base skins (the hub draws its own island), so I judged the decorations in
  battle and on Customize. Home is unchanged by part 2: the only differences are the generated name and the tooltip.
- **The decorations' motion over a full cycle:** I captured three frames a side, so the sway, flicker and banner loops
  were not judged at length (MOT as WORLD-A's, which did not change).
- **The horn** (it plays on an event); **sound** (no change); **memory** (the sheets' pixels are 0.71-1.0 of live, so
  it cannot grow).

## Verdict, job 2 (summary)

| Group | Items | Before → after | Verdict |
|---|---|---|---|
| Stone base (S2) | 1 | 3.47 → 3.73 | S2 closed; 3.8 in spirit accepted |
| Base skins | 6 | 3.43 → 3.55 | at the standard |
| Scene birds and Glacier Valley | 5 | 2.72 → 3.44 | birds now, none under 3 |
| Code flocks | 1 | 2.50 → 3.48 | birds now, none under 3 |
| Decorations | 22 | 3.00 → 3.27 | under the bar: **S1** (S1-a the eight kept-look props, S1-b the new shapes at 50 px) |
| **Part 2** | **35** | **3.03 → 3.36** | **gate not passed** (mean under 3.5; nothing under 3) |

All checks are green: look_world 35 of 35, sizes, every budget, the suite, and the frame time. There is no regression
and no broken contract, and every item is better than live.

Counts: 35 items scored; 0 items under 3; asks: 1 S1 (in two parts), 0 S2, 5 nits.

The 13 items other than the decorations would pass on their own. Whether part 2 waits for the decoration pass is the
orchestrator's call. The decorations are a strict improvement over live, so shipping them earlier would need a
recorded exception; I recommend running the decoration pass alongside RUNTIME's fixes, so that job 3 re-checks both
together.

## Job 3: Track RUNTIME's fixes, then world wave B's milestone 1

Under review first: `main-ipy06f` a8ec763 with RUNTIME's fixes (abee586 S1-a, ac3152f S2-b, c0cd3cb the aim, d8739c2
the refinements) and the orchestrator's 6984c46 (a card portrait asks for its still and its team layer at once).
Before: live 9183c2c, and job 1's own runs of 247efa9. RUNTIME's claims: `docs/art-round/reports/runtime.md`.

### 1. The opening bases (S1-a and S2-b)

Method: job 1's `fix2.mjs` with RUNTIME's request times, plus a sample on every animation frame (so the view's first
frame is caught), the opening wait's timer, the HUD cards' portraits as drawn (an `img` in each card), and a route that
holds back or blocks the opening age's base PNG (to force the S1-a path). Production builds served by `vite preview`:
after = a8ec763, live = 9183c2c; a fresh browser context per run, CDP CPU 4x, phone 844 x 390 at DPR 2 (and one
desktop pair), the slow link 1.6 Mbps / 150 ms RTT and the fast link 12 Mbps / 40 ms; times in seconds from the
battle's ask. Script `S/review/j3/bin/fix2.mjs`, table `optable.py`, results `S/review/j3/fix2/*/summary.json`.
Batch A's four screenshot runs (r1) overlapped another track's `tsc` and are left out of the timing numbers; their
pictures are used.

Batches: A (21 runs), A3 (a controlled comparison: a8ec763, d8739c2 with its own Keep and turret sheets, and a8ec763
without 6984c46, alternating), A2 (live repeats, screencasts of every frame the page draws, the War Path's VS flow).

#### S1-a, the bounded empty slot (abee586, d8739c2)

Forced runs (the opening age's base PNG held back by a route, after = a8ec763, phone):

| Run | View's first frame | Stand-ins fade in | Sheet lands / its bases drawn | Stand-ins gone |
|---|---|---|---|---|
| slow link, PNG held 6 s | 0.77 | 2.33 (1.56 after the first frame) | 8.09 / 8.31 | 8.59 |
| fast link, PNG held 4 s | 0.81 | 2.38 (1.57 after) | 4.92 / 5.58 | 5.71 |
| slow link, PNG blocked | 0.83 | 1.93 (the load failed at 1.45) | never | kept to the end (26 s) |
| fast link, natural (3 runs) | 0.74-0.79 | none | 1.54-1.80 / 2.24-2.30 (1.50-1.54 after) | - |

- **The mechanism works as asked.** The empty slot ends about 1.5 s after the view's first frame (to the sampler's
  resolution), the stand-ins fade in on their slots over 0.4 s, and the sheet's bases cross-fade over them when it
  lands (`boards/open/hold6_after_phone.jpg`); a failed sheet shows the stand-in at once, and the opening gate opens at
  the failure (the decks' sheets were asked for at 1.86 s). The fast link keeps the clean fade-in: no stand-in in 3 of
  3 runs.
- **Note on the first frame:** RUNTIME's report has the first frame at 2.4-2.6 s; on my runs the view draws its first
  frame at 0.7-1.3 s (a sample on every animation frame, and the wait's timer is seen set from that frame on). That
  difference matters below.

**But on the slow link the bound and the base's arrival coincide** (natural runs, no route):

| Build (Medieval, phone, 1.6 Mbps) | Runs | Base PNG done | Base on screen | ... after the first frame | Runs with a stand-in flash |
|---|---|---|---|---|---|
| after a8ec763 | 7 | 1.70-2.31 | 2.37-4.47 | 1.43-3.21 | 3 (r2: 3.05-4.55; r4: 2.33-2.86, handed over half faded; r7: 2.44-3.03) |
| after a8ec763, desktop | 1 | 1.88 | 3.60 | 2.74 | 1 (2.70, cross-faded out by 3.85) |
| d8739c2 (RUNTIME's measured commit, its own Keep sheet) | 3 | 1.53-1.91 | 2.27-3.04 | 1.44-2.02 | 1 (2.54-3.04) |
| a8ec763 without 6984c46 | 3 | 1.72-1.74 | 2.45-2.47 | 1.58-1.67 | 0 |
| after a8ec763, Modern | 5 | 1.50-1.62 | 2.25-2.49 | 1.41-1.55 | 0 |

The screencast runs (batch A2, whose encoding adds some load) flashed in 1 of 2 Medieval phone runs, the desktop run
and the one fast-link run, and not in the Modern run.

On this phone profile (CPU 4x) the base sheet's PNG is in 0.9-1.5 s after the view's first frame, and the base reaches
the screen another 0.6-2.2 s later: the PNG is decoded, the sheet parsed and the base built on a main thread that is
busy with the battle's first frames, the HUD, the card portraits and the backdrop layers (a PNG done at 8.1 s in the
held run is on screen 0.2 s later). So the base lands 1.4-2.0 s (once 3.2 s) after the first frame, right at the 1.5
s bound, and in 5 of 14 slow Medieval runs (3 of 7 after, 1 of 3 on d8739c2, 0 of 3 without 6984c46, and the desktop
run) the stand-in faded in and was replaced 0.3-1.5 s later: the base changes shape twice in the first three seconds.
RUNTIME's runs drew the base about 1.2 s after their first frame and never hit it; the race is in the design, not in
6984c46 or the new Keep sheet (d8739c2 flashes too; the runs without 6984c46 did not, but 3 runs cannot tell those
apart).

**What it looks like** (screencasts: every frame the page draws, from the ask, `fix2c.mjs --cast`;
`boards/open/cast_c1_base_live_vs_after.jpg`, `cast_after_c1_flash_base.jpg`):
- The view draws its first frame about 0.5 s before the player sees the battle: until then the title screen is still
  painted over it (after: view 0.73 s, battle on screen 1.21 s; 0.88 and 1.39 s in the second run; live 1.12 and 2.00
  s). The wait's 1.5 s therefore gives the player only about 1.0 s of battle before the stand-in.
- Then the slow opening reads: about 1.2 s of a bare lane end (no base, no flag, no brazier: the pending base has no
  dressing either) with the whole HUD up, then a translucent stand-in keep for about 0.4 s, then the new Keep. Three
  states of the player's base in 1.7 s, and the middle one a different building. Live shows its stand-in from the
  battle's first frame and keeps it (this run: all 20 s).
- In the run without the flash the base faded in 1.2-1.5 s after the battle was on screen. Counted from the painted
  battle screen, the bound would have missed the flash run above by 10 ms (base at 2.70 s, bound at 2.71 s).

#### S2-b, the bases load first (ac3152f, d8739c2), and 6984c46

| Build, opening, link | Runs | Base PNG done | Bases on screen | Cards drawn: first / all four | Backdrop layers done | Countdown "3" / clock |
|---|---|---|---|---|---|---|
| after a8ec763, Medieval, 1.6 Mbps | 7 | 1.70-2.31 (6 of 7 under 2 s) | 2.37-4.47 | 2.81-3.68 / 4.47-8.07 | 8.74-9.57 | 15.32-15.56 / 17.76-18.16 |
| after a8ec763, Modern, 1.6 Mbps | 5 | 1.50-1.62 (5 of 5) | 2.25-2.49 | 2.68-3.00 / 7.80-8.14 | 9.28-9.54 | 15.38-15.47 / 17.89-18.40 |
| d8739c2, Medieval, 1.6 Mbps | 3 | 1.53-1.91 (3 of 3) | 2.27-3.04 | 8.54-9.29 / 8.98-11.20 | 8.37-9.03 | 15.36-15.46 / 17.77-18.21 |
| a8ec763 without 6984c46, Medieval, 1.6 Mbps | 3 | 1.72-1.74 (3 of 3) | 2.45-2.47 | 8.45-9.19 / 10.21-10.87 | 8.60-8.94 | 15.35-15.41 / 17.79-18.14 |
| live 9183c2c, Medieval, 1.6 Mbps | 2 (r1 overlapped) | 3.91; not in 24 s (r1 4.38) | stand-ins from the first frame (1.1 s) to 4.38; to the end | 6.92-7.50 / 7.68-8.61 | 6.04-6.68 | 15.46-15.49 / 17.99-18.25 |
| live 9183c2c, Modern, 1.6 Mbps | 1 (r1 overlapped) | not in 24 s (r1 4.42) | stand-ins to the end (r1: to 4.82) | 7.62 / 8.41 | 6.37 | 15.52 / 18.37 |
| after a8ec763, Medieval, 12 Mbps | 3 | 1.54-1.80 | 2.24-2.30 (fade-in) | 1.47-1.60 / 1.47-1.60 | 1.82-2.10 | 6.21-6.26 / 8.69-9.01 |
| live 9183c2c, Medieval, 12 Mbps | 1 | 2.59 | 2.71 (stand-ins from 0.94) | 2.13 / 2.34 | 2.60 | 5.58 / 8.37 |

- **The acceptance (the base PNG under 2 s in 5 of 5, Medieval and Modern): met in intent, 11 of 12 on the number.**
  The opening's base sheet is now its first request (JSON and PNG at 0.5-0.9 s, before everything else) and is in at
  1.50-1.81 s in 11 of 12 slow runs (Medieval 6 of 7, Modern 5 of 5); the one miss, 2.31 s, is the run whose set-up
  held the page longest (first frame 1.26 s). The fast link gives the same 1.54-1.80 s: what is left is the phone's
  main thread (the fetch's body is read there), not the network order this ask was about. Live today: 3.9-4.4 s in 3
  of 9 slow runs, not within the run (20-26 s) in the other 6 (job 1: 32-37 s in 6 of 8). RUNTIME's own build d8739c2
  measures the same on today's machine (1.53-1.91 s), so nothing regressed since.
- **The cards (6984c46): yes, back to about live's time, and the first ones much earlier.** All four portraits are
  drawn at 7.8-8.1 s (live 7.7-8.6; d8739c2 and a8ec763 without 6984c46: 9.0-11.2) and the first at 2.7-3.7 s (live
  6.9-7.6; without 6984c46 8.5-9.3).
- **The backdrop layers** land at 8.7-9.6 s against live's 6.0-6.7 s, as RUNTIME reported. They cross-fade in over 0.3 s
  over the code-painted stand-in of the same scene, which differs only in small props (a wheel, a sheep, pennants on
  the far castle), before the countdown in both trees (`cast_c1_backdrop_live_vs_after.jpg`): hardly visible. Nit.
- **The countdown and the clock** are unchanged on the slow link (the art wait gives up at 15.3-15.6 s, the clock runs
  at 17.8-18.4 s in every build). On the fast link the countdown starts 0.6 s later than live (6.2 against 5.6 s): the
  decks' sheets start once the bases are in. Nit.
- **Against live before the countdown:** from about 3 s on the after build is better in every frame: the real base
  (the new Keep) instead of the stand-in (live kept its stand-in for the whole 20-26 s of 6 of 9 slow runs), and card
  portraits from about 3 s instead of 7.5 s. The first 1.5-2 s are worse: the bare lane end, and in about a third of
  the slow Medieval runs the stand-in flash (S1-a above). Nothing else looks worse.
- **VS's warm-up (`prefetchMatch`)**, reached through the real UI: a save past the Stone and Bronze War Path regions,
  the map, Medieval L1 (`w1.medieval`), Play, VS, the battle, with the throttle from the tap
  (`S/review/j3/bin/vsrun.mjs`, `cast_vs_live_vs_after.jpg`). Both trees: VS up for about 10 s, then the battle opens
  on the real bases at once (no empty slot, no stand-in); the countdown at 23.9 s. The map had already loaded the
  Medieval base sheet (unthrottled, 9 s before Play), so this run does not test a cold base sheet behind VS; RUNTIME's
  unit test covers that order. Seen on the way, the same in both trees: the War Path battle's card portraits are asked
  only when the battle opens and queue behind the decks' sheets VS started, so the cards show role glyphs until 27-29 s,
  after "Fight!" (nit).

### 2. The aim (S2: c0cd3cb, d8739c2)

Method: job 1's probe runs on a8ec763 (`scen-j1.json` `dip_*`, `aimgs_*`, `down_*`; `rcap.mjs`; 30 fps; phone at DPR
2, the tracked camera at 560 lu and game scale at 923 lu). The probe page now also logs whether an aimed clip draws its
base clip's frame (`basePose`, read from the sheet, not guessed from the frame index) and the shot's release time.
Numbers by `S/review/j3/bin/aimstats.py` (job 1's `dipstats.py` and `shotlines.py` measures, the miss taken on the last
frame of the impact hold) and RUNTIME's `aim_compare.py` for the shooters that must not change. Logs
`S/review/j3/frames/*_j3/aim.json`; boards `S/review/j3/boards/aim_*.png`.

| Run | Clips, shot by shot | Miss at the release, aimed shots (deg) | Base-pose frames after an up-aimed shot: lean under 0 | Largest lean step (deg/frame) |
|---|---|---|---|---|
| dip_rifle | b_up45, up45, b_up45, up45 | -1.0, -1.5, +0.4, -0.5 | 0 of 20 (the death: below) | 5.5 |
| dip_rail | b_up45, up45, b_up45 | +4.5, +1.5 (third: the target was gone) | 0 of 133 (walk, idle, base-clip frames) | 5.5 |
| dip_ion | c_up45, up45, b, up45, b, up45, b | -0.8, +4.4, +4.4, +3.7 | 0 of 30 | 6.0 (attack_b's lean-in, as live) |
| dip_pulse | c_up45, up45, b, up45, b, up45, b | +2.1, +4.1, +7.3, +4.5 | 0 of 30 | 6.0 (the same) |
| aimgs_rifle, aimgs_ion (game scale) | as dip_rifle, dip_ion | as dip_rifle, dip_ion | 0 of 20, 0 of 19 | 5.5, 6.0 |
| down_jet, down_drone, down_fighter, dip_ground | | | | 0 of 181, 181, 181 and 211 frames differ from job 1's logs of both 9183c2c and 247efa9 |

Job 1 measured 20.5 degrees of miss on average (max 25.7) on 247efa9, and live's dip (122 base-pose frames under -1 for
the Rifleman). Against job 1's acceptance:
- **No lean under 0 on a base-pose frame after an up-aimed shot:** met in every run (0 of 213 frames in the dip runs
  and 0 of 39 at game scale, the deaths aside).
- **The miss at the release within 8 degrees on aimed shots:** met: 0.4-7.3 degrees, mean 2.9 over 14 aimed shots.
- **The Rifleman and the Rail Gunner on one aimed clip, shot after shot:** met. Both fire up45 on every shot
  (`attack_up45` and `attack_b_up45` alternate as the sim's two attack variants; both are up45).
- **A lean step of at most 6 degrees per frame:** met (5.5; 6.0 is attack_b's own lean-in, the same frame as live).
- **Down-aimed flyers and ground-only shooters unchanged:** met, frame for frame.

What I see (boards at 1.6x and 3x game scale, and at game scale):
- **The shot leaves along the barrel.** The Rifleman winds up in about 5 frames, leans 14 degrees into the aim
  (hunched forward over a raised rifle, which reads as aiming up), and the tracer leaves the muzzle along the barrel at
  every release, also at game scale (`aim_rifle_shot1_zoom.png`, `aim_rifle_gamescale_shots.png`). The recovery
  straightens the body over 4 frames while the rifle comes down, and the rifle never points under level
  (`aim_rifle_recovery_x2.png`). No rock between shots: one level, one lean.
- **The Rifleman's death mid-shot** (dip_rifle f110: killed in its wind-up, leaned 13.9 degrees into the shot): RUNTIME
  eases the lean back over 5 frames (167 ms, at most 5.5 degrees a frame) instead of snapping it. On screen the die
  clip's first frames show the hit flash with the rifle still raised, and the knock-back carries the body away, so no
  frame reads as a rifle pointed into the ground (`aim_rifle_death_x2.png`). Accepted.
- **The Ion Ranger and the Pulse Trooper** alternate up45 (leaned 14 down) and attack_b (leaned 14 up), as the sim
  alternates their attack variants. The body now stands up between them (upright by 6 frames after the release),
  then leans back for attack_b at 6 degrees a frame (`aim_ion_swing.png`); live swung 28 degrees in 10.4-degree steps.
  Their attack_b shots (no aimed variant) still leave about 16 degrees steeper than the barrel, as live (an attack_b
  up45 variant, or preferring the aimed clip at a high target, would close it: see the nits).

**Verdict, the aim (S2): PASS.** Every acceptance point is met on my runs, and on screen the shot now leaves along the
weapon with no dip and no rock.

### Verdict, job 3 item 1: RUNTIME's fixes

| Fix | Verdict | Asks |
|---|---|---|
| S1-a, the bounded empty slot (abee586, d8739c2) | **PASS**: works as asked (an unseen wait of at most 1.5 s from the view's first frame, then the stand-in, a cross-fade when the sheet lands, a failed sheet at once); the fast link keeps the clean fade-in | **S2-1**, the stand-in flash (below) |
| S2-b, the bases load first (ac3152f, d8739c2) | **PASS**: the base sheet is the opening's first request and is in at 1.5-1.8 s in 11 of 12 slow runs (one at 2.31 s, main-thread bound), the same as on the fast link; live 3.9 s to never | nits 1-2 |
| 6984c46, the card portraits | **PASS**: all four cards at 7.8-8.1 s (without it 9.0-11.2; live 7.7-8.6), the first at about 3 s | - |
| S2, the aim (c0cd3cb, d8739c2) | **PASS** (above) | nit 3 |

**S2-1 (RUNTIME, presentation only; this round, not blocking the release): no stand-in flash at a slow opening.** On
the phone profile (CPU 4x) the base sheet is in 0.9-1.5 s after the view's first frame and on screen 0.6-2.2 s later,
so the 1.5 s bound fires while the sheet is already being built: in 5 of 14 slow Medieval runs, both desktop runs and
the one fast run made with a screencast's extra load, a different building (the stand-in keep) faded in and was
replaced 0.3-1.5 s later, after a bare lane end. Two changes, both needed:
- **Count the bound from the battle screen on screen**, not from the view's first `render()`, which runs about 0.5 s
  (0.4-0.9 s) earlier under the still-painted title screen. For example, start it at the first frame after the battle
  UI has mounted and painted. Counted that way, the flash run above would have missed by 10 ms, so this alone is not
  enough.
- **Show the stand-in only for a sheet still on the network.** When the bound passes with the sheet's bytes in (its PNG
  fetched, decoding, parsing or its base being built), keep waiting for it (up to about 1 s more); the stand-in is for a
  slow link, not for a busy main thread. A sheet that has not arrived keeps today's behaviour.
- Acceptance on my runs (`S/review/j3/bin/run-a.sh` and `run-a3.sh`: the slow-link Medieval runs, 7 phone and 2
  desktop): no stand-in in any run whose base PNG is in within 2.5 s of the ask; the forced runs (PNG held 4 and 6 s,
  blocked) as now; the empty slot on screen at most about 1.5 s for a sheet still loading (2.5 s for one being built).

**Nits (optional):**
1. The backdrop's painted layers land about 2.5-3 s later than live on the slow link (hardly visible: they cross-fade
   over a code-painted stand-in of the same scene). If cheap, ask the opening scene's four layer images before the held
   decks' sheets go out.
2. On the fast link the countdown starts 0.6 s later than live (the decks wait for the bases). Fine as it is; open the
   gate on the bases' PNG arriving rather than parsed if that is cheap.
3. The Ion Ranger's and the Pulse Trooper's attack_b (no aimed variant) still leave about 16 degrees steeper than the
   barrel at a high target, as live. An attack_b up45 variant (art), or preferring the aimed clip at a high target
   (render), would close it.
4. The War Path's battle cards show role glyphs until about 27 s on a slow link (VS warms the decks' sheets but not the
   cards' eight portraits, about 95 KB; the same in live). VS could ask for them first.

Counts, item 1: 4 changes re-checked (3 fixes and 6984c46), 4 pass; asks: 0 S1, 1 S2, 4 nits.

What I could not check for item 1:
- Real phones and the real network to GitHub Pages: SwiftShader WebGL under CDP throttling on this machine, as in job 1.
- A cold base sheet behind VS (the War Path map loads the age's base before Play); the battle view's own path is the one
  measured. Reduce motion's lean timings (190 ms) and the e2e specs were not rerun (RUNTIME's run of 36 passed; the
  orchestrator's full suite on 08245ba passed).


## Job 3, item 2: world wave B, milestone 1 (the Keep, the Crossbow Nest, the Pitch Cauldron, the Shield Barricade)

Under review: `main-ipy06f` b458a56 (world-b 71b6250 with cb47a6b and 1fb0f9b: the four items installed). Before =
9183c2c (live). WORLD-B's claims: `docs/art-round/reports/world-b.md` (milestone 3.06 -> 3.59; the Keep 3.63, the
Crossbow Nest 3.63, the Pitch Cauldron 3.68, the Shield Barricade 3.43).

Method: my own captures of both trees on the same seeds through `S/bin/capture.sh` (`S/review/j3/m1/scen-m1.json`,
`run-m1.sh`, `rcap2.mjs`): the Keep with the starter turrets on all eight mounts and the Shield Barricade per side, at
crumble 0 on both sides, 1-3 on the blue side, 3 on the orange side and through the blue side's collapse (phone), the
desktop stills, and turret frame runs at game scale (idle, then enemies walking into the Crossbow Nests' range; a second
run with enemies at the gate for the Pitch Cauldrons' pour). Sheet boards at game scale (`wboard.py`), `look_world.py`
on the four sheets, and WORLD-B's clip strips (`S/world-b/m1/strips/`) for every frame of the turrets' clips. Boards:
`S/review/j3/m1/boards/` (`base_phone_{stills,crumble,collapse,x3}.png`, `base_desktop_stills.png`,
`tur_phone_strip.png`, `pour_phone_strip.png`, `barricade_x3.png`, `sheet_*.png`).

### Checks I ran myself

`look_world.py --ref 9183c2c`: no failure on the four sheets; the numbers match WORLD-B's.

| Item | Sheet px vs shipped | Team visible % (shipped) | Worst team drop | Colour / orange | Game-scale rest: flat / micro / edge / highlight (shipped) |
|---|---|---|---|---|---|
| Keep | 0.92 | 13.3 (13.0) | 0.10 | orange 0.13 / 1.74 (0.22 / 2.15) | 0.320 / 3.11 / 0.417 / 0.015 (0.308 / 3.57 / 0.344 / 0.004); 4 base floors missed, as live |
| Crossbow Nest | 0.90 | 10.1 (9.0) | 0 | rule 0.0% | 0.108 / 4.87 / 0.641 / 0.063 (0.214 / 4.24 / 0.460 / 0.017) |
| Pitch Cauldron | 0.95 | 12.5 (8.6) | 0 | rule 5.4% | 0.131 / 4.67 / 0.609 / 0.074 (0.220 / 4.19 / 0.478 / 0.021) |
| Shield Barricade (HD; 1x) | 0.95; 0.96 | 52.6 (49.9) | 0.41; 0.23 | - | 0.192 / 4.24 / 0.431 / 0.023 (0.392 / 3.02 / 0.373 / 0.011); edge and highlight floors missed |

In battle: all eight turrets sit on their mounts on both sides through crumble 0-3; the flags, torches, lights and
window glow are in place; the crumble stages and the collapse play as live with the new frames (the collapse kit is
unchanged); the turrets' idle, aim, fire and pour play as live (the clips' timing is unchanged).

### Scores

Mine, before -> after (SS MAT SHD OUT READ MOT, mean), at game scale in battle (phone and desktop, x3 crops),
cross-checked on the sheet boards; WORLD-B's in brackets.

| Item | Before | After | What holds it back |
|---|---|---|---|
| Keep (base) | 3.2 2.7 2.9 3.4 3.4 3.2 (3.13) | 3.7 3.5 3.5 3.6 3.6 3.2 (3.52) [3.63] | the gate tower is a plain skin (every course of it lies in a turret box), a smooth cylinder wherever a mount is empty; the ashlar's three tones sit close in value, so at phone scale the face reads as an even mid-grey with fine lines, without a lit side and a shadow side |
| Crossbow Nest | 3.0 2.8 3.0 3.4 3.2 3.4 (3.13) | 3.8 3.7 3.6 3.6 3.5 3.4 (3.60) [3.63] | the limestone plinth is the lightest and busiest shape of the turret (small dark joints, chips, moss): it pulls the eye from the bow |
| Pitch Cauldron | 3.0 2.8 3.0 3.4 3.4 3.6 (3.20) | 3.8 3.7 3.7 3.6 3.7 3.6 (3.68) [3.68] | the same plinth; the black pot on it reads strongly, so less harm here |
| Shield Barricade | 2.7 2.5 2.7 3.2 3.2 3.0 (2.88) | 3.4 3.3 3.3 3.3 3.4 3.2 (3.32) [3.43] | the two-tone heraldry reads as darker patches at 1x, the parchment paws as pale blobs; the frame and bank much as before |

**Milestone 1: 3.09 -> 3.53 over 4 items** (WORLD-B 3.06 -> 3.59); nothing under 3 in SS, MAT, SHD, OUT or READ. Every
item is better than live. The base and the starter turrets, held to 3.8 in spirit, are at 3.52-3.68.

What I see:
- **The Keep** reads as a built castle now, not a wall of pills: ashlar courses, a machicolation band under a lit
  parapet (a real new silhouette band), dressed windows, an arched gate with a studded door, barrels and a crate at the
  foot (`base_phone_x3.png`, `base_desktop_stills.png`). Two things keep it from 3.8. The gate tower carries all four
  mounts, so by the turret-box rule it is a plain skin; behind built turrets that is right, but on Home, on Customize,
  in a battle's first minutes and at every empty mount it is a smooth grey cylinder beside a detailed keep (live's
  tower had stones). And the face has no clear light split: the three ashlar tones are close, so at phone scale it is
  an even grey with fine lines, where the Stone base's broad lit and shadowed strata read at once.
- **The turrets** are the clearest step of the four: the Crossbow Nest's pale steel prod, iron collars and drum read at
  game scale, the Pitch Cauldron's black pot with its wet gleam and two-tone band reads strongly, and the pour plays as
  before (`pour_phone_strip.png`). But the shared limestone plinth (`castle_plinth_wb`) is now the lightest large shape
  on the whole base: four stacked cream boxes with dark joints, chips and moss down the gate tower, brighter than the
  Keep's face and the turret heads (`base_phone_stills.png`, `tur_phone_strip.png`). Wave A's S3 asked for a clear
  value step from the base rock; this one overshoots, and its fine joints make it busy.
- **The Shield Barricade** is a clear step from live's flat blue boards (two-tone pavises, bosses, lashings), but at
  game scale the heraldry reads as darker patches and the paws as blobs (`barricade_x3.png`).
- The crumble overlays (cracks, holes) and the rubble at the foot are live's (rounded pill stones), now a little out of
  style beside the ashlar face.

### The approach, before the other 24 items

The approach holds: per-item kinds and finish, the turret-box rule, the team in two tones, the pixel budgets (0.90-0.96
of the shipped sheets) and every check green. The turrets' numbers moved the most (flat 0.21 -> 0.11, edge 0.46 ->
0.64, highlight 0.02 -> 0.07). Two changes before the roll-out, because they repeat:

**S2-1 (WORLD-B, before the other turrets are rendered): the shared plinth one value step down and calmer.** Keep the
warm hue step from the Keep's grey, but bring the limestone's value down to about the Keep's lit blocks (a clear step,
not the lightest shape on the base), and calm the face: one or two courses of long blocks (8-12 lu) whose joints are
soft value steps rather than dark lines, few chips, no moss specks. Keep the lit coping as the plinth's one bright
edge, so the turret head stays the read. Acceptance: on the phone battle still, the turret heads and the banners are
the brightest accents at the mounts, not the plinths; the four Medieval turrets still to come take the corrected
plinth (and the Gunpowder granite plinth gets the same check).

**S2-2 (WORLD-B, the Keep, and the rule for the Star Fort and the six skins): calm, not plain, where the mounts are;
and a light split.** Give the gate tower the Keep's own masonry at low contrast (a few large blocks of 15-25 lu, value
steps of about 8-12 levels, no dark joints), so an empty mount shows a stone tower and a built turret still sits on a
calm field. Split the main face into a lit side and a shadow side (the upper and left courses lit, a core shadow
toward the gate tower and down the lower courses), with the ashlar's tone groups 12-20 levels apart. Target: the
Keep at 3.8 in spirit. The Star Fort and the skins take the same reading of the turret-box rule.

**Nits:**
1. The paw emblem (banners, plinth banners, pavises) reads as a pale blob at 1x: a bolder emblem of at least 6 lu (a
   paw with three distinct toes), or leave the emblem to the heraldic division alone.
2. The crumble stages' rubble and the collapse kit's pieces are still live's rounded stones; angular ashlar rubble
   would match the new face (only if the kits are re-rendered anyway).
3. The Shield Barricade's team-dark division is about one value step from the team tone at 1x; a slightly darker or
   larger dark field would make the heraldry read in battle.

### Verdict, item 2

| Item | Before -> after | Verdict |
|---|---|---|
| Keep | 3.13 -> 3.52 | under 3.8 in spirit: **S2-2** |
| Crossbow Nest | 3.13 -> 3.60 | the bow at the standard; the plinth: **S2-1** |
| Pitch Cauldron | 3.20 -> 3.68 | at the standard; the plinth: **S2-1** |
| Shield Barricade | 2.88 -> 3.32 | better than live; nits 1 and 3 |
| **Milestone 1** | **3.09 -> 3.53** | **the approach passes; roll out after S2-1 (the shared plinth) and S2-2 (calm, not plain; the light split)** |

Counts, item 2: 4 items scored, 0 under 3; asks: 0 S1, 2 S2, 3 nits.

What I could not check: real devices (SwiftShader only); the frame time (not measured: the four sheets hold 0.90-0.96
of their shipped pixels and no per-frame code changed); Home (it draws its own island, as in job 2).

## Job 3, queue: the re-check of world wave A part 2 (WORLD-A's decoration pass, nits 1-4)

Asked by the orchestrator (13:53 and 14:16 UTC): job 2's S1 (the decoration pass, S1-a and S1-b) and nits 1-4, all
merged in `main-ipy06f` d8594c5 (world-a 8438741, 47cc38e, 0b7829a, 52641bf, 99d5775: the decorations in five
batches; 563ca84: the code flocks 100 lu lower, Home's and the War Path's birds as gull wings; 5193a5d: the Stone
base's chipped strata lips, Glacier Valley's six curved crevasses). Job 2's acceptance: my re-check on the same
scenarios (`S/review/j2/scen-j2.json` `d_*`, `screens-j2.json` `deco_*`), the part's mean at least 3.5 with nothing
under 3.

Checks I ran myself (no browser):
- `look_world.py --ref 9183c2c` on the 22 decorations and the Stone base: no failure. Every team prop keeps or gains
  visible team against live: the Hide Banner 4.25 -> 7.62%, the Royal Standard 47.82 -> 48.43, the Regiment Colours
  51.89 -> 56.79, the Neon Banner 67.26 -> 69.74, the Star Walker 12.72 -> 14.55, the Mammoth Tusks 10.75 -> 20.35, the
  Knight Helm 19.96 -> 29.42, the Shield Rack 12.42 -> 21.07, the Knight Statue 10.42 -> 18.44. Sheet pixels 0.71-1.00
  of live. The Stone base: pixels 1.00, team 6.60% (6.55), orange 0.8 / 6.83% (0.8 / 6.77), as in job 2.
- Budgets: the decoration atlas `thumbs.webp` 90,244 B (88.1 KiB of 90); Glacier Valley 99.9 KiB of 110 (far strip
  32.5 of 38), `scenes/sizes.py` OK.
- Sheet boards at game scale, live above the pass (`S/review/j3/deco/boards/sheet_*_x3.png`): each of job 2's S1-b
  examples is done (the Gas Lamp's larger plate, the Star Trophy's gold moon, the Cactus pup with a bloom and a pale
  saucer, the Hide Banner's pale cairn with a team band, the Shield Rack's team plume), and the kept-look props carry
  their new shapes in team (the tusks' knot, the Star Walker's suit stripes, the banners' feet).

What I captured (15:07-15:28 UTC, `S/review/j3/deco/run-deco.sh` inside `S/bin/capture.sh`: this worktree at d8594c5
on a dev server on 8170, started with exec and stopped by PID; job 2's scenarios and seeds):
- the decorations in battle (`d_1`-`d_4`, phone and desktop), the Stone base (`b_stone_*`) and Glacier Valley
  (`s_stone_glacier_valley_*`);
- Customize's stage (`deco_1`-`deco_8` on the phone, `deco_1`, `_3`, `_5` and `_7` on the desktop) and Home (phone and
  desktop, Reduce motion on);
- the code flocks in a Quick Battle (`flocks_app.mjs`: the six ages on the desktop, 12 shots a second apart; the Stone
  age on the phone, 4 shots).

Job 2's live frames are kept, and its boards keep part 2 as job 2 saw it (05148a9), so my boards show three rows: live,
part 2 and now (`S/review/j3/deco/boards/`: `d<k>_phone_3rows.png`, `d<k>_{phone,desktop}.png`,
`stage_{phone,desktop}.png`, `stone_desktop_stills_3rows.png`, `stone_desktop_blue_strata_x2.png`,
`gv_phone_f90_3rows.png`, `gv_phone_glacier_x2.png`, `home_phone_leftedge_3.png`, `flocks_pass_desktop_x1.5.png`,
`flocks_pass_phone_top.png`).

### The decorations at 50 px

- **S1-b is closed.** Every new shape now reads in a phone battle, as a value step against what stands behind it:
  - the eight that did not read in job 2:
    - the Hide Banner's pale cairn with its team strip;
    - the Royal Standard's pale pedestal with the side's arms;
    - the Regiment Colours' team drum with pale hoops;
    - the Neon Banner's pedestal with its lit team display (a box now, not a line);
    - the Gas Lamp's cream plate on the dark post;
    - the Star Trophy's night-violet moon off the pale ring;
    - the Shield Rack's team plume over the barbute;
    - the Cactus's pale saucer (the pup's pink bloom is only a dot);
  - the weak five: the Fern's toadstools (pale caps in front of the fronds), the Star Walker's warm planet with a gold
    ring, the Plasma Brazier's chrome ring, the Tusks' team knot and lashings, and the Crystal Flower's amber shards
    (no longer the bloom's mint).
- **S1-a is closed.** The eight kept-look props carry the lifts (look_world's flat share 0.075-0.439 → 0.026-0.265,
  more highlight on seven of them) and their new shapes in team, and each keeps or gains visible team (numbers
  above). The team zones read blue and orange per side, and no blue-side prop reads as the orange team
  (look_world's colour rule passes on all 22: 0-7.1% on every prop but the Iron Brazier, whose fire is unchanged).
- **The six lifted props whose change read small:** each has its second accent (the Lion's dark granite ball, the
  Owl's larger plate, the Cup's shadowed mouth, the Plasma Brazier's ring, the Crystal Flower's amber, the Fern's
  larger toadstools). The stronger top light and core shadow shows on the stage. At 50 px it is a small step:
  look_world's highlight share moves by -0.013 to +0.035 on the 14 lifted props (up on ten).
- On Customize's stage, phone and desktop, every new shape reads (the plate's lettering on the desktop only).

### Scores, now

Same method and scale as job 2 (`S/review/j3/deco/scores/scores.py`). MOT is unchanged, as the motion is.

| Item | Part 2 (job 2) | Now: SS MAT SHD OUT READ MOT (mean) | What moved, what holds it |
|---|---|---|---|
| Hide Banner | 3.05 | 3.5 3.4 3.4 3.2 3.5 3.2 (3.37) | the pale cairn and the team strip read at the pole's foot; the lifts; the hide as shipped |
| Royal Standard | 3.08 | 3.5 3.4 3.4 3.1 3.5 3.2 (3.35) | the pale pedestal with the side's arms; the cloth keeps the shipped line |
| Regiment Colours | 3.10 | 3.6 3.4 3.4 3.1 3.5 3.2 (3.37) | the team drum with pale hoops reads against the gate's glow; the cloth keeps the shipped line |
| Neon Banner | 3.18 | 3.5 3.4 3.4 3.2 3.5 3.3 (3.38) | the team display reads as a box on its pedestal |
| Star Walker | 3.15 | 3.6 3.5 3.5 3.2 3.5 3.1 (3.40) | the team arm bands, the warm planet with its ring; the lifts (the largest highlight gain of the 22) |
| Mammoth Tusks | 3.05 | 3.5 3.4 3.4 3.2 3.5 3.0 (3.33) | the team knot caps the arch, the lashings mark its feet; no idle |
| Knight Helm | 3.25 | 3.6 3.4 3.5 3.2 3.6 3.2 (3.42) | the lifts on the helm and the post |
| Shield Rack | 3.03 | 3.5 3.4 3.4 3.2 3.5 3.0 (3.33) | the team plume reads; the rack is still busy at 50 px; no idle |
| Gas Lamp | 3.27 | 3.4 3.4 3.6 3.2 3.5 3.1 (3.37) | the cream plate reads on the dark post; its lettering only on the desktop stage |
| Star Trophy | 3.32 | 3.5 3.4 3.5 3.2 3.6 3.2 (3.40) | the night-violet moon is a dark step off the pale ring |
| Potted Cactus | 3.23 | 3.5 3.5 3.5 3.2 3.5 3.0 (3.37) | the pale saucer gives the pot a base; the pup's bloom is a dot at 50 px |
| Fern | 3.33 | 3.5 3.4 3.6 3.2 3.5 3.1 (3.38) | the toadstools read as pale caps; the soft prop line |
| Lion Statue | 3.35 | 3.6 3.5 3.7 3.2 3.6 2.9 (3.42) | the dark ball is a clear step on the pale stone; no idle |
| Wise Owl | 3.37 | 3.5 3.5 3.6 3.2 3.5 3.1 (3.40) | the larger gilt plate; the verdigris body stays mid-value |
| Golden Cup | 3.33 | 3.5 3.5 3.6 3.2 3.5 3.0 (3.38) | the shadowed mouth shows on the stage, small at 50 px; no idle |
| Plasma Brazier | 3.38 | 3.5 3.5 3.6 3.2 3.5 3.3 (3.43) | the chrome ring caps the foot |
| Crystal Flower | 3.37 | 3.5 3.5 3.5 3.2 3.6 3.2 (3.42) | the amber shards stand apart from the bloom |
| Knight Statue | 3.47 | 3.6 3.5 3.7 3.3 3.8 3.1 (3.50) | the darker slate plinth parts the pale statue from its base |
| Topiary | 3.38 | 3.6 3.5 3.6 3.2 3.6 3.0 (3.42) | the bigger dove |
| Olive Tree | 3.37 | 3.5 3.5 3.6 3.2 3.5 3.0 (3.38) | the stronger shade only |
| Bonsai | 3.37 | 3.5 3.5 3.6 3.2 3.5 3.0 (3.38) | the stronger shade only |
| Iron Brazier | 3.50 | 3.6 3.5 3.6 3.3 3.7 3.3 (3.50) | unchanged, byte for byte |
| Stone base (nit 1) | 3.73 | 3.8 3.6 3.9 3.8 3.9 3.5 (3.75) | the chipped lips read as ledges at desktop scale |
| Glacier Valley (nit 2) | 3.43 | 3.6 3.4 3.3 3.4 3.7 3.6 (3.50) | cracks in the ice, not rows of dashes |
| Code flocks (nit 3) | 3.48 | 3.7 3.1 3.1 3.4 4.0 3.7 (3.50) | whole flocks in the desktop's open sky; still none on a phone |

**Part 2's mean over 35 items: 3.36 → 3.44.** The decorations 3.27 → 3.40 (the eight kept-look props 3.11 → 3.37,
the other 14 3.36 → 3.41); the other 13 items 3.52 → 3.52 (3.517 → 3.524). WORLD-A's own count (9886164) is 3.40
and 3.44; we agree within 0.02 on every item.

### The gate

- No item under 3 in SS, MAT, SHD, OUT or READ: **met** (the lowest is 3.1: OUT on the two banners whose cloth keeps
  the shipped line, MAT and SHD on the code flocks).
- Each decoration at least 3.3: **met** (the lowest are the Tusks and the Shield Rack at 3.33).
- The decorations' mean 3.5: **not met: 3.40.** The part's mean 3.5: **not met: 3.44** (the decorations would need
  3.49).

**Where the gap is.** The decorations' column means are SS 3.53, MAT 3.45, SHD 3.53, OUT 3.20, READ 3.55 and MOT
3.11. The four columns the art controls are at 3.52, at the standard. Contracts set the other two, not this pass:
- OUT is the props' shared line, drawn soft because a phone battle scales the 1x sheet about 1.5x up. WORLD-A's
  lever test: a darker line adds 0.02-0.03.
- MOT is the shipped motion: a static prop has one frame under the sheet-pixel contract.

With OUT and MOT where they are, a decoration mean of 3.5 needs the four art columns at 3.67, close to the Stone
base's 3.80. My job 2 target did not account for this, and another art pass inside the current contracts will not
close the gap.

**Verdict: part 2 does not pass the gate by the number (3.44 against 3.5).** The decoration pass did everything S1
asked: S1-a and S1-b are closed, and the six second accents are in. Every item is better than live, and none sits
under 3.

**Recommendation (the orchestrator's call):** release part 2 with a recorded exception for the decorations' mean (3.40
against 3.5), together with RUNTIME's fixes and WORLD-B's milestone 1, for the reasons above. Without an exception,
only levers outside WORLD-A's brief can close the gap:
- an idle on the static props (a glint, a sway): MOT +0.2 on about ten props, about +0.09 on the decorations' mean.
  It is the only lever big enough on its own, and it needs the sheet-pixel contract to allow frames;
- the 2x sheet in battle on 2x screens: about +0.05. It belongs to the open world-HD question with the owner;
- the darker line: +0.02-0.03, and it makes the props' line darker than the units' and the bases'.

I recommend filing the idle as a follow-up for a later wave, not as a condition of this release.

### The nits

- **Nit 1 (the Stone base): done.** Four bands take chipped lips. At desktop scale the lowest lips break into segments
  with a darker notch and read as ledges rather than drawn lines (`stone_desktop_blue_strata_x2.png`). The contracts
  hold (look_world: pixels 1.00, team 6.60%, orange 0.8 / 6.83%).
- **Nit 2 (Glacier Valley): done.** Six long cracks with a gentle S and a lit near lip replace the rows of dashes, and
  they read as crevasses in the ice (`gv_phone_glacier_x2.png`). 99.9 KiB of 110; `sizes.py` OK.
- **Nit 3 (the code flocks): the desktop half is done.** In all six ages whole flocks now fly in the open sky under the
  timeline bar (device rows 253-399 of 1440), none under the HUD (`flocks_pass_desktop_x1.5.png`). On the phone the
  flocks stay just above the screen, since the view ends about 317 lu up and the band is 312-418 lu; the phone's sky
  shows the scene's own birds (`flocks_pass_phone_top.png`), as WORLD-A reports. Bringing them onto a phone needs a
  band about 120 lu lower again, or one that follows the view's top: the orchestrator's call (carried as a nit).
- **Nit 4 (Home's and the War Path's birds): done.** Home's birds draw the gull wing seen head-on and read as birds,
  like the battle's (`home_phone_leftedge_3.png`; phone and desktop, Reduce motion on). The War Path and the motion
  are WORLD-A's check, not mine.
- **Nit 5 (the two big skin sheets):** accepted as measured (no palette or dither setting saves bytes without a
  visible loss).

### Verdict, the re-check (summary)

| Group | Items | Job 2 → now | Verdict |
|---|---|---|---|
| Decorations | 22 | 3.27 → 3.40 | S1 closed (S1-a, S1-b, the six accents); each at least 3.3; the mean under 3.5 (OUT, MOT) |
| Stone base | 1 | 3.73 → 3.75 | nit 1 done |
| Base skins | 6 | 3.55 → 3.55 | unchanged |
| Scene birds and Glacier Valley | 5 | 3.44 → 3.46 | nit 2 done |
| Code flocks | 1 | 3.48 → 3.50 | nit 3: the desktop done; the phone is the orchestrator's call |
| **Part 2** | **35** | **3.36 → 3.44** | **gate not passed by the number; recommended: release with a recorded exception** |

Counts, the re-check: 35 items scored (25 re-scored), 0 under 3; asks: 0 S1, 0 S2, 1 nit (nit 3's phone half,
carried), 1 follow-up (an idle on the static props).

What I could not check: real devices (SwiftShader only); the decorations' motion over a full cycle (three frames a
side, as in job 2); Glacier Valley's frame time (WORLD-A's measure; its far strip shrank from 34.0 to 33.3 KB); the
War Path's birds and Home in motion; the tests (not rerun: my branch adds only this report).

## Job 4: the gate for world wave B (Medieval and Gunpowder)

Under review: `main-ipy06f` f04940b with WORLD-B's whole wave (eeb77ba milestone 1 after job 3's asks, 83b37dc the rest of
Medieval, c2c2ac9 Gunpowder, 990b8f4 the six skins, three kits and five scenes, f94d686 the thumbnail atlas, 6cbbaad
the evidence). Before = 9183c2c (live before today's release). WORLD-B's claims: `docs/art-round/reports/world-b.md`
(32 items 3.05 -> 3.46; with the three scene notes 3.44).

### Checks I ran myself (no browser)

- `look_world.py --ref 9183c2c` on all 52 sheets of the wave (the two bases and their collapse kits, the 12 turrets,
  the 12 forts' 1x and HD sheets, the six skins and their kits): **no failure** (contract, pixels, colour, team per
  frame and visible, orange). Output `S/review/j4/metrics/look_world_wb.json`. The numbers match WORLD-B's report
  (the Keep: pixels 0.916, team 13.22% (13.04), orange 0.15 / 1.79 (0.22 / 2.15); the Star Fort 0.863, 6.88% (7.03),
  0.10 / 0.59 (0.11 / 0.73)). Every sheet holds 0.81-1.00 of its shipped pixels. Visible team: higher on every
  turret but the Carronade (19.96 against 20.11), higher or equal on every fort sheet but the Cavalry Picket's 1x
  (23.36 against 23.51), and within 0.16 points of live on the Star Fort and the six skins (all inside the tool's 0.3
  tolerance).
- `scenes/sizes.py`: OK. Medieval classic 96.9 KB, Misty Moor 67.8, Harbour Town 82.4, Gunpowder classic 72.3,
  Treasure Cove 93.0 (of 110); the colour rule at most 0.02% on any strip. Medieval classic's props strip is 14,304 B
  of its 14,336 B budget.
- **Budgets:** the skin sheets 50.5-69.1 KiB of 100 (Rose Keep 59.6 -> 67.5, Snowy Keep 52.6 -> 58.9, Wyrm-Coil Keep
  56.9 -> 69.1, Coral Fort 44.9 -> 50.5, Windmill Redoubt 60.9 -> 68.5, Galleon Bastion 53.6 -> 65.3); the three
  re-rendered kits 9.4-10.1 KiB; the thumbnail atlas 65,692 B (64.2 KiB of 70; 62,772 B live), and 65,948 B since
  WORLD-C's rebuild with every wave's skins (212f569; wave B's six cells differ from f04940b's by re-encoding noise,
  1.8 levels on average). **All within budget.**
  Not a budget, but it matters to the opening (job 1's S2-b): the base sheets grew in bytes, the Keep 43.2 -> 50.9 KiB
  and the Star Fort 40.2 -> 55.6 KiB (+38%), at the same pixels.
- Tests: the orchestrator's run on 6daa9c7 (the wave merged): 137 files, 4,890 tests passed, typecheck clean
  (`S/logs/merged-6daa9c7.log`). Not rerun (my branch adds only this report).
- Sheet boards at game scale (live above the wave; `S/review/j4/boards/sheets/`): `tur_medieval_x3.png`,
  `tur_gunpowder_x3.png`, `forts_medieval_x2.png`, `forts_gunpowder_x2.png`, `traps_x3.png`, `bases_x1.png`,
  `skins_x1.png`.

### What I captured

My own captures of both trees on the same seeds, DPR 2, phone 844 x 390 and desktop 1280 x 720 at game scale (923 and
1,400 lu across, 1.83 device px per lu), x2-x3 crops; scenarios `S/review/j4/scen-j4.json` (`gen_scen_j4.py`), runner
`run.sh` inside `S/bin/capture.sh` (dev servers on 8170 and 8171 started with exec, each port checked by the Medieval
and Gunpowder base sheets' byte sizes, stopped by PID; no failed run):
- **Batch A1** (16:59-17:11 UTC, 28 runs): the Star Fort and the six skins with turrets on all eight mounts and a fort
  per side, stills at crumble 0 (both sides), 1, 2, 3 (blue), 3 (orange), the blue side's collapse (phone), desktop
  stills.
- **Batch A2** (17:11-17:27): the Keep on job 3's scenarios and seeds with the tag `now` (`m_base_*`, `m_tur_phone`,
  `m_pour_phone`), so its boards show live, reviewed (b458a56) and now; turret frame runs at game scale, every frame
  for 5 s (`t_md2`: Trebuchet, Honk Ballista, Springald, Grapple Crane; `t_gp1`: Swivel Gun, Grapeshot Gun, Congreve
  Rack, Chainshot Cannon; `t_gp2`: Carronade, Sea Mortar, Chainshot Cannon, Congreve Rack); every fort and trap of each
  age on both sides (`f_medieval`, `f_gunpowder`), then heavy enemies on the blue side's front forts (their crumble
  stages and fall).
- **Batch A3** (17:27-17:38): the five scenes and the Medieval classic under Winterfall over the birds' loop (a 16-frame
  burst and a sparse run on the phone, four stills on the desktop).
- Boards: `S/review/j4/boards/bases/` (`<base>_{phone,desktop}_stills.png`, `_crumble`, `_collapse`, `_x3`; the Keep's
  in three rows, `keep_rubble_c3_x3.png`), `boards/tur/` (`keep_xbow_fire_x2.png`, `keep_pour.png`,
  `barricade_x3.png`, `md2_stack.png`, `md2_treb_honk_x2.png`, `gp1_stack.png`, `gp2_stack.png`,
  `gp_starters_x3.png`), `boards/forts/` (`md_forts_x3.png`, `gp_forts_x3.png`, `traps_x2.png`, `md_damage.png`,
  `gp_damage.png`, `waveA_vs_waveB_forts_x2.png`), `boards/scenes/`, `boards/birds/`, `boards/sheets/`,
  `boards/thumbs/thumbs_wb_x2.png`.

### Scores

Mine, live -> after (SS MAT SHD OUT READ MOT, mean), at game scale in battle (phone and desktop, x2-x3 crops),
cross-checked on the sheet boards; WORLD-B's after in brackets. MOT is unchanged where the motion did not change.
Milestone 1's live column is job 3's. Script: `S/review/j4/scores/scores.py`.

| Group | Item | Live | After | What holds it back |
|---|---|---|---|---|
| Base | Keep | 3.2 2.7 2.9 3.4 3.4 3.2 (3.13) | 3.8 3.6 3.7 3.6 3.8 3.2 (3.62) [3.67] | reviewed 3.52. S2-1 and S2-2 are done: the plinths sit a step under the Keep's lit blocks, the prod, the pot and the banners carry the mounts, and an empty mount shows a calm stone tower; the paw is whole on the banner. Holds back: the face's light split is modest at phone scale (the upper-left courses lit and the lower ones darker, but the joints' fine lines still even the face out); MOT |
| Turret | Crossbow Nest | 3.0 2.8 3.0 3.4 3.2 3.4 (3.13) | 3.8 3.7 3.7 3.6 3.7 3.4 (3.65) [3.67] | reviewed 3.60; the plinth a step down, the pale steel prod reads first |
| Turret | Pitch Cauldron | 3.0 2.8 3.0 3.4 3.4 3.6 (3.20) | 3.8 3.7 3.7 3.6 3.8 3.6 (3.70) [3.70] | reviewed 3.68; the black pot with its wet gleam; the pour as live |
| Fort | Shield Barricade | 2.7 2.5 2.7 3.2 3.2 3.0 (2.88) | 3.5 3.4 3.4 3.3 3.6 3.2 (3.40) [3.45] | reviewed 3.32; the darker field reads as heraldry on every pavise, no pale blobs; the frame and bank much as live |
| Turret | Trebuchet | 3.0 2.8 3.0 3.4 3.2 3.6 (3.17) | 3.7 3.6 3.6 3.6 3.7 3.6 (3.63) [3.58] | the team panel and dark saltire read on the box; the rope bindings at x3 only |
| Turret | Honk Ballista | 3.2 2.8 3.0 3.4 3.4 3.6 (3.23) | 3.7 3.5 3.6 3.6 3.6 3.6 (3.60) [3.63] | the goose's kettle hat and girth strap; the arms' iron caps small at 1x |
| Turret | Springald | 3.0 2.6 2.8 3.2 3.2 3.4 (3.03) | 3.6 3.5 3.6 3.6 3.6 3.4 (3.55) [3.55] | the two-tone frame; the twisted bundles at x3 only |
| Turret | Grapple Crane | 3.0 2.6 2.8 3.2 3.2 3.4 (3.03) | 3.6 3.5 3.5 3.5 3.6 3.4 (3.52) [3.53] | the iron bands and the hook's lit edge; the sack still a brown lump |
| Fort | Longbow Tower | 3.0 2.8 3.0 3.4 3.4 3.2 (3.13) | 3.4 3.4 3.4 3.4 3.6 3.2 (3.40) [3.47] | the paw whole on the banner; the quoins and chips small at 1x; no lit side |
| Fort | Crossbow Keep | 2.8 2.6 2.8 3.2 3.2 3.2 (2.97) | 3.5 3.4 3.4 3.4 3.5 3.2 (3.40) [3.45] | block joints on the round keep where live had smooth rings; the team-dark chief |
| Fort | Levy Camp | 2.8 2.5 2.7 3.2 3.4 3.2 (2.97) | 3.3 3.2 3.3 3.3 3.5 3.2 (3.30) [3.37] | the team-dark valance reads; the canvas seams and pegs do not at 1x |
| Fort | Wolf Pits | 2.8 2.6 2.8 3.2 3.0 3.0 (2.90) | 3.1 3.1 3.1 3.2 3.1 3.0 (3.10) [3.28] | a lattice hurdle instead of bars; at 1x nearly live |
| Fort | Bear Snares | 2.8 2.6 2.8 3.2 3.0 3.0 (2.90) | 3.1 3.1 3.1 3.2 3.1 3.0 (3.10) [3.28] | at 1x nearly live |
| Base | Star Fort | 3.0 2.5 2.7 3.3 3.2 3.2 (2.98) | 3.7 3.5 3.5 3.5 3.6 3.2 (3.50) [3.55] | a real step: ashlar on the bastions, cordons, splayed embrasures, the sentry box, the gate, calm curved blocks on the round tower. Holds back: the sandstone's tones sit close, so at phone scale the bastions read as an even beige with fine lines, with no lit side and shadow side (the Keep's S2-2 split is not applied); MOT |
| Turret | Swivel Gun | 3.0 2.8 3.0 3.4 3.2 3.4 (3.13) | 3.5 3.3 3.5 3.5 3.5 3.4 (3.45) [3.55] | starter. Cleaner, but the iron finish made the bronze gun read as steel: live's brass hoops, its one warm accent, are gone |
| Turret | Grapeshot Gun | 2.8 2.6 2.8 3.2 3.2 3.4 (3.00) | 3.5 3.4 3.5 3.5 3.6 3.4 (3.48) [3.53] | starter. The spoked wheels with iron tyres read; the green cheeks stay one flat dark green at 1x |
| Turret | Congreve Rack | 3.0 2.8 3.0 3.4 3.2 3.4 (3.13) | 3.6 3.5 3.5 3.5 3.6 3.4 (3.52) [3.55] | the rockets' dark iron heads read in the rack |
| Turret | Chainshot Cannon | 2.8 2.6 2.8 3.2 3.2 3.4 (3.00) | 3.4 3.3 3.4 3.4 3.5 3.4 (3.40) [3.47] | the cheek straps; at 1x close to live |
| Turret | Carronade | 3.0 2.8 3.0 3.4 3.4 3.4 (3.17) | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) [3.55] | the slide's iron cap and the two-tone stripe, small at 1x |
| Turret | Sea Mortar | 3.0 2.8 3.0 3.4 3.4 3.4 (3.17) | 3.6 3.4 3.5 3.5 3.6 3.4 (3.50) [3.55] | the bed's iron bands |
| Fort | Gabion Wall | 2.8 2.6 2.8 3.2 3.2 3.0 (2.93) | 3.4 3.3 3.3 3.3 3.4 3.0 (3.28) [3.33] | starter wall. The withies are fine texture, brown on brown at 1x; the team boards and the bigger anchor read |
| Fort | Musket Redoubt | 3.0 2.8 3.0 3.4 3.3 3.2 (3.12) | 3.3 3.2 3.2 3.4 3.4 3.2 (3.28) [3.32] | at 1x nearly live (the ties and the earth are fine texture) |
| Fort | Militia Muster | 2.9 2.6 2.7 3.2 3.3 3.2 (2.98) | 3.1 3.0 3.0 3.2 3.3 3.2 (3.13) [3.25] | the valance in team-dark; otherwise nearly live at 1x |
| Fort | Cavalry Picket | 2.9 2.6 2.8 3.2 3.2 3.2 (2.98) | 3.1 3.0 3.1 3.2 3.3 3.2 (3.15) [3.25] | nearly live at 1x |
| Fort | Powder Keg | 2.8 2.6 2.8 3.2 3.0 3.0 (2.90) | 3.0 3.0 3.0 3.2 3.1 3.0 (3.05) [3.20] | unchanged at 1x; reads like the Fougasse (a grey oval with a mound and a flag) |
| Fort | Fougasse | 2.8 2.6 2.8 3.2 3.0 3.0 (2.90) | 3.0 3.0 3.0 3.2 3.1 3.0 (3.05) [3.20] | the same |
| Skin | Rose Keep | 3.6 3.2 3.2 3.5 3.4 3.3 (3.37) | 3.6 3.4 3.5 3.5 3.6 3.3 (3.48) [3.52] | the rose and chevron whole on the banner; a finish step |
| Skin | Snowy Keep | 3.6 3.2 3.2 3.5 3.5 3.3 (3.38) | 3.6 3.4 3.4 3.5 3.5 3.3 (3.45) [3.45] | a finish step, small at game scale |
| Skin | Wyrm-Coil Keep | 3.6 3.2 3.2 3.5 3.5 3.4 (3.40) | 3.8 3.4 3.4 3.5 3.7 3.4 (3.53) [3.63] | the audit's ask is met: the neck arch rises about 32 lu higher beside the corner turret (its top 300 -> 333 lu over the base's foot on the sheet), a clear break in the keep's outline |
| Skin | Coral Fort | 3.6 3.2 3.2 3.5 3.4 3.3 (3.37) | 3.6 3.4 3.4 3.5 3.5 3.3 (3.45) [3.43] | a finish step (lit edges on the stones and the lighthouse) |
| Skin | Windmill Redoubt | 3.6 3.0 3.0 3.4 3.5 3.6 (3.35) | 3.6 3.1 3.2 3.4 3.5 3.6 (3.40) [3.33] | the opt-in alone: nearly live at game scale |
| Skin | Galleon Bastion | 3.5 3.1 3.1 3.5 3.4 3.4 (3.33) | 3.5 3.3 3.3 3.5 3.4 3.4 (3.40) [3.32] | a finish step on the hull and rigging |
| Scene | Star Fort Coast (Gunpowder classic) | 3.0 3.0 3.0 3.2 3.0 3.0 (3.03) | 3.5 3.3 3.3 3.3 3.5 3.2 (3.35) [3.37] | the cloud banks fill the empty upper sky, the headland and the larger fort read; the clouds are flat cream shapes on a straight grey base, a little cut-out |
| Scene | Castle Hills under Winterfall | 3.0 3.0 3.0 3.2 3.0 3.0 (3.03) | 3.1 3.0 3.1 3.2 3.2 3.0 (3.10) [3.25] | the keep's four corner cones are taller (874 px of the far strip changed); at game scale the snow still turns them pale: hardly visible |
| Scene | The birds (five scenes) | 2.3 2.8 2.8 3.0 2.0 3.0 (2.65) | 3.5 3.2 3.2 3.3 3.6 3.6 (3.40) [3.30] | gull-wing birds now: the crows dark on the pale sky, the gulls pale with dark tips; the Treasure Cove parrots green on the beige fort wall, a soft step |

**Means.**
- The wave, 32 items: **3.10 -> 3.41** (WORLD-B 3.05 -> 3.46); with the three scene notes, 35 items: 3.09 -> 3.39.
- By group: the two bases 3.06 -> 3.56; the 12 turrets 3.12 -> 3.54 (Medieval 3.61, Gunpowder 3.47); the 12 forts
  2.96 -> 3.22 (the eight walls, towers and camps 3.29, the four traps 3.08); the six skins 3.37 -> 3.45; the scene
  notes 2.91 -> 3.28.
- The bases and turrets alone: 14 items at 3.54; with the skins, 20 items at 3.52.
- Every item is better than live, and none sits under 3 in SS, MAT, SHD, OUT or READ (the lowest: the Powder Keg and
  the Fougasse at 3.0 in SS, MAT and SHD).
- Against WORLD-B's own count: within 0.05 on the bases, turrets and skins; 0.10 lower on the forts (0.15-0.18 on the
  four traps), which is most of the difference.

**Job 3's asks on milestone 1 (eeb77ba).**
- **S2-1, the plinth: closed.** The limestone sits at about the Keep's lit blocks with soft joints and one lit coping;
  on the phone stills the prod, the pot, the smoke and the banners carry the mounts, not the plinths
  (`boards/bases/keep_phone_x3.png`, three rows). The Gunpowder granite plinth passes the same check.
- **S2-2, the Keep: done as asked, the target not quite reached.** The gate tower shows calm curved blocks wherever a
  mount is empty, and the face has a lit upper-left and darker lower courses. At phone scale the split is modest, so
  the Keep is 3.62 (art columns 3.70) against the 3.8 in spirit; carried as part of S2-1 below.
- **Nits 1-3: done.** The paw is whole and flat on the banners (a pad and three toes), the rubble at the foot is
  angular ashlar (`boards/bases/keep_rubble_c3_x3.png`), and the barricade's darker field reads as heraldry.

### The gate (audit 7.4)

- No item under 3 in SS, MAT, SHD, OUT or READ: **met**.
- The wave's mean at least 3.5: **not met: 3.41** (2.9 item-points short over 32 items).
- The bases and starter turrets held to 3.8 in spirit: **not met.** A static base cannot raise its MOT (3.2: flags,
  torch, smoke), so "in spirit" is its art columns near 3.8, as the Stone base's 3.80 were. The Keep (3.62, reviewed
  3.52; art columns 3.70) and the Medieval starters (3.65 and 3.70) are close; the Star Fort (3.50; art columns 3.56)
  and the Gunpowder starters (Swivel Gun 3.45, Grapeshot Gun 3.48) are not.

**Verdict: world wave B does not pass the gate.** The turrets and both bases would pass on their own (14 items, 3.54),
and the skins are a finish step at 3.45. The forts hold the wave: 12 items at 3.22.

**Where the gap is, and whether a contract holds it.** The forts' column means are SS 3.23, MAT 3.18, SHD 3.19, OUT
3.28, READ 3.33 and MOT 3.12. Unlike job 3's decorations (art columns at 3.52, held by OUT and MOT), the forts' gap is
in the art columns, which another art pass can move:
- MOT is held by contract (the flags' six frames, the camps' doors, the crumble stages; every clip's timing as today):
  3.12.
- OUT is the forts' v4 line on the HD sheet, as for the units; an art pass does not change it: 3.28.
- With those two as they are, the wave reaches 3.5 when the forts reach 3.475, which needs their four art columns at
  3.61: about where the turrets' art columns are now (3.56), and 0.38 over today's 3.23.
- What holds the art columns: WORLD-B's fort lifts are fine-grain (withies, ties, stave joints, seams, hems).
  look_world counts them (the HD sheets' flat share 0.29-0.45 -> 0.12-0.29, highlight two to four times), but at game
  scale a fort is 40-130 device px tall and they vanish: the Musket Redoubt, the Militia Muster, the Cavalry Picket and
  the four traps look nearly as live in a phone battle (`boards/forts/gp_forts_x3.png`, `md_forts_x3.png`,
  `traps_x2.png`). It is wave A's lesson 6 again: floors built from war machines reward texture that does not read at
  this size.

### Findings by severity, with asks

**S1 (WORLD-B; before wave B can pass): the forts at game scale** (presentation only; re-render, look_world against
9183c2c as before, the HD and 1x sheets within +2% of their pixels):
- **S1-a, the eight walls, towers and camps:** one or two new shapes per fort that read at game scale (at least 6 lu
  across, a value step against what stands behind: light on dark or dark on light, not the fort's own value), plus the
  Keep's light split (a lit top and side, a core shadow down the lower courses). For example:
  - the Gabion Wall (the starter wall): pale earth or stone tops in the baskets under a lit rim, a darker lower band
    (today brown on brown);
  - the Musket Redoubt: pale earth caps on the fascine baskets, one lit plank course;
  - the Militia Muster: pale capped tops on the frame's posts, the drum in team with pale hoops;
  - the Cavalry Picket: one pale accent at the lean-to (a saddle, a hay bale, a lit roof edge);
  - the Levy Camp: the canvas's lit side against its shadow side;
  - the Longbow Tower and the Crossbow Keep: a lit side on the tower.
- **S1-b, the four traps:** one bold sign each, a value step at 1x, so that the four read apart in a battle: the Wolf
  Pits' pale stake points, the Bear Snares' lit steel jaws, the Powder Keg's dark keg with a pale band, the Fougasse's
  pale cairn stones. Today the keg and the cairn read alike.
- **Target:** the forts' mean at least 3.45 (each at least 3.2). With the other 20 items as they are, that brings the
  wave to about 3.49; S2-1 and S2-2 add about 0.01.
- **Acceptance:** my re-check on the same scenarios and seeds (`scen-j4.json` `f_*`, the forts in the `b_*` runs, the
  Keep's `m_base_*`).

**S2-1 (WORLD-B): the Star Fort's light split.** Give the bastions and the cavalier S2-2's split: the upper and lit-side
courses lit, a core shadow toward the gate and down the batter, tone groups 12-20 levels apart. Today the sandstone
reads as an even beige with fine joint lines in a phone battle (`boards/bases/star_fort_phone_x3.png`). The Keep's face
would gain from the same push (its lit and shadow groups covering more of the face). Target: the Star Fort near 3.65.

**S2-2 (WORLD-B): the Gunpowder starter turrets.** The Swivel Gun reads as steel since the iron finish: give its lit
side a warm, low-saturation bronze and keep the brass hoops as a small gold accent (the colour rule's trouble was the
encoded dark line, not the accent: a greyer line colour fixes that); give the Grapeshot Gun's green cheeks a lit top
edge, so the carriage is not one flat dark green at 1x (`boards/tur/gp_starters_x3.png`).

**Nits (optional, no gate impact):**
1. Castle Hills under Winterfall: the taller cones hardly show at game scale (the snow rim still turns the far strip's
   small cones pale). If the scene is touched again, a darker slate on the cones' shadow side would keep them apart
   from the snow.
2. The Star Fort Coast's cloud banks are flat cream shapes on a straight grey base, a little paper-cut beside the
   painted sky; a softer, broken underside would seat them in the sky.
3. The base crumble's round debris ovals over the wall (brown and grey, at crumble 1-3) are not on the sheet (the
   crumble frames have none) and keep live's rounded-pill look next to the new angular ashlar at the foot (job 3's nit 2
   is done for the rubble). Render or visuals, a later wave.
4. The Treasure Cove parrots are green on the beige fort wall: a darker green or a pale belly would lift them.

Seen and fine: the Wyrm-Coil Keep's silhouette breaker; the paw (nit 1) whole and flat on the Keep's and the Longbow
Tower's banners; the angular rubble (nit 2) at the Keep's foot; the barricade's darker field (nit 3); the three kept
kits (Rose Keep, Windmill Redoubt, Galleon Bastion) unchanged (look_world: pixels 1.00, the same metrics).

### The contracts in battle

- **Mounts:** all eight turrets sit on their mounts on the Keep, the Star Fort and all six skins, live and after alike,
  through crumble 0-3 on both sides.
- **Flags, lights and smoke:** present and placed as live on every base and skin, both sides (the Keep's torch and
  window glow, the Coral Fort's lighthouse, the Galleon's lanterns).
- **Footprints:** the skins' silhouettes match live at game scale on both sides, but for the Wyrm-Coil Keep's neck arch
  above the corner turret (the asked breaker, inside its frame).
- **Crumble and collapse:** every base and skin crumbles through stages 1-3 and collapses as live; the three new kits
  (Snowy Keep, Wyrm-Coil Keep, Coral Fort) fall with their new pieces (`boards/bases/*_collapse.png`).
- **Forts:** every fort and trap stands on its pad on both sides; the camps' doors and levies, the flags' wave, the
  crumble stages under heavy attackers and the rubble play as live (`boards/forts/md_damage.png`, `gp_damage.png`).
- **Turrets:** idle, aim, fire, recoil and smoke on the same frames as live in every run (`boards/tur/`); the pour as
  live.
- **Team colours and the orange check by eye:** the team zones read blue and orange per side on every item; no
  blue-side part reads as the orange team.

### Customize (batch C)

`S/review/j4/screens-j4.json` with `tools/art/screenCapture.mjs` (18:11-18:25 UTC inside `capture.sh`, the after tree at
fdc94dd on 8170 with the rebuilt atlas, live on 8171; Reduce motion on, one motion run each on the phone and the desktop):
the Bases page in the Medieval and Gunpowder tabs with the standard base and with each of the six skins equipped,
phone and desktop. Boards: `S/review/j4/boards/screens/customize_{md,gp}_desktop.png` (the stage and the tile row,
live above after).
- Every skin draws on the stage from its sheet, with its flags, its two idle turrets on their mounts and the side's
  three decorations, as live; the Wyrm-Coil Keep's neck arch reads above the corner turret on the stage too. The stage
  frames the base at its left edge in both trees (the stage's framing, not the art).
- The tiles: each of the six thumbnails reads as its skin at tile size (the lighthouse, the sails, the masts, the snow,
  the roses, the dragon), locked tiles greyed as live. The Gunpowder stage's sky shows the Star Fort Coast's new cloud
  bank.
- Nothing broken, no missing art, no layout change.

### Frame time (batch D)

The Gunpowder classic (Star Fort Coast) with the Star Fort on both sides, job 2's method (`S/review/j4/bin/ft.mjs`: the
sandbox's real-sim battle in `w1.gunpowder`, bot against bot, phone 844 x 390 at DPR 2, CPU 4x, a 15 s window after a
warm-up, the two trees alternating, three pairs; 18:25-18:29 UTC inside `quiet.sh`, no other lock held). Results
(`S/review/j4/metrics/ft_gunpowder_classic.json`):
- live: 63.4, 58.2 and 57.3 ms (mean 59.6); p95 133, 83 and 83;
- after: 48.8, 53.8 and 55.2 ms (mean 52.6); p95 67, 83 and 67;
- the median is 50 ms in five of six runs (one live run 66.6).

No regression: the after tree is as fast or faster in every pair (the sheets hold 0.81-1.00 of their pixels and no
per-frame code changed).

### What I could not check

- **Real devices:** SwiftShader WebGL on this machine only.
- **Home:** its diorama draws the player's current age (Stone on the capture save), so the Medieval and Gunpowder bases
  were judged in battle and on Customize's stage only.
- **The forts' levies over a long fight, the traps' triggers and the camps' doors over a full cycle:** seen in one
  damage run per age (the doors, a levy, the crumble stages and the rubble), not judged at length.
- **The skins' collapse on the orange side:** the collapse runs are the blue side's, as in job 2.
- **Sound** (no change) and **memory** (every sheet at 0.81-1.00 of its shipped pixels, so it cannot grow).
- **The tests:** not rerun (my branch adds only this report); the orchestrator's run on 6daa9c7 passed.

### Verdict, job 4 item 1 (summary)

| Group | Items | Live -> after | Verdict |
|---|---|---|---|
| Bases (Keep, Star Fort) | 2 | 3.06 -> 3.56 | the Keep 3.62 close to 3.8 in spirit (art columns 3.70); the Star Fort 3.50: **S2-1** (its light split) |
| Turrets | 12 | 3.12 -> 3.54 | Medieval 3.61 at the standard; Gunpowder 3.47; the starters 3.45 and 3.48: **S2-2** |
| Forts | 12 | 2.96 -> 3.22 | under the bar at game scale: **S1** (S1-a new shapes and a light split on the eight walls, towers and camps; S1-b one bold sign per trap) |
| Base skins | 6 | 3.37 -> 3.45 | a finish step; the Wyrm-Coil Keep's breaker done; the three kept kits unchanged |
| Scene notes | 3 | 2.91 -> 3.28 | the clouds and the birds read; Winterfall's cones hardly visible (nit 1) |
| **Wave B** | **32 (35)** | **3.10 -> 3.41 (3.39)** | **gate not passed** (mean under 3.5; nothing under 3; the bases and Gunpowder starters under 3.8 in spirit) |

All checks are green: look_world on 52 sheets, sizes, every budget, the contracts in battle, Customize, and the frame
time. There is no regression, and every item is better than live.

Counts: 32 items scored (35 with the scene notes), 0 under 3; asks: 1 S1 (in two parts), 2 S2, 4 nits.

The 14 bases and turrets would pass on their own (3.54). Unlike job 3's decorations, the forts' gap is in the art
columns, so an art pass inside the contracts can close most of it: I recommend WORLD-B's fort pass before the wave's
gate. Releasing the wave earlier is a strict improvement over live and the orchestrator's call, but it would need a
recorded exception for the forts.

## Job 4, item 2: Track RUNTIME's job 2 (S2-1, nits 1 and 3)

Under review: `main-ipy06f` d2ab70d merged into `review` (fdc94dd): RUNTIME's c46b25d, 46f21dd (S2-1) and e25b5ca (nits
1 and 3), merged at bfc9505. RUNTIME's claims: `docs/art-round/reports/runtime.md`, "Job 2" (0 stand-ins in 36 slow
runs; the scene's layers at about 5 s; the cards at about 3.9 s; VS's cards on the battle's first frame).

Method: job 3's runs on my own production build (`S/review/j4/rt/dist-after`, fdc94dd without the probe page; live =
`S/review/dist-before`), served by `vite preview` (started with exec, each port checked by its entry script and the
Keep's PNG size). `rt/bin/fix4.mjs` = job 3's `fix2c.mjs` plus the view's new wait state (`openingPhase`, `openingAt`:
the page's clock at the view's second frame, the battle screen on screen); `rt/bin/vsrun.mjs` for the War Path's VS;
table `rt/bin/optable4.py` ("onscr" = the battle screen on screen, "emptyOn" = from then until both slots draw a base or
a stand-in). Batch E, 18:32-18:47 UTC inside `quiet.sh`, no other lock held: a fresh browser context per run, CPU 4x,
phone 844 x 390 (and desktop 1280 x 720) at DPR 2, the slow link 1.6 Mbps / 150 ms and the fast link 12 Mbps / 40 ms;
times in s from the battle's ask. No page error in any run. Results `S/review/j4/rt/fix/*/summary.json`, boards
`S/review/j4/rt/boards/`.

| Runs (after fdc94dd unless named) | Base PNG done | Battle on screen | Stand-ins | Base drawn | Empty slot on screen | HUD cards: first / all four | Scene layers in | Countdown "3" / clock |
|---|---|---|---|---|---|---|---|---|
| Medieval, phone, slow, 7 | 1.72-1.79 | 1.20-1.39 | **0 of 7** | 2.32-2.50 | 1.05-1.22 | 2.86-3.00 / 3.88-3.96 | 4.99-5.11 | 15.33-15.39 / 17.81-18.12 |
| Medieval, desktop, slow, 2 | 1.85-1.88 | 1.38-1.40 | **0 of 2** | 2.90-2.94 | 1.50-1.56 (being built) | 3.26-3.30 / 3.98-4.05 | 4.95-5.07 | 15.41-15.46 / 17.84-17.91 |
| Modern, phone, slow, 2 | 1.61-1.66 | 1.32-1.37 | 0 of 2 | 2.36-2.37 | 0.99-1.05 | 2.78-2.85 / 3.80 | 5.04-5.05 | 15.42 / 18.11-18.20 |
| Medieval, phone, fast, 2 | 1.51-1.70 | 1.26-1.32 | 0 of 2 (fade-in) | 2.21-2.37 | 0.95-1.05 | 1.51-1.58 / 1.51-1.58 | 1.79-2.02 | 6.21-6.33 / 8.99-9.10 |
| Forced: PNG held 6 s, slow | 9.01 | 1.24 | 2.94 -> 9.50 | 9.36 (cross-fade) | 1.70 | 2.33 / 3.48 | 4.71 | 15.32 / 18.07 |
| Forced: PNG held 4 s, fast | 4.90 | 1.23 | 2.94 -> 5.81 | 5.61 (cross-fade) | 1.72 | 1.60 / 1.60 | 1.73 | 6.65 / 9.12 |
| Forced: PNG blocked, slow | failed 1.40 | 1.39 | 1.89 -> the end | never | 0.50 | 2.50 / 3.59 | 7.87 | 15.37 / 18.10 |
| Live 9183c2c, Medieval, phone, slow (today's control) | not in 20 s | - | 0.90 -> the end | never | - | 7.29 / 8.39 | 6.47 | 15.45 / 18.14 |

The War Path's Medieval L1 through VS (`vsrun.mjs`, a save past Stone and Bronze, the throttle from the tap on Play,
2 runs): VS asks for the HUD cards' stills and they are in by 2.37 and 2.63 s of VS; the battle view's first frame comes
at 9.66 and 9.90 s and **draws the cards from them on that frame** (job 3: role glyphs until 27-29 s, a8ec763 and live
alike); countdown 23.85 and 24.21 s, clock 26.22 and 26.87 s (job 3: 23.9 s and about 26.5 s).

**Against my acceptance (job 3's S2-1 and nits):**
- **No stand-in in any run whose base PNG is in within 2.5 s of the ask** (the slow-link Medieval runs, 7 phone and 2
  desktop): **met, 0 of 9** (PNG in at 1.72-1.88 s); also 0 of 2 Modern and 0 of 2 on the fast link. Job 3 measured
  5 of 14 slow Medieval runs and both desktop runs flashing on a8ec763. The desktop runs are the close ones: their base
  is drawn 0.02-0.06 s after the bound would have fired, inside S2-1's build wait, so without it both would have
  flashed again.
- **The forced runs behave as before:** **met.** A held sheet's stand-ins come after the bound and the sheet's bases
  cross-fade over them when it lands (held 6 s: PNG 9.01, bases 9.36, stand-ins gone 9.50; held 4 s: 4.90, 5.61,
  5.81); a blocked sheet's stand-in comes 0.5 s after the failure and stays (`boards/forced_open_base.jpg`).
- **The empty slot on screen at most about 1.5 s for a sheet still loading, 2.5 s for one being built:** **met** for a
  sheet being built (1.50-1.56 s on the desktop, 0.95-1.22 s on the phone); for a sheet still on the network it is
  **1.70-1.72 s**: the bound passes at 1.5 s and the stand-in is made on the next frame, which under CPU 4x with the
  opening's loads comes 0.2 s later (RUNTIME measured 1.61-1.66 s). Accepted: one frame past the bound, on a path the
  base-first loading makes rare (no natural run in either job came near it).
- **Nit 1, the scene's layers at about 5 s on the slow link:** **met**, 4.95-5.11 s (live today 6.47 s; job 3's a8ec763
  8.7-9.6 s).
- **Nit 3, the HUD cards' stills:** **met.** Quick Battle: all four cards drawn at 3.80-4.05 s on the slow link (live
  today 8.39 s; a8ec763 7.8-8.1 s); the War Path's VS: drawn on the battle's first frame.
- Nit 2 (RUNTIME dropped it with a measured reason: opening the gate on the bytes delayed the base's fade-in by 0.3-0.4
  s on the fast link): accepted. The fast link's countdown is 6.21-6.33 s, as in job 3 (live 5.6 s).
- Nothing else moved: the slow link's countdown (15.3-15.5 s) and clock (17.8-18.2 s), and VS's, are as in job 3.

What the player sees now on the slow phone link (`boards/r1_phone_open.jpg`, `forced_open_base.jpg`): the battle screen
with a bare lane end for about 1.1 s, then the Keep fading in; no second building in between. On a held or failed sheet:
the bare lane end for about 1.7 s, then the stand-in keep, then (when the sheet lands) the real Keep over it.

Code read (no finding): the wait runs on the view's drawn frames (`openingFrame`), counts the battle screen from the
second drawn frame (a catch-up step does not count), shows the stand-in at the bound only for a sheet still on the
network (`baseSheetArrived`: the JSON read and the image's body in) and for any base still not made 1 s later; a failed
sheet still swaps at once through `awaitBase`. The scene images and the card stills go out with `fetchPriority` high
(ignored where unsupported); VS's warm-up passes only the player's cards (the stills cache holds 24).

### Verdict, job 4 item 2

| Change | Verdict | Asks |
|---|---|---|
| S2-1, no stand-in flash at a slow opening (c46b25d, 46f21dd) | **PASS**: 0 of 9 slow Medieval runs and 0 of 13 natural runs in all; forced runs as before | - (the forced runs' 1.7 s accepted) |
| Nit 1, the scene's layers first (e25b5ca) | **PASS**: about 5.0 s, before live's 6.5 s | - |
| Nit 3, the HUD cards' stills, Quick Battle and VS (e25b5ca) | **PASS**: about 3.9 s in Quick Battle; on VS's first battle frame | - |
| Nit 2 (not shipped) | accepted as measured | - |

Counts, item 2: 3 changes re-checked, 3 pass; asks: 0 S1, 0 S2, 0 nits.

What I could not check for item 2: real phones and the real network to GitHub Pages (SwiftShader under CDP throttling,
as in jobs 1 and 3); a cold base sheet behind VS (the War Path map loads the age's base before Play); Reduce motion's
fades; the e2e specs (RUNTIME's run: 35 of 36, the one failure on the head build too).


## Job 5: RUNTIME's job 3, WORLD-B's fort pass, wave C's gate

Brief: `docs/art-round/review-5.md`. Each item is done as its track reports done; this section grows with them.

### 1. RUNTIME's job 3: passes, it can ship

Under review: `main-ipy06f` with RUNTIME's 4208d3e (Pause during the art wait), 90ad99a (the damage kit's slice),
5fe458d, b753eb2 and 2045ead (VS warms the damage bundle), and the orchestrator's pause card fix (8db589c, c1181e5),
merged into `review` in three steps (5cc82ca, 03ecb03, 4b39f87). Production builds without the probe page:
`S/review/j5/dist-after` (5cc82ca: the kit fix, no warm-up) and `dist-final` (03ecb03, then 4b39f87); the build before
the kit fix = `S/review/j4/rt/dist-after` (fdc94dd: Pause during the art wait in, the kit fix not; nothing else in `src`
or `public` differs from 5cc82ca); live = `S/review/dist-before`. Tools in `S/review/j5/bin/`; runs in
`S/review/j5/runs/`. Verdicts at the end of this item.

#### Pause during the art wait (batch P, 18:55-18:59 UTC, inside `capture.sh`)

`pause5.mjs`: a veteran save, then a Quick Battle (`standard.medieval`) whose decks' unit sheets a route holds back 9 s,
so the art wait is long enough to act in; a sampler on every animation frame (route, the session's status, the
countdown, the tick and outcome, the controller's art wait, the pause card, the HUD button's label, the live menu) and
every click. Phone at CPU 1x unless named (the flow does not depend on the CPU), one run on the phone at CPU 4x and one
on the desktop.

| Check (the brief's list) | Result |
|---|---|
| The HUD shows Pause, not Play, during the wait | **yes**: the button reads "Pause" from the battle screen's first frame through the wait, "Resume" once paused (live 9183c2c: "Resume" during the wait, the old bug) |
| The menu opens at once | **yes**: the pause card is on the first frame after the tap, 12-20 ms at CPU 1x and 37 ms at CPU 4x, with Resume, Retreat, Restart and Quit (live: the tap does nothing, no card in 20 s) |
| The battle starts paused when its art is in | **yes**: the art lands at 15.4-15.5 s, the session stays `paused` at tick 0 with no countdown; Resume runs it within 0.10-0.14 s, without a countdown (phone CPU 4x and desktop) |
| Resume before the start lets it start as usual | **yes**: back to `ready` under the art wait; when the art lands the countdown runs 3, 2, 1, then the clock |
| Quit and Restart work from the menu | **yes**: Restart opens a new battle (its own art wait, countdown and clock), the card gone; Quit lands on Home |
| Retreat before the start lands at tick 1 | **yes**: the outcome (`retreat`) is set on tick 1, then the result screen |
| A live (Ranked) match never pauses: before the start, Pause asks for the menu | **yes**: P during the countdown opens the live menu, the session stays `ready`, the countdown runs on and the clock starts on time (2.4 s later) |

The live checks, re-run during the art wait itself (batch P2, 19:13-19:15 UTC, `capture.sh`; Home's Battle, Ranked, the
decks' sheets held back 15 s; in batch P my three clicks took 2.2 s and the countdown had ended first, so that Retreat
landed on tick 10 of a running match):

- **P during the art wait opens the live menu, and the match is not held:** the menu is up 9 ms after the key, the
  session stays `ready` through the 14 s wait, then the countdown runs 3, 2, 1 (0.7 s each) and the clock starts, with
  the menu still open over the running match. It never enters `paused`.
- **The live menu's Retreat before the start lands at tick 1:** menu, Retreat and its confirm during the wait; the
  confirm starts the match (`running`, tick 0, the art wait dropped) and the outcome (`retreat`) is set on tick 1,
  0.3 s later; the result screen follows.

#### The damage kit's bake: Restart, and the frames through the opening (batch Q1, 18:59-19:04 UTC, inside `quiet.sh`)

`frames5.mjs` restart mode: a cold page (CPU 4x from the boot, no network throttle, a save past onboarding), a Quick
Battle (`standard.medieval`), then three Restarts the Restart button's way (`controller.quickBattle`), each after 5 s
of battle; every animation frame on the page's clock, with the route, the session's status, the countdown, the
controller's art wait and the kit's state. After (5cc82ca) against the build
before the kit fix (fdc94dd), alternating; phone x2 and desktop x1 each. Table `S/review/j5/bin/ftable5.py`; data
`S/review/j5/runs/frames/restart_*`.

| Build | Viewport | Kit baked (s after the first ask) | First battle: art in / clock | Restarts (3 a run): art in / clock running | Restarts' countdown: first frame (ms) |
|---|---|---|---|---|---|
| before the fix | phone (2 runs) | 33.9, 35.3 | 3.17-3.53 / 5.66-6.01 | 2.12-2.30 / 4.46-4.84 | 200-300 (in the art wait) |
| after | phone (2 runs) | 4.3, 5.6 | 4.56-4.76 / 7.13-7.35 | **0.00 / 2.49-2.81** | **217-333** (2.2-3x the countdown's median) |
| before the fix | desktop | 38.2 | 4.15 / 6.81 | 2.04-2.22 / 4.86-5.07 | 400-450 (in the art wait) |
| after | desktop | 3.5 | 4.87 / 7.50 | **0.00 / 2.73-3.36** | **417-517** (about 2x) |

- **A Restart opens about 2 s sooner, as RUNTIME measured:** its art is in on its first frame (the decks are resident,
  the kit is baked) and its clock runs 2.5-3.4 s after the ask, against 4.5-5.1 s before the fix (every one of them
  the 2 s damage bound). The kit is baked 3.5-5.6 s after the first ask (before: only in the third Restart, 34-38 s).
- **But the time it saved was hiding the new view's settling.** In both builds a restarted view's first drawn frame
  takes 200-517 ms (its set-up), and its frames stay at 1.8-3x the battle's steady median for its first 4.4-6.6 s
  (desktop: about 200 ms frames, 5 fps, against 67-83 ms in battle; phone 100-180 ms against 33-50). Before the fix
  that period fell in the 2 s art wait and the countdown, and the battle started just as it ended. Now the countdown
  starts on the set-up frame (a 0.2-0.5 s stall on "3" in all 9 Restarts, none before), and the heavy frames run
  through the countdown into the battle's first 2-3 s (desktop: 200-267 ms frames for its first 1.4-2.5 s; before,
  none of 150 ms or more in any Restart's first 5 s).
- **The first battle of a cold page** has no new countdown hitch (countdown frames over twice its median: 1 of 17-24 a
  run, before and after alike). Its art came in later after the fix in these runs (4.56-4.87 s against 3.17-4.15 s);
  a controlled A/B with the view's art pieces recorded (batch Q3, below) did not repeat it.

#### VS, and VS warming the damage bundle (batch Q2, 19:33-19:38 UTC, inside `quiet.sh`)

`frames5.mjs` vs mode: a cold page, a veteran save, Home's Battle (Ranked: the search, VS, the battle) to 6 s after
the clock runs, CPU 4x; every Ranked match opened in Stone. Three builds: before the kit fix (fdc94dd), the kit fix
without the warm-up (5cc82ca) and the final code (03ecb03); phone x2 (x1 for 5cc82ca) and desktop x1, interleaved.
Times in s from VS on screen unless named; the battle's art wait counts from VS off. Data `runs/frames/vs_*`; tables
`ftable5.py` and `pieces5.py` (the view's pieces and the art files' timings).

| Build | Viewport | VS on screen | Damage bundle fetched | Battle's art wait | VS on to clock running | The view's set-up frame (ms) | "3" on screen |
|---|---|---|---|---|---|---|---|
| before the kit fix | phone | 8.45, 8.45 | 8.72-8.73, by the battle | 2.38, 2.45 | 13.30, 13.45 | 1767-1800, in the art wait | 0.82-0.88 s |
| kit fix | phone | 3.15 | 3.47, by the battle | 2.35 | 8.02 | 1817, in the art wait | 0.88 s |
| final | phone | 3.10, 3.12 | **0.36-0.46, by VS** | **0.00** | **6.90, 6.98** | 1767-1983, **in "3"** | **0.22-0.27 s** |
| before the kit fix | desktop | 8.47 | 8.70 | 2.62 | 14.05 | 1733, in the art wait | 0.92 s |
| kit fix | desktop | 3.07 | 3.34 | 2.40 | 8.40 | 1800, in the art wait | 0.93 s |
| final | desktop | 3.05 | **0.36** | **0.00** | **7.23** | 1817, **in "3"** | **0.30 s** |

- **The kit fix ends VS's wait for the kit:** VS is up 3.05-3.15 s instead of its 8 s bound plus 0.45 s, and the clock
  runs 5.3-5.7 s sooner (RUNTIME: 5.6-6.2 s); the kit is baked when the battle opens.
- **The warm-up does what it says:** the bundle comes in by VS, 0.36-0.46 s after VS shows (before, by the battle, 3.3 s
  later), the battle opens with all its art in (no wait), and the clock runs another 1.0-1.2 s sooner: 6.3-6.8 s
  sooner than before the kit fix in all.
- **But the countdown now starts on the battle view's set-up frame.** In every build the battle view's first frame
  after VS takes 1.7-2.0 s here (CPU 4x, software GL), during which the screen keeps VS's last frame. Before, it fell in
  the art wait; now it falls in the countdown's "3", which the player sees for 0.22-0.30 s instead of 0.8-0.9 s (the
  countdown's timer does not count the frozen frame in full, so the countdown lasts 3.8-4.2 s, not 2.5-3.0).

#### A cold page's first battle (batch Q3, 19:38-19:40 UTC, inside `quiet.sh`)

`frames5.mjs` opening mode (a Quick Battle, `standard.medieval`, from a cold page, CPU 4x), with the view's art pieces
recorded on every frame (the decks' hold, the damage wait, the bases' waits) and the art files' timings; final against
the build before the kit fix, interleaved, phone x2 and desktop x1 each. Times in s from the ask.

| Build | Viewport | Bases in | Damage wait over | Decks' hold settled = art in | Kit baked | Clock running | Countdown frames: p50 / max ms (over 2x p50) |
|---|---|---|---|---|---|---|---|
| before the kit fix | phone | 2.17, 1.85 | 2.84, 2.56 | 4.01, 3.42 | not in the run | 6.54, 5.94 | 117 / 217 (0), 117 / 183 (0) |
| final | phone | 1.95, 1.94 | 2.69, 2.72 | 3.44, 3.54 | 3.97, 4.57 | 6.07, 5.99 | 133 / 217 (0), 117 / 167 (0) |
| before the kit fix | desktop | 2.34 | 2.92 | 4.47 | not in the run | 7.04 | 117 / 350 (6 of 19) |
| final | desktop | 2.32 | 2.94 | 4.57 | 4.19 | 7.27 | 100 / 383 (8 of 20) |

- **The first battle is unchanged, as RUNTIME found.** In every run the last piece is the decks' hold: the ten unit
  sheets (241 KB) start after the bases, as the opening gate means them to (2.0-2.5 s), and are in at 3.4-4.6 s. The
  damage wait still runs out at its 2 s bound in both builds (the kit is not baked yet at CPU 4x), under the hold. The
  slower first battles of batch Q1 were noise of that batch; the gap did not repeat here.
- **No new hitch in its countdown:** no frame over twice the median on the phone in either build; on the desktop 6 of
  19 before and 8 of 20 after, at the same p50 and max.

#### What the faster openings uncover: a battle view's first seconds

Per second from each battle view's first frame (the battle route), the median frame time, in every frames5 run so far
(Q1-Q3: 38 battles, three builds):

| Opening | Build | Set-up frame | Median frame time per second from the route (ms) | Clock running at |
|---|---|---|---|---|
| Restart, desktop | before the kit fix | 400-450 ms | 250 200 200 200 200, **then 83 67 67** | 4.9-5.1 s |
| Restart, desktop | kit fix | 417-517 ms | 267 233 183 217 208, **then 92 67 83** | **2.7-3.4 s** |
| after VS, desktop | before the kit fix | 1733 ms | (set-up) 283 225 233 217 250 258, **then 100 100 83** | 5.6 s |
| after VS, desktop | final | 1817 ms | (set-up) 267 217 283 233 242 233, **then 108 83 83** | **4.2 s** |
| first battle, phone | both | 1183-2317 ms | 133-200 for about 5 s, **then 50-67** | 5.9-7.4 s |

- In every battle of every build, the frames run at 2-3x the battle's steady time for about 5 s from the view's first
  drawn frame, then drop in one step (phone 100-150 ms to 33-67; desktop 200-300 to 67-100), whatever the countdown
  and the clock are doing. It is older than job 3. The slow openings hid it: the clock started as it ended. The fast
  ones start the clock inside it: the battle's first 1.5-2.5 s on a Restart (before: about none) and its first 2-3 s
  after VS (before: 1-2 s) run at the heavy frame time, and the countdown's "3" sits on the set-up frame (after VS,
  0.22-0.30 s on screen; on a Restart a 0.2-0.5 s stall, in all 9 Restarts with the fix).
- These are software-GL frames at CPU 4x, so the size on a real phone is unknown. That makes it an ask, not a block.

#### The orchestrator's pause card fix (8db589c), in the real battle overlay (batch PC, 19:23-19:28 UTC, `capture.sh`)

`pausecard5.mjs` on my production build of 03ecb03 (`S/review/j5/dist-final`) and, for the before, 5cc82ca: a veteran
save, Mode select's Quick Battle (a Skirmish card: Retreat, Quit battle, Settings, Resume), WP9's Pause overlay over the
running battle at 1 s and again at 27 s (Scouted filled), and its two confirmations; each card measured (the panel and
the four buttons' boxes, overlaps, clipped labels, rows, Resume's corner). Phones at DPR 2 with touch, desktops at DPR 1.
Screenshots `S/review/j5/pause-card/<build>_<size>_<n>.png`, numbers in `final.json` and `before.json` there.

| Size | Card (w x h) | Bar | Overlaps | Resume |
|---|---|---|---|---|
| 844 x 390, before | 600 x 212 | one row, the spacer squeezed to 9 px | none | bottom-right |
| 844 x 390 | 660 x 212 | one row; 69 px between Quit battle and Settings | none | bottom-right |
| 667 x 375 | 635 x 261 | **two rows**: Retreat, Quit battle, Settings; then Resume | none | bottom-right |
| 1280 x 720, before | 600 x 263 | one row | **Settings over Quit battle, 26 x 48 px** (the bug) | bottom-right |
| 1280 x 720 | 720 x 263 | one row; 94 px between | none | bottom-right |
| 1920 x 1080 | 900 x 297 | one row; 159 px between | none | bottom-right |

- **Fixed, and it can ship:** no button overlaps another or leaves the card at any size, before or after 25 s of battle;
  no label is clipped; Resume (gold, the largest) keeps the bottom-right corner, Retreat the far left; the Retreat and
  Quit confirmations open over the card and fit at every size. The before build shows the reported overlap at
  1280 x 720.
- **Nit (UI):** at 667 x 375 (iPhone 6-8 and SE landscape, a common size, not an edge case) the bar wraps for 4 px: one
  row needs 637 px (the buttons 529, the tertiary pair's 8 px gap, three 12 px gaps, the spacer's 24 px minimum, the
  bar's 24 + 16 px padding) and the card's bar has 633. The wrap works as designed, but the card grows from 212 to
  261 px (70 % of the screen's height, over the deck) with an empty band left of Resume. A spacer minimum of 16 px at
  the phone size (Settings already keeps Retreat far from Resume, UA-21) or 20 px of left padding would keep one row.
- **The nit is fixed** (the orchestrator's c1181e5, a 16 px spacer at the phone size; batch PC2, 19:44-19:46 UTC, my
  build of 4b39f87): at 667 x 375 the four buttons are on one row (Retreat 41-150, Quit battle 158-291, Settings
  335-462, Resume 474-634 px), the card is 212 px tall as at 844 x 390, no overlap, before and after 25 s of battle;
  844 x 390 is unchanged.
- Seen in passing (not this job's items): at 667 x 375 the HUD's deck cards are about 55 px wide, and each card's
  class badge covers its unit's name ("Bo…", "Pe…", "Tus…"; `pause-card/deck_667_zoom.png`, under the pause overlay,
  which does not change the deck's layout). At 844 x 390 the names read in full. A HUD item for a later UI pass.

#### The boot spec (19:04-19:05 UTC, my own `e2e` lock)

`boot.spec.ts` on my production build (previewed on 8170, Chromium at `/opt/pw-browsers/chromium`, 1 worker): **5 of 5
pass** (the Quick Battle dev route in 6.1 s), then its Quick Battle route 4 more times on its own: **4 of 4** (6.4-6.9 s).
The spec is unchanged since 211e7aa: it passes because the flow is right, not by waiting.

#### Verdict, item 1

| Item | Verdict | Can it ship? |
|---|---|---|
| Pause during the art wait (4208d3e) | **Pass**: all seven checks of the brief, offline and in a live match (batches P, P2) | **Yes** |
| The damage kit's bake (90ad99a) | **Pass**: a Restart's clock runs 2.5-3.4 s after the ask (before: 4.5-5.1 s), VS is up 3.1 s (before: its 8 s bound, 8.5 s), the clock runs 5.3-5.7 s sooner after VS, the first battle is unchanged, and the kit's slices add no hitch | **Yes**, with S2 below |
| VS warms the damage bundle (b753eb2, 2045ead) | **Pass**: the bundle is in by VS (0.4 s after VS shows), the battle after VS opens with no art wait, the clock runs 1.0-1.2 s sooner again (6.3-6.8 s sooner in all) | **Yes**, with S2 below |
| The boot spec | **Pass**: 5 of 5, its Quick Battle route 4 of 4, no added wait | **Yes** |
| The pause card (the orchestrator's 8db589c, c1181e5) | **Pass** at 844 x 390, 667 x 375, 1280 x 720 and 1920 x 1080; my nit is fixed in c1181e5 | **Yes** |

**S2 (RUNTIME's next job; it does not hold the release): start the countdown on the battle view's first drawn frame,
and find what makes a view's first 5 s heavy.**

- (a) With the art waits gone, the countdown starts on the route switch, so its "3" sits on the new view's set-up
  frame: after VS (1.7-2.0 s here, in every build) "3" is on screen for 0.22-0.30 s instead of 0.8-0.9 s; on a Restart
  "3" stalls 0.2-0.5 s. Starting the countdown after the view's first two drawn frames gives "3" its time back and
  costs a frame.
- (b) Every battle view draws at 2-3x the battle's steady frame time for about 5 s from its first frame, in every build
  and every opening, then drops in one step. The fast openings now run the clock inside it (a Restart's first
  1.5-2.5 s, the battle's first 2-3 s after VS). Profile it (long animation frames by script, as RUNTIME's
  `frames.mjs` records them) and check on a real phone; if it shows there, finish or spread that work before the clock
  starts. The same profile covers the set-up frame after VS, which holds VS's last frame still for about 2 s in every
  build.

### 2. WORLD-B's fort pass: wave B's gate, again

Under review: `main-ipy06f` a2231fa with WORLD-B's job 2 (76a6755 S1-a, c284bc5 S1-b, 6b402b6 S2-1 and S2-2, 913dcc7
the nits, cdfb7b6 the evidence), merged into `review`. My captures are of 04f278c: no file under `public/art` differs
between 04f278c and a2231fa. WORLD-B's own count on my scale: the forts 3.22 -> 3.38, the Star Fort 3.57, the Swivel
Gun 3.52, the Grapeshot Gun 3.50, the wave 3.41 -> 3.47. Nit 3 (the crumble's round debris) is in
`atlasBaseView.ts`, not WORLD-B's files, and stays open for later (the orchestrator's call).

#### What I checked

- `look_world.py --ref 9183c2c` on all 52 sheets of the wave: **no failure** (`S/review/j5/metrics/lw_wb.json`, table by
  `j5/bin/lwtable.py`). The 24 fort sheets hold 0.805-1.000 of their shipped pixels, and their visible team share is at
  or above live on every one. The Star Fort is as in job 4 (pixels 0.863; team 6.88 against live 7.03, inside the 0.3
  tolerance). The Swivel Gun's colour rule is 7.48% (job 4 3.8%, live's brass back; the bound broke at 10.6%), and the
  Grapeshot Gun's is 5.06%. The numbers match WORLD-B's report.
- **Budgets:** the scenes in budget (`sizes.py` OK); the Star Fort's sheet 58,302 B (+2.3% on job 4's); the skins
  unchanged.
- **Captures** (job 4's scenarios and seeds, `S/review/j4/scen-j4.json`, tag `now`; `j5/bin/run-i2.sh` inside
  `capture.sh`, 20:25-20:32 UTC, 13 runs, none failed): the forts of both ages on both sides (phone and desktop) with
  heavy enemies on the front forts; the Star Fort (stills, crumble, collapse); the Gunpowder starters (every frame for
  5 s); the three scenes of the nits. Boards in three rows, live / job 4 / now (`S/review/j5/boards-i2/`):
  `forts/md_forts_x3.png`, `gp_forts_x3.png`, `traps_x2.png`, `medieval_forts_1x.png` and `gunpowder_forts_1x.png`
  (device px 1:1), `me_damage.png`, `gu_damage.png`; `bases/star_fort_*` (with `star_fort_faces_x2.png` and the job 4
  -> now difference map `star_fort_job4_vs_now_diff.png`); `tur/gp_starters_x3.png`, `gp1_stack.png`; `scenes/`,
  `birds/`. Sheet boards at game scale, live above now: `boards-i2/sheets/`.
- **The contracts in battle:** the forts' stages, crumble and fall; the Star Fort's eight mounts through crumble 0-3
  on both sides and its collapse: the same as job 4. Nothing broken, no stand-in.

#### Scores (job 4's rubric and scale; the items job 2 touched)

| Group | Item | Job 4 | Now: SS MAT SHD OUT READ MOT (mean) | What changed at game scale |
|---|---|---|---|---|
| Fort | Shield Barricade (starter wall) | 3.40 | 3.6 3.5 3.5 3.3 3.6 3.2 (3.45) | the pavises' lit oak rims part the six faces; the pale bank stones read |
| Fort | Longbow Tower | 3.40 | 3.6 3.5 3.6 3.4 3.6 3.2 (3.48) | the courses in three groups, lit top to shadowed foot; the hoarding's dark band under the platform is a new shape that reads |
| Fort | Crossbow Keep | 3.40 | 3.6 3.5 3.6 3.4 3.6 3.2 (3.48) | the rings cut into lit, front and shadow sectors; the machicolations' dark band under the lip |
| Fort | Levy Camp | 3.30 | 3.4 3.3 3.4 3.3 3.5 3.2 (3.35) | the canvas's three sectors are faint at 1x; the water barrel is a small dark shape with its band |
| Fort | Gabion Wall (starter wall) | 3.28 | 3.6 3.6 3.6 3.3 3.7 3.0 (3.47) | the best of the pass: pale earth tops over darker lower thirds make the tiers read as baskets at 1x |
| Fort | Musket Redoubt | 3.28 | 3.4 3.4 3.4 3.4 3.5 3.2 (3.38) | the pale earth caps in the parapet's baskets read; the lit plank |
| Fort | Militia Muster | 3.13 | 3.3 3.2 3.2 3.2 3.4 3.2 (3.25) | the posts' pale caps and the drum's hoops are two pale accents; the canvas split is faint |
| Fort | Cavalry Picket | 3.15 | 3.3 3.2 3.2 3.2 3.4 3.2 (3.25) | the pale straw bale reads inside the lean-to; the lit beam is faint |
| Trap | Wolf Pits | 3.10 | 3.3 3.2 3.2 3.2 3.4 3.0 (3.22) | the seven pale stake points read at 1x: the sign works |
| Trap | Bear Snares | 3.10 | 3.3 3.3 3.2 3.2 3.4 3.0 (3.23) | the lit steel jaws read as pale rings among the leaves |
| Trap | Powder Keg | 3.05 | 3.1 3.1 3.1 3.2 3.2 3.0 (3.12) | the keg's pale band barely reads at 1x: the weakest sign |
| Trap | Fougasse | 3.05 | 3.2 3.2 3.2 3.2 3.3 3.0 (3.18) | the pale cairn reads on its dark mound |
| Base | Star Fort | 3.50 | 3.7 3.5 3.6 3.5 3.6 3.2 (3.52) | the cavalier's broad tone bands and the bastions' panels show at x2 but are faint at phone scale (job 4 -> now changes only the cavalier and the lower faces): S2-1 partly met |
| Turret | Swivel Gun (starter) | 3.45 | 3.5 3.5 3.5 3.5 3.6 3.4 (3.50) | bronze again: a warm barrel with brass hoops, no longer steel. S2-2 met |
| Turret | Grapeshot Gun (starter) | 3.48 | 3.5 3.4 3.6 3.5 3.6 3.4 (3.50) | the cheek's lit top band breaks the flat green. S2-2 met |
| Scene note | Star Fort Coast | 3.35 | 3.5 3.3 3.4 3.3 3.5 3.2 (3.37) | the clouds' bellies are a little broken; still a paper cut-out |
| Scene note | Castle Hills under Winterfall | 3.10 | 3.1 3.0 3.2 3.2 3.3 3.0 (3.13) | the inner towers' small cones are a darker slate now, apart from the snow; the corner cones as before |
| Scene note | The birds (five scenes) | 3.40 | 3.5 3.2 3.2 3.3 3.7 3.6 (3.42) | the Treasure Cove parrots are a darker green, a firmer step on the fort wall |

Scores sheet `S/review/j5/scores/scores5.py` (job 4's for every other item).

- **The forts: 3.22 -> 3.32** (walls, towers and camps 3.29 -> 3.39; traps 3.08 -> 3.19). WORLD-B counts 3.38 (3.42 and
  3.29). We differ most on the traps and the two camps: at 1x their new signs are 2-5 device px features, and only the
  Wolf Pits' points, the Bear Snares' rings and the Fougasse's cairn read in a phone battle.
- **The wave, 32 items: 3.41 -> 3.45** (3.445; WORLD-B 3.47); with the three scene notes, 35 items: 3.43. By group: the
  bases 3.57, the turrets 3.54, the forts 3.32, the skins 3.45.

#### The gate (audit 7.4)

- No item under 3 in SS, MAT, SHD, OUT or READ: **met** (the lowest is the Powder Keg's 3.1).
- The wave's mean at least 3.5: **not met: 3.445**, 1.75 item-points short over 32 items (job 4: 3.05).
- The bases and the starter turrets at 3.8 in spirit: **not met**, as in job 4. The Keep is at 3.62 (art columns
  3.70) and the Star Fort at 3.52 (art columns 3.60). The Swivel Gun and the Grapeshot Gun are at 3.50 (art columns
  3.53 each).

#### Where the gap is: about half in the forts' art, half in the held columns

Two views, which agree on the answer:

- **By column, over the whole wave:** the four art columns average 3.49 (SS 3.54, MAT 3.41, SHD 3.45, READ 3.55), at the
  standard. The two contract-held columns are OUT 3.43 (the v4 line on the HD sheets, as for the units) and MOT 3.30
  (the shipped motion: turret clips keep their timing, the bases' crumble is the shipped one, and a fort or trap has no
  idle and no hit reaction). Of the shortfall to 3.5, 84% is in OUT and MOT (MOT alone 62%) and 16% in MAT and SHD.
- **By item:** the 20 items besides the forts average 3.52. The 12 forts average 3.32: art columns 3.39 (job 4 3.23),
  OUT 3.28, MOT 3.12. Four forts are at the art standard (3.52, job 3's decorations; the turrets are at 3.56): the two
  starter walls (the Shield Barricade 3.55, the Gabion Wall 3.63) and the two stone towers (3.58 each). Eight are
  short: the Levy Camp 3.40, the Musket Redoubt 3.43, the Militia Muster and the Cavalry Picket 3.28, and the four
  traps 3.13-3.30.
- **What each lever is worth:** the eight forts' art at the standard takes the wave to about 3.48. The forts' and traps'
  OUT and MOT at the turrets' level (3.53 and 3.45) also takes it to about 3.48. Neither closes the gap alone; both
  together do.
- So wave B's gap is about half the forts' art and half the held columns. The forts' art is the only part an art pass
  inside the contracts can reach. But the second pass added 0.16 to it, against 0.26 for the first, at 40-130 device px,
  and a third pass on the eight forts would gain less.

#### Verdict, item 2

**Wave B does not pass the gate by the number: 3.445 against 3.5, with nothing under 3.** The pass did what it set
out to do. S1-a is met for the walls and towers, and in part for the camps. S1-b's signs read on three traps of four
(the Powder Keg's band barely reads). S2-2 is met. S2-1 is met in part: the Star Fort's split is faint at phone scale.
Every item is better than job 4 and than live, all checks are green, and nothing regressed.

**Can wave B ship? Yes, with a recorded exception** (my recommendation; the orchestrator's call). The exception: the
wave's mean is 3.445 against 3.5, the forts are at 3.32, and the bases and starters are under 3.8 in spirit. Another
fine-grain pass inside the contracts would not reach 3.5 on its own. The levers that can are outside WORLD-B's brief,
the same as for the decorations:
- a fort and trap hit reaction (a shake and a flash, at runtime): MOT +0.2 to +0.3 on all twelve, about +0.01 to +0.02
  on the wave;
- the HD sheets in battle on 2x screens: SS, OUT and READ on the forts and turrets, about +0.05 by WORLD-C's estimate.
  It belongs to the open world-HD question with the owner.
- Together, the two would take the wave to about 3.51.

Asks, none of them a condition of the release:
- **S2 (WORLD-B, a later wave):** the eight forts under the art standard, the traps first. The Powder Keg needs a
  bolder sign (its band is 2-3 device px at 1x; a pale keg on dark straw, or a fuse spark, would read). The camps need
  value steps at the size of the Gabion Wall's tops, not hoops and caps.
- **Nit:** the Star Fort's bastions still read as an even beige with fine lines at phone scale. Tone groups wider than
  its 20 levels (WORLD-C's forts use 25-40 in fill) would show the split. If the base is touched again, do it then.
- Open from job 4: nit 3, the crumble's round debris ovals (`atlasBaseView.ts`, not WORLD-B's files).

Counts: 15 items re-scored (18 with the scene notes), 0 under 3; the wave 3.41 -> 3.45; asks: 1 S2, 1 nit, 1 carried.

### 3. World wave C's gate (Industrial and Modern)

Under review: `main-ipy06f` a2231fa with WORLD-C's jobs 1 and 2 (job 2: 16c9892 the forts and both bases, 7d46120 the
Rail Barricade and the report, 3df4f99 the evidence and the scores; 4abdcbc, later, adds evidence only). Before =
9183c2c (live). WORLD-C's own count: 3.07 -> 3.46 (job 1) -> 3.49 (job 2) over 37 items, the forts 3.45, the bases
3.54. Scores sheet `S/review/j5/scores/scoresc.py`; boards `S/review/j5/boards-i3/`.

#### What I checked

- `look_world.py --ref 9183c2c` on all 52 sheets of the wave (the two bases and their collapse kits, the 12 turrets,
  the 12 forts' 1x and HD sheets, the six skins and their kits): **no failure** (`S/review/j5/metrics/lw_wc.json`).
  Sheet pixels 0.82-1.006 of the shipped (the Boiler Mortar +0.6%, inside +2%). The visible team share is at or above
  live on every turret and fort, and within the 0.3 tolerance on the rest (the Bunker 6.34 against 6.39, the Rail
  Barricade 8.68 against 8.75, the Rifle Depot 18.85 against 19.06). Only small special frames top the colour rule (a
  signal lamp, a beacon, a fort's rubble), and the tool passes them as shipped. The numbers match WORLD-C's report.
- **Budgets:** the skin sheets 43.3-71.7 KB (at most 100); the thumbnail atlas 64.4 KB (at most 70, unchanged since job
  1); the five scenes 73.6-99.6 KB (at most 110; `sizes.py` OK, every colour rule under its bound). The base sheets
  are in budget too, but the Foundry's grew 50.0 -> 77.0 KB and the Bunker's 41.8 -> 47.4 KB. That weight is in the
  opening's first load (job 1's S2-b).
- **Captures** (`S/review/j5/scen-c.json`, 34 scenarios on job 4's layout, phone 844 x 390 and desktop 1280 x 720 at DPR
  2; `run-cap.sh` inside `capture.sh`): the live side 19:15-19:52 UTC (batches C0 and C0b) and the after side
  20:38-20:53 (34 runs, none failed). They cover the Foundry, the Bunker and the six skins with turrets on all eight
  mounts and a fort per side (stills at crumble 0-3 on both sides, the blue side's collapse); the four turret sets at
  every frame for 5 s; every fort and trap of each age on both sides, with heavy enemies on the front forts; and the
  five scenes over the birds' loop. Customize: WORLD-C's `wc-world-screens.json` (16 screens, both trees, 20:53-21:00).
- **Boards** (live above after): `bases/<base>_{phone,desktop}_*` (stills, crumble, collapse, x3) and
  `bases/skins_blue_c0_live_after.png`, `collapse_all_half.png`; `tur/<set>_stack.png`, `_x3.png`;
  `forts/in_forts_x3.png`, `mo_forts_x3.png`, `in_damage.png`, `mo_damage.png`; `scenes/scenes_desktop_f90.png`;
  `screens/bases_{phone,desktop}.png`; sheets at game scale in `sheets/`.
- **The contracts in battle:** every turret sits on its mount on both bases and all six skins, through crumble 0-3 on
  both sides. The eight collapses play as live (flash, shatter, debris, dust, the turrets falling). The forts break
  through their stages and fall. The team colours hold on both sides. Customize: the stage shows each base, and the
  tiles read as their skins, laid out as live. Nothing is broken or missing, and no stand-in shows.

#### Scores (job 4's rubric and scale)

The before column is WORLD-C's, which I checked against my live captures and kept: it sits on my scale. After is mine,
with WORLD-C's in brackets.

| Group | Item | Before | After: SS MAT SHD OUT READ MOT (mean) [WORLD-C] | At game scale |
|---|---|---|---|---|
| Base | Foundry | 3.00 | 3.6 3.5 3.6 3.6 3.7 3.2 (3.53) [3.57] | the hall face lit at its upper left, dark at its lower right; arched window frames, the downpipe, the cog band, the chimney's split. The brick's tone groups are broad |
| Turret | Gatling Gun (starter) | 3.23 | 3.7 3.5 3.6 3.6 3.7 3.4 (3.58) [3.63] | the lit barrel cluster and copper bands read first among the turrets |
| Turret | Mortar Pit (starter) | 2.90 | 3.5 3.4 3.5 3.5 3.6 3.2 (3.45) [3.52] | the tube is lit; the crew is still the shipped soft shape |
| Turret | Boiler Mortar | 3.10 | 3.6 3.5 3.5 3.5 3.6 3.4 (3.52) [3.53] | the steel bands and the gauge |
| Turret | Tesla Tower | 3.27 | 3.6 3.5 3.5 3.5 3.6 3.5 (3.53) [3.55] | the coil's rings and the globe |
| Turret | Rivet Spitter | 3.05 | 3.5 3.5 3.5 3.5 3.5 3.3 (3.47) [3.52] | a gauge on the body, lit metal |
| Turret | Steam Hammer | 3.10 | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) [3.48] | the A-frame's lit front legs: a small step at 1x |
| Fort | Trench Parapet (starter wall) | 2.93 | 3.5 3.5 3.5 3.4 3.6 3.2 (3.45) [3.50] | the planks lit at the near end over stained feet; the trench sign reads, small |
| Fort | Sniper Nest | 2.88 | 3.5 3.4 3.5 3.4 3.6 3.1 (3.42) [3.50] | the pale hessian screen under the deck reads on the lattice |
| Fort | Recruiting Depot | 3.03 | 3.6 3.5 3.6 3.4 3.7 3.1 (3.48) [3.55] | the lit slate gable roof reads first among the forts; the pale crates |
| Fort | Tripwire Charge (trap) | 2.87 | 3.2 3.3 3.3 3.2 3.3 3.0 (3.22) [3.38] | the dark tin reads on its pad; its burst only at x2 |
| Fort | Rail Barricade | 3.03 | 3.4 3.5 3.5 3.4 3.4 3.0 (3.37) [3.45] | the sleepers from a lit top to a dark foot; the ballast heap faint |
| Fort | Tesla Pylon | 3.15 | 3.4 3.4 3.5 3.4 3.5 3.2 (3.40) [3.47] | the pale warning diamond reads at the foot |
| Base | Bunker | 2.95 | 3.4 3.4 3.6 3.5 3.5 3.2 (3.43) [3.52] | the lit left bays over darker right bays read as a step, not a turned form; still a large grey mass between the turrets |
| Turret | MG Nest (starter) | 3.08 | 3.6 3.5 3.5 3.5 3.6 3.3 (3.50) [3.52] | the helmets' lit tops, the barrel's highlight |
| Turret | Flak Gun (starter) | 3.18 | 3.6 3.5 3.6 3.5 3.6 3.4 (3.53) [3.57] | as the MG Nest; the shield plate |
| Turret | Howitzer | 3.02 | 3.5 3.5 3.5 3.5 3.6 3.3 (3.48) [3.52] | the finish's highlights |
| Turret | Searchlight Sniper | 3.08 | 3.6 3.5 3.5 3.5 3.6 3.3 (3.50) [3.52] | the lamp's lit rim |
| Turret | Anti-Tank Gun | 3.02 | 3.5 3.5 3.5 3.5 3.6 3.3 (3.48) [3.52] | the finish's highlights |
| Turret | Rocket Battery | 3.02 | 3.5 3.4 3.5 3.5 3.5 3.3 (3.45) [3.45] | the finish's highlights |
| Fort | Sandbag Bunker (starter wall) | 3.03 | 3.5 3.5 3.5 3.4 3.5 3.2 (3.43) [3.50] | the dark loophole plate reads in the bags; the bags' split |
| Fort | Pillbox | 3.03 | 3.4 3.4 3.4 3.4 3.5 3.0 (3.35) [3.43] | the dark observation slit on its lit sill |
| Fort | Forward Base | 2.97 | 3.5 3.4 3.5 3.4 3.5 3.0 (3.38) [3.45] | the drums at the bag row's end; the shell's darker band |
| Fort | Minefield (trap) | 2.72 | 3.3 3.3 3.3 3.3 3.4 3.0 (3.27) [3.35] | a row of pale mine plates |
| Fort | Rifle Depot | 2.87 | 3.5 3.4 3.5 3.3 3.5 3.0 (3.37) [3.45] | the tent's lit half; the cream target |
| Fort | Wire Snare (trap) | 2.78 | 3.3 3.4 3.3 3.3 3.4 3.0 (3.28) [3.35] | the pale coil reads |
| Skin | Copper Foundry | 3.32 | 3.5 3.5 3.5 3.5 3.6 3.5 (3.52) [3.62] | dressed stone over the pill-like blocks; the turrets' finish |
| Skin | Rail Depot | 3.32 | 3.5 3.4 3.5 3.5 3.5 3.5 (3.48) [3.57] | the brick's lit band; the locomotive |
| Skin | Clocktower Works | 3.23 | 3.5 3.4 3.5 3.5 3.5 3.5 (3.48) [3.60] | the tower's pale quoins are gone: calmer, but plainer at game scale |
| Skin | Desert Bunker | 3.20 | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) [3.50] | the adobe's shading |
| Skin | Jungle Outpost | 3.20 | 3.5 3.4 3.5 3.5 3.5 3.5 (3.48) [3.52] | the concrete's shading; the falls |
| Skin | Arctic Radar Station | 3.15 | 3.4 3.4 3.5 3.5 3.5 3.4 (3.45) [3.48] | the snow-capped concrete; the dome |
| Scene | Viaduct Gorge | 3.32 | 3.4 3.3 3.3 3.4 3.6 3.4 (3.40) [3.42] | the gull-wing hawks only |
| Scene | Zeppelin Docks | 3.32 | 3.4 3.3 3.3 3.4 3.6 3.4 (3.40) [3.42] | the gull-wing gulls only |
| Scene | Modern classic | 3.00 | 3.4 3.2 3.4 3.3 3.5 3.4 (3.37) [3.45] | the skyline's depth bands and darker landmarks; the birds |
| Scene | Desert Airbase | 2.97 | 3.4 3.3 3.4 3.3 3.5 3.4 (3.38) [3.42] | the mesas' cliffs; the birds |
| Scene | Monsoon River | 3.30 | 3.4 3.3 3.3 3.4 3.5 3.4 (3.38) [3.40] | the birds only |

- **The wave, 37 items: 3.07 -> 3.44** (3.437; WORLD-C 3.49). Without the five scenes, 32 items: 3.05 -> 3.45.
- By group: the bases 2.98 -> 3.48; the turrets 3.09 -> 3.50; the forts 2.94 -> 3.37 (walls, towers and camps 3.41,
  the three traps 3.26); the skins 3.24 -> 3.48; the scenes 3.18 -> 3.39.
- We differ most on the forts (0.07 under WORLD-C's count, the traps 0.10), the skins (0.07) and the Bunker (0.09), as
  WORLD-C itself predicted from wave B ("about 3.46 by the reviewer's scale").

#### The gate (audit 7.4)

- No item under 3 in SS, MAT, SHD, OUT or READ: **met** (the lowest are 3.2: the Tripwire Charge's SS, the Modern
  classic's MAT).
- The wave's mean at least 3.5: **not met: 3.44**, 2.33 item-points short over 37 items.
- The bases and the starter turrets at 3.8 in spirit: **not met.** The Foundry is at 3.53 (art columns 3.60), the
  Bunker at 3.43 (3.48), the Gatling Gun 3.58, the Mortar Pit 3.45, the MG Nest 3.50 and the Flak Gun 3.53.

#### Where the gap is: mostly in the held columns, as with the decorations

- **By column, over the whole wave:** SS 3.48, MAT 3.42, SHD 3.47, READ 3.54 (the art columns 3.48), OUT 3.44 and MOT
  3.27. Of the shortfall to 3.5, 76% is in OUT and MOT (MOT alone 60%: the turrets' clips, the bases' crumble and the
  forts' stages are the shipped motion, and this wave is presentation only), and 24% is in the art columns, nearly
  all of it MAT (brick, concrete and canvas read as broad tone groups).
- **By item:** no group holds the wave as wave B's forts did. The turrets are at 3.50, the bases 3.48, the skins 3.48,
  the forts 3.37 and the scenes 3.39. The forts' art columns are at 3.45 (the walls 3.49, the traps 3.32), and their
  OUT and MOT at 3.36 and 3.07.
- **What each lever is worth:** the forts' art at the standard takes the wave to about 3.46. Their OUT and MOT at the
  turrets' level also gives about 3.46. MOT at 3.5 over the whole wave gives 3.48, and OUT with it 3.49. Another art
  pass inside the contracts would gain little. The rest needs the levers outside them.

#### Frame time (the Modern classic with the Bunker, 21:18-21:21 UTC, inside `quiet.sh`)

Job 4's method (`S/review/j4/bin/ft.mjs` by `S/review/j5/bin/run-i3ft.sh`): the sandbox's real-sim battle in the Modern
age on the classic scene, phone 844 x 390 at DPR 2, CPU 4x, a 15 s window after the warm-up, three pairs alternating;
dev servers by exec, each port checked by `bases/modern.png` (after 47,358 B, live 41,832 B). Data
`S/review/j5/metrics/ft_modern_classic.json`. In ms per frame:

| Tree | Mean (3 runs) | Median | p95 | Frames in 15 s |
|---|---|---|---|---|
| live 9183c2c | 68.7, 61.7, 80.5 | 66.7, 66.6, 83.3 | 100.1, 100.0, 116.7 | 219, 244, 187 |
| after a2231fa | 47.8, 51.5, 62.8 | 50.0, 50.0, 66.6 | 66.8, 83.3, 100.0 | 314, 292, 239 |

**No regression:** the after tree is faster in every pair (mean 20-30% lower). The difference is not the art alone,
since the after tree also carries the runtime work since live (jobs 1-3). It is enough to say that wave C's heavier
base sheet and scenes cost no frame time that shows at CPU 4x.

#### Findings by severity

- **S1:** none.
- **S2 (WORLD-C, a later wave):**
  1. **The Bunker** (3.43, art columns 3.48) is the weakest base of the four waves. Its bays read as a step on a large
     grey mass. It needs a turned form: a lit and a shadowed face on each block, with tone groups 25-40 levels apart in
     fill, as WORLD-C's own forts use. It also needs one value anchor between the turrets, such as a dark recessed bay
     or a painted unit marking, so it can approach the 3.8 the bases are held to in spirit.
  2. **The three traps** (3.26, art columns 3.32), as in wave B: the Tripwire Charge's burst, the mine plates and the
     coil read at x2, not at 1x in a phone battle. Each needs a value step at the size of the Recruiting Depot's roof.
- **Nits:**
  1. Clocktower Works lost its pale quoins: the tower is calmer but plainer at game scale. Bring back a lit corner.
  2. The crumble's round debris ovals show on the Industrial and Modern bases at crumble 1-3 too (`atlasBaseView.ts`,
     as wave B's nit 3).
  3. The Foundry's sheet grew 54% in bytes (50.0 -> 77.0 KB): within budget, but in the opening's first load.

#### Verdict, item 3

**Wave C does not pass the gate by the number: 3.44 against 3.5 over 37 items, with nothing under 3.** The bases and the
starters are under 3.8 in spirit. Every item is better than live, all checks are green (look_world on 52 sheets, every
budget, the contracts in battle, Customize, the Modern classic's frame time), and nothing regressed. The job 2 pass did
what its brief asked. The walls and towers took the light split and a shape that reads at 1x (the Recruiting Depot's
roof, the Sniper Nest's screen, the Sandbag Bunker's plate, the Rifle Depot's target). The bases took their split; the
Foundry's reads, the Bunker's barely.

**Can wave C ship? Yes, with a recorded exception** (my recommendation; the orchestrator's call), the same as wave B.
Three quarters of the gap is in the held columns, and the art columns are at the standard but for MAT. A third art
pass inside the contracts would not reach 3.5. The levers that would are outside WORLD-C's brief:
- the HD sheets in battle on 2x screens: about +0.05 (WORLD-C's estimate). Track HD (the world HD tier) was approved by
  the owner today;
- a fort and trap hit reaction (MOT): about +0.02;
- the far and mid strips of Viaduct Gorge, Zeppelin Docks and Monsoon River: about +0.02.

Counts: 37 items scored, 0 under 3; the wave 3.07 -> 3.44; asks: 2 S2, 3 nits.

## Job 6: RUNTIME's job 4, the live game under the merged signature work, the world HD tier

Brief: `docs/art-round/review-6.md`. Under review: `main-ipy06f` d41d203 (= c05a3fd plus SIG-ART's aimData test fix
722912f; no `src` or `public` difference between them), against live `main` 19bc466 (released 2026-12-15). Scratch
`S/review/j6/`. This section grows with each item.

### 1. RUNTIME's job 4 (2d60067)

Under review: RUNTIME's 2ec7134, 1ce00c3, c08892c and 11b6cfe (the countdown), 84ed537 and fc37233 (Auto's verdict and
the severe drop), 7cf7d8b (the class gem), as they are in d41d203. RUNTIME's claims: `docs/art-round/reports/runtime.md`,
"Job 4". Method: my production builds (`dist-after`, `dist-live`) served by `vite preview`, a fresh browser context per
run, SwiftShader, phone 844 x 390 and desktop 1280 x 720 at DPR 2 unless named.

#### Code read (no finding)

- The countdown: `startBattle` waits for the art, then `whenShown`; `BattleView.shown` resolves as the view's third frame
  begins, and the start runs in that frame's microtask, so "3" is set inside the frame it first paints in.
  `runCountdown` takes each step on the first frame where `frame time - t0 + interval / 2` reaches its due time (700,
  1400, 2100 ms), one step a frame, with a timer backstop (`COUNTDOWN_LATE_MS`) when frames stop. `frameTiming` reads the
  frame's own time (`pixiHost.frameTime`: Pixi's `lastTime + elapsedMS` while its listeners run, which is the rAF
  timestamp). The session's frame clock (`frameMs`, the ticks a frame runs) still counts from the callbacks' time: no
  tick moves.
- Auto: `AutoPresetMonitor` drops on the 3 s window's average over 20 ms or, after 1 s of window, over 40 ms; frames are
  capped at 250 ms, the first frame (0 ms) and the 1.5 s warm-up are not counted. `AutoVerdict.note` keeps Lite only for
  a drop at most 20 s into the view's fed frame time; `main.tsx` reads `autoVerdict.start` when each view is made, so a
  reload starts over. An explicit setting builds its monitor with `initialPreset` and never feeds it; `setSettings`
  makes a new monitor and does not call `onPresetChange`, so a Settings change never writes the verdict.
- The gem: a container query on the cards area (at most 350 px) moves the class disc to the card's top-right corner,
  hides it while the counter tab (which carries the same glyph) shows, and clips the card's own layers instead of its
  contents. The cards area is 227-272 px at 667 x 375 and 360-718 px at the four budget sizes, so only 667 x 375 takes it.

#### Sim, replays and ticks (no change)

`vitest` on d41d203 (`S/review/j6/logs/tests-item1.log`, `tests-i2.log`): goldens 01-17 each re-simulate to their
recorded final hash; `replay.test.ts`, `modesReplay.test.ts`, `replayPlayer.test.ts`; RUNTIME's
`controller.test.ts`, `session.test.ts`, `pixiHost.test.ts`, `autoPreset.test.ts`, `battleView.test.ts`: all pass (14
files, 186 tests; then 81 files, 4,710 tests with `tests/integrity`, `src/visuals/test` and `src/content/test`).

#### The even countdown (batch C2, 09:48-10:00 UTC, quiet, load 1.5-3)

RUNTIME's `frames6.mjs` (my job 5 `frames5.mjs` plus the countdown number's text and opacity on every frame), frozen in
`S/review/j6/bin/`, read by my own `accept7.py` and `cdsteps.py` (they reproduce RUNTIME's batch B4 table from its data).
CPU 4x; after (d41d203) and live (19bc466) alternating; each run started only below a 1-minute load of 4. "Steps" =
from the frame a number's text is first in the page to the frame it changes ("3" from the later of that and the set-up
frame's end), the reviewer's way and RUNTIME's acceptance; "visible" = from the first frame it shows at an opacity over
0.1. Data `S/review/j6/runs/cd2/`, tables `S/review/j6/metrics/cd2_table.md`, `cd2_steps.txt`. (Batch C, 09:25-09:36,
ran beside other tracks' typechecks and tests at load 9-15, with set-up frames of 4-16 s; it is discarded but for the
step check below, and the orchestrator added `heavy.sh` the same hour.)

| Opening | Build | Battles | Set-up frame (ms) | "3" shows (s after the set-up frame) | Steps "3" / "2" / "1" (ms) | "3" / mean | Within 10 % | Clock (s after the set-up frame) |
|---|---|---|---|---|---|---|---|---|
| after VS, phone | after | 3 | 1567-1917 | 0.27-0.32 | 667-750 / 617-733 / 734-767 | 0.91-1.08 | **3 of 3** | 2.40-2.45 |
| after VS, phone | live | 2 | 2067-2117 | under it | 250-267 / 900 / 800-833 | 0.29-0.31 | 0 of 2 | 1.95-2.00 |
| after VS, desktop | after | 2 | 1667-1983 | 0.35-0.45 | 650-800 / 650-800 / 583-766 | 0.94-1.13 | 1 of 2 | 2.38-2.67 |
| after VS, desktop | live | 2 | 1767-1967 | under it | 350-367 / 967-983 / 983-1134 | 0.35-0.36 | 0 of 2 | 2.30-2.48 |
| Restart, phone | after | 6 | 83-133 | 0.10-0.13 | 700-717 / 683-717 / 683-734 | 0.99-1.04 | **6 of 6** | 2.13-2.17 |
| Restart, phone | live | 3 | 200-233 | 0.10 | 650-667 / 750-800 / 700-867 | 0.78-0.92 | 1 of 3 | 2.12-2.32 |
| Restart, desktop | after | 3 | 117-150 | 0.18-0.22 | 666-717 / 683-734 / 683-733 | 0.91-1.05 | **3 of 3** | 2.15-2.20 |
| Restart, desktop | live | 3 | 433-483 | 0.22-0.25 | 433-684 / 983-1067 / 816-1066 | 0.42-0.69 | 0 of 3 | 2.42-2.80 |
| cold Quick Battle, phone | after | 2 | 1133-1467 | 2.17-2.72 (art wait) | 684-733 / 683-733 / 684-733 | 0.93-1.07 | **2 of 2** | 4.07-4.60 |
| cold Quick Battle, phone | live | 1 | 1283 | 2.48 | 833 / 850 / 767 | 1.03 | 1 of 1 | 4.72 |
| cold Quick Battle, desktop | after | 1 | 1633 | 3.83 | 700 / 684 / 750 | 0.98 | **1 of 1** | 5.75 |
| cold Quick Battle, desktop | live | 1 | 1433 | 4.40 | 1083 / 767 / 716 | 1.46 | 0 of 1 | 6.42 |

- **"3" shows as long as "2" and "1": 16 of 17 countdowns within 10 % (live: 2 of 12).** After VS the player now sees
  "3" for 667-800 ms (live 250-367 ms, spent under the set-up frame): it appears 0.27-0.45 s after the set-up frame,
  on the view's third frame, as designed. The clock after VS starts about 0.45 s later than live's on the phone (the
  countdown no longer runs under the set-up frame).
- **The one miss** is the desktop after VS (1.13): its countdown runs on 183-267 ms frames (this machine draws the
  2560 x 1440 canvas in software), so "2" can only change on the frame nearest its time, 100 ms late here. RUNTIME's
  explanation holds; at 60 fps a step lands within 8 ms.
- **Each step lands on the frame nearest its time** (`cdsteps.py`; due 700, 1400 and 2100 ms after "3"): after, 49 of
  51 steps, all within 50 ms on the phone and the Restarts, within 116 ms on the desktop's 183-267 ms frames; the two
  others were 17 and 50 ms off where the next frame came longer than the last (the rule can only guess the next
  frame from the last). Live: 0 of 36 (timers, 0.13-2.35 s late after the set-up frame). Under batch C's load (frames
  up to 550 ms) the rule still put 46 of 51 steps on the nearest frame.
- **Visible time** (the number's 700 ms `ab-count` animation fades in over its first 35 %): on the Restarts and after VS
  it tracks the steps (after VS 667-800 ms; Restarts 516-650 ms each, every number alike). On a cold Quick Battle at
  High (117-133 ms frames at the countdown's start) "3" is visible 417-533 ms against 550-650 ms for "2" and "1": the
  first two frames of each number draw it at opacity 0 (the animation starts on the next frame), and two frames are
  longer at High than at Lite. Live has the same (its cold "3" visible 617 of its 833 ms). On a 60 fps phone the two
  frames are 33 ms. No ask.

#### Graphics Auto's page verdict (batch V, 09:36-09:42 UTC, quiet, load 1.5-2.6)

`auto7.mjs` (`S/review/j6/runs/auto/`, table `bin/autotable.py`): the view's preset and setting on every frame, and Auto's
fed frame time (`autoPreset.elapsedMs`) at the drop. Phone at CPU 4x unless named.

| Run | Battles, in page order | Result |
|---|---|---|
| Auto, after (phone) | cold Quick Battle; Restart; Quit, Home's Battle (Ranked, through VS); reload; Quick Battle | High, drops at 5.17 s from its first frame (fed 2,665 ms); **Lite from the first frame**; **Lite from the first frame**; after the reload **High again**, drops at 5.15 s (fed 2,799 ms) |
| Auto, after (desktop) | the same | drops at 5.38 s (fed 2,758 ms); Lite; Lite; after the reload High, drops at 4.88 s (fed 2,588 ms) |
| Auto, live 19bc466 (control) | the same | every battle starts High and drops at 5.3-7.2 s (fed 4.6-4.8 s): the old way |
| Graphics High, after | Quick Battle for 16 s; Restart | **High throughout** (100 ms frames, never Lite) |
| Graphics Lite, after | Quick Battle | Lite from the first frame |
| Auto, then High, then Auto, after | Quick Battle (drops: the verdict is Lite); Graphics High, Quick Battle; Graphics Auto, Quick Battle | drops at 5.40 s (fed 2,672 ms); **High throughout** although the verdict is Lite; **Lite from the first frame** |

- **The verdict:** after the first battle drops (here 2.6-2.8 s of fed frame time, well inside the 20 s), a Restart and
  a later match through VS open at Lite: met. The verdict does not outlive the page: met (the reload starts High).
- **An explicit setting is never overridden:** met both ways (High stays High over a Lite verdict; Lite is Lite).
- **A device far over the limit drops after 1 s:** met. The drop comes at 2.6-2.8 s of fed frame time (the 1.5 s
  warm-up plus 1.1-1.3 s of window) against live's 4.6-4.8 s (warm-up plus the full 3 s); on the wall clock 4.9-5.4 s
  from the view's first frame against live's 5.3-7.2 s (the set-up frame counts as 250 ms).
- **A device that keeps High keeps it on the next battle; a late drop is not kept** (batch C2, the end, 09:57-10:00,
  CPU 1x at DPR 1, `S/review/j6/runs/auto2/`). At 844 x 390 this machine cannot hold High even at CPU 1x (median 16.7 ms,
  but about 20 ms on average over the window: Auto drops at about 6 s, and the Restart opens at Lite, as it should for
  an early drop), so the check ran on smaller screens:

  | Screen (DPR 1, CPU 1x) | The first battle | The Restart |
  |---|---|---|
  | 667 x 375 | High for 25 s, then a late drop in the fight (fed 24.6 s) | **High**, and High throughout its 8.6 s |
  | 568 x 320 | High for 26.6 s, then a late drop (fed 25.7 s) | **High** throughout |
  | 568 x 320, CPU 8x from 21 s | the forced drop at fed 21.1 s (late) | **High** throughout |
  | 667 x 375, CPU 8x from 21 s | it dropped on its own first, at fed 15.8 s (early) | **Lite** from its first frame |

  So a battle that held High for its first 20 s of frames leaves the next one at High, and the 20 s line sits where
  RUNTIME says, counted in fed frame time.

#### The HUD class badge as a corner gem (batch H, 09:42-09:46 UTC, capture)

RUNTIME's `hudcards.mjs` on both builds (a returning player's Quick Battle; the four Stone starters and the tightest tray
of seven troops with the Fort button and a power; phones at DPR 2 with touch, the desktop at DPR 1), boxes compared by
`bin/hudcmp.py`; boards `S/review/j6/boards/hud/` (`hud_starters_667_x3.png`, `hud_full_667_x3.png`, and every size in
`hud_starters.png`, `hud_full.png`), live above after.

| Size | Cards area | Cards (w x h) | Disc over a name, the cost or the next card: live / after | Cards and discs against live |
|---|---|---|---|---|
| 667 x 375, starters | 272 px | 35 x 47 | **4 of 4 / 0** (disc to cost 2.1-5.9 px) | discs moved to the corner, cards as live |
| 667 x 375, tightest tray | 227 px | 29 x 39 | **7 of 7 / 0** (disc to cost 1.0-2.9 px) | discs moved to the corner, cards as live |
| 844 x 390, both trays | 378-424 px | 51-56 x 68-76 | 0 / 0 | as live (0.5 px) |
| 844 x 340, both trays | 378-424 px | 51-56 x 68-76 | 0 / 0 | as live |
| 800 x 360, both trays | 360-405 px | 48-54 x 65-73 | 0 / 0 | as live |
| 1280 x 720, both trays | 612-718 px | 81-88 x 106-116 | 0 / 0 | as live |

- **Passes.** At 667 x 375 the 16 px gem rests on each card's top-right corner (14 px of it above the card's top edge,
  RUNTIME's report says 12), and every name and cost reads clear of it; the unaffordable card's gem dims with the card. The four other sizes are unchanged, to the
  half pixel, in both trays.
- **Noted, not this job's (a tray layout question for the owner and WP9):** at 667 x 375 the cards are 35 x 47 px and
  29 x 39 px in the tightest tray, under the 44 px target (the tightest tray's 39 px height too). In the tightest tray
  a two-word name's first line sits under the cost pill ("Spear", "Hunting", "Drum" hidden) and six of seven names are
  clipped at the 62 % condense floor ("Tuskbac", "Saberto"), before and after; at the starters' 35 px "Tuskback" loses
  its last letter. 667 x 375 is not one of the budget sizes (`docs/ui-principles-short.md` 5).

#### AI tells (the twelve rules of `docs/research/ai-tells.md` Part 8)

Item 1 changes no art; its two visible pieces are the corner gem and the countdown's timing.
- **The corner gem:** 1 specific (Ageborn's own class glyph): yes. 2 seen in its set at game scale (the tray at five
  sizes, next to its neighbours): yes. 3 no residue: yes. 4 one measured look (the same 16 px class disc the larger
  cards carry): yes. 5 detail with a purpose (the class where the card has no room): yes. 6 things work (covers no name
  or cost, stays on screen, steps aside for the counter tab): yes. 7 no web defaults: yes (a gem on a card's corner is
  the genre's own idiom, not a notification dot: it is the card's class, always there). 8 hierarchy (smaller and darker
  than the cost and the name): yes. 9-12 (copy, names, design, audio): not touched.
- **The countdown:** the same "3, 2, 1, Fight!" art and sound, now evenly timed; rule 8's "every animation has a job":
  yes. Nothing else applies.
- No "no", so no tell to cite.

#### Verdict, item 1

| Change | Verdict | Can it ship? |
|---|---|---|
| The even countdown (2ec7134, 1ce00c3, c08892c, 11b6cfe) | **Pass**: 16 of 17 countdowns within 10 % (live 2 of 12); after VS "3" shows 667-800 ms (live 250-367); every step on the frame nearest its time; sim, replays, goldens unchanged | **Yes** |
| Graphics Auto remembers an early drop (84ed537, fc37233) | **Pass**: Restart and the next match through VS open at Lite after an early drop; the reload starts over; explicit High and Lite are never overridden; a far-over device drops after 1.1-1.3 s of window (2.6-2.8 s fed, live 4.6-4.8 s); a battle that held High, or dropped only after 20 s, leaves the next one at High | **Yes** |
| The HUD class badge as a corner gem (7cf7d8b) | **Pass**: at 667 x 375 no name or cost covered (live: every card's name); the four budget sizes unchanged to 0.5 px in both trays | **Yes** |

**Item 1 can ship.** Asks: 0 S1, 0 S2. Noted for the owner (not this job's, as the brief says): at 667 x 375 the deck
cards are 35 x 47 px (29 x 39 px in the tightest tray), under the 44 px target, and in the tightest tray the names lose
their first line under the cost pill or their last letters, before and after.

What I could not check: real phones (SwiftShader; RUNTIME's two-minute owner check stands: after VS, does the battle
appear at once and does "3, 2, 1, Fight!" tick evenly; do the first seconds stutter); Pause, Retreat and Restart during
the new wait for the view's frames (RUNTIME's unit tests only); Reduce motion's countdown.

### 2. The live game under the merged signature work

Under review: d41d203 against 19bc466, with SIM M1 (68ad25e), CONTENT C1-C5 (2091820), VIEW tasks 1-4 (6cb45fd), ART W1
and the Legion's sheets (83aee06, 7648e1c, 76f574b in 1323434), SIG-ART's test fix (722912f), and Track HD's HD sheets
and adapters with the tier off (6f1e809). The rule (`docs/signatures/PLAN.md` 2.1): the live game, its content hash,
stored replays, the counter matrix and goldens 01-17 behave exactly as today.

`main-ipy06f` moved during the item, to b6f4d52: SIG-VIEW's glyph data move (9493f21), the Legion finished (0ccc52b,
d3922a4), SIG-GATES task 1 (a16d896, tools only), SIG-AI tasks 1-2 (b95ae70: the book's signature facts and the threat
estimates in `src/ai`), WORLD-D's WIP (e120449, scripts and docs), and Track HD's provider wiring behind
`WORLD_HD_LIVE = false` (b6f4d52). I merged it at 10:36 (review 05ed62d) and checked the head too, since the release
would take it: the build, the tests, the frame pairs and the Legion's requests below cover both.

#### The sim, the content and the tests

- **Goldens 01-17:** each re-simulates to its recorded final hash (`golden.test.ts`, all 17 files present; the golden
  folder is byte-identical to 19bc466).
- **The live content hash `7261ed9b`:** unchanged (`compile.test.ts`, `signatures.test.ts` "keeps the live content
  hash", "the release switch is off", "contentFor the live drop is `content` itself").
- **The live counter matrix `53203c9e`:** unchanged (`counters.json` byte-identical to 19bc466, its `inputHash`
  53203c9e; `counters.test.ts` "is up to date" and its fresh duel sample pass).
- **`tests/integrity/aimData.test.ts`:** 4 of 4 pass on d41d203 (the Legion's sheet is checked through its drop's
  content).
- The whole of `tests/integrity`, `src/visuals/test` and `src/content/test` with the goldens: 81 files, 4,710 tests
  pass, 1 skipped (the Danish strings, v1.1) (`S/review/j6/logs/tests-i2.log`).
- **Strings:** `content.en.json` keeps all 1,082 live keys with the same text and adds 225 drop-1 keys
  (`card.<id>.sig.desc`, `.strong`, `.weak`, `kw.*`, `formation.*`, the Legion's); no live UI reads them (only content
  that carries `signature` or a `sig.desc` key does, and live content carries neither).

#### ART W1's sheets: the live clips, bytes and memory

`bin/sheetcmp.py` (`S/review/j6/metrics/sheetcmp.txt`) on the 22 sheets ART W1 changed (the extras sheets `.x` and `.x.hd`
of Hide Shield, Spear Hunter, Tuskback, Shield Bearer, Hoplite, Phalangite, War Chariot and Belly Bowman, and of the
Woolly Tuskback, Marble Hoplite and Sun Chariot skins): for every clip the live sheet has, the frame list, each frame's
trimmed box, source size, anchor and RGBA pixels (cropped from each atlas, the core sheet's where an extras clip shares
its frames), and the clip's meta (sequence, durations, impact, anchors, gait).

- **Every live clip is identical: 952 frames in 84 clips, 0 differences** (pixels, boxes, anchors, meta). The new
  clips are only the poses: `shield_lock` (Hide Shield, Shield Bearer, Hoplite and Marble Hoplite), `spear_set`
  (Spear Hunter, Phalangite), `charge` (Tuskback and Woolly Tuskback, War Chariot and Sun Chariot), and the Belly
  Bowman's `aim` (attack A's frames, no new pixels: its sheets are byte-identical PNGs, only the JSON grew).
- **Bytes** (PNG; the extras sheets load in a live battle, since each also holds `attack_b`/`attack_c`): the extras
  sheets grew 38-89 % (1x: Shield Bearer 52 -> 76 KB, Hoplite 58 -> 83 KB, Phalangite 59 -> 85 KB, Hide Shield 40 -> 64
  KB, Spear Hunter 41 -> 62 KB, Tuskback 76 -> 144 KB, War Chariot 131 -> 206 KB, Sun Chariot 135 -> 216 KB; HD
  107-369 -> 165-624 KB). Each unit's whole download (core and extras, 1x and HD, with the JSON) grew 10-17 %: the War
  Chariot 1.93 -> 2.23 MB and the Sun Chariot 2.00 -> 2.35 MB, still well under the heaviest units (the Hydra 3.1 MB,
  the Land Dreadnought 3.7 MB).
- **Memory** (decoded, the atlases' width x height x 4): the HD extras grew +0.96 MB (Shield Bearer) to +7.2 MB (War
  Chariot; the Sun Chariot's 10.8 -> 17.8 MB), the War Chariot's whole HD copy 41.6 -> 48.8 MB (the Hydra's is 92 MB).
  A Bronze deck with all four W1 Bronze cards holds 12.5-12.7 MB more in HD per side (+3.2 MB at 1x), a Stone deck with
  the three W1 Stone cards 7.3-7.6 MB: at most 4 % of the 320 MB unit sheet budget (`sheetBudget.ts`). The budget is enforced at run time
  (`planSheetDensities` steps the next age, then the deck, down to 1x when a war does not fit), and its tests pass.
  The atlas sizes stay within 4096 px (the Tuskback's HD extras is now 4096 x 616, the widest of these).
- The pose pixels are budgeted apart from the +2 % HD pixel rule (`look.py` `poseHdPx`), as the aimed variants are;
  there is no per-sheet byte cap in the repository to hold them to. Nothing here is over a budget; the cost is real
  bytes in every live battle that has these cards, for clips live content never plays.

#### The production build

`bin/chunks.py` on `dist-live`, `dist-after` (d41d203) and `dist-head` (05ed62d = `main-ipy06f` b6f4d52 with this
report): the entry script, its modulepreloads and the CSS, raw and gzip -9.

| | 19bc466 (live) | d41d203 | b6f4d52 (head) | Head against live |
|---|---|---|---|---|
| The boot chunk (`index-*.js`) | 2,040,277 B (608,819 gz) | 2,073,096 B (620,372 gz) | 2,076,401 B (621,788 gz) | +36.1 KB (+13.0 KB gz, +2.1 %) |
| The initial load (64 files) | 5,195,346 B (1,448,557 gz) | 5,300,817 B (1,480,877 gz) | 5,305,506 B (1,482,338 gz) | +110 KB (+33.8 KB gz, +2.3 %) |

- What grew: the boot chunk (the signature view, glyphs and the sim's formations; the head adds 3.3 KB of SIG-AI's book
  and threats), `script` +25 KB (the signature feel and recipes' tables), `i18n` +17 KB (the 225 drop-1 strings),
  `provider` +17 KB (the HD adapters and wiring, the Legion's manifest entry), `content` +12 KB (the drop-1 overlay),
  `render` +2 KB.
- **No drop-1 counter matrix in the build:** `counters.sig1.json` (509 KB, its hash `sig1-2a90d572`) appears in no
  chunk of either build; `contentFor`, its only reader, is used by tests and tools alone, so the bundler drops it.
  (When the UI's `?dev=1&sig=1` switch lands in `src/app`, it will pull `contentFor` and the matrix in: keep that import
  lazy.)
- **No `src/dev/sigfx/`** in d41d203 or b6f4d52 (the folder does not exist; every dev page is a lazy
  `import.meta.glob` chunk that only `?dev=1` reaches).

#### The head's new code on live content

- **SIG-AI (b95ae70, `src/ai`):** `signatures.live.test.ts` plays 12 fixed bot matches and 6 fuzz cases on live content
  and gets the same command streams and final state hashes as recorded at c05a3fd, whose `src/ai` is 19bc466's: the
  bots play live content exactly as live. Passes on the head with the rest of `src/ai/test`.
- **Track HD's wiring (b6f4d52):** `WORLD_HD_LIVE = false`; the provider turns the tier on only with `?dev=1&worldhd=1`
  (`worldHdEnabled`), so a live page loads no world HD sheet and the governor plans the unit sheets with no HD room
  (`unitSheetBudget(budget, 0)` is the budget). Checked in the request logs and the frame pairs below.
- **Memory** (Track HD's run of the unchanged `tests/e2e/memory.spec.ts` on 19a56fd, which is b6f4d52's `src` and
  `public` with the tier off, 11:31 UTC, `S/hd/logs/mem-after-1131.log`): 4 of 4 pass, the wars' peaks 451, 455 and
  512 MB against the 600 MB budget at DPR 2. The third (Customize browsed through every age, then a war) peaked at
  452 MB on b74a86e in HD's before-run: the same test varies with the planner and the timing, but 512 MB is the
  highest of this round's runs; worth watching in the next memory run, not a fail.

#### Live battles, frame by frame (batch P, 10:00-12:43 UTC, capture)

`S/review/j6/scen-j6.json` (`bin/gen_scen_j6.py`) on the probe page, the same seeds on both trees: `before` = live
19bc466, `after` = d41d203, `head` = b6f4d52 (dev servers of `S/wt-review-before` and `S/wt-review`, each port checked
by the Tuskback's extras sheet's bytes), JPEG frames every second frame plus a lossless PNG, health bars on and every
damage number shown, so a new band, glyph, number style, pose or lean would show. Compared by `bin/pairdiff.py`
(byte-identical frames, else the pixels over 8 levels and the largest difference); boards in `S/review/j6/boards/pairs/`
(live left, head right). The batch waited about two hours for a capture window; the frames ran 10:00-10:15 and
11:56-12:43.

| Scenario | What it holds | Live against the head | Lossless frame | Other pairs |
|---|---|---|---|---|
| `u_stone_phone` (Stone, phone) | Hide Shield, Spear Hunter, Tuskback (Woolly on one side) fighting: walk, attacks A/B/C, hits, deaths | 50 of 120 byte-identical, the rest at most 9 levels on at most 1 px over 8 | 12 px at 1 level | d41d203 = head (120 of 120) |
| `u_bronze_phone` (Bronze scene, phone) | Shield Bearer, Hoplite (Marble), Phalangite, Belly Bowman, War Chariot (Sun) on both sides | 57 of 130 identical, the rest at most 10 levels on at most 6 px | 45 px at 1 level | d41d203 = head; head = head2 (130 of 130) |
| `u_medieval_desktop` (Medieval scene, desktop) | Footman (Tin Can), Pikeman, Crossbowman (aimed shots), Destrier Knight (Chess Knight): the W2 poses' cards | 113 of 120 identical, 7 at most 2 levels | identical | see the note |
| `b_rose_keep_phone` (job 4's) | the Rose Keep with eight turrets, forts, crumble 0-3 and the collapse | **24 of 24 identical** | identical | live = d41d203 = head |
| `u_stonectl_phone` (the control) | Bonker, Pebbler, Sabertooth, Drum Shaman: sheets ART W1 did not touch | **120 of 120 identical** | identical | |

- **The live game draws the same.** No frame shows a new effect, icon, number style, band, pose or lean, and the
  world (base, turrets, forts, crumble, collapse) is byte-identical. The only differences are 1-level steps on a few
  dozen pixels where the W1 units stand (the lossless frames: 12 and 45 px of 1.3 million, never more than 1 level):
  the same frames drawn from repacked extras atlases (each grew and moved its frames, so the texture coordinates
  round differently). The control's untouched cards are identical, and so are the W2 Medieval cards, whose sheets
  ART W1 did not change.
- **A note on the method:** the probe page's ambient birds and clouds take their phases from the backdrop's RNG in the
  order their files load, so two runs of the same tree can differ in the sky and in faint cloud-shadow arcs on the
  ground: live against live gave 0 of 120 identical frames on the Medieval scene and on the control (the flocks'
  flap phase; `boards/pairs/med_0047_zoom.jpg`). Repeat runs settle it (above: the second live run against the head).
  For the reviewer's tools only, no player sees it: a fixed per-flock seed would make frame pairs exact (nit 2).

#### The Legion never loads in a live session (batch L, 12:35-12:45 UTC, capture)

`bin/legion7.mjs` on the production builds, request logs read by `bin/legiontable.py` (`S/review/j6/runs/legion/`): a
cold page with a returning player's save, every Home tab (Army with the Collection and War Plan, Capsules, Progress,
Customize with Bases and Backdrops, Battle), each scroll box to its end, then a Bronze Quick Battle and a Ranked match
through VS (the opponent's deck).

| Run | Requests | The Legion's sheets or portrait | World HD sheets | Page errors |
|---|---|---|---|---|
| head, phone (twice: without and with the Army tab) | 318, 365 | **0** | **0** | 0 |
| head, desktop | 314 | **0** | **0** | 0 |
| live 19bc466, phone (twice, the control) | 311, 364 | 0 | 0 | 0 |

The head makes the same requests as live, screen by screen (the Army tab 64 and 64, Customize 28 and 28, the Bronze
battle 65 and 65; only the Ranked opponent's generated base skin, decorations and flag differ, from run to run in
both builds); the extras sheets of the W1 cards a Bronze battle and a Ranked match load are the same files, now larger
(Hoplite, Phalangite, Shield Bearer, War Chariot, Spear Hunter, Tuskback, HD).

#### AI tells

Nothing in item 2 changes what a player sees or hears in the live game, so no item is scored and the twelve rules
have nothing new to judge (the drop-1 art is judged when it switches on).

#### Verdict, item 2

**`main-ipy06f` can ship with the signature work inside, at b6f4d52 (d41d203 as well).** Every check of the brief holds:

| Check | Result |
|---|---|
| Goldens 01-17, the live content hash `7261ed9b`, the live counter matrix `53203c9e` | green, unchanged |
| Live battles as on 19bc466 (two to three scenarios, a Bronze and a Medieval scene included) | five scenarios: the world byte-identical; units identical, or 1-level steps on the W1 cards' pixels (repacked atlases), invisible |
| No new effect, icon, number style, band, pose or lean on live content | none in any frame; the bots play live content exactly as live (SIG-AI's regression) |
| The seven cards and three skins of ART W1: their live clips | pixel-identical on the sheets (952 frames, 84 clips) and in battle |
| Their byte and memory budgets | inside them: +10-17 % bytes a unit, at most +12.7 MB decoded per side (4 % of the unit budget), the memory spec 4 of 4 at DPR 2 |
| The Legion's sheets and portrait in a live session | never requested (5 crawls, 0) |
| The boot chunk; the drop-1 matrix and `src/dev/sigfx/` in a production path | +36 KB (+13 KB gz) for the boot chunk, +2.3 % gz initial load; the matrix tree-shaken; no sigfx |
| `tests/integrity/aimData.test.ts` | 4 of 4 |

Asks: 0 S1, 0 S2. Nits (none holds the release):
1. **The pose frames ride in every live battle** with these cards until the switch-on: their extras sheets are
   38-89 % larger (+0.96 to +7.2 MB decoded in HD a unit) for clips live content never plays. Within budget. If the
   switch-on is weeks away, a pose sheet loaded only with drop-1 content would save it; otherwise accept the cost.
2. **The capture pages' ambient phases** (birds, clouds) depend on the load order, so frame pairs need a repeat run.
   A per-flock seed (VIEW or the capture tool's owner) would make them exact.
3. **Keep `contentFor` lazy** when SIG-UI's `?dev=1&sig=1` switch lands in `src/app`, or the 509 KB drop-1 matrix
   joins the boot load.
4. **Watch the memory spec's third war** (Customize through every age, then a war): 512 MB on 19a56fd with the tier
   off, against 452 MB on b74a86e; under the 600 MB budget, but the highest this round.

What I could not check for item 2: real devices; a full war's frame time with the larger extras sheets (the W1 cards
were not in my frame time runs); the sim's speed (SIG-SIMB's perf test owns it).

### 3. The world HD tier

**Verdict: the world HD tier can ship** (0 S1, 0 S2, 4 nits; details under "Verdict, item 3" below). Under review:
Track HD's job (brief `docs/art-round/hd-1.md`, report `docs/art-round/reports/hd.md` at fa94bbf on `hd`): HD sheets
for all 104 world items and the provider wiring, merged into main-ipy06f at b6f4d52 behind `WORLD_HD_LIVE = false`
(`?dev=1&worldhd=1` turns it on for a page); 121ae43 (decoration props ask for HD only outside Lite) and the final
report are on `hd`, not yet in main-ipy06f, so the runtime checks ran on fa94bbf's tree.

#### The sheets, my own check (no browser)

`bin/hdsheets.py` (`metrics/hdsheets.txt`, `.json`) on every frame of all 104 items (8 bases, 24 base skins,
48 turrets, 24 decorations): each HD frame untrimmed, halved by a premultiplied 2 x 2 box, against its 1x frame.

| Measure | Result |
|---|---|
| Colour (mean \|RGB\| over pixels both draw at least half opaque; worst frame per item) | 2.0-5.0 levels on 102 items; Rail Depot's signal lamp 11.9 and Solar Sail Ark's blink 10.8 (both tiny accents, below) |
| Silhouette (pixels whose opacity moves by more than half) | 0 on every frame of every item |
| Halo (HD pixels at least a quarter opaque outside the 1x silhouette grown by one 1x pixel) | 0 on 103 items; 1 pixel on Event Horizon |
| Outer ring tone (alpha-weighted luminance of the outermost ring; eight items: four bases, four turrets) | halved HD within -0.5 to +3.5 levels of the 1x ring. At full density the HD ring is 10-30 levels lighter than its own second ring: the render's own anti-aliasing, resolved at HD and averaged at 1x, not a matte (`bin/hdring.py`) |

- The two outliers, at x8 over grey and dark (`boards/hd/sheet_rail_depot_signal.png`, `sheet_solar_sail_blink.png`):
  **Rail Depot's signal lamp** is orange at 1x and coral red at HD (one palette entry of each sheet; about 8 x 8 px at
  1x, its "on" frames only). Solar Sail Ark's blink is a few star dots, mint and white in both: no visible difference.
- The anchors and feet are exactly twice the 1x numbers (`feetPx`, `anchor`, `sourceSize`), and the mounts are the
  same lu values, so a turret sits where it sat.
- Every HD world sheet fits one 4,096 px texture (the widest: Howitzer and Anti-Tank Gun at exactly 4,096 x 360 and
  x 312); the 104 HD PNGs weigh 12.5 MB in all, and a battle fetches only its own bases, skins, turrets and props.

#### The look in battle, 1x against HD at DPR 2

**Method.** The probe page on the review tree (b6f4d52 with the probe; the look code is the same in fa94bbf), one
deterministic scene run twice: the switch as shipped (1x) and `?dev=1&worldhd=1` (HD), with a real-time wait at frame 2
until every HD sheet the scene holds is drawable (`rcap6.mjs` `hdWait`; 7-12 sheets, 19-40 MB held, ready after
0.2-1.4 s), so both runs draw the same frames. 26 scenarios (`scen-hd.json`, `bin/gen_scen_hd.py`): every age's plain
base with its two starters and two more turrets on side 0's mounts and four on side 1's, phone 844 x 390 and desktop
1280 x 720 at DPR 2, PNG stills of side 0 at frame 60, side 1 at 70, both crumbled (30 %) at 100 and 110; one base skin
per age (Mossy Den, Gilded Ziggurat, Rose Keep, Coral Fort, Copper Foundry, Desert Bunker, Midnight Neon, Asteroid
Citadel); and the collapse of the Keep and the Foundry (nine stills each through the fall). 116 still pairs, through
`capture.sh` (13:22-13:37), frames in `S/review/j6/hdframes/<scenario>_{x1,hd}/`.

**Measured:**
- **Mounts and pieces in place** (`bin/hdalign.py`: both stills blurred so sharpness does not count, 48 px tiles over
  the base half, the best shift within 3 px per tile): 0 tiles moved on every phone still, every skin and both
  collapses (all nine stills each: the shards fall the same way in HD); on the desktop stills 2-24 tiles of 280-410
  moved, all in the sky or the far haze (bird flocks, chimney smoke, a cloud: the backdrop's ambient phases, which
  follow the load order; item 2's nit 2), none on a base, a turret or a flag (`boards/hd/*_moved_tiles.png`). A 2 px
  shift planted in a copy is found on 109 of 225 tiles.
- **Palette:** the skins' crops keep their mean colour to 0.2 levels; 1.9-4.8 % of their pixels move by more than 24
  levels, all on edges (`boards/hd/skins_1x_hd.png`).

**Seen** (native-resolution pairs `boards/hd/pair_<age>_phone_60.png`, starters at x2 `zoom_<age>_phone_60_starters.png`,
the desktop `pair_medieval_desktop_60.png`, crumble `zoom_gunpowder_phone_100_crumble.png`, collapse
`collapse_medieval_phone.png` and `zoom_collapse_medieval_84.png`): in all eight ages, both viewports, the eight skins,
the crumble stages and the collapse, the HD world is the 1x world with the softness gone. Outlines are one crisp line
where the 1x line was a two-pixel blur; brick courses, ladder rungs, rivets, rope bindings, hoops, sandbag seams, window
mullions and the faces on the Beehive, the archers and the crews read at device scale; the palette, the light and the
silhouettes do not move. On the dark Cosmic and Future skies no light rim shows around any silhouette; the glows (the
Spire's mint bands, the pink orb, window light) show no banding; the crumble overlays and the collapse's shards sit on
the HD body without a seam. Nothing new is added: no glint, no edge light, no texture the 1x sheet does not already
hold in its own pixels.

**Scores** (mine, SS MAT SHD OUT READ, then MOT where an earlier review scored it, which the tier cannot change; the 1x
column is the latest review's after column, re-checked on these stills; phone and desktop at DPR 2 with x2 crops):

| Age | Item | 1x | HD | What changes, what still holds it back |
|---|---|---|---|---|
| Stone | Cave Hold (base) | 3.8 3.6 3.9 3.8 3.9, 3.5 (3.75) | 3.8 3.8 3.9 3.9 3.9, 3.5 (3.80) | the strata's chipped lips and the rock grain read; at 3.8 |
| Stone | Rock Tosser | 3.6 3.4 3.5 3.5 3.5 (3.50, not scored before) | 3.6 3.6 3.5 3.7 3.7 (3.62) | the rope bindings and the blue cloth's folds; a small, low-contrast frame |
| Stone | Angry Beehive | 3.7 3.4 3.6 3.5 3.6 (3.56, not scored before) | 3.7 3.6 3.6 3.7 3.8 (3.68) | the angry face and the straw courses read |
| Bronze | Ziggurat (base) | 3.6 3.4 3.5 3.5 3.6 (3.52, not scored before) | 3.6 3.6 3.5 3.7 3.7 (3.62) | the ladder, the window rows and the cornices are crisp; the tiers stay one warm sand value |
| Bronze | Archer Tower | 3.6 3.4 3.5 3.5 3.6 (3.52, not scored before) | 3.6 3.6 3.5 3.7 3.8 (3.64) | the bowstring and the arrow are clean lines |
| Bronze | Sun Mirror | 3.6 3.4 3.5 3.5 3.5 (3.50, not scored before) | 3.6 3.6 3.5 3.7 3.7 (3.62) | the mirror's rim and the rivets |
| Medieval | Keep (base) | 3.8 3.6 3.7 3.6 3.8, 3.2 (3.62) | 3.8 3.8 3.7 3.8 3.9, 3.2 (3.70) | the ashlar courses and dressed windows read; the gate tower stays a plain skin (job 4) |
| Medieval | Crossbow Nest | 3.8 3.7 3.7 3.6 3.7, 3.4 (3.65) | 3.8 3.8 3.7 3.8 3.8, 3.4 (3.72) | the wheel's spokes and the bolt; the plinth's joints are crisper too, but sit a step down as before |
| Medieval | Pitch Cauldron | 3.8 3.7 3.7 3.6 3.8, 3.6 (3.70) | 3.8 3.8 3.7 3.8 3.9, 3.6 (3.77) | the pot's rivets and rim gleam |
| Gunpowder | Star Fort (base) | 3.7 3.5 3.6 3.5 3.6, 3.2 (3.52) | 3.7 3.7 3.6 3.7 3.7, 3.2 (3.60) | the ashlar, the anchors and the studded gate; the cavalier's broad bands stay faint (job 5) |
| Gunpowder | Swivel Gun | 3.5 3.5 3.5 3.5 3.6, 3.4 (3.50) | 3.5 3.7 3.5 3.7 3.7, 3.4 (3.58) | the brass hoops' highlights |
| Gunpowder | Grapeshot Gun | 3.5 3.4 3.6 3.5 3.6, 3.4 (3.50) | 3.5 3.6 3.6 3.7 3.7, 3.4 (3.58) | the spoked wheels and the rivets; the cheeks stay one flat green |
| Industrial | Foundry (base) | 3.6 3.5 3.6 3.6 3.7, 3.2 (3.53) | 3.6 3.7 3.6 3.8 3.8, 3.2 (3.62) | the clock, the window mullions, the cog band |
| Industrial | Gatling Gun | 3.7 3.5 3.6 3.6 3.7, 3.4 (3.58) | 3.7 3.7 3.6 3.8 3.8, 3.4 (3.67) | the barrel cluster, the copper bands, the hazard stripes |
| Industrial | Mortar Pit | 3.5 3.4 3.5 3.5 3.6, 3.2 (3.45) | 3.5 3.5 3.5 3.7 3.7, 3.2 (3.52) | the crew's cap and face read a little; still the shipped soft shape |
| Modern | Bunker (base) | 3.4 3.4 3.6 3.5 3.5, 3.2 (3.43) | 3.4 3.6 3.6 3.7 3.6, 3.2 (3.52) | the sandbags and hazard stripes; still a large grey mass |
| Modern | MG Nest | 3.6 3.5 3.5 3.5 3.6, 3.3 (3.50) | 3.6 3.7 3.5 3.7 3.7, 3.3 (3.58) | the helmet's highlight, the sandbag seams, the belt |
| Modern | Flak Gun | 3.6 3.5 3.6 3.5 3.6, 3.4 (3.53) | 3.6 3.7 3.6 3.7 3.7, 3.4 (3.62) | the shield plate and the barrels |

Future (Spire, Pulse Laser, Arc Coil) and Cosmic (Star Ark, Ion Turret, Starburst Gun) are being remade by WORLD-D
now, so I checked them for defects (none: aligned, no rim on the dark skies, no banding in the glows) and did not
score them; their new sheets need HD sheets at install (`render_world.py install` writes both; `worldHd.test.ts`
fails on a 1x sheet without its HD twin).

**3.8 in spirit:** every base and starter gains 0.05-0.12, always in MAT, OUT and READ, never in SS or SHD: the tier
does what it is for, it takes away the softness that capped them at DPR 2. The Cave Hold reaches 3.80; the Keep and
the Medieval starters 3.70-3.77; the rest 3.52-3.68. What keeps them under 3.8 is now in the models, as the earlier
reviews said (the Keep's plain gate tower, the Star Fort's faint bands, the Bunker's grey mass, the Mortar Pit's soft
crew), not in the sheets' density. I count that as 3.8 in spirit for this tier: nothing in it holds an item back.

#### The runtime: tree, tests, rules

**The tree.** HD's last runtime commit (121ae43, decoration props only outside Lite) and its final report (fa94bbf) were
not in main-ipy06f while I worked (still b6f4d52), so I checked out fa94bbf (= b6f4d52 + 121ae43 + the report; no
branch touched) in my second worktree `S/wt-review-before` and built it: `dist-hdfinal`. Every runtime number below is
from that build. **Tests on fa94bbf** (`heavy.sh`, the whole suite): 372 files, 8,924 passed, 2 skipped, 0 failed
(`logs/tests-hdfinal.log`); `worldHd.test.ts`, goldens 01-17, replays, the content hash and counter matrices included.

**The rules** (`bin/hdrules7.mjs`, the production build, phone 844 x 390 at DPR 2 unless said; every world HD request
the page or its workers make, by phase, and the provider's `sheetPlan().worldHd` in battle; `runs/hdrules/`). Each case
ran twice: a Quick Battle straight from Home (`*_hdfinal.json`), and the player's way, Home's Play through the Ranked
search and VS (`*_ranked_hdfinal.json`; the first way keeps bases and turrets at 1x on its own, see below, so only the
second proves their rule):

| Case | World HD sheets requested (Ranked flow; Home flow) | Provider in battle, held / MB / ready (Ranked; Home) | Holds |
|---|---|---|---|
| Graphics High, `worldhd=1` (the control) | Cave Hold and four props; four props only | 1 / 5.9 / 1 from the first second; 0 / 0 / 0 | the tier is on where it should be |
| Graphics Lite, `worldhd=1` | none; none | 0 / 0 / 0; 0 / 0 / 0 | no HD in Lite |
| `navigator.deviceMemory` 2, High, `worldhd=1` | none; none | 0 / 0 / 0; 0 / 0 / 0 | no HD under 4 GB |
| Desktop 1280 x 720 at DPR 1, High, `worldhd=1` | none; none | 0 / 0 / 0; 0 / 0 / 0 | no HD on a screen that is not dense |
| The switch as shipped (no `worldhd`), High | -; none | -; 0 / 0 / 0 | off means off |
| Graphics Auto, CPU 4x, `worldhd=1`: the first battle opens at High and drops to Lite (Home flow, then a Restart) | the Keep's HD sheet once, at High before the drop | 1 / 9.0 / 0 at the drop; 0 five seconds later; 0 in the Restart, which opens at Lite | a drop lets go of the held sheet before it is drawn; after an AutoVerdict drop nothing loads |
| Customize (its Bases page), then a battle, High, `worldhd=1` | Customize: two decoration props (Fire Bowl, Fern); battle: the bases and props | 2 / 14.4 / 2; 0 / 0 / 0 | the diorama's base and turrets stay 1x and the battle after it takes HD; the diorama's decoration props load HD (nit 2) |

- **No visual pop** (`runs/hdrules/burst_ranked_hdfinal/`, `boards/hd/switch_burst_pair.png`): after VS the HD sheets
  land under the countdown's dimmed screen and cross-fade in; a shot 0.2 s into the battle (1x) and one at "2" (HD)
  have the base in the same place (the only tiles that moved are the countdown's numeral), sharper, nothing else.
- Customize's diorama with the tier off and on (`bin/hdcustom.mjs`, `boards/hd/customize_diorama_props_x3.png`): the
  same picture at the diorama's size; two prop sheets more in HD, no errors.

**How a battle is entered matters** (`bin/hdflow.mjs`, the same build, `runs/hdflow/`). The bases and turrets take
their HD sheets only if no menu stage lives when the battle's views are made (`WorldAtlas.hdLink`: `stages === 0`),
and Home's troop showcase (`render/showcase/home.ts`, a `showcaseLease`) opens within 3 s of Home showing:

| Flow (High, `worldhd=1`) | Bases' HD sheets | Held in battle |
|---|---|---|
| A battle built straight from Home as soon as its Play button shows | Keep, Snowy Keep | 2 sheets, 19.9 MB |
| The same after 3 s or 10 s on Home | none (only the four decoration props) | 0 |
| Home's Play (the player's way: the Ranked search, VS, the battle) | Cave Hold, Mossy Den | 2 sheets, 14.1 MB |
| A battle straight from Home after 3 s, then the Restart button's way (`quickBattle`, no Home between) | none, then Keep and Snowy Keep in the Restart | 0, then 2 sheets, 19.9 MB |
| The onboarding (a fresh profile, `bin/hdonboard.mjs`): match 1, the capsule show, Make General, match 2 | match 1: the Cave Hold at once, then Auto dropped it to Lite and let go; match 2: Cave Hold, Rock Tosser, and at its evolve the Keep and Sun Mirror | 0 at Lite; 2 sheets, 7.9 MB in match 2 |

So the tier applies in the flows players use (the onboarding's matches, every meta match through VS, and Restart), but a
battle built while a menu stage still lives keeps 1x for the whole battle. HD's report names this ("no flow does that
today"); the only flows that do it now are dev ones (`controller.quickBattle` from Home, `?quick=`), but they are what
measurement tools use, and my first rules and timing scripts measured nothing for bases and turrets until I moved them
to the VS and Restart flows (nit 3).

#### The numbers

**The opening** (`bin/frames6hd.mjs`: RUNTIME's `frames6.mjs` plus an extra query and every art request of the page and
its workers on the frame clock; `quiet.sh` 13:47-13:52 and 14:12-14:16, load 0.6-2.3; phone, CPU 4x, Graphics High;
one build, `worldhd=1` against the switch as shipped; Home's Play through the Ranked search and VS, on/off/off/on, and
the Restart path, a battle from Home then three Restarts, three runs each way; `bin/openhd.py`, `bin/accept7.py`, `bin/cdsteps.py`; `runs/hdopen/`):

| | Tier on | Tier off |
|---|---|---|
| Art wait (the controller's) after VS / at a Restart / a battle from Home | 0 / 0 / 4.2-5.2 s | 0 / 0 / 4.4-5.4 s |
| Battle route to "3", after VS | 2.32, 2.43 s | 2.30, 2.38 s |
| Unit sheets in flight when a world HD sheet starts loading | 0 of 0 (every start) | - |
| First world HD start after VS, against the last unit sheet done | 10.8 / 12.3 s after the Play tap, against 9.0 s | - |
| Where the HD sheets land | in the countdown's first 0.3 s, every battle (bases at +6-38 ms after "3", skins and props at +127-281 ms) | - |
| Countdown steps on the frame nearest their time | VS 6 of 6, Restarts 25 of 27, the battles from Home 8 of 9 | 6 of 6, 27 of 27, 8 of 9 |
| "3" against the mean of "2" and "1" (steps), within 10 % | VS 0.90-0.92 (1 of 2), Restarts 0.88-1.14 (7 of 9) | 0.88-1.01 (1 of 2), 0.86-1.09 (6 of 9) |
| Longest frame in a Restart's countdown | 167-250 ms (long frames 1-4, at most 137 ms) | 133-233 ms (0-4, at most 122 ms) |

- HD loads after the unit sheets, as designed: never with a unit sheet in flight; after VS the decks' sheets are warm,
  so the world's HD sheets start with the battle and land in the countdown's first 0.3 s.
- The art wait is unchanged (it never waits for an HD sheet), and so is the time from the battle's route to "3".
- **A Restart reloads its bases' HD sheets** (the last hold went with the old battle, so the sheet was disposed; the
  new battle asks again within 60-90 ms): their decode and upload land in its countdown. In SwiftShader at CPU 4x
  that lengthens the countdown's longest frame by up to 20-35 ms, and 2 of 27 Restart steps came one frame late (+67
  and +117 ms) against 0 of 27 with the tier off; the steps' lengths are alike either way (nit 4). After VS nothing
  changes: the decks' sheets are warm and the countdown keeps every step on its frame.

**Memory at DPR 2** (Track HD's spec variant `memory.hd.spec.ts` with the tier on and Graphics High forced, run by me on
`dist-hdfinal` under the `e2e` lock 13:57-14:09, Chromium; `logs/memhd-hdfinal-h1-on-1357.log`): **4 of 4 passed**.

| War | Peak (mine, fa94bbf) | Track HD's (19a56fd, the same spec) | World HD at the peak |
|---|---|---|---|
| G7 mirror war (your side skinned) | 450 MB | 455 MB | 3 sheets, 22 MB |
| Test profile, Standard War | 459 MB | 461 MB | 3 sheets, 22 MB (4 sheets, 27 MB at the end) |
| Customize, then a Standard War | 461 MB | 460 MB | 1 sheet, 3 MB (the peak is in Customize) |
| Onboarding's two battles, then the upgrade's stage on its own WebGL app | passed (draws from a live copy) | passed | |

The highest peak is 139 MB under the 600 MB budget; my numbers sit within 5 MB of HD's, so I take HD's other memory
rows (off 438 MB, Safari's agent 447 MB, Auto 452-478 MB) as they stand.

**Frame time in battle** (`bin/ft7.mjs`; `quiet.sh` 13:52-13:57 and 14:16-14:21, load 1.7-2.3; one build, the tier on
and off alternating, six pairs; Home's Play (Ranked) with the autopilot on our side, phone 844 x 390 at DPR 2, Graphics
High, CPU 4x from the start, 20 s after the clock runs, then 15 s of frames; `metrics/ft7-hdfinal.json`):

| | Mean frame (ms), six runs | Mean | Medians | p95 |
|---|---|---|---|---|
| Off (the switch as shipped) | 152.6, 165.4, 170.7, 206.6, 187.9, 207.8 | 181.8 | 150-200 | 200-283 |
| On (the bases drawn from 1-2 HD sheets, 5.9-14.1 MB) | 176.7, 165.0, 174.5, 203.1, 198.5, 204.9 | 187.1 | 167-200 | 217-300 |

On minus off, pair by pair: +24.1, -0.4, +3.8, -3.5, +10.6, -2.9 ms (mean +5.3, t 1.2 over six pairs): no cost beyond
the noise, as in Track HD's five pairs (164.3 off, 159.6 on). The second batch ran slower on both sides; the alternation
keeps each pair comparable. Not covered: a battle with built turrets in HD (none was up within 35 s of these battles).

#### AI tells (the twelve rules of `docs/research/ai-tells.md` Part 8)

Scored items: the eight bases and sixteen starters in HD (Future's and Cosmic's checked, not scored), and the tier's
104 sheets as release items.
- 1 Specific, not average: yes. The same Ageborn art; the tier adds no look of its own.
- 2 Seen in its set at game scale: yes. In battle beside the neighbours in every age, both viewports, with the skins,
  the crumble and the collapse; HD's sheet boards per age (`S/hd/boards/`).
- 3 No residue: yes. No placeholder; each HD sheet carries `meta.hdOf` (its 1x sheet's md5) and `worldHd.test.ts`
  fails on a mismatched pair or a 1x sheet whose HD twin is missing.
- 4 One measured look: yes. Outline, light direction, palette and detail density are the 1x sheet's (halved HD = 1x
  within 2-5 levels; the same silhouettes; the skins' mean colours within 0.2 levels). The one hue that differs
  between the tiers, Rail Depot's 8 px signal lamp, stays in the same warm family and is not an asset from another
  game (ART-6), so I answer yes and list it as nit 1.
- 5 Detail with a purpose: yes. HD shows the detail the 1x sheets already hold (faces, weapons, rivets, courses) where
  the eye goes; no uniform micro-detail surfaces (the busiest shape, the Medieval plinth, stays a step down).
- 6 Things work: yes. Mounts in place, the crumble overlays and the collapse's shards without a seam, no new glow or
  gradient.
- 7-8 (UI) and 9-12 (copy, names, design, audio): not touched.
- No "no", so no tell to cite.

#### Verdict, item 3

| Check | Result |
|---|---|
| The HD world at DPR 2 looks like the 1x world, only sharper (phone and desktop) | **Pass**: 116 still pairs over eight ages, eight skins, the crumble stages and two collapses; the same palette, outlines, shading and silhouettes; no halo, seam, banding or moved mount; every sheet's halved HD frame is its 1x frame within 2-5 levels |
| Bases and starter turrets at 3.8 in spirit | **Pass for the tier**: each gains 0.05-0.12 (MAT, OUT, READ); the Cave Hold reaches 3.80, the Keep and its starters 3.70-3.77; what keeps the rest under 3.8 is in their models, not in the sheets |
| Memory at DPR 2 | **Pass**: HD's spec with the tier on and High forced, 4 of 4, peaks 450 / 459 / 461 MB (Track HD 455 / 461 / 460) |
| Frame time in battle | **Pass**: six pairs, +5.3 ms on a 182 ms mean, within the noise (Track HD's five pairs: -4.7 ms) |
| The opening | **Pass**: HD loads only with no unit sheet in flight; the art wait and the time to "3" unchanged; after VS every countdown step on its frame; a Restart reloads the bases' HD sheets in its countdown (2 of 27 steps one frame late, nit 4) |
| The rules | **Pass**: no HD in Lite, under 4 GB, at DPR 1, with the switch off, or after an Auto drop (a loading sheet is let go); menu stages draw their bases and turrets at 1x, but the Customize diorama's decoration props load HD (nit 2) |

**The world HD tier can ship** (one commit flips `WORLD_HD_LIVE` and its test), with HD's 121ae43 merged into
main-ipy06f first: I judged Track HD's final tree, fa94bbf, which main-ipy06f does not hold yet. Asks: **0 S1, 0 S2**,
four nits:
1. **Rail Depot's signal lamp** is orange in the 1x sheet and coral red in the HD sheet (one palette entry each, about
   8 x 8 px at 1x, its "on" frames). Pin the lamp's colour when the HD sheet is quantized, or accept it.
2. **Decoration props on menu stages load and draw HD.** `createBaseDressing` hands every dressing the provider's HD
   prop loader, so the Customize diorama (and any stage dressing outside Lite) asks for its props' HD sheets. It is
   harmless (props keep their decoded copies, two to four sheets of 0.06-0.29 MB, no visible change at the diorama's
   size, no errors), but it breaks the letter of "menu stages keep 1x". Fix: no HD loader for a dressing made while
   `world.stageLive`.
3. **A battle built while a menu stage lives keeps 1x for its whole battle**, because the views ask `hdLink` only when
   they are made. No player flow does that today (the onboarding, VS and Restart all take HD), but the dev Quick Battle
   from Home does once Home's showcase has opened, so a frame-time or memory tool that starts battles that way measures
   no HD bases or turrets. Let the views ask again when the last stage closes, or note it where the tools are.
4. **A Restart reloads its bases' HD sheets** (the old battle's last hold disposed them), and their decode and upload
   land in the new countdown: in SwiftShader 2 of 27 Restart steps came one frame late. A short grace before the last
   hold's disposal, or HD loads held until "Fight!", would keep the countdown as clean as with the tier off.

Also for WORLD-D: Future's and Cosmic's new bases, skins and turrets need their HD sheets at install
(`render_world.py install` writes both; `worldHd.test.ts` fails on a 1x sheet without its HD twin), and
`worldHdSheets.gen.ts` regenerated.

What I could not check: real phones (the GPU upload of an 8-9 MB sheet, Safari, where the tier gets no room and the
unit sheets give way, Android's `deviceMemory`); WebKit itself (Track HD ran Safari's agent in Chromium); turrets in HD
under frame-time measurement; an evolve's HD assembly frame by frame (the onboarding run shows the next age's base and
turret asked for at the evolve; the unit tests cover the rest); long wars' drop-back beyond the memory spec's wars (HD
held 3-4 sheets, 22-27 MB, at their ends).

## Job 7: item 55's look, world wave D's gate, the HD release, the live game under the signatures round, FACES' pilot

Brief: `docs/art-round/review-7.md`. Under review: `main-ipy06f` ec1f521, against live `main` b6f4d52 (released
2026-12-15). Scratch `S/review/j7/`. This section grows with each item.

### 1. Item 55's look: fonts, palette, splash (Track POLISH, jobs 1 and 2)

The checks without a browser:

- **The builds.** `dist-live` = b6f4d52 (built here). `dist-after` = ec1f521: copied from the orchestrator's verified
  build of 5fcf9a6 (`S/orch/dist-round2`; `src`, `public` and `index.html` are identical between 5fcf9a6 and ec1f521,
  and its entry files `index-R_SMTKzT.js` and `index-Dg3YWLLF.css` are the ones CI's check job built from ec1f521), art
  and audio linked to the review tree, because a second build here would have waited behind four other tracks' quiet
  batches.
- **Bytes** (`bin/chunks.py`, `metrics/chunks.txt`): `index.html` 9,044 -> 20,793 B (2,453 -> 5,527 B gzip -9: the
  splash's inline art and CSS); the initial JS and CSS (64 -> 67 files) +21.5 KB gzip (+1.45 %, most of it the
  signatures round's code, not POLISH's); the faces the boot code fetches: display 10,248 B, text 400 23,404 B, text 700
  22,952 B (56.6 KB; the 600 file, 23,464 B, when a semibold text first shows); the splash images 59.9 KB (the troops'
  atlas 55,442 B at low priority, the road 4,532 B).
- **Glyph coverage** (fontTools on the shipped WOFF2 files against every character of `src/i18n/*.en.json`, plus
  æ ø å): complete but for two symbols. "→" (U+2192, `ui.card.levelStep`, "Lv 5 → 6") is not in the display face; its
  one use is in `.ui-btn__sub`, which POLISH set in the text face, where it is. "⟳" (U+27F3, `hud.power.reload`,
  "⟳ 40 s" in the power tip) is in neither face, so it draws from a fallback font, as it did before.
- **Epic's contrast** (WCAG, recomputed): `#B066D9` 4.52 / 3.84 / 3.13 on surfaces 1-3, the text variant `#D08CE0`
  6.69 / 5.68 / 4.63: POLISH's numbers hold. The Aeon tier's electric indigo `#5D3DFF` (kept, not POLISH's) is 2.81 /
  2.39 / 1.95, under the 3:1 for edges and icons on every slate surface.
- **CI on 98481c4** (the e2e failure the brief names; `logs/ci-98481c4-e2e.log`): 23 failures, all Chromium
  `ui-budget.spec.ts` at 1280 x 720, all one element: Home's profile name (`.wp-profile__name`), 18 px of text in a 16 px
  box, on every Home and lobby page; WebKit's ui-budget passed; 2 flaky (WebKit: the HUD budget at 844 x 390, and the
  memory spec's Customize war, which crashed once and passed on retry). CI's check job on ec1f521: typecheck, lint,
  401 test files (9,191 passed, 2 skipped), the build and the size gate all green.

#### First paint (11:28-11:31 UTC, inside `quiet.sh`, load 1.7-2.9)

`bin/boot7.mjs` (POLISH's method, my own script): `dist-live` against `dist-after` served side by side, phone 844 x 390
at DPR 2, CPU 4x, alternating; warm caches (an untimed load of each first, a fresh page per load) and cold (a fresh
context per load: a first visit), 8 rounds each; and a throttled first visit (150 ms RTT, 1.6 Mbit/s), 4 rounds.
Medians in ms (`runs/boot/`):

| | First paint | First contentful paint | First screen drawn (the splash leaves) | Troops' image in | Faces in |
|---|---|---|---|---|---|
| warm, live / after | 158 / 152 | 2,344 / 316 | 2,606 / 2,631 | - / 345 | - / 482 |
| cold, live / after | 146 / 150 | 2,426 / 352 | 2,585 / 2,621 | - / 390 | - / 430 |
| throttled, live / after | 248 / 250 | 628 / 322 | 10,604 / 11,146 | - / 6,344 | - / 3,271 |

- **The splash paints at once and holds the first paint:** first paint 158 -> 152 ms warm, 146 -> 150 cold, 248 -> 250
  throttled, all inside the runs' scatter (72-296 ms). The first contentful paint comes 2.0-2.1 s sooner (POLISH: first
  paint 168 -> 184, FCP 2,448 -> 380, pooled): the lockup is content from the first frame, where the old splash had
  none until the title. Live's FCP is two-valued (284-356 ms in 4 of 16 local loads, 2.2-3.1 s in the rest).
- **The first screen** lands as before on a fast link (+25-36 ms, noise). On the throttled link it lands 0.54 s later
  (10.6 -> 11.1 s): the faces (56.6 KB) and the troops' atlas (55.4 KB) share the link with the boot code. And the
  troops come in 6.3 s after the splash first paints, so for those seconds a slow first visit shows the lockup over an
  empty road with three contact shadows (checked in screenshots below).

#### Every screen, live against ec1f521 (capture 11:43-12:50 UTC)

`bin/scr7.mjs` on both production builds: every one of the dev gallery's 129 screens (`?dev=1#screens/<screen>/mid/<vp>`,
the real screens with fixture saves) at 844 x 390 and 844 x 340 (DPR 2) and 1280 x 720 (DPR 1), settled (fonts in, no
finite animation running; the result moments and VS cards loop, so 10-17 are shot mid-loop), a screenshot of the UI
root and the facts of every visible text element: its face, box, text box, lines, own overflow (sideways or below),
ellipsis, the part of its text a clipping parent cuts, the HUD's condense. `bin/fitdiff.py` matches the elements of a
screen by path and text and lists what the after build has that live has not; `bin/widths.py` compares the matched
strings' widths. Pairs at 844 x 390: `S/review/j7/boards/scr/pairs/844x390/<screen>.png`, contact boards
`boards/scr/844x390_mid_<n>.png`; the facts of all three sizes `runs/scr/<build>/<vp>/mid/facts.json`, diffs
`metrics/fit-<vp>.txt`, flagged regions `boards/crops/` (the raw screenshots were deleted at 14:30 UTC to keep the
scratch under 2 GB, after every flagged case had been read on them). 0 page errors, 0 failed screens.

| | 844 x 390 | 844 x 340 | 1280 x 720 |
|---|---|---|---|
| Text elements measured, live / after | 4,271 / 4,162 | 4,009 / 4,032 | 5,538 / 5,620 |
| New wraps (more lines than live) | **0** | **0** | **0** |
| Fewer lines than live | 39 | 31 | 99 |
| Newly condensed (HUD fit) | 0 | 0 | 0 |
| Newly clipped, as flagged | 1 | 1 | 27 |
| ... of which visible | **0** (a chip partly past a horizontal scroller's edge) | **0** (the same) | **0** (cards scrolled under the tab bar) |
| Clipped on live, fit now | 50 | 42 | 73 |
| New text overlaps flagged / visible | 3 / **0** | 8 / **0** | 63 / **0** (all scrolled content under an opaque bar, or a parent and its own child) |
| Text not in the game's faces | the gallery's own "battle (WP5/WP11)" stand-in on the pause screens (dev page only) | same | same |

- **The faces fit better than the old stack did.** The same strings set 12-13 % narrower than live's stack on this
  machine (Inter): the text face's median width ratio 0.875 (p10 0.84, p90 0.92), the display face's 0.871 (p10 0.76:
  the titles, which also lost their capitals). 69 titles moved from capitals to sentence case.
- **No label clips, wraps or squeezes that the old font did not.** Every flagged case was checked on its screenshot.
  The Customize tab row now shows "Quot" of its last tab at the right edge where live showed a sliver: a scroller's
  partial item, as before.
- **The CI clip** (Home's profile name, 1280 x 720) is the face's glyph box (1.23 em) in a 16 px line with
  `overflow: hidden`: the name's ink is whole (`boards/crops/home_1280_profile.png`), a name with descenders would lose
  them. On this machine live's Inter clips the same box the same way (the text is 20 px tall in 16): CI passed live only
  because its runner has no Inter. POLISH's 9dd7992 (`line-height: 1.25`) is the right fix; I check it once merged.
- **Seen on the boards:** the album, Customize's eight tabs, Trophy Road, Profile, Conquest, Progress's reward row and
  the War Path plates are slate now; titles, buttons, numbers and banners in the display face read chunky and warm,
  in the A11 family; labels and long text in the text face read cleanly at 11-12 px; the stat tiles and skin tiles
  lost wraps they had ("Wins, losses, draws" 3 -> 2 lines, "Reach Arena 5" 2 -> 1).

#### The violet that is left: meaning or leftover

`bin/violet.py` (every colour literal in `src` and `index.html` by hue, `metrics/violet-live.txt`, `violet-after.txt`):
636 violet-indigo literals in 102 files on live, 479 in 91 on ec1f521. Most of the rest are `var(--token, #fallback)`
fallbacks that never draw (the tokens are slate now), near-black inks (`#1b1330`, which read as black) and the art of
violet things (the Cosmic age's skies and props, the Dust gem, the nebula and starfield avatar backdrops). What a
player sees, screen by screen (`boards/crops/p_violet_uses.png` and the pairs):

| Use | Where | Reads as | Verdict |
|---|---|---|---|
| Epic (`#B066D9`, text `#D08CE0`) | rarity frames, gems, the Epic skin and scene tiles, "EPIC" | meaning: the genre's purple rarity, now our own amethyst | keep |
| The Cosmic age | its skies, Basalt Moon, the age icon's planet, region art | meaning: the age's own colour | keep |
| Dust | the Dust gem (a violet star crystal) and its collect trail | meaning: a currency's identity colour, always with its gem | keep |
| The Aeon tier (`#5D3DFF`) | the Aeon drum, its shelf glow, the "Two new capsule tiers" notice's corner glow | meaning on the drum; on the notice it is a tint on a panel. Its electric indigo is 2.4-2.8:1 on slate | keep on the capsule; give its rim a lighter tone (3:1); the notice's glow could go |
| Friend mode | the Friend Duel plate's glyph tile, the switcher's "Vs a friend" tag, the room code box (`#2a2440` panel, violet ring) | a leftover: friendship has no reason to be violet here, and the room box is the last violet panel on a meta screen | **to slate** (or the Player chip's green if it needs a colour) |
| The Profile icon's torso (`#8b5cf6`, Tailwind's violet-500) | Progress's "Record" row | a leftover, and the exact framework default | **to team blue or slate** |
| The Wardrobe Crate's seal (`#9b5cf6`) | the crate icon (Capsules, Odds, Trophy Road) | the old Epic violet; the crate is not Epic | **to Epic's amethyst or gold** |
| The foil count pill (`.ui-pill--violet`) | the Card Album's "5 foils" | Epic's text colour on a thing that is not Epic | **to gold or slate** |
| The Power class (`--cls-power: #b16cf0`) | the class name under every power card (`CardTile`'s class colour) | a class colour 7 hue degrees from Epic's amethyst (271° and 279°): an Epic power card carries two purples that mean different things | a nit: shift Power's hue away from Epic |
| **The Result over the battle** (`src/app/ui/meta.css`, `.ab-meta[data-behind] .result--win` and `--draw`) | every Victory and Draw that keeps its battle dimmed behind it (a Ladder match, for one; not the onboarding's first win) | a leftover, and the most seen: the win's scrim is `rgba(40, 28, 72, 0.8) -> rgba(18, 14, 40, 0.9)` (hue 258-262°), the draw's `rgba(36, 32, 60)`. The gallery's Result screens never draw it (they have no battle behind them, so `result.css`'s slate shows), which is how POLISH missed it; the defeat's scrim is navy slate (`#1d2130` at the edge in my capture, hue 227°) | **S2, to slate** (the loss's navy or `result.css`'s own slate, keeping the gold glow) |

The War Council's command track keeps a violet icon tile beside red, grey and gold ones: a category colour, as the
classes', so it stays.

#### The first launch and the canvas words (capture 13:14-13:23 UTC)

`bin/flow7.mjs` on both builds (`runs/flow/`, boards `boards/flow/`): the splash at fixed moments on a fresh page,
held (the app's entry blocked) in motion and under Reduce motion, a throttled first visit, a battle from the onboarding
autopilot to its first evolve, the capsule show, a Ladder battle to its Result, the rotate screen and the War Council.

- **The splash paints at once and reads as Ageborn's own.** At 120 ms the lockup (the hourglass shield, the lettering as
  paths) stands over three of the game's own troops marching on its own ground under a warm pool of light, at 844 x
  390, 844 x 340 and 1280 x 720 (`splash_*.png`); live showed a small glyph of a base and two flags on indigo. No words,
  no stock spinner: the hourglass is the loading sign. It hands over to the title within 0.3-0.7 s on a fast link.
- **Reduce motion: still.** Two shots 1.1 s apart are identical (0 px changed, phone and desktop) where the moving
  splash changes 16,000-35,000 px (phone) and 69,000-93,000 px (desktop) between shots 280 ms apart (`held_phone.png`).
- **A slow first visit** (1.6 Mbit/s, 150 ms; `slow_phone.png`): from 0.4 to 4 s the lockup stands over the warm light
  and three dark contact shadows, with no road and no troops; the road is in at 6 s, the troops at about 6.3 s, the
  first screen at 11.1 s (boot7). The three shadows without their troops read as smudges for those seconds (nit 6).
  Live's frames of this run are not comparable: its page was not held to the throttle (its title showed at 1.5 s,
  where boot7's throttled runs put live's first screen at 10.6 s).
- **The evolve banner** ("Medieval Age!" over "New units!") lands in the display face at live's size and place, its
  outline and colours unchanged (`battle_crops_phone.png`, `battle_desktop.png`). **The HUD's figures** (gold and its
  rate, army, XP, the cost pills, the cooldown seconds, the power ring, the base bars) read in the new faces in the same
  layout. The tray's "Longbowman" is squeezed into its card in both builds, as POLISH noted: the label's fit rule, not
  the face.
- **The capsule show, the Council, the rotate screen**: the capsule room, the Council's sheet and picks and the rotate
  screen are slate where live's were violet; the show's canvas words ("Tap on the beat!", "Perfect! x3", the capsule's
  name, the guarantees) are in the display face and fit as before (`capsule_phone.png`, `council_*.png`, `rotate.png`).
- **The Result** (a Ladder defeat over its battle): the recap and rewards in the new faces, nothing clipped; the
  defeat's scrim is navy slate. A Ladder Victory's is violet (the table above, confirmed by a capture of a real one).
- **The narrator's subtitle** is set in the text face (`narration.css`: `--ui-font-text`, 700, one line changed); the
  700 file is one of the three the boot code fetches, so it never waits for a face.

#### AI tells (the twelve rules of `docs/research/ai-tells.md` Part 8)

Scored: the faces, the wordmark, the palette on the 129 screens, the splash, the flows above.
- 1 Specific, not average: yes. Lilita One is a common free choice for chunky casual type, but here it is a subset
  under our own name, the wordmark is our own drawing of it (arch, cast shadow, ramp, band, shine) and the text face is
  a different family; the splash is made of the game's own emblem, troops and ground.
- 2 Seen in its set at game scale: yes. 129 screens at three sizes, live beside after, and the flows.
- 3 No residue: yes. No placeholder; the OFL texts ship; `fonts.test.ts` guards the faces, the splash and the logo.
  (The gallery's "battle (WP5/WP11)" stand-in is a dev page.)
- 4 One measured look: yes. Both faces sit in A11's rounded, heavy family; the display face is used for titles,
  buttons, numbers and banners only.
- 5 Detail with a purpose: yes. The splash's focal point is the lockup, the troops quiet below it.
- 6 Things work: yes but for the slow link's shadows without troops (nit 6). The troops' feet hold the ground; the warm
  light is the stage's, not decoration.
- 7 No web defaults: **no, in part (UI-1)**: the violet left on the Victory and Draw scrims, the Friend mode's panel
  and glyph tile, Tailwind's violet-500 on the Profile icon, the Wardrobe Crate's seal and the foil pill. No Inter,
  Roboto or system stack is the display face, no violet button is left. The all-caps micro labels ("TRAINING MATCH",
  "GUARANTEES", "BATTLE RECAP", UI-8) stay: audit T-U6, not this job's.
- 8 Hierarchy, colour by meaning, motion with a job: yes, with the Power class's purple beside Epic's (nit 5). One gold
  primary per screen; the splash's motion is its loading sign and stops under Reduce motion.
- 9 Plain and specific: yes. The titles moved to sentence case; no string changed.
- 10-12 (names and flavour, design, audio): not touched.

#### Verdict, item 1

| Check | Result |
|---|---|
| No new clipped, squeezed or wrapped label (844 x 390, 844 x 340, 1280 x 720) | **Pass**: 0 new wraps, 0 new squeezes, 0 visible new clips; 39 / 31 / 99 labels on fewer lines; 50 / 42 / 73 live clips gone |
| Contrast and hierarchy | **Pass**: Epic's amethyst 3.13-4.52:1 (text 4.63-6.69); one gold primary per screen; the Aeon drum's indigo under 3:1 on slate (nit 4) |
| The evolve banner and battle numbers | **Pass**: the banner and the HUD's figures in the display face, unchanged in place and size; the lane's damage numbers and gold pops too, same values, places, sizes and outlines (item 4's frame pairs, `boards/pairs/goldpop_x4.png`) |
| First launch | **Pass**: the splash paints at once (first paint 152-250 ms, at live's), content 2.0-2.1 s sooner, the first screen as before on a fast link (+0.54 s on 1.6 Mbit/s), Reduce motion still, Ageborn's own |
| The violet left | of the five kept uses, four read as meaning (Epic, Cosmic, Dust, the Aeon drum) and Friend mode as a leftover; four more leftovers found, one of them on every Ladder Victory (S2) |
| CI | **Fails until POLISH's 9dd7992 is merged**: the Home profile name's clip (23 ui-budget failures on 98481c4 and ec1f521) |

**Item 55's look can ship**, once POLISH's 9dd7992 (`.wp-profile__name { line-height: 1.25 }`) is merged and CI's
ui-budget passes; I check it when it lands. Asks: **0 S1, 1 S2, 6 nits** (all presentation, Track POLISH):
- **S2 (this round, not blocking): the Victory's and Draw's scrim over the battle to slate.** `meta.css`'s
  `.ab-meta[data-behind] .result--win` and `.result--draw` keep the old violet gradients, and every Result that keeps
  its battle behind it (`route.result.battle`: a Ladder match, for one) shows them. Confirmed in capture (batch G,
  14:16-14:18 UTC, `boards/flow/ladder_victory_scrim.png`, `runs/flow/*/ladderwin/`): a real Ladder Victory on live sits
  on the violet scrim, and on ec1f521 the same page with the win's class computes the same gradient (`meta.css` is
  unchanged; its own Ladder runs were defeats, on the navy scrim). The onboarding's first win has no battle behind it
  and shows `result.css`'s slate. Give the two the loss's navy or `result.css`'s slate and keep the gold glow; add the
  battle-behind variant to the gallery (or a test that `meta.css` holds no violet) so it cannot come back unseen.
1. Friend mode to slate: the Friend Duel plate's glyph tile, the switcher's "Vs a friend" tag and the room code box
   (`#2a2440`); the Player chip's green if it needs a colour.
2. The Profile icon's torso (`#8b5cf6`, Tailwind's violet-500, Progress's "Record" row) to team blue or slate.
3. The Wardrobe Crate's seal (`#9b5cf6`, the old Epic) to Epic's amethyst or gold; the album's foil pill
   (`.ui-pill--violet`) to gold or slate.
4. The Aeon drum's rim a lighter tone (its `#5D3DFF` is 1.95-2.81:1 on slate); the "Two new capsule tiers" notice's
   violet corner glow can go.
5. The Power class colour (`#b16cf0`, 271°) away from Epic's amethyst (279°).
6. A slow first visit shows three contact shadows without their troops for about 6 s: draw the shadows into the
   troops' atlas (they arrive together) or fetch the 4.5 KB road early so the troops at least have ground.

### 2. World wave D's gate (Future and Cosmic)

Under review: ec1f521 with WORLD-D's wave (the Spire and the Star Ark, the 12 turrets, the 12 forts, the six skins and
their kits, the six scenes; 2df850e the kits and thumbnails). Before = b6f4d52 (live). WORLD-D's own count: 3.02 ->
3.41 over 38 items. Scores sheet `S/review/j7/scores/scoresd.py` (`scoresd.txt`); boards `S/review/j7/boards/wd/`.

#### What I checked

- **look_world** (`bin/lwd.sh`: `look_world.py --ref b6f4d52` on all 52 sheets of the wave: the two bases and their
  collapse kits, the 12 turrets, the 12 forts' 1x and HD sheets, the six skins and their kits; `metrics/lw_wd.json`,
  table `metrics/lw_wd_table.txt`): **no failure.** Pixels 0.826-1.016 of the shipped sheet (the Pulse Laser +1.6 %,
  the Stardust Snare's HD +1.5 %, inside +2 %). Visible team share at or above live on every turret, fort and base,
  and within 0.2 points on three skins (Bio-Dome 11.19 / 11.34, Nebula Ark 24.95 / 25.14, Solar Sail Ark 25.31 /
  25.41).
- **Budgets** (`metrics/scene_sizes.txt`): the six skin sheets 51.3-95.7 KB (at most 100; the Solar Sail Ark is the
  nearest at 95.7); the thumbnail atlas 66.8 KB (at most 70); the six scenes 53.7-85.8 KB (at most 110, `sizes.py` OK,
  colour rule under its bound on every strip). The base sheets grew: the Spire 42.5 -> 50.4 KB, the Star Ark 47.8 ->
  54.1 KB (1x; HD 108 -> 131 and 126 -> 175 KB); the 24 turret files (1x and HD PNGs) 1.71 -> 2.19 MB.
- **The HD pairs** (job 6's `hdsheets.py` on ec1f521's whole `public/art`, 104 items, `metrics/hdsheets.txt`): every
  wave D item's halved HD frame is its 1x frame within 2.2-5.5 levels of colour (the Solar Sail Ark 5.5, the Gravity
  Well 4.4), no silhouette change on any frame, no halo but 2 HD px on the Star Ark. `worldHd.test.ts` passes (below).
- **Frame time** (the Future classic with the Spire, job 4's `ft.mjs`, the sandbox's real-sim battle, phone at DPR 2,
  CPU 4x, three alternating pairs of 15 s windows, inside `quiet.sh` 11:21-11:25 UTC; `metrics/ft_future_classic.json`):
  live 78.6 / 75.9 / 78.9 ms mean (median 66.7-66.8, p95 133), after 72.7 / 72.1 / 76.3 ms (median 66.7, p95 117):
  **no regression**, the after tree faster in every pair.
- **Captures** (`scen-d.json`: job 4's layout on the seeds of waves B and C's runs, 36 scenarios, phone 844 x 390 and
  desktop 1280 x 720 at DPR 2, my probe page with `worldhd=0` so both trees draw 1x; `bin/run-capd.sh` inside
  `capture.sh`): the after side 12:50-13:10 UTC, the live side 13:23-13:39, none failed; the two bases again with the
  HD tier on 13:38-13:41. They cover the Spire, the Star Ark and the six skins with turrets on all eight mounts and a
  fort per side (stills at crumble 0-3 on both sides, the blue side's collapse); the four turret sets at every frame
  for 5 s; every fort and trap of each age on both sides with heavy enemies on the front forts; and the six scenes.
  Customize: WORLD-D's `scr_fin` (the Bases tab on both ages and each skin equipped, before and after).
- **Boards** (live above after): `bases/<base>_{phone,desktop}_*` (stills, crumble, collapse, x3 with an HD column for
  the two bases), `bases/skins5_{0,2}.png`; `tur/<set>_stack.png`, `_x3.png`; `forts/{fu,co}_side{0,1}.png` (every
  fort and trap at x2), `fu_damage.png`, `co_damage.png`; `scenes/{future,cosmic}_scenes_desktop.png`;
  `customize_phone.png`; the sheets at game scale in `boards/sheets/`.
- **The contracts in battle:** every turret sits on its mount on both bases and all six skins, through crumble 0-3 on
  both sides; the eight collapses play as live (flash, shatter, debris, dust, the turrets falling); the forts break
  through their stages and fall; the team colours hold on both sides; Customize's stage shows each base and the tiles
  read as their skins. Nothing broken or missing, no stand-in. One thing is not as it should be: **the two standard
  bases' collapse kits were not re-rendered** (`future.collapse.png`, `cosmic.collapse.png` and their HD sheets are
  byte for byte live's). In battle the Spire's collapse throws the old model's mint light strips, its lattice cage and
  magenta bits, and the Star Ark's its violet crystal shards and a violet glow slab: parts the new models no longer
  have, in the moment every Future and Cosmic battle ends on (`bases/spire_phone_collapse.png`,
  `star_ark_phone_collapse.png`, frames 191-231; `boards/sheets/collapse_kits_x3.png`). The six skins' kits are new.

#### Scores (job 4's rubric and scale)

The before column is WORLD-D's, which I checked against my live captures and kept: it sits on my scale (live's mint
rings, bead rows, magenta lenses and the Cosmic crystal field score where WORLD-D put them). After is mine, at 1x, with
WORLD-D's in brackets.

| Group | Item | Before | After: SS MAT SHD OUT READ MOT (mean) [WORLD-D] | At game scale |
|---|---|---|---|---|
| Base | Spire | 2.93 | 3.5 3.4 3.5 3.5 3.4 3.2 (3.42) [3.50] | a turned ceramic cone with its gate, hex marks and one lamp per light; calm. Pale ceramic on the pale Future city: it holds on its outlines and the dark rings, not on a value step |
| Base | Star Ark | 2.92 | 3.5 3.4 3.5 3.5 3.5 3.2 (3.43) [3.45] | a rocket ark on legs: window strips, a porthole and a visor where the bead rows were; the armour one material between the bands |
| Turret | Pulse Laser (starter) | 3.08 | 3.5 3.4 3.5 3.5 3.6 3.4 (3.48) [3.53] | the coils anodized, one status lamp; the barrel reads first |
| Turret | Arc Coil (starter) | 2.98 | 3.5 3.4 3.5 3.5 3.4 3.4 (3.45) [3.52] | the steel terminal and white discs: a pale stack on the pale city |
| Turret | Plasma Mortar | 3.02 | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) [3.48] | the tube's band |
| Turret | Gravity Well | 3.02 | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) [3.50] | the dark orb, the magenta gone |
| Turret | Cryo Pod | 3.10 | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) [3.48] | the lens |
| Turret | Tractor Beam | 3.02 | 3.4 3.4 3.5 3.5 3.4 3.4 (3.43) [3.47] | the dish reads as live's |
| Fort | Hardlight Barrier (starter wall) | 2.83 | 3.5 3.4 3.4 3.4 3.5 3.1 (3.38) [3.40] | three framed panes in place of one glowing sheet |
| Fort | Sentry Pylon | 2.92 | 3.4 3.3 3.4 3.3 3.4 3.0 (3.30) [3.33] | the steel lens and hex marks |
| Fort | Clone Bay | 2.92 | 3.4 3.4 3.4 3.3 3.4 3.0 (3.32) [3.35] | the side tank, the dark door, the vats behind glass |
| Fort | Grav Mire (trap) | 2.77 | 3.2 3.3 3.3 3.2 3.2 3.0 (3.20) [3.25] | a pad with spikes: reads at x2 |
| Fort | Skyguard Pylon | 2.92 | 3.4 3.3 3.4 3.3 3.4 3.0 (3.30) [3.37] | the dish turned up |
| Fort | Mech Bay | 2.92 | 3.5 3.4 3.4 3.3 3.5 3.0 (3.35) [3.37] | the vault and the jib crane |
| Turret | Ion Turret (starter) | 3.08 | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) [3.48] | the coils cel, one tip lamp |
| Turret | Starburst Gun (starter) | 3.08 | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) [3.47] | the fins; the star plates of the mounts |
| Turret | Starfall Battery | 3.02 | 3.4 3.4 3.5 3.5 3.4 3.4 (3.43) [3.47] | the dish and shard, as live at 1x |
| Turret | Tachyon Lance | 3.02 | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) [3.47] | star-white edges for the mint rails |
| Turret | Shard Spitter | 3.02 | 3.4 3.4 3.5 3.5 3.4 3.4 (3.43) [3.47] | as live at 1x |
| Turret | Event Horizon | 3.02 | 3.4 3.4 3.5 3.5 3.4 3.4 (3.43) [3.47] | the rim cel |
| Fort | Void Rampart (starter wall) | 2.82 | 3.5 3.4 3.4 3.4 3.5 3.1 (3.38) [3.38] | armour plates under sloped copings for the stock purple crystal monoliths: the wave's best change |
| Fort | Ion Spire | 2.88 | 3.4 3.4 3.4 3.4 3.4 3.0 (3.33) [3.33] | a dark emitter for the lilac crystal |
| Fort | Warp Barracks | 2.92 | 3.4 3.4 3.4 3.3 3.4 3.0 (3.32) [3.33] | the portal; the mint rim gone |
| Fort | Void Mine (trap) | 2.77 | 3.2 3.3 3.3 3.2 3.2 3.0 (3.20) [3.25] | a dark disc and its core: reads at x2 |
| Fort | Star Bulwark | 2.92 | 3.4 3.3 3.4 3.3 3.4 3.0 (3.30) [3.33] | the seams dark; the pill panels as live |
| Fort | Stardust Snare (trap) | 2.77 | 3.2 3.3 3.3 3.2 3.2 3.0 (3.20) [3.25] | a pile of lilac dust |
| Skin | Midnight Neon | 3.18 | 3.5 3.4 3.4 3.5 3.5 3.4 (3.45) [3.47] | the neon on the signs and the crown only |
| Skin | Crystal Spire | 3.12 | 3.4 3.3 3.4 3.5 3.4 3.5 (3.42) [3.45] | the crystals cel, no glow; as live in form |
| Skin | Bio-Dome Arcology | 3.32 | 3.5 3.4 3.4 3.5 3.5 3.4 (3.45) [3.47] | the light structure |
| Skin | Nebula Ark | 3.13 | 3.4 3.3 3.4 3.5 3.4 3.5 (3.42) [3.45] | four ports for the bead row |
| Skin | Asteroid Citadel | 3.10 | 3.4 3.3 3.4 3.5 3.4 3.4 (3.40) [3.43] | five merlons; the mint beam under the rock stays its fiction |
| Skin | Solar Sail Ark | 3.17 | 3.5 3.4 3.4 3.5 3.4 3.5 (3.45) [3.47] | fewer, larger ports; the vents dark |
| Scene | Future classic | 2.97 | 3.4 3.3 3.4 3.3 3.4 3.2 (3.33) [3.37] | depth bands, an off-centre arch, darker landmarks; still one grey mass behind the lane |
| Scene | Cosmic classic | 2.98 | 3.4 3.3 3.4 3.3 3.4 3.4 (3.37) [3.43] | basalt mesas and a ringed moon for the crystal field |
| Scene | Skyway Metropolis | 3.13 | 3.4 3.2 3.3 3.3 3.3 3.4 (3.32) [3.32] | the glow strips dark, three signs |
| Scene | Terraformed Gardens | 3.28 | 3.4 3.2 3.3 3.3 3.4 3.4 (3.33) [3.33] | the terrace garden and cypresses |
| Scene | Ringed Giant | 3.28 | 3.4 3.2 3.3 3.3 3.4 3.4 (3.33) [3.35] | the repeats broken |
| Scene | Nebula Shipyard | 3.28 | 3.3 3.2 3.3 3.3 3.3 3.4 (3.30) [3.30] | the deck's strip dark |

- **The wave, 38 items: 3.02 -> 3.38** (3.381; WORLD-D 3.41). By group: the bases 2.93 -> 3.43; the turrets 3.04 ->
  3.46; the forts 2.86 -> 3.30 (walls, towers and camps 3.33, the three traps 3.20); the skins 3.17 -> 3.43; the
  scenes 3.15 -> 3.33.
- **With the HD tier** (on by default at DPR 2 since 650a82b; `bases/{spire,star_ark}_phone_x3.png`, HD column): the
  hex marks, the panel seams of the ceramic and the stack's rims come out, about +0.1 in MAT, OUT and READ, as job 6
  found for the other ages' bases: the Spire 3.47, the Star Ark 3.48 on a 2x screen.
- We differ most on the Spire (0.08) and the Arc Coil (0.07), both for their pale-on-pale read on the Future city in
  battle, and by 0.03-0.06 on the forts, traps and scenes, as in waves B and C.

#### The gate (audit 7.4)

- No item under 3 in SS, MAT, SHD, OUT or READ: **met** (the lowest are the three traps' 3.2).
- The wave's mean at least 3.5: **not met: 3.38**, 4.53 item-points short over 38 items.
- The bases and the starter turrets at 3.8 in spirit: **not met.** The Spire 3.42 (art columns 3.45), the Star Ark
  3.43 (3.48), the Pulse Laser 3.48, the Arc Coil 3.45, the Ion Turret and the Starburst Gun 3.47: the furthest from
  3.8 of the four waves (wave C's bases 3.43-3.53).

#### Where the gap is: half in the art columns this time

- **By column:** SS 3.42, MAT 3.35, SHD 3.42, READ 3.42 (the art columns 3.40), OUT 3.41, MOT 3.27. Of the shortfall to
  3.5, 45 % is in OUT and MOT (MOT 32 %: the shipped clips, crumble and stages) and **55 % in the art columns, MAT the
  largest (21 %)**: the ceramic, armour, basalt and city read as one material each at game scale. Waves B and C had
  three quarters of their gap in the held columns; wave D has half.
- **By item:** the forts (3.30) and the scenes (3.33) hold the wave; the turrets (3.46) and the skins (3.43) are near
  the standard, the bases under it.
- **What each lever is worth** (`scoresd.py`): the forts' art at 3.5 takes the wave to 3.41; the forts' OUT at 3.5 and
  MOT at the turrets' 3.4 to 3.41; MOT at 3.5 everywhere to 3.42; MAT at 3.5 everywhere to 3.41; the scenes' art and OUT
  at 3.5 to 3.40; an HD-like +0.1 in MAT, OUT and READ on the bases, turrets, skins and forts to 3.42. No one lever
  reaches 3.5; together they would.

#### AI tells (the twelve rules of `docs/research/ai-tells.md` Part 8; decorative glow and stock sci-fi first)

Scored: the 38 items in battle, both viewports, with their kits, crumble and collapse.
- 1 Specific, not average: yes. The Future reads as a ceramic and steel city with its own marks (the hex nut, the
  gate), no longer neon; the Cosmic age as a basalt moon with a rocket ark, no longer a purple crystal field. Two stock
  motifs stay, both outside the wave's changes: the Cosmic lane's hex-and-zigzag deck strip with its crystal tufts
  (every Cosmic scene, live and after), and the Asteroid Citadel's mint beam (its fiction).
- 2 Seen in its set at game scale: yes. In battle beside its neighbours, both sides, both viewports, with HD.
- 3 No residue: **no (X-5, ART-6)**: the Spire's and the Star Ark's collapse kits are the old models' debris (mint
  strips, the lattice cage, magenta bits; violet crystal shards and a glow slab), seen as each base falls. S2-1.
- 4 One measured look: yes. Outline, light from the upper left, the age palettes and detail density hold across the
  bases, turrets, forts and skins.
- 5 Detail with a purpose: yes, with MAT broad: the ceramic and armour areas are one material at game scale; detail
  sits at the mounts, the gate and the lamps.
- 6 Things work; glow as signal: yes. The glow left is signal: one lamp per code light, shot flashes and charges in
  the fire clips only, the traps armed and sprung, the damage fires and the collapse's ring (events), Midnight Neon's
  signs (its theme). No light strips, no bead rows, no glowing seams remain on the wave's models.
- 7-8 (UI) and 9-12 (copy, names, design, audio): not touched.

#### Findings by severity

- **S1:** none.
- **S2 (WORLD-D):**
  1. **Re-render the Spire's and the Star Ark's collapse kits** from the new models (`base_collapse.py`, as the six
     skins' kits were; 1x and HD sheets). Today every Future and Cosmic battle ends with the old models' parts in the
     debris.
  2. **The two bases** (3.42 and 3.43, the furthest from 3.8 of the four waves): a value anchor and tertiary detail
     between the turret boxes (a recessed bay, hatch rows or panel breakup inside the calm boxes' rule), and for the
     Spire a value step from the pale Future city (a cooler mid tone on the ceramic, or the classic's near band a step
     darker), as WORLD-D's own lever 3 says.
  3. **The three traps** (3.20), as in waves B and C: they read at x2, not at 1x in a phone battle. Their sheets have no
     room (Grav Mire and Void Mine at 1.000 of their pixels), so this needs the trap boxes widened: the orchestrator's
     call.
- **Nits:**
  1. The Cosmic lane's hex-and-zigzag deck strip and its crystal tufts (all three Cosmic scenes, unchanged by the wave):
     the last stock sci-fi motif of the age.
  2. The base sheets grew: the Spire 42.5 -> 50.4 KB, the Star Ark 47.8 -> 54.1 KB (HD 108 -> 131 and 126 -> 175 KB):
     in budget, in the opening's first load.

#### Verdict, item 2

**Wave D does not pass the gate by the number: 3.38 against 3.5 over 38 items, with nothing under 3**, and the bases
and starters are under 3.8 in spirit. Every item is better than live (+0.37 on average, every one of the 38 up), all
checks are green (look_world on 52 sheets, the budgets, the HD pairs and `worldHd.test.ts`, the Future classic's
frame time, the contracts in battle and Customize), nothing regressed, and the decorative glow the brief asked about
is gone from every model of the wave.

**Can wave D ship? Yes, with a recorded exception** (my recommendation; the orchestrator's call), but not on the same
grounds as B and C. Their gap sat three quarters in the held columns; wave D's sits half in the art columns, mostly
MAT, so another pass inside the contracts would gain something here. It should ship anyway because holding it back
keeps live's Future and Cosmic, the two ages with the most decorative glow and stock sci-fi in the game (neon rings,
bead rows, glowing seams, purple crystal monoliths), which is exactly the AI tell item 55 is removing; because the HD
tier, on by default on 2x screens since 650a82b, already adds about 0.05 on the bases; and because the remaining
levers are each worth 0.02-0.04, none alone enough. The exception should name S2-1 (the collapse kits, small, mostly
a render) as a must for the next WORLD job, and S2-2 and S2-3 as its scope.

Counts: 38 items scored, 0 under 3; the wave 3.02 -> 3.38; asks: 0 S1, 3 S2, 2 nits.

### 3. The world HD tier released (Track HD, 650a82b)

Under review: ec1f521 (650a82b merged by 84fb324).

- **Nit 1 (the Rail Depot lamp): fixed.** `hdsheets.py` on ec1f521: the Rail Depot's worst frame is now 3.58 levels
  from its 1x frame (job 6: 11.9, the coral lamp); every item of the tier is within 5.5 levels, silhouettes unchanged.
- **Nit 4 (a Restart reloading its bases' HD sheets in its countdown): fixed.** `bin/frames8hd.mjs` (job 6's
  `frames6hd.mjs` plus `--lowmem`, `navigator.deviceMemory = 2`, the tier's own off rule) on `dist-after`, the Restart
  path (a battle from Home, then three Restarts the Restart button's way), phone, CPU 4x, Graphics High, tier on, off,
  on, off, inside `quiet.sh` 11:25-11:28 (`runs/hdopen/`, `bin/openhd.py`, `bin/cdsteps.py`): with the tier on, the
  first Restart loads the bases' two HD sheets (68-113 ms after the ask; the battle before it came from Home with its
  showcase stage alive and kept 1x, nit 3), and the second and third Restarts load none (the 6 s linger); every
  countdown step of every Restart lands on the frame nearest its time, 18 of 18 with the tier on and 18 of 18 off (job
  6: 25 of 27 on, two a frame late).
- **On by default where its rules allow:** the same runs hold two world HD sheets (19.9 MB) in battle at Graphics High
  on the phone at DPR 2 with no `worldhd` in the URL, and none with `deviceMemory` 2 (under 4 GB).
- **The rules, one by one** (`bin/hdrules8.mjs` on `dist-after`, every request logged by phase and the provider's world
  HD state probed in battle; phone 844 x 390, touch, no `worldhd` in the URL; capture 13:40-13:45 UTC,
  `runs/hdrules/*.json`):

  | Case | World HD in battle | HD requests | Rule |
  |---|---|---|---|
  | Graphics High, DPR 2, 16 GB | 2 sheets held, 12.6 MB, the first ready at +0.93 s | 10, all in battle | **on** |
  | Graphics Lite | none | 0 | **off** |
  | `deviceMemory` 2 (under 4 GB), High | none | 0 | **off** |
  | DPR 1, High | none | 0 | **off** |
  | Home 8 s, Customize's Bases tab 8 s, then a battle | 2 sheets held in battle | 12, **none on Home or in Customize** (the battle's bases and its decorations' props) | **off on menu stages**; nit 2 fixed |
  | Auto, forced to drop to Lite in battle | at the drop: 1 held (loading, not ready); 5 s later: none held (its 9.0 MB still counted while it lingers); after a Restart: 0 B | 2, before the drop | **let go after an Auto drop** |
  | A battle, then two Restarts, High | 2 sheets held, 19.9 MB, through both Restarts | 12, all in the first battle | **a Restart reloads nothing** (nit 4) |

  No page error in any run.
- **The memory spec at its defaults** (`tests/e2e/memory.spec.ts` on `dist-after`, Chromium at DPR 2, inside `quiet.sh`
  14:10-14:16 UTC, `logs/mem-after-1410.log`): **4 of 4 passed**; peaks 452 MB (the G7 mirror war), 468 MB (the test
  profile's Standard War) and 469 MB (Customize, then a war), the stage test passed; Track HD's at Graphics Auto were
  452 / 452 / 478 MB. World HD held 0 at every peak, as in Track HD's run: under Auto, headless Chromium drops to Lite
  at once, so the tier's own cost shows only with High forced (Track HD: +21-24 MB, 461 MB at most).
- **CI's WebKit memory spec on the candidate** (ec1f521's e2e job, `logs/ci-ec1f521-e2e.log`): **passed at the first
  try**, peaks 450 / 454 / 488 MB on WebKit (Chromium 429 / 443 / 459), world HD held at most 1 sheet on WebKit
  (the governor's room there); it crashed once at 434 MB on 2026-12-08, not on this run.
- **The look with the tier on** is item 2's HD column (`boards/wd/bases/{spire,star_ark}_phone_x3.png`) and job 6's
  116 pairs: sharper edges and marks, the same palette, outlines and silhouettes.

#### Verdict, item 3

| Check | Result |
|---|---|
| On by default where its rules allow | **Pass**: High at DPR 2 with 4 GB or more holds its bases' HD sheets (12.6-19.9 MB) with no URL switch |
| Off in Lite, under 4 GB, at DPR 1, on menu stages; let go after an Auto drop | **Pass**: no HD request in any of these; the loading sheet let go at the drop |
| Nit 1, the Rail Depot's lamp | **Fixed**: 3.58 levels from its 1x frame (11.9 before) |
| Nit 2, the Customize diorama's props | **Fixed**: no HD request on Home or in Customize |
| Nit 4, a Restart's reload in its countdown | **Fixed**: Restarts reload nothing; 18 of 18 countdown steps on their frame with the tier on |
| The memory spec at its defaults | **Pass**: 4 of 4, peaks 452-469 MB (Track HD 452-478) |
| WebKit's memory spec on CI for the candidate | **Pass**: first try, peaks 450-488 MB |

**The released world HD tier can ship.** Asks: 0 S1, 0 S2. Nit 3 (a battle built while a menu stage lives keeps 1x)
stays as Track HD left it: only the dev Quick Battle from Home does it.

### 4. The small live changes and the live game under the signatures round

Under review: ec1f521 against live b6f4d52.

- **The tests on ec1f521** (`bin/tests7.sh` and `bin/tests7v.sh` through `heavy.sh`, `logs/tests7.log`,
  `logs/tests7v.log`): 30 files, 299 passed, 1 skipped (the goldens, the content hash, the counters, the signatures'
  content, schema, drop-1 matrix and counters, release and strings, SIG-AI's live regression, the app's signatures
  switch, the tray keywords, the world HD tier, the world turret sheets with Bronze's new table, the replay tests and
  `tests/integrity` whole), and the live-unchanged ones by name (8 files, 104 passed):
  - goldens 01-17 re-simulate to their recorded hashes, and the folder is byte for byte b6f4d52's but for the new
    `18-signatures-1`, which passes too;
  - the live content hash is `7261ed9b` (the snapshot), and `generated/counters.json` keeps input hash `53203c9e`, up
    to date with the tables and matching a fresh duel run on its sample;
  - SIG-AI's live regression: its 12 matches give the same commands and the same final hashes;
  - the aim data, the fonts and the world turret sheets pass.
- **The production build** (`dist-after`): no drop data in any chunk. None of the drop's ids (`sig1-`), `contentFor`,
  `SIGNATURE_DROP_IDS` or the preview's loaders is in any file of `assets/`, so `?dev=1&sig=1` has nothing to load in
  production. The boot chunks carry the round's rule code (the Testudo's, for one), not its data. The content chunk is
  764,628 B (live 774,436 B).
- **CI's e2e on ec1f521** (`logs/ci-ec1f521-e2e.log`, finished 12:42 UTC): 773 passed, 26 failed, 2 flaky. 23 are the
  ui-budget clip of item 1. **The other 3 are new: `tests/e2e/determinism.spec.ts` fails in Chromium, WebKit and
  Firefox** on "18-signatures-1: ReplayContentMismatchError: replay content 5c10bf62 does not match current content
  a4910167". The spec's bundle (`tests/e2e/determinism/entry.ts`) compiles only the four fixtures goldens 01-17 were
  recorded on (`raw`, `rawLast`, `rawX0`, `rawBronzeWave`), not golden 18's signatures fixture, so it fails in Node
  before any browser runs: on ec1f521 no golden is checked across engines. The 2 flaky: Chromium's HUD held press,
  WebKit's flows reload.

#### The Net Caster and the Polybolos (f4ac56b)

- **In a Bronze battle** (`n_bronze_phone` and `_desktop` in `scen-j7.json`: both on each base's mounts beside the
  Archer Tower, Sun Mirror, Onager and Gorgon Bust, four Bronze troops attacking; capture 13:54-14:05 UTC, live then
  ec1f521 at 1x; `boards/pairs/n_bronze_turrets.png`, `n_bronze_phone_before_vs_after1x.jpg`): live drew both as
  puppets (a stick crossbow; a small figure and a box); ec1f521 draws their sheets, a chain-fed bolt-thrower with its
  blue magazine and a net thrower on a blue drum, seated on their mounts on both sides, in the age's outline and light.
  Both fire along their shots (the bolts and the net leave from the weapon toward the target), with their flashes.
- **Outside battle:** Customize's stage draws only an age's two starters (`dioramaTurrets`: the Archer Tower and the Sun
  Mirror for Bronze), so neither turret shows there. Their card details in the Card Album (`bin/cards8.mjs`, from the
  album's tiles, since the gallery has no `card-<id>` variant for turrets; `boards/cards8_844x390.png`): the showcase
  stage draws the sheets where live drew the puppets, through Fire and Build.

#### SIG-UI's HUD guard and balanced bubbles (c235c08)

- **Tray tips** (`bin/tips7.mjs`: a returning player's full Stone tray, each card held until its tip opens, at 844 x
  340, 844 x 390 and 1280 x 720 on both builds; `runs/tips/`, `boards/tips_844x340.png`): the same text in all 21
  tips; **no tip scrolls** (its scroll height equals its height in every case) and every tip is on screen in both
  builds, so the guard leaves every live tip as it was. Four tips are 16-40 px shorter on ec1f521 (Bonker, Drum Shaman,
  Sabertooth, Hunting Wolves): the text face sets their descriptions on fewer lines; their bottoms stay where they were.
- **Prompt bubbles** (`flow7.mjs`'s `bubble` job: the onboarding's first battle stepped on the autopilot, every bubble
  text with its lines, both builds; `runs/flow/*/bubble/`): `text-wrap: balance` is set on every bubble on ec1f521. On
  live at 1280 x 720 "Charge attacks. Hold guards your / base." ended on a lone word; on ec1f521 it fits one line (the
  text face is narrower). No bubble of the live onboarding needs two lines now, so the balance has nothing to do in
  live content; it acts on the drop's longer captions.

#### Live battles, frame by frame (capture 13:54-14:05 UTC)

Job 6's scenarios on the probe page, the same seeds on both trees (`before` = live b6f4d52 on `S/wt-review-before`,
`after1x` = ec1f521 with `worldhd=0`), JPEG frames every second frame plus lossless PNGs; `*_nonum` with the damage
numbers off, so a change in a unit shows apart from the numbers' face. Compared by job 6's `pairdiff.py`
(`metrics/pair_*.txt`, boards `boards/pairs/`).

| Scenario | What it holds | Identical frames | What differs |
|---|---|---|---|
| `u_stone_phone_nonum` | Hide Shield, Spear Hunter, Tuskback fighting | 0 of 120 | the sky only (the birds' and clouds' phases, which follow the page's load order: job 6's nit 2); the units identical |
| `u_stonectl_phone_nonum` (control) | Bonker, Pebbler, Sabertooth, Drum Shaman | 14 of 120 | the kills' gold pops ("+55", "+38") in the display face; nothing else |
| `u_bronze_phone_nonum` | Shield Bearer, Hoplite, Phalangite, Belly Bowman, War Chariot | 5 of 130 | the gold pops |
| `u_medieval_desktop_nonum` | Footman, Pikeman, Crossbowman (aimed), Destrier Knight | 5 of 120 | the gold pops ("+25") |
| `u_bronze_phone`, `u_medieval_desktop` (numbers on) | the same | 5 of 130, 5 of 120 | the damage numbers and gold pops in the display face: the same values, places, sizes and outlines (`boards/pairs/goldpop_x4.png`) |
| `b_rose_keep_phone` | the Rose Keep, eight turrets, forts, crumble 0-3, the collapse | 0 of 24 | the sky; and at frame 30 a fort's crossbowman 1-2 px off: an idle phase, since live against a second live run (batch G, 14:18 UTC) differs there by the same 2,341 px and in 6 of 24 frames |
| `n_bronze_phone`, `_desktop` | the Net Caster and the Polybolos (above) | 0 of 110, 0 of 5 | the two turrets' sheets, the gold pops, the sky |

The control (batch G): `u_bronze_phone` live against a second live run differs in all 130 frames, in the sky only (at
most 68 levels), which is the probe page's ambient phase again (job 6's nit 2, still open).

- **The live game draws the same**, but for item 1's numbers in the display face and f4ac56b's two turrets: no new
  band, glyph, pip, number style, pose or lean on live content, no signature tell, and the world as on live.

#### AI tells

Scored: the two turrets' sheets in battle and in their card details; the tips and bubbles are item 1's faces on
unchanged layouts.
- 1 Specific, not average: yes. A chain-fed bolt-thrower (the polybolos is a real Hellenistic machine) and a net
  thrower, each with a job the card names.
- 2 Seen in its set at game scale: yes. On both bases beside the age's other turrets, both sides, phone and desktop.
- 3 No residue: yes, and better than live: the two puppets, a stand-in a player saw in every Bronze battle with these
  cards since world wave A, are gone.
- 4-6 One measured look, detail with a purpose, things work: yes. The Bronze palette, outline and light of their
  neighbours; they sit on their mounts and fire from the weapon.
- 7-12: nothing new (the tips and bubbles keep their look; no copy, design or audio change on live content).

#### Verdict, item 4

| Check | Result |
|---|---|
| The Net Caster and the Polybolos: in a Bronze battle, on their mounts, firing; outside battle | **Pass**: their sheets on both sides, firing along their shots; the card details' stage too (Customize shows only starters) |
| SIG-UI's guard: live tips unchanged where they fitted (844 x 340, 844 x 390, 1280 x 720) | **Pass**: 21 tips, the same text, none scrolls, all on screen; four shorter by the text face |
| The bubbles' line breaks | **Pass**: balanced on every bubble; the one live lone word ("base.") gone |
| Goldens 01-17, the live content hash `7261ed9b`, the counter matrix `53203c9e`, SIG-AI's live regression | **Pass**: unchanged, all green |
| Live battles frame by frame against b6f4d52 | **Pass**: identical but for the numbers' face (item 1), the two turrets (f4ac56b) and the probe page's sky phases |
| No drop data in a boot chunk; `?dev=1&sig=1` dev only | **Pass**: no drop id or loader in any production file; the content chunk 764.6 KB |
| CI on the candidate | **Fails**: the determinism spec on golden 18 in all three browsers (below), besides item 1's ui-budget clip |

**main-ipy06f cannot ship with the signatures round inside until one test harness is fixed.** Asks: **1 S1**, 0 S2:
- **S1 (the track that added golden 18, SIM or GATES; small):** `tests/e2e/determinism/entry.ts` compiles only the
  fixtures of goldens 01-17 (`raw`, `rawLast`, `rawX0`, `rawBronzeWave`), so `determinism.spec.ts` fails in Node on
  `18-signatures-1` ("replay content 5c10bf62 does not match current content a4910167") before any browser runs:
  on ec1f521 no golden is checked across Chromium, WebKit and Firefox, the release's one check of B13's cross-engine
  determinism. Add golden 18's fixture to the bundle's contents (`rawSignatures1` from `tests/fixtures/signatures1.ts`,
  compiled as `src/sim/test/helpers.ts`'s `fixtureSig1` is), then CI's e2e must pass the spec in all three
  browsers. Nothing in my checks suggests the sim itself is non-deterministic (goldens 01-18 re-simulate in Node), but
  the spec is the release's evidence.

Nits:
1. The gallery has no `card-<id>` variant for turrets, so a card detail's check has to go through the album
   (`cards8.mjs`); a `card('net_caster')` line in `src/dev/screens/page.tsx` would let the screen gallery cover it.

### 5. FACES' Medieval pilot (fd7db00 on `faces`)

Under review: branch `faces` fd7db00 (main-ipy06f d91bc16 merged in) against ec1f521, whose Medieval art is live's.
Evidence: FACES' boards and captures in `S/faces/` (`boards/pilot_board.png`, `pilot_zoom.png`, the portraits; the
battle pairs `evidence/faces_med_*` on three seeds, phone and desktop; the Army screen `evidence/cards_medieval_*`),
`S/faces/pilot_checks.md`, `pilot_parity.txt`, FACES' report sections 3-4; my own checks in `S/review/j7/faces/`.

#### What I checked myself

- **Clips and timing** (every human Medieval card's 1x, HD and extras JSON, 56 sheets, ec1f521 against fd7db00):
  `animations` identical on all 56 (the same clips, frame names and sequences); `meta` identical but on the two stocky
  sheets: the Flailman's `widthLu` 48.0 -> 49.2 and its death effects' scales 0.600 -> 0.615 and 0.775 -> 0.784, the
  Kennel Master's 40.7 -> 41.5 and 0.509 -> 0.519, 0.713 -> 0.720. That is FACES' report to the digit.
- **Bytes**: the 17 cards' and two skins' sheets 16.30 -> 16.12 MB (-1.1 %); the largest growth the Warhammer
  Sergeant's HD sheet (+7.5 %), the largest fall the Siege Belfry's HD (-14 %). FACES' pixel counts (0.986-1.014 of the
  shipped), team fill (at least 18.1 %) and colour rule hold by their table.
- **The two skins**: Tin Can and Greenwood Archer carry their base cards' new heads (the Footman's moustache and small
  eye, the Longbowman's goatee and lid), with clarity parity IoU 0.964 and 0.991 (`faces/skins_idle.png`).
- **The card portraits** of the Herald, the Alchemist, the Pikeman, the Crossbowman and the Longbowman before and after
  (`faces/portraits_women.png`).

#### The look, at x4, card scale and game scale

- **Every card reads apart, and the faces stay in A11's style.** At x4 (`pilot_zoom.png`) the kit gives each role its
  own person, as the look notes always described them: the Friar's shut happy arcs, the Pikeman's grey beard and
  downward look, the Flailman's black beard and grin, the Sergeant's walrus moustache and scar, the Squire's freckles,
  the Greatsword Knight's handlebar. The same chunky shapes, outline and cel light as the bodies; nothing uncanny. At
  card scale on the Army screen (cards about 50 px wide) the faces read apart through the beards, the hair's value and
  the eye shapes; the beardless and hooded ones (the Squire Pair, the Herald, the Brigand, the Crossbowman in its coif)
  less so. At game scale they come down to beard and hair masses and the eye's white, which the kit now keeps.
- **T-R2 at card size: answered for the deck as a set**, not for every pair. "Every human has the same face" is no
  longer true on any card; telling the three young or hooded faces apart still takes the card detail.
- **The narrowed squints** (the Longbowman 0.42, the Pikeman 0.46, the Yeoman 0.36): with the white kept, they read as
  aiming and weathered at card scale, not sleepy or angry. Keep them, but see S2-1.
- **The stocky build**: the torso box follows the girth by up to 1.3 lu, about 2 px at game scale, so a stocky body
  stands a hair further off in melee; the death puffs 1-2 % bigger. Neither shows in play. Accept.
- **The two women**: the Herald (snub nose, pointed jaw, a lash, the bun under the beret) and the Alchemist (grey hair
  in a bun, goggles, a hooked nose, no beard) are drawn with the men's proportions and no glamour, as section 3.7
  asks. But neither reads as a woman at card or game scale: the Herald's bun hides behind the beret and the lash is a
  pixel or two; the Alchemist reads as an old alchemist with grey hair. If the owner wants women to be seen, each needs
  one cue that survives at 20-30 px (the bun or a braid out from under the beret; the Alchemist's knot as its own
  shape), still without glamour (nit 1).

#### A pattern to break before the roll-out: lids follow complexion

FACES' plan table (section 3.3) pairs the heavy lids with the darker complexions. Every eye with a lid of 0.36 or more
sits on a warm, tan, olive or brown face (the Crossbowman 0.50 brown, the Pikeman 0.46 tan, the Longbowman 0.42 warm,
the Yeoman 0.36 tan, the Flailman 0.36 olive, the Herald 0.36 olive), while no fair, rosy or porcelain face has a lid
over 0.30, and all three porcelain faces (the Squire, the Alchemist, the Belfry's young archer) have wide open eyes.
Each choice is reasonable alone (an archer squints, an elder's lids are heavy); together, across a deck, they say
"darker skin, narrower eyes", a stereotype a player can notice even if no one meant it. The faces are small in battle,
but the card detail and the Army screen show them big enough.

#### AI tells (the twelve rules of `docs/research/ai-tells.md` Part 8)

- 1 Specific, not average: yes. The pilot removes the one-face-for-everyone convergence (X-1, the audit's T-R2); the
  faces come from each card's look notes.
- 2 Seen in its set at game scale: yes. The 17 cards side by side at card and game scale, three battles on both
  viewports, the Army screen.
- 3 No residue: yes.
- 4 One measured look: yes. The head kit keeps the face kit's joints, outline and cel light; the hats fit.
- 5 Detail with a purpose: yes. The detail is in the face, where the eye goes, and reduces to masses at game scale.
- 6 Things work: yes. Eyes keep their white at 20-30 px, pupils no longer hide under brims, the expressions (grit,
  KO, the smile) still play.
- 7-9: not touched. 10 Names and flavour: the plan's names and strings are unchanged ("its" for the two women).
- 11-12: not touched.

#### Verdict, item 5

**The roll-out to the other ages can go ahead**, with one change first and two for the kit:
- **S2-1 (FACES, before the pilot merges and before the next age renders): decouple lids from complexion.** Re-deal the
  Medieval complexions (or lids) so heavy lids and squints fall on light and dark faces alike, and give at least one
  dark face the wide or round eyes; add a column to each age's plan table that lists lid by complexion, and check it
  before render. Complexion is per-card data, so the fix is a re-render, not a kit change.
- **S2-2 (FACES, the roll-out's rule):** for every age, before render, a card-scale board of the deck's faces side by
  side (the Army screen's size), not only x4 heads: T-R2 has to be answered where players see cards.

Nits:
1. The two women: one silhouette cue each that survives at card and game scale (above), if the owner wants them seen.
2. The beardless young faces (the Squire Pair, the Belfry's archer) and the hooded ones are the hardest to tell apart
   at card size; when an age has several, vary their hair value or headgear colour, not only the eyes.

Counts: 17 cards and 2 skins judged; 56 sheets' clip data checked; asks: 0 S1, 2 S2, 2 nits.

## Job 8: POLISH's jobs 4-6, FACES' roll-out, wave D's follow-ups and the B and C traps, the live game under rounds 4-6, the bot's answers to held balls

Under review: `main-ipy06f` 85e8ae7. Before: live `main` 35372c9 (released 2026-12-22 17:17 UTC). Same seeds on both
sides, DPR 2, phone 844 x 390 and desktop 1280 x 720, plus 667 x 375 and 800 x 360 for the HUD's tray rule.

Progress (kept current until the verdicts): all five items have their verdicts (item 4 at 23:07 UTC). Of FACES'
re-dealt sheets, Stone (`faces` f965376), Gunpowder (303bbbe) and Medieval (4af11db) are confirmed; Industrial (f3c08ad)
and Modern are judged with their roll-outs in a later round.

### 1. POLISH's jobs 4, 5 and 6 (item 55: job 7's S2 and nits, Q4's calmer screens, Q1's copy pass)

What I judged on `main-ipy06f` 85e8ae7 against live 35372c9 (production builds `S/review/j8/dist-{live,after}`):
- every gallery screen on both builds at 844 x 390 and 1280 x 720 (`bin/scr7.mjs`: 129 screens each, with the facts of
  every visible text element), their pairs (`boards/scr/`) and text-fit diff (`metrics/fitdiff_{844,1280}.txt`);
- the flows (`bin/flow7.mjs` on both builds): a real Ladder battle on the autopilot to its Result over the battle, with
  the Result's class then set to a win's and a draw's over the same battle (`ladderwin`); the onboarding battle's tray at
  667 x 375, 800 x 360, 844 x 390 and 1280 x 720 with every name's facts (`trays`); a veteran's Ladder tray at the four
  sizes (`traysfull`); the slow first visit and the splash;
- POLISH's boards (`S/polish/boards4`, `boards5`, `boards6`) for what the gallery does not reach (Mode select's
  selection, More stats open, the HUD at four sizes);
- the strings and the content diff, the nine re-voiced lines (`metrics/voice_new.txt`), and the repository's
  `ui-budget.spec.ts` on the merged build (`heavy.sh`, Chromium, 2 workers): **280 passed** (37.0 min,
  `logs/budget-afterb.log`).

**Job 4 (job 7's S2 and nits).** The Result over its battle is slate for a win and a draw (`meta.css`; the palette test
keeps violet out of `meta.css`, `result.css` and `lobby.css`). Confirmed on a real Ladder Victory over its battle on
both builds (the dev autopilot, a veteran save; `runs/flow/*/ladderwin/`, board `boards/ladder_scrim_phone.png`): live
`rgba(40, 28, 72) -> rgba(18, 14, 40)` under the gold glow, 85e8ae7 `rgba(29, 31, 36) -> rgba(15, 18, 24)`; with the
draw's class over the same battle, live `rgba(36, 32, 60) -> rgba(16, 14, 32)`, 85e8ae7 `rgba(26, 29, 36) -> rgba(14,
17, 23)` under a stone glow. The Friend tile, the Profile icon, the crate's seal, the foil pill, the AI tier pills, the
Aeon rim and the Power mint read as POLISH's crops show (`S/polish/boards4/crops-*.png`). On a slow first visit
(`boards/slow_splash.png`) live shows three dark shadow smudges under the light before the troops arrive; 85e8ae7 the
light alone, then the road; the troops come with their shadows.

**Job 5 (Q4, calmer screens).**
- Mode select: one gold primary (the selected card's button); the others slate; one shared dusk stage with each mode's
  own picture from the game's art; titles in sentence case. Live had two gold Battle buttons side by side.
- Tiles: one class mark per tile where the name shows (glyph and word under it, sentence case: the Album, the Army
  grid on desktop); one state mark. Caps only on short tags (Victory, the rarity word, LIVE, VS, AI).
- Card detail: three key figures with icons and the next level's gain, then the card text, then More stats (a quiet
  44 px row); the class counters stay first. Profile: best trophies, record and collection large, the rest behind
  More stats. Nothing a decision needs is behind More: the counters, the three figures and the cost stay out.
- The gallery's text-fit diff finds no new own-overflow, ellipsis or condensed text at either size
  (`metrics/fitdiff_{844,1280}.txt`); its "clip" and "wrap" flags are scroll positions and the key figures' tall
  display face (checked on the screenshots), its overlaps scrolled content under the action bar or a child inside its
  parent.

**Job 6 (the tray rule, fit.ts, the renames, the copy pass).**
- `fit.ts` never squeezes: a label shrinks evenly in half pixels to 11 px, then the Council, Evolve and Stance labels
  give way to their icons and the foe's name ends in an ellipsis (no `scaleX` on any text). In the onboarding battle
  (`runs/flow/after/trays/`): no text has a transform at any size; the tray names are hidden at 667 x 375 and
  800 x 360 and shown at 844 x 390 (11 px) and 1280 x 720 (12 px), one rule per size; the Council label gives way to
  its icon at the two small sizes; no label overflows.
- A veteran's Ladder tray without names (`boards/traysfull_small_android.png`; seven slots, four troops of four
  classes) still tells its cards apart by the class glyph on each card's corner, the cost and the portrait; live showed
  the same names condensed sideways ("Phalangite") or half under the cooldown timers. Two cards of one class would rest on their
  portraits alone (35-54 px). At 844 x 390 names show and break with a hyphen ("Pha-langite", "Jave-lineer").
- The renames are all in the strings (29 Cosmic, 11 Future, the four War Path levels, the ten cosmetics), and the
  descriptions follow them ("Four Deckhands drop in", "a Stand-In every 6 s", "sent by the Shuttle Pad"). The old
  names survive only in code comments.
- The copy pass reads well: "epic", "unleashes" and the number-word mix are gone, one wording per keyword, the narrator's
  new lines have the house voice ("New age! The old spears go to the museum."). The nine re-voiced lines sit with the
  kept ones: 1.9-3.1 s, mean -16.0 to -16.7 dB, peaks -0.9 to -1.4 dBFS (kept: -15.8 to -16.7, -1.2 to -1.4).

**The brief's questions.**
- *One obvious primary per screen, nothing needed behind More?* Yes. Mode select now has one gold button (live had two);
  Home, the Result and the card detail keep one each; the counters, the three figures and the cost stay out of More.
- *Do the names carry the house voice?* Most do: a job (Deckhand, Lance Corporal, Projectionist, Beacon Keeper, Tendril
  Nurse, Hush Monk, Sky Hermit, Space Cadet), a material (Bulkhead, Glass Rain, Crater Bunker), a joke (Can Opener,
  Queue Jumper, Plughole, Laser Pointer, Huddle Gun, Freeze Frame, Stand-In, Moon Whale, Glitter Trap, Sparkler, Long
  Shot, Clock Titan). Four would fit ten other games unchanged (Black Hole, Drop Pods, Ray Gun, Shard Launcher), and Ray
  Gun is also a famous named weapon in another series. The owner has the veto; I would swap those four.
- *Can a battle without tray names tell the cards apart?* Yes (above), by class glyph, cost and portrait.

**Asks, item 1.**
- **S2-1 (POLISH, copy): the Gunpowder age has two names.** "Gunpowder Age" in full, "Muskets" in its short form
  (`ui.army.ageShort.gunpowder`, `warPath.regionShort.gunpowder`: the Army's age tabs, the War Path's spans). The copy
  guide's pattern makes it "Gunpowder".
- **S2-2 (POLISH, Army on phones): the In battle tiles show no class mark at 844 x 390** (live showed the corner glyph).
  `CardTile` counts them as named and drops the corner glyph; the phone container query in `warplan.css` then hides the
  name and the class word, so the tile has none. Desktop is right (the name and the class word). Same on the Result's
  MVP tile (a nit there).
- Nits:
  1. The four stock names above (the owner's call).
  2. "Crater Bunker: A starlit wall." The name says a bunker in a crater; one of them should give.
  3. The new "Overtime Armour" is spelled the British way where the card text says "armored"; the copy lint could hold
     one spelling.
  4. The old names live on in code comments (cosmic.ts, future.ts, warPath.ts, rosterShape.ts, types.ts).
  5. "Jave-lineer" breaks inside "javelin"; prefer the break after the stem ("Javelin-eer") or a short tray name.
  6. 800 x 360 loses every name because three roster names need a third line there (Battering Ram, Rifle Grenadier,
     Overclock Engineer); three more short tray names would bring names back at that common Android size.
  7. POLISH's own open items: Mode select's gold-tinted length note and Gold Rush box.

**Verdict, item 1: can ship once S2-1 and S2-2 are fixed** (a string each and one tile rule; or with the exception
recorded). Job 7's S2 and all six nits are fixed. Asks: 0 S1, 2 S2, 7 nits.

### 2. FACES' roll-out: the Medieval re-check, Stone, Bronze, Gunpowder

What I judged: FACES' plan tables (`faces.md` 3.1-3.4, generated from the unit scripts, so they are what renders);
the deck boards at card scale x1 and x2 and game scale x1, before, planned and after (`S/faces/boards/deck_<age>_*.png`;
my before/after stacks `S/review/j8/boards/deck_<age>_pair.png`); the x4 zoom and portrait boards; FACES' battle and
Army-screen pairs (`S/faces/evidence/`); my own parity check of every sheet JSON; my battle captures of the four ages
on 85e8ae7 against live (item 4: `u_stone`, `u_stonectl`, `u_bronze`, `n_bronze`, `u_medieval_desktop`, `u_gunpowder`,
the B and C fort rows), where the new faces hold their clips, timing and place frame for frame.

- **Parity**, 35372c9 against 85e8ae7, every sheet JSON of the four ages (`S/review/j8/metrics/faces_parity.txt`):
  `animations` are identical on all of them (Stone 112, Bronze 96, Medieval 104, Gunpowder 100 sheets). `meta.ageborn`
  differs only in `widthLu` and the two death-puff scales that follow it: Bronze 8 sheets (Cretan Archer 48.0 -> 46.7,
  Discus Thrower 40.7 -> 41.9), Medieval 8 (Flailman, Kennel Master), Gunpowder 28 (seven units, 1-2.5%). PNG bytes:
  Stone +0.3%, Bronze -0.0%, Medieval -0.5%, Gunpowder -0.0%. FACES' timing check, manifest check and HD pixel
  budget (at most 1.017 x shipped, the Fireworks Grenadier) agree.

**The Medieval re-check (job 7's asks).**
- S2-1, lids followed complexion: fixed. The heavy band holds three light and three dark faces, the open band light,
  warm and dark ones, and the wide-open eyes sit on light, warm and dark faces.
- Nit 1, the women: the Herald's black braid reads at card and game scale (a dark mass over the near shoulder). The
  Alchemist's grey knot at the back does not: at card scale it merges with her grey hair and goggles. **Decision: too
  quiet; take the crown knot** (the 1.027 x pixel exception already allowed), no earrings.
- Nit 2, the young and hooded faces: done (the Squire Pair flax, the Herald black, the Brigand's dark kerchief).

**New: features other than lids still follow complexion** (`S/review/j8/bin/feat_by_complexion.py` over the plan
tables; `S/review/j8/metrics/feat_by_complexion.txt`). FACES' check covers lids and wide eyes only. Per feature value
held by three or more faces of an age (light = porcelain, fair, rosy; dark = tan, olive, brown, deep):

| Age (dark share) | Values on one side | The bruiser face (small eyes, boxer nose, stern brow, grim) |
|---|---|---|
| Stone (56%) | youth 4 of 4 light (every child: the Pebbler, the Torch Runner, both Mammoth kids; wide tall eyes 3 of 3 light); lean 3 of 3 dark; hook nose 3 of 3 dark; both elders dark | 1 light, 1 warm, 2 dark |
| Bronze (53%) | none | 1 light, 2 dark |
| Medieval (39%) | hook nose 3 of 3 light, almond eyes 3 of 3 light (no harmful trope) | 1 light, 1 warm, 2 dark |
| Gunpowder (50%) | stern brow 5 of 5 dark; stubble 3 of 3 dark; hook nose 3 of 3 dark; no dark youth | 1 light, 4 dark |
| Industrial (41%, rendered, not yet judged) | stubble 0 light; stern brow 1 light of 5 | 1 light, 1 warm, 3 dark |
| Modern (45%, rendering) | stern brow 0 light of 4 | 1 light, 1 warm, 3 dark |

Every age has exactly one light bruiser; over the six human ages the bruiser face is 6 light, 4 warm, 16 dark against
an overall dark share of 47%. At card scale on the Army screen the types barely show (the skin does); in the card
detail, the x2 deck board and the x4 heads they do. Stone puts every child on a light face and every hooked nose,
lean hunter and elder shaman on a dark one; Gunpowder puts the stubbled, stern-browed bruiser on dark faces and the
lean, refined officers (the Fusilier, the Hussar, the Mesmerist) on light ones. That is the pattern the brief rules
out, and the live game (one face for all) does not have it.

**Asks, item 2.**
- **S2-1 (FACES, before Stone and Gunpowder ship): extend the plan check from lids to every feature, and re-deal.**
  Every feature value held by three or more faces of an age (type, nose, eyes, brow, mouth, facial hair) must hold a
  light and a dark face, and its dark share must stay within 25 points of the age's. Complexion is per-card data, so
  the fix is a re-deal and a re-render of the cards that move: in Stone, for example, one Mammoth kid and the Torch
  Runner darker and one shaman and the Atlatl Thrower or the Beast Caller light; in Gunpowder two of the Corsair,
  Coehorn Crew, Cuirassier and Bronze Cannon light, a youth dark, and the stubble on a light face too. Industrial and
  Modern need the same re-deal before I judge them. Medieval's light-only hooks and almond eyes can move in the same
  pass (a nit; no harmful trope).
- Nit 1, Gunpowder: 14 of 20 faces have half or heavy lids; at card scale the Fusilier, Voltigeurs, Blunderbuss,
  Bagpiper, Wall Gunner and Mesmerist read as the same half-shut slit. Open a few of the lean and round eyes.
- Nit 2, the zoom boards: for riders (the four Gunpowder horsemen, the Elk Chieftain, the Matriarch's kids) the crop
  frames the mount's head or the rider's back, so their faces are judged only in battle. Frame the riders' heads.
- Nit 3, the Alchemist: the crown knot (above).

**Verdict, item 2, per age:**
- **Medieval (the pilot with its fixes): can ship.** The crown knot can follow.
- **Bronze: can ship.**
- **Stone: not as rendered.** It ships once S2-1's re-deal is rendered and I have re-checked the table and the deck
  board; with this release if that lands in time, otherwise with the next.
- **Gunpowder: the same as Stone.**

Counts: 4 ages, 69 human faces and 11 skins judged; asks 0 S1, 1 S2, 3 nits.

**FACES' re-deal plan (21:08 UTC, for S2-1).** The check now covers every feature held by three or more faces of an
age (type, nose, eyes, brow, mouth, facial hair, lid band). On the new tables (`faces` worktree) my script flags
nothing and every value is within 25 points of its age's dark share (Gunpowder's half-lid band at the edge: 4 of 5
dark, 80% against 55%). The bruiser face over the six ages is 9 light, 4 warm, 13 dark (50% against 46%). The plan deck
boards (`S/faces/boards/deck_{stone,gunpowder,medieval}_j8plan.png`, card scale x1 and x2) agree: in Stone one of the
Matriarch's kids is deep, the Drum Shaman rosy, the Beast Caller fair and the Pelt Rager porcelain; in Gunpowder the
Coehorn Crew is rosy, the Wall Gunner porcelain, the Powder Monkey brown and the Hussar tan, with fewer slits (open 10,
half 5, heavy 5: nit 1); in Medieval the Alchemist's crown knot reads at card x2 (nit 3) and the two women are one light,
one dark. So the plan answers S2-1; the installed sheets of Stone, Gunpowder and Medieval need only a confirmation
(clips, timing, budget, one look at the installed deck board) as their hashes land.

**The re-dealt sheets, confirmed** (on `faces`, against 85e8ae7; JSONs in `S/review/j8/faces_j8/`):
- Stone, f965376 (four cards and the Frost skin): PNGs only (sheets, HD, x, portraits); every JSON is byte-identical
  to 85e8ae7. The installed deck board (`deck_stone_j8after.png`) is the plan's.
- Gunpowder, 303bbbe (seven cards and the Toy Soldier): PNGs, plus one JSON, the Blunderbuss's: the same animations,
  `meta.ageborn` and anchors, a new packing and a 1 px shorter trim on two death frames. The installed deck board
  (`deck_gunpowder_j8after.png`) is the plan's.
- Medieval, 4af11db (the Brigand olive and the Friar tan, PNGs only; the Alchemist deep with her crown knot): the
  Alchemist's four JSONs keep their animations, clip durations, FX timing and anchors; `widthLu` goes 36.2 -> 37.0 and
  her death puff's scale 0.452 -> 0.462 with it; the knot moves trims by at most 4 px at 1x (8 at HD) on a new packing.
  Her sheets grow 1.4% (1x), 1.1% (HD) and 2.5% (x) in pixels, inside the 1.027 x exception. The installed deck board
  (`deck_medieval_j8after.png`): at card x2 the knot reads as a bun on her crown, at card x1 as a bump on the
  silhouette; at game scale it is lost, as expected. The decision stands: the crown knot is her cue.
- Industrial, f3c08ad (the Iron Mantlet fair): PNGs only. Industrial is judged with its roll-out in a later round.
- My script on the rendered tables (`faces.md` at f3c08ad) flags nothing and matches the plan's output line for line
  (`S/review/j8/metrics/feat_by_complexion_f3c08ad.txt`).

**Updated verdict, item 2 (23:08 UTC):** Stone can ship with f965376 merged, Gunpowder with 303bbbe merged; Medieval
can ship as on 85e8ae7 or with 4af11db; Bronze can ship. As rendered on 85e8ae7, Stone and Gunpowder still carry
S2-1, so they must not ship without their re-deal. Industrial and Modern: when they are sent.

### 3. Wave D's follow-ups and the B and C traps (WORLD-D, jobs 3 and 4)

What I judged: WORLD-D's captures and boards (`S/world-d/boards/j3c/`: `collapse_phone_x1`, `collapse_fu_detail`,
`collapse_co_detail`, `bases_phone_x1`, `traps_{fu,co}_phone_x1`, `ground_sparkles_phone`; `S/world-d/boards/j4/`:
`caps_{md,gp,in,mo}_phone_x1`, 1:1 device pixels, RC 35372c9 above the job), the sheet JSONs and `ground.ts` diff
against 35372c9. My own captures (`scen-j8.json`, live 35372c9 against 85e8ae7 at 1x, same seeds and frames: both
bases' collapse, the four wave B and C fort rows, arena 8 under Stone) confirm it in the game: boards
`S/review/j8/boards/j8/traps/{md,gp,in,mo}_traps_x{1,2}.png` and `all_traps_x1.png`, `bases/{spire,star_ark}_phone_x3.png`,
`pairs/{b_spire,b_star_ark,a8_stone}_phone_before_vs_after1x.jpg`. Every trap reads better at 1x than on live and sits
on the same pad and frame; the Spire and the Star Ark show their new ports, vents and dark bays at x3; the Spire's
collapse is mint and charcoal where live threw magenta shards; arena 8 has lost its lilac zigzags, crystals and
sparkles for fissures and basalt stubs. The nits below hold as written.

- **S2-1, the collapse kits (the must): met.** Both kits now fall into the models' own parts: the Spire into ceramic
  panels, charcoal blocks, pipes and a dead lamp; the Star Ark into hull panels with ports, window strips, landing legs
  and armour chunks. No magenta or violet crystal and no glow slab is left in the kit; the Spire's damage fire is mint.
  What still glitters is the runtime's own (the shield ring's diamond shards, mint in Future and violet in Cosmic, and
  the fracture pieces' damage fire). No HD pair is right: collapse kits have no HD tier in the game.
- **S2-2, the bases (scope): met, modestly.** The Spire's open gate bay is now its darkest value and its cladding sits a
  step under its lit decks; the service bay, hatch row and vents fill the space between the turret boxes. The Star
  Ark's unlit doorway and cargo bay anchor its hull. At game scale both still read close to their pale or violet
  cities; that is the backdrops' part (WORLD-D's job 5).
- **S2-3, the three traps at 1x: met.** On the phone at 1:1 the Grav Mire is a dark three-clawed grab on the pale deck,
  the Void Mine a pale spiked sea mine on the dark one, the Stardust Snare a pale crown round its hub, each inside its
  shipped box and trigger width.
- **The nit, the Chrono Rift ground: met.** Basalt fissures, column stubs and craters replace the lilac zigzags and hex
  crystals; the painted fallback is the plain fill and the lilac sparkles are gone (`ground.ts`).
- **Job 4, the seven B and C traps at 1x on a phone: six read, one is light.** The Wolf Pits' fan of pale spikes, the
  Bear Snares' dark jaws with pale teeth, the Powder Keg's banded keg, the Tripwire Charge's tin and burst between its
  posts, the Minefield's three round plates and the Fougasse's grey cairn on the pale sand each read as the object.
  The Wire Snare's coil is bigger and denser but still wire, the lightest of the seven. Sheets keep their sizes, clip
  frames and durations (4 x 1000 ms); `widthLu` unchanged.

Nits:
1. The Wire Snare at 1x: a darker picket head or a pale tag on the coil would give it the value step the other six have.
2. The Fougasse reads as a stone heap; that it is a charge shows only when it springs. A fuse end or a dark mouth in
   the cairn would say so at rest.
3. The Cosmic collapse still showers violet diamonds: the runtime's shield-ring shards, not the kit. If RUNTIME takes
   the stock-crystal rule further, those shards could take the base's debris colours.

**Verdict, item 3: can ship.** The exception's must (S2-1) and its scope (S2-2, S2-3) are met, and the seven traps of
waves B and C read at 1x on a phone (the Wire Snare the lightest). Asks: 0 S1, 0 S2, 3 nits. WORLD-D's scores (bases
3.47, Future and Cosmic traps 3.27-3.30, B and C traps 3.18-3.30) are fair on my scale.

### 4. The live game under rounds 4-6

- **Tests** (`heavy.sh`, 20:24-20:25 UTC, 85e8ae7; `S/review/j8/logs/tests8.log`): 35 files, 334 passed, 1 skipped.
  Goldens 01-18 re-simulate, and the golden folder has no diff against 35372c9; the content hash test asserts
  `7261ed9b`; `counters.json`'s `inputHash` is `53203c9e`; SIG-AI's live regression (`signatures.live.test.ts`) gives
  its recorded commands and final hashes; the release, strings, HUD fit, name fit, tray keyword, world HD and replay
  tests pass.
- **Production build** of 85e8ae7 (`S/review/j8/dist-after`, `BUILT_FROM` checked): none of `sig1-`, `contentFor`,
  `SIGNATURE_DROP_IDS`, `previewLoaders` or `drop1` in any JS file (`testudo` in 7 files, code and i18n strings, as in
  job 7). The content chunk `content-aNP6fvfI.js` is 764,628 B, the same name and size as on live 35372c9.
- **The sim's one rule change** (SIG-LEAD 4220358) is gated on an attack with a shove rule: a shove with knockback 0
  now staggers, a shove with knockback keeps its push and spoil, and `hashState` hashes the same fields for both. Only
  drop 1's shoves have knockback 0, so live battles cannot meet it; the unchanged goldens say the same.
- **Battle frames, live against 85e8ae7** (chain B8b, capture slot, 22:35-22:56 UTC; `scen-j8.json`, 14 scenes with
  scripted spawns, so no AI in them; both at 1x world art, the same seeds and stepped frames; `S/review/j8/metrics/pairs8.txt`,
  boards `S/review/j8/boards/j8/pairs/`): 934 frame pairs, 11 byte-identical. What differs, and why:
  - FACES' faces on the Stone, Bronze, Medieval and Gunpowder humans. The Gunpowder troops are re-rendered whole, so
    their outlines differ by a few levels too. In every changed frame of the six troop scenes (49 of 49 measured on the
    kept frames) the best alignment is the zero shift, and the poses match frame for frame: the re-rendered troops hold
    their clips, timing and aim. Arrows, shots and hit sparks fire on the same frames from the same points, and the
    HP bars sit where they did.
  - WORLD-D's intended art: the seven B and C traps, the Spire's and the Star Ark's details and collapse kits, and the
    Chrono Rift ground (item 3).
  - Noise, not the build: the backdrop's birds and a faint soft arc (at most 20 levels) in the mid-ground of the
    Medieval and Gunpowder arenas. A second run of two scenes on 85e8ae7 (23:02 UTC, tag `after1x_b`, boards
    `S/review/j8/boards/j8/repeat/`) differs from the first in exactly these and in nothing else, so the capture's
    ambient layer is not fully held by the stepped clock. It does not touch the sim or the readable art. For future
    frame pairs, mask the sky's birds and the mid-ground's soft shading, or compare two runs per side.
  - Nothing else moves: bases, turrets, forts' bodies, projectiles, FX timing and the camera are the same.

**Verdict, item 4: `main-ipy06f` 85e8ae7 can ship with rounds 4-6 inside.** The goldens, the content hash and the
matrix hold, no drop data reaches a production chunk, the content chunk is unchanged, the one sim change cannot reach
live content, and live battles differ only where FACES and WORLD-D meant them to. The AI's one live change is item 5's.
Asks: 0 S1, 0 S2, 0 nits (the capture noise above is a note for my own method). This is the integrity verdict; the
art verdicts stand per item, so Stone's and Gunpowder's faces ship with their re-deal merged (item 2).

### 5. SIG-AI's jobs 2 and 3: the bot's answers to held balls (a live AI change)

What I ran, on both trees (live 35372c9, where neither answer exists, and 85e8ae7), the same scratch scripts, all
through `heavy.sh` (`S/review/j8/item5/`; scripts copied into each tree's untracked `rvscratch/`):
- `ordinary.ts` (from SIG-AI's `players.ts`): scripted ordinary players against the bot, each seed from both seats,
  every card at the level's (or L7):
  - the players: the Balanced script on Charge; an archer lover on Charge (Ranged weight 5 of 10); the stance toggler
    (Charge and Hold on every engagement); a Balanced holder (Hold at 600); an archer lover who Holds (800); an archer
    lover who owns the age's Long range Rare and Holds (600); the same archer lover toggling;
  - **War Path**: every level whose Normal tier is V or more (40 levels, tiers V-IX: Gunpowder's boss, Industrial,
    Modern, Future and Cosmic), built as the game builds it: the level's General at that tier with its War Plan, the
    level's bot level, format, modifiers and boss base; 4 matches per level and player (1,120 per tree);
  - **Short War grid**: the plain Balanced brain (Echo) at V, VII and X, 20 matches per cell;
  - **Medieval window grid** (`w1.medieval`): Echo, Boomsworth, Ledger and Tempest at V, VII and X, 20 per cell (the
    archer holder the brief names);
  - per row: the player's wins and draws, the match length, both bases' HP at the end, the share of the bot's
    decisions that read a ball (85e8ae7 only; the trace field is new), the bot's longest run of one card trained in a
    row, and one hash over every match's final state hash, length and winner.
- **B12 subset**: the nine holding rows (flag ball, the four turtles, Heavy plus mass Ranged, the stance toggler and
  dancer, the power hoarder) against tier VII, `sim-cli exploits`, n = 40 per format.
- **Four matches where the bot answers a ball** (`ballmatch.ts`: the bot's reads, decisions and trains per 20 s, and
  the replay), rendered in the app's own replay viewer at 844 x 390 (`bin/ballwatch.mjs`, frames at match times from
  20 s before the read to 90 s after):
  - m1: the long-range ball against Tempest VII, Short War (read at 1:23);
  - m2: the shield ball against Echo VII, Short War (read at 3:35);
  - m3: an archer lover with the Long range card who Holds, against Rook V in `short.medieval` (Industrial's War Path
    level 5; read at 4:00);
  - m4: the archer holder against Tempest VII in the Medieval window (read at 4:15).

**The moved matches of the live regression (job 2's four; job 3 moved none): plausible.**
- `short boomsworth VI vs twins VII`: Twins VII (the higher tier) read Boomsworth's ball from 4:08 and wins as before,
  16 s sooner (9,180 -> 8,868 ticks).
- Fuzz 1 (Warden VIII vs Moss IX): Warden read Moss's Yeoman Archers from 5:48; Moss wins as before, 2 s later.
- Fuzz 3 (Standard, Tempest X vs Boomsworth VI): the tier VI side used to win; now tier X does (14,880 -> 14,260
  ticks), after reading Boomsworth's ball from 3:48.
- Fuzz 5 (Standard, Tempest VI vs Echo VI): equal tiers; the reader now wins at 12,660 ticks where the match used to
  run to 15,000.
In each the side that reads gets the better of it, from a read well after the Long range cards are on the lane.

**Ordinary players: on Charge they meet the same bot; when they Hold, a slightly harsher one.**

| Run (rows) | Charge players: same final hashes | Holders: rows changed | Holders' score, live -> after | Reads (share of the bot's decisions) |
|---|---|---|---|---|
| War Path, tiers V-IX, Normal (40 levels x 4) | Balanced 40/40, archer lover 40/40, toggler 40/40 | holder 14, archer holder 13, Long range holder 38, Long range toggler 35 | holder 10.6% -> 8.4%; archer holder 9.1% -> 9.1%; Long range holder 20.9% -> 18.8%; Long range toggler 30.6% -> 28.8% | 11%, 10%, 37%, 8% |
| Short War, Echo V/VII/X (20 per cell) | 3/3 each | all 9 | 0% both (the bot ends with 97-99% of its base instead of 91-99%, 2-17 s sooner) | 24-35% |
| Medieval window, 4 Generals x V/VII/X (20 per cell) | Balanced 12/12, toggler 12/12 | all 36 | holder 2.7% -> 1.5%; archer holder 1.9% -> 1.2%; Long range holder 2.9% -> 2.5% (their base HP at the end 4-5 points lower); Long range toggler 6.7% -> 8.3% | 19-22% (toggler 4%) |
| B12 holding rows at VII (n = 40 per format) | stance toggler and dancer unchanged (0%) | flag ball only | flag ball Short 40.0% -> 25.0%, Standard 20.0% -> 10.0%; the four turtles, Heavy plus mass Ranged and the power hoarder unchanged | - |

(Scores count draws half. The scripted ordinary players lose most matches to tiers V-X before and after, so the change
shows mostly in draws, match length and the bases' HP; a real player who holds will feel it more than these numbers.)

**Does it look like a person? The long-range answer does; the shield answer turns the bot into a one-card stream.**
Four traced matches (the bot's trains per 20 s and its decisions: `S/review/j8/item5/replays/m*.log.txt`):
- m1, the long-range ball against Tempest VII: the read comes at 1:23, once the ball holds with Long range troops on
  the lane; the bot charges at 1:24 (its observation delay and decision interval, about the reaction of a quick
  player) and keeps a mixed army (Spear Hunters, Minotaurs, Hoplites; later Footmen, Destrier Knights, Pikemen, a
  Longbowman and an Alchemist). It reads the line on and off as the ball holds and charges, and its stance follows.
- m3, an archer lover with the Long range card holding against Rook V (`short.medieval`): the read from 4:00 changes
  little; the bot trains the same Steam Tractors and Riveters as on live, with a Steam Driller and a Bomb Bowler.
- m2, the shield ball against Echo VII (Short War): before the read (3:35) the bot trains one or two units per 20 s, a
  mix (Bonkers, Pebblers, a Spear Hunter, War Chariots, Hoplites). From 4:16 it trains **Footmen only, 39 in a row
  until 6:19** (2, 5, 7, 11, 8, 5 per 20 s), then a Pikeman and Destrier Knights.
- m4, the ordinary archer holder against Tempest VII in the Medieval window: the read comes at 4:15 and **the same
  decision starts a stream of 43 Footmen in 83 s and nothing else** (3, 9, 10, 11, 10 per 20 s). On live, the same
  seed from 4:00 trains 16 Footmen, 9 Destrier Knights, a Pikeman and a Longbowman.

The shield answer's Infantry bonus (+8,000 on every Infantry card, `balls.ts`) wins every pick where the bot's
loadout has one Infantry card, so the bot's play changes in one decision, from a banked mixed army to a column of
identical Footmen. SIG-AI's aggregate (Infantry 76% of trains by value at VII, from 54%) hides it. Over the grids it is
the rule, not two matches: the bot's longest run of one card trained in a row (per match, mean and largest):

| Grid | Charge players (Balanced, archer lover, toggler) | Holder | Archer holder | Long range holder |
|---|---|---|---|---|
| Short War, Echo V/VII/X (60 matches each) | unchanged (5.9-6.7, at most 16) | 7.4 (21) -> 40.0 (77) | 11.5 (33) -> 43.4 (75) | 7.0 (18) -> 36.6 (72) |
| Medieval window, 4 Generals x V/VII/X (240 each) | unchanged (5.7-6.0, at most 19) | 6.5 (17) -> 25.4 (62) | 6.6 (24) -> 22.1 (65) | 4.8 (14) -> 13.9 (52) |
| War Path, tiers V-IX (160 each) | unchanged (5.4-6.6, at most 27) | 9.2 (43) -> 17.8 (95) | 11.3 (60) -> 17.1 (84) | 7.4 (18) -> 15.8 (84) |

Rendered at phone size in the app's replay viewer (`S/review/j8/frames/ballwatch/`, boards
`S/review/j8/boards/ballwatch_m{2,3,4}.png`), it shows on the lane. m2: at the read the bot fields War Chariots and
Hoplites; 40 s later its first Footmen; 90 s later a pack of eight to ten identical orange Footmen pushes into the held
line. m4: Destrier Knights before the read; from 20 s after it a column of Footmen, by 60 s a pack of eight. m3 (the
long-range answer) looks like the live bot: a Steam Tractor and Riveters. The replay viewer's own check passed at the
end of m4 ("Same result as the match"). That is the
instant switch the brief rules out, and in the online preview a bot that floods one card reads as a bot. The read
itself is fair: it needs the enemy's line held 20 s with Shield Wall troops a quarter of it, all of which is on the
lane, so nothing is telepathic.

**The plumbing.**
- Determinism: the live regression (`signatures.live.test.ts`) gives its recorded commands and final hashes (tests8);
  `balls.test.ts` passes; every Charge row of my runs gives the same final hashes on both trees (153 rows of 153); the
  merged tree's runs made twice give the same hashes in every row (Short 18 of 18, Medieval 72 of 72, War Path 287 of
  287).
- Tier ordering: the live tier-order files pass on 85e8ae7 (`tierOrder.{i-0,upper,vii-iii,x-i}`, `tiers.test.ts`,
  `balls.test.ts`: 6 files, 26 tests, `heavy.sh`, 295 s). Against the balls the order is upside down. My runs on
  85e8ae7 (`sim-cli exploits --tier 5|7|10`, n = 40 per format, `item5/balls_t*.txt`), the ball's win rate, Short /
  Standard War:

| Ball | Tier V | Tier VII | Tier X |
|---|---|---|---|
| Long range ball | 15.0% / 27.5% | 27.5% / 35.0% | **62.5% / 77.5%** |
| Shield ball | 20.0% / 30.0% | 35.0% / 27.5% | 32.5% / 47.5% |
| Flag ball | 17.5% / 27.5% | 25.0% / 10.0% | 27.5% / 7.5% |

  The B12 gate reads tier VII only. Against tier X, the bot of Legendary War Path levels and the top Ladder, the
  long-range ball still wins most matches. It is not a regression (job 2 measured 92.5% at X before its answer), but
  the answers fade where the bot should be strongest.

**Asks, item 5.**
- **S2-1 (SIG-AI, before the shield answer ships): keep a mix after a shield read.** The Infantry bonus should fade as
  Infantry fills the bot's recent trains (or a card trained N times in a row should lose it), so no column of one card
  forms; check on m2 and m4 (seeds above) and on the Medieval grid's longest same-card runs against live, with the B12
  shield row still under its gate.
- **S2-2 (SIG-AI, the next job; it does not block this release, since the answer improves every tier): the answers
  must hold at the top tiers.** The long-range ball beats tier X 62.5% / 77.5% (n = 40), against 27.5% / 35% at VII;
  the shield ball 32.5% / 47.5%. Add tier X rows to the B12 ball rows (the gate reads VII only) and find what tier X does
  differently (job 2 found the better bot banking and baiting into the ball; tier X's second base turret was job 3's
  difference).
- Nit (for the owner, no ask): a player who holds feels the change: the flag ball at VII loses 15 points in Short War
  and 10 in Standard, and the War Path's holders 2 points.

**Verdict, item 5:** the long-range answer (job 2) can ship. The shield answer (job 3) can ship once S2-1 is fixed (or
with an exception the owner records). Ordinary players on Charge meet exactly the bot of before; the read is fair and
deterministic; the live regression's moved matches are plausible. Asks: 0 S1, 2 S2 (one blocking job 3, one for the
next job), 1 nit.

## Job 10: release R2 (the live bot and catch-up fixes, POLISH's jobs 7 and 8, FACES' last four ages and Q5, wave D's backdrops, WORLD-F's finish wave)

Under review: `orch-check` b1349a3 (round 8; it becomes `main-ipy06f` when green), and from 23:02 UTC 113930a (with
f1-content and the showcase-test fix; production build `dist-after` from `review` 2c88ad5). Before: live `main`
35372c9 (released 2026-12-22 17:17 UTC). Same seeds on both sides; phone 844 x 390 and desktop 1280 x 720 at DPR 2.

**R2: ship after two named fixes.**
- The `signatures` sound sheet on live (item 7; AUDIO) is fixed in `main-ipy06f` c42faf0.
- Left: the Q5 tray S2 (item 3). Its names half landed in 459fd75; still to come are FACES' re-framed stills and
  POLISH job 10's portraits and notched-iPhone padding. REVIEW re-checks them on one `orch-check` hash.
- Every other item can ship. The verdict and the nits by owner are at the end of item 7.

### 1. The live game's changed behaviour

**F1-AI's live fixes (562f18e): the bot's feel.** `S/review/j10/item1/botfeel.ts` (each tree's untracked
`rvscratch/`, through `heavy.sh`) plays each named General at the low and high end of its Ladder tier range (Pip 0/2,
Kettle 1/5, Moss 2/4, Ledger 3/6, Boomsworth 4/7, the Twins 5/8, Rook 6/9, Tempest 7/9, the Warden 10: every
personality) in Short and Standard War against three scripted players on the baseline plan at card level 7 (Balanced
on Charge, a holder on Hold at 600, a stance toggler), five seeds from both seats: 102 rows, 1,020 matches a tree, the
same seeds on live 35372c9 and round 8. Each match reads the bot's side from the sim every tick. Results
`item1/feel_{before,after}.txt`, compared in `item1/feel_cmp.txt` (`bin/cmp_feel.py`). Means over the 102 rows, live ->
round 8:

| What a player sees | Live | Round 8 |
|---|---|---|
| Stance changes a minute | 1.92 | 1.70 |
| Stances held under 4 s, a match (flicker) | 1.70 | 0.01 |
| A stance undone within 8 s (A-B-A), a match | 2.80 | 0.04 |
| Flag moves a minute | 1.32 | 1.12 |
| Flag reversals within 3 s, a match | 2.00 | 0.00 (high tiers 3.57 -> 0; against the toggler 6.64 -> 0) |
| Time on Charge / Hold / Back | 75.7 / 24.2 / 0.1% | 76.3 / 23.6 / 0.1% |
| Trains a minute; gold banked (mean) | 6.55; 131 | 6.79; 125 |
| Pushes (a switch to Charge) a match; bad ones (it loses 3+ more units than it kills in the push) | 8.64; 0.69 | 7.55; 0.72 |
| The scripted players' score | 13.3% | 13.0% |

- The flicker is gone: the stance stays at least its dwell, and the flag no longer hunts.
- No new passivity: the same share of Charge, more trains, less gold banked.
- At least as hard: every player row scores the same or lower (Balanced 25.9 -> 25.3%, the toggler 14.1 -> 13.8%,
  the holder 0% on both).
- Against the holder at tiers VI-X the bot pushes less (13.2 -> 8.0 a match) and trains more (6.2 -> 7.7 a minute),
  but a larger share of the pushes it still makes goes badly (1.11 -> 1.33 a match: 8% -> 17% of pushes). It is the
  dwell's cost F1-AI describes (a mistaken Charge now lasts 8 s); it never turns a result (the holder loses every
  match on both trees), so a note, not an ask.

**The WebKit sheet budget (993de73).** WebKit is not installed on this machine, so Chromium with an iPhone Safari user
agent stands in: `webKitBrowser()` reads the agent, so the page plans unit sheets within 200 MB and gives the world HD
tier no room, as Safari does (CI-FIX measured it the same way). `bin/webkit10.mjs`: memory.spec's round-3 war (the
tester profile with every card owned, a Standard War against Kettle's plan at tier X with the profile's levels, the
autopilot on your side), shots at fixed ticks reached by the dev fast-forward, the memory governor's plan and the cards
on the lane at each; round 8 with the default agent and with Safari's, live with Safari's; 844 x 390 and 1280 x 720,
DPR 2 (`item1/webkit/<tag>/<agent>_<vp>/`).
- The war reaches Industrial on both sides and ends at about tick 13,000. Round 8 on Safari plans 6-10 sheets HD and
  1-15 at 1x within 158-199 MB; the default agent (and live on Safari, where Safari still had 320 MB) 10-16 HD within
  236-317 MB.
- At every shot, on every agent and build, every unit on the lane draws from its HD copy (0 of 2-16 lane units on a
  1x copy). The 1x copies are the rest of each deck, the queue and the next age; they move up when their units walk on.
- Stand-ins (a unit drawn before its sheet is in) are counted the same with either budget: 41 on round 8 with either
  agent, 48 on live, all of them from the fast-forward's jumps of 2,400 ticks (a war at real time loads ahead).
- A late-age war (the same set-up in `w4.industrial`: Industrial to Cosmic, ending in Cosmic at tick 9,730; shots
  every 3,000 ticks): the same. Safari plans 8-12 HD and 0-13 at 1x within 187-210 MB (the leaving room above 200),
  the default agent 10-18 HD within 187-318 MB; every unit on the lane draws HD on both (0 of 6-21 on a 1x copy).
  Stand-ins 23 on Safari against 17-20 on the default agent, again from the fast-forward's jumps.
- Side by side at 844 x 390 (`S/review/j10/webkit_cosmic_pair.jpg`, the same Cosmic moment) the troops are the same.
  What differs is older than this change: on WebKit the world HD tier has no room, so bases and turrets draw their 1x
  sheets there (since R1), a step softer on a DPR 3 iPhone than on Chromium; effects are not under the unit budget.

**Verdict, the WebKit budget: can ship.** Nothing on the lane looks softer or smaller on an iPhone-class browser; the
price is more copy changes off the lane (each a load and an upload).

**CI-FIX's live catch-up (993de73, 4ebc76c).** `bin/catchup10.mjs` on both production builds, in the quiet window
(22:01-22:08 UTC): a veteran's Ranked battle from Home (the online preview, a live session), 844 x 390 at DPR 2, the
CPU throttled by the DevTools protocol once the battle runs; a stance segment and a tray card tapped every 4 s for 64 s
as a player does, every command the HUD issued recorded by wrapping the session's `issue` (it drops a command while the
battle catches up), every drawn frame's interval, tick, catch-up and cue (`item1/catchup/`).

| CPU | Build | Frames p50 / p95 / max (ms) | Game time a frame p50 / max (ms) | Taps that took | Commands dropped |
|---|---|---|---|---|---|
| 4x | live | 66 / 100 / 300 | 50 / 250 | 15 of 15 | 0 |
| 4x | round 8 | 50 / 83 / 300 | 50 / 250 | 15 of 15 | 0 |
| 6x | live | 84 / 150 / 300 | 100 / 250 | 14 of 14 | 0 |
| 6x | round 8 | 83 / 133 / 349 | 100 / 300 | 15 of 15 | 0 |

SIG-UI ran one `tsc` outside `heavy.sh` from 22:04 to 22:07 UTC, inside this window. It overlapped the round 8 run
at 4x and both 6x runs, so their frame times may read high; the second window takes 4x again. The facts that count
here (taps that took, commands dropped, no catch-up) do not depend on the load. At 4x and 6x this machine's frames stay
under B6's 250 ms clamp, so neither build ever owes a frame's excess: no
catch-up, no cue, no lost command, and the two play the same. CI-FIX's path starts where frames pass the clamp (CI's
software-GL browsers, a weak phone): a second quiet window measures 12x and 20x and the hidden tab by the page's real
visibility path (live.spec's way: hidden, then visible with the wall clock moved on 8 s; the first window's hidden tab
used the dev hook `live.dev.away`, which the two builds treat differently, so it is not counted).

**The second quiet window** (01:03-01:13 UTC, load 1.5-2.9, nothing else of mine running): the same battle at 4x, 12x
and 20x on both builds, then the tab hidden and brought back with 8 s owed (`item1/catchup/{live,after}_b_x*.json`).

| CPU | Build | Frames p50 / p95 / max (ms) | Catching up in play | Taps that took | Dropped | Hidden 8 s: caught up in | Largest step on the way back |
|---|---|---|---|---|---|---|---|
| 4x | live | 50 / 67 / 284 | 0% of frames | 15 of 15 | 0 of 16 | 2.8 s, 61 frames | 2.75 s of game in one frame |
| 4x | round 8 | 50 / 67 / 267 | 0% | 15 of 15 | 0 of 16 | 2.8 s, 60 frames | 2.2 s |
| 12x | live | 133 / 233 / 867 | 0% | 13 of 13 | 0 of 13 | 4.3 s, 37 frames, cue on 30% | 1.0 s |
| 12x | round 8 | 133 / 216 / 567 | 0% | 14 of 14 | 0 of 14 | 4.5 s, 36 frames, cue on 17% | 1.85 s |
| 20x | live | 217 / 466 / 1017 | 2% (input held) | 11 of 11 | 0 of 11 | 9.3 s, 38 frames, cue on 45% | 1.45 s |
| 20x | round 8 | 217 / 417 / 967 | 0% | 12 of 12 | 0 of 12 | 6.2 s, 28 frames, cue on 25% | 1.65 s |

- **No command is lost** on either build at any rate, in play or across the return.
- **Round 8 never holds input in play**, even at 20x where a quarter of the frames pass the clamp. Live goes into
  "catching up" on 2% of those frames, holding input and freezing the opponent: the bug CI-FIX fixed. A slow frame
  now runs its own excess.
- **The way back from a hidden tab is quicker at 20x** (6.2 s against 9.3 s): 4ebc76c's quarter-frame slices.
- **Nothing jumps beyond the design.** The game keeps real time (19.3-19.4 ticks a second at 20x on both builds), and
  an absence comes back as a fast-forward in slices under the cue.
  - On a fast frame rate the first slices are large: up to 2.2 s of game in one frame at 4x, against 2.75 s on live.
  - It is the same short fast-forward as live's, done in under a second at 4x and under the cue at 12x and 20x.
  - A shorter slice cap on the return would make it look smoother. That would be a design change and is not a
    regression: a note for CI-FIX, no ask.

**Verdict, the live catch-up: can ship.** **Verdict, item 1 as a whole: can ship** (the bot's feel, the WebKit
budget and the catch-up; 0 S1, 0 S2; one note each for F1-AI's held-ball pushes and the return's slice size).: one art family, the last stock names, job 8's asks

What I judged:
- **The capsule openings.** My own runs on the capsule bench, round 8, stepped in virtual time so the timing is the
  game's (`bin/capsule10.mjs`, `item2/capsule/`, contact sheets `item2/sheet_*.jpg`):
  - a first-time Legendary at 1280 x 720 and a NEW Epic at both sizes, at 10 fps;
  - at 844 x 390, 4 fps: the Clay meter, the Bronze daily, Trophy Road Silver, Jade with a rolled Legendary, the first
    Gold (with its banner), Gate 8 Platinum, Aeon with three NEW Legendaries, and an owned Epic.
  - With POLISH's recordings below, that makes 2-3 distinct openings per tier on the phone. On the desktop it is one
    per tier plus my Legendary and Epic. The stage is the same code at both sizes, so I did not take more desktop
    runs on a machine at load 45-50.
- **POLISH's own recordings** of every tier's climb at both sizes, 20 fps, made after its last capsule commit (c5bbf0c)
  on the same code (`S/polish/shots7/after/capsule/`), and its before/after boards per tier (`S/polish/boards7/`).
- **The power cards** at the Army tile's 84 px (`S/polish/boards7/power-cards-84px.png`), in the HUD's round button
  (`p7_battle-power-button-phone.jpg`), and in the gallery (C6).
- **Job 8's boards** (`S/polish/boards8/`) and the strings diff live -> round 8.

**The capsule stage: calmer, and the peaks are now the peaks.**
- Before the burst the stage is a spotlight, the drum and the hammer: no rays behind the drum and none in the fan.
  - The strike's flash is small and round; the burst is a white core in the tier's colour; the embers are sparse.
  - The one loud moment before the burst is the climb's own flash: a full-screen teal wash as the drum turns Jade (3.8 s
    in the Legendary run). It is the climb's signal, kept on purpose.
- The rarity bursts carry the opening.
  - The Epic: a purple glow with streaks and shards where the lightning was, then the NEW EPIC mini-walkout.
  - The Legendary: the gold card back, the room darkening, the silhouette in the spotlight, the walkout on its stage,
    LEGENDARY and the confetti.
- Timing at game speed:
  - The NEW Epic Silver capsule (4 cards) reaches its summary at 16.3 s on the phone and 18.3 s on the desktop.
  - The first-time Legendary (6 cards, the full walkout, unskippable by design) takes 29 s and more.
  - Both have Skip and "Hold to fast-forward" throughout.
- POLISH's boards show the same, before against after, at every tier: the rays, the Gold shafts, the Epic lightning and
  the star flares are gone, and the burst and the rarity bursts are kept.

**The power cards (T-R4).**
- At 84 px each card now shows its own power landing: the meteors, the tar, the vines, the stampede, the wave, Zeus's
  bolts, the bell, the decree, the zeppelin, the tank, the drone swarm. This is a clear step from the medallions, and
  they sit beside the troop portraits on the same age plates.
- In the HUD's round button the effect still reads while greyed, behind the countdown.
- Weak at 84 px:
  - Hunt Cry: a pale fan on a pale plate.
  - Caltrops: small spikes at the foot of an empty card.
  - Cannon Salute, Smoke Screen and Sandstorm: clouds.
  - Gun Line: white streaks.
  - Pulsar Pulse: rings.
- Two more nits:
  - Nano Mesh carries a big four-point glint over its dome. That is the kind of light job 7 took off the capsule stage
    (ART-8). The two sniper cards' scope glints have a reason; this one has none.
  - 18 cards share one impact kit (X-3, as POLISH says).

**Copy (T-C1, T-C8).**
- The seven Cosmic levels each have a reason: Moon Customs, Tin Can Alley, Sea of Showers, Tempest's Countdown,
  Ticker-Tape Parade, Early Bird and Square Peg.
- The Commanders are names of their age with jobs of its world: Burr Flintknapper, Hester Powdermonkey, Ethel
  Boilerstoker, Gus Moonduster.
- No "!" except at peaks, no em dash, and "Muskets" is gone from the strings.
- Nit: "Early Bird" (a Cosmic level) and "Early Riser" (the Aeon base flag, renamed in this round) are one idiom twice.

**Every tier at game speed** (`item2/sheets_tiers_a.jpg`, `sheet_legendary-jade_phone.jpg`,
`sheet_legendary-three_phone.jpg`, `sheet_l3_late.jpg`, `sheet_epic-owned_phone.jpg`):
- Each tier's own material carries its climb: the Silver ring white, the Jade ring green, gold leaf, the Platinum
  frost on the summit strikes, the Aeon's indigo drum with its ring of age glyphs. The burst comes in the tier's
  colour.
- The fixed tiers start at the burst. The first Gold shows its banner after the pop.
- Every card flips through its silhouette, and the Epics and Legendaries keep their bursts.
- The Aeon with three NEW Legendaries runs 40 s and more to its third walkout: the longest show in the game, but each
  of its peaks is earned, and Skip and fast-forward are always there.

**Job 8's asks.**
- S2-1 (the Gunpowder age's two names) is fixed. The short form is "Gunpowder" everywhere, and at 1280 x 720 the
  Army's header fits it, its mark under the arrow as before (`army-ages-desktop-zoom.png`).
- S2-2 (no class mark on the phone's In battle tiles) is fixed: a spare corner glyph shows where the screen hides the
  class word, on the Army's slots and the Result's MVP (`army-slots-phone-zoom.png`, `result-mvp.png`).
- Nits 2, 3, 4, 5 and 7 are fixed.
  - Nit 1 (four stock names) is the owner's call.
  - Nit 6 (the names at 800 x 360) is now part of the Q5 tray fix (item 3).
- Confirmed on the production build's gallery at 844 x 390 (`item2/gal_board1.jpg`, `gal_board2.jpg`):
  - the In battle tiles carry their corner glyph;
  - the MVP carries its class mark;
  - Mode select has one gold primary;
  - the Army's power row shows the vignettes;
  - Home's island and sky have no glows;
  - the emotes' props have the troops' line.

**Verdict, item 2: can ship.** Asks: 0 S1, 0 S2, 4 nits:
1. The seven weak power cards at 84 px (Hunt Cry, Caltrops, Cannon Salute, Smoke Screen, Sandstorm, Gun Line,
   Pulsar Pulse) need a focal subject.
2. Drop Nano Mesh's glint.
3. A second impact kit per age for the 18 cards that share one.
4. Rename one of "Early Bird" and "Early Riser".

### 3. FACES: Industrial, Modern, Future and Cosmic, the Q5 stills

What I judged:
- FACES' deck boards before and after for the four ages (`S/faces/boards/deck_<age>_{before,plan,after}.png`, the
  Industrial re-deal's `deck_industrial_j8*.png`);
- the plan tables' complexions against every feature, job 8's way (`bin/feat_by_complexion.py` from job 8 on round 8's
  `faces.md`; `item3/feat_by_complexion_r8.txt`);
- the sheets of the four ages, live 35372c9 against round 8 (`bin/sheetparity.py`; `item3/sheet_parity.txt` and
  `item3/sheet_anchor_parity.txt`);
- the faces in battle at game scale: five cards a side of each age (`u_<age>_<vp>` in `scen-j10.json`), round 8 High
  and Lite and live High, 844 x 390 and 1280 x 720 at DPR 2, frames 40-240 (`frames/u_*`; boards
  `faces_battle_after.jpg`, `faces_desktop_zoom.jpg`, `item3/faces_high_lite_phone.jpg`);
- Q5's 203 stills: the 25 exceptions one by one, old beside new at full size (`q5_exceptions_all.jpg`, from FACES'
  `q5_exceptions_{a..d}.png`), every age's old over new at the tile sizes (`S/faces/boards/q5_<age>.png`), and the
  stills where the game shows them: the Army (`q5_army_gp_phone.jpg`) and the battle tray (`tray_live_after.jpg`).

**The faces.**
- *Complexions:* Industrial has 17 faces (8 light, 3 mid, 6 dark), Modern 22 (11, 3, 8). No feature value held by
  three or more faces sits on one side only, and none is skewed against its age's share. Industrial has no heavy lid at
  all; Modern's four heavy lids are on two light faces, one mid and one dark. Job 8's stereotype (every heavy lid on a
  darker face) does not come back in the new ages. Stone to Gunpowder read exactly as at my job 8 check.
- *The sheets change images only.* In the four ages, 400 sheets and 22,780 frames: every frame's source size and
  anchor, and every sheet's height, scale, feet, attachment anchors and facing, are unchanged.
  - The animations are unchanged except for two new up-aimed `attack_b` variants each on the Pulse Trooper (and its
    Space Cadet skin) and the Ion Ranger. These were an old nit; the variants keep their base's timing.
  - `widthLu` moves on 16 Industrial and 12 Modern sheets (the builds). Only the death effect's scale reads it.
- *In battle* every face is on model at game scale beside its neighbours.
  - Industrial's caps, bowlers, moustaches and complexions spread along the line; Modern's faces read under their
    helmets.
  - Future and Cosmic read as faces in helmets, and their resting visor glyphs give each card its own look at 2x. At
    1280 x 720 the glyph is a few pixels, so the helmet and the kit carry the card there, as FACES intended.
  - Lite draws the same faces as High: the same sheets, without the soft ground shadows.

**Q5, the stills.**
- The render is a clear step up from the old 3.7 px/lu crops: sharp at the card sizes, no banding and no cut hats.
- The 25 exceptions are right one by one. The sabre riders read as a salute with the horse's head in frame, and the
  mammoth and the elephant read as beast and riders. The eyed machines, the hidden crews and the Attack Drone show
  whole.
  - One is weak: the Walker Mech is the whole unit, tall and thin, and small in its frame at the tile sizes.
- **S2 (blocks R2; FACES and POLISH, fixes under way): in battle at 844 x 390 the tray's cards look alike.** The tray
  hides every name when one does not fit (job 6's all-or-none rule). Gunpowder's and Industrial's trays then show the
  Q5 heads and shoulders alone.
  - Five of seven tiles are near-identical blue-capped heads. The Bronze Cannon shows its gunner's head, not the cannon.
  - Live's whole-unit stills told the same cards apart by silhouette (`tray_live_after.jpg`: live over round 8, two
    ages).
  - It holds in every age. The baseline for the re-check (`bin/tray10.mjs`: the tester profile's seven-card deck in
    a one-age war, `item3/tray/r8/`, board `item3/tray_r8_844.jpg`) has no tray names in any of the eight ages at
    844 x 390 and 800 x 360, and all of them at 1280 x 720. Bronze's three tan helmets and Medieval's two white
    ones read alike too.
  - The class glyph and the cost still differ, but the portrait no longer carries the card.
  - The orchestrator's fix:
    - FACES re-frames every still to show the card's identifier: head and weapon or prop in a waist-up bust, the
      mount for cavalry, the machine for vehicles, cannons and crews. It proves this on a per-age squint board at the
      tray's tile size, in colour and greyscale.
    - POLISH gives every name that does not fit at 844 x 390 a short tray name, with a test over every card, so the
      all-or-none rule lands on "all" there.
  - I re-check both when they land.

**Re-check 1, the names half (orch-check 459fd75, POLISH job 9;** `item3/tray/j9/`, board `item3/tray_j9_844.jpg`**).**
- **844 x 390: fixed.** All eight ages' trays now show every name, so the cards no longer rest on their portraits
  alone.
  - Two lines with at most one hyphen: "Tusk-back", "Saber-tooth", "Car-bineer", "Behe-moth", "Mother-ship".
  - The seven new short names read well: Mammoth, Elk Chief, Standard, Ram, Grenadier, Saboteur, Engineer.
- **1280 x 720:** every full name, as before.
- **800 x 360:** no names, as decided.
- **A notched iPhone in landscape: no names.** With Safari's safe-area insets (47 px a side, 21 at the foot), the tray
  at 844 x 390 shows no names in any age I tried (Stone, Gunpowder, Industrial, Future; `item3/tray/j9inset/`, board
  `item3/tray_j9_inset.jpg`). This confirms POLISH's own finding on the production build. On those phones, and at
  800 x 360, the portraits still carry the card alone.
- **The S2 stays open.** Its names half has landed. The stills half (FACES' re-framed stills, and POLISH job 10's
  portraits at CSS size x DPR) must carry the card where no names fit. The tray's padding on notched phones is the
  lead's choice (POLISH lists three options). I would take the corner-only padding (16 px a side) with about 17 more
  short names, tested in a 40 px box: that brings names back on every notched iPhone POLISH measured.

**Re-check 2: the R2 candidate.** This ran on `orch-check` a4d632b, which carries FACES' re-framed stills (06c0895) and
POLISH job 10 (521aeb2). I built it from `review` b21737a, which has the same code. The shots are in
`item3/tray/{a4,a4inset,a4x,a4se}/` and the boards in `item3/r2/`. Each run shows every age's battle tray, with the
tester profile, a one-age war and DPR 2.

| Viewport | 459fd75 | a4d632b |
|---|---|---|
| 844 x 390 | Every name; soft portraits | Every name in all eight ages; sharp portraits |
| 844 x 390, an iPhone 12's insets (47/47/21) | No names in any of the 4 ages tried | Every name in all eight ages |
| 812 x 375, an iPhone X's insets (44/44/21) | Not tried | Every name in all eight ages |
| 800 x 360 | No names (as decided) | Every name in all eight ages (short names fitted to 39 px) |
| 1280 x 720 | Every full name | Every full name; sharp |
| 667 x 375 (iPhone SE, 8) | Not tried | No names: the cards are 29 x 39 CSS px |

- **Sharp portraits.** At 844 x 390 the portraits were a 72 px bitmap shown on about 145 device pixels. They are now
  asked for at the box size x DPR (160 px) and are crisp at 2x (`item3/r2/med_zoom_j9_a4.png`).
- **The stills carry the identifier.**
  - Busts hold their weapon or prop: the Footman's sword, the Pikeman's pike, the Grenadier's bomb.
  - Riders come with the mount: the Destrier Knight's lance and horse.
  - Machines show whole: the Ram, the Bronze Cannon, the Scorpion, the Tankette, the Hover Tank.
  - At 1280 x 720 the machines read at a glance; 459fd75 showed a crewman's head there
    (`item3/r2/tray_1280_j9_a4.jpg`).
- **CI's red row, checked on a cold page.** `bin/fontlate10.mjs` (run in heavy.sh) holds every request under `/fonts/`
  for 120 s, so the battle comes up on the fallback face.
  - On the fallback face the tray hides every name: 11 troops miss at 43 px (`data-name-misses`).
  - 4 s after the text face arrives, all 7 names show.
  - Before POLISH job 10, that first measure was cached for good.
- **667 x 375: S2, older than R2, not a blocker.** No names fit there, and the 29 x 39 CSS px cards leave the stills
  little room (`item3/r2/se_med_cards.png`).
  - The cost pill covers the top half of the art, and the class badge sits above it. A card shows its cost, its
    badge and the bottom of a bust.
  - The cost and the badge still tell the five troops apart, because every age's five have different costs. But the
    still cannot carry the card there.
  - FACES measured the same card size on 459fd75, so R2 does not make it worse.
  - Ask (POLISH, the next HUD pass): in the compact tray, move the cost to a corner tag or a strip at the card's foot,
    so the art shows.
- **The notch over the gold counter (POLISH's note): S2, a follow-up, not an R2 blocker.**
  - The method (`bin/notch.sh`): I drew the sensor housing and the display corners over the notched shots. For an
    iPhone X: a 30 x 209 pt housing at mid-height and 39 pt corners. For an iPhone 12: about 32 x 210 pt and 47 pt
    corners.
  - Notch on the left: the housing's lower end covers the gold coin, and the "A" of "Army" sits at its edge. The
    digits, "+6/s", the army count, the Council button and the cards stay clear (`item3/r2/notchX_medieval_bl.png`,
    `notch12_medieval_bl.png`).
  - Notch on the right: nothing is covered. The power rings sit below the housing's end (`notchX_medieval_br.png`).
  - Why it does not block R2:
    - the numbers a player reads stay clear, and the coin repeats what the gold digits say;
    - no control is covered;
    - it happens only on the iPhone X to 12, in one of the two landscape orientations;
    - R2 makes those phones much better, with a name on every card.
  - The fix is a layout change: keep the counter below the housing's lower end (78% of the height on an iPhone X), or
    inset the counter alone by the safe area. The overlay can serve as its test.
- **Not checked by me: the Collection's tiles and the card detail's figure.** `CardTile` and `CardStage` now also ask
  for portraits at box size x DPR. My script did not reach the Collection from the tester's home, so this rests on
  POLISH's `portraitPx.test.tsx` and the full verification.

**Verdict, item 3:** Industrial, Modern, Future and Cosmic faces **can ship** (0 S1, 0 S2). **After re-check 2, the
tray S2 is fixed, and Q5's stills can ship.** Follow-ups: the 667 x 375 tray's cost pill over the art (S2, older than
R2), the notch over the gold coin (S2), and the Walker Mech's frame (nit). T-R4 follows the release items.

### 4. Wave D's backdrops: the 24 scenes composed by hand (WORLD-D job 5)

What I judged: WORLD-D's before/after pairs of all 24 scenes in battle at game scale (`S/world-d/boards/j5/pairs/`, 47
of 48: the Desert Airbase has no desktop pair), stacked per age (`S/review/j10/item4/boards/wd_<age>_phone.jpg`); my
own Lite captures of every scene with a battle running (`scen-j10.json` `s_*`, round 8, `lite=1`: the art's quality and
the view's Graphics, frame 90, two troops a side); the frame time below.

**Frame time** (`bin/bdframes10.mjs` in the quiet window, 22:08-22:23 UTC, after SIG-UI's stray `tsc` of 22:04-22:07):
a one-age war (`w1.<age>`) with the scene on both halves, your side on the autopilot, 844 x 390 at DPR 2, the Graphics
setting forced, the CPU throttled 4x for 20 s once the battle runs, live and round 8 interleaved. Software GL
(SwiftShader), so the absolute numbers are this machine's; the pairs are what counts.

| Scene | Graphics | Live: fps (frame p50 / p95 ms) | Round 8 |
|---|---|---|---|
| Monsoon River (the heaviest in bytes) | High | 8.0 (117 / 150) | 8.3 (117 / 150) |
| | Lite | 20.6 (50 / 67) | 20.4 (50 / 67) |
| City Skyline (the most props) | High | 8.2 (117 / 150) | 8.4 (117 / 150) |
| | Lite | 18.3 (50 / 83) | 21.0 (50 / 67) |
| Skyway Metropolis | High | 8.1 (117 / 150) | 8.9 (117 / 133) |
| | Lite | 22.4 (50 / 67) | 22.9 (50 / 67) |
| Smoke Mountain | High | 7.8 (133 / 150) | 8.5 (117 / 150) |
| | Lite | 21.9 (50 / 50) | 20.0 (50 / 67) |
| Viaduct Gorge | High | 8.3 (117 / 150) | 7.8 (133 / 150) |
| | Lite | 18.7 (50 / 67) | 19.1 (50 / 83) |
| Nebula Shipyard | High | 7.0 (150 / 167) | 8.0 (117 / 150) |
| | Lite | 18.8 (50 / 67) | 21.9 (50 / 67) |

No scene costs a phone more: round 8 is level or faster in nine pairs of twelve, and the three that are slower (Viaduct
Gorge High, Smoke Mountain Lite, Monsoon River Lite) are inside the run-to-run spread the faster pairs show.

**At game scale** (WORLD-D's pairs in battle, High, both sizes; my boards per age):
- **Across all 24:**
  - The sun's rays are gone (a stock tell).
  - The haze is a third lower, so the far layers carry their colour.
  - The pale seam column no longer draws when both halves show the same scene.
  - The flocks fly inside a phone's view.
  - Each scene has a landmark per half and a near piece that overlaps the far strip. That gives the depth the strips
    lacked, and the three scenes of an age no longer share one layout.
- **Future:**
  - The white-on-white is fixed in the cities: slate glass and sandstone, with the robots a value step over them.
    Spire City's arch now stands against the sky.
  - Terraformed Gardens stays the palest scene of the game (sky, hills and lawn). Its robots stand on the same pale
    paving as live.
- **Cosmic:** job 7's last stock motif, the hex-and-zigzag deck strip, is gone (a dark basalt band with cracks), and
  the mesas are bigger and darker.
- **One tree for six ages.** The same flat-topped tree (a bare trunk under an umbrella crown) is the near piece in Sabre
  Savanna, Hill Temples, the Misty Moor, the Gunpowder coast, the Viaduct Gorge and City Skyline
  (`item4/boards/umbrella_trees_desktop.jpg`).
  - It is right in the savanna (an acacia) and passes as a stone pine on the two Mediterranean scenes.
  - On the moor and in the pine gorge it could be a wind-bent tree or an old Scots pine, but it has the same
    silhouette, size and crown everywhere, so across the set it reads as one stamp (X-3; rules 2 and 11).
- **Lite.** My sample, round 8 with `lite=1` and a battle running:
  - at 844 x 390, one scene per age (Sabre Savanna, the Bronze classic, the Misty Moor, Treasure Cove, the Viaduct
    Gorge, the Monsoon River, Terraformed Gardens, the Nebula Shipyard);
  - at 1280 x 720, Skyway Metropolis and the Cosmic classic, and the Desert Airbase in High and Lite (WORLD-D's set
    has no desktop pair of it).
  - Boards: `item4/lite_phone_sample.jpg`, `item4/lite_desktop_sample.jpg`.
  - Every layer, landmark and near piece draws in Lite. It drops only the soft extras, and the Desert Airbase at
    1280 x 720 composes like the rest.
  - The full 48 in Lite were not taken (the machine was at load 45-50 for two hours). The scenes differ only in art,
    and Lite's code path is the same for all of them.

**Verdict, item 4: can ship.** Asks: 0 S1, 0 S2, 2 nits:
1. Give the Misty Moor and the Viaduct Gorge their own near tree (a wind-bent hawthorn; a Scots pine with its orange
   trunk and broken crown), and vary the crown elsewhere.
2. Terraformed Gardens: a value step on the lawn or the paving behind the robots, as Spire City got.

### 5. WORLD-F's finish wave: forts, bases, base skins, collapse kits, debris, the decorations' loop

What I judged:
- Battle captures, live 35372c9 against round 8, 844 x 390 at DPR 2, at the same seeds (`scen-j10.json`), frames 30-231
  through the crumble and the collapse: `f_gunpowder` and `f_medieval` (the forts and traps of wave B), `b_starfort`,
  `b_bunker`, `b_rose_keep`, `b_galleon`, `b_windmill` and `b_clocktower`, and `d_loop` (the Gas Lamp, the Knight
  Helm, the Gas Lamp, frames 40-100 one per tick).
- My probe page equips base skins and decorations, which WORLD-F's capture page could not, so the skins, their kits
  and the loop are seen in a battle here for the first time.
- Boards: `item5_forts_gp.jpg`, `item5_forts_med_pair.jpg`, `item5_starfort_pair.jpg`, `item5_kits_pair.jpg`,
  `item5_windmill_pair.jpg`, `item5_bunker_clock_pair.jpg` and `item5_deco_strip.jpg`.

At game scale on a phone:
- **The forts.** The Powder Keg's pale lid and the Militia Muster's keg heads read as pale accents. The Musket
  Redoubt's courses, the Levy Camp's hem and the Cavalry Picket's split do not read at 1x. The forts stay small on the
  lane. The Powder Keg is about 40 CSS px wide and 20 tall, with a keg of about 15 px, under half a troop's height
  (`item5_keg_crop.png`).
- **The bases.**
  - The Star Fort's bastions have a lit upper course and a darker foot. The step is real but small.
  - The Bunker's casemate gun bay reads as a dark slot low on its left, the value anchor the grey mass lacked. Its
    turned shading is a step, not yet a form.
  - The Clocktower Works' quoined corner reads only if you know where to look.
- **The debris (`debrisOf`)** is the clearest gain. In the Bunker's damage frames (130-151), small concrete lumps and
  rebar fly where live threw grey ovals; the Star Fort sheds sandstone and shot.
- **The collapse kits** of the Galleon Bastion, the Rose Keep and the Windmill Redoubt fall like live's at game scale.
  The colour-rule fix (the Windmill's worst frame 56% -> 8%) is compliance a player will not see; the Rose Keep's pink
  is a touch calmer.
- **The decorations' loop.**
  - Measured: the Knight Helm's plume changes 400-640 px at DPR 2 every 4 ticks and the Gas Lamp 50-130 px. Live's
    props are still.
  - The plume's sway reads on a phone; the lamp's breathing is nearly invisible there.
  - Only props whose fiction moves loop.
- **Nothing regressed.**
  - The units, the sequence and the timing match frame for frame.
  - WORLD-F proved the other 29 kits byte-identical, and `look_world` passes on every sheet.
  - The Foundry's sheet is 22% smaller (26% for HD).

**Is it worth releasing?** Yes. It is small, measured and safe, and the debris and the Bunker's anchor are visible
wins. Each item moved 0.02-0.07, as WORLD-F measured, so no wave reaches 3.5 through finish passes on single sheets.

**The lever I would pull next: the forts' and traps' size on the phone lane.** It would be one view-side scale step
for fort and trap sprites below about 900 px of width, checked against the pads' spacing and the troops' overlap. The
forts and the traps hold waves B and C back (about 3.34 and 3.18-3.27). A player has to tell a Powder Keg from a
Fougasse on a phone, which today takes the x2 view. After that, a sprung or hit beat for the traps at runtime. Both are
WORLD-F's own levers; I rank size first because it lifts every fort and trap at once and helps play, not only the
score.

**Verdict, item 5: can ship.** Asks: 0 S1, 0 S2, 2 nits:
1. The Levy Camp's hem, the Cavalry Picket's split and the Clocktower's corner do not read at 1x on a phone. This is
   the wave's stated limit; it needs no fix of its own if the size lever comes.
2. The Gas Lamp's breathing needs a little more amplitude in the glass to read on a phone; otherwise leave it still.

### 6. SIG-AI job 4: the shield answer keeps the bot's card variety (e20ef4d)

Job 8's S2-1 was the one-card stream: against a player who holds a shield ball the bot trained one card in runs of
40 and more. Re-checked with job 8's own grids (`item6/ordinary10.ts` = job 8's `ordinary.ts` with `SIG=1` for drop
1's content, the dev `?sig=1`; through `heavy.sh` on round 8; results `item6/grid_{short,med}_sig{0,1}.txt`). The
bot's longest run of one card per match, mean over the rows (largest in brackets):

| Grid (each seed from both seats) | Player | Live 35372c9 | Job 3 (job 8) | Round 8, live content | Round 8, drop 1 |
|---|---|---|---|---|---|
| Short War, Echo V/VII/X | Balanced holder | 7.4 (21) | 40.0 (77) | 7.5 (28) | 7.4 (16) |
| | Archer holder | 11.5 (33) | 43.4 (75) | 8.1 (24) | 9.5 (38) |
| | Long range holder | 7.0 (18) | 36.6 (72) | 5.4 (14) | 5.7 (13) |
| | Balanced on Charge | 6.2 (13) | 6.2 (13) | 6.9 (27) | 6.7 (27) |
| Medieval window, Echo and Tempest V/VII/X | Balanced holder | 6.5 (17) | 25.4 (62) | 7.1 (15) | 6.8 (15) |
| | Archer holder | 6.6 (24) | 22.1 (65) | 7.0 (17) | 6.8 (15) |
| | Long range holder | 4.8 (14) | 13.9 (52) | 5.4 (15) | 5.4 (15) |

The streaks are back at the live bot's length, with drop 1 and without. Two single matches stand out and are not the
shield answer's: one Short War against the archer holder with drop 1 (a run of 38; that row's mean is 9.5), and one
against the Balanced player on Charge at tier V (27, where live's longest was 13; the shield read never wakes for a
Charge player, so it comes with F1-AI's stance changes, item 1). Both are one match in 60; the means did not move.

**Verdict, item 6: can ship.** S2-1 is fixed. Asks: 0 S1, 0 S2, 1 nit (trace the 27-run against a Charge player at
tier V in Short War, seed and seat in `grid_short_sig0.txt`'s T5 row, and the 38-run with drop 1, when F1-AI or SIG-AI
next touch the bot).

### 7. The release as a whole (the production build of round 8, 2c88ad5)

**The specs** (the repository's own, unchanged, on `dist-after` built from 2c88ad5, Chromium; `bin/run-specs.sh`,
`bin/run-specs-redo.sh`; logs `logs/spec-*.log`):
- `hud.spec.ts`: **21 passed** (8.6 min, 2 workers).
- `ui-budget.spec.ts`: **280 of 280 pass**.
  - The first run, from 23:14 UTC at a machine load of 45-50 on 4 cores, passed 262. The other 18 failed only on the
    30 s test timeout, with no assertion failing (every error is "Test timeout of 30000ms exceeded").
  - Re-run with `--last-failed` at load 10 (one worker, 3.9 min): all 18 passed.
  - CI's clip of job 7 (the Home header's name) stays fixed: `home` passes at every size.
- **`hud.spec.ts` again on 459fd75** (POLISH job 9 changed the tray): 20 of 21 passed at load 16-19. The one failure,
  "a tap trains on release", passed 2 of 3 when re-run alone at load 22; the failed run's trace shows why.
  - Playwright's press lasted about 440 ms from down to up on the busy page, and the tray's long press is a
    `setTimeout` of 450 ms (`LONG_PRESS_MS`, from pointerdown, `Tray.tsx`). On a late main thread the timer can run
    before the pointerup, so the tap opens the tip and trains nothing.
  - The code is older than R2 and job 9 did not touch it, so this is a flake under load, not a regression.
  - A nit for the HUD: decide tap or hold by the events' own timestamps at pointerup, so a weak phone's late frame
    never eats a tap.

**Drop 1 and drop 2 on live, static** (the bundle of 2c88ad5):
- No drop-1 code or data: no `contentFor`, no `drop1`, no `sig1-` tag and no matrix hash `2308c11b` in any chunk.
- Drop 2's content rows are only in the dev page `#sigfx`'s lazy chunk (reached by `?dev=1` alone).
- The signature effects (`signature-*.js`: the reticles, tunnels, rampage, backstep) are view code that runs only on
  the sim's signature events.
- `signatureAges(live)` is empty (the repository's own test), so no live unit has a signature family and nothing
  can emit those events.
- The rule texts (Backstep, Overrun, Rampage, Tunnel, Spotting, the Stagger caption) are in the strings chunk and show
  only for a signature card.
- **Again on orch-check 459fd75** (f1-tune2, GATES' kit, F1-AUDIO, POLISH job 9, the card detail's partner rule,
  DESIGN A13; build `dist-after` from 459fd75): no drop-1 token in any chunk, the new matrix tag `8c84e76a` included.
  - Every change to `feel.config.json`, `eventMapper.ts` and `signatureFeel.ts` is on a `sig.*` path: charge, glance,
    shatter, aim, plunder, formations, Tortoise, War Cry, the Hardened clink.
  - **One live cost (S2, AUDIO; the coordinator made it a must-fix for R2):** the new `signatures` sound sheet sits in
    the audio service's boot sheets
    and in the sheets it never lets go of (`service.ts`). Every live player now fetches it after the first tap and
    keeps it decoded for the session, though none of its 20 cues can play without drop 1:
    - 213 KB Ogg (301 KB m4a on Safari);
    - 42.5 s mono at 48 kHz, about 8 MB decoded, which iOS counts against the tab (the service's own note).
  - Ask: boot and keep the sheet only when the content carries signatures, or load it on the first signature event.
    AUDIO is moving it to load on the first signature cue, with a test; I re-check it with the tray.

**The AI-tells pass** (`docs/research/ai-tells.md` Part 8: the twelve rules as yes or no for everything new in R2;
"n/a" where a rule does not reach the item; each "no" with its tell IDs):

| Item | Yes | No (tells) |
|---|---|---|
| F1-AI's live bot | 11 (it holds a stance like a player with a plan; the flicker is gone) | - |
| CI-FIX's catch-up and WebKit budget | 2 (seen at game scale on an iPhone agent) | - |
| POLISH: the 64 power cards | 1, 2, 3, 4 (drawn, not rendered: POLISH's own ART-6 note), 8 | 5: seven cards have no focal subject at 84 px (X-2); 6: Nano Mesh's glint (ART-8); 11: 18 cards share one impact kit (X-3) |
| POLISH: the Home island and sky, the emotes' props | 1, 2, 4, 6 (the glows are gone), 8 | - |
| POLISH: the capsule stage | 2, 6, 8 (the rarity burst is the one big light) | - |
| POLISH: the copy (Cosmic levels, Commanders, the copy pass) | 9, 10 | 11: "Early Bird" and "Early Riser" (X-3) |
| FACES: the faces of Industrial, Modern, Future, Cosmic | 1, 2, 4, 6 (on model in every clip at game scale), 11 (complexions spread; job 8's stereotype gone) | - |
| FACES: the Q5 stills | 1, 3, 4, 6 | 2: in the battle tray at 844 x 390 they read as one head repeated (X-3), the S2 of item 3; 5: the Walker Mech is small in its frame |
| WORLD-D: the 24 backdrops | 1, 2, 3, 4, 6 (the rays are gone) | 5: Terraformed Gardens has no value step behind its robots (X-2); 11: one tree in six scenes, an acacia on a misty moor (X-4, X-3) |
| WORLD-F: forts, bases, kits, debris, the loop | 1, 2, 3, 4, 6 (only what moves loops) | 5: the hems and splits do not read at 1x on a phone (ART-5) |
| SIG-AI job 4 | 11 (the bot's card variety is back) | - |

Rule 7 (no web defaults) and rule 12 (audio) answer "n/a" for this job's items. R2's other new work was passed in
job 8 and that pass stands: POLISH's jobs 4-6 (the calmer screens, the tray rule, the copy pass, the nine re-voiced
lines), FACES' first ages, WORLD-D's jobs 3-4 and SIG-AI's jobs 2-3.

**A first session from a fresh profile** (`bin/flow10.mjs` on the production build, `?dev=1&game=1` for the dev
autopilot and fast-forward only, no `sig`; a walker presses each screen's one primary action, plays battles on the
autopilot and scans every step's page text for drop 1 and drop 2's words (Tortoise, Stagger, Hardened, Shatter, Aimed
Shot, War Cry, Momentum, Backstep, Overrun, Rampage, Tunnel, Spotting and more) and signature chips;
`item7/flow/after_{phone,desktop}/`, contact sheets `item7/flow_phone_{1,2,3}.jpg`):
- **Phone (844 x 390), 70 steps:** the title and the training match against Old Grogg, the second training match,
  the Starter Capsule, Make your General, Hold the Line against Pip, the first upgrade, then Home's Ranked.
  - The Ranked battles are seven online-preview matches (ten battles in all): matchmaking, the VS with the found player's avatar, flags and
    trophies, the LIVE chip, the persona's quick chat ("Nice move!") and its speed proposal ("1.5x speed?",
    Accept/Decline).
  - Then each match's Result moment (BONK!, the cannon), the onboarding's Legendary walkout ("A Legendary! Try not to
    look too smug."), Jade capsules and Arena 2's snowy island.
  - **0 page errors, 0 drop words, 0 signature chips** at every step.
  - The walker lost the first training match: the autopilot does not take the tutorial's own taps, so it trained
    nothing. A player who follows "Tap to send a Bonker" wins it. The retry, with the autopilot, won.
- **Desktop (1280 x 720), 70 steps:** the same path with its own seeds: ten battles, seven of them Ranked.
  **0 page errors, 0 drop words, 0 signature chips.**
- Three things I saw once:
  1. On the session's second VS screen the player's flag pair drew as a black box (`item7/vs_039.jpg`). The first VS
     (`vs_025.jpg`) and the later ones drew it right, so I could not reproduce it; a compositor frame under load is
     likely (the flags are DOM strips).
  2. The found player TinyBiscuit flew North Korea's flag. `onlineFlag` picks "any flag" uniformly from all 195+ for a
     made-up tag 55% of the time, so the smallest and least likely countries appear as often as Brazil (X-4). It is
     older than R2: a nit for the online preview's owner, to weight the pick by a plausible player share and leave
     out the implausible ones.
  3. One desktop Result named a Brigand, a card the new player does not own, as MVP, drawn as a padlocked
     silhouette (`item7/mvp_044.png`). The Brigand was in none of the player's trays, so it was most likely a unit
     a camp fort spawned; `mvpCard` counts every unit of the side. A padlock on the match's best troop reads as a
     broken image. This is older than R2 too: credit the fort, or show the card's art with a "not yours yet" tag.

**One verdict for R2 (`orch-check` a4d632b): can ship once the full verification is green.** Both named fixes are in
and verified: AUDIO's sheet (c42faf0) and the Q5 tray (FACES 06c0895, POLISH 521aeb2; item 3, re-check 2).
- **S2, the Q5 tray (item 3): fixed in a4d632b.** At 844 x 390 the battle tray used to drop every name when one did
  not fit, and the head-and-shoulders stills then read as one head repeated.
  - **Now:** every card shows its name from 800 x 360 up, and on notched iPhones (the iPhone 12's and the iPhone X's
    insets). The portraits are sharp at DPR 2, and the stills show the weapon, the mount or the whole machine.
  - CI's red row (names hidden for good on a cold page) is fixed too: checked with the text face held 120 s.
  - The history follows.
  - Owners: FACES re-frames every still on the card's identifier (head and weapon, the mount, the machine), proven on
    a squint board at the tray's size in colour and greyscale. POLISH gives every name that does not fit at
    844 x 390 a short tray name, with a test over every card (done in job 9).
  - The coordinator's decision (08:3x UTC): POLISH job 10 takes the corner-only padding on notched iPhones with about
    17 more short names tested in a 40 px box, together with the portraits at CSS size x DPR.
  - REVIEW re-checks every age's tray at 844 x 390 (with and without a notched iPhone's insets), 800 x 360 and
    1280 x 720 (`bin/tray10.mjs`).
- **S2, the `signatures` sound sheet on live (item 7; AUDIO): fixed in `main-ipy06f` c42faf0** (b877c2d, merged in
  8b1e041). It was fetched after the first tap and kept decoded (213 KB, about 8 MB) for cues that cannot play
  without drop 1.
  - I read the change and its test. `signatures` is out of the boot sheets, and a drop's sheet loads on its first cue,
    with the ZzFX fallback playing that one, and is then kept.
  - `files.test.ts` boots the shipped manifest and asserts that no signature sheet is fetched or loaded. A drop cue
    then loads the sheet, and it stays through the idle minute.
  - On live no signature cue can play, so live never fetches it. No capture needed.
- **Everything else can ship:**
  - item 1 (the bot's feel, the WebKit budget, the live catch-up);
  - item 2 (POLISH's jobs 7 and 8);
  - item 3's faces of the last four ages;
  - item 4 (wave D's backdrops);
  - item 5 (WORLD-F's finish wave);
  - item 6 (SIG-AI job 4);
  - item 7: the specs pass, both first sessions are clean, and drop 1 and drop 2 are invisible on live.
- **No S1.**
- **Nits, by owner** (none blocks R2):
  - POLISH: the seven weak power cards at 84 px; Nano Mesh's glint; a second impact kit for the 18 cards that share
    one; "Early Bird" or "Early Riser".
  - FACES: the Walker Mech's still is small in its frame.
  - WORLD-D: the Misty Moor's and the Viaduct Gorge's own near trees; a value step behind Terraformed Gardens'
    robots.
  - WORLD-F: the Gas Lamp's breathing amplitude. Its next job should be the forts' and traps' size on the phone lane.
  - F1-AI and SIG-AI: trace the 27-run (live content) and the 38-run (drop 1) in item 6's grids. The bot's bad
    pushes into a held ball at tiers VI-X are a note.
  - CI-FIX: a smaller first slice on a hidden tab's return would look smoother (a note).
  - The lead: the tray's side padding on notched iPhones (POLISH job 9's finding).
  - The online preview's owner: weight the found player's "any flag" pick by a plausible player share.
  - The HUD: tap or hold by the events' timestamps, not by the 450 ms timer (hud.spec's tap test flakes under load).
  - The HUD (POLISH), both S2 follow-ups from re-check 2:
    - the 667 x 375 tray's cost pill covers the stills (older than R2);
    - on an iPhone X to 12 with the notch on the left, the housing covers the gold coin.
- **The rest of a4d632b since 459fd75, read for its effect on live:**
  - AUDIO-3 caps three of the commonest repeated cues, so fewer copies pile up: `fuse_hiss` to 1 voice and 800 ms,
    `base_hit` to 2 voices and 600 ms, `aim_draw` to 1 voice and 500 ms (it was 2 and 300). I did not listen.
  - Drop 2's sheet, `signatures2`, is not a boot sheet. It loads only when a drop warms it.
  - The event mapper's new keys are all `sig.*`. Content's `focus` is a drop-2 field that plain levies strip. Both are
    inert on live.
  - The rest is docs, the gates' go file and the audit report.
  - The Result's owner: a fort-spawned MVP the player does not own shows as a padlocked silhouette.
  - Watch: the VS flag pair drew black once (not reproduced).

### T-R4: the General's avatar, rendered or vector (after the release items; not an R2 blocker)

What I compared:
- FACES' three samples (`S/faces/tr4/`, board `S/faces/boards/tr4_samples.png`) beside the game's vector avatars
  after POLISH's job 7, built from the same creator parts and tints FACES' looks carry. They are drawn by
  `AvatarLookView` in an uncommitted dev page, `src/dev/reviewavatar/` in the review tree.
- Sizes: 150, 64 and 26 px, square and in the round iron chip, at DPR 2 and 3 (`tr4/avatars_dpr{2,3}.png`; halves
  `tr4/avatars_vector.jpg` and `tr4/avatars_render.jpg`).
- Both in the Profile's frame: FACES' renders pasted over the shipped one (`tr4/profile_mock.jpg`).
- Where the avatar lives in R2's first session:
  - the VS screens (`item7/vs_025.jpg`);
  - the live battle's chat chip, round, about 32 CSS px (`tr4/battle_chip.png`);
  - the Result's crest and its comic moments (`tr4/moments.jpg`: the mallet, the pie, the tar and feathers, the
    cannon);
  - the emotes (`item2/emotes_crop.jpg`);
  - Make your General.

What I see:
- **The look.** FACES' renders are the troops' own sculpt, light and line: a General drawn this way is plainly one of
  its army. The vector avatars have a near-black outline and flat fills with one soft shade, a second style beside
  the rendered portraits. The Result shows both at once (the crest and the MVP tile).
- **The read.**
  - At 150 and 64 px both read.
  - At 26-32 px the frontal vector face still reads (eyes, smile, hat, beard). The render is turned three-quarters
    (yaw -50), so the face looks away from the player and at 26 px only the hat, the skin and the beard are left.
  - In the Profile's frame the renders sit darker and lower in contrast on the frame's green.
- **The system.**
  - The avatar is composed at runtime from parts and four tints, and it acts. It has the emotes' four expressions
    and props, and the Result moments' dizzy, pied, tarred and launched states. The creator shows a live preview.
  - The vector route has all of that by construction.
  - The rendered route has none of it yet; each sample is one render ("a creator on this route needs per-part
    layers rendered from the kit and composited at runtime", FACES).

**Recommendation: keep the vector route and restyle it to the troops' rule, with FACES' renders as its reference
sheet.**
- The avatar is an interface portrait that must read at chip size, compose at runtime and act in expressions; the
  vector does all three today.
- The style gap can be closed inside the vector, as POLISH closed it for the other code-drawn art (`tone.ts`,
  `iconLook.ts`).

What the vector must take from the renders to match them:
1. The troops' line: the outline in the fill's own dark (x 0.46, value at most 0.42), never near-black, with a weight
   set per size so 26 px stays clean.
2. The troops' shading: the shadow band (x 0.74, warm fills nudged toward red) and the top rim, lit from the upper
   left, on the face, the hat and the top.
3. The head kit's features: its eye whites and pupils, lids, brows, noses and mouths, so a General's face is of the
   troops' family. Today the vector's small almond eyes are another family's.
4. The kit's eight complexions as the skin tints.
5. Hats and tops redrawn from the troops' own kits. Today the creator's "ranger hat" is a green fedora with a yellow
   band, not the Carbineer's grey slouch hat; its headband is plain red, not the Javelineer's with its leaves. A hat
   should mean its troop.

What the rendered route would need, if the owner prefers it:
- per-part layers rendered from the head kit at one frontal yaw, not three-quarters, each with a tint mask and
  composited at runtime in a fixed order (the hat over the hair);
- an expression set for the emotes and the Result moments;
- a byte budget for parts x expressions at the sizes shown.

### A first look at drop 2's branches (`d2-art` 77aad60, `d2-ui` c5e5484; not in R2, inert on live by design)

**`d2-art` (ART-2's pose clips).** Live inertness checked against `orch-check` (`bin/xsheetcmp.py`, the changed files
in `d2/`):
- **Live draws the same.**
  - In the ten changed extras sheets (Fusilier, Toy Soldier, Voltigeurs, Carbineer, Iron Mantlet; 1x and HD), every
    clip both trees have is pixel for pixel the same, with the same source sizes and anchors, apart from the
    re-authored drop-2 poses (`kneel_fire`, `square`, `shield_lock`). `kneel_shot`, its aimed variants and `hop_back`
    are new.
  - The damage bundles change only those clips' tracks.
  - The core sheets are byte for byte (ART-2's proof).
  - The new view code in `atlas.ts` acts only while a unit's stance is drop 2's kneel or for drop 2's poses.
- **One live cost, the same kind as the audio sheet.** Live loads a unit's extras sheet with it (its aimed variants
  are there), and the drop-2 frames now ride in it. Live pays this for frames it never draws; ART-2's own table
  gives the bytes:
  - the Fusilier's extras +65 KB (1x) and +240 KB (HD), with +1.26 M decoded pixels in HD (about 5 MB RGBA) whenever
    a Fusilier is on the field;
  - the Toy Soldier +81 KB and +253 KB (+1.23 M pixels);
  - the others +2 to +11 KB.
  - The memory governor counts them (`unitSheetPixels.gen.ts`), so on WebKit's 200 MB budget they push other units
    to 1x sooner.
  - Ask, before `d2-art` reaches a live release: by the rule the coordinator set for the audio sheet, put drop-2-only
    frames where live does not load them (an extras sheet of their own, loaded with drop 2's content), or record the
    exception.
  - The coordinator's decision: SIG-ART moves drop-only frames, drop 1's clips too, into per-drop sheets loaded with
    the drop's content, before any live release carries them. The Toy Soldier's pixel-check exception is approved.
- **At game scale** (ART-2's judging frames, `S/d2-art/judge/`; board `d2/look/art2_phone.jpg`):
  - the Square reads on a phone as a hedge of bayonets against the horse, unlike the port-arms guard;
  - the Firing Line's kneel reads as the front man a head lower with his musket level, subtle in a crowded clump,
    where the pip carries it;
  - both are on model, with the troops' line and light.
- ART-2 asks the coordinator to approve the Toy Soldier's pixel-check exception (the shipped skin is already 3.85%
  over its unit). I see no reason against it: its parity with the unit is clean (IoU min 0.936).

**`d2-ui` (SIG-UI's UI-2).**
- The six new captions (Tunnel, Focus, Burn, Overrun, Firing Line, Square) keep drop 1's template, "Keyword: what it
  does. What stops it.", in plain words, with no exclamation mark and no em dash. The Sapper warning is the one urgent
  caption, timed on the telegraph.
- Its live inertness rests on its tests ("live and drop-1 content have none of the six"). I took no screens of
  `d2-ui`; drop 2's own gate review should.

### Owner item 56: WORLD-D job 6's first three proofs (`world-d` 71d7585; Iron Valley, Treasure Cove, Windmill Polder)

The owner finds the backdrops AI-like and illogical and wants them beautiful, logical and impressive. SCENE-AUDIT's
inventory is `docs/art-round/scene-logic-audit.md` (`orch-check` 2bea8ca). I judged WORLD-D's proof boards
(`S/world-d/boards/j6p/pairs/`, before = job 5 on 459fd75, after = job 6) and its Lite shots, with my own DPR-2
crops. No captures were needed.

**Verdict: not ready to roll out to the other scenes.** Most logic fixes landed. The replacements still read as
primitives, though, and none of the three scenes is impressive yet. Re-proof these three scenes after the kit fixes
below.

| Scene | Audit item | Status |
|---|---|---|
| Iron Valley | #1 S1, the brick works' blade roof | The logic is fixed (the roof sits square on the hall). The craft is not: the roof is a flat pale-grey lid, with no slate value, courses, eave shadow or ridge lantern |
| Iron Valley | #2 S2, the terraces as huts | Fixed: the rows are continuous, with stacks on the party walls |
| Iron Valley | #3 S2, the viaduct's ends | Fixed: both abutments land on the slopes, and the chapel stands clear |
| Treasure Cove | #1 S1, the pancake islet | **Not fixed**: the pancakes became one flat-topped pale-grey plinth with a vertical front. The bastions are still soft round towers, and the walls sit on it as a second box |
| Treasure Cove | #2 S1, the rope bridge | Fixed (removed). The Jolly Roger and a beached wreck are in |
| Treasure Cove | #3 S2, the bushes on the sea | Fixed (none at phone M or on desktop) |
| Windmill Polder | #1 Lite, the dropped sprites | Fixed: in Lite the gallery mill has its sails and the bridge has a deck |
| Windmill Polder | #2 S2, the knotwilg | **Not fixed**: the left one is now a cloud-pruned tree of a dozen shaded balls (a niwaki, the strongest pad tell of the three scenes, and the biggest shape on the left). The others are still the hand |
| Windmill Polder | #3 S2, the drawbridge | **Half fixed**: High has a beam, a chain and a raised leaf. But the leaf is a pale lattice (a ladder), the beam stays level while the leaf is up, the two posts left and right are the galg seen from the road (the goalpost), and the bridge crosses nothing |
| Windmill Polder | #4 nit, the poplars | Better: 5 trees with gaps and two heights |

**New findings.**
- **S2, desktop:** the new far-right mill stands exactly in front of the distant tower. Its sails hang at 60% of its
  height, with the tower's red top and spire above them, so it reads as a mill with a steeple for a cap
  (`wp_tower.png`).
- **Nit:** the polder's barge has a grey steel hull and a cabin with two portholes and a stove pipe. That reads as a
  face, and as a steam launch in the Gunpowder age (`wp_barge.png`).
- **Nit:** the polder's brown squares on red bases read as sign boards.
- **Nit, outside the audit:** Powder Bay's ground, which both Gunpowder scenes show (WORLD-D's `grounds.py`), is a
  quay of 24 identical pill-shaped stones, with a bollard every third stone and a gap of about 220 px
  (`bands_3.png`).

**Still generator-made** (the kit-level asks, sent to WORLD-D with the fixes):
1. Ball crowns on every tree: the polder's new tree and its horizon bands, the valley's hill trees, and the cove's
   palm fronds (chains of discs). Each species needs its own silhouette: a knotwilg as a brush of rods on a knobbly
   head, a poplar as a column, an elm with gaps and limbs, and a palm with pinnate fronds on a tapering trunk.
2. Roofs and rock in one flat value read as lids and plinths. They need three values plus slate courses, a ridge, a
   gable end and a ridge lantern. The islet needs to be a dark rock with joints, an overhang, a cave and surf, with
   the walls following its edge and arrowhead bastions.
3. The drawbridge in profile: one post, because the galg's two posts overlap in depth, with a seesaw beam and chains
   to a plank deck. It should cross a side channel, with the dike road meeting it, and the beam should tilt when the
   leaf rises.
4. No tangents between the far and near planes.
5. Period objects: the barge as a trekschuit or a praam, and the stolps with pyramid roofs.

**Impressive: no.** On desktop, the upper 55% of all three scenes is still a flat gradient with a sun disc and four
flat cloud cut-outs. The heroes are the same size, and there is no value ladder or side framing. It is still a
thin strip under a big sky. Each scene needs:
- a designed sky: smog and a low sun for Iron Valley, a tall Dutch cumulus sky for the polder, tropical cumulus and
  a squall for the cove;
- the hero 1.5 to 2 times taller and nearer;
- a dark near piece per side that belongs to the place;
- a value ladder from a dark near plane to a light sky.

**Evidence:** `S/review/j10/j6look/`:
- Iron Valley: `iv_*`
- Treasure Cove: `tc_*`
- Windmill Polder: `wp_*`
- Ground strips: `bands_3.png`, `ground/`

#### The Windmill Polder taken to impressive (WORLD-D, iterations 1 to 3b, then the runtime HUD fit)

The coordinator had WORLD-D take the polder alone to excellence first, iterating with me, and only then carry the kit
into the other 23 scenes. My iteration looks are in `S/review/j10/j6look/iter/` (`bin/polder-look.sh`: before-over-after
pairs, the 5-step value posterize, a squint). WORLD-D's boards are in `S/world-d/boards/`.

| Iteration | What changed | Verdict |
|---|---|---|
| 1 (d798d01) | The gallery mill at 1.7x; a value ladder; three cumulus; knotwilgen | A real step, not impressive. **In the real game on phone, the HUD's tug-of-war bar hid the hero's cap and three of its four sails.** The cumulus read as plaster and stood in a row; the willows read as potted yuccas |
| 2 (fb184da) | Painted 2D sky; the hero cut to 99 lu to clear the bar; real knotwilgen; the smock mill's craft (cap, tail, wheel, stage); the molengang; the trekschuit and a towpath drawbridge; the meadows, the stolps, the quay | Logical and beautiful on phone, with nothing generator-made at game scale. Not impressive: the land had no light, the clouds were cauliflowers, and on desktop the hero no longer held the frame |
| 3b (123559a) | Cloud shadows and a sunlit band; one dominant tower, a heavy cloud with a shower; brick under the stage; the bridge's double beam, ballast box and chains, with a moored praam; plus the runtime HUD fit (031eac6, b2f2d7b), so the hero is sized for the desktop again | **Impressive**, on phone (real framing with the HUD, L/M/R) and on desktop. The roll-out may start once the two must-fixes below are in the kit |

**Iteration 3b, the must-fixes before the roll-out:**
1. **The cloud shadows are screen bands.** They slice vertical objects: each far mill carries a dark stripe that
   continues the field band behind it, so the mills read as see-through. The church's upper half sits in a band whose
   edge runs straight across it (`iter/it3b/desk_molengang.png`, `desk_town.png`, `phoneR_molengang.png`).
   - A cloud shadow is a patch on the ground. An object is in it or out of it from its foot to its top.
   - Fix: project the shadows from the sun lamp through a cloud gobo, or mask a 2D overlay per object by its foot.
2. **The runtime fit's one regression, the City Siege.** At 844 x 390 and 812 x 375 the Trojan horse (mid strip,
   scaled) now stands half hidden behind the siege shed (near strip, unscaled), and is smaller than the near tent.
   - Cause: the fit moves mid pieces against near pieces (scale and pan).
   - Fix the Siege, and add a guard: no landmark of a fitted strip may overlap a near piece at the phone's pans.

**The runtime fit across the 24 scenes** (WORLD-D's contact sheets at 844 x 390, 812 x 375 and desktop) is
approved:
- Every skyline now sits under the HUD's bar on phone. Aegean's temple, Iron Valley's stacks, Cosmic's towers and
  planet, the monsoon's rope bridge and temple, and the volcano's plume come out from behind the HUD.
- The desktop is unchanged except three far strips, which shrink a little.
- Side effects for the roll-out:
  - Mid-strip heroes are smaller on phone (Medieval's castle about two thirds, the cove's fort about half, the moor's
    abbey). Size each hero for the desktop, as the polder's is.
  - The Ringed Giant's planet (back strip) still sits under the bar.
  - The Future ground's white pills and the Medieval ground's blue ovals are the same cloned rows that Powder Bay's
    quay had.

**Polder nits:**
- the horizon's streak clouds are pills;
- cloud C's dark belly sits behind the phone HUD's right-hand cluster;
- the freshly cut pollards read as pale whisk brooms at 1x.

**Iteration 4 (world-d 4bd6219, 331b021): both must-fixes verified, and the polder is done.**
- **Shadows.** The cloud shadows are now laid on the ground plan from the strip's position pass. The molengang's mills
  and the church are lit from foot to top, while the field bands behind them stay in shade (`iter/it4/nits_zoom.png`,
  WORLD-D's `boards/wpi4_shadow_*`).
- **City Siege.**
  - The wooden horse now stands in the camp on the mid strip, the same strip as the ram's shed, so the fit cannot
    slide one behind the other.
  - The guard (`backdropFit.test.ts`): tagged landmarks and near pieces (`Stage.mark`, layers.json `marks`), at most
    12% cover, both phone sizes at the left-base, mid-lane and right-base pans. The old Siege is kept as a failing
    case.
  - Only tagged pieces are guarded, so each rolled-out scene needs its tags.
- **The polder's nits are fixed.** The streaks are frayed lenses, cloud C is lighter with its belly under the bar on a
  phone, the far willows are leafy fans, and the cut pollards are bare knobs.
- **The roll-out has started** (Treasure Cove and Iron Valley first). I judge each scene against the polder's bar and
  the audit's S1/S2 list for that scene.

**The roll-out, first two scenes (world-d: Treasure Cove 5358be6 and 28db201, Iron Valley 00103b0): logic fixed, not
yet at the polder's bar.** Both fix the audit's logic items, fit under the HUD and pass the guard. Three of the kit
rules the polder set are not yet applied (crops in `S/review/j10/j6look/roll/`).

- **Treasure Cove.**
  - In: one rock islet with a sea cave and a stair to the gate; the wreck in place of the rope bridge; no bushes over
    the sea; square bastions; the black flag.
  - Style: the islet's broad planar facets and the green pyramid hills read as a low-poly asset pack, foreign to the
    game's soft toon forms. Basalt needs a dense rhythm of narrow columns, overhangs and foam.
  - The rock is mid-grey: the wreck and the near palm are darker than the hero in the posterize.
  - The palms still have bead-chain fronds on an even rod.
  - Bead rows: the round bushes along the waterline, and the fort's eight identical round gun ports.
- **Iron Valley.**
  - In: the audit's three items; a smog canopy that fills the desktop's upper half; the low sun as the light source;
    the mill dark as the hero.
  - Roofs are still one flat value. In the real game on phone, the brick works' roof is a grey box lid.
  - The canopy is not fed: the stacks' smoke does not rise into it.
  - Its banks are four lenses of one shape.
  - The composition is a frieze: everything in one row before the viaduct, and the terraces do not step up the
    valley.
- Asks sent to WORLD-D: put the roof, tree and repeat rules into the kit, and check each scene's posterize, a 1x phone
  crop and its tags before its proof.
