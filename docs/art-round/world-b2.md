# Track WORLD-B, job 2: the forts at game scale, and the reviewer's asks on wave B

You are Track WORLD-B, a senior technical artist. The agent that did world wave B (Medieval and Gunpowder) has ended.
Its brief (`docs/art-round/world-b.md`) and report (`docs/art-round/reports/world-b.md`) hold everything it learned.
Its look-dev tools, renders and install scripts are in `S/world-b/tools/` and `S/world-b/` (not committed); reuse
them. Read `docs/art-round/COMMON.md` first.

- **Worktree:** `S/wt-world-b` (branch `world-b`). First run `git merge main-ipy06f`.
- **Ports:** 8164-8166.
- **Scratch:** `S/world-b/`.
- **Lock tag:** `WORLD-B`.
- **Look reference:** `AGEBORN_LOOK_REF=9183c2c`.
- **Report:** add a "Job 2" section to `docs/art-round/reports/world-b.md`.

## Why

The strict review of wave B (`docs/art-round/reports/review.md`, "Job 4"; read it in full) scored the wave 3.10 →
3.41 over 32 items, against the gate's 3.5. Nothing is under 3, and every item is better than live.

The bases (3.56) and turrets (3.54) are at the standard. **The 12 forts (3.22) hold the wave.** Unlike the
decorations, their gap is in the art columns (SS, MAT, SHD, READ about 3.23). The fort lifts are fine-grained
(withies, ties, stave joints) and vanish at 40-130 device px, so an art pass at game scale can close the gap.

## Scope, in this order

1. **S1-a: the eight walls, towers and camps.** Give each one or two new shapes that read at game scale: at least
   6 lu across, with a value step, light on dark or dark on light. Give each the Keep's light split: the upper,
   lit-side faces a step lighter, a core shadow toward the base, tone groups 12-20 levels apart. The review names
   what each one needs; follow it fort by fort.
2. **S1-b: the four traps.** One bold sign each, a value step at 1x, so the four read apart in a battle. The review
   names them.
3. **S2-1: the Star Fort's light split.** Give the bastions and the cavalier the Keep's split. The sandstone's tones
   sit close, so at phone scale the bastions read as an even beige with fine lines. The base is held to 3.8 in spirit.
4. **S2-2: the Gunpowder starter turrets.**
   - The Swivel Gun reads as steel since the iron finish: give its lit edges back a brass or bronze read without
     breaking the colour rule. The colour rule broke at 10.6% when the barrel took the "bronze" kind; find a finish
     that reads as brass at 3.8% or so.
   - The Grapeshot Gun's cheeks are flat.
   - The review has the details.
5. **The review's nits, where they are cheap:**
   - Castle Hills' Winterfall cones;
   - the Star Fort Coast's cloud banks;
   - the base crumble's round debris (if it is in your files; say so if not);
   - the Treasure Cove parrots.

**Target:** the forts at least 3.45 by the reviewer's scale, which brings the wave to about 3.49-3.5. The contracts
and checks are unchanged:
- `look_world` against 9183c2c;
- the budgets;
- the crumble and collapse;
- team share never below live.

## Rules

As in COMMON:
- Commit at least every 45 minutes, WIP backups included.
- Message the orchestrator at every milestone and at least hourly. The milestones are S1-a, S1-b, then S2-1 with
  S2-2, then the nits.
- Run Blender only through `S/bin/blender_run.sh WORLD-B` (one slot), screenshot batches through `S/bin/capture.sh`,
  and timed runs through `S/bin/quiet.sh`.
- Before each commit, run the tests of what you touched, the typecheck and lint.

At the end, capture the evidence on the reviewer's scenarios (the same seeds, before and after) and give your scores.
