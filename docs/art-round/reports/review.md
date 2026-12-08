# REVIEW report, art round December 2026

Reviewer: REVIEW (strict art director). Brief: `docs/art-round/review-1.md`; shared rules: `docs/art-round/COMMON.md`.

## State (kept current; read this first after a restart)

- Job 1 started 2026-12-06 20:36 UTC. Worktree `S/wt-review` (branch `review`, at `main-ipy06f` 247efa9 plus the
  briefs commit df05a8f).
- Before tree: `S/wt-review-before`, detached at 9183c2c (`origin/main`, live since 2026-11-17 22:38 UTC), with the
  `node_modules` and `.venv-blender` symlinks.
- Evidence: `S/review/` (not committed). `S` = `/tmp/claude-0/s/448263306536/scratchpad`.
- Capture setup (kept for the next jobs):
  - probe page `src/dev/reviewprobe/page.tsx` in both trees, uncommitted: the capture page plus troop skins per side
    (`skins0=card:skin,...`) and `__capture.aim()`, the aim state of each unit view (clip and frame drawn, the lean as
    drawn, the line to the target);
  - `S/review/rcap.mjs` (battleCapture.mjs on the probe, with JPEG frames, in-page crops and an aim log),
    `S/review/scen-j1.json`, `S/review/scen-sweep.json`, `S/review/itemboard.py` (sheet frames before/after at game
    scale), `S/review/dipboard.py` and `S/review/dipstats.py` (the dip runs);
  - dev servers: after on 8170, before on 8171 (`tools/art/serveTree.mjs`, caches in `S/review/vite-cache-*`; PIDs in
    `S/review/logs/serve-*.pid`).
- Done: job 1 complete (verdict at the end).
- Note for reruns: `vite preview` must be started with `cd` outside the backgrounded list, or `$!` is a subshell
  and the server survives its kill (it happened once; stopped by exact PID afterwards).
- **Job 2** (brief `docs/art-round/review-2.md`: the gate for world wave A part 2) started 2026-12-08 08:55 UTC by a
  new REVIEW agent after the container restart. Branch `review` = `main-ipy06f` 05148a9 (WORLD-A's whole part 2 is
  in it). Before = `S/wt-review-before` (9183c2c), unchanged.
  - Probe page (both trees, uncommitted): job 1's page plus base skins per side (`bskin0=stone:mossy_den`,
    `bskin1=`) and decorations per side in anchor order (`deco0=fern,lion_statue,knight_statue`; `-` leaves an
    anchor empty), set on the side's `look` before the sim is made.
  - Job 2 scratch: `S/review/j2/` (`rcap2.mjs` = rcap.mjs plus camera cuts `shots: [[frame, shot]]`, frames by
    `snapAt` and PNG frames by `pngAt`; `gen_scen.py` writes `scen-j2.json`; `wboard.py` makes before/after sheet
    boards at game scale; `run-*.sh` the batches; `frames/`, `boards/`, `metrics/`).
  - Servers: after on 8170 (pid 3640), before on 8171 (pid 3664), `tools/art/serveTree.mjs`, caches
    `S/review/vite-cache-817x`; the PIDs in `S/review/logs/serve-*.pid` are the node processes (the `$!` of the
    backgrounded `cd && nohup` list was a subshell again; corrected by hand).

## Job 1: the W4 review's fixes and two runtime fixes (before the next release)

