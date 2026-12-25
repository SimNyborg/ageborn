# FIX55-WORLD: P1 WORLD, "the world fits the age"

Package 5.1 of `docs/design-history/item55-audit-2.md`: art-1 (S1), art-5 and art-6 (S2), art-3 (S2), art-9 (S3),
art-11 (S3). Branch `fix55-world`, from `main-ipy06f` at b4be0cc0, with `main-ipy06f` merged in before the push.

## Round 1 (first push)

READY FOR REVIEW: 36e9670f593b4698a7ed20b5290b8f70db9fafb0 all six items (art-1, art-11, art-3, art-9, art-5, art-6) and the main.tsx line

### What was built, one commit per item

| Commit | Item | What |
|---|---|---|
| f6b9872d | art-1 | The age owns the lane ground. `src/visuals/ageGround.ts` maps every age to a ground of its own (`AGE_GROUND`), the scenes that are a different place keep theirs (`SCENE_GROUND`: Desert Airbase, Nebula Shipyard, Basalt Moon, Ringed Giant). The backdrop draws one ground piece per half and cross-fades them at the seam like the layers above. The arena keeps the weather and gets a verge strip of props along the lane's back edge, never in the walking lane, shown only on grounds that take it (`VERGE_ON`). Four new Blender grounds (Stone trail, Bronze road, Desert apron, Future promenade) and eight verge strips. The provider keeps each opening scene's ground and the arena's verge for the match and releases the rest. |
| 71a108fd | art-1 | `tools/art/groundSheet.mjs`, the V2 contact sheets. |
| 06bfa4eb | art-11 | The Legendary walks out onto its own age's scene from a stone plinth (rarity inlay, squash on landing). The scene is leased during the plan beats (`provider.sceneLease`); if it is not ready at the drop, the old zigzag lane is the fallback. |
| aafaa131 | art-3 | The moor hawthorn: a trunk visible above the troop band, a crown about 2:1, twigs up and leeward. |
| 18f6dc59 | art-1 | Nebula Shipyard's deck is its own ground kind: no arena weather, only the Orbital Ring's verge (Frostfang's snow fell on a floor in open space). |
| a0760bcd | art-9 | Troy camp: ridge tents and two beached black ships. Stone: hide tents without crossed pole tips (bound top, smoke hole, weight stones); the savanna tent moved out from behind the acacia. Modern: the narrower plane crown. Cloud sets per age family (see "Cloud sets" below). |
| 64e3a612 | art-5, art-6 | The late skies (see V5 below). |
| 36e9670f | art-1 | `src/app/main.tsx`, one line: each battle reads the arena from the live save, not the boot save. |

### Decisions

- **Scene ids are stable.** No scene was renamed or moved; Basalt Moon is still `cosmic/classic` on disk.
- **The verge rule by ground kind** (`soil`, `paved`, `moon`, `deck`): tar seeps only on soil, snow drifts on soil and
  paved ground, the space beacons on paved ground, the Moon and the deck. Weather does not fall on the Moon or the deck.
- **The diorama and the Customize previews** use the arena `none` (`DIORAMA_ARENA`): an age's own ground with no
  weather or verge, so a preview shows the age, not an arena.
- **Ringed Giant's "amber" bands** are warm tans and cream, not saturated amber. Saturated amber sits in the red team's
  hue band and failed the A11 colour rule (14.7% of the back strip); every band is now under 40% saturation and reads
  warm against the blue-grey void.
- **Spire City's sky top** is a step less saturated than a postcard blue for the same reason (the thumbnail failed the
  rule at 3.5%).
- **Nebula Shipyard's mint lamps became sodium**, and the deck ground (`orbital_ring`, used by no other scene) was
  warmed to match. The craft's own running lights stay mint (the age's signal colour).
