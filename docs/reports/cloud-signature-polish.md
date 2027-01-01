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

READY FOR REVIEW a23f065