Under review: `main-ipy06f` 247efa9 = 1d64c8a (the W4 review's fixes), 97eb915 (rifle dip), d9c16bf (opening bases).
Before = 9183c2c (live). Same seeds both sides, DPR 2, phone 844 x 390 and desktop 1280 x 720, x3 crops of the
game-scale frames, sheet boards at game scale (1.83 px/lu) x2-x5.

### 1. The W4 review's fixes (1d64c8a)

Battles: `cos_a` (seed 64: Ion Ranger and Graviton Halberdier beside the Star Legionnaire and Hover Tank, against
Crystal Guard, Void Skimmer, Nova Thrower, Asteroid Golem), `cos_c` (seed 66: Star Leviathan with Moonlings, against
the Mothership and a Star Fighter), `fsk_a` (seed 61: Space Cadet and Chrome Rail on the blue side against a plain
Pulse Trooper and Rail Gunner on the orange side), `fsk_b` (seed 63: Grandfather Clock against a plain Chrono Titan).
Phone frame runs (every 4th step) and desktop stills.

Scores, before → after (SS, MAT, SHD, OUT, READ, MOT; mean):

| Item | Before | After | What changed at game scale; what still holds it back |
|---|---|---|---|
| Star Leviathan (S1) | 3 3 3 4 3 4 = 3.33 | 4 3 4 4 4 4 = 3.83 | The speckle is gone: no dots on head or belly, no rows of short creases, no star dust. Broad folds (flank, neck, brow, cheek, each tail segment, back and crown) give the hull a structure that reads at phone scale; the constellations sit on the dark back stripe; the matte hull keeps the lit back from washing into a pale plateau. Holds back: the folds' lit lips are close to white at desktop scale, so they read a little as pale streaks rather than lit hide (nit A). |
| Grandfather Clock (nit 1) | 3 3 4 4 3 4 = 3.50 | 4 3 4 4 4 4 = 3.83 | The ivory dial with hands fills the halo: the legendary now reads as a clock at a glance, not as a brown gear. The dial is the brightest flat area of the unit, which is right for the sign. |
| Chrome Rail (nit 2) | 3 3 4 4 3 4 = 3.50 | 4 3 4 4 3 4 = 3.67 | The heat-sink fins stand 1.8x taller: a comb above the rails that breaks the silhouette. The sky band along the rails is hard to see at game scale. Still grey on grey beside the plain Rail Gunner; acceptable for an epic. |
| Space Cadet (nit 2) | 3 3 3 4 3 4 = 3.33 | 4 3 3 4 4 4 = 3.67 | The magenta barrel fins read at phone scale as the skin's sign (with the muzzle ring and antenna ball): a retro ray gun beside the plain trooper. |
| Ion Ranger (nit 3) | 4 3 4 4 4 4 = 3.83 | 4 4 4 4 4 4 = 4.00 | Two team-cloth ridges with lit upper edges and team-dark creases break the hood (flat 0.182 → 0.159, micro 4.33 → 4.59). Subtle at phone scale, visible at x3. |
| Graviton Halberdier (nit 3) | 4 3 4 4 4 4 = 3.83 | 4 4 4 4 4 4 = 4.00 | Two star-white bands break the long dark haft; the crescent's lit edge runs along its whole outer curve. Both read at x3, the bands also at phone scale. |

- Mean of the six changed items: before 3.56, after 3.83. No item under 3 in SS, MAT, SHD, OUT or READ: **the W4
  gate holds**. The Cosmic starters (Ion Ranger, Graviton Halberdier) are at 4.0.
- Checks (my own runs): `look_check --all-frames` on all six sheets, core and extras: colour rule at most 1.12%
  (Star Leviathan), the Halberdier's core 0.12% → 0.58%; Star Leviathan flat 0.206 / micro 3.68 / edge 0.464 /
  highlight 0.065 (core), on the rider floors (0.28 / 3.6 / 0.45 / 0.05). Skin parity (`skin_parity.py`, A5.8):
  Grandfather Clock IoU min 0.986, Chrome Rail 0.959, Space Cadet 0.968, weapon IoU 1.0 on all, all ok. Sheet pixels:
  Chrome Rail core +0.6%, extras -0.4%; Space Cadet core +0.5% (within +2%).
- Nit A (optional polish, no gate impact): the Star Leviathan's fold lips one value step darker (lilac rather than
  near-white), or the dark crease a little wider, so each fold reads as lit hide over a shadow rather than a pale
  line. Not needed for the release.
- Evidence: `S/review/boards/*_items.png` and `*_x4.png`/`*_x5.png` (sheet frames before above after),
  `S/review/boards/pairs/` (`cos_a_phone_*`, `cos_c_phone_*`, `fsk_a_phone_*`, `fsk_b_phone_*`, `*_desktop_*`: full
  frames and x3 crops), `S/review/boards/fsk_a_desk0_pair.png`, `S/review/metrics/` (look_check and parity output).

**Verdict, item 1: PASS.**

### 2. Runtime fix 1, the rifle dip (97eb915)

