# Cloud report: DROP2-FIX (drop 2's fix round from the play reviews)

Brief: `docs/briefs/drop2-fix.md` on `main-ipy06f`. Branch `drop2-fix`, merged with `main-ipy06f` fd6c1ace before
the push. No sim, AI, raw content number, generated content, save, HUD, Pause, layout or event mapper file touched;
`SIM_VERSION`, goldens, the live content hash and the save version are unchanged. Drop 2 stays behind its switch
(off); the drop-2 and live view digests in `signatures3.hash.test.ts` still pass unchanged.

## What was done

**Art review (`drop2-review-art.md`)**

1. **S2-1 Burn.** The flame part is now marsh green with a dark rim, a lime body and a pale core, and its embers and
   tick sparks follow. It matches the Lindworm's live green breath, so Burn is one fire, not two, and at full
   strength it reads at 844 and 1280 (`docs/reports/drop2-fix/burn-844.webp`).
2. **S2-2 Focus (b).** `FocusHeatFx` draws an inked, cel-shaded 22 lu fluted drill bit at the Driller's reach. It
   steps from steel to dull red to bright orange over the stack, thrusts on the wind-up, keeps a residual glow for
   about a second after each bite (so it never goes cold between hits of a stack), and adds a heat ring, heat haze
   and sparks from the third hit (was the fourth). Lite drops the haze; Reduce drops the thrust and pulse.
   (`focus-844-dpr2.webp`, steps 2, 3 and 4 against the same frames before.) Not done: (a) the silhouette and the
   reset flash, see "Not done".
3. **S2-3 Tunnel at your gate (a).** In the render layer only: a surfacing Sapper is drawn 48 lu towards the lane,
   and the crack is drawn there too, so neither sits under the base art or the fort button. The crack ring is now
   60 to 80 lu across (about 1.5 troop footprints), with dark cracks, a bright dust rim that beats with the 1.5 s
   timer, a thin timer ring that closes to the middle, and clods and dust that rise above the ground line (so the
   warning shows even where the card tray covers the lower half of the ring at 844). The drawn shift eases back to
   the sim x as soon as the Sapper is in a duel, so no hit lands on empty ground (`tunnel-844.webp`). (b) and (c)
   are HUD: request `docs/requests/drop2fix-hud-tells.md`.
4. **S3-1 Backstep.** Units of one backstep card on one side stand in an echelon: grouped by three, spread in x by
   their depth row (75% of the row offset, at most 18 lu), eased. The three Voltigeurs read as three figures. Each
   hop now ends in a landing puff and skid in the age's ochre dust (`backstep-844.webp`). Only units with a backstep
   ability move, so every live troop is untouched (tested with live Voltigeurs and Fusiliers).
5. **S3-2 Hold flag over the Square.** The drag pill is HUD DOM (`src/ui/hud/HoldFlag.tsx`), so it is a request in
   `drop2fix-hud-tells.md`, with a fallback for the video shot.
6. **S3-3 Rampage.** Each stack pops the Hydra with a squash and stretch (about 110% tall at the peak, then it
   settles at its grown size; none with Reduce motion), and the stack pip carries a numeral 1 to 3 on a small plate
   (`rampage-844.webp`; the stretch shows best at 1280 in `all-1280.webp`).
7. **S3-4 Camera at 1280.** Not changed; proposal under "Proposals".

**UI review (`drop2-review-ui.md`)**

8. **S2-1 and S3-1, option 2.** `detailCounterClasses` (`src/ui/screens/model/cards.ts`) builds a signature unit's
   Weak row from its named counters' classes minus the classes its Strong line names. The Sapper now reads Weak vs
   Infantry, and the fifteen S3-1 cards lose the classes their lines do not back. Tests updated in
   `cardDetail/test/signatures.test.tsx`, with a new Sapper test. `trayKeywords.test.tsx` needed no change.
9. **S3-2.** The Carbineer "forms a Square", like the Fusilier and the caption.
10. **S3-3.** The Steam Tractor's blade is a "plow" in both its lines (the copy guide spells US: "armored"). The test
    pinning the line in `src/content/test/signatures.drop2.test.ts` follows. The sound id `plough_scoop` stays.
11. **S3-4.** No node built; proposal under "Proposals".

New test file: `src/render/test/drop2Fix.test.ts` (echelon by depth on both sides and its cap, live troops never
move, the landing puff, the surfacing shift and crack place, the pull-back in a duel, the Rampage stretch and its
Reduce motion case).

## Decisions where the brief left a choice

- **Burn green, not orange.** The breath is live content and cannot change, so making Burn match it is the only way
  to one fire colour. Orange would sit in the team hue band (A11), read as the enemy's colour and have to stay pale,
  which was the cause of the pale spikes. Green is outside both bands and can be saturated.
