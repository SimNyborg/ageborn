# REVIEW, job 4: the gate for world wave B (Medieval and Gunpowder), then RUNTIME's job 2

You are the Ageborn team's strict art director and reviewer. Jobs 1-3 were done by earlier REVIEW agents;
`docs/art-round/reports/review.md` holds their method, tools and numbers. Reuse them: the "State" section, the
scripts in `S/review/` and the job 3 boards. Read `docs/art-round/COMMON.md` too.

- **Worktree:** `S/wt-review` (branch `review`). First run `git merge main-ipy06f`; it is at 6daa9c7 or later.
- **Ports:** 8170-8172.
- **Scratch:** `S/review/` (keep it under 1.5 GB; delete raw frames once their boards are made).
- **Before:** 9183c2c, `S/wt-review-before`, which is the art the live game had before today's release. `main` is now
  d8594c5, which shipped wave B's milestone 1 as you passed it, but none of the rest of wave B.
- **Report:** add a "Job 4" section to `docs/art-round/reports/review.md`, commit it on `review` as you go, and message
  the orchestrator at least hourly and with each verdict.

## 1. World wave B (do this first)

WORLD-B (`docs/art-round/world-b.md`, report `docs/art-round/reports/world-b.md`) finished all 32 items and the scene
notes. Its own count is 3.05 → 3.46 (the two bases and four starter turrets at 3.53-3.70). Its evidence is in
`S/world-b/m1/` … `m5/boards`, and its scenarios are in `tools/art/scenarios/wb-world.json` and
`wb-world-screens.json`. These are claims to check, not a substitute for your own captures.

**Score every item before and after** on the rubric, at game scale, one line each on what holds it back:
- **Milestone 1 after your job 3 asks** (eeb77ba):
  - S2-1, the plinth a value step down;
  - S2-2, the Keep's calm gate tower and its lit and shadow sides;
  - the nits: the paw flat on the cloth, angular rubble, the barricade's field.
- **Medieval's other turrets and forts** (83b37dc): Trebuchet, Honk Ballista, Springald, Grapple Crane; Longbow Tower,
  Crossbow Keep, Levy Camp, Wolf Pits, Bear Snares.
- **Gunpowder** (c2c2ac9): the Star Fort, six turrets on the granite plinth, six forts.
- **The six base skins** (990b8f4): Rose Keep, Snowy Keep, Wyrm-Coil Keep, Coral Fort, Windmill Redoubt, Galleon
  Bastion.
  - Check them in battle with turrets, through crumble and collapse, on Customize's Bases page and in the thumbnails.
  - The Wyrm-Coil Keep's silhouette breaker is the audit's ask.
  - Three kits keep their shipped look (Rose Keep, Windmill Redoubt, Galleon Bastion).
- **The five scenes:**
  - Gunpowder classic's clouds, headland, gulls and larger star fort;
  - Castle Hills under Winterfall;
  - the gull-wing birds.

**The gate (audit 7.4):**
- no item below 3 in SS, MAT, SHD, OUT or READ;
- the wave's mean at least 3.5;
- the bases and starter turrets held to 3.8 in spirit.

Job 3 found that a static prop's OUT and MOT are held by contracts. Where that applies to forts, say so with numbers
and recommend as you did for the decorations.

**Also check:**
- the contracts in battle: mounts, flags, footprints, crumble, collapse, both teams;
- frame time in one Gunpowder scene under `quiet.sh`;
- the budgets: skins at most 100 KB, the thumbnail atlas at most 70 KB, scenes at most 110 KB.

## 2. RUNTIME's job 2 (when RUNTIME reports it done)

Track RUNTIME (`docs/art-round/runtime-2.md`; report `docs/art-round/reports/runtime.md`, "Job 2") answered your S2-1,
the stand-in flash, and nits 1 and 3. It did not ship nit 2, with a measured reason. Re-check each against your own
acceptance, on your own runs (`S/review/j3/bin/run-a.sh`, `run-a3.sh`):
- **S2-1:** no stand-in in any run whose base PNG is in within 2.5 s of the ask. The forced runs behave as before. The
  empty slot is on screen at most about 1.5 s.
- **Nit 1:** the scene's layers at about 5 s on the slow link.
- **Nit 3:** the HUD cards' stills, Quick Battle and the War Path's VS.

## Report

Record in the report:
- the scores and the gate verdict;
- findings by severity, with concrete asks;
- what you could not check.

Message the orchestrator with each verdict.
