# VIEW-2 report: the drop-2 tells (milestone V2)

**Status: done on scripted event streams; real-sim scenes not done.** All seven drop-2 kinds and the Firing Line and
Square poses have their tells, mapper cases, overlay state, sigfx scenes and tests. They were checked at game scale
at 844 × 390 and 1280 × 720, with High, Lite and Reduce motion. K1, K2 and C2 had not landed in `main-ipy06f` by the
last merge (603ac8c), so no `r.*` drop-2 scene runs the real sim yet, and `?dev=1&sig=2` has not been tried. The
scripted streams use the M0 contracts, so the mapper and overlay need no changes when the real sim emits the same
events. See "Open questions" item 1.

Branch `d2-view`. Additive and inert: goldens 01-18 pass, `SIM_VERSION` is unchanged, and package.json and the
lockfile are untouched. Live and drop-1 streams carry no drop-2 event or field, so they map exactly as before (tested).

## What I built

| Commit | What |
|---|---|
| f3182e8 | The recipes (`fx.burn`, `fx.burn_tick`, `fx.focus_heat`, `fx.backstep_dust`, `fx.tunnel_burst`, `fx.tunnel_mound`, `fx.tunnel_trail`, `fx.surface_crack`, `fx.trample`, `fx.rampage`, `fx.spot_mark`), the state icons `burning`, `burrowed` and `raging` (Rampage stacks as 1-3 dots under the plate), the mapper cases, the overlay state and the feel rules |
| d77d23c | The drop-2 effect ids added to the DESIGN id list in the test helper `designIds.ts` (see "Notes for the lead"); A13 stand-in sounds |
| a5011e9 | Drop-2 scenes on the sigfx page (`scenes2.ts`); the page plays the newest drop's content (`LATEST_SIGNATURE_DROP`) and preloads gunpowder and industrial art. Polish from the screenshots: the flame's shape and A11 brown rim; a Focus bite that reads on a pale sky; a bigger mound with the burrowed pip riding on it; visible furrows; cracks wider than the troop that run hot over the telegraph. Fixed: world motes in overlay-made effects started far off screen (`make` now plays at the unit) |
| f767553 | `src/render/test/signatures2.test.ts` (16 tests). G9 fix: flames, embers and burn-tick embers are drawn plain-blend, and the additive parts come last |

### The tells

- **Burn:** two or three flame tongues on the body, licking out of phase, with a warm light, rising embers and a wisp
  of smoke. They last as long as the burn, and a renewal keeps the same flames. The catch is a flare and a crackle,
  which a renewal skips. Each tick flares at the feet and rolls into one small running number per troop (`burn:<id>`,
  merged over 1.1 s), with no blow spark. The pip is a flame glyph. The colours follow A11's damage fire (pale core,
  peach body, brown rim, all under 40% saturation).
- **Focus:** no tell on the first hit. From the second hit, the bite glows hotter at the drill's contact point on each
  consecutive hit: dull red, orange, yellow, then white-hot at the cap, with more and faster sparks. A heat ring
  shimmers from step 4. The whine climbs 2 semitones a step. A new target (step 1) is plain again.
- **Backstep:** a `unitLeap` over the sim's hop (`hopMs`, 300 ms by default) with take-off dust thrown toward the foe.
  The overlay plays `hop_back` if the art has the clip.
- **Tunnel:**
  - Digging: `burrow`, or a fallback sink, with dirt thrown up.
  - Under: the body hides, a heaving mound rolls along the lane, clods spill off it, and a furrow is left every 170 ms.
    Reduce motion leaves the furrow out. The burrowed pip rides on the mound.
  - Surfacing: `surface`, or a fallback rise. A crack ring runs from 20 to 40 lu and glows hotter over the remaining
    telegraph. It is louder (an alert and a small shake) when the tunneler surfaces at your gate.
  - Up: the breakout burst and a thump.
- **Overrun:** the trampled troop tumbles aside (a view offset, a duck and a tilt; with Reduce motion, half the slip
  and no tilt) and rights itself in about 340 ms, in a puff of dust and a hoof print.
- **Rampage:** a little growth per stack (4% a stack, with a short pop), the raging pip with a dot per stack, a claw
  burst and a bite.
- **Spotting:** a flare on the marked target, and a dotted team-coloured arc from the gun to the impact for a
  `spotted` shot.
- **Firing Line and Square:** the existing drop-1 code already sets the front rank's `kneel_fire` and the Square's
  `square` pose with their glyphs. Drop 2 adds the forming dust and sound rules (`sig.formed.firingLine`,
  `sig.formed.square`).

Pip priority (at most one icon per unit): burrowed > aiming > charging > burning > raging > raid.

### Checks

- `tsc` (both configs) and eslint on my paths are clean.
- Vitest: 92 files and 4,861 tests pass, covering `src/render/test` and `src/visuals/test` (with the colour rule on
  every drop-2 variant), `golden.test.ts` and `content/test/signatures.test.ts`.
- G9 on the sigfx stress scenes, 844 × 390, 360 frames after 4 s, two rounds:

| Scene | View ms a frame (avg / p95) | Draw calls (avg / max) | Particles max |
|---|---|---|---|
| `stress2` (80 troops, every drop-2 tell), High | 1.54-1.68 / 2.5-2.8 | 37-39 / 78 | 99 of 1,500 |
| `stress2` with no drop-2 events (the same troops and blows), High | 1.32 / 2.2 | 31 / 61 | 83 |
| `stress2`, Lite | 1.13-1.35 / 1.7-2.4 | 20.7 / 42 | 99 of 300 |
| drop 1's `stress`, High (for comparison) | 1.39-1.50 / 2.1-2.3 | 26-27 / 40 | 103 |

  The drop-2 tells cost about +0.3 ms a frame, within G9's +1 ms. Before the G9 fix, the High average was 62 draws
  and the maximum 116 (over the cap of 80): an additive glow under every fire split the batches. Lite's average is
  half its cap of 40, but one spike frame reached 42. `stress2` is harsher than a real battle, with two burns a side
  every 3 s, four drills, three skirmishers hopping and both Sappers tunnelling.

## Screenshots

- Committed boards: `docs/signatures/reports/d2-view/`
  - `phone-high.jpg`, `phone-lite.jpg` and `phone-reduce.jpg`: 844 × 390, crops around the tell.
  - `desktop-high.jpg`: 1280 × 720, full frames.
  - Beats: Burn burning, Focus step 6, the Backstep hop, Tunnel under and late telegraph, Overrun's first trample,
    Rampage stack 2, the Spotting arc, the Firing Line volley, the Square against the charge.
- The full frame sets are in the session scratchpad, not committed.
- To reproduce: `npm run dev`, then `http://localhost:5173/?dev=1#sigfx/<scene>` (append `&lite=1` or `&reduce=1`),
  and use `window.__sigfx.load/step/beats/screenOf/measure`.
- Scenes: `burn`, `focus`, `backstep`, `tunnel`, `tunnelMine`, `overrun`, `rampage`, `spot`, `firingLine`, `square`,
  `stress2`.

## Open questions for the lead

1. **Real-sim scenes.** K1, K2 and C2 were not in `main-ipy06f` when I finished. Once they land, someone should:
   - add `r.burn`, `r.tunnel` and so on to `real.ts`, as drop 1 did;
   - run `?dev=1&sig=2`;
   - re-run `signatures2.test.ts` and the sigfx captures.

   Two things to check then:
   - that the sim's `backstep` really moves x over `hopMs`; the scripted sim glides it over 6 ticks;
   - that `attackStarted.focus` counts from 1, which the mapper assumes. The contract says so.
2. **`designIds.ts` is outside my paths.** The test in `src/render/test/designIds.ts` requires every feel-rule effect
   id to be a DESIGN id, so I appended the 11 drop-2 effect ids after `fx.state_icon`. Please keep this hunk, and add
   the ids to DESIGN A18.17.10 / A14 if the lead keeps the DESIGN list:
   - `fx.burn`, `fx.burn_tick`, `fx.focus_heat`, `fx.backstep_dust`
   - `fx.tunnel_burst`, `fx.tunnel_mound`, `fx.tunnel_trail`, `fx.surface_crack`
   - `fx.trample`, `fx.rampage`, `fx.spot_mark`
3. **The Burn number.** Ticks merge into one small number per troop for 1.1 s. If UI-2 or the lead prefers no
   numbers for ticks at all, change the `number` push in `sigBurnTick`.

## Notes for other tracks

- **battleView owner (requests, not done: not my file):**
  - A burrowed tunneler's HP bar and ground shadow are still drawn. `drawBars` and `drawShadows` run before the
    overlay hides the body, and a full-HP bar is hidden anyway, so this shows only after damage. Please skip bars and
    shadows for units the overlay reports as underground; the overlay could expose `underground(id)`.
  - A burrowed dot on the minimap (brief 6.4) needs the minimap's owner: `Observation.units[].burrowed`, or the
    overlay's state.
  - The team ring under the mound (the shadow's) reads well, so keep that one if only the bar goes.
- **AUDIO-2:** every drop-2 sound is an A13 stand-in. Swap the ids in `feel.config.json`:

  | Rule | Stand-in | Wanted |
  |---|---|---|
  | `sig.burn.ignite`, `sig.burn.tick` | `fuse_hiss` | a catch and a crackle |
  | `sig.focus` | `mat_armour`, pitched up 2 semitones a step | a drill whine |
  | `sig.backstep` | `swing_whoosh` | — |
  | `sig.tunnel.dig` | `leap_land` | a shovel and dirt |
  | `sig.tunnel.under` | `step_mech` | a low rumble |
  | `sig.tunnel.surface` | `fort_crumble` | — |
  | `sig.tunnel.surface.threat` | `fort_crumble` + `alert_heavy` | — |
  | `sig.tunnel.up` | `fort_hit_stone` | — |
  | `sig.trample` | `step_heavy` | — |
  | `sig.rampage` | `hydra_bite` | — |
  | `sig.spot.fire` | `flare_pop` | — |
  | `sig.formed.firingLine` | `stance_hold` | — |
  | `sig.formed.square` | `brace_clank` | — |

- **ART-2:**
  - `hop_back` is optional; without it the hop is the leap arc.
  - The Sapper's `burrow` (1,000 ms) and `surface` (1,500 ms) clips are used and match the default `digMs` and
    `telegraphMs`.
  - Fallbacks cover any tunneler without them.
- **UI-2:** the state icons `icon.state.burning`, `.burrowed` and `.raging` are in the manifest if the card detail
  wants them.
