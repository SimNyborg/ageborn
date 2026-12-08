# Track RUNTIME, job 1: fix the reviewer's asks on the aim and the opening bases

You are Track RUNTIME, a senior engineer on Ageborn's render and visuals layers (WP5 render, WP4 visuals). Two runtime
fixes from the W4 review are on `main-ipy06f`:
- 97eb915, "an aimed clip's lean only goes its own way";
- d9c16bf, "a war never opens on a stand-in base".

The strict reviewer measured both (`docs/art-round/reports/review.md`, job 1, items 2 and 3; read them in full). One
is not shippable as it is, and the other moved its error elsewhere. You fix both, in that order. Everything stays
presentation only: no sim, AI, content, save or contract change; replays, timing and balance never change.

Read `docs/art-round/COMMON.md` (sections 0, 2 and 3: durability, git, the machine and locks), then `CLAUDE.md`
(layering, determinism, the quality bar).

- **Worktree:** `S/wt-runtime` (branch `runtime`, at `main-ipy06f`).
- **Ports:** 8173-8175.
- **Scratch:** `S/runtime/` (keep it under 1 GB).
- **Lock tag:** `RUNTIME`. Every throttled or timed run goes through `S/bin/quiet.sh`.
- **Report:** `docs/art-round/reports/runtime.md`.
- **What you own:** this job's files in `src/render/` and `src/visuals/`:
  - the battle view's opening bases;
  - the art loader and provider;
  - `adapters/atlasAim.ts` and `adapters/atlas.ts`;
  - their tests.
  Ask the orchestrator before you touch anything else.
- **Tools:** the reviewer's measurement tools in `S/review/` are yours to copy (not to edit in place):
  - `fix2.mjs`, the throttled opening runs;
  - `rcap.mjs`, `dipstats.py` and `shotlines.py`, the aim runs on the probe page;
  - `scen-j1.json`.
  The probe page `src/dev/reviewprobe/page.tsx` lives uncommitted in `S/wt-review`. Copy it into your worktree,
  uncommitted, if you need it.

## 1. The opening bases (S1 before the release, then S2)

The finding: on a slow link (1.6 Mbps, 150 ms, CPU 4x) the lane shows no base for about 17 s, through the whole art
wait and countdown, while the HUD is fully up. It reads as broken, which is worse than live's stand-ins.

- **The cause.** The base PNG is asked for first but lands last. World and unit sheets share Pixi `Assets.load`, whose
  image workers take the newest request first. So the base sheet that was asked for before the decks lands after about
  6-7 MB of unit sheets.
- **S1-a: bound the empty slot.** If the opening base sheet is not in about 1.5 s after the battle screen is up, draw
  the stand-in as live did, then cross-fade when the sheet lands. A slow load must never be worse than live; a fast
  one keeps the clean fade-in.
- **S2-b: load the bases first, for real.** The two opening base sheets (about 45 KB each) must load before the decks'
  unit sheets. Do it the cleanest way you can prove, for example:
  - load world sheet images outside Pixi's newest-first queue (`preferWorkers: false` for them, or `fetch` plus
    `createImageBitmap`);
  - or hold the decks' unit requests until the base sheets are in, or about 1 s has passed.
  Do the same in `prefetchMatch` for VS.
- **Acceptance:** at 1.6 Mbps, 150 ms and CPU 4x, the base PNG arrives in under 2 s in 5 of 5 runs, both Medieval and
  Modern. Fast links keep the fade-in. The memory budget and the art wait's give-up time are unchanged.
- **Nit (optional, only if it is cheap and clean):** a soft interim in the base slot for a rare long wait, such as a
  haze or dust bank at the footprint that the base fades in over. It must stay presentation only and cost a few KB.

## 2. The aim (S2)

- **The finding.** The dip is gone, but each anti-air shot's drawn weapon and its tracer now part by 20-27 degrees
  (0.5-6.5 before). Shooters with two aimed clips (the Rifleman, the Rail Gunner) also alternate the level clip
  leaned up with the up45 clip from shot to shot: a 30-degree swing.
- **The reviewer's ask:**
  - Let an aimed variant lean against its own way on its aimed frames only.
  - Keep `aimedLean`'s one-way clamp for its base-pose frames (the first and last, which are the base clip's) and for
    the gap between shots. The lean spring eases between them.
  - Choose the clip by its two-way reach again, so a hovering target keeps one clip.
- **Acceptance**, on the reviewer's probe runs (`dip_*` and `aimgs_*`):
  - no lean under 0 on a base-pose frame after an up-aimed shot (as now);
  - the miss at the release within 8 degrees on aimed shots;
  - the Rifleman and the Rail Gunner on one aimed clip, shot after shot;
  - a lean step of at most 6 degrees per frame;
  - down-aimed flyers and ground-only shooters unchanged frame for frame.

## Rules

- Write unit tests that fail before your change and pass after it, for each behaviour.
- Run `npm run typecheck`, `npm run lint`, the render and visuals suites, and the full unit suite before your last
  commit.
- The e2e specs that touch the battle's opening are `tests/e2e/memory.spec.ts`, the onboarding spec and the VS flows.
  Run them in Chromium under the `e2e` lock (`S/locks/e2e`, taken like the quiet lock), with
  `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`.
- Commit at least every 45 minutes, and message the orchestrator (`SendMessage` to `main`) with the commit at each
  milestone and at least hourly. The milestones are S1-a, S2-b and the aim.
- Your final answer: short, with the commits and the measured acceptance numbers.