Method: the probe page logs every sim step the shooter's clip and frame drawn, the lean as drawn (`aimTilt`), and the
line from the muzzle as drawn to its target (`aim.ts` `lineDegXY`). Runs of 7 s (210 steps), shooter at level 1
against a level-10 flyer so it fires at least three times, before and after on the same seed; a tracked camera at
560 lu (about 1.6x game scale) and a game-scale run (923 lu) of the Ion Ranger and the Rifleman. "Miss" is the drawn
weapon's angle (clip aim plus lean, through the body) minus the shot's line, at the shot's impact frame.

| Shooter vs target | Lean under −1° on base-pose frames after an up-aimed shot (frames of 210) | Lean change between shots | Mean miss at the release (max) |
|---|---|---|---|
| Ion Ranger vs Attack Drone | 40 (1.33 s) → **0** | 28° → 14° | 6.5° (16.5°) → **20.5° (25.7°)** |
| Pulse Trooper vs Attack Drone | 59 (1.97 s) → **0** | 28° → 14° | 5.4° (17.4°) → **21.6° (28.3°)** |
| Rail Gunner vs Attack Drone | 22 (0.73 s) → **0** | 2° → **14°** | 3.0° (4.5°) → **26.9° (28.4°)** |
| Rifleman vs Gyrocopter | 122 (4.07 s) → **0** | 2° → **14°** | 0.5° (1.0°) → **22.1° (22.9°)** |
| Antimatter Rifler vs Asteroid Golem (ground only) | 0 → 0 | 8° → 8° | 0.1° → 0.1° (identical, as expected) |

- **What the fix set out to do, it does.** No lean under level on any base-pose frame after an up-aimed shot, for all
  four up-aimers (the Rifleman held its rifle in the ground for 4 of 7 s before). The lean never flips sign; its step
  per frame is at most 6° (10.4° before), so no pop at the clip changes. The ground-only shooter is unchanged frame for
  frame.
- **But the error moved into the shot.** An up-aimed variant may no longer lean down, and the clip is now chosen by
  what it reaches with a one-way lean. In these runs the flyer sits 19-26° above the up45 clip's raised muzzle,
  which that clip (drawn at 45°, lean 0) overshoots by 19-28°, and 36-41° above the level clip's lower muzzle, which
  the base clip (lean +14 at most, drawn 12-21°) undershoots by 16-28°. So the drawn rifle and its tracer now part by
  about 20-27° at every anti-air shot (0.5-6.5° before). At game scale the tracer visibly leaves the barrel sideways:
  `S/review/boards/dip/rifle_gamescale_shots.png`, `ion_impact_50-53.png`.
- **And the shooters with two aimed attack clips now rock.** The Rifleman and the Rail Gunner fired up45 on every shot
  before (lean −14, barrel 31-33°). Now the lean-aware choice sits on its boundary at these lines and alternates the
  base clip leaned up (barrel 12-15°) with up45 (45°): a 30° swing of the barrel and a 14° body rock from shot to shot
  at a hovering target. The Ion Ranger and Pulse Trooper still alternate (their attack_b has no aimed variant), now 0
  ↔ +14 instead of −14 ↔ +14.

**Verdict, fix 1: PASS for the release, with an S2 ask.** It is net better than live: the dip held the weapon under
level for 0.7-4.1 s of each 7 s run (10-58% of the time), pointing into the ground at a flyer, which reads as broken;
the new fault is confined to the shot's own frames and the weapon still points up at the flyer. But it is a visible
regression in shot alignment and steadiness and should be fixed in this round:

- **S2 ask (render/visuals, presentation only).** Let an aimed variant lean against its own way on its aimed frames
  only, and keep `aimedLean`'s one-way clamp for its base-pose frames (its first and last frames, which are the base
  clip's) and the gap between shots; the lean spring eases between them, so the body settles into the aim while the
  weapon swings up and stands up again in the recovery. With that, choose the clip with the two-way reach again (as
  before the fix), so a hovering target keeps one level. Acceptance on the probe runs (`S/review/scen-j1.json`
  `dip_*`, `aimgs_*`; `dipstats.py`, `shotlines.py`): no lean under 0 on a base-pose frame after an up-aimed shot
  (as now); miss at the release within 8° on aimed shots; the Rifleman and the Rail Gunner on one aimed level shot
  after shot; lean step per frame at most 6°.
- Evidence: `S/review/boards/dip/` (`ion_36-75.png`, `ion_shot_49-54.png`, `ion_impact_50-53.png`, `ion_92-99.png`,
  `*_cycle.png`, `rifle_gamescale_shots.png`), the logs `S/review/frames/{dip,aimgs}_*_{before,after}/aim.json`.

