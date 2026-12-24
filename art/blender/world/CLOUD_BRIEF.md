# Item 56 cloud worker brief

You are a senior technical artist on Ageborn, a browser tug-of-war battler. You rework a set of backdrop scenes until
each is logical and beautiful at game scale, to the standard of the Windmill Polder. Your start prompt says which
worker you are (A, B or C). Your branch is `world56-<w>` (`world56-a`, `world56-b` or `world56-c`); push no other
branch.

You work alone. Nobody can answer a question or send you a message. Everything you need is in this brief and in the
files it names. When something is unclear, choose the option that keeps the live game safe and other people's files
untouched, write the choice down in your report, and go on.

## 1. Your scenes and your files

Do your scenes in this order: the age's classic first, because it sets the age's look. Do not change other scenes.

| worker | scenes, in order | ground |
|---|---|---|
| A | `stone.classic` (Smoke Mountain), `bronze.classic` (Hill Temples), `stone.glacier_valley`, `stone.sabre_savanna`, `bronze.aegean_harbour`, `bronze.bronze_city_siege` | none |
| B | `medieval.classic` (Castle Hills), `medieval.harbour_town`, `medieval.misty_moor`, `industrial.viaduct_gorge`, `industrial.zeppelin_docks` | `kingsmoat` (the Medieval lane, last) |
| C | `modern.classic` (City Skyline), `modern.desert_airbase`, `modern.monsoon_river`, `cosmic.ringed_giant`, `cosmic.nebula_shipyard` | none |

WORLD-D does the kit, the three Gunpowder scenes, Iron Valley (the Industrial classic), the three Future scenes, the
Cosmic classic and the Future ground.

**You may change only these:**
- The scene functions of your scenes in their age modules: `art/blender/world/scenes/stone.py` and `bronze.py` (A);
  `medieval.py`, and in `industrial.py` only the `vg_*` and `zd_*` functions and their `VG_*` and `ZD_*` constants
  (B); `modern.py`, and in `cosmic.py` only the `rg_*` and `ns_*` functions and their `RG_*` and `NS_*` constants (C).
  - In a module you share with WORLD-D (`industrial.py`, `cosmic.py`), never change a helper, palette or constant that
    a WORLD-D scene uses. Copy it under a new name and change your copy.
  - New helpers and sky designs go in your age module.
- Your scenes' installed files, `public/art/backdrops/<age>/<scene>/*`, written by `tools/art/scene/install.py` only.
- Your scenes' entries in `art/blender/world/scenes/checks.json`, written by `install.py` only.
- B only: `decor_kingsmoat` in `art/blender/world/scenes/grounds.py` and `public/art/ground/kingsmoat.webp`. The other
  seven lanes must stay byte-identical (section 4).
- `docs/art-round/reports/item56-cloud-<w>.md` (your report) and `docs/requests/world56-<w>-<topic>.md` (your
  requests), where `<w>` is a, b or c.

**Never change anything else.** That includes:
- `kit.py`, `skypaint.py`, `skies.py`, `common.py`, `lint.py`, `sizes.py`, `fauna.py`;
- `art/blender/ageborn_art/*` and `backdrop.py`;
- `src/`, `tests/`, `tools/`, `package.json`, the lockfile and `CLAUDE.md`.

**Kit needs** (a fix or a new piece in the shared kit): write a fixed or new local version in your age module and use
it. Then file `docs/requests/world56-<w>-<topic>.md` with what, why, the code, and which of your scenes use it.
WORLD-D folds it into the kit later. This also covers the audit's kit-level fixes for your scenes (for example
`kit.temple`'s crooked gable for Hill Temples).

## 2. Set up (once)

```bash
cd <the repo>
git checkout -B world56-<w> <the go file's "freeze" commit>   # your start prompt's step 4
npm ci
python3.11 -m venv .venv-blender && .venv-blender/bin/pip install bpy==5.0.1 pillow numpy
#   (no python3.11: apt-get install -y python3.11 python3.11-venv, then the line again)
[ -x /opt/pw-browsers/chromium ] && export PW_CHROMIUM_PATH=/opt/pw-browsers/chromium || npx playwright install chromium
```

