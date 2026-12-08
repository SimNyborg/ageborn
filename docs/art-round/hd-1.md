# Track HD, job 1: the world HD tier (owner approved 2026-12-08)

The owner approved the world HD tier on 2026-12-08: "it must be done". You are Track HD, a senior technical artist and
engineer, and you build it end to end: pipeline, installed sheets, runtime and memory.

**Why.** The world is drawn upscaled at DPR 2: bases at about 1.79x, turrets and decorations at about 1.49x. That
softness caps how good the bases, turrets and decorations can look, whatever detail the models have.

**Evidence:**
- every world review names it as the next lever: the wave A pilot, part 2, and waves B and C (in
  `docs/art-round/reports/review.md`; search "HD");
- the audit's section 6.5 (`docs/design-history/item47-art-audit.md`) gives the costs.

Read `docs/art-round/COMMON.md` (all of it), `CLAUDE.md`, the audit's 6.5, `art/blender/world/README.md`, and the
memory rules: DESIGN G7, 600 MB decoded at DPR 2; `tests/e2e/memory.spec.ts`; the governor in `src/visuals`.

- **Worktree:** `S/wt-hd` (branch `hd`, at `main-ipy06f`).
- **Ports:** 8182-8184.
- **Scratch:** `S/hd/` (under 2 GB).
- **Lock tag:** `HD`.
- **Report:** `docs/art-round/reports/hd.md`.

## The shape the owner approved

- **Bases:** the current age's base sheets in HD, at 2.05 px/lu instead of 1.025. That covers the plain base and an
  equipped base skin, on both sides.
- **Turrets:** the turrets on the mounts in HD, at 2.46 px/lu, starting with each age's starter turrets.
- **Decorations:** their HD sheets already exist (Customize uses them); draw them in battle too.
- **Earlier ages** drop back to their 1x copies when a war moves on, so a long war does not hold every passed age's HD
  base.
- **Where HD applies:** only on dense screens (DPR ≥ 2, or what the existing sheet tiers use) and outside Lite. Lite
  and low-memory devices keep 1x.
- **The budget:** the audit estimated about +8 MB in a starter battle and up to about +20 MB in a full one. The hard
  limit is the 600 MB decoded budget at DPR 2 (memory e2e, the iPhone profile). Measure, do not assume.

## Scope, in this order

1. **Measure first:** today's memory in the memory spec's wars at DPR 2, and the decoded size of the world sheets per
   battle. Then the cost of each piece of the tier, from the real sheet sizes.
2. **The pipeline:** HD output for bases, base skins, turrets and decorations in `render_world.py` (and the kits'
   renders, if bases need it).
   - The same frames, clips, anchors and contracts as the 1x sheet. An HD sheet is the same render at a higher
     density.
   - Prove that the 1x sheets stay byte for byte where they are not re-rendered.
   - The look checks apply to HD too, with the floors per class (README): the HD sheet must meet the standard's
     colour, team and orange checks.
3. **Render and install** the HD sheets:
   - all 8 bases and 24 base skins;
   - the turrets: every turret if memory allows, otherwise the starters first, with the numbers that decide it;
   - the decorations already have HD sheets.
4. **The runtime:**
   - the world atlas and manifest choose HD per the rules above, loaded lazily like the unit HD sheets;
   - the governor counts them, and a passed age drops to 1x with its HD texture released;
   - no visual pop: swap at a moment the player does not see, or cross-fade.
   - Track RUNTIME is working in `src/render`, `src/app` and the HUD right now. Coordinate through the orchestrator
     before you touch `provider.ts` or the opening's load order. Keep the bases-first opening: the HD base must not
     slow the opening. The opening may show the 1x base, then swap.
5. **Prove it:**
   - the memory e2e at DPR 2 (Chromium, under the `e2e` lock), green with the tier on, and its peak against today's;
   - frame time unchanged within the noise (`quiet.sh`);
   - before/after captures at 844 x 390 and 1280 x 720, DPR 2, in each age;
   - unit tests for the selection, the drop-back and the governor.

## Rules

As in COMMON:
- Commit at least every 45 minutes, WIP backups included.
- Message the orchestrator at every milestone and at least hourly. The milestones are the measurements, the pipeline,
  the bases, the turrets, the runtime, and the proof.
- Run Blender only through `S/bin/blender_run.sh HD`, screenshots through `capture.sh`, timed runs through `quiet.sh`,
  and e2e under the `e2e` lock.
- Shared world tools (`render_world.py`, `compose.py`, `look_world.py`) are yours for this job, because WORLD-A, B and C
  have ended. Keep every other item byte for byte.
- Never change `package.json` or the lockfile.

Your final answer: short, with the commits, the memory numbers and the before/after paths.