### 3. Runtime fix 2, the opening bases (d9c16bf)

Method: production builds of both trees (`vite build`, base `/ageborn/`, served by `vite preview`), a fresh browser
context per run (cold cache), CDP CPU 4x and network 1.6 Mbps down / 150 ms RTT (and 12 Mbps / 40 ms), phone 844 x 390
at DPR 2 (one desktop pair). The page boots under the throttle (Stone and Bronze, about 22 s), then the dev hook asks
for `quickBattle('standard.medieval')` (and `short.modern`); a sampler reads every ~50 ms the battle view's bases
(pending, alpha, mounts), the provider's live stand-in count, the countdown and the clock. Times are from the ask; the
battle screen is up at about 1.2-1.6 s. Script `S/review/fix2.mjs`, results `S/review/fix2/*/summary.json`,
`samples.json`, `responses.json`, screenshots `shot_*.jpg`.

| Run | Before (live): what the lane shows | After: what the lane shows |
|---|---|---|
| Medieval, 1.6 Mbps (1) | stand-ins 1.6 → 38.5 s, then the bases | **no base 1.4 → 18.6 s**, stand-ins 18.6 → 36.2 s, then the bases |
| Medieval, 1.6 Mbps (2) | stand-ins 2.1 → 37.3 s | **no base 1.2 → 18.5 s**, stand-ins → 36.7 s |
| Medieval, 1.6 Mbps (3) | stand-ins 1.7 → 36.3 s | no base 1.2 → 4.2 s, the bases fade in (no stand-in) |
| Modern, 1.6 Mbps | stand-ins 1.6 → 4.2 s | **no base 1.3 → 18.3 s**, stand-ins → 33.0 s |
| Medieval, desktop, 1.6 Mbps | stand-ins 1.5 s → past the run's 26 s | **no base 1.2 → 18.6 s**, stand-ins → past 26 s |
| Medieval, 12 Mbps / 40 ms | stand-ins 1.5 → 2.4 s | no base 1.6 → 3.0 s, fade in to 3.3 s (no stand-in) |

In every slow run the art wait gives up at 15.4-15.7 s ("3"), and the clock runs at 18.0-18.6 s.

- **Fast connection: the fix works as meant.** About 1.4 s of an empty slot during the art wait, then the real base
  fades in over 0.4 s, well before the countdown; no stand-in flash (live: 0.9 s of stand-ins, then a cross-fade).
- **Slow connection: worse than live.** In 4 of 5 slow runs the lane shows no base for about 17 s: the whole art wait
  and the whole "3, 2, 1, Fight!" countdown. No keep, no flag, no torch; the HUD is fully up meanwhile (both bases'
  bars at 100%, the cards, Council and Evolve, the clock frozen at 12:30), so it reads as **broken** (the base is
  missing), not as loading. At "Fight!" the stand-ins pop in anyway (the art wait gave up, as the commit intends) and
  stay until the real bases land at 33-37 s, as in live. Turrets: no mount markers in either tree until the battle
  runs (a pending base has no mounts, live's stand-in shows none either during the wait), so no difference there.
- **Cause: asked first, loaded last.** The base sheet's JSON arrives at 1.3-1.7 s, but its 42-44 KB PNG lands at
  32-37.5 s in 6 of 8 slow runs, after about 6-7 MB of unit sheets. World and unit sheets both load through Pixi
  `Assets.load`, whose image workers (4 here, `navigator.hardwareConcurrency`) take the newest request first
  (`WorkerManager._next` pops its queue). Asking for the base before the decks now puts its PNG at the bottom of
  that stack; in live it was asked after the decks and sometimes landed early (2.7 s in the Modern run). The same
  holds for VS's `prefetchMatch`, which asks for the base sheet with the unit sheets and waits at most 8 s.

**Verdict, fix 2: not as shipped. S1 ask before this release (or ship without d9c16bf):**

- **S1-a, bound the empty slot.** If the opening base sheet is not in about 1.5 s after the battle screen is up, draw
  the stand-in as live did (then cross-fade when the sheet lands). A slow load is then never worse than live, and a
  fast one keeps the clean fade-in.
- **S2-b, load the bases first for real.** Make the two opening base sheets (about 45 KB each) load before the decks'
  unit sheets: start the hold's unit requests once the base sheets are in (or after about 1 s), or load world sheet
  images outside Pixi's newest-first worker queue (`preferWorkers: false` for them, or a plain `fetch` plus
  `createImageBitmap`). At 1.6 Mbps and 150 ms the base would then land in well under a second, so the stand-in of
  S1-a would rarely show. Do the same in `prefetchMatch` for VS. Acceptance: at 1.6 Mbps / 150 ms / CPU 4x, the
  base PNG in under 2 s in 5 of 5 runs, both Medieval and Modern.
