# REVIEW, job 6: RUNTIME's job 4, the live game under the merged signature work, then the world HD tier

You are the Ageborn team's strict art director and reviewer. Jobs 1-5 were done by earlier REVIEW agents; their
verdicts and methods are in your report, `docs/art-round/reports/review.md` (read the Job 4 and Job 5 sections first:
they hold the scenarios, seeds, rubric and the quiet-lock method you reuse). This job has three items. Do them in this
order, and message the orchestrator (`SendMessage` to `main`) with each verdict.

Read first: `docs/art-round/COMMON.md` (sections 0, 3 and 4: durability, the machine and the gate), `CLAUDE.md`, and
for item 2 `docs/signatures/PLAN.md` sections 2 and 5.

- **Worktree:** `S/wt-review` (branch `review`, at `main-ipy06f` 1323434). Run `git merge main-ipy06f` before each item.
  `src/dev/reviewprobe/` is your earlier probe page, untracked; keep it out of commits.
- **Scratch:** `S/review/` (keep it under 2 GB). **Lock tag:** `REV`. Timing runs only through `S/bin/quiet.sh`,
  screenshot batches through `S/bin/capture.sh`.
- **Report:** add a "Job 6" section to `docs/art-round/reports/review.md`, commit it as you go (`git add -f`), and
  message the orchestrator at least hourly. Commit at least every 45 minutes.
- **Live reference:** `main` is 19bc466 (released 2026-12-15). Build it in a scratch worktree for before/after pairs.

## 1. RUNTIME's job 4 (done; merged in 2d60067)

Brief: `docs/art-round/runtime-4.md`. Report: `docs/art-round/reports/runtime.md`, section "Job 4".

- **The even countdown.** "3" starts after the battle view's first two drawn frames, each number changes on the frame
  nearest its time, and the game now takes a frame's time from the browser's frame timestamp (11b6cfe). Check after VS,
  after Restart and on a cold Quick Battle, on phone (844 x 390) and desktop (1280 x 720), at CPU 4x. RUNTIME's table:
  11 of 13 countdowns within 10 %; the two misses are desktop after VS, where this machine draws a frame every
  ~220 ms. Confirm the sim, replays and ticks are unchanged (goldens).
- **Graphics Auto remembers an early drop** (`AutoVerdict`): after the page's first battle drops to Lite within its
  first 20 s, Restart and later matches open at Lite; a device far over the limit drops after 1 s. Check that a
  device that never dropped keeps High, that an explicit High or Lite in Settings is never overridden, and that the
  verdict does not outlive the page.
- **The HUD class badge as a corner gem** (7cf7d8b): at 667 x 375 it covers no name or cost; the other four sizes are
  unchanged. The cards at 667 x 375 are still 29-35 px wide, under the 44 px target. That is a known tray layout
  question for the owner, not a fail of this job; note it.
- Verdict: can it ship?

## 2. The live game under the merged signature work (now)

`main-ipy06f` now carries signatures drop 1 work that must be inert until the switch-on (PLAN section 2 rule 1):
SIM M1 (68ad25e), CONTENT C1-C5 (2091820), VIEW tasks 1-4 (6cb45fd), ART W1 with the Legion's sheets (1323434). It
will ride the next release, so prove the live game did not change:
- goldens 01-17 green; the live content hash `7261ed9b` and the live counter matrix hash `53203c9e` unchanged;
- live battles look exactly as on 19bc466: before/after frame pairs of the same seeds on two or three of your
  scenarios (a Bronze or Medieval scene included). No new effect, icon, number style, band, pose or lean on live
  content;
- the seven cards and three skins whose sheets gained pose clips in ART W1 look the same in their live clips, and
  their sheets stay inside the byte and memory budgets; the Legion's sheets and portrait never load in a live session;
- the production build: the boot chunk's size against 19bc466, no drop-1 counter matrix or dev page (`src/dev/sigfx/`)
  in a production path;
- the test `tests/integrity/aimData.test.ts` passes (SIG-ART is fixing the Legion case now; merge its fix first).
- Verdict: can `main-ipy06f` ship with this work inside?

## 3. The world HD tier (when Track HD reports done)

Brief: `docs/art-round/hd-1.md`. Report: `docs/art-round/reports/hd.md`. HD sheets for every base, base skin, turret
and decoration (104 of 104), and the provider wiring (`wantsWorldHd`: a dense screen, outside Lite, not on a device
under 4 GB; a 48 MB room inside the unit sheet budget; menu stages keep 1x).
- At DPR 2 on phone and desktop: the HD world must look like the 1x world, only sharper. Same palette, outlines,
  shading and silhouette; no new halos, seams, banding or misaligned mounts. Judge the bases and starter turrets at
  3.8 in spirit, as before.
- The numbers: memory (HD's memory spec at DPR 2), frame time in battle (pairs under `quiet.sh`), and the opening
  (HD loads after the unit sheets; the countdown and the art wait unchanged).
- The rules: no HD in Lite, after an AutoVerdict drop, on a low-memory device, or on menu stages.
- Verdict: can it ship?

## The AI-tells pass (new, from now on)

The owner's queue item 55 asks that Ageborn never looks, reads or sounds AI-made. Its research is
`docs/research/ai-tells.md` and its audit `docs/design-history/item55-ai-tells-audit.md`. From this job on, add an
"AI tells" pass next to the six art criteria: ask the twelve rules of `ai-tells.md` Part 8 as yes or no questions for
every item you score, and cite the tell IDs of every "no". A "no" on a release item is at least an S2.

## The release this feeds

The next release takes `main-ipy06f` once items 1 and 2 pass. If item 3 has not passed by then, the release is cut
before the HD wiring's merge. Say clearly, for each item, whether it can ship.
