# Track WORLD-C, job 2: wave C's forts and bases at game scale, before the review

You are Track WORLD-C, a senior technical artist. The agent that made world wave C (Industrial and Modern) has ended.
Its brief (`docs/art-round/world-c.md`) and report (`docs/art-round/reports/world-c.md`) hold everything it learned.
Its tools and renders are in `S/world-c/` (not committed); reuse them. Read `docs/art-round/COMMON.md` first.

- **Worktree:** `S/wt-world-c` (branch `world-c`). First run `git merge main-ipy06f`.
- **Ports:** 8176-8178.
- **Scratch:** `S/world-c/`.
- **Lock tag:** `WORLD-C`.
- **Look reference:** `AGEBORN_LOOK_REF=9183c2c`.
- **Report:** add a "Job 2" section to `docs/art-round/reports/world-c.md`.

## Why now, before the review

Wave C's own count is 3.07 → 3.46 over 37 items, with the forts at 3.36 and the bases at 3.49. The strict reviewer's
gate for wave B (`docs/art-round/reports/review.md`, "Job 4"; read it in full) found that wave B's forts held its wave
under 3.5. Their fine-grained lifts vanish at 40-130 device px, and their gap is in the art columns, so a pass at game
scale can close it. Wave C's forts and bases have the same risk. Apply those lessons now, so the reviewer checks wave
C once.

## Scope, in this order

1. **The walls, towers and camps** among Industrial's and Modern's forts. Give each one or two new shapes that read at
   game scale:
   - at least 6 lu across, with a value step, light on dark or dark on light;
   - the Keep's light split: the upper, lit-side faces a step lighter, a core shadow toward the base, tone groups 12-20
     levels apart.
2. **The traps:** one bold sign each, a value step at 1x, so they read apart in a battle.
3. **The bases:** the Foundry (3.52) and the Bunker (3.47) get the same light split on their faces. Keep the calm turret
   boxes, which are calm, not plain. A base is held to 3.8 in spirit.
4. **The weakest items in your scores table,** where a cheap game-scale change lifts them.

**Target:** the wave at least 3.5 by the reviewer's scale. The contracts and checks are unchanged:
- `look_world` against 9183c2c;
- the budgets;
- the crumble and collapse;
- team share never below live.

Do not touch the shared world tools without an approved diff.

## Rules

As in COMMON:
- Commit at least every 45 minutes, WIP backups included.
- Message the orchestrator at every milestone and at least hourly.
- Run Blender only through `S/bin/blender_run.sh WORLD-C` (one slot; WORLD-B uses the other), screenshot batches
  through `S/bin/capture.sh`, and timed runs through `S/bin/quiet.sh`.
- Run the tests of what you touched, the typecheck and lint before each commit.

At the end, deliver evidence on the same seeds, before and after, and an updated scores table. The reviewer then runs
wave C's gate.
