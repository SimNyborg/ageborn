READY FOR REVIEW 57f9d74a

# Cloud builder ART-3: report

## Push 9 (eb87c8d9): pushes 7 and 8's FIX, the first use of a pose clip

Merged `origin/main-ipy06f` at `5906a24b` first (the FIX verdicts). After the push, merged it again at `9e6d3e7d` (item 15's pushes 19-23, no ART files) as 57f9d74a; typecheck, lint and `src/visuals src/render tests/integrity` (155 files, 5616 passed) still pass.

| Item | What I did |
|---|---|
| Fix: warm the pose sheets | `signatureClips(def)` in `signatureFeel.ts` names a card's signature one-shots (Dive `dive`/`strafe`, Backstep `hop_back`, Overrun `board_hop`, a fuse `detonate`); `updatePoses` asks `hasPose` for them once per unit when it first sees it, as `setPoses` does for the Kneel. These are VIEW's files: I applied it as the orchestrator's note asked and filed `docs/requests/d3-art-pose-warmup.md` (status: applied) so VIEW has the record. |
| Fix: latch the dive's clip | `updateDives` decides at the telegraph whether the plane plays its own clip and keeps it for the whole dive (`diveOwn`), so a sheet that lands mid-dive keeps that dive's fallback pitch. |
| Tests | `signatures3.test.ts`: `hasPose` false at the telegraph and true a tick later: that dive keeps its pitch and plays no clip, the next dive plays `strafe` at its telegraph (fails without the latch); the view asks for `dive` and `detonate` once each when it first sees a Dive Bomber and a Sticky Bomber (fails without the warm-up); `signatureClips` for each signature. |
| Re-shot, one use each | I read the view's one-shot in the real atlas with a local dev hook (not committed), and checked the frames against the clip strip. `sigfx/dive`: the first strafe plays `strafe` from tick 69 to 117; the frames show the belly-up roll, then the nose down over the strip (`docs/reports/d3-art/strafer-first-strafe-844.jpg`, ticks 70 to 98, 150 ms apart). With the warm-up switched off it plays nothing, as the review found. The first Dive Bomber dive (tick 7), the first Sticky Bomber stick (tick 13) and the first Voltigeurs backstep (tick 13) play their clips. I removed push 7's `strafer-strafe-scene-844.jpg`: it showed the level plane and did not back what I wrote (the nit; my mistake). |
| The Moonlings | The warm-up reads the card's abilities, and the Moonlings get Backstep only with C3b. In a scene that swaps a Moonling into the backstep events, its first hop is still the generic leap and its second plays `hop_back`. It is warmed like the Voltigeurs once the content carries Backstep. The request says so. |
| Push 8 nit: the berths | The aft berth moved 8 lu back and 2 up, the fore 2 lu forward and 3 down: aft (-25.5, 84.7) lu from the feet, fore (25.5, 56.1). The composite now shows a clear gap between the drones on the idle and the walk (`drone-carrier-deck-berths.jpg`). |

**Checks:** typecheck and lint clean; the whole suite 601 files, 11636 passed, 3 skipped; `npm run build` clean.

## Push 8 (1aa7301d): the Drone Carrier `deck` anchor and the Dish Crawler's `aim`

This closes the optional set. Push 7 is not reviewed yet, so the diff carries it too; only what is new since
`bf4027fe` is described here.

| Item | What I did |
|---|---|
| Drone Carrier `deck` | New `art/blender/deck_anchors.py`, built on `primed_anchors.py`'s probe (its `measure()` now takes other trackers; nothing else in it changed): two berths on the hull joint, measured on the carrier's rig without Cycles, so no sheet is touched. It writes `src/render/deckAnchors.gen.ts` (`DECK_ANCHORS_ART`, the primed anchors' convention: shares from the hit centre) and `art/blender/deck_anchors.gen.json` (every frame of every clip). A first try put both drones 6 lu over the deck, either side of the hatch: they hid each other and the island, as the deck is only about two drones wide. The berths are now stepped: aft high in front of the island (-17.6, 82.4 lu from the feet), fore low by the turret (23.5, 59.1). Evidence `docs/reports/d3-art/drone-carrier-deck-berths.jpg` draws the Attack Drone's idle at both berths on the carrier's idle and walk. The view does not draw the hovering drones yet, so nothing in the game changes; `docs/requests/d3-art-aim-deck.md` part 1 says how to read them. |
| Dish Crawler `aim` | As the Ghillie Sniper's: a loop of the attack's held charge and its partner frame, [260, 200] ms, all reused, so `future/particle_cannon.sig.x` holds no pixels (1.1 KB). The re-render's core PNGs differed by render noise (JSON identical), so I kept the live PNGs and the live damage rows; the new `aim` damage rows equal the live attack frames 2 and 3. |
| The `aim` poses | No code plays an `aim` pose (the Ghillie Sniper's included): the aimed shot shows the attack's own held step. The request's part 2 leaves the choice to VIEW. |
| Primed anchors JSON | `primed_anchors.py --check` failed before this push: the JSON lacked the Dive Bomber's `dive` (push 4, already so on `main-ipy06f`) and the Strafer's `strafe` (push 7). Regenerated; only those two clip keys are added, and `primedAnchors.gen.ts` is unchanged. |

Live sheets byte-identical; check_timing passes (900 sheets). Nothing visible changed in the game, so no new screenshots
beyond the berth composite.

**Checks:** typecheck and lint clean; the whole suite 600 files, 11601 passed, 3 skipped; `npm run build` clean.

**Budget, the optional set:** `dive_bomber.sig3.x` 108.6 KB, `sticky_bomber.sig3.x` 87.8 KB, `moonlings.sig.x` 17.7 KB,
`star_fighter.sig.x` 6.8 KB, `particle_cannon.sig.x` 1.1 KB, all under ART-2's 150.1 KB per pose clip.

**All required and optional items are done.** Next: the reviews' nits, the Sticky Bomber's rings behind the brim
(push 6, nit 1) if I touch him again, and the Moonlings' `hop_back` retimed if C3b gives them a `hopMs` other than 300.

## Push 7 (bf4027fe): the Moonlings' `hop_back` and the Strafer's `strafe`

Merged `origin/main-ipy06f` at `6f5bd1ed` first (push 6's PASS). Both cards are Cosmic and no drop gives them a
signature in the content yet (drop 3's Future part is not in `drop3.ts`), so both clips go on `<slug>.sig.x`, the
sheet for poses no drop owns, and keep the `cosmic` family.

| Item | What I did |
|---|---|
| Moonlings `hop_back` | 6 frames, [40, 50, 70, 70, 60, 60] ms = 350 ms, a cut-in like the Voltigeurs' (the view plays it on the sim's `backstep`; the arc, stretch, squash and dust are the view's `unitLeap`). A startled hop: a deep squat with the eyes wide, the legs whip straight, the knees come up under the round belly with the arms out front for balance (the antennae trail on their own springs), the legs reach down and it lands in a squat with the cheeks puffed, ready to spit. Timed for the only Backstep hop the content has, drop 2's 300 ms (landing frame at 290 ms); if C3b gives the Moonlings another `hopMs`, I retime it. A first version flung the arms up over the face and barely lifted the knees; the second keeps the face clear and tucks the knees so the silhouette changes. Sheet `cosmic/moonlings.sig.x`, 18,079 bytes = 17.7 KB (HD 44.6 KB). |
| Strafer `strafe` | 13 steps, [150, 200, 200, 200, 300, 350, 350, 250, 90, 60, 90, 90, 80] ms, impact on step 8 at 2000 ms (the Dive's `telegraphMs`), `holdStep` 5. It is the Dive Bomber's `dive` for the strafe shape: the view plays it with `impactAtMs` = the time left to the sim's strike, so the first burst lands on the strike tick, and `poseTimeline` (push 5) handles a late start. The lock, the barrel roll in (attack B's roll frames), the held dip, two bursts of the twin lasers and the kick are the attacks' own frames; only the roll-out and the wobbling dive are new pixels. Sheet `cosmic/star_fighter.sig.x`, 6,923 bytes = 6.8 KB (HD 15.9 KB). |
| View | `signatureFeel3.updateDives` picks the clip by the dive's shape (`strafe` or `dive`), so a strafer never plays a bomber's `dive`; without its own clip it keeps the fallback pitch. `strafe` joins the four pose lists. Tests: `signatures3.test.ts` (a Strafer with `strafe` plays it once, timed to the strike, and does not pitch; a bomb plays `dive`; a strafe with only `dive` plays nothing and pitches; both fail without the change) and `kneelShot.test.ts` (the installed `strafe` through the real adapter: on time it opens on the lock and bursts at 2000 ms, 500 ms late it opens on the held dive and still bursts on time). |
| Seen at game scale | `sigfx/dive` at 844x390 and 1280x720: the roll and the nose-down read as the Strafer slides over its strip, the stitch follows the burst. The Moonlings in a local copy of `sigfx/backstep` with the Voltigeurs swapped for a Moonling (not committed), 844x390: the tuck in the air and the squat landing read. Evidence: `docs/reports/d3-art/strafer-strafe-scene-844.jpg`, `strafer-strafe-preview.jpg` (attack 0 and 4, then the clip), `moonlings-hop-back-scene-844.jpg`, `moonlings-hop-back-preview.jpg`. |

Core and `.x` sheets of both units are byte-identical after the re-render; `cosmic.json` only gains the `hop_back` and
`strafe` rows (walked as JSON). check_timing passes (898 sheets).

**Checks:** typecheck and lint clean; the whole suite 600 files, 11601 passed, 3 skipped; `npm run build` clean.

**Next, unless told otherwise:** the Drone Carrier `deck` anchor, then the Dish Crawler's `aim` with a request to VIEW:
I found no code that plays an `aim` pose (the Ghillie Sniper's on its pose sheet is not played either; the aimed shot's wind-up today is the attack's own held step).

## Push 6 (e8354101): the Sticky Bomber's `detonate`

| Item | What I did |
|---|---|
| Sticky Bomber `detonate` | 6 frames, [70, 90, 150, 140, 130, 110] ms = 690 ms, one-shot, no impact. He does what his card text and his attack already promise: both hands clap over his ears on frame 0 (the sim gives no warning, so there is no anticipation to show), he ducks about 10 lu and leans in over his hands, flinches with rings round his head, peeks up wide-eyed and draws the next charge. The view already played it, if the sheet had it, when his charge sticks and when it blows; both are instant sim events, so the length is the view's own, as with `hop_back`. A first version with a 5 lu duck read as a still pose at game scale; the second doubles the duck and lean, and the silhouettes now change. Sheet `modern/sticky_bomber.sig3.x`, 89,859 bytes = 87.8 KB, no clipped frames. Core and `.x` sheets byte-identical after the re-render; damage and marks files only gain the `detonate` rows. `detonate` joins the atlas `CUT_IN_POSES`, so it does not dissolve in over the walk. |
| Seen at game scale | `sigfx/fuse` at 844x390 from the first stick to after the blast: the clap and the duck read at the stick and again at the blast, beside the fireball. With two bombers on one hull they overlap, as in the scene. Evidence: `docs/reports/d3-art/sticky-bomber-detonate-scene-844.png`, preview with silhouettes `sticky-bomber-detonate-preview.png`. |

**Checks:** typecheck and lint clean; the whole suite 591 files, 11535 passed, 3 skipped; `npm run build` clean.

**Next, unless told otherwise:** the Strafer's `strafe`, the Dish Crawler's `aim`, the Moonlings' `hop_back`, the Drone
Carrier `deck` anchor (the Future cards, which are not in drop 3's content yet, so preview only).

## Push 5 (65203f72): push 4's nits

Merged `origin/main-ipy06f` at `aa4bfba4` first (push 4's PASS, MOTION-LIB pushes 12-13).

| Item | What I did |
|---|---|
| Nit 1: the dive seen late | New `poseTimeline` in `atlasMotion.ts`, used by the atlas for a non-attack pose that has a `holdStep` and is played with `impactAtMs` (today only the Dive Bomber's `dive`; its sheet already had `holdStep` 5, the steep dive). With at least the authored 2000 ms before the drop it behaves as an attack's wind-up: the held dive takes the extra. With less, the leading steps are skipped (never past the held dive) while what is left still covers the time, and only that rest is compressed. So a second late it starts at the roll-out with its authored frame lengths; 400 ms before the strike it opens on the held dive and shows three steps of over 100 ms each before the drop, which still lands on the strike. Before this, a late telegraph squeezed all 8 steps evenly. Every attack and every other pose is unchanged (no other pose is played with `impactAtMs`). Tests in `kneelShot.test.ts`: the timeline in four cases, and the installed sheet played 400 ms early through the real adapter (fails without the atlas change). |
| Nit 2: over a tall target | `sigfx/dive` with a Behemoth Tank in place of the Tankette (a local copy of the scene, not committed), 844x390. The plane is drawn in front of the hull through the whole dive, so the nose never sinks into it; it reads as diving past the turret. That overlap comes from the sim's flight height, which is under a Behemoth's top in the plain flight too; the clip itself dips the plane by at most 7.5 lu. I changed nothing. Evidence: `docs/reports/d3-art/dive-bomber-over-behemoth-844.png`. |
| Hover Tank `charge` | Nothing new since push 3: the re-render from the fixed script matched the installed sheet. Its speed waits for C3b's timing. |

**Checks:** typecheck and lint clean; the whole suite 591 files, 11535 passed, 3 skipped; `npm run build` clean.

**Next, unless told otherwise:** the Sticky Bomber's `detonate` (drop 3 content, the `fuse` scene), then the Strafer,
the Dish Crawler and the Moonlings, and the Drone Carrier `deck` anchor.

## Push 4 (b847f904): the first optional clip, the Dive Bomber's `dive`

Merged `origin/main-ipy06f` at `34ba5fc9` first (push 3's PASS). Per the orchestrator's note the required set is done,
so I started the optional clips with the one whose card is in drop 3's content and has a battle scene (`sigfx/dive`).

| Item | What I did |
|---|---|
| Dive Bomber `dive` | 11 steps, [150, 200, 250, 300, 300, 300, 250, 250, 140, 140, 140] ms, impact on step 8. A short climb, a roll over onto its back, the roll-out into a steep dive held across the telegraph with a small wobble, the drop with the attack's burst, the pull-up and level-out. The climb, drop, pull-up and level-out are the attack's own frames (`reuse`), so `modern/dive_bomber.sig3.x` holds 7 frames: 111,194 bytes = 108.6 KB (the first try with all 11 rendered was 161.4 KB, over ART-2's 150.1 KB). No clipped frames. Core and `.x` sheets byte-identical after the re-render; the damage and marks files only gain the `dive` rows (checked by parsing both sides). |
| Its timing | The view already played `dive` on the telegraph if the sheet had it. It now passes `impactAtMs` = the time left to the sim's strike, so the atlas stretches the steps before the drop to fit and the bomb leaves on the strike tick whatever `telegraphMs` is (authored, the drop sits at 2000 ms, today's value, so nothing stretches). The pitch fallback stays for a view without the clip. Test in `signatures3.test.ts`: played once, `impactAtMs` within 1900-2000 ms for a 40-tick telegraph; fails when the option is removed. |
| Seen at game scale | `sigfx/dive` at 844x390, 16 shots every 150 ms from the lock to after the blast: the roll reads, the dive reads as a dive (not a tilted sprite), plane, shadow and blast meet at one point, and it pulls up and levels after. Evidence: `docs/reports/d3-art/dive-bomber-dive-scene-844.png`. |
| Push 3's nits | Nit 1 (start `board_hop` at its pop frame) waits for a battle scene with the Bandit, as the orchestrator says. Nit 2 (the first crouch frame is a jump from the walk) noted; I would rather judge it in a battle too. Nit 3 is the shared dust tool. |

**Checks:** typecheck and lint clean; the whole suite 591 files, 11533 passed, 3 skipped; `npm run build` clean.

**Still optional and not done:** Ghillie Sniper `aim` (it already has one on `sig3.x`), Sticky Bomber `detonate`,
Strafer `strafe`, Dish Crawler `aim`, Moonlings `hop_back`, the Drone Carrier `deck` anchor. I stop here for review.

## Push 3 (8d265da5): the Board Bandit and the Hover Tank

Merged `origin/main-ipy06f` at `17476237` first (MOTION-LIB push 11, the machines' death dust on the contact frame).
With this push every required item of the brief is done.

| Item | What I did |
|---|---|
| Board Bandit (`void_skimmer`) `board_hop` | Rendered from MOTION-LIB's fixed script and installed: `cosmic/void_skimmer.sig.x` (no drop owns it yet; C3b), 123,927 bytes = 121.0 KB, under ART-2's 150.1 KB. 7 frames, [50, 70, 80, 90, 90, 100, 110] ms = 590 ms, one-shot, `impactAt` 0.339 (frame 3, the kick). Crouch, the board pops about 22 lu, the back foot kicks out at the top with a streak and a burst, a squash and dust on landing, ride-out. No clipped frames. Core and `.x` sheets byte-identical after the re-render; the damage file gains only the `board_hop` rows (checked by parsing both sides); `rider` family kept. A trample is instant in the sim, so the length is the view's own, as with `hop_back`. Evidence: `docs/reports/d3-art/board-bandit-board-hop-preview.png` (full and game scale, both teams, silhouettes). |
| The board hop's view wiring (answer 4) | `SignatureState.trampled` queues the trampler (`kicks`); `updateKicks` plays `board_hop` on it when its view has the pose, once per pass: a trample within `KICK_GAP_MS` (600 ms, the clip's length) of its last kick is the same pass. `board_hop` joins the atlas `CUT_IN_POSES`. Test in `signatures2.test.ts`: two tramples in one pass are one kick and a third a second later is another (fails with the gap at 0); a view without the clip only tramples. The Board Bandit is not in drop 3's content yet, so no scene plays it in a battle. |
| Hover Tank `charge` | Re-rendered from the fixed script. Core, `.x` and the charge sheet come out the same as installed (the charge PNG differs in 497 of 1,560,576 px, PNG encode noise), so I installed nothing and the live files stay byte-identical. Judged frame by frame: the hull noses down 11 degrees, the rear jets flare in a pulse, a pale dust trail under the rear pads; it reads clearly apart from the walk at game scale. Its speed is the Momentum default (1.5x its walk) because drop 3's content has no Hover Tank timing yet (C3b); when C3b sets one, the clip follows it. The sheet is 268 KB, over ART-2's average, like the Tankette's: per answer 2 I leave it until a size budget fails. A cut to 4 unique frames is possible (the hull bob, the jet pulse and the dust repeat every 4 frames), but the odometer that measures its ground speed runs over 8, so I would not do it without a request. Evidence: `docs/reports/d3-art/hover-tank-charge-preview.png`. |
| Nit 1 of push 2 (the relock dust beside two or three carriers) | I staged three Sandbag Carriers with a Mortar Team against three rifle troops in a temporary local copy of `r.sandbag` (not committed) at 844x390. In the brawl the hit puffs and the mortar's ring and cloud are far bigger than the carriers' slam dust, which reads as part of each relock, not as noise. I kept the relock dust. |

**Checks:** typecheck and lint clean; the whole suite 581 files, 11438 passed, 3 skipped; `npm run build` clean.

**Not done (optional, only after this set is reviewed):** Dive Bomber `dive`, Ghillie Sniper `aim`, Sticky Bomber
`detonate`, Strafer `strafe`, Dish Crawler `aim`, Moonlings `hop_back`, the Drone Carrier `deck` anchor.

## Push 2 (854ba452): the answers and nits on push 1

Merged `origin/main-ipy06f` at `6b8839a3` first. MOTION-LIB's ground-dust push is still not on it, so the Board Bandit
and the Hover Tank still wait (and with them the board hop request, which I now apply myself once the clip exists).

| Item | What I did |
|---|---|
| Answer 1, primed anchors (route 1) | `primed_anchors.py` writes `src/render/primedAnchors.gen.ts`; the `visuals` copy is gone. `signatureFeel.ts` imports it and `PRIMED_ANCHORS` is now that table (the export stays: `signatures3.test.ts` reads it). `--check` passes. At game scale the glint sits on the bomb, the coil, the halo hub, the Strafer's nose and the Sky Hermit's orb: `docs/reports/d3-art/primed-glints-844.png`, `primed-glints-1280-zoom.png`. |
| Answers 2 and 3 | Tankette sheets left as shipped; no Lite PNG. |
| Nit 1, lock dust on the slam | `formedSlamMs` (80 ms, signature tuning, validated) delays a locking formation's dust and clack (`shieldWall`, `phalanx`, `firingLine`, `square`; the pack's howl does not wait). The mapper passes it as `RuleTarget.delayMs` (sounds get `delayMs`, particles the `delayMs` option) and `fx.land_dust` honours it (0-200 ms). The atlas view now cuts into a pose while its lock plays instead of dissolving the last frame over the dip and the slam; a hold taken back after an action still dissolves. Tests: `signatures.test.ts` (the delay, and none for the pack), `combatFx.test.ts` (the dust waits), `kneelShot.test.ts` (no ghost over a lock; the test fails without the change). |
| Nit 2, the Sandbag Carrier's sack jump | A stance sheet can say `relock: true` in its clip meta, and the atlas view then locks it again after an action, as it already did for the kneel and the Square. The Sandbag Carrier's `shield_lock` says so: after each shot he lifts the sack and sets it down again (dip, slam with its dust, hold) instead of popping back behind it in two frames. Only the sheet JSON changed; the pose PNGs are byte-identical. Test in `kneelShot.test.ts`, both with and without the flag. Evidence: `docs/reports/d3-art/sandbag-relock-after-shot-844.png` (`r.sandbag`, 50 ms apart). |
| Nit 3, the Can Opener's drop | The drop now stops at the ground line (blade bottom on the foot line, measured on the preview) and the hold sits level just above it; I kept the overshoot in the body and the orb flash. Sheet 117,004 bytes (114.3 KB). Evidence: `docs/reports/d3-art/can-opener-spear-set-ground-line.png`. |

**One correction to REV-MOTION's nit 1 evidence.** In the `hardlight` dev scene the early dust at the Barrier Trooper's
feet is the spawn's landing dust (the scene spawns every troop at tick 0 and the cover stance starts at tick 4; the dust
shows on every spawned troop, the Pulse Troopers too). A Cover troop's stance emits no `formed` event. The `formed` fix
still applies to every formation's front member, drops 1 and 2 included, which is where the double puff would show in a
battle.

**Cross-track hunks (approved in the answers):** `src/render/eventMapper.ts`, `feel.config.json`, `feelConfig.ts`,
`signatureFeel.ts` (tuning default and the anchor table), `src/visuals/adapters/atlas.ts` (cut-in, `relock`),
`src/visuals/effects/combat.ts` (`fx.land_dust` `delayMs`), and the drop-2 pin in `signatures3.hash.test.ts`: drop 2's
view digest moves because the clack now carries an 80 ms delay. With `formedSlamMs` 0 the old pin passes unchanged; the
live pin and both effects digests are unchanged.

**Checks:** typecheck and lint clean; the whole suite 577 files, 11423 passed, 3 skipped; `npm run build` clean. Core
and `.x` sheets of both re-rendered units byte-identical to the installed ones.

## Push 1 (4e8a421a)

Branch `d3-art`, cut from `origin/main-ipy06f` at `f95ca19b`. Scope: drop 3's pose clips and anchors, PLAN-3 milestone W3
(`docs/signatures/PLAN-3.md` §6.9, DESIGN A18.17.18). Everything is behind drop 3's switch (off by default): no live clip,
live sheet, golden, `SIM_VERSION` or save changed.

### Status by item

| Item | State |
|---|---|
| Tankette `charge` (and the Tin Tankette's) | Already on main from ART-2's pass. Judged frame by frame and in `r.fuse`; kept as shipped. Over the byte budget, see below. |
| Sandbag Carrier `shield_lock` | **Re-authored and installed** (6473b7ba). |
| Barrier Trooper `shield_lock` | **Lock-in added and installed** (6473b7ba). |
| Can Opener (`graviton_halberdier`) `spear_set` | **Re-authored and installed** (574273b2). |
| Board Bandit (`void_skimmer`) `board_hop` | Authored, **not rendered**: waits for MOTION-LIB's ground-dust fix on `main-ipy06f` (not there at `f95ca19b`). View wiring requested. |
| Hover Tank `charge` | **Waiting** for the same MOTION-LIB push (the brief's order: last). |
| Primed anchors | **Measured on the rigs** and generated (6473b7ba); the switch needs VIEW's file, requested. |
| Lite static glint sprite | Not made: VIEW's code-made glint already holds still in Lite (see the request). |
| Optional set (Dive Bomber `dive`, Ghillie `aim`, ...) | Not started (only after the required set is reviewed). |

## What was built

### The lock before the hold (Sandbag Carrier, Barrier Trooper)

Both shield locks had only a held loop, so the unit snapped from the walk into the hold. They now follow the drop 1/2
standard: a lock-in of three poses (dip 80 ms, slam 90 ms with squash, dust and burst lines, rebound 90 ms), then the held
loop (220/180/220/180 ms), `loopFrom: 3`. The clip grows from 800 ms to 1060 ms (the lock plays once, the view wraps
to step 3). A `shield_lock` or `spear_set` is a view pose with no sim timing: no content or sim file reads its length
(checked with grep over `src/content`, `src/sim`, `src/contracts`), the sim only sets the stance, as in drops 1 and 2.

- **Sandbag Carrier**: the old hold had the sack hugged at the chest, the same silhouette as his walk, so the lock did not
  read at game scale. Now he sets the sack down upright on the ground in front of him and crouches behind it with both
  hands on its top: low, wide, and clearly not walking. Sand-coloured dust on the slam.
- **Barrier Trooper**: the shipped hold is kept as it was (frames 0-3 unchanged); the lock-in drives the pane down into
  the ground with a pulse off its top edge.

VIEW's hardlight screen polygons are measured on the Barrier Trooper's frames, so I re-ran VIEW's own tool
(`docs/signatures/reports/d3-view-tools/hardlight_screens.py > src/render/hardlightScreens.ts`, whose header asks for a
rerun when ART-3 re-renders). That is a **cross-track hunk in VIEW's file**: new entries for frames 04-06 and sub-pixel
changes on 00, 01 and 03. The tool's `PULSE` set does not list the slam frame `_05`; VIEW may want to add it.

### The Can Opener's `spear_set`

The old set was a raised guard that read like its idle. It is now the Phalanx reach: the halberd cocks back, then drops
level over the front at hip height with the orb glowing on the drop and the held breath, the same structure as the
Phalangite's set (5 poses, [80, 90, 90, 220, 180, 220, 180] ms, sequence [0,1,2,2,3,4,3], `loopFrom: 3`; 760 ms before,
1060 ms now). Cosmic family kept.

### The Board Bandit's `board_hop` (authored, not rendered)

7 frames, [50, 70, 80, 90, 90, 100, 110] ms = 590 ms, one-shot, impact on frame 3: crouch, the board pops 21-23 lu, the
back foot kicks out at the top with a streak and a burst, a squash and dust on landing, ride-out into the walk. A trample
is instant in the sim (Overrun has no duration or impact time), so the length is the view's own, like `hop_back`. The
script change and the four `POSE_CLIPS` list hunks (`pipeline.py`, `gen_unit_manifest.mjs`, `unitSheets.test.ts`,
`poseDrops.test.ts`) are kept out of this push until the sheet exists, so the branch stays green.

### Primed anchors

`art/blender/primed_anchors.py` adds a tracker at the glinting part of each rig, probes it without Cycles, and writes
`art/blender/primed_anchors.gen.json` (per frame, per clip) and `src/visuals/primedAnchors.gen.ts` (the rest anchor in
the exact form of VIEW's `PRIMED_ANCHORS`). `--check` fails when either file is out of date. Two rows differ a lot from
VIEW's hand-placed table, on purpose: the Sky Hermit's point was in empty air (its orb is held at the belly), and the
Clock Titan's chest dial is edge-on behind the blade, so the glint goes on the halo hub. Evidence:
`docs/reports/d3-art/primed-anchors-on-rigs.png`.

## Requests filed

- `docs/requests/d3-art-primed-anchors.md`: VIEW reads the measured table. `render` may not import `visuals`
  (eslint.config.js), so two routes are offered; I recommend that my generator writes `src/render/primedAnchors.gen.ts`
  (like `hardlightScreens.ts`) on VIEW's go-ahead.
- `docs/requests/d3-art-board-hop.md`: on each trample, play `board_hop` on the trampler when its view has the pose, not
  restarted while it plays; add it to atlas `CUT_IN_POSES`.

## Measurements

Byte budget (ART-2's average per pose clip: 150.1 KB; a clip's sheet counts both resolutions, PNG and JSON):

| Sheet | Bytes | Per clip |
|---|---|---|
| `modern/sandbag_carrier.sig3.x` | 101,505 | 99.1 KB |
| `future/barrier_trooper.sig.x` | 103,966 | 101.5 KB |
| `cosmic/graviton_halberdier.sig.x` | 118,908 | 116.1 KB |
| **Total, 3 clips** | **324,379** | **105.6 KB average** |

The shipped Tankette (191.8 KB) and Tin Tankette (198.3 KB) charge sheets are over that average. I did not change them;
I can cut them (fewer unique frames in the 8-frame charge, which repeats its tread cycle) if the reviewer wants.

Decoded size: the three re-rendered sheets add 680,448 px over HD and 1x together (`unitSheetPixels.gen.ts`), about 2.7 MB
decoded, and a Future sheet loads only on first use. Far inside sheetBudget's 600 MB cap; the governor test passes.

Live sheets are byte-identical: `git diff --stat origin/main-ipy06f...HEAD -- public/art` lists only the three pose sheets
and the pose rows of `damage/{modern,future,cosmic}.json` and `marks/modern.json`. The core and `.x` sheets of every unit I
re-rendered came out byte-identical to the installed ones (cmp), so the renders are deterministic.

## Checks

- `npm run typecheck`, `npm run lint`: clean.
- `npx vitest run src/visuals src/render tests/integrity`: 146 files, 5538 passed, 1 skipped (after regenerating
  `unitSheetPixels.gen.ts`, which had failed on the new sheet sizes).
- Whole suite: 577 files, 11415 passed, 3 skipped. `npm run build`: clean.
- Game scale, item 57's strip check:
  - `r.sandbag` (real sim, drop-3 content) at 844x390: the carrier walks, locks at tick 62 (dip, slam, crouch behind the
    upright sack) and holds while the rifles fire. `docs/reports/d3-art/sandbag-lock-in-battle-844.png`.
  - `hardlight` at 1280x720: both Barrier Troopers slam the pane down with dust and hold; the screen overlay sits on the
    pane. `docs/reports/d3-art/barrier-lock-in-scene-1280.png`.
  - The Can Opener is not in drop 3's content yet (C3b), so no scene plays it; checked in the preview at full and game
    scale, both teams and silhouette. `docs/reports/d3-art/can-opener-spear-set-preview.png`.
  - `?dev=1&sig=3` loads at both sizes with no console errors. A battle only reaches the Modern age after a long climb from
    the Stone Age on a fresh save, so the in-battle look is the `r.*` real-sim scenes above, which run the battle's sim
    and view on drop 3's content.
- AI-tells pass (ai-tells.md Part 8): each pose belongs to its unit (a sandbag set down as cover, a hardlight pane driven
  into the ground, a halberd lowered over the front like the Phalangite it echoes); no generic glow or particle added that
  the unit does not already use; the dust is the age's own ground colour; read beside the neighbours in the scenes, not alone.

## Not done

- Board Bandit render and install, and the Hover Tank, until MOTION-LIB's ground-dust push is on `main-ipy06f`.
- VIEW's two changes (requests above).
- The optional set.

## Questions

1. Primed anchors: route 1 (the generator writes under `src/render/`) or route 2 (an `ArtProvider` method)?
2. Should I cut the shipped Tankette and Tin Tankette charge sheets under the budget?
3. The brief's "Lite static glint sprites": is VIEW's code-made still glint enough, or do you want a painted PNG?
