# Art round, December 2026: what every track shares

These briefs live in the repository so a replaced container cannot lose them (it happened on 2026-12-04). The
orchestrator keeps them current.

- `S` = `/tmp/claude-0/s/448263306536/scratchpad` (this session's scratch folder; it is lost if the container is
  replaced, so nothing that matters may live only there).
- Main tree = `/home/user/ageborn`, branch `main-ipy06f`, the integration branch. Never edit, commit or run
  state-changing git commands there: the orchestrator does.

## 0. The rule that keeps work alive

On 2026-12-04 the container was replaced, and about a day of world work that existed only on a local branch was lost.
The owner's rule since then: push more often, so nothing is lost.

- **Commit often.** Commit on your own branch at least every 45 minutes of work. Keep each commit small and green: the
  tests of what you touched pass.
  - Work in progress is fine when it cannot change the game: scripts, notes or reports without installed sheets.
    Label these "WIP backup" commits, as W4 did.
- **Message the orchestrator.** Do it at every milestone and at least once an hour (`SendMessage` to `main`), with the
  commit hash and one line on what it holds. The orchestrator merges your branch into `main-ipy06f` and pushes it to
  GitHub within minutes. A commit that is not pushed does not exist yet.
- **Keep your report in the repository.** It lives at `docs/art-round/reports/<track>.md` in your worktree, and you
  commit it with each milestone, so it is pushed too. Evidence images stay in `S/<track>/` and are not committed; the
  report names their paths.
- **Make long jobs resumable.** Run them in the background with a log, and write their state into your report.
- **After a restart,** remove only your own stale locks, re-read your report, and carry on from it.

## 1. Context

**What is live.** `main` is at 9183c2c, live since 2026-11-17 22:38 UTC.

- **Troops:** all 167 troops and their 35 skins are at the detail standard (waves W0-W4; W4 passed its gate at 3.78
  over 51 items).
- **World:** world wave A part 1 is live: every Stone and Bronze turret and fort and both bases (gate 3.54 over 28
  items).

**The next release.** `main-ipy06f` 247efa9 holds it:

- the W4 review's fixes;
- two runtime fixes: an aimed clip's lean only goes its own way, and a war never opens on a stand-in base.

**Read:**
1. `CLAUDE.md`, for the hard rules: no real money, never "Age of War", free tiers, determinism, art through the
   ArtProvider and the manifest, strings through i18n, layering, and the quality bar.
2. `docs/design-history/item47-art-audit.md` sections 4-7:
   - the standard per class (5.1, 5.2);
   - the iPhone limit (6.5);
   - the round's plan, checks and gate (7.1-7.4).
3. From `art/blender/README.md`: "Detail standard" and "Evidence for a wave", which covers the before/after tools in
   `tools/art/` and `art/blender/tools/`.
4. All of `art/blender/world/README.md`, above all "Detail standard (art round, world wave A)". It covers the per-item
   opt-in `look_world.opt_in`, the checks, and the floors per class.
5. The world wave A commits as worked examples:
   - 5330c7c and 0d58b70: the standard and its knobs;
   - bb0658a: the pilot;
   - 6ca586e and 9d81d7a: Stone, after the pilot review;
   - 4840ef4, 5343218 and 8d849a0: Bronze.
   Read the per-item opt-ins in `turrets_stone.py`, `forts_stone.py`, `base_stone.py`, `decorations.py` and their
   Bronze twins.
6. `docs/decisions.md`: the entries on world wave A and on W0-W4 (search for "world wave A" and "W4").

**Owner decisions in force:**
- no blood; damage "clear";
- supersampling off;
- everything stays presentation only: no sim, AI, content-rule, save or contract change, and every clip's timing as
  today (`check_timing.mjs` stays green);
- the world HD tier is an open owner question, so build nothing HD unless the orchestrator asks.

## 2. Tracks, worktrees and ownership

