# PATHS-ART report (item 12 P3): the upgrade paths' final art and marks

Branch `paths-art`, behind `LIVE_UPGRADE_PATHS` (off). Brief `docs/briefs/paths-art.md`. The session was stopped by
the weekly usage limit on 2026-12-28 and resumed on 2027-01-01 (first push then: the work in progress, merged with
`main-ipy06f`).

## What is done

- **Final looks per age, code-drawn vector** (`src/visuals/councilLooks.ts`, new; `src/visuals/councilMarks.ts`):
  - `fx.council_pip`: the same pip in every age (one vocabulary with the tray), outline in the team colour darkened
    (A11), sitting in the age's mount plate; empty places are sockets in the plate.
  - `turret.path.band`: a strap per rank round the turret's foot in the age's material, width measured from the art.
  - `turret.path.heavy`, `turret.path.tar`: the age's heavy shot and tar vessel beside the foot (eight ages each).
  - `base.walls.1`, `base.walls.2`: wall courses of the age on the base's lane-facing foot, Keep Walls crowned.
  - `COUNCIL_MARK_VISUALS` has all six A.6 ids and no `proto-item12` tag: the release check
    (`src/visuals/test/councilMarks.test.ts`) passes with the switch on or off.
- **Rank-up from state** (`src/render/councilMarks.ts`): the sync reads ranks, branches, the turret's age and the
  wall picks each frame; a higher rank than drawn plays the stamp (squash and spring, the band drops on, pip pop, a
  light ring, dust; the part pops at III; a wall course rises). Reduce motion fades the new piece in; Lite drops most
  dust. A modernised turret takes its new age's look without a stamp. New `CouncilMarksSync.base(...)` for the walls.
- **N2:** tray pips without the dark pill, as a short column under the icon beside the face (phone and desktop); the
  tightest trays keep the row beside the icon. `tests/e2e/councilPips.spec.ts`: 14/14 pass.
- **N3 final look:** the battle stamp above; the tray keeps its 1.35 stamp (it sits by text).
- **Contact sheet** `?dev=1#council/age=<age>&zoom=<z>&t=400`: troops, every turret of the age at 0/I/II/III Heavy/III
  Tar for both teams, and the age's base with 0/1/2 courses and ranked turrets on its mounts; `stamp=1` replays every
  rank-up, `reduce=1` with Reduce motion, `turrets=` and `nobase` trim it.
- **Draw calls:** the marks' Graphics join the sprite batch (see decisions). 844 x 390 paths preview, software GL:
  42 draw calls a frame with every mark against 57 before P3 (unranked plates only, which broke the batch); frame
  time median 36 ms / p95 50 ms against 34 / 45 ms (software renderer, noisy; no gate file exists for this, so these
  were measured with a WebGL call counter over 120 frames).
- **Switch off:** nothing live changes. The marks are made only on content with turret paths; `paths.css` rules apply
  only to `.hud-card-pips` and the popover, which render only with paths; `upgradeFx.ts` is unchanged.

## Requests filed

- `docs/requests/paths-art-battleview.md`: one line in `battleView.syncBases` so the wall courses show in battle.
- `docs/requests/paths-art-contract.md`: `setAge?` and the `'base'` kind in `contracts/art.ts` and `provider.ts`
  (types only; today's provider already passes them through).
- `docs/requests/paths-art-sound-cue.md` and the prompt brief `docs/art-round/paths-sounds.md` (`turret_rank`,
  `turret_branch`).

## Verified

- typecheck, lint, the whole vitest suite (12,129 tests; one failure in `tests/integrity/rims.test.ts` from my first empty-pip ring, fixed with an opaque ring, then 15/15) and `npm run build` pass.
- Playwright: contact sheets for all eight ages at 2 px/lu and Stone at 0.915; battle shots on
  `?dev=1&sig=1&paths=1` at 844 x 390 (DPR 1 and 2) and 1280 x 720 with Reduce motion; a rank-up mid-stamp; the
  walls in battle through a dev loop that calls the requested line.
- Screenshots (JPEG, `docs/design-history/item12-shots/`): `p3-battle-phone.jpg`, `p3-battle-desktop-reduce.jpg`,
  `p3-base-dpr2.jpg`, `p3-turrets-per-age.jpg`, `p3-tray-pips-phone.jpg`, `p3-sheet-stone-0915.jpg`.

## Not done / open

- Walls in the real battle wait for the battleView line (request above); the sound waits for its render and cue.
- Baked turret parts under `art/blender/`: not started, as the brief says (they need `provider.ts`, mint-art's).
- The mid-stamp light ring is faint in screenshots from the software renderer; judged acceptable, worth a look on a
  real phone.

## Questions for the orchestrator

- The wall run is fixed in lu (78 behind the gate to 20 past it), fitted to the eight bases' shared foot. If a base
  skin has a very different foot, a per-base run could come from the base sheet's metadata later (mint-art's files).

READY FOR REVIEW 4ba3b36
