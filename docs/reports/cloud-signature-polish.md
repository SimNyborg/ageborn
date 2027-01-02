# Cloud report: SIGNATURE-POLISH

Branch `signature-polish`, from `origin/main-ipy06f` at `f3e0b07c`, merged with `11c7c76d` (the HUD banner fix). Brief: `docs/briefs/signature-polish.md`. Everything is behind the drop switches: `LIVE_SIGNATURE_DROP` stays 0, the Legion stays `released: false`, and live content has no Focus, Tunnel, Backstep or formations, so no player sees a change. No sim, content, save or golden change.

## What I did

- **Focus reset ring** (`docs/requests/drop2fix-focus-reset.md`). `eventMapper.ts` tracks each focus attacker's run from `attackStarted.focus`. When a run of two or more ends without a last bite (the attacker is stunned or knocked back, turns to a new target, or starts over at step 1), it plays `fx.focus_heat` with `step: 0, reset: 1` on the old target, following it. No sound plays. A kill counts as the run's last bite, so there is no reset when either troop dies, even in the same batch. In `signatureRecipes.ts` the new `FocusResetFx` draws a 200 ms steel-grey double ring and cools the heat on that bite at once. Reduce motion: the ring only fades.
- **N8, the "65" overlap.** On a hand-over, the new heat takes over the older heats at the same bite on its first placed frame and hides their pip and digit at once. The bit and glow still cool over 90 ms. The live set is now kept per layer (a WeakMap on the layer holding the effect roots), so two battle views never share it.
- **N9, the skin-pink bit.** At step 2 the bit's body stays steel. A new part, `fx.sig.p.bitTip`, carries the heat as a dark cherry nose that is scaled from the tip with the stack: about 40% of the bit at step 2, all of it at the cap. From step 3 the steel warms as before.
- **N10, the Backstep landing puff.** The puff now plays on the vfx layer, above the bodies, and billows out both ways past the feet. The skid and a low ring stay on the ground.
- **HUD tells** (`docs/requests/drop2fix-hud-tells.md`):
  1. The Fort slot fades to 40% (140 ms in, 200 ms out) while `HudModel.tunnelWarning` is set. The field is present only while an enemy tunneler is `surfacing`, and is built in `hudModel.ts` (`tunnelWarningOf`) from sim state. Taps still work, and a fort in hand keeps the slot fully bright.
  2. A minimap chevron (10 x 12 px) in the foe's colour sits just inside your base cap and points at it. It pulses once every 500 ms and shows steady with Reduce motion. It has an aria label (`hud.camera.tunnel`).
  3. The Hold flag's pill fades to 50% while `view.holdFlagCovered()` is true, that is, while one of my formations is drawn within 40 lu of the flag. This is a read-only getter in `battleView.ts` that uses the new `SignatureOverlay.formationNear`, and the grip's existing frame loop polls it. A drag always shows the pill at full strength.
  All rules are in the new `src/ui/hud/tells.css`; `hud.css` is untouched.
- **Testudo rows.** On this base they already hold still: `shellRows` fixes the group's row when the shell first stages (polish-fix 5). I logged the real `r.legion` run frame by frame (BattleView with the real sim at 60 fps, `stageRows` and `stagingDebug()` per frame). Over 831 member-frames in the closed phase, each legionary has exactly one row target (ids 1 and 3 at -6, ids 2 and 4 at -18). Its drawn y settles within the first ticks of the closed phase (the ease-in from closing) and then holds. So I made no change; the existing test "a closed shell holds still" in `signaturesStaging.test.ts` covers it.

## Decisions where the brief left a choice

- The Focus reset is based on events rather than state: the sim's `focusStep` is not in the contract's unit state.
- The Tunnel warning is a HudModel field rather than a ViewEvent, so it is correct after a replay seek. So I added no ViewEvent to `types.ts`.
- The Hold-pill test uses the overlay's real formation extent (the request's first option) through an optional bridge method instead of a new `HudCtx` field, so `session.ts` (not mine) needs no change.
- `src/render/test/drop2Fix.test.ts` tests my files; its landing test now expects the skid and the puff as two effects.