- Optional (nit) for the rare long wait: instead of nothing or the code stand-in, a soft interim in the base slot
  (a dust or haze bank at the base's footprint that the base fades in over), presentation only and a few KB.
- Crumble and collapse after a pending opening work: the player's own Medieval base, made from the sheet after a
  pending start, goes through 66/33/12% and collapses as live (`S/review/fix2/own_crumble_pair.png`).
- Evidence: `S/review/fix2/medieval_phone_wait.png` (live's stand-in vs the empty slot at 6 s; both at 18.3 s),
  `medieval_phone_timeline.png`, `fast12_open.png`, `crumble_after.png`.

### 4. Regression sweep

Future and Cosmic battles, phone and desktop at DPR 2, before and after on the same seeds (`S/review/scen-sweep.json`,
`scen-dmg.json`, the `down_*` runs in `scen-j1.json`):

- **Skins:** Synthwave, Kaiju Walker, Space Cadet, Chrome Rail and Grandfather Clock (Future), Starlight Legionnaire,
  Shadow Stalker and Classic Saucer (Cosmic) in mixed battles (`sweep_*`): all draw from their sheets, animate and
  die as before; only the three re-rendered skins differ.
- **Aim:** up-aimers as in item 2. Down-aimed flyers (Jetpack Trooper, Attack Drone, Star Fighter against ground
  troops): identical frame for frame before and after in these runs (their lines, -46° to -75°, are steeper than the
  down clips, so the new one-way rule never binds). The ground-only Antimatter Rifler: 210 of 210 frames identical.
- **Damage marks:** the Star Leviathan tracked from 100% to death (`dmg_lev_*`) and the Grandfather Clock from 100% to
  death (`dmg_clock_*`): marks and sparks on visible surfaces at every stage, on the new folds and beside the new
  dial; HP curves identical before and after (the sim is untouched).
- **Bases' crumble and collapse:** Future and Cosmic bases with four turrets through 60/30/10% and a collapse, phone
  and desktop (`base_*`): the same as live; the only pixel differences are flyers whose lean changed by the aim rule
  (an Attack Drone and a Star Fighter, a few degrees). In the app after a pending opening, the player's own Medieval
  base crumbles and collapses as live (item 3).
- Nothing broken by the fixes beyond what items 2 and 3 report.
- Evidence: `S/review/boards/sweep_*`, `base_*_pair.png`, `dmg_lev_stages.png`, `dmg_clock_stages.png`,
  `diff_base_*.png`.

### What I could not check

- Real devices (iPhone Safari, Android Chrome): all runs are Chromium with SwiftShader WebGL on this machine.
- The real network to GitHub Pages: fix 2 was measured on local production builds with CDP throttling (HTTP/1.1,
  six connections). The newest-first order is in Pixi's worker queue, so it holds on Pages too, but the exact times
  will differ.
- The VS flows (online Battle, War Path) on a slow network: not measured; from the code, `prefetchMatch` asks for
  the base sheet together with the unit sheets and VS waits at most 8 s, so a slow link can still open on a pending
  base there.
- A down-aimed shooter whose line lies between its level and down clips (the one-way rule would bind): not hit by
  these runs.
- Frame time and the memory e2e were not re-run (the sheets moved at most +0.6% in pixels; the runtime fixes add no
  textures). Sound was not judged. The Carbineer was not measured (the Rifleman stands for the brief's one Industrial
  or Modern rifleman).

## Verdict, job 1 (summary)

| Fix | Verdict | Asks |
|---|---|---|
| W4 review's fixes (1d64c8a) | **PASS** (6 items, mean 3.56 → 3.83, none under 3) | nit A (Leviathan fold lips) |
| Rifle dip (97eb915) | **PASS for the release** (no dip, no sign flip) | **S2**: shot alignment (20-27° off the tracer) and the Rifleman's and Rail Gunner's shot-to-shot rock |
| Opening bases (d9c16bf) | **Not as shipped**: fine on 12 Mbps, ~17 s empty base slot at 1.6 Mbps | **S1**: fall back to the stand-in after ~1.5 s; **S2**: load the base sheets first; nit: a haze interim |

Counts: 6 art items scored (6 pass); 2 runtime fixes (1 pass with an S2, 1 needs an S1); asks: 1 S1, 2 S2, 2 nits.

## Job 2: the gate for world wave A part 2 (Stone and Bronze)

Under review: `main-ipy06f` 05148a9 with WORLD-A's part 2 (29fafd4 Stone base S2, ef86ffe the 22 decorations, ee1cf34
and 7602333 the six base skins, 4577f27 the scene birds and Glacier Valley, 91fdfd6 the code flocks, 78d718b the
evidence). Before = 9183c2c (live). WORLD-A's claims: `docs/art-round/reports/world-a.md` (35 items, wave 3.05 →
3.51, nothing under 3).

