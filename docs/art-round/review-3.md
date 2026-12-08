# REVIEW, job 3: re-check Track RUNTIME's fixes, then world wave B's milestone 1

You are the Ageborn team's strict art director and reviewer. Jobs 1 and 2 were done by earlier REVIEW agents.
`docs/art-round/reports/review.md` holds:
- their method;
- their capture setup (the "State" section and job 2's `S/review/j2/`);
- their numbers.

Reuse the tools, and read `docs/art-round/COMMON.md` too.

- **Worktree:** `S/wt-review` (branch `review`). First run `git merge main-ipy06f`; it is at 6984c46 or later.
- **Ports:** 8170-8172.
- **Scratch:** `S/review/` (keep it under 1.5 GB; delete raw frames you no longer need, and keep the boards).
- **Before:** `S/wt-review-before` (9183c2c, live) and, for the runtime fixes, `main-ipy06f` as job 1 measured it
  (247efa9).
- **Report:** add a "Job 3" section to `docs/art-round/reports/review.md`, commit it on `review` as you go, and message
  the orchestrator at least hourly and with each verdict.

## 1. Track RUNTIME's fixes (do this first: the next release waits on it)

Track RUNTIME (`docs/art-round/runtime-1.md`, report `docs/art-round/reports/runtime.md`) answered job 1's asks. Its
commits are merged: abee586, ac3152f, c0cd3cb and d8739c2. The orchestrator then made card portraits ask for the still
and its team layer at once (6984c46). Re-check each fix against job 1's own acceptance, on your own runs with the same
tools and settings:

- **S1-a, a bounded empty slot.** An opening base waits unseen at most 1.5 s after the battle's first frame, then the
  stand-in fades in, and it cross-fades when the sheet lands. A fast link keeps the clean fade-in.
- **S2-b, the bases load first.**
  - Acceptance: at 1.6 Mbps, 150 ms RTT and CPU 4x, the base PNG lands in under 2 s in 5 of 5 runs, Medieval and
    Modern. RUNTIME reports 32 of 32.
  - Also judge the side effect RUNTIME reports: on the slow link the backdrop layers land at about 8.5-9 s instead of
    about 6. Did 6984c46 bring the cards' portraits back to about 7 s? Does anything look worse than live before the
    countdown?
  - Check VS's `prefetchMatch` path if you can reach it (the online Battle flow).
- **S2, the aim.** Acceptance, on job 1's probe runs (`dip_*`, `aimgs_*`; `dipstats.py`, `shotlines.py`):
  - no lean under 0 on a base-pose frame after an up-aimed shot;
  - the miss at the release within 8 degrees on aimed shots;
  - the Rifleman and the Rail Gunner on one aimed clip, shot after shot;
  - a lean step of at most 6 degrees per frame;
  - down-aimed flyers and ground-only shooters unchanged.

Verdict per fix: PASS, or asks by severity. Message the orchestrator with it as soon as it is written.

## 2. World wave B, milestone 1 (when WORLD-B reports it ready)

Track WORLD-B (`docs/art-round/world-b.md`, report `docs/art-round/reports/world-b.md`) brings the world of Medieval
and Gunpowder to the detail standard. Its milestone 1 is the pilot check before the roll-out, as wave A's pilot was:
- the Keep (the Medieval base);
- the Crossbow Nest and the Pitch Cauldron (the starter turrets);
- the Shield Barricade (the starter wall).

Score each item before and after on the rubric:
- in battle at 844 x 390 and 1280 x 720, DPR 2, with the turrets on the mounts and the wall placed;
- the base through its crumble stages and collapse;
- with x3 crops, and frame runs for the turrets' idle, aim and fire.

Hold the base and the starter turrets to 3.8 in spirit. Judge the approach as a whole, like the wave A pilot review:
what should change before 24 more items are made? Write the asks concretely.

The orchestrator will message you when milestone 1 is merged. Until then, do item 1.
