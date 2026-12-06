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
- Done: item 1 scored; item 2 measured (first batch). Next: item 2 with the aim line, the sweep (item 4), then fix 2
  on production builds under throttling.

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

(in progress; see State)

### 3. Runtime fix 2, the opening bases (d9c16bf)

### 4. Regression sweep

### What I could not check
