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

- Modern on the real sim (`r.fuse`, `r.dive`, `r.sandbag`): K3a, K3b and C3a.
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
