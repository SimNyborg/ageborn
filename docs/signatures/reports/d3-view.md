# VIEW-3 report (signatures drop 3, the view track)

Branch `d3-view`, from origin/main-ipy06f at 6159b8bb. Brief: docs/signatures/PLAN-3.md 6.6, only the parts that can run now behind the switch.

## Phase 1: the drop-3 tells, scripted

Commits: d239e352 (first push), then the review pass (hardlight wall left to the art, more tests, report).

What is built:

- **Art** (`src/visuals/effects/signatureRecipes.ts`, drop-3 block): 17 effect ids in the manifest through `signatureFxRecipes3` (`fx.fuse_charge`, `fuse_blast`, `fuse_dud`, `fuse_hand`, `dive_shadow`, `strafe_line`, `dive_bomb`, `strafe_stitch`, `dive_spoiled`, `hardlight_glance`, `sand_glance`, `hardlight_panel`, `hardlight_off`, `hardlight_dead`, `hardlight_on`, `emp_switch`, `primed`) and four parts (`fx.sig.p.charge`, `panel`, `zap`, `dash`). Every variant passes the A11 colour rule (hardlight is the Barrier's mint, the EMP pale violet, fire stays within the 10% warm share). Lite draws fewer pieces; Reduce motion steps the fuse cord in quarters, stills the glint and the marching dashes, and shortens every throw.
- **Event mapper** (`src/render/eventMapper.ts`): the four drop-3 no-op cases are replaced. `fuse` keeps the charges in the state and plays the blast (fireball at the hull, radius ring on the ground) or the fizzle; `dive` keeps the locked mark and plays the bomb, the stitch or the spoil at the point; `hardlight` keeps the switched-off walls; `primed` keeps the glint state. A hardlight wall and a Sandbag get glances of their own (`glanceMatOf`), only where the card carries the drop-3 Cover. The Samurai cases stay no-ops.
- **Overlay** (`src/render/signatureFeel.ts`): charges ride the hull with their burning cord (at most three a hull), the planter's hand sparks (or its `detonate` clip); the dive's shadow or strip sits at the point for the telegraph while a diver without a `dive` clip pitches nose-down and is drawn over its point (view only), then levels out; a hardlight Cover troop shows its wall while up, flickers out with the EMP arc from the Saboteur, sputters while off and boots back up; the primed glint sits over the five primed cards at a constant screen size.
- **Feel config**: seven particle-only rules (`sig.fuse.blast`, `sig.fuse.dud`, `sig.dive.bomb`, `sig.dive.strafe`, `sig.dive.spoiled`, `sig.glance.hardlight`, `sig.glance.sand`), no sounds (S3). Tuning lives in `SIGNATURE_DEFAULTS.drop3` in code (`hardlightPanel`, `primedPx` 11, `diveTiltDeg` 26, `diveDrawShare` 0.6, `diveReturnMs` 420, `sandCovers`), kept out of the JSON because `tuning.signatures` is a shallow merge.
- **Dev page** (`?dev=1#sigfx/<scene>`): scenes `fuse`, `dive`, `hardlight`, `sandbag`, `primed` and the G9 `stress3` (`src/dev/sigfx/scenes3.ts`), on a dev-only drop-3 preview content (`src/dev/sigfx/drop3Preview.ts`: the drop-3 fields on the cards at A18.17.18's starting numbers, until C3a/C3b land). The page now preloads modern, future and cosmic.
- **Tests**: `src/render/test/signatures3.test.ts` (41: manifest, colour rule, one-shots ending in budget, Lite and Reduce, each event's tells, the release switch, the overlay on a fake host, the glints agreeing with the observation's primed flag tick by tick, the formation glyph holding 0.5 s after a switched-off member leaves) and `signatures3.hash.test.ts`: a whole live match and a whole drop-2 match on the real sim through the battle view, with the sim hash and a digest of every effect, unit, sound and drawn pose pinned to values recorded on 6159b8bb before my changes. Both are identical.

Decisions:

- The fuse blast is one effect played as two recipes: the fireball `lift` lu up the hull (where the charge rode, 0.55 of the body height) and the radius ring at the feet.
- The view-drawn hardlight wall is **off by default** (`tuning.drop3.hardlightPanel: false`). At game scale the Barrier Trooper's art already holds a mint screen, and the drawn arc on top of it read as a doubled, muddled shape. Up, the troop holds its `shield_lock` guard; switched off it drops the guard and the dead emitter sputters over it. The flag stays for art without a held wall and is tested both ways.
- The hardlight flicker, boot-up and EMP arc are placed by the overlay (it knows where the wall stands); the mapper carries the state and the future sound keys (`sig.hardlight.off/on`, `sig.emp.switch`, `sig.fuse.stick`, `sig.dive.telegraph(.threat)`), absent until AUDIO-3 maps them.
- The Sandbag's sand glance comes from `drop3.sandCovers` and needs the Cover ability on the card, so the live Sandbag Carrier (which has `resist`, no Cover) maps exactly as before. An earlier try put it in `shieldMats`, which would have changed its live shatter material; reverted.
- Primed anchors are a hand-placed table (`PRIMED_ANCHORS`) until ART-3 draws anchors.

Outside my paths: `src/render/test/designIds.ts` got the 17 drop-3 ids appended to `A14_EFFECT_IDS` (as VIEW-2 did for drop 2), and `src/render/test/eventMapperDrop3NoOp.test.ts` now keeps only the Samurai expectations, plus a check that drop-3 tells leave the built events' actions unchanged.

Review from screenshots: the first fuse blast was a small pale puff at the feet; it is now a lobed fireball where the charge rode, rolling into dark smoke, with the radius ring on the ground. Lite and Reduce motion checked at 844x390 on `stress3` (nothing breaks, the lane stays readable). Known soft spot: the primed glint is small and cream, so it is faint over pale sky; ART-3's anchors and a final size are the moment to judge it again.

G9 (`__sigfx.measure(600)` at 844x390, headless Chromium): `stress3` High 1.24 ms view time a frame on average (p95 2.5), 30 draws on average (max 65), 27 particles at most, nothing dropped; Lite 0.96 ms, 21 draws. For comparison `stress2` High 2.77 ms, 37 draws. Drop 3 adds no measurable cost.

Screenshots (cropped at 2x, halved): `d3-view-shots/fuse-1280.jpg`, `dive-1280.jpg`, `hardlight-1280.jpg`, `sandbag-1280.jpg`, `primed-1280-high-reduce.jpg`, `stress3-844-high-lite-reduce.jpg`.

Final checks before the last push: both tsc configs, eslint, the whole vitest suite (473 files, 10,290 tests passed, 2 skipped) and `npm run build` pass.

## What waits, and for what

- Modern on the real sim: done in round 3 (`r.fuse`, `r.dive`, `r.sandbag`).
- The Future's real-sim scenes (hardlight, EMP switch, Clock Titan glint): C3b and item 15's ArtAge work.
- The sounds and the fizz runtime in `feel.config.json`: AUDIO-3's sounds (S3).
- Not done in this session: the second batch of drop-3 tells (geode burst and the Crystal Guard's crack stages, pulse ring and its ground tint, ring pull, stagger splash, the Board Bandit's trample and kick, the Drone Carrier's deck drones, the Star Mortar's row, the palette reuses). They are mostly Future and Cosmic cards whose drop-3 data comes with C3b, so they are best built against it.

## Questions for the lead

1. The hardlight wall is the art's held screen; the view's own wall is off. ART-3: an "off" look for the screen (dark, unlit) would make the switch read better than the dropped guard alone.
2. I added no new effect ids beyond the list, but `fx.fuse_hand`, `fx.hardlight_panel` and `fx.hardlight_dead` are the view's own (not in A18.17.18's list). Fine?

## Round 1 rulings (PLAN-3 14.1)

No ruling names VIEW-3. Merged origin/main-ipy06f at ab0539ad. Two rulings touch what the view draws, and both already hold:

- SIM-A3 2 and 3 (a share that kills, an underground carrier): the blast plays on the ground at the carrier's last x when the carrier is gone, and at its feet otherwise (test: "a blast on a carrier that is gone plays on the ground where it was").
- SIM-A3 5 (a stunned diver): the strike plays at the event's x, which is the locked x, wherever the plane is drawn.

The release-switch hash test was re-recorded on a clean ab0539ad. That base's motion work (item 57 step-and-stop, the closed testudo) moved the drawn poses on live and drop 2; the sim and effects digests did not change, and VIEW-3's changes still give the clean base's digests exactly. Whole suite after the merge: 498 files, 10,493 tests passed, 3 skipped.

## Round 3 (REVIEW-D3V round 2 FIX; local restart on `d3-view-l`)

Status: every round 1 and round 2 FIX item is answered, with the nits. Restarted locally on branch `d3-view-l` from
origin/d3-view (84821e7) because the cloud session stalled, and merged origin/main-ipy06f at d410a4a9 with no conflict.
The switch hashes did not move on that base: live and drop 2 still give the pinned sim, view and effects digests
(recorded on ab0539ad), so nothing was re-recorded.

Every tell was judged at 844 x 390 and 1280 x 720 on the sigfx scenes, which now play on their own age's backdrop
(Modern's road for the Fuse, the Dive and the Sandbag, the Future's paving for the hardlight and the glints, `&age=`
for the other), on the new real-sim Modern scenes, and in a real game battle on the drop-3 switch (`?dev=1&sig=3`, a
Quick Battle in the one-age Modern window, with drop-3 troops added by the sim's dev spawn), High, Lite and Reduce
motion. Two things changed what the review asked for: Modern's lane is now dark grey asphalt, not brown (item 55's
"the age owns the ground"), and the Barrier Trooper drops its guard to idle while off, so its screen moves.

1. **The Dive shadow** (`fx.dive_shadow`). Now a dark ground shadow: near-black ink, 2 x `halfLu` wide at the drop
   (100 lu at `halfLu` 50) and 44% as deep, so it covers every depth row and shows in front of the front row's feet
   and past the bodies at both ends. It starts broad and soft (a penumbra at 1.75 x the zone, an umbra at 1.3 x and 24%
   ink), and over the telegraph the penumbra dissolves into a crisp edge that settles on the zone at 54% ink, with a
   darker middle gathering and a dark rim beating faster toward the drop (steady in Lite and Reduce). No pale ring: it
   no longer reads as a selection ring. It reads on Modern's dark asphalt and on the Future's pale paving at 844 x 390,
   in the scripted scene and on the real sim (`r3-dive-shadow-844-modern.jpg`, `r3-dive-shadow-844-2x-modern-future.jpg`,
   `r3-real-sim-dive-844.jpg`). The spoil now breaks this shadow up (it thins and spreads out as it fades).
2. **The strafe strip and stitch.** The strip lies `STRIP_Y_LU` (24 lu) in front of the middle row, past the front row's
   feet (+16), where no body covers it. Its dashes are signal-magenta arrows on an ink edge (about 9 x 4 lu, so 3-4 px
   tall and 8 px long at 844 x 390), each pointing along the run, with an ink-edged end bar across each end; they
   march faster toward the strike. The stitch runs the strip's length from one end to the other over 420 ms, each hit a
   tracer slanting in from behind the run, a flash, a spurt of dirt and a scorch dot that stays a beat
   (`r3-strafe-844-modern-future.jpg`).
3. **The primed glint.** A new part `fx.sig.p.primed`: a fat four-point star in the signal magenta (the game's `mark`,
   hue 328, out of the team bands) inside an ink rim, with a pale core, over a dark halo; a white flare crosses it on
   each twinkle. `primedPx` 11 -> 14: the star is about 15 px and its solid body about 6.3 px at any screen size (a
   test checks the 6 px). Checked on pale sky, the silver Clock Titan, both airframes and a busy lane; ready and spent
   are clear apart (`r3-primed-844-2x-ready.jpg`, `-spent.jpg`). Lite and Reduce keep it still.
4. **The EMP switch's off look** (the view-side look the orchestrator ordered). While a hardlight Cover is switched off,
   `fx.hardlight_dead` now lays dead charcoal glass over the art's own screen for the whole window: it goes dark over the
   flicker-out and stays dark, with a crawl of static across it (still in Lite and Reduce), a stutter of weak mint every
   1.1 s as it fails to boot, and sparks spitting off its foot (the emitter). The flicker-out (`fx.hardlight_off`) and the
   boot-up (`fx.hardlight_on`) now play on the glass too (three bright stutters and a violet crackle of the EMP across it;
   a mint flash and a scanline climbing it), and the EMP's arc ends on the glass. The glass's place, size and lean come
   from a hand-placed table, `HARDLIGHT_SCREENS` (shares of the body height, measured on the idle sheet at game scale),
   with a walking place blended in from the sim x moving (the walk clip holds the screen nearer the body). While the
   switched-off trooper swings, its clip carries the screen away, so the dead glass steps back for the swing (the mapper
   marks the swing, `offSwings`) and returns after it; a test covers both. With `tuning.drop3.hardlightPanel` on (art
   without a held wall) everything plays on the view's own wall as before. At 844 x 390 the off trooper now holds a dark
   screen against the mint one when it is on (`r3-emp-switch-off-844.jpg`, frame by frame in `-3x.jpg`). If ART-3 draws
   an off frame, the dead glass can step back to the static and the sparks.
5. **The Fuse charge and its fuse.** The satchel is drawn at 1.12 x its body scale inside a pale canvas rim (about 12 px
   on the smallest hull at 844 x 390), so it stands off grey, olive and dark hulls; three still fit on one hull (the
   slots moved apart to match). The cord is five twine beads on an ink edge, one about every 3 lu: each one the fire eats
   is a step you can count, and the bead at the burning end glows. The spark is a hot disc of about 4-5 px with a white
   core, a turning star and a glow, and it sputters faster toward `blastTick` (`r3-fuse-844-2x.jpg`,
   `r3-real-sim-fuse-844.jpg`).

Nits:
- Round 1 N1 (the dud): no spark and no flash now. The last stub of cord goes limp and droops off the cap
  (follow-through), a thin curl of grey smoke winds up from its dead end, then the satchel slides off the hull and drops.
  It plays at the hull's size (the mapper passes `size`) (`r3-fuse-dud-844-2x.jpg`).
- Round 1 N2 (the EMP's colour): the switch's own pieces (the arc, the crackle on the glass, the ring where it lands)
  are now a saturated violet (#AA64F0 over a pale violet, hue 270) and the arc is thicker, so they never read as the
  wall's mint. The EMP's own ring is the live `fx.emp_ring` (the Future's mint, another track's recipe, the same in
  live play), so it is unchanged: a question for the lead below.
- Round 1 N3 (backdrops): the sigfx scenes take an `age` (both halves' backdrop and lane ground) and `&age=` overrides
  it; the Fuse and Dive scenes now use Modern carriers and targets (a grey Tankette, a dark Behemoth, riflemen).
- Round 1 N4: unchanged (the lead's to accept).
- Round 2 N1 (pins): the pinned test stays (it is the only check that catches any drift on live), and a second block
  needs no pins: over the same live and drop-2 matches no drop-3 effect is ever made and no drop-3 state ever fills. The
  file's header says how to tell main's drift from VIEW-3's (run the pinned case on a clean main; equal values mean
  main moved them).

Also new on the dev page: the real-sim drop-3 Modern scenes `r.fuse`, `r.dive` and `r.sandbag` (`REAL_SCENES_3` in
`scenes3.ts`, on `contentFor({ signatures: 3 })`), and a real scene's log now lists the drop-3 events, to find beats.

Decisions:
- The signal colour of the drop-3 telegraphs is the game's mark magenta (#E04C9A, the reticle's `mark`), always over
  an ink edge; a bomb's telegraph is a shadow (ink), not a colour.
- The strip lies in front of the troops, not under their feet: a telegraph the player must answer cannot sit where
  the bodies standing on it hide it.
- The dead glass is placed by table and fades out during a swing rather than drawing over a screen that has moved.

G9 (`__sigfx.measure(600)` at 844 x 390, headless Chromium): `stress3` High 0.97 ms view time a frame on average (p95
2.5), 22 draws on average (max 54), 27 particles at most, nothing dropped; Lite 0.91 ms, 12 draws. `stress2` High 2.64
ms, 37 draws. Drop 3 still adds no measurable cost.

AI-tells pass (Part 8, per changed item): 1 specific: yes (a 1940s satchel and twine cord, a bomb's real shadow, a
dead screen with static, the game's own mark colour); 2 seen in its set: yes (each judged beside the troops it marks,
on its age's ground, at both sizes and on the real sim); 3 no residue: yes (no placeholder, the hand tables are named
as stand-ins until ART-3's anchors); 4-6 one look, purpose, things work: yes (ink edges, flat cel fills; glow only on
the spark and the hardlight, as signals; the glass follows the screen or steps back, never floats); 7-12 not
applicable (no UI, copy or sound changed).

Checks: both tsc configs and eslint (`src/render`, `src/visuals/effects`, `src/dev/sigfx`) are clean; vitest over
`src/render`, `src/visuals`, `src/dev`, golden and the live hash: 128 files, 5,576 tests passed (the drop-3 view tests
now 50, the switch tests 4: the pinned pair and the pin-free pair); `tests/integrity` and `tests/determinism` (the
import graph included): 167 passed, 1 skipped.

Screenshots (`d3-view-shots/r3-*.jpg`): `dive-shadow-844-modern`, `dive-shadow-844-2x-modern-future`,
`strafe-844-modern-future`, `fuse-844-2x`, `fuse-dud-844-2x`, `emp-switch-off-844` and `-3x`, `primed-844-2x-ready`
and `-spent`, `dive-fuse-1280`, `lite-reduce-844`, `real-sim-dive-844`, `real-sim-fuse-844`, `real-game-sig3-844` and
`-1280` (the real battle, with the HUD).

Questions for the lead:
1. The EMP's own ring (`fx.emp_ring`, live) is the Future's mint, the hardlight's hue. Should drop 3 give the EMP
   Saboteur a violet ring of its own (a drop-3 variant of the recipe, its owner's change), or is the violet switch arc
   enough?
2. ART-3: an anchor for the Barrier Trooper's screen (or an "off" frame) would replace `HARDLIGHT_SCREENS` and let the
   dead glass follow the swing.