- **The heat on an overlay bit, not on the unit sheet.** The sheet is live art; changing it is out of this package.
  The bit sits at the Driller's own reach and points back at it, so it ties the heat to the right troop once the
  stack starts.
- **Shift the Sapper on screen, not in the sim.** The brief puts the fix in the render layer. The sim keeps the
  Sapper at its gate x; only `drawX` moves, through the hook battleView already offers (`sigOverlay.gatherOf`), so
  the stinger and knockback paths and the mapper are untouched.
- **An echelon by depth, not a spread by id.** A first try spread by `id % 3`; it fought the crowd spread and still
  read as a column. Depth rows give three distinct figures on every tick.
- **Ochre `0x988a72`.** The warmer `0x9c8462` failed the A11 colour rule in the Reduce variants (83% of the puff
  over the saturation limit).
- **UI option 2 changes a few drop-1 rows too.** The review chose it knowing so. Example: the Boulder Hurler loses
  its Weak row, because every class its named counters have is already named by its Strong line. This is a live
  card-detail change of the drop-1 and drop-2 previews only (`LIVE_SIGNATURE_DROP` is 0), asked for by the brief.

## Measurements

- **Frames:** six shots (Burn, Focus, Tunnel at your gate, Backstep, Square, Rampage) on `?dev=1&sig=2`, before (a
  worktree of 18442345^ on a second dev server) and after, at 844 x 390 and 1280 x 720, in normal, Lite and Reduce
  motion, 3 to 4 offsets each: 216 frames. Every beat lands on the same tick before and after in all cells (Burn 919,
  Focus 1110, Tunnel 959, Backstep 276, Square 837, Rampage 1443), which confirms the sim is untouched.
- **Focus close-up** at device scale 2, steps 2 to 4, before and after. The bit change of the last commit (ink line,
  1.1 to 1.45 scale) was captured in this close-up only; the 1280 sheet shows the bit before its outline.
- **Tests:** whole vitest suite 11,978 passed, 3 skipped; `npm run build` passes; typecheck and lint clean. The
  colour rule (`signaturesFx.test.ts`) passes for every new part and variant.

## Screenshots (committed, about 800 KB in all)

`docs/reports/drop2-fix/`: `burn-844.webp`, `focus-844-dpr2.webp`, `tunnel-844.webp`, `backstep-844.webp`,
`rampage-844.webp` (each: before row over after row; normal, then Lite and Reduce), and `all-1280.webp` (the five at
1280 in normal, Lite and Reduce). Square has no render change, so no strip.

## AI-tells pass

Every changed effect has a reason that belongs to Ageborn: the green fire is the Lindworm's own marsh breath, not a
generic poison; the heat sits on the Steam Driller's fluted bit, not a generic power-up glow; the crack throws the
age's dark dirt clods; the dust is the Gunpowder road's ochre; the Rampage numerals sit on the same pip the drop
already had. Strings: "form a Square" is the game's one term, "plow" its house spelling. No filler, no em dashes.

## Not done

- **Steam Driller silhouette** (art S2-2 a): live unit art; request `docs/requests/drop2fix-driller-silhouette.md`.
  It is the bigger lever: the overlay bit reads once the stack starts, but in a pile at 844 it is still small.
- **Focus reset flash** (art S2-2 b, last part): needs a mapper event; request `drop2fix-focus-reset.md`.
- **Fort button fade, minimap arrow, Hold flag pill** (art S2-3 b/c, S3-2): HUD; request `drop2fix-hud-tells.md`.
- **Camera at 1280** and the **War Path node**: proposals below, as the brief says.

## Proposals

**Camera at 1280 x 720 (art S3-4).** By `src/render/layout.ts` both 844 x 390 and 1280 x 720 draw 0.914 px per lu
(phone: band 265 px / 290 lu; desktop: min(1280 / 1,400, 461 / 330)). The same troop is 55 px tall on both, which is
14% of the screen height on the phone and 7.6% on the desktop. Proposal: `DESKTOP_VIEW_LU` from 1,400 to 1,100 (the
tablet value). At 1280 that gives 1.164 px per lu: troops 27% larger (about 70 px), the view still shows 1,100 lu
(19% more lane than the phone's 923), and `TALLEST_LU` still fits (369 px of world height above the ground for 240 lu
at 1.54 px per lu). Cost: more camera scrolling on desktop; the minimap covers the rest of the lane. It is one
constant in a layout file another package owns, and it changes every desktop screenshot baseline, so it is the
orchestrator's call.