Method: my own captures of both trees on the same seeds, at DPR 2, phone 844 x 390 and desktop 1280 x 720, game scale
(923 and 1,400 lu across), x3 crops; the battle through the probe page (`S/review/j2/scen-j2.json`): each base and
skin with turrets on all eight mounts and a fort per side, crumble 0-3 on both sides and the blue side's collapse; the
decorations three per side on the bases' anchors; the five scenes over the birds' loop (a 16-frame burst for the flap
and a sparse run for the drift). Customize and Home through `tools/art/screenCapture.mjs`. Sheet boards (before above
after, composed as the game draws them at 1.83 px/lu) with `S/review/j2/wboard.py`.

### Checks I ran myself (no browser)

- `look_world.py` on all 35 sheets (22 decorations, the Stone base, 6 skins and their 6 kits) against 9183c2c:
  **no failure** (contract, pixels, colour, team per frame and visible, orange). Output
  `S/review/j2/metrics/look_world_all.json`. The numbers match WORLD-A's report (for example the Stone base's
  visible team 6.60% (6.55), orange 0.80 / 6.83 (0.80 / 6.77); the Ziggurat's orange 4.89 / 5.75 (13.47 / 13.39); the
  Knight Helm's visible team 30.56% (19.96), the Knight Statue's 18.50% (10.42)).
- `scenes/sizes.py`: OK; the five scenes 72.4-100.8 KB of 110, colour rule at most 1.07% on a strip.
- **Budgets:** decoration atlas `thumbs.webp` 89,620 B (87.5 KiB of 90, +10.2 KB over live); base-skin thumbnail
  atlas 64,476 B (63.0 KiB of 70); skin sheets 44.6-85.3 KiB of 100 (the Bone Lodge 48.2 → 85.3, the Acropolis
  46.3 → 77.3, the Ziggurat 63.5 → 76.5, the Mossy Den 49.4 → 60.1, the Colossus 39.8 → 44.6, the Frost Cave 54.6 →
  46.9); kits 9.1-10.7 KiB of 15. **All within budget.**

### Scores (provisional, written as I go; the Customize screens, the flocks in the app and the frame time are still running)