## Verified

- `npm run typecheck` and `npm run lint` are clean.
- New tests: `src/render/test/signaturePolish.test.ts` has 11 tests (mapper reset cases, N8 hand-over, the per-view set, N9 tints, the reset ring, Reduce motion, `tunnelWarningOf`, and that live content has no tunneler). `src/ui/hud/test/tells.test.tsx` has 3 tests (the fort yield, the chevron on both sides, the pill yield). `signaturesStaging.test.ts` has one more test (`holdFlagCovered`).
- The whole vitest suite passed (633 files, 12133 tests, 3 skipped; this includes the goldens and determinism), and `npm run build` succeeded.
- Live parity: nothing in the sim or content changed. The new view paths only fire on Focus, Tunnel, Backstep or formation events, and live content has none of them.
- Frame strips at device scale 1, 844x390 (sigfx page):
  - `docs/reports/img/sigpolish-focus-844.webp`: step 2 with a steel bit and one pip; then the new-target beat of the scripted scene, where the rhino dies, so correctly no reset ring appears.
  - `docs/reports/img/sigpolish-backstep-844.webp`: ticks 19-26; the landing dust is now visible around the feet over the figure.
  - Full frames for 844x390 and 1280x720, default, Lite and Reduce motion, were taken in scratch (72 frames); a single pip shows at every hand-over.

## Not done

