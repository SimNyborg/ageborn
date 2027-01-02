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
   (Correction, REVIEW-D3V round 3 N3: "the whole window" was wrong for a trooper that fights. The step-back took the
   glass, the static and the sparks to nothing for 21 ticks after each swing began, longer than the Barrier Trooper's
   20-tick swing interval, so a switched-off trooper in melee showed its fully lit screen with no off cue from the end
   of the stun to the boot-up, and the idle-sheet table left part of the screen lit in the stunned and walking poses.
   Round 4 below replaces both.)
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

## Round 4 (REVIEW-D3V round 3 FIX)

Status: item 4 is fixed and the plainly correct nits are done (N1, N2, N3). The off look now holds on every frame from
the switch-off to the boot-up, whatever the switched-off Barrier Trooper does: stands, flinches stunned, walks, swings
any of its three attacks. Nothing steps back any more: the mapper's `offSwing` hook and `offSwings` are gone.

**4. The EMP switch's off look, on the screen as drawn on every frame.** The view now knows which frame of the art is on
screen and lays the dead glass on that frame's face:

- `src/render/hardlightScreens.ts` holds the Barrier Trooper's screen measured on every frame its sheets can show while
  it is off (47 unique frames of `idle`, `walk`, `attack`, `attack_b`, `attack_c`, `hit` and the lock), generated from the
  sheets by `docs/signatures/reports/d3-view-tools/hardlight_screens.py` (run it again when ART-3 re-renders the card).
  Per frame: its drawn extent from the feet, the lit face as polygons (one part, or two or three where the blade or the
  arm crosses in front of the screen), and the face's rect and lean, read from the screen's own scan lines. Each polygon
  covers its part by 0.2-1.2 lu and stops at whatever is drawn in front of it, so the blade and the arm stay in front
  of the dead glass. On the idle's and the lock's two pulse frames the bezel's lit rim is covered too.
- The frame on screen comes from the atlas view's own `extentLu()` (its trimmed frame now, the hook the card showcase
  uses), matched to the table within 0.6 lu; the 1x sheet's trims round to 0.41 lu and two different drawings of the
  screen are at least 0.81 lu apart, which `test/hardlightScreens.test.ts` checks against the sheets at both densities.
  Keyed by the frame itself rather than by the time since `attackStarted`, the match also follows the hit-stop, the
  per-unit attack variant cycle, the recovery jitter and the flinch the stun loops, none of which a clock can know.
- The glass rides the body, not only the root: the atlas view reports the muzzle as drawn through the body (`aimNow`,
  the frame lock, the lunge, the reaction push and the lean); less the manifest muzzle (the card's sheets have none of
  their own, which the test checks) that gives the body's place and turn. Round 3's glass missed half the screen after
  a walk step for this reason.
- The look stays in the effect: `fx.hardlight_dead` `part: 1` (a new `HardlightGlassFx`) draws the face's polygons as
  dead charcoal glass, with the static cut to the face along its lean, and the view plays it again on each new frame
  with the time since the switch-off, so it goes on where it was. `part: 2` is the emitter (glow and sparks on the
  screen's foot, scaled to the face). The flicker-out and the boot-up ride the screen too (the boot-up used to stay
  where a swing had carried the screen). Both sit just above the trooper in its depth row, so a troop in front covers
  them.
- The failed boot no longer lightens the glass (at the bash's impact frame it read as lit): a line of mint climbs from
  the emitter a third of the way up the dark glass and dies, every 1.1 s, each wall on its own beat (two walls switched
  off by one pulse no longer stutter in step).
- What a fighting switched-off trooper shows now (N3): its screen dark charcoal with static on every frame of its swing,
  the blade and the arm drawn in front of it, the screen carried forward and turned by the shield bash and back, and the
  emitter spitting sparks from the screen's foot; out of the stun it fights at its own cadence with the screen dead
  until the boot-up flashes it back on.
- The `hardlight` scene plays the real cadence: the EMP at tick 44 switches two walls off until 104 and stuns the near
  one for 1.5 s; out of the stun it swings at 74 and 94 with `windupTicks: 8` (an `attack_b` and then the shield bash,
  the cycle the art plays for unit 1), while the far wall walks up with its screen dead.
- Tests: `test/hardlightScreens.test.ts` (the table against the sheets at both densities, the separation of the
  drawings, the polygons on their frames, no muzzle in the sheets); in `signatures3.test.ts` the old step-back test is
  replaced by one that drives that cadence (switch-off at 10, the stun to 40, swings at 40 and 60 with an 8-tick
  wind-up, boot-up at 70) on a fake that plays the trooper's clips as the atlas view does (the variant cycle, the held
  wind-up, the flinch looped stunned, the frame lock and lean through `aimNow`): on each of the 180 frames the dead
  screen exists, is visible at full alpha, shows the frame the view shows with that frame's polygons, sits on the body's
  feet through its lock and lean, and has its emitter on the face's foot; plus a recipe test (the glass darkens, its
  static stays on the face, a replay at `t0` is dark at once, Lite has one line).
