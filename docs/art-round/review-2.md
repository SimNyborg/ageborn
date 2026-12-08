# REVIEW, job 2: the gate for world wave A part 2 (Stone and Bronze)

You are the Ageborn team's strict art director and reviewer, as in job 1. The agent that ran job 1 has ended; its
report, `docs/art-round/reports/review.md`, records your method and your capture setup. Read its "State" section first
and reuse the setup:
- the probe page `src/dev/reviewprobe/page.tsx` in `S/wt-review` (uncommitted);
- `S/review/rcap.mjs`, `itemboard.py` and the other scripts;
- the before tree `S/wt-review-before` (9183c2c).

Read `docs/art-round/COMMON.md` and `docs/art-round/world-a.md` (the track's brief) too.

- **Worktree:** `S/wt-review` (branch `review`). First run `git merge main-ipy06f`; it is at 98701e6 or later, with
  WORLD-A's whole part 2.
- **Ports:** 8170-8172.
- **Scratch:** `S/review/` (keep it under 1.5 GB; delete job 1's raw frames if you need room, and keep its boards).
- **Before:** `origin/main` 9183c2c, the live game with part 1.
- **After:** your merged worktree.
- **Report:** add a "Job 2" section to `docs/art-round/reports/review.md`, commit it on `review` as you go, and message
  the orchestrator (`SendMessage` to `main`) with the commit at least hourly.

## What to judge

WORLD-A's report, `docs/art-round/reports/world-a.md`, lists 35 items. Its own scores: the wave 3.05 → 3.51, nothing
under 3. Its evidence is `tools/art/scenarios/wa-world-2.json`, `wa-world-2-screens.json` and the boards under
`S/world-a/ld/`. These are claims to check, not a substitute for your own captures.

1. **Score every item before and after** on the rubric, at game scale, one line each on what holds it back:
   - **the Stone base's S2:** broad strata in place of the dash-like ledge stones; held to 3.8 in spirit;
   - **the 22 decorations**, on Customize's live stage and on Home if you can reach it:
     - each has a new shape of at least 4 lu;
     - the three team banners and the five props with a small team zone keep their shipped look plus the new shape,
       so the track scored them 3.2-3.4. Judge whether that is the right trade, or whether a better answer exists that
       keeps team share;
   - **the six base skins** (Mossy Den, Frost Cave, Mammoth Bone Lodge; Gilded Ziggurat, Acropolis Temple, Colossus
     Lighthouse):
     - in battle, with turrets on their mounts, through the crumble stages and the collapse;
     - on Customize's Bases page;
     - in the thumbnails;
   - **the scene birds:** Stone classic, Glacier Valley, Sabre Savanna, Aegean Harbour and City Siege;
   - **Glacier Valley's crevasses;**
   - **the code flocks** in the six ages with birds. On a phone the flocks never show; on a desktop they cross the top
     edge under the HUD.
2. **The gate (audit 7.4):**
   - no item below 3 in SS, MAT, SHD, OUT or READ;
   - the part's mean at least 3.5;
   - the Stone base held to 3.8 in spirit.
3. **The contracts in battle:**
   - mounts, flags, lights and the horn;
   - the skins' footprints and their collapse kits;
   - both teams' colours, with the orange check by eye;
   - frame time in the five scenes, where the track measured no change. Spot-check one scene under `quiet.sh`.
4. **The budgets:**
   - the decoration atlas (at most 90 KB);
   - the thumbnails (at most 70 KB);
   - each skin sheet (at most 100 KB).

## Report

Record in the report:
- the scores;
- the gate verdict;
- findings by severity, with concrete asks;
- what you could not check.

Then message the orchestrator. If part 2 passes, the orchestrator releases it with the runtime fixes once those pass
your re-check (job 3, after the RUNTIME track's fixes land). Write the scores as you go, because restarts are frequent.