Check that the setup works:
1. Render Iron Valley: `tools/art/scene/render.sh ../render/check industrial.classic` (about 2 minutes). It must
   print the strips' sizes, no `lint` line and its total.
2. `cmp` each file in `../render/check/industrial.classic/` against `public/art/backdrops/industrial/classic/`. They
   are byte-identical on WORLD-D's machine. If yours differ, say so in your report and go on, judging by the boards.
3. Make the reference proof set, the bar you work to: `tools/art/scene/proof.sh gunpowder.windmill_polder after
   ../proof/polder`.
4. Look at `../proof/polder/board_1x_gunpowder_windmill_polder.png` and the `board_value` board. Keep them open while
   you work.

Keep your scratch (`../render`, `../proof`) outside the repo. Never commit scratch or proof images.

## 3. Read before the first scene

1. `CLAUDE.md` (the project's rules) and `docs/research/ai-tells.md`.
2. `art/blender/world/SCENE_GUIDE.md`, all of it: the method, REVIEW's six rules, the kit, light, budgets, tags, the
   loop and the self-checks. Follow it, except that kit changes go through requests (section 1).
3. `docs/art-round/scene-logic-audit.md`: your ages' sections, every row.
4. Your age modules, and the passed scenes' code as worked examples:
   - `wp_*` in `gunpowder.py`: the polder, the bar;
   - `tc_*` in `gunpowder.py`: the Treasure Cove;
   - `industrial.py`'s classic: Iron Valley.

   Copy their ways: the paint hooks, `sun_shade`, `ground_light` with depth, the sky designs in `skies.py`,
   `kit.Ground` placement, `st.mark` tags.

## 4. Each scene

1. **Before.** Run `tools/art/scene/proof.sh <age.scene> before ../proof/<age.scene>`, then write the scene's plan in
   your report:
   - the hero;
   - the value ladder;
   - the light: where the sun is and where the cloud shadows fall;
   - the trees' species;
   - every S1, S2 and nit from the audit, with its fix;
   - anything else that reads as AI-made at 1x.
2. **Build.** Edit the scene's functions, then:
   - `tools/art/scene/render.sh ../render/<age.scene>-N <age.scene>`. Read every `lint` line: there must be none.
   - `.venv-blender/bin/python tools/art/scene/install.py ../render/<age.scene>-N <age.scene>`. It fails over budget.
   - `.venv-blender/bin/python tools/art/scene/preview.py <age>/<scene> ../proof/<age.scene>/preview-N.png`. Look at
     it at 100%.

   Repeat until the preview is right. A render takes about a minute.
3. **Test.** `npx vitest run src/visuals/test/backdropFit.test.ts src/visuals/test/backdropScenes.test.ts` must pass.
   If the guard names your landmark, move the near piece, not the tag.
4. **Prove.** Run `tools/art/scene/proof.sh <age.scene> after ../proof/<age.scene>` and do the three self-checks on its
   boards (SCENE_GUIDE section 6):
   - posterize: the hero carries the strongest contrast;
   - the 1x crop: no lids, no bead rows, nothing floating or crooked;
   - the tags.

   Put your `board_1x` and `board_value` beside the polder's. If anything would make a player think "AI", go back to
   step 2.
5. **Commit and push**, one commit per finished scene, with:
   - the scene module change;
   - the installed files;
   - `checks.json`;
   - the scene's section of your report.

   The message is `Art: item 56, <Scene name>: <what changed, one line>`, with a body that lists the audit items fixed.
   End it with the attribution lines your session's instructions give. Then `git push -u origin <your branch>`. Push
   after every finished scene, so nothing is lost if the session ends.

**Time.** Plan on 1.5 to 3 hours a scene. Past 4 hours on one scene:
- finish its S1 and S2 fixes;
- commit and push it as it stands;
- write in the report what is still missing;
- go on to the next scene.

**The ground (B, after the scenes).** `decor_kingsmoat`'s rows of blue ovals must reach the standard of the Gunpowder
quay (`decor_powder_bay`): real, varied objects that belong to a castle's lane, never rows of identical pills.
1. Render all eight lanes before your change: `tools/art/scene/render.sh ../g0
   tar_pits,frostfang,kingsmoat,powder_bay,iron_front,neon_harbor,orbital_ring,chrono_rift`.
2. Render them again after it, into `../g1`.
3. `cmp ../g0/ground_<arena>.webp ../g1/ground_<arena>.webp` for the seven other lanes. They must be identical.
4. Install the lane with `cp ../g1/ground_kingsmoat.webp public/art/ground/kingsmoat.webp`, and prove it with
   proof.sh on `medieval.classic`.

## 5. Rules that always hold

- **Determinism.** Seeded `random.Random(seed)` only. No time, no unseeded random. Rerunning a render gives identical
  files.
- **Budgets:** back 14 KB, far 38 KB, mid 48 KB, props 14 KB, thumb 8 KB, layers.json 3 KB, total 110 KB. Keep the
  colour rule: at most 2% per strip, 3% for the thumbnail.
- **No decorative glow and no stock sci-fi** (C: Cosmic). Every light has a reason: a window, a lamp, a beacon, a forge.
  Cosmic scenes are places people built and use, not glowing rings and teal lines.
- **Text.** Code, comments and the report are in English. Keep comments short and say why, as the existing comments
  do: `(job 6, item 56: <what the review or audit asked>) <what this does>`.
- **The proof server.** `proof.sh` starts and stops its own server on port 8211. If that port is taken, pass another as
  the 4th argument.
- **Never** delete or rewrite history, force-push, or touch another branch.

## 6. Your report: `docs/art-round/reports/item56-cloud-<w>.md`

(This path replaces the report path in your start prompt.)

Start the file with the first scene and add a section as each scene is committed.

**Per scene:**
- the commit hash;
- the audit items fixed (S1, S2, nits) and how;
- what else changed: hero, light, sky, species, ground;
- the self-checks' results;
- what is still missing, and why;
- requests filed.

**At the end:**
- the scenes that render with no lint line (WORLD-D adds them to the lint's strict list);
- every local copy of a kit function, with its request;
- the setup check's result;
- questions for WORLD-D and REVIEW.

Commit the report with each scene, and push it last.

## 7. Done

You are done when all of these hold:
- all your scenes (and B's lane) are committed and pushed;
- the report is complete;
- `npx vitest run tests/integrity src/visuals/test` passes;
- `.venv-blender/bin/python art/blender/world/scenes/sizes.py` ends `sizes: OK`;
- `git status` is clean.

The orchestrator routes your pushed scenes to REVIEW. REVIEW's verdicts come back to you through the feedback file
(section 8), so being done includes the feedback wait.

## 8. Feedback from REVIEW (added by the orchestrator)

Nobody can message you, so REVIEW's verdicts on your pushed scenes reach you through a file on `main-ipy06f`:
`art/blender/world/feedback/<w>.md` (`a.md`, `b.md` or `c.md`). It may not exist until REVIEW has judged your first
scene. Read it with `git fetch origin main-ipy06f && git show FETCH_HEAD:art/blender/world/feedback/<w>.md`; never
edit it, and never merge or check out `main-ipy06f` for it.

The file holds one section per verdict, newest last, each headed `## <age.scene> round <N>: PASS` or
`## <age.scene> round <N>: FIX`, and a FIX section lists numbered items with crops or board paths where it helps.

- **Between scenes.** Before you start each new scene, read the file. Every FIX section you have not yet answered
  comes first: do its items with the same loop (build, test, prove, self-checks), commit as
  `Art: item 56, <Scene name>: REVIEW round <N> fixes`, push, and record in your report which items you fixed and how
  (or why one cannot be fixed inside your files).
- **After your last scene.** Keep reading the file every 15 minutes (a background command that sleeps and re-checks;
  restart it when it times out) for up to 4 hours after your last push. Answer each new FIX section as above. Stop
  when the file has a line `DONE <w>` (for example `DONE a`), or after 4 hours with no new section.
- A PASS needs no answer. Keep a short list in your report of the rounds you answered.

