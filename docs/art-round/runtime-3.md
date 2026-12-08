# Track RUNTIME, job 3: Pause during the art wait, and a fast Restart

You are Track RUNTIME, a senior engineer on Ageborn's app, render and visuals layers. Jobs 1 and 2 changed how a
battle's opening art loads: the base sheets go first, and the decks' unit sheets wait behind a gate. Read
`docs/art-round/runtime-1.md`, `runtime-2.md`, the report `docs/art-round/reports/runtime.md` and
`docs/art-round/COMMON.md` sections 0, 2 and 3. Then read `CLAUDE.md`, above all the UI rules: immediate feedback on
every tap, one obvious action, large targets.

- **Worktree:** `S/wt-runtime` (branch `runtime`). First run `git merge main-ipy06f`.
- **Ports:** 8173-8175.
- **Scratch:** `S/runtime/`.
- **Lock tag:** `RUNTIME`.
- **Report:** add a "Job 3" section to `docs/art-round/reports/runtime.md`.

## The finding

`tests/e2e/boot.spec.ts`, "the Quick Battle dev route", fails 4 of 4 on this machine under load. It passed in job 1's
run at d8739c2 and passes in CI. The sequence:
1. After Restart, the test taps Pause 0.9 s later.
2. The restarted battle still waits about 2 s for its decks' unit sheets, because the opening gate now holds them
   behind the bases.
3. `BattleSessionImpl.pause()` (`src/app/session.ts`) ignores a session that is not `running`, so the tap does
   nothing and `quit` never shows.

For a player this is a dead button. Through the whole art wait the HUD shows Pause, and a tap does nothing. On a slow
link that wait can last up to 15 s, and it existed before jobs 1-2 too.

## What to do

1. **Pause works during the art wait (offline matches).**
   - A player's Pause in the `ready` status opens the pause menu at once (Resume, Restart, Settings, Quit), and the
     battle starts paused when its art is in.
   - Resume during the wait closes the menu, and the battle starts as soon as the art is in.
   - Quit and Restart work from that menu as they do from a running battle.
   - A live (Ranked) match keeps its rule: Pause asks for the menu and never stops the clock. Check what that means
     before the match runs, and keep the opponent's rules intact.
   - Keep the session's state machine clean: a pending pause flag the start honours, or another design you can prove
     with tests.
   - Write unit tests (session, HUD, pause menu) that fail before and pass after.
2. **A fast Restart.** Find out why a Restart waits about 2 s for decks' sheets that the previous battle had already
   loaded.
   - Likely causes: the hold re-gates sheets that are resident or in the HTTP cache, or the sheets were released at
     the battle's end.
   - Fix it if you can do so cleanly and inside the memory budget: a Restart of the same match should open about as
     fast as before job 1.
   - Measure Restart on this machine before and after, with CPU 4x, phone and desktop.
3. **The boot test.** It should pass because the flow is right, not because it waits. With item 1 done, the test's
   Pause right after Restart works. Run `boot.spec`, `flows.spec`, `modes.spec`, `live.spec`, `onboarding.spec` and
   `memory.spec` in Chromium under the `e2e` lock, with `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`. Run any spec
   that touches pause or restart in WebKit too, if you can.

## Rules

As in jobs 1-2:
- Presentation and app flow only: no sim, AI, content or save change. Replays and timing stay unchanged.
- Run typecheck, lint, the unit suites and the full suite before your last commit.
- Commit at least every 45 minutes, and message the orchestrator with each commit.

Your final answer: short, with the commits and the numbers.