- **Cloud sets.** The runtime clouds now come in four sets, one per age family (heaps: Stone, Bronze; towering cumulus:
  Medieval, Gunpowder; flat banks: Industrial, Modern; lenses: Future, Cosmic), chosen per half like their tint.
  Honest note: in a battle at 16:9 these clouds sit above the frame (measured: screen y -177 to -445 px at 1280x720),
  and every shipped scene paints its own clouds into its sky. So the clouds a player sees were already each scene's own;
  the runtime sets show only on taller screens (tablets) and in views with more sky.
- **Basalt Moon's lander** stands at the column tower's foot (not on top of it): item 15 section 3.2 puts the outpost
  "under the basalt pipes", and a lander on a column top would not read as landed.

### Measurements

Memory (`tests/e2e/memory.spec.ts`, Chromium at DPR 2, budget 600 MB), measured on the art-1 build against the base:

| Case | Base b4be0cc0 peak | art-1 peak | Backdrop share (base, art-1) |
|---|---|---|---|
| G7 long Standard War | 453 MB | 460 MB | 35, 36 MB |
| Test profile Standard War | 519 MB | 516 MB | 43, 36 MB |
| Customize every age, then a War | 515 MB | 517 MB | 65, 77 MB |

All within noise except about +12 MB of backdrop in the Customize case (two grounds and a verge decoded per match
instead of one ground). No HD textures were added.

On the final tree (all six items and `main-ipy06f` merged), the same spec passes all four tests: peaks 463 MB (G7 War),
513 MB (test profile War) and 507 MB (Customize then War), backdrop shares 36, 36 and 77 MB. The walkout's stage (one
age's scene and its ground, leased only for a Legendary and released when the show closes) is not in these runs: the
spec skips through the capsule show.

Scene budgets (`art/blender/world/scenes/sizes.py`): every scene under 110 KB and the colour rule; `checks.json`
rewritten with each art commit.

Tests on the final tree: full vitest 523 files, 10,722 passed, 3 skipped, 0 failed; `npm run typecheck` and
`npm run lint` clean; `npm run build` green.

### Captures (all inspected)

- V2, the ground contact sheets at 844x390: `docs/reports/fix55-world/ground-sheet.jpg` (every age on its classic
  scene) and `ground-pairs.jpg` (neighbouring ages, the seam cross-fade).
- art-11: `docs/reports/fix55-world/walkout-1280x720.jpg`, `walkout-844x390.jpg`.
- V5, the late skies: `docs/reports/fix55-world/v5-spire-city-1280x720.jpg`, `v5-skyway-1280x720.jpg`,
  `v5-basalt-moon-1280x720.jpg`, `v5-ringed-giant-1280x720.jpg`, `v5-nebula-shipyard-1280x720.jpg`, and all five at
  844x390 in `v5-late-skies-844x390.jpg`.
- Checked in the game but not committed (scratch only): Misty Moor at both sizes (art-3), Bronze City Siege at
  1280x720, Modern classic, the Stone scenes.

### Not done, or worth knowing

- **No unit test for the walkout stage or `sceneLease`.** The capsule's textures need a DOM canvas; the walkout was
  checked with Playwright on the capsule bench (`?dev=1#capsuleBench/legendary-first`, `legendary-repeat`).
- **The contact sheet is a tool, not a test.** It is run by hand and its sheets are committed.
- **`public/art/ground/tar_pits.webp` and `frostfang.webp` stay on disk** although no lane uses them now:
  `tools/splash/build_troops.py` and `art/blender/styles/realistic/backdrops/tar_pits.py` still read them.
- **One line outside my paths:** `src/visuals/cosmetics/backdropPreview.ts` passes `'stone_trail'` where it passed
  `'tar_pits'` to `paintGround`, because ground palettes are keyed by ground id now. Nothing else there changed.
- No sim change: goldens, `SIM_VERSION` and hashes are untouched. No `package.json` or lockfile change.

### Questions for the owner

None that block. When you look at V2 and V5: does Ringed Giant's planet read warm enough? The colour rule keeps it
from a strong amber; if you want it stronger, the rule would need an exception for that one planet.
