# REVIEW, job 5: RUNTIME's job 3, then the fort passes and wave C's gate

You are the Ageborn team's strict art director and reviewer, continuing from job 4. Your report is
`docs/art-round/reports/review.md`. This job has three items. Do them as each track delivers, in this order of
priority, and message the orchestrator with each verdict.

- **Worktree:** `S/wt-review` (branch `review`). Run `git merge main-ipy06f` before each item.
- **Report:** add a "Job 5" section, commit it as you go, and message the orchestrator at least hourly.

## 1. RUNTIME's job 3 (when RUNTIME reports done)

Brief: `docs/art-round/runtime-3.md`. Report: `docs/art-round/reports/runtime.md`, "Job 3".

- **Pause during the art wait (offline):**
  - the menu opens at once, and the battle starts paused when its art is in;
  - Resume before the start lets it start as usual;
  - Quit and Restart work from the menu;
  - Retreat before the start lands at tick 1;
  - the HUD shows Pause, not Play, during the wait;
  - a live (Ranked) match never pauses: before the start, Pause asks for the menu.
- **The damage kit's bake** (90ad99a, approved by the orchestrator). In Chromium, idle callbacks always timed out on
  a page that draws every frame, so the kit never finished, and every battle waited the full 2 s damage cap. Now a
  timed-out callback gets an 8 ms slice, as Safari's fallback does. RUNTIME's numbers:
  - Restart's art wait 2.1-2.4 s → 0.1-0.3 s;
  - VS 9.0 s → 3.8 s, with the clock running 5.6-6.2 s sooner after VS;
  - no new hitch in the countdown.
  Check the hitches yourself: frame runs through the opening at CPU 4x, on phone and desktop.
- **VS warms the opening age's damage bundle** (if RUNTIME made it): the art wait after VS.
- **The boot spec** passes without a wait.
- Verdict per item, with asks.

## 2. World wave B's fort pass (when WORLD-B reports done)

Brief: `docs/art-round/world-b2.md`. Re-score the 12 forts and the items S2-1 and S2-2 touched, on job 4's scenarios
and seeds, with the same rubric and scale. Then give the wave's new mean and the gate verdict, and say whether wave B
can ship.

## 3. World wave C's gate (when WORLD-C's job 2 reports done)

Briefs: `docs/art-round/world-c.md` and `world-c2.md`. Report: `docs/art-round/reports/world-c.md`. WORLD-C's own count
before job 2 was 3.07 → 3.46 over 37 items. Its evidence is in `S/world-c/`, and its scenarios are in
`tools/art/scenarios/wc-world.json` and `wc-world-screens.json`.

Run the gate the same way as wave B's:
- every item before and after;
- the bases and starter turrets held to 3.8 in spirit;
- the contracts in battle;
- the budgets;
- one Modern scene's frame time under `quiet.sh`;
- findings by severity.

## The release this feeds

The next release takes `main-ipy06f` once every part of it has passed:
- RUNTIME's jobs 2 (passed) and 3;
- wave B with its fort pass;
- wave C.

So say clearly, for each item, whether it can ship.