| Track | Worktree (branch) | Ports | Owns |
|---|---|---|---|
| REVIEW | `S/wt-review` (`review`) | 8170-8172 | its report, its capture scripts in `S/review/` (a probe page in `src/dev/` stays uncommitted) |
| WORLD-A | `S/wt-world-a` (`world-a`) | 8167-8169 | Stone and Bronze world, part 2: `decorations.py`, `base_skins_stone.py`, `base_skins_bronze.py`, `base_stone.py`, `base_thumbs.py`, `scenes/` (fauna and the five scenes in its brief), the shared world tools (`render_world.py`, `compose.py`, `look_world.py`, `kit_wa.py`, `common.py`, `base_skins_kit.py`, `base_collapse.py`, `render_collapse.py`, `fort_toon.py`, `forts_toon_render.py`, `render_forts.py`, the world `README.md`), the installed files of those items, and the bird paths in `src/visuals/backdrops/silhouettes.ts` |
| WORLD-B | `S/wt-world-b` (`world-b`) | 8164-8166 | Medieval and Gunpowder world: `turrets_medieval.py`, `turrets_gunpowder.py`, `forts_medieval.py`, `forts_gunpowder.py`, `base_medieval.py`, `base_gunpowder.py`, `base_skins_medieval.py`, `base_skins_gunpowder.py`, the Medieval and Gunpowder scenes in `scenes/`, and their installed files (`public/art/turrets/<age>/`, `public/art/forts/<age>/`, their files in `public/art/bases/` and the backdrops) |

**Shared files.** Change a file outside your row only after the orchestrator approves the exact diff. This covers:
- another track's files;
- `art/blender/ageborn_art/*.py` and the generators;
- `src/**` beyond the line above;
- `src/visuals/manifest.world.ts`.

Send the proof that items without your change re-render byte for byte. WORLD-B asks WORLD-A's shared world tools
through the orchestrator, never by editing them. Never re-render another track's items, or a unit.

**Git.**
- Work only in your own worktree and commit only on your own branch, in small commits with clear English messages.
- Never push, never rebase, never touch another branch.
- Before each milestone commit, run `git merge main-ipy06f` (a merge, not a rebase), so the orchestrator's merge is
  clean.
- End every commit message with these two lines:

```
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01NfGD2JrsQPPo6oeDJ8LLwf
```

**Installs.** `node_modules` and `.venv-blender` in each worktree are symlinks to the main tree's. Do not install
anything, and do not change `package.json` or the lockfile.

**Blender.** Use `.venv-blender/bin/python`: Cycles on the CPU, at most 2 render threads, and `AGEBORN_LOOK_REF` set to
your wave's base commit.

## 3. The machine (4 cores and 15 GB of memory, shared)

**Locks.** They live in `S/locks`.
- Run Blender only through `S/bin/blender_run.sh <TRACK> "<what>" <command...>`. It waits while someone else holds
  `quiet` or `e2e`, takes `blender-1` or `blender-2`, and always frees it.
- Run measurements only through `S/bin/quiet.sh <TRACK> <minutes, at most 40> "<what>" <command...>`. That covers
  frame time, throttled load timings, memory, and anything whose numbers a busy CPU would change.
  Deterministic match batches, balance runs and duels are not measurements: their results do not depend on load,
  so they run through `heavy.sh` (added 2026-12-21, because back-to-back smoke batches in quiet starved Blender and
  the real measurements).
- Run screenshot-only capture batches, which give pictures and no timing numbers, through `S/bin/capture.sh <TRACK>
  <minutes, at most 40> "<what>" <command...>`. It takes one of two capture slots (`capture`, `capture-2`), so at
  most two batches run at a time and a track never holds both. It neither waits for nor blocks the Blender slots.
  Added 2026-12-08, because quiet-held capture batches starved the Blender tracks for up to an hour. The second slot
  came on 2026-12-22, because one 40-minute batch held every other track's screenshots.
- While `quiet` or `e2e` exists and is not yours, start no Blender run, capture batch or page load.
- Run every other heavy job through `S/bin/heavy.sh <TRACK> <command...>`: `tsc` and `npm run typecheck`, `vitest`
  and `npm test`, `eslint` and `npm run lint`, production builds, Playwright runs that are not themselves a
  measurement. It waits while someone else holds `quiet` or `e2e`, then runs the command. `quiet.sh` in turn waits
  up to 10 minutes for the load to fall under 3.5 before it starts its command. Added 2026-12-15, because typechecks
  run during another track's quiet batch made its timings unusable.
