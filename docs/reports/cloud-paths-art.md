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


## Round 2 (answer to docs/feedback/paths-art.md round 1, FIX)

Merged origin/main-ipy06f first (only `docs/decisions.md` conflicted; both sides kept).

1. **Troop pips: one plate per line and side.** Every ranked troop still gets its plate at spawn (its own snapshot of
   the line's ranks), but only the line's foremost living troop shows it: the pips on a dark pill in the team colour,
   at 1.5x, 4 lu under the role glyph and trim. The plate sits in the troops' own layer above every ground troop, so a
   crowd never hides it, and is placed on its carrier each frame. The carrier keeps it until it dies (its `die` clip or
   `dieWith`) or another troop of the line leads it by 40 lu; the plate fades over in 160 ms (at once with Reduce
   motion). Tests: two troops of one line give one plate; a dying leader hands it on; two troops trading the lead every
   three ticks by 12 lu cause no swap (`src/render/test/councilMarks.test.ts`). The per-frame pick runs from the plates'
   own `onRender` (once a frame), so it needs no new battleView call.
2. **Wall courses never cover the door.** The run starts at the gate's outer edge: `gateLu + 5` to `gateLu + 46` on seven
   bases, `+10` to `+48` on the Star Ark, whose ramp reaches further out. Checked on one sheet of all eight, healthy and
   damaged (`?dev=1#council/sheet=bases&crumble`; `p3r2-bases-0915.jpg`, `p3r2-bases-damaged-0915.jpg`): every door,
   ramp and pad stays clear. The gunpowder course became a battered stone revetment (the earth bank read as a green
   pyramid on a short run).
3. **Turret bands belong to the turret.** Bronze (cast, raised bead, verdigris), Medieval (forged strap, square nails,
   hammered dents) are now ring segments that follow the foot, with the A11 outline, a darker lower third and a 1 px
   key-light highlight on the upper left. Gunpowder (cooper's hoop, brass studs), Industrial (lapped boiler plate,
   rivet row) and Modern (steel clamp ring with a bolt lug) are collars of a stepped plinth under the foot, below the
   team cloth, one step lower and wider per rank. Stone, Future and Cosmic are as they were.
4. **Nothing at rank 0:** no plate, no sockets; rank I brings the plate with its pip (it pops in with the pip).
5. **Stamp:** the dust sits behind the plate and the bands and starts 60 ms later; the ring is twice as bright (a wide
   team-colour stroke with a white core); Lite has no dust at all.
6. **Lazy loading:** the drawing (`councilMarksArt.ts` + `councilLooks.ts`, 21.9 KB) and the render sync
   (`councilMarksSync.ts`, 3.7 KB) are their own chunks, loaded only when content has turret paths; `councilMarks.ts`
   in visuals and render are thin shells. Production build against origin/main-ipy06f: `provider` 675,923 B against
   677,317 (−1.4 KB), `index.js` 2,540,985 against 2,541,791 (−0.8 KB), `index.css` +320 B (`paths.css`).
7. **Tray with the battle frame:** battle-frame is not on main-ipy06f yet, so left as ruled.

**Bars, measured:** draw calls at 844 x 390 with every mark (eight turrets at III, both walls, 14 troops a side): 42
against 43 with the same scene unranked; switch off changes nothing (the thin shells make nothing on live content;
chunk sizes above). The crowd at 844 x 390 and 1280 x 720 (`p3r2-crowd-phone.jpg`, `p3r2-crowd-desktop.jpg`): one plate
per ranked line. The eight turrets on one sheet at 0.915 (`p3r2-turrets-0915.jpg`).

**A limit to know:** on a phone the ground sits 12 px above the tray, so a plate under a troop on one of the front rows
can reach the tray's top edge (the role rings do too). Moving the plate elsewhere would break the placement the review
asked for, so it stays; if it matters in play, a smaller pill on compact layouts is the easy step.

Checks: typecheck, lint, the whole vitest suite and `npm run build` pass; `councilPips.spec` 14/14 (unchanged CSS since
round 1).

READY FOR REVIEW 6a9f420
