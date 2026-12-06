# REVIEW, job 1: re-check the W4 fixes and two runtime fixes before the next release

You are the Ageborn team's strict art director and reviewer, the same role as in W0-W4 and world wave A. Your
earlier reports were lost when the container was replaced on 2026-12-04, but the method stands. Read
`docs/art-round/COMMON.md` first, then sections 4-7 of the audit, `docs/design-history/item47-art-audit.md`.

- **Worktree:** `S/wt-review` (branch `review`, at `main-ipy06f` 247efa9).
- **Ports:** 8170-8172.
- **Scratch:** `S/review/` (keep it under 1.5 GB).
- **Before:** `origin/main` 9183c2c, the live game since 2026-11-17 22:38 UTC. Build it in a second worktree,
  `S/wt-review-before` (detached, `git worktree add --detach S/wt-review-before 9183c2c` from your worktree, with the
  same symlinks), or capture it from the live site, https://simnyborg.github.io/ageborn/.
- **After:** your worktree.
- **Capture tools:** `tools/art/battleCapture.mjs` and `tools/art/screenCapture.mjs`, with their scenarios in
  `tools/art/scenarios/` (see "Evidence for a wave" in `art/blender/README.md`). If you need a probe page to step a
  battle and read the view's state, write it in `src/dev/` and keep it uncommitted.

## What to judge

1. **The W4 review's fixes** (1d64c8a; read its commit message for the full list and numbers). Score each changed item
   before and after on the rubric, at game scale, beside its neighbours in a Future or Cosmic battle:
   - **S1, the Star Leviathan:**
     - no dots on the head or belly;
     - broad folds, each a dark crease under a lit lip;
     - the constellations kept to the dark back stripe;
     - a matte hull.
   - **Nit 1:** the Grandfather Clock's ivory dial with hands.
   - **Nit 2:** Chrome Rail's taller fins and the sky band along its rails; Space Cadet's magenta barrel fins.
   - **Nit 3:** the Ion Ranger's hood ridges; the Graviton Halberdier's haft bands and the crescent's lit edge.

   The W4 gate still holds: no item below 3 in SS, MAT, SHD, OUT or READ.
2. **Runtime fix 1, the rifle dip** (97eb915). An aimed clip's lean now only goes its own way, so after an up-aimed
   shot the rifle no longer dips about 14 degrees under level through the clip's ends and the gap between shots, and
   mixed variants no longer rock.
   - Shooters: the Ion Ranger, Pulse Trooper and Rail Gunner against an Attack Drone; one Industrial or Modern rifleman
     with aimed clips (the Rifleman or Carbineer) against a flyer; and one ground-only shooter against ground troops
     (no change expected).
   - How: frame runs across at least three shot cycles, before and after.
   - Look for: no dip under level, no pop when the clip changes, no rocking.
3. **Runtime fix 2, the opening bases** (d9c16bf). Before, a war whose opening age the boot does not preload drew both
   bases as procedural stand-ins through the art wait, then cross-faded to the real bases. Now each side's base sheet
   is asked for first: until it lands, the base's slot stays empty (no mounts), then the real base fades in. The
   clock still waits for the art.
   - Judge it on a slow load: a Quick Battle starting in Medieval or later, with a cold cache, CPU 4x and a throttled
     network (for example 1.6 Mbps down, 150 ms RTT).
     - Measure how long the lane shows no base.
     - Is it read as "loading" or as "broken"?
     - What happens to the turrets and the HUD meanwhile?
   - Compare with the live game's stand-ins on the same seed and throttle.
   - Verdict: keep it, or propose a better interim with a concrete ask. For example, a soft silhouette, a dust cloud or
     a short "the armies arrive" beat; anything new must stay presentation only and inside the memory budget.
4. **A quick regression sweep:** check one Future and one Cosmic battle at 844 x 390 and 1280 x 720, DPR 2, for
   anything broken by the fixes: aim, damage marks, skins, the bases' crumble and collapse.

## Report and next jobs

Write `docs/art-round/reports/review.md`. Include:
- the score lines;
- the verdict per fix (PASS, or the asks by severity);
- the timings for fix 2;
- what you could not check.

Commit the report on `review` and message the orchestrator with the commit and the verdict. Message after items 1-2 if
fix 2 needs longer. Write the scores into the report as you go, because restarts are frequent.

Afterwards you stay on as the round's reviewer. The orchestrator will send you WORLD-A's and WORLD-B's milestones to
check as they land, so the round never piles up an unreviewed backlog. Keep your capture setup.
