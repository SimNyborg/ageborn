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
chunk sizes above). The crowd at 844 x 390 and 1280 x 720 ((round 2 pictures, replaced in round 3). The eight turrets on one sheet at 0.915 (`p3r2-turrets-0915.jpg`).

**A limit to know:** on a phone the ground sits 12 px above the tray, so a plate under a troop on one of the front rows
can reach the tray's top edge (the role rings do too). Moving the plate elsewhere would break the placement the review
asked for, so it stays; if it matters in play, a smaller pill on compact layouts is the easy step.

Checks: typecheck, lint, the whole vitest suite and `npm run build` pass; `councilPips.spec` 14/14 (unchanged CSS since
round 1).


## Round 3 (answer to docs/feedback/paths-art.md round 2, FIX for the troop plate)

1. **Your own lines draw no plate on the lane.** `CouncilMarksSync.unit` makes nothing for the player's side; your
   ranks stand on your cards in the tray, one per line. The sync takes the player's side as an optional argument
   (default 0); `docs/requests/paths-art-battleview.md` now also asks battleView to pass `this.mySide`.
2. **Only the enemy's ranked lines are marked:** one plate per line on its leader, on the leader's HP bar row at its
   left end, 1.2x, the same pill, the same carrier rule (40 lu lead, 160 ms fade). The plate's right edge sits 14 lu
   left of the bar: the state icon (burn, stun, ...) that `signatureFeel.ts` draws on the bar's left end takes the
   first 5 px plus its own width, so the plate never covers it; the bar itself and the Heavy flag (over the head) are
   clear by construction. The plate follows the bar's own placement (head anchor, `overheadLiftLu`) and the bar width
   battleView uses (`barWidthLu`). It shows the highest rank of the line seen on the field; a higher one (a newly
   trained troop after the enemy researched) pops in on the leader's plate (1.6x to 1.2x, 260 ms; a fade with Reduce
   motion). Tests (`src/render/test/councilMarks.test.ts`): side 0's ranked lines give no plate; side 1's give one
   each, placed left of the leader's bar on its row; a dying leader hands the plate on; two troops trading the lead do
   not make it jump.
3. **The 8 px:** measured in the paths preview with 28 troops and Infantry III, Ranged II and Heavy I on both sides
   (a production build cannot run `paths=1`, so this is a dev measurement, not an e2e spec): the plates' tops are
   147-176 px under the HUD's top bar at 844 x 390, 138-165 px at 667 x 375 and 265-297 px at 1280 x 720. The bar row
   the plate shares sits where the layout already keeps HP bars under the top bar.
4. **Your own rank-up in the battle:** the tray card's pip now lands from 2.2x with a ring of the team colour round it
   (420 ms; a fade with Reduce motion), and the "Research complete" banner plays as before. Probed frame by frame in the
   preview after a grant: scale 2.2 at 8 ms, 0.83 at 126 ms, 1.0 at 360 ms, with the team ring fading out. My still
   screenshots in the software renderer arrive after the 420 ms, so I have no picture of it; the banner carries the
   moment in the battle and the card says which line, and I judge the two together enough.
5. **The Stone nit:** left as it is (the pole reads as planted in the wall).

Pictures (old ones that showed plates under your own troops are deleted): `p3r3-crowd-844.jpg`,
`p3r3-crowd-667.jpg`, `p3r3-crowd-1280.jpg` (28 troops, three ranked lines a side, only orange plates) and
`p3r3-enemy-plates-dpr2.jpg` (the III plate left of a burning troop's state icon and bar).


## Round 4 (follow-ups after the round 3 PASS)

Merged origin/main-ipy06f first (battle-frame is in; only `docs/decisions.md` conflicted, both sides kept).

1. **Tray pips with the new battle frame** (round 1 finding 4): with `data-frame="2"` on the cards' tightest size
   (cards container up to 400 px, the 667 x 375 tray) the row goes under the price pill at the card's left edge, on the
   hair line above the eyes, not beside the icon across them. 568 x 320 keeps its row at the card's foot and 844 x 390
   its column under the icon. `councilPips.spec` gained the `frame=2` cases at 568 x 320, 667 x 375 and 844 x 390, with
   and without the tightest tray: 20/20 pass (`p3r4-tray-frame2.jpg`).
2. **battleView:** the two lines of `docs/requests/paths-art-battleview.md` are in (the wall courses in battle through
   `councilMarks.base(...)` in `syncBases`, and `this.mySide` passed to the sync). Nothing else in the file changed;
   on live content both are a null check. Walls in a real battle: `p3-base-dpr2.jpg` (retaken without the dev loop).
3. **Nit 1:** the plate now sits 17 lu left of the HP bar (3 lu more than round 3), so it keeps 3 lu from a Heavy
   leader's chevron tag.
4. **Nit 2:** once per player (`ageborn.hud.enemyRankHint`, as `ageborn.hud.fortHint`), the first time an enemy line
   with a rank is on the lane, one line under the top bar: "Enemy upgrade: this line is rank II" with the real rank
   (`paths.hud.enemyRank`). It waits until no moment, research card, power or Fort hint or tutorial bubble is on screen
   (checked twice a second, quiet for two checks), shows 4.5 s and fades; never in read-only or hint-free matches. It
   mounts from the tray's first card (`CardPips`, my file) and draws into the HUD root through a portal, because the
   tray clips its cards. Tests: the rank read from the enemy's research and scouted lines; shown once, with the real
   rank, not with hints off (`src/ui/hud/test/cardPips.test.tsx`). (Picture replaced in round 5.) The hint is
   live-bundled HUD code (`TurretPath.tsx`), about 1 KB, and renders nothing without paths.

Checks: typecheck, lint, the whole vitest suite (12,304 passed) and `npm run build` pass; `councilPips.spec` 20/20.


## Round 5 (the enemy hint's words)

1. **The hint names the pips and the line.** `paths.hud.enemyRank` is now "Enemy pips: their upgrades. Their {cls} is
   rank {rank}." `foeLaneRank` returns the enemy line with the highest rank as `{ rank, cls }`, and `cls` is the class
   name the tray cards use (`ui.class.*`), so it reads "Their Infantry is rank II". I wrote "Enemy pips" rather than
   the review's "Orange pips": in the Blue/Yellow preset the enemy's pips are yellow, and the colour would then be
   wrong. It leads with the keyword and a colon, sentence case, no exclamation mark or dash, and it fits one line at
   667 x 375 (`p3r5-enemy-rank-hint-667.jpg`, frame 2). The test checks the real class and rank.
2. **Quiet check:** `screenBusy()` also waits for the emote and quick-chat bubbles (`.hud-bubble`), which hang from
   the side panels under the top bar, where the hint shows.

Checks: typecheck, lint and the touched tests (`src/ui/hud/test`, `src/i18n`, `tests/integrity`: 428 passed).

READY FOR REVIEW c53156b
