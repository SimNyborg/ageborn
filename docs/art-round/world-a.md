# Track WORLD-A: Stone and Bronze world, part 2 (redo after the container loss)

You are Track WORLD-A, a senior technical artist. World wave A part 1 brought every Stone and Bronze turret and fort
and both bases to the detail standard (live since 2026-11-17, gate 3.54). Part 2 was done once on 2026-11-17/18. It
held:
- the decorations;
- the bird flocks;
- the scene notes;
- the six base skins.

That work was lost with the container on 2026-12-04 before it was pushed. You redo it, using the notes below from that
first run. **Push often** (`docs/art-round/COMMON.md` section 0): this is exactly the work that was lost once.

Read `docs/art-round/COMMON.md` first; it holds the rules, the machine, the gate and the lessons.

- **Worktree:** `S/wt-world-a` (branch `world-a`, at `main-ipy06f`).
- **Ports:** 8167-8169.
- **Scratch:** `S/world-a/` (keep it under 2 GB).
- **Lock tag:** `WORLD-A`.
- **Report:** `docs/art-round/reports/world-a.md`.
- **Look reference:** `AGEBORN_LOOK_REF=9183c2c`, the live game.

## Scope, in this order (most-seen first)

1. **The Stone base, S2 from the part 1 review.** The base's ledges carry dash-like marks that read as stitching or
   dashes at game scale. Calm them into the broad strata language of S1:
   - uneven strata of 4-12 lu;
   - no fine breakup;
   - a clear lit top and a dark underside.

   Every new player sees this base first, so hold it to 3.8 in spirit. Keep the mounts, flags, lights, horn and the
   collapse kit exactly as they are.
2. **The 22 decorations** (all but the Fire Bowl and the Stone Idol, which the pilot did). Apply the pilot review's S2
   to each one: a new shape of at least 4 lu with a clear value step at about 50 px.
   - **The first run's choices, which the reviewer had not yet seen:**
     - the lion's mane a step darker, with a carved ball under its paw;
     - a team-dark tabard on the knight;
     - a gilt nameplate on the owl;
     - leather-bound tusk tips;
     - a pale hearth stone under the iron brazier;
     - a street sign on the gas lamp;
     - a laurel wreath on the cup;
     - a pup cactus;
     - a scholar's stone in the bonsai tray;
     - crystal shards on the flower pot.

     Reuse them or do better.
   - **Team zones:**
     - Props without a small team zone also get the lifts.
     - Props whose only team colour is a small zone (a disc, a badge, a plume, a kite shield), and the three team
       banners, keep the shipped look plus the new shape. With the lifts they lost 1.6-2.5 points of visible team.
     - The banners' new shapes sit on their feet and posts: anything on or round the cloth lowered the team share or
       grew the sheet.
   - **Checks:**
     - all 24 pass `look_world` against 9183c2c: pixels, colour, team per frame and visible, size and glow points
       unchanged;
     - the Customize decoration atlas stays at most 90 KB (the first run reached 89.1 KB, so plan the budget from the
       start).
   - Commit in two or three batches.
3. **The six Stone and Bronze base skins** (`base_skins_stone.py`, `base_skins_bronze.py`; for example Mossy Den,
   Frost Cave and the bone lodge), each with its collapse kit and thumbnail, to the detail standard.
   - Each skin sheet may be up to **100 KB**. The orchestrator approved raising the budget from 70 KB in
     `cosmetics.bases.test.ts` on 2026-11-17; make that one-line test change in your branch and say so in the commit.
   - The thumbnail atlas stays at most 70 KB.
   - Keep the world README's base-skin rules: the footprint under the yaw, the orange check for both sides, team share
     and the phone framing.
   - Two milestones: Stone, then Bronze.
4. **The scene birds and Glacier Valley.**
   - **Birds:** a Blender scene bird in `scenes/fauna.py` (`bird_v`) replaces the side-view birds in Stone's classic,
     Glacier Valley and Sabre Savanna, and in Bronze's Aegean Harbour and City Siege. It is a gull-wing "M" silhouette
     with five flap frames, so it reads as a bird and not a fish. Other ages keep `fauna.bird` and are not re-rendered.
   - **Glacier Valley:** vary its bands by 20-35% (the audit's note: the bands read as stripes).
   - Each scene keeps `scenes/checks.json` green and its frame time (measure before and after under `quiet.sh`).
5. **The code flocks.** The orchestrator approved this one `src` change. Every age's sky also has drifting flocks
   drawn from `bd.bird` and its flap frames `bd.bird.f0`-`f5` in `src/visuals/backdrops/silhouettes.ts`. Today they
   are the same side view with a fan tail and a fin wing, so they read as fish.
   - Replace only their path data with gull-wing silhouettes: a small oval body and two-segment wings, about 22 lu in
     span.
   - Frames: wings up (V), mid stroke (M), down, mid stroke, and the flat glide, in the existing frame order.
   - Keep the same part ids, zones, alpha and frame order, so `lighting.ts` and the drift logic do not change.
   - This changes the flocks in all eight ages: check each age with screen captures and the backdrop tests.

## Milestones

Each milestone is a few finished items, rendered, installed and checked, with your own scores, committed and messaged
to the orchestrator:
1. Stone base S2;
2. the decorations, in two or three batches;
3. the Stone skins;
4. the Bronze skins;
5. the scene birds and Glacier Valley;
6. the code flocks;
7. the wave's evidence: before = `origin/main`, after = your branch, the same seeds, the scenarios file
   `tools/art/scenarios/wa-world-2.json`, and your full scores table.

Between milestones, send a WIP backup commit at least hourly.

The reviewer checks each milestone soon after it is merged, so expect asks while you work on the next one; fix
"should" asks before moving on, and collect nits for the end.

Keep the world README's detail standard section current with what you learn. The first run's part 2 lessons are in
COMMON section 5; add new ones as you find them.