- The reset ring has no scripted sigfx beat (the focus scene's "reset" beat kills the target, so it rightly shows none). It is covered by unit tests only. A sigfx scene is not mine to add.
- The HUD tells are checked by component tests, not by a screenshot in a real `?dev=1&sig=2` battle: staging a Sapper surfacing at a live gate needs a scripted match, which I did not build.
- The optional tail (d3-art-aim-deck, d3-ui-bubble-avoid) is not started.

## Questions for the orchestrator

- Should the focus sigfx scene get a beat where a stun breaks a run, so the reset ring can be judged on screen? (It is in `src/dev/sigfx/scenes2.ts`, which is not mine.)

## Round 2 (feedback round 1: PASS with three fixes and a scripted beat)

- **Finding 1, the reset lost in the shove's dust.** The break now plays where the eye already is. The run's last pip (the mapper passes `last`, the run's step) loses its heat to steel in 60 ms, then tips, drops 7 lu and fades over 200 ms at its own anchor above the head. 60 ms later, as the second beat, a steel ring 1.5 times the bit's length opens on the bite. It starts at 85% of its size, so it reads wide from its first frame. While it plays, the effect lifts its root to the top of its layer, so a shove's or a stun's burst drawn in the same batch no longer covers it. Reduce motion: the pip greys and fades without the drop or tilt, and the ring keeps its size. After a run of one there is no pip, only the ring. Strip: `docs/reports/img/sigpolish-reset-stun-844.webp` (844x390, device scale 1, ticks 145-149 of the new beat: the grey "3" drops, then the ring opens).
- **Finding 2, the Fort slot looked switched off.** I tried both options side by side (`docs/reports/img/sigpolish-fort-yield.webp`: normal, then only the frame, ring, timer and price at 45% with the picture at full strength, then the whole slot at 68%). Dimming only the parts kept the ready glow at full strength, so the button still pulled the eye, which defeats the point of the fade. **Choice: the whole slot at 68%.** It is calmer, and the picture and price still read, so it looks tappable.
- **Finding 3, the Lite landing puff.** Lite has no particles, so its pale ring read as a sparkle. In Lite the ring now takes the push-off's ochre dust tint, and two low dust clouds slide out either way from the feet (`docs/reports/img/sigpolish-lite-landing-844.webp`, ticks 20-23). The default and Reduce motion puffs are unchanged.
- **Item 4, the scripted beat.** The `focus` scene in `src/dev/sigfx/scenes2.ts` goes on after the kill: a run of 1, 2, 3 on the Bonker, a stun on the Driller at tick 144 while both live, and a fresh step 1 at 170. New beats: `run3: 137`, `stunBreak: 145`, `after: 152`. The strip above comes from it. I judged the shove case through the unit test only: the mapper takes the same path for `knockback` as for a stun (`sigSpoil`), and the root lift covers any burst played in that batch.
- Tests: `signaturePolish.test.ts` covers the two beats (the pip's position and greying, the ring's width, the root on top, the heat cooling), the no-pip reset after a run of one, and Reduce motion. The mapper test checks `last`.
- Finding 4 (the bit at the ground line) is older than this branch and left for the next art round, as the review says.

READY FOR REVIEW 28106e4

## DROP2-TELLS (feedback push 2: four small faults in drop 2's tells)

Same branch, behind the drop 2 switch. Paths: `src/visuals/effects/signatureRecipes.ts`, `src/render/{battleView,eventMapper,signatureFeel,types}.ts`, `src/dev/sigfx/real.ts`, tests. Three new real-sim scenes on the sigfx page stage the four: `r.driller` (a Steam Driller runs a Focus of five on a low Riveter, then turns to a tall Steam Tractor, which breaks the run while both live), `r.mantlet` (two Iron Mantlets lock a Shield Wall over Carbineers and break when Riveters close) and `r.marshal` (the Grand Marshal's War Cry over Fusiliers).

1. **The grey pip no longer jumps.** The reset effect takes the live heat's last drawn pip position (the nearest heat at that bite, whether taken over or not) and tips and drops from there. It also uses the heat's anchor: both sit on the Driller's weapon tip (see 2), so when no live heat is found it starts from the same offset. Strip: `docs/reports/img/dt-1-focus-reset-pip.webp` (real sim, the break at ticks 141-145, at 844 and 1280, before and after: before, the grey 5 starts at the bite; after, where the live 5 stood).
2. **The bit sits on the drill.** The heat now uses `contact: { from, tip: true }`, a new optional field on the `fx` action (`types.ts`). The view places it on the attacker's own weapon tip and it follows the attacker: along the lane at the measured reach's tip, and at the height where the art holds the tool (the muzzle anchor). The impact frame's tip height sat low on the thrust, and the old contact point clamped it into the victim's body, which put it at the ground line against a low target. Because the bit now stands at chest height, the pip comes down from 40 to 34 lu and stands at the Driller's head, clear of its HP bar. Strip: `dt-2-focus-bit.webp` (steps 2, 4 and 5 on the low Riveter and step 2 on the tall Tractor, 844 and 1280).
3. **The War Cry keeps its rim in Lite.** The team ring sprite now plays in every mode (one sprite, 520 ms). Strip: `dt-3-warcry.webp` (844 default, Lite and Reduce motion, and 1280 Lite, before and after).
4. **The Shield Wall has its own band.** A wall whose shields are all plate (`shieldMatOf` gives metal: the Iron Mantlet's) lays `fx.formation_band` with `plate: 1`: two riveted steel halves (new parts `fx.sig.p.bandPlateL`/`R`: an inked, rounded plate with a lit top edge, a seam and rivets), tinted steel with a little of the team, over the faint team band. As the wall locks, they slam together and settle with a short squash; as it breaks, they slide apart and fade. Reduce motion keeps only the fades. I found two reasons the old band never showed. It was only as wide as the line, so it sat under the troops' boots, and the wall's own Cover zone is added to the same layer later and covered it. So the plate strip reaches 24 lu past the end members and lies 5 lu in front of their feet, and it stays above the Cover zone. It is the same BandFx recipe with its own shape, and other formations keep their band. Strip: `dt-4-shieldwall.webp` (844 default, Lite and Reduce motion, and 1280: forming, standing, breaking).

**Bars.** Before and after at 844x390 in real fights and at 1280x720 as above, with Lite and Reduce motion for 3 and 4. No draw call outlasts its tell: the plate halves live in the band, which ends with the formation, and the Lite rim lasts 520 ms. Effects tests in `src/render/test/signaturePolish.test.ts`:
- the reset pip starts at the live pip's place when the reset lands at another anchor;
- the heat and the reset carry `contact.tip`;
- the Lite War Cry keeps the team rim (this test fails on the old recipe);
- the plate band draws two halves that slide apart when it breaks, and a Phalanx band has none;
- live content forms nothing (no unit has a formation role), so drop 0 draws none of this.

Nothing touches `src/sim` or the art sheets.

**Gates and limits.** Typecheck and lint are clean, and the whole vitest suite passed (633 files, 12,141 tests, 3 skipped). The `focus` scripted scene (round 2's stun beat) still plays. The 1280 crops follow the Driller and are small; the plate band at 1280 is in the last two rows of `dt-4-shieldwall.webp`.

READY FOR REVIEW 4ace176

## DROP2-TELLS Round 2 (feedback: FIX for the Shield Wall and the Focus pip)

1. **The Shield Wall's tell is on the shields now.** The ground band is dropped for this formation. While the wall stands, one lit steel edge (an inked bar with a bright core and a white glint, a rivet at each end) joins the front faces of the rear and the front shield at shield height, reaching 7 lu past each face so it spans both shields. It is drawn over the bodies (vfx layer). The overlay places it every frame from the bearers' drawn bodies, so it follows their walk bob, hops and shoves, and it tilts when the two stand in different depth rows. It never floats between them. Forming: it sweeps from the rear shield to the front one in 150 ms. Breaking: it splits at the seam, and the halves drop and tip apart over 200 ms with a short spark from the seam. There is no linger, because the split is the tell. Reduce motion: the edge is there at once and only fades on the break. Lite: no spark. It is still `fx.formation_band` (`plate: 1`) with its own parts (`fx.sig.p.plateEdge`, `fx.sig.p.rivet`), and no new system. Strip: `docs/reports/img/dt-4-shieldwall.webp` (the real `r.mantlet` fight at 844 default, Lite and Reduce motion, and at 1280: before and after).
2. **The Focus pip stands below the HP bars.** Its x is the weapon tip and its height is 13 lu over the tip. When either troop's HP bar would come within 8 lu, the view lowers it (`pipY`, set where the view emits the heat; `battleView.focusPipY`). The grey reset pip still starts from the live pip's last drawn place. Strips: `dt-1-focus-reset-pip.webp` (the break) and `dt-2-focus-bit.webp` (steps 2, 3, 4 and 5 on the low Riveter and step 2 on the tall Tractor), each at 844 and 1280, before and after.

**Blind look** (one 844x390 frame each, no caption): the Focus frame reads "2" at once, between the two troops and clear of both bars. The wall frame shows a riveted steel bar tying the two Mantlets' shields together under the shield glyph; you can see the two stand as one. Because the rear Mantlet stands a depth row behind, the bar runs at a slant, and on a still frame it can read as a held bar as much as a plate edge. If the reviewer wants it level, the two faces can share one height (the mean), at the cost of the rule that the line tilts with the shields.

**Tests.** `src/render/test/drop2TellsPlacement.test.ts` (new; the real sim and the real art on `r.driller` and `r.mantlet`):
- the pip stays at least 8 lu below both bars at every step, against the low and the tall target;
- the edge runs from the rear bearer's shield face to the front one's, between feet and head.

`signaturePolish.test.ts` covers the edge's sweep, hold, split and drop, Reduce motion, the rivets keeping their shape, and the reset pip starting from the live one.

**Gates.** Typecheck and lint are clean. The whole vitest suite had one failure on the first run: a drop-3 wall of Barrier Troopers took the plate edge, because their age's shield defaults to metal, so its glyph lost its linger. The plate tell is now only for shields the feel config names as plate (the Iron Mantlet), never a hardlight or sand Cover. After that fix, the render, visuals, HUD, dev and integrity suites pass.

READY FOR REVIEW 830fb0689d

## DROP2-TELLS Round 3 (orchestrator: show the second shield)

- **The Shield Wall shows its second shield.** The lit edge and its parts are gone. While a plate wall stands, a second plate of the Iron Mantlet's own kind is locked on top of the front bearer's shield, its bottom edge 4 lu into the shield's top like a roof tile, in front of both men, so the shield stands twice as high. It is drawn after the Mantlet's sheet, idle frame (measured from the HD sheet: 19.5 x 26 lu, about 15 lu ahead of the feet, top at 30.5 lu). The body is steel with the team under it, as the sheet's plate shows the team underlay. Over it: an inked rim, the pale panel with its cog, the vent row and the corner rivets (new parts `fx.sig.p.mantletPlateBody` and `fx.sig.p.mantletPlate`). The overlay places it every frame from the front bearer's drawn body and facing, so it follows walk, hits and shoves.
  - Forming (150 ms): it comes up from behind the shield's top, lands with a small squash and a short light along the seam.
  - Standing: still, no glow.
  - Breaking (200 ms): it tips forward off the top about its front foot and falls, with a spark at the seam in the default mode only. There is no linger.
  - Reduce motion: a fade in and out where it stands. Lite: no spark.
  - Bars: it may cover part of the front man's face, but its top stays below both bearers' HP bars (tested), and the glyph sits above the bars.
  - It is still one effect, `fx.formation_band` with `plate: 1`, and only for shields the feel config names as plate (the Iron Mantlet).
- **Blind look at 844x390** (one frame, no caption): two Mantlets behind one tall, double-panelled tower shield under the shield glyph. A newcomer would say "a shield wall" or "a big shield": the wall reads as a wall, and nothing in the frame looks like a weapon now. Strip: `docs/reports/img/dt-4-shieldwall.webp` (844 default, Lite and Reduce motion, and 1280: forming, standing, breaking; before is round 1's base, after is this round).
- **Tests.** `drop2TellsPlacement.test.ts`: the plate stands on the front bearer's shield (position, facing), with its top under both HP bars. `signaturePolish.test.ts`: it rises, lands with the squash and the seam light, stands still with no glow, tips and falls with a spark; Lite has no spark; Reduce motion fades without falling; other formations keep their band.
- The Focus pip is unchanged since round 2 (the orchestrator called it done). The previous READY line named the merge commit (830fb068, which does exist on the branch) rather than round 2's own commit f91f6de3. This one names this round's own commit.

## DROP2-TELLS Round 4 (the second plate's colour)

- **The plate is steel in the team's colour now, not a pale panel.** Both sprites are tinted from the team:
  - the face (panel, cog, rivets) with `mixRgb(team, 0x5a5a5a, 0.35)`;
  - the body with that mixed 40% toward the sheet's frame grey.
  The outline is the sheet's ink, with no rim light on body or panel. The white top highlight is removed. The vents are the shield's own dark slits in the ink colour. No pixel of the plate is brighter than the shield's lit rim; the brightest plate pixel on the blue side is (56, 102, 169).
- **Measured at 844x390 (device scale 1, tick 20 of `r.mantlet`; mean colour, ink pixels left out):**

| | real shield's panel | second plate's face | second plate's frame |
|---|---|---|---|
| Blue (my side, default preset) | (58, 98, 160) | (49, 89, 149) | (55, 83, 124) |
| Blue (high-contrast preset) | (50, 82, 143) | (41, 73, 134) | |
| Orange (enemy side, new scene `r.mantlet.foe`) | (166, 104, 39) | (149, 96, 40) | (126, 88, 50) |

  The plate lands about 10 below the shield's own panel in each channel, so it reads as the same steel a shade further from the light. Strip: `docs/reports/img/dt-4b-plate-colour-844.webp` (both teams, zoomed from the 844 frame).
- **Blind look** (one 844x390 frame, no caption): on the blue side, a Mantlet behind one tall shield of two stacked steel plates. On the orange side, the same, a little coppery because the enemy team colour is orange. Neither reads as a sign or a panel any more, so I kept the effect.
- Merged origin/main-ipy06f first, without conflicts. Lint is clean, and `signaturePolish`, `drop2TellsPlacement`, `signatures3`, `signaturesStaging`, visuals, sigfx and integrity pass (4,582 tests).

READY FOR REVIEW 6b06786d