- At game scale in the browser: a dev hook (`__sigfx.held(id)`) reports the view's extent, the frame it matches and the
  frame the glass shows. Over the `hardlight` scene, frame by frame from the switch-off to the boot-up, both walls (179
  frames each) matched a measured frame on every frame and the glass showed it, at 844 x 390, 1280 x 720 and in Lite
  (25 frames of the fighting wall, 13 of the walking one). Judged at 844 x 390 frame by frame
  (`r4-emp-off-844-3x.jpg`, stunned t054-t070, the first swing t078-t086, the walk t090-t099, the bash t099-t103, the
  boot-up t106; `r4-emp-off-844.jpg` at scale 1), at 1280 x 720 (`r4-emp-off-1280-2x.jpg`), in Lite and Reduce
  (`r4-emp-lite-reduce-844-2x.jpg`), and the face on each of the 47 frames from the table
  (`r4-emp-glass-every-frame.jpg`).

Nits:
- N1: the Dive shadow starts darker: umbra 32% (was 24%) rising to 56%, its dark middle at 10% from the lock, its rim at
  32%. It reads under the clump on Modern's asphalt from the first frames of the telegraph
  (`r4-dive-shadow-start-844-2x.jpg`, t010-t024).
- N2: each strafe scorch keeps a hot ember glowing in it for half a second, so the stitched line reads on the dark
  asphalt as a row of embers behind the run (`r4-stitch-embers-844-2x.jpg`).
- N3: round 3's item 4 now names the gap (above), and this section states what a fighting trooper shows.
- Round 1 N4 and the two questions stay the lead's.

Decisions:
- The dead glass follows the frame on screen, matched by the atlas view's drawn extent, not the time since a swing:
  only the frame itself knows the variant, the hit-stop and the stun's flinch.
- The face is measured, not hand-placed: a generator reads the sheets and a test checks the extents against them, so a
  re-render that moves the screen fails a test instead of drifting silently.
- No stencil mask: a masked container per wall cost about 9 draws on average on `stress3` (Lite up to 45, over the 40
  budget); polygons drawn by the effect batch with the troops.

