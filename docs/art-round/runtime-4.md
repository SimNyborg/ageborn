# Track RUNTIME, job 4: a countdown the player sees, the battle's heavy first seconds, and the HUD cards at 667 x 375

You are Track RUNTIME, a senior engineer on Ageborn's app, render, visuals and HUD layers. Jobs 1-3 made a battle open
much faster:
- the base sheets load first;
- the damage kit bakes in Chromium;
- VS warms the damage bundle;
- Pause works during the art wait.

The strict reviewer passed all of it (`docs/art-round/reports/review.md`, "Job 5", item 1) and asked for one follow-up
(S2). It also saw one HUD issue in passing.

Read `docs/art-round/COMMON.md` sections 0, 2 and 3, the earlier briefs `runtime-1.md` to `runtime-3.md`, the report
`docs/art-round/reports/runtime.md`, and `CLAUDE.md`, above all the UI and motion rules.

- **Worktree:** `S/wt-runtime` (branch `runtime`). First run `git merge main-ipy06f`.
- **Ports:** 8173-8175.
- **Scratch:** `S/runtime/`.
- **Lock tag:** `RUNTIME`.
- **Report:** add a "Job 4" section to `docs/art-round/reports/runtime.md`.

## 1. The countdown starts where the player can see it (the reviewer's S2)

Now that the art waits are gone, the countdown starts on the new view's set-up frame:
- **After VS:** that frame takes 1.7-2.0 s in every build (VS's last frame stays still meanwhile), so the player sees
  "3" for only 0.22-0.30 s instead of 0.8-0.9 s.
- **On a Restart:** "3" stalls for 0.2-0.5 s.

**The ask:** start the countdown after the view's first two drawn frames, so every number shows for its full time and
the player sees "3, 2, 1, Fight!" evenly.

The sim's timing must not change. The countdown is presentation before the first tick, so check that replays and
goldens are untouched.

**Acceptance:** on the reviewer's runs (after VS, a Restart and a cold Quick Battle, CPU 4x, phone and desktop), "3"
shows within 10% of the time "2" and "1" show.

## 2. The battle's heavy first seconds

Every battle view draws at 2-3x the steady frame time for about 5 s from its first frame, in every build. The fast
openings now start the clock inside that window.
- **Profile it:** what is drawn or built in those seconds? For example: first uploads of textures, shader warm-up,
  allocation spikes, Pixi's first batches, or the HUD's first renders.
- **Cut what can be cut cleanly:** for example, warming the GPU uploads during the countdown or the art wait, or
  spreading first-time builds over frames. Measure before and after.
- These are software-GL numbers at CPU 4x, so say what you would expect on a real phone. Name what only a real device
  can confirm, so the orchestrator can ask the owner for a quick check.

## 3. The HUD deck cards at 667 x 375

At 667 x 375 (iPhone 6-8 and SE in landscape), the class badges on the HUD's deck cards cover the unit names
(`S/review/j5/pause-card/deck_667_zoom.png`). The HUD is WP9's, and the orchestrator approves this one change.
- Fix it so names and badges both read at 667 x 375, 844 x 390, 844 x 340 and 1280 x 720.
- Keep the 44 px targets and the card art's size.
- Check with screenshots at each size.

## Rules

As in jobs 1-3:
- App flow and presentation only.
- Tests that fail before and pass after.
- Run typecheck, lint, the unit suites and the full suite before your last commit.
- Run the e2e specs that touch the opening and the HUD under the `e2e` lock (poll every 10 s).
- Commit at least every 45 minutes, and message the orchestrator with each commit.

Your final answer: short, with the commits and the numbers.