**War Path teaching node (UI S3-4).** In `drop2.ts` meta: `warPathLevels: { 'wp.gunpowder.l02': { teaches:
'square' } }` (the level's general is Ledger), with `warpath.en.json` tip "Two line troops side by side form a
Firing Line. When a charge comes they form a Square." (Round 1 review: the Square triggers on a charge in range with no stance condition, so "Hold them still" is dropped.) Before building it, check by a seed scan
that Ledger's Gunpowder L2 plan sends a charge into the player's line troops in most matches; if it does not, pick
the Gunpowder level whose general does, or record in PLAN-2 that drop 2 teaches by caption only.

## Questions for the orchestrator

1. Answered by round 1: the row change touches the previews only, so no live question remains.
2. Do you want the camera proposal tried on a branch with screenshots (with a 1920 x 1080 shot) before you decide?

## Round 1 fixes (review `docs/reviews/drop2-fix-r1.md`, reviewed 74c35d9b)

Merged `main-ipy06f` first (wp4-kill-hop is in `battleView.ts`); the only `battleView.ts` change is the one argument
the orchestrator allowed: `this.sigOverlay.stage(r.row, r.pairs, gameDt, r.engaged)`.

- **F1, Tunnel pull-back.** `stage()` takes the staging's `engaged` set; a surfacing tunneler that is in it (a
  one-sided melee marks attacker and target both) or in a duel is drawn at its sim x. The cracks follow the drawn
  shift, so the Sapper and its ring stay together. N6 too: over the warning's last `surfaceReturnMs` (300 ms) the
  shift eases home, so the burst plays where the Sapper fights. The hand-made-pair test is replaced by one that runs
  `stage()` from `contact.ts` on a one-sided Riveter (no pair, Sapper engaged) and checks the shift is under 0.5 lu
  380 ms into the 400 ms wind-up, before the impact tick, with the crack under it; a second test checks the ease home
  at the end of the warning. Seed 5 series (ticks 1079 to 1111, base over head):
  `docs/reports/drop2-fix/r1-tunnel-duel-844.webp`. On head the Sapper is home by 1104 and the Riveter's blow at 1107
  lands on it, as on base.
- **F2, Focus at game scale.** The bit is about 32 lu at the second hit (to about 40 at the cap), drawn on the effects
  layer over the units; a soft heat glow sits on the Driller's tool hand (the bit's collar) and steps with the stack;
  and a pip at head height counts the stack (2 to 6) on a plate in the heat's colour, with new numerals 4 to 6. All
  three are held for the whole 1.2 s swing interval after a bite (was 0.9 s, which let the pip fade between hits), and
  a new wind-up on the same bite takes over from the last one in 90 ms, so two numerals never overlap; a heat 40 lu or
  more away (another Driller) is left alone. Strip at device scale 1 from before the third hit through the fourth hit
  and into the next stack, next to the Riveters and the Steam Golem, base over head:
  `r1-focus-844.webp` and `r1-focus-1280.webp` (ticks 1080 to 1167). The numerals 2, 3 and then 2 again on the next
  target read at both sizes; the bit reads as a hot wedge on the wind-ups. Two new tests cover the hold and the
  hand-over. **This finding stays open until either this reads for the lead or the silhouette request
  (`drop2fix-driller-silhouette.md`) lands;** in a dense pile the pip is the part that carries it.
- **F3, Weak rows.** `weak: UNIT_CLASSES.filter((c) => weakNamed.has(c) && !strongNamed.has(c) &&
  !base.strong.includes(c))`. New test over every signature card of drops 1 and 2: no Weak class is in
  `counterClasses(...).strong`; the Cuirassier no longer reads Weak vs Infantry; the Sapper keeps Weak vs Infantry.
  Cards that end with no Weak row (pinned in the test): **Boulder Hurler** and **Siege Belfry**.
- **N3, Rampage numeral.** Badge and digit 1.6x (an 8 px digit at 844) with thicker strokes, moved up and ahead,
  clear of the HP bar's icon (`r1-nits-844.webp`, middle).
- **N4, Burn tongues.** Two new tongue shapes (an off-centre tip with a side lick, a tall thin one leaning the other
  way) next to the first, each with its own lean and a little random height, so a burn reads as a fire, not a row of
  drops (`r1-nits-844.webp`, top).
- **N5, Backstep landing.** The landing puff is wider (about twice the feet), paler than the road (`0xe4d6bc`), over a
  darker skid (`0x4c3f30`). It now shows as a pale puff with a dark skid at the feet in the frame-stepped landing,
  though the front rank still covers part of it; the echelon carries most of the finding. Not done: grouping squads
  by spawn tick (the render side has no spawn batch; it would need the sim or mapper to expose one).
- **N7.** The Carbineer's line now mirrors the Fusilier's ("... hit 20% harder. Against a charge they form a
  Square."). The copy guide's US-spelling line is not mine to add (`docs/copy-guide.md`); suggested for its owner.
  The report's "live" wording and the War Path tip are corrected above.

Gates: typecheck and lint clean; whole vitest suite 12,098 passed, 3 skipped; `npm run build` passes. The
`signatures3.hash.test.ts` pins pass unchanged (the reviewer's point stands: that match does not field these troops,
so it proves live parity only).

READY FOR REVIEW 14de5420