G9 (`__sigfx.measure(600)` at 844 x 390, headless Chromium, the machine under heavy shared load, so measured A/B against
round 3's head on a second dev server, alternating, three runs each): `stress3` High 2.04 ms a frame on average against
2.51 for round 3, 24.6 draws (max 56) against 22.0 (max 56); Lite 2.04 ms against 2.27, 14.1 draws (max 35) against
12.4 (max 35); 27 particles at most, nothing dropped. No measurable cost; the draw maxima are unchanged and inside the
budgets (80 High, 40 Lite).

AI-tells pass (Part 8, item 4 and the nits): 1 specific: yes (the trooper's own screen, dead on its own drawing, a
failed boot climbing from its own emitter; a laser scorch that glows); 2 seen in its set: yes (at both sizes, Lite and
Reduce, beside the Saboteur and a second wall, on the Future's paving; the shadow and embers on Modern's asphalt); 3 no
residue: yes (the table is generated and tested, its source named); 4-6 one look, purpose, things work: yes (the off
look holds on every frame, the blade stays in front, nothing floats or steps back; the two walls no longer flicker in
step); 7-12 not applicable (no UI, copy or sound changed).

Checks: both tsc configs and eslint (the touched files, `src/dev/sigfx`) are clean; vitest over `src/render`,
`src/visuals`, `src/dev` (the live hash included): 127 files, 5,539 tests passed; `golden.test.ts` and `tests/integrity`
(determinism and the import graph included): 21 files, 192 passed, 1 skipped. The switch tests are unchanged (pinned
and pin-free pairs); the mapper no longer touches anything on `attackStarted` for drop 3.

Screenshots (`d3-view-shots/r4-*.jpg`): `emp-off-844-3x`, `emp-off-844`, `emp-off-1280-2x`, `emp-lite-reduce-844-2x`,
`emp-glass-every-frame`, `dive-shadow-start-844-2x`, `stitch-embers-844-2x`.

Question for the lead (replaces round 3's question 2): a per-frame screen anchor or an "off" frame from ART-3 would make
the generated table unnecessary; until then the generator and its test keep the table true to the sheets.

## Round 5 (REVIEW-D3V round 4 FIX)

Status: item 4 is fixed on VIEW-3's side, and it needs one additive hook in `src/visuals/adapters/atlas.ts`, which is
not VIEW-3's path. That hook is requested in `docs/requests/d3-view-atlas-body-xform.md`, with the patch beside it, for
the lead to rule on. Nits N1, N2 and N3 are done; N4 stays the lead's. All the game-scale checks below ran with the
patch applied locally, and it is not in the commit.

**4. A switched-off trooper that falls back: the dead glass follows the facing the view draws.** The atlas view turns
any unit that retreats for longer than 0.7 s (plus up to 180 ms by id) and draws it facing home. The overlay took its
facing from the side, so after the turn the lit screen showed on the home side and the dark glass lay on the trooper's
torso until the boot-up.

- The hook: `bodyXformNow()` on the atlas view returns the body's transform as `place()` set it: offset, rotation, and
  x and y scale per lu, where the x scale carries the drawn facing and the turn's narrowing, and both scales carry the
  squash, pop and cheer. It is one public method over the private `bodyXform()` that `aimNow` and `damageFx` already
  use. It allocates nothing and changes no behaviour. `aimNow` could not serve: it reports angles relative to the drawn
  facing, so the facing cancels out.
- `bodyNow` and `heldScreen` read the body's place, turn and scale from the hook. The face sits on the side the body is
  drawn facing, and the turn narrows it with the body, down to half width over 140 ms. The face flips at the turn's
  middle, in the same frame as the body, because the overlay updates after the views. The glass, its static, the
  emitter, the flicker-out and the boot-up all ride it (`placeOnFace`). The face's root takes the root's weave scale and
  the body's scale (N3). A view without the hook (the stand-ins and the procedural views) keeps round 4's reading: the
  side's facing, and `aimNow` less the manifest muzzle.
- The same turn moved two other body-anchored marks. They now use the drawn facing too (`drawnFacingOf`): the primed
  glint (a Saboteur falling back keeps it on its backpack coil) and the Fuse charges on a hull that falls back (their
  slots mirror, and a charge made facing one way is mirrored while its hull faces the other).
- Correction: the EMP stuns mechs only, and the Barrier Trooper is light bio. Round 3 and round 4 scripted a 1.5 s stun
  on it, in the scene and in the cadence test, and round 4's text said so. Both scripted stuns are gone.
- The `hardlight` scene: the near wall fights through the window at its own cadence (swings at 54, 74 and 94, 8-tick
  wind-ups). The far wall falls back from tick 52 to 88, out of the Saboteur's reach. It backpedals, turns for home at
  about t071-t073, walks home with its screen dead, stops, turns back at about t091 and boots up facing the enemy at 104.
- `__sigfx.held(id)` now also reports `bodySx` (the view's body x scale) and `glass.sx`, so a facing mismatch shows.
- Tests (`signatures3.test.ts`):
  - The fake Barrier Trooper view plays the walk and the turn as `atlas.ts` does, with the same constants from
    `atlasMotion.ts` (`RETREAT_TURN_MS`, `RETREAT_UNTURN_MS`, `TURN_MS`, `turnScale`, `turnHop`, and the 180 ms spread
    by `loopPhase`). A swing faces the enemy at once, and Reduce motion flips at once. Its `bodyXformNow` carries a frame
    lock, a lean and a breath of squash.
  - The cadence test has no stun and swings at ticks 12, 32 and 52. It runs on a view with the hook and on one without
    it (`aimNow` only). On every frame, the glass's scale is the body's.
  - A new fall-back test covers four runs: a wall that walks home and stops while off, then boots up facing the enemy,
    and one that walks home through the boot-up, each with and without Reduce motion. On every frame of the switch-off,
    the glass is on the body as drawn, including its sign and the narrowing. Out of a turn it faces +x once turned for
    home and -x otherwise. The emitter sits on the face's centre, at least 7 lu ahead of the feet along the drawn facing.
    After the switch, the boot-up rides the face the same way. The test counts the turned frames, the narrowed frames
    (none under Reduce motion) and the walking frames.
  - Without the hook, the round 4 behaviour fails both tests.
  - A new test turns a primed Saboteur and a charged Walker Mech for home and back, and checks that the glint and the
    charges mirror with them.
- At game scale, with the patch applied, I stepped the `hardlight` scene frame by frame from t40 to t112 and read
  `held()` for both walls on every frame:
  - At 844 x 390, 1280 x 720, and in Lite with Reduce motion, each wall had 179-180 switched-off frames. None of them
    had the glass against the drawn facing, a missing match or an invisible glass.
  - The falling wall was turned for home on 61-62 of its switched-off frames and narrowed on 14 (0 under Reduce motion,
    which flips at once).
  - Judged at 844 x 390 at 6x (`r5-emp-fallback-844-6x.jpg`): the backpedal from t058 to t070, the turn at t073, home
    from t076 to t088, the turn back at t091, and facing the enemy from t094 to t103.
  - Also judged at scale 1 (`r5-emp-fallback-844.jpg`, t080), at 1280 x 720 (`r5-emp-fallback-1280-4x.jpg`), in Lite
    and Reduce (`r5-emp-lite-reduce-844-4x.jpg`), and on the near wall fighting through the window at 844 x 390
    (`r5-emp-fights-844-4x.jpg`).

Nits:
- N1, the rim: the dead glass's edge is now a darker rim. It is a 1.2 lu stroke over the glass fill (miter joins,
  limit 2), which also covers the lit fringe that the art's filtering leaves just past the face. On the shield bash's
  two frames the bezel's own lit rim lights up, and it is now covered (see N2). Round joins cost 3 draws on average on
  `stress3` (the glass's vertex count left the batch); miter joins cost none.
- N2, the wedge by the fist: the walk polygons did stop short. A pale highlight past the mint's hull, between the fist
  and the glass, was left lit. The generator now adds the face's light that joins the face within 6 px of its parts, as
  thin extra parts (`lit_edge`). It never adds the blade's saturated mint (red under 128), so a blade in front stays in
  front; I checked all 47 frames, the blade crossings included. Fourteen of the table's rows gained parts: the walk's
  contact (`walk_00`, which `walk_04` repeats), the three flinch frames, three wind-up frames (`attack_01`, `_02`,
  `_04`), the bash's two frames with their lit rim, a sliver beside the blade on `attack_b_06`, and the four pulse
  frames. Specks under 4 lu square are dropped. The effect now reads up to 8 parts of up to 64 points, and the table test checks both caps.
  Before and after at 1280 x 720: `r5-emp-wedge-rim-1280-6x.jpg`.
- N3: the glass takes the root's weave scale into its size, and it takes the body's turn, squash and pop through the
  hook.
- N4: the two files outside PLAN-3's VIEW-3 list stay the lead's to accept, with round 1 N4. So do the earlier two
  questions.

Decisions:
- The overlay reads the facing from the view that draws it, through a duck-typed hook, rather than copying the
  retreat rule. A copy would drift from `updateRetreat` (its speed threshold, `led`, an action, a stun), and the turn's
  narrowing and hop are only in the view.
- Until the hook lands, the overlay falls back to round 4's reading. Live play never reaches it (drop 3 is behind
  `cover.hardlight`), but the hook has to land before drop 3's switch-on.
- The rim is a mitered stroke, not grown polygons: grown polygons would reach over the blade by as much as they reach
  past the rim.

G9 (`__sigfx.measure(600)` at 844 x 390, headless Chromium, with the hook applied, load average 7-9 on 4 cores, two runs
each):
- `stress3` High: 1.05-1.76 ms a frame on average, 24.6 draws (max 55-56).
- `stress3` Lite: 1.73-1.96 ms a frame on average, 14.0-14.1 draws (max 35).
- Both: 27 particles at most, nothing dropped.

The draw counts match round 4's (24.6 with max 56, and 14.1 with max 35) and are inside the budgets (80 High, 40 Lite).

AI-tells pass (Part 8):
- 1, specific: yes. The trooper's own screen stays dead as it turns for home.
- 2, seen in its set: yes. Both walls, both sizes, Lite and Reduce, beside the Saboteur, on the Future's paving.
- 3, no residue: yes. The table is regenerated and tested, and the hook's patch and request are named.
- 4-6, one look, purpose, things work: yes. Under a fall-back nothing floats on the body and no lit screen shows on the
  home side. The blade stays in front, and the rim reads as off.
- 7-12: not applicable. No UI, copy or sound changed.

Checks, on the committed tree (without the hook):
- Both tsc configs are clean, and eslint is clean on `src/render`, `src/visuals/effects` and `src/dev/sigfx`.
- vitest over `src/render`, `src/visuals`, `src/dev`, `golden.test.ts` and `tests/integrity`: 148 files, 5,733 passed,
  1 skipped.
- With the patch applied: tsc and eslint are clean, and the atlas tests (4 files, 108 tests) and `signatures3.test.ts`
  pass.
- No `sim`, `ai`, `meta`, `core` or `content` file changed, and no clock or `Math.random` was added.

Screenshots (`d3-view-shots/r5-*.jpg`): `emp-fallback-844-6x`, `emp-fallback-844`, `emp-fallback-1280-4x`,
`emp-lite-reduce-844-4x`, `emp-fights-844-4x`, `emp-wedge-rim-1280-6x`.

Question for the lead: please rule on `docs/requests/d3-view-atlas-body-xform.md`. It is one additive method on the
atlas view (WP4's file, and no drop-3 track owns it), and it is needed before drop 3's switch-on. To verify:
`git apply docs/requests/d3-view-atlas-body-xform.patch`, then step `?dev=1#sigfx/hardlight` and read
`__sigfx.held(7)`.

## Round 6 (REVIEW-D3V round 5 FIX)

Status: item 7 is fixed on the tree merged with today's main. The orchestrator approved the hook, and it is in its own
commit. N1 is done. N2 needs no line in PLAN-3, because the hook has landed. N3 stays the lead's.

**Merge.** `origin/main-ipy06f` (12182245) merged into `d3-view-l` with no conflict. Git merged `docs/decisions.md`
by itself, and both sides are kept.

**7. The screen table on main's re-rendered trooper.** The motion library's batch 1 redrew every frame of the Barrier
Trooper's core and extras sheets. Only the lock's four frames are unchanged. It also added `ready`, the melee guard loop
(three drawings in four steps: 0, 1, 2, 1). The idle is now `idle_v3`: six drawings in nine steps (0, 1, 2, 1, 0, 3, 4,
5, 3), with the pane's rim pulsing on keys 2 and 5 instead of 1 and 4.
- First I ran the tool on the old sheets, and it reproduced the committed table byte for byte. So every difference
  below comes from the art.
- `hardlight_screens.py`: `ready` is in its clips, and the pulse frames are now `idle_02` and `idle_05`. I checked
  every frame of main's art by eye with the polygons drawn on it, and two rules changed:
  - Smear arcs. The stab's crescent by the blade tip (`attack_b_06`) and the rising cut's arc (`attack_c_06`) passed
    as face parts, so the dead glass covered the blade's light. Both were in the round 4 and 5 table too, since the old
    art drew them as well. Now a part beside the face that is more than 4 times as long as it is wide is dropped. The
    two smears measure 4.9 and 8.5. The longest real part measures 2.9: `attack_c_08`'s strip under the blade. The
    per-frame exception for `attack_c_02` is gone, because the rules alone give that frame one part.
  - Parts per frame. On the new art `attack_06` came to 9 parts, over the cap of 8. Lit-edge pieces within 2 px of
    each other are now one part, since the trace's 1 px growth joins them. `attack_06` now has 6 parts.
- The table has 50 rows, up from 47. `ready_00`, `ready_01` and `ready_02` are new, each one part that leaves the cocked
  blade in front. Every row has at most 7 parts (`shield_lock_01`) and 32 points. Both caps are unchanged:
  `GLASS_MAX_PARTS` 8 and `GLASS_MAX_POINTS` 64. Before and after: `r6-table-smear-ready.jpg`.
- `hardlightScreens.test.ts`: `ready` is in `CLIPS`.
  - Main's art broke the old extent guard. `idle_05` (a pulse frame, with its lit rim) and `hit_03` have different
    faces but lie 0.5 lu apart in extent. The guard asked for 0.8 lu between any two rows, as a stand-in for the 1x
    sheet's rounding.
  - I replaced it with the exact check, run on the extents both sheets report. Every frame must land within
    `SCREEN_MATCH_LU` of a row with its own face, and at least 0.3 lu nearer to it than to any row with another face.
    Today's tightest case is 0.39 lu at 1x (`idle_05`/`hit_03`, and `shield_lock_00`/`_02` against `_03`).
  - The first test, that every frame at both densities picks its own face, is unchanged and passes.
- The cadence test's fake (`signatures3.test.ts`) now reads its clips from the sheets, so it follows the next
  re-render:
  - Each clip's steps, with a repeated drawing mapped to the table row that has its extent.
  - Each clip's step times, its `impactStep` and `holdStep` (the wind-up retimed to the sim's impact), and the walk's
    natural speed.
  - While the battle view says the trooper is in contact (`setEngaged`, `hasReadyLoop`), it plays `ready` in place of
    the idle, as `atlas.ts` C6 does.
  - It reports a reach, and the test's sim keeps a swinging unit's target on attack 0, as the sim does. So the battle
    view's staging really puts the trooper in contact.
  - The cadence test now also checks that the trooper is engaged and shows all three `ready` frames, with more than 30
    guard frames per run. The glass is on the face on every one of them.
  - The dead glass test used `attack_c_06` as its frame with two parts either side of the blade. With the smear gone,
    that frame has one part, so the test now uses `attack_b_05`.
- Dev page: in the `hardlight` scene, the near trooper now keeps its target between swings (`MELEE_HOLDS` and
  `ScriptSim3` in `scenes3.ts`; `page.tsx` uses them for the drop-3 scenes only). So at game scale it stands in contact
  with the Saboteur and plays `ready` between swings, as it would in a battle. The other scenes stage as before.

**The hook.** It is applied as is in its own commit, "Apply d3-view-atlas-body-xform (orchestrator)", and the request
is marked done.
- N1: a new test in `atlasMotion.test.ts` runs on the real `AtlasUnitView`, for both sides. In order:
  - A short retreat and a stop leave the sign of `bodyXformNow().sx` unchanged on every frame.
  - A retreat longer than `RETREAT_TURN_MS` flips it, and the turn narrows it below 0.75 of the full width.
  - On every frame it has the body's own sign and x-to-y ratio, and every call returns the same object.
  - After a stop it turns back, and once the view is destroyed it is null.
- N2: I did not add a line to PLAN-3's switch-on checklist, because the hook has landed. Drop 3's switch-on no longer
  waits on it.

**At game scale.** I stepped the `hardlight` scene at 60 fps from t40 to t112 on the dev server, with the hook in the
tree, and read `held()` for both walls on every frame.
- At 844 x 390, each wall had 180 switched-off frames. On none of them was the glass against the drawn facing, a match
  missing, the overlay's frame different from the match, or the glass invisible.
  - The near wall showed 22 `ready` frames (`ready_00`, `_01`, `_02`) and 128 swing frames (61 `attack`, 39
    `attack_b`, 28 `attack_c`). It also showed 29 idle frames before the first swing and the lock's frame at the
    switch-off.
  - The far wall showed 108 walk frames and 71 idle frames. It was turned for home on 62 frames and narrowed on 14.
- At 1280 x 720 the counts are the same: 180 switched-off frames per wall, no misses and 22 `ready` frames. The far
  wall was turned on 61 frames and narrowed on 14.
- What I saw:
  - On the near wall's `ready` frames at 844 x 390 (`r6-emp-ready-844-5x.jpg`), the glass is dark with its static,
    and the cocked blade stays lit in front of it. The thin mint line that climbs from the emitter on some frames is the
    failed boot (every 1.1 s), not lit face.
  - The far wall's fall-back at 844 x 390 (`r6-emp-fallback-844-4x.jpg`): the turn at t071-t073, home until t091, and
    the turn back at t092, with a dark screen on the side it faces.
  - Both walls at 1280 x 720 (`r6-emp-1280-3x.jpg`), the bash frames included: their lit rim is covered.

G9 (`__sigfx.measure(600)` at 844 x 390, headless Chromium):
- `stress3` High: 24.7 draws (max 56). Lite: 14.0 draws (max 35). Both: 27 particles at most, nothing dropped.
- That matches round 5, so the new faces cost no draws.
- The frame times (12.7-12.9 ms on average) cannot be compared with earlier rounds: the shared machine's load average
  was 34-36 during the run, against 7-9 in round 5.

AI-tells pass (Part 8):
- 1, specific: yes. It is the trooper's own screen, dead in its new guard stance too.
- 2, seen in its set: yes. Both walls at both sizes, the near one in contact with the Saboteur, on the Future's paving.
- 3, no residue: yes. The table is generated and its tests guard the match and the caps. The cadence fake reads the
  sheets, and the per-frame exception is gone.
- 4, glow only as a signal: yes, on the emitter, the failed boot and the boot-up only.
- 5, timing owned by the sim: yes. The window comes from the `hardlight` events, and the guard loop and the turn are
  the atlas view's.
- 6, things work: yes, on the merged tree and with the hook in it.
- 7-12: not applicable. No UI, copy or sound changed.

Checks, on the committed tree (merged with main, the hook in it):
- Both tsc configs are clean, and eslint is clean on `src/render`, `src/visuals`, `src/dev/sigfx` and
  `tests/integrity`.
- vitest over `src/render`, `src/visuals`, `src/dev/sigfx` and `tests/integrity`: 145 files, 5,526 passed and 1
  skipped.
  - Six files timed out in the full run, at load average 35: `realSim`, `stakes`, `skinSheetGen`, `damageBundles`,
    `hard-rules` and `lint-rules`. None of them touches this change. Run again on their own with a longer timeout,
    all six pass (64 tests).
- Both pairs in `signatures3.hash.test.ts` pass, the pinned one and the pin-free one. So do `golden.test.ts`,
  `hashTags.test.ts` and `sigSwitch.test.ts`. Live play and live hashes are unchanged.
- No `sim`, `ai`, `meta`, `core` or `content` file changed, and no clock or `Math.random` was added. The one change
  outside VIEW-3's paths is the approved hook, in its own commit.

Screenshots (`d3-view-shots/r6-*.jpg`): `table-smear-ready`, `emp-ready-844-5x`, `emp-fallback-844-4x`,
`emp-1280-3x`.

## Round 7: the Future on the real sim with the real cards (item 1)

`origin/main-ipy06f` (86d38206) is merged in (a fast-forward, no conflict). Drop 3's Future content and item 15's art
are in it, so this round looks at the tells on the real sim with `contentFor({ signatures: 3 })`.

**New real-sim scenes** on the sigfx page: `r.hardlight`, `r.strafe`, `r.titan`, `r.repair`, `r.mend`, `r.board` and
`r.dozer` for this round; `r.geode`, `r.pulse`, `r.ring`, `r.shell`, `r.deck` and `r.stars` are staged for the next one.

I judged every tell from one frame at 844 x 390 without a caption before I changed anything.

| Tell | What one frame said before | Now |
|---|---|---|
| Hardlight wall, EMP switch-off, boot-up | A violet arc, a dark screen with static, a mint boot. It reads | Unchanged |
| Glints: Strafer (nose), Clock Titan (halo hub), EMP Saboteur (pack) | Seen while the cycle is ready, gone when it is spent | Unchanged |
| The Strafer's strike | White stars and dust along the kerb. Nothing tied the plane to the troops | Laser bolts in the strip's magenta come down from the plane's guns, through the troops to the ground, one end of the strip to the other in 260 ms (`fx.strafe_stitch`, redrawn) |
| Repair (Repair Drone) and Mend (Tendril Nurse) | The same tiny mint pluses, lost on blue hulls | Repair: a spanner takes two turns on the healed machine and throws sparks. Mend: a tendril sprouts on the healed body and opens two leaves (`fx.mend`) |
| The Board Bandit's trample | He hopped behind the troops he rode over, and left a hoof-print | He passes in front of them, they go down behind him, and the blow's star and the board's light are on the body (`fx.overrun_kick`) |
| Two Board Bandits meeting | They stop face to face and trade blows. It reads | Unchanged |

The Bulldozer has the same Overrun, so it got the same treatment: its blade throws earth ahead instead of stamping a
hoof-print, and it stays in front of whoever it is driving over.

**How it works**
- The healed event names only the body. The mapper picks the nearest healer on its side with tags that fit and a radius
  that reaches. (Corrected in round 8: no drop-3 troop is both bio and mech, so a Repair Drone and a Nurse never compete
  for one body.)
- Each healed body shows the tool at most once a second. The heal numbers between are as before.
- `drop3.overrunRigs` in the feel tuning names the blade and the board. The Mammoth's feet keep `fx.trample`.
- Draw order only: the trampler is in front for at least 420 ms and until it is clear of the body (2.4 s at most).

**What I looked at**
- 844 x 390, default, Lite and Reduce motion: the strafe, both heals, the Board Bandit's pass, the Bulldozer, and the
  wall's switch-off, dead glass and boot-up. The glints and the two Bandits' meeting only in default.
- 1280 x 720, default and Reduce motion: the strafe, both heals and the pass. In Lite also the wall, the Clock Titan's
  glint and the Bulldozer.
- Lite draws four bolts instead of six and no dust. With Reduce motion the spanner, the tendril and the star do not
  turn or sway.

**Left open**
- While the Bulldozer's tail is still beside a rifleman, he comes to the front again, and goes behind it once more when
  it runs the next troop down. It is a small change of order, and I left it.
- The bolts go to the ground along the whole strip, so at the strip's edges one can land where nobody stands.

**G9** (`__sigfx.measure(600)`, `stress3`, 844 x 390, headless Chromium): High 21.3 draws (max 55), Lite 12.2 (max 36),
27 particles at most, nothing dropped. Round 6 had 24.7 (56) and 14.0 (35).

**AI-tells pass** (Part 8): 1, specific: the spanner belongs to the Drone, the tendril to the Nurse, the star and light
to the board. 2, seen in its set: yes, in brawls of four to seven troops. 3, no residue: none. 4, glow only as a signal:
yes, on the bolts' impacts. 5, timing owned by the sim: yes, each starts on the sim's event. 6, things work: yes. 7-12:
no UI or copy changed, and the sounds are the ones each event had.

**Checks**
- `npm run typecheck` (both configs), `npm run lint` and `npm run build` pass.
- vitest over `src/render`, `src/visuals`, `src/dev` and `tests/integrity`: 164 files, 5,956 passed, 1 skipped.
- New: `signatures3future.test.ts` runs the real scenes on the real sim, and checks that live and drop-2 content never
  reach these tells. The pinned live and drop-2 digests in `signatures3.hash.test.ts` are unchanged.
- Nothing in `src/sim`, `src/content` or the art sheets changed.

Screenshots: `d3-view-shots/r7-*.jpg`.

**Next push (item 2):** the geode burst and its cracks, the deck drones, the pulse, the stagger splash, the ring pull and
the star row.

READY FOR REVIEW 9671da3fe

## Round 8 (2027-01-02): the review's three findings and the second batch of tells

**The three findings**
- **The strafe starts on the enemy.** The first bolt lands on the near edge of the nearest living enemy on the strip, and
  always past the front edge of the Strafer's own front troop. The far end, the six bolts (Lite: four) and the 260 ms are
  as before. With nobody on the strip it rakes all of it.
- **The Bulldozer stays in front for the whole ride.** It remembers every troop it ran down and holds the front until it is
  clear of them all, at 1.1 of the two sizes. Only drop 3's rigs fill that list. This closes the first point round 7 left
  open.
- **Mend in a crowd.** With more than two sprouts up, those that open then are drawn at 0.8. Round 7's line about a body
  that is both bio and mech is corrected above.

**The second batch.** I read each tell from single frames at 844 x 390 without a caption, first alone and then in a fight
of 20 troops (a new scene, `r.brawl3`). None was cut.

| Card | One frame before | Now | Redesigned once |
|---|---|---|---|
| Crystal Guard, burst | An orange fireball with brown rocks | Uneven crystal splinters fly out to the blast's 60 lu (`fx.geode_burst`) | Yes: the first was a still ring of points and read as a flower |
| Crystal Guard, cracks | Nothing to see | One lit crack at 75% HP, two at 50%, three at 25%, on the slab and the head (`fx.geode_cracks`) | Yes: the first hung in the air beside the guard when it swung |
| Drone Carrier | An empty deck | Its two drones hover over ART-3's berths, take turns to fire, and go when the real two fly on | No |
| Sky Hermit | A pale ring, a clock and pink reticles | The halo over its head drops and opens to the 120 lu (`fx.pulse_ring`); the ground glows violet behind each marked troop for the 4 s (`fx.pulse_tint`) | The glow only: the first was too faint |
| Can Opener | A yank without a cause | A can's pull tab snaps up on the pulled troop and is torn off his way (`fx.ring_pull`) | Yes: the first had two holes and read as a figure 8 |
| Assault Gun, third shell | The same hit as the first two, and stars | The blast goes out of the troop's back in one ragged fan (`fx.stagger_splash`) | Yes: the first was three arcs and read as sound waves |
| Star Mortar | Three stars stacked in the air, and one ring | Each star slams down whole and stands a moment, so three stand in a row (`fx.star_land`) | No |

**How it works**
- Each tell needs its drop-3 content field or a card rule that no earlier drop has, so live, drop 1 and drop 2 never
  reach it.
- The stars land one after the other, about 0.1 s apart, because the sim's further stars fly longer. Each waits for its
  own landing.
- The cracks follow the slab and the head on every frame through a small read-only hook on the atlas view (`damageSpot`).
  They hide while a limb covers the spot.
- A deck drone's shot leaves the drone. The drones are drawn without a ground ring or a health bar: nobody can shoot them
  before they fly on.

**Weak spots**
- The ground glow is the quietest of the seven. In a tight pile the bodies cover much of it, and then the ring carries
  the tell.
- In Lite the geode has seven splinters instead of twelve, all in the upper half, and for a frame or two it still looks a
  little like a fan of petals.
- Two geodes at once cover the middle of a brawl for about half a second.
- The geode and the pulse still play the explosion and time-stop sounds. `geode_burst`, `pulse_sigh` and `stagger_shell`
  are AUDIO-3's.
- Judging blind here means me, who drew them. A newcomer has not seen them.

**What I looked at:** all seven at 844 x 390 in default and Lite and at 1280 x 720 in Reduce motion. The fight in default at
both sizes, and with Lite and Reduce motion together at 844. The strafe, the Bulldozer and the sprouts at 844 in default only.

**G9** (`__sigfx.measure`, 844 x 390, headless Chromium): `stress3`, 600 frames: High 21.3 draws (max 55), Lite 12.3
(max 36), as in round 7. `r.brawl3`, 300 frames: High 16.5 (max 55), Lite 12.3 (max 52), 81 particles at most, nothing
dropped.

**AI-tells pass** (Part 8): 1, specific: no two of the shapes can be swapped (crystal, halo, can tab, star, the carrier's
own drones, a blast with a direction). 2, seen in its set: yes, in the 20-troop fight. 3, no residue: none. 4, glow only
as a signal: yes, the cracks' light and the marked ground. 5, timing owned by the sim: yes. 6, things work: yes. 7-12: no
UI or copy changed.

**Checks**
- `npm run typecheck` (both configs), `npm run lint` and `npm run build` pass.
- vitest over `src/render`, `src/visuals`, `src/dev` and `tests/integrity`: 164 files, 6,014 passed, 1 skipped.
- New tests: the strafe's start, the whole ride, the crowd of sprouts, each of the seven on the real sim, every one-shot
  ending in its time in default, Lite and Reduce motion, and the same scenes on live and drop-2 content without any of
  them. The pinned live and drop-2 digests are unchanged.
- Nothing in `src/sim`, `src/content` or the art sheets changed.

Screenshots: `d3-view-shots/r8-*.jpg`.

READY FOR REVIEW 9180b6eb9

## Round 9 (2027-01-02): the burst and the cracks, drawn again

**The burst.** The reviewer's nine splinters, their start and their timing, as written. In default it reads as broken
crystal from the first frame, alone and in the brawl. Lite's first seven were checked: no flower either. Reduce motion
stands still at the full distance with the same turns.

**The cracks.** One redraw, and they stay.
- Three long, thin, uneven lines with a side branch, in the crystal's dark violet, with a hairline of pale violet in them.
  No white bolt and no thick rim. Each has its own shape, made for the face it runs over: the slab above its strap, the
  front of the head, the back of the head.
- They come up in place and do not grow or swell. At the last stage only the hairline beats (default motion only).
- **They stay inside the body.** I drew all three over the 56 frames of the nine sheet clips a living guard has data for.
  No crack pixel falls outside the body. In the game I looked at ten ticks of `r.geode`, the ones of the review included.
- Blind, at 844 x 390: a cracked stone. They are quiet. In a tight pile the HP bar still says it first, and the cracks say
  it to whoever looks at the guard.

**Why the old ones hung in the air: a fault outside the drawing.** The battle asked for damage spots by a unit's content age.
In the merged Future an ex-Cosmic card has the content age Future, but its spots are filed under Cosmic, so they never
loaded. Two things followed:
- Round 8's cracks always stood on their fixed fallback place. My round 8 line that they follow the slab and the head on
  every frame was wrong in the game.
- **For MERGE15:** unless a Cosmic bundle had loaded earlier on the page, every ex-Cosmic unit in the merged Future also
  lacked its damage marks (item 40). The level marks are filed and asked for the same way.

The battle view now also asks for the age of the sheet that draws the unit (`artAge` on the atlas view). Today's live cards
are drawn from their own age, so nothing changes for them. It asks when such a unit first appears, so the marks can come a moment after
it. The cracks have no fallback place any more: without a spot they are not drawn.

**Weak spots**
- In Reduce motion the two tallest splinters stand over the fallen guard for a moment and can look a little like ears. I
  kept the reviewer's values.
- I have drawn and judged these myself. The review's newcomer has not seen them yet.

**What I looked at:** both at 844 x 390 in default, Lite and Reduce motion, and at 1280 x 720 in Reduce motion. The brawl in
default and Lite at 844.

**G9** (844 x 390): `stress3` High 21.6 draws (max 51), Lite 12.4 (36). `r.brawl3` High 16.6 (57), Lite 12.3 (52). At most 82
particles, nothing dropped.

**AI-tells pass** (Part 8), for the two drawings: 1, specific: yes, the lines are cut to this guard's crystal. 2, seen in its
set: yes, in the brawl. 3, no residue: the old crack part is gone. 4, glow only as a signal: yes, the beat means the last
stage. 5-6, timing by the sim, things work: yes, and the spots now do. 7-12: no UI or copy changed.

**Checks**
- main-ipy06f at 36ea3bc8 is merged in (one conflict, `docs/decisions.md`, both sides kept).
- `npm run typecheck` (both configs), `npm run lint` and `npm run build` pass.
- vitest over `src/render`, `src/visuals`, `src/dev` and `tests/integrity`: 165 files, 6,045 passed, 1 skipped. The live and
  drop-2 digests are unchanged.
- New: a crack shows only on its spot and turns with it, and the battle asks for the damage spots of the age that draws a
  unit, once.
- Nothing in `src/sim`, `src/content` or the art sheets changed.

Screenshots: `d3-view-shots/r9-*.jpg`.

READY FOR REVIEW f999eac1a