| Group | Item | Before: SS MAT SHD OUT READ MOT (mean) | After (mean) | What holds it back |
|---|---|---|---|---|
| Base | Stone base (S2) | 3.5 3.0 3.6 3.8 3.4 3.5 (3.47) | 3.8 3.5 3.9 3.8 3.9 3.5 (3.73) | the strata stop at the turret boxes, so the column under the mounts reads plainer; the bands' lit lips are one weight (at desktop scale a little like drawn lines); the rock between bands is a flat fill |
| Decoration | Fern | 2.7 2.8 2.9 3.0 3.0 3.1 (2.92) | 3.4 3.4 3.5 3.2 3.4 3.1 (3.33) | the toadstools (5-7 lu) sit at the mound's front edge: a small pale accent at 50 px; the soft prop line |
| Decoration | Lion Statue | 2.7 2.8 2.9 3.0 2.9 2.9 (2.87) | 3.5 3.4 3.6 3.2 3.5 2.9 (3.35) | the darker mane reads; the marble ball on a marble plinth is a weak value step; no idle |
| Decoration | Knight Statue | 2.8 3.0 3.0 3.1 3.0 3.1 (3.00) | 3.6 3.5 3.6 3.3 3.7 3.1 (3.47) | the team-dark tabard is the strongest new shape of the batch; the grey body still close to its plinth |
| Decoration | Wise Owl | 2.9 3.0 3.0 3.1 3.1 3.1 (3.03) | 3.4 3.5 3.6 3.2 3.4 3.1 (3.37) | the gilt plate reads gold on dark; small (9 x 3.4 lu); the verdigris body stays mid-value |
| Decoration | Star Walker | 3.0 3.0 3.0 3.1 3.2 3.1 (3.07) | 3.4 3.0 3.0 3.1 3.3 3.1 (3.15) | shipped look: no lifts; the lilac planet reads on the dark plinth |
| Decoration | Hide Banner | 2.8 3.0 3.0 3.0 3.0 3.2 (3.00) | 3.0 3.0 3.0 3.0 3.0 3.2 (3.03) | shipped look; the cairn at the pole's foot is grey on the grey-brown ground and does not read at 50 px |
| Decoration | Royal Standard | 2.9 3.0 3.0 3.1 3.1 3.2 (3.05) | 3.1 3.0 3.0 3.1 3.1 3.2 (3.08) | shipped look; the two-step foot inside the old outline is barely a change at game scale |
| Decoration | Regiment Colours | 2.9 3.0 3.0 3.1 3.1 3.2 (3.05) | 3.2 3.0 3.0 3.1 3.1 3.2 (3.10) | shipped look; the stone step and iron collar read as a grey band on the pole's foot |
| Decoration | Neon Banner | 3.0 3.1 3.1 3.2 3.2 3.3 (3.15) | 3.2 3.1 3.1 3.2 3.2 3.3 (3.18) | shipped look; the mint display on the foot reads as a thin mint line |
| Decoration | Iron Brazier | 2.8 3.0 3.0 3.0 3.0 3.3 (3.02) | 3.6 3.5 3.6 3.3 3.7 3.3 (3.50) | the pale hearth stone gives the prop a clear base and a value step; the best of the batch |
| Decoration | Gas Lamp | 2.8 3.0 3.0 3.0 3.0 3.1 (2.98) | 3.2 3.4 3.5 3.2 3.2 3.1 (3.27) | the sign (5.4 x 3.8 lu, about 10 x 7 device px) beside the dark post reads as a speck |
| Decoration | Plasma Brazier | 2.9 3.0 3.1 3.1 3.1 3.3 (3.08) | 3.4 3.5 3.5 3.2 3.4 3.3 (3.38) | the chrome collar reads as a light band; the orb and post as before |
| Decoration | Mammoth Tusks | 2.8 3.0 3.0 3.0 3.0 3.0 (2.97) | 3.2 3.0 3.0 3.0 3.1 3.0 (3.05) | shipped look; the dark knot at the crossed tips reads as a dark apex |
| Decoration | Knight Helm | 2.9 3.0 3.0 3.1 3.1 3.2 (3.05) | 3.6 3.1 3.0 3.1 3.5 3.2 (3.25) | shipped look, but the team heater shield on the post is a real new shape (and +10.6 points of team) |
| Decoration | Golden Cup | 2.8 3.0 3.0 3.0 3.0 3.0 (2.97) | 3.4 3.5 3.5 3.2 3.4 3.0 (3.33) | the green laurel at the bowl's foot reads; no idle |
| Decoration | Star Trophy | 2.9 3.0 3.1 3.1 3.1 3.2 (3.07) | 3.2 3.4 3.5 3.2 3.3 3.2 (3.30) | the cream moon on the pale orbit ring is a weak value step: it reads as a brighter part of the ring |
| Decoration | Shield Rack | 2.9 3.0 3.0 3.0 3.0 3.0 (2.98) | 3.2 3.0 3.0 3.0 3.0 3.0 (3.03) | shipped look; the steel helmet on the post reads as a grey smudge over the crossed blades |
| Decoration | Olive Tree | 2.7 2.8 2.8 3.0 2.9 3.0 (2.87) | 3.5 3.5 3.5 3.2 3.5 3.0 (3.37) | the pale amphora at the trunk's foot reads; the canopy clumps take a lit top |
| Decoration | Topiary | 2.6 2.8 2.9 3.0 2.9 3.0 (2.87) | 3.5 3.5 3.6 3.2 3.5 3.0 (3.38) | the white dove is a clear value step on the dark hedge |
| Decoration | Potted Cactus | 2.8 3.0 3.0 3.0 3.0 3.0 (2.97) | 3.1 3.4 3.4 3.2 3.2 3.0 (3.22) | the pup is green on green: no value step at 50 px |
| Decoration | Bonsai | 2.8 3.0 3.0 3.0 3.0 3.0 (2.97) | 3.5 3.5 3.5 3.2 3.5 3.0 (3.37) | the pale scholar's stone with its dark hole reads in the tray |
| Decoration | Crystal Flower | 2.8 3.0 3.0 3.0 3.0 3.2 (3.00) | 3.4 3.5 3.5 3.2 3.4 3.2 (3.37) | the shards give the pot a crown; they share the bloom's pale mint |
| Base skin | Frost Cave | 3.4 3.0 3.2 3.5 3.3 3.3 (3.28) | 3.6 3.4 3.6 3.5 3.6 3.3 (3.50) | the strata replace the dark flat stones; the grey rock is still large and plain between the ice |
| Base skin | Mossy Den | 3.7 3.2 3.2 3.5 3.5 3.4 (3.42) | 3.7 3.5 3.5 3.5 3.6 3.4 (3.53) | a finish change (the trunk's core shadow, moss clumps): small at game scale |
| Base skin | Mammoth Bone Lodge | 3.7 3.2 3.2 3.4 3.4 3.5 (3.40) | 3.7 3.5 3.5 3.4 3.4 3.5 (3.50) | the bones are cleaner and whiter, but the skull pile stays busy at phone scale; sheet 48 -> 85 KB for a small step |
| Base skin | Gilded Ziggurat | 3.7 3.3 3.3 3.5 3.5 3.5 (3.47) | 3.7 3.5 3.5 3.5 3.7 3.5 (3.57) | the duller terracotta clears the blue side of orange (13.5 -> 4.9%) but the tiers lose a little warmth |
| Base skin | Acropolis Temple | 3.7 3.2 3.2 3.5 3.5 3.5 (3.43) | 3.7 3.4 3.7 3.5 3.6 3.5 (3.57) | the cliff's masses are modelled now (the clearest step of the six); the marble temple as before |
| Base skin | Colossus Lighthouse | 3.8 3.4 3.3 3.6 3.6 3.6 (3.55) | 3.8 3.5 3.5 3.6 3.6 3.6 (3.60) | a finish change on the tower and blocks; nearly the shipped look at game scale |
| Scene | Stone classic: crows | 2.3 2.8 2.8 3.0 2.0 3.0 (2.65) | 3.5 3.2 3.2 3.4 3.8 3.7 (3.47) | birds now (V, M, down, glide); 15-20 CSS px, soft at the props atlas' density |
| Scene | Glacier Valley: eagle, crevasses | 3.0 3.0 3.2 3.2 2.8 3.0 (3.03) | 3.5 3.2 3.3 3.4 3.6 3.6 (3.43) | the eagle soars broad and dark over the ice; the crevasse rows vary but still read as rows of dashes |
| Scene | Sabre Savanna: vultures | 2.3 2.8 2.8 3.0 2.0 3.0 (2.65) | 3.5 3.2 3.2 3.4 3.8 3.6 (3.45) | birds now; dark on the pale sky |
| Scene | Aegean Harbour: gulls | 2.3 2.8 2.8 2.8 2.0 3.0 (2.62) | 3.5 3.3 3.2 3.2 3.6 3.7 (3.42) | gulls now (white, grey wings, dark tips); pale on a pale sky, so the edge is soft |
| Scene | City Siege: crows | 2.3 2.8 2.8 3.0 2.0 3.0 (2.65) | 3.5 3.2 3.2 3.4 3.8 3.6 (3.45) | birds now, dark on the walls |
| Flocks | Code flocks (six ages) | 2.2 2.5 2.5 3.0 1.8 3.0 (2.50) | 3.6 3.1 3.1 3.4 3.9 3.7 (3.47) | a school of fish became a flock of birds in loose V, each in its own phase |

Provisional part mean over 35 items: 3.03 → 3.36 (decorations 3.00 → 3.27, the 14 lifted 3.36, the 8 kept 3.11; everything but the decorations 3.09 → 3.51). No item under 3 in SS, MAT, SHD, OUT or READ.