- The three scripts queue first-in, first-out (`S/bin/lockq.sh`, tickets in `S/locks/queue`): a quiet batch waits
  for older quiet, capture and heavy waiters, a capture batch for older quiet and capture waiters, a heavy job for
  older quiet waiters. `quiet.sh` also waits for both capture slots to be free. Never take a lock by hand around
  them.
  Added 2026-12-15, because locks were re-taken within seconds and some waiters got no turn for hours.
- WORLD-A and WORLD-B use one Blender slot each: never hold both. Release the slot between items, and do look-dev with
  preview strips, keeping full renders for finished models.

**Dev servers.** Use `tools/art/serveTree.mjs` (or your own vite config with `root` set to your worktree), with these
settings:
- its own cache dir in your scratch folder;
- `hmr: false` and `watch: null`;
- `127.0.0.1` and a port from your range.

Stop servers by exact PID; never `pkill` a pattern.

**Playwright.** Chromium is at `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`, because the project pins
`@playwright/test` 1.56.1. The capture tools read it too.

**Disk.**
- Keep `S/<track>/` under 2 GB (REVIEW under 1.5 GB), and delete raw frames once their boards are made.
- Never delete `/tmp/code-sign`, `/tmp/claude-0` or `/tmp/tsx-0`.
- After a full test run, run `S/bin/clean_vitest_tmp.sh`. Vitest leaves 80-170 MB in `/tmp/<id>/ssr` per run.

**Tests.**
- While developing, run the tests of what you touch.
- Before each milestone commit, run:
  - `tests/integrity` and `src/visuals/test`, with `--testTimeout=120000` (the machine is loaded);
  - `npm run typecheck` and `npm run lint`.
- Timeouts under load are known noise: rerun such a file alone before you call it a failure.

## 4. The quality bar and the gate

The owner cares a great deal that the game looks good and moves well. The bar is a polished commercial mobile game in
the A11 style.

**The rubric (1-5).** Score every item before and after on:
- SS (secondary shapes);
- MAT (material breakup);
- SHD (shading and rim);
- OUT (outline clarity);
- READ (readability at game scale);
- MOT (motion).

**The gate (audit 7.4).**
- No item below 3 in SS, MAT, SHD, OUT or READ.
- The wave's mean is at least 3.5.
- Each age's base and starter turrets are held to 3.8 in spirit: they are what every player of that age sees first.

**Checks that must be green:**
- every `look_world` contract check;
- the A11 colour rule (turrets);
- team share never below the shipped item's;
- the orange check (bases and skins);
- pixels within +2% of the shipped sheet;
- the Customize budgets: the decoration atlas at most 90 KB, the base-skin thumbs at most 70 KB, and each base-skin
  sheet at most 100 KB.

**The floors** are soft: judge them by the rubric at game scale.

**Where to judge:**
- in battle on a phone (844 x 390) and a desktop (1280 x 720), at DPR 2, with x3 crops and frame runs for motion;
- on Home;
- in Customize.

## 5. Lessons from the troop waves and world part 1 (apply from the start)

1. **Team highlight.** A team-heavy item takes `highlight` at most 1.6. `TEAM_HIGHLIGHT_ALPHA` 0.3 × a highlight above
   0.5 breaks the team-share cut.
2. **Thin team zones.** Under outline v4, thin team zones lose visible share. Props in front of a team zone hide it,
   and team parts outside the old team box grow the sheet. Use dull paints to keep the colour rule.
3. **Decorations.** Each needs a new shape of at least 4 lu with a clear value step at about 50 px. Smaller shapes
   vanish at game scale.
4. **Bases.** They keep the v3 outline width (2.5 px) with v4's colour, and the team tolerance is 0.5 points. The pilot
   review asked the Stone base for:
   - uneven strata of 4-12 lu, with no fine breakup;
   - plain mount boxes;
   - a clear lit top and a dark underside.
5. **Turrets.** Keep plain boxes around the base mounts: 45 lu to either side and 75 lu up. Footings take a clear value
   step from the base rock (pilot S3).
6. **The floors were built from war machines.** They reward fine texture, so a base that reads well with broad shapes
   may sit under them. The reviewer judged the Stone base by the rubric, and that exception stands.
7. **Restarts are frequent.** Commit small and often, and keep your report current.
