## DROP2-FIX round 1 (74c35d9bcb5adf8850aeca8e20ee8d2a8ec761d0): FIX

Reviewer: REV-DROP2-FIX (cloud), 2026-12-28. Branch `drop2-fix` head `74c35d9b` (READY 14de5420 plus the ready
commit), against its merge-base with `origin/main-ipy06f` (`fd6c1ace`). Brief `docs/briefs/drop2-fix.md`, report
`docs/reports/cloud-drop2-fix.md`.

**Summary.** Scope, live parity and the gates are clean, and three of the fixes land: Burn now reads as one green
fire with the Lindworm's breath, the Backstep echelon turns the Voltigeur column into three figures, and the Sapper's
warning is no longer hidden under the base. Three things block: (1) the Tunnel shift does not pull back when a troop
fights the Sapper as it comes up, which is the counter the card teaches, so the Riveter's blow lands about 45 px (the
48 lu shift) short of the drawn Sapper; (2) the Focus heat still does not read at game scale: over the whole stack, the head frames at
844 and 1280 cannot be told apart from the base; (3) the new Weak class rows name a class that the measured counter
table calls a strength on 24 cards (Cuirassier "Weak vs Infantry"). Five smaller notes follow. Drop 2 stays behind its
switch.

### How I checked

- `git diff fd6c1ace..74c35d9b`: 18 files (`src/render/signatureFeel.ts`, `src/visuals/effects/signatureRecipes.ts`,
  `src/i18n/content.en.json`, `src/ui/screens/model/cards.ts`, their tests, `docs/decisions.md` appended, the report,
  three requests, six report images).
- Gates on the head: `npm run typecheck` 0, `npm run lint` 0,
  `npx vitest run src/render src/visuals src/i18n src/content tests/integrity`: 192 files, 6,711 passed, 1 skipped.
  Also `src/ui/screens/cardDetail`, `src/ui/hud/test/trayKeywords.test.tsx`, `src/app/test/sigSwitch.test.ts`:
  35 passed.
- Mutation: removing the `abilityOf(u.def, 'backstep')` filter in `stageSpreads` (the echelon moves every unit)
  turns three tests red: `drop2Fix.test.ts` "cards without Backstep (and the live Voltigeurs) never move"
  (`expected [ -18, 18, +0 ] to deeply equal [ +0, +0, +0 ]`) and both pinned digests in
  `signatures3.hash.test.ts` (live and drop2). Restored; tree clean.
- Production builds of base and head (`npx vite build --mode preview`, served at `/ageborn/preview/`), Chromium with
  swiftshader, Playwright clock stepped in 33 ms frames, the staging and seeds of
  `docs/signatures/reports/drop2-captures/tools` (Kettle, Easy). Burn, Focus, Backstep, Rampage and Tunnel at your gate
  at 844x390 and 1280x720 in normal, Lite and Reduce motion, beat +0, +4 and +10 ticks: 180 frames. Every beat falls on
  the same tick on base and head. Then frame-stepped series: the Sapper surfacing into a Riveter (seed 5, ticks
  1076-1130, every frame, with `stagingDebug()` per frame), Focus over the stack (ticks 1106-1170), the Backstep
  landing (275-292) and the Rampage pop (1441-1453).
- Live parity: the same seeded live matches (`?dev=1&game=1`, no `sig`) on base and head: Gunpowder with live
  Voltigeurs, Corsair and Highlander, Industrial with Riveter, Coal Miners and Carbineer, ticks 240/420/600 at 844.
  Units, depth rows and every unit's drawn offset (`drawX - simX`) match within 0.85 lu (frame-timing noise of the
  contact spring; the Voltigeurs within 0.08 lu). A scratch test confirmed no live unit carries a `backstep` ability
  (`content.units`), so the echelon cannot reach live play; the Fusilier is covered by the branch's own test.
- Card rows: a scratch dump of `counterClasses` and `detailCounterClasses` for every signature unit of drops 1 and 2
  (159 cards) next to the named counters, their classes and the Weak and Strong lines.

### Fixes at game scale

| Finding | Reads at game scale | Style (A11/A12) | Motion | Lite + Reduce |
|---|---|---|---|---|
| Art S2-1 Burn | ok: saturated green at 844 and 1280, one fire with the breath | ok colour and dark rim; tongues are identical symmetric teardrops (N4) | flicker weak, see N4 | ok, both keep the flames |
| Art S2-2 Focus | **no**: base and head look the same over the whole stack (F2) | bit is inked and cel-shaded, but too small and under the pile | thrust and residual glow invisible at scale | n/a until it reads |
| Art S2-3 Tunnel | ok during the warning: Sapper and ring clear of the base and fort button | ok: dark cracks, bright dust rim | **no**: no pull-back in a real duel, the hit lands on air (F1); slide back after breakout (N6) | ok, the timer ring stays |
| Art S3-1 Backstep | ok: three figures on every frame | ok | echelon eases well; landing puff barely visible (N5) | ok |
| Art S3-3 Rampage | partly: the stretch shows (neck about 12 px taller at 844); the numeral is about 5 CSS px tall (N3) | ok | ok: stretch, small squash, settle | ok, Reduce has no pulse |
| UI S2-1 Sapper Weak row | ok: Weak vs Infantry | | | |
| UI S3-1 the fifteen cards | **no**: the rule adds measured-strong classes to 24 Weak rows (F3) | | | |
| UI S3-2 Square | ok: "form a Square" on both cards, the caption and the rules | | | |
| UI S3-3 plow | ok: both lines, house spelling (N7) | | | |

### Findings

**F1 (S2). Tunnel: a troop fighting the surfacing Sapper does not pull it back; the blow lands on air.**
- Where: `src/render/signatureFeel.ts`, `stageSurfacing`: `fought(id)` reads only `duels`, which is the staging's
  `pairs` (`battleView.ts:3500`, `r.pairs`). `contact.ts:612` puts a pair there only when both units target each other.
  A surfacing Sapper does not attack, so the Riveter or Coal Miners at your gate, the exact counter the card names,
  is a one-sided fight and never a pair.
- Evidence: seed 5, `tunnelMine` setup. The Sapper surfaces at 1079 at sim x 56 and is drawn at 104. The player's
  Riveter (sim 20, drawn 2-19) starts its swing at 1099 and hits at 1107. The staging marks the Sapper engaged from
  1099 (`stagingDebug().engaged` true), but its drawn x stays 104 until the breakout at 1109. Base: drawn 56 throughout.
  Strip `docs/reviews/drop2-fix/tunnel-duel-844.webp` (base over head, ticks 1104-1111): on head the Riveter's swing
  ends at the gate while the hit flash sits on a Sapper about 45 px (48 lu) further on. The unit test
  `a troop fighting it pulls it back` passes only because it feeds a hand-made pair.
- Fix: pull back on any melee engagement, not only mutual duels. Either pass the staging's `r.engaged` set to
  `sigOverlay.stage` (one argument on the call at `battleView.ts:3500`, outside the stinger and knockback paths, but in
  a file this package does not own: ask the orchestrator or file a request), or derive it inside the overlay from the
  host: the Sapper counts as fought when a living enemy melee unit's sim target is it. Replace the hand-made-pair test
  with one that runs `stage()` from `contact.ts` on a one-sided melee attacker against a surfacing Sapper and checks
  that `gatherOf` returns to 0 before the attacker's impact tick (windup 8 ticks for the Riveter; the 70 ms ease is
  fast enough). Re-run the seed 5 series.

**F2 (S2). Focus: the Steam Driller's heat still does not read at game scale.**
- Where: `FocusHeatFx` in `src/visuals/effects/signatureRecipes.ts`.
- Evidence: `docs/reviews/drop2-fix/focus-steps-844.webp`, base over head, eight frames from the fourth hit
  (tick 1110) through 1167 at 844x390, normal: no frame shows the bit or its glow; the two rows differ only in noise.
  The same holds at 1280 (`all-1280.webp`, column 2) and in the +0/+4/+10 frames of all three modes. Even the report's
  own device-scale-2 close-up shows a small orange wedge partly behind the front Riveters. The review's complaint
  (Driller lost in the pile, heat does not read) stands.
- Fix: put the heat where the eye already goes, and size it for 844 at device scale 1. A bit of about 32 lu (1.5x),
  drawn on a layer above the units of the pile (not under the front rank); a heat glow on the Driller itself, on its
  tool hand, that steps with the stack and stays between hits; and a stack read that survives occlusion, for example
  the drop's pip with a heat numeral as Rampage has. Prove it with a strip at device scale 1 from the fourth hit on,
  next to the Riveters and Steam Golems of the same pile. The silhouette request (`drop2fix-driller-silhouette.md`) is
  the bigger lever; say in the report that this finding is not closed until one of the two reads.

**F3 (S2). Weak class rows now contradict the measured counter data on 24 cards.**
- Where: `detailCounterClasses`, `src/ui/screens/model/cards.ts`: the Weak row is now every class of the named
  counters minus the classes the Strong line names. It never checks the measured table, so one named troop turns a
  class the card beats into "Weak vs".
- Evidence (base Strong row from `counterClasses`, new Weak row): Cuirassier Strong infantry/siege/support, now Weak
  infantry/heavy/antiArmor (the Hussar is "infantry"); Destrier Knight and Steam Golem Weak vs Infantry; Greatsword
  Knight, Footman, Longbowman, Crossbowman, Highlander, Hussar, Armoured Train Weak vs Support; Grand Marshal Weak vs
  Ranged; Mesmerist and Standard Bearer Weak vs Siege; and eleven more (15 drop-1 cards, 9 drop-2 cards). The Sapper itself
  is right (Weak vs Infantry). The brief allowed option 2 "if it holds"; it does not hold against the counter data.
- Fix: keep option 2 but drop measured-strong classes:
  `weak: UNIT_CLASSES.filter((c) => weakNamed.has(c) && !strongNamed.has(c) && !base.strong.includes(c))`.
  The Sapper keeps Weak vs Infantry; the Cuirassier reads Weak vs Heavy, Anti-armor. Add a test over every signature
  card of drops 1 and 2: no Weak row class is in `counterClasses(...).strong`. Re-check the S3-1 list with it and say
  in the report which cards end with no Weak row.

**N3 (S3). Rampage numeral too small.** The digit draws about 5 CSS px tall with 1 px strokes on a 10 px badge
(`GlyphFx`, badge scale 0.62, digit 0.82, at 0.914 px/lu). At 844 it reads as a dot on the HP plate's icon. Scale
badge and digit about 1.6x (a digit of 8 px), and keep it off the HP bar's icon. The stretch itself reads (`rampage-844.webp`).

**N4 (S3). Burn tongues are identical teardrops.** Several copies of one symmetric shape at one height read as green
drops or arrowheads, which leans to poison and to a repeated-asset tell (`burn-modes-844.webp`). Two or three tongue
shapes with an off-centre tip, staggered heights and a lick that leans with the wind or the walk would make it fire.

**N5 (S3). Backstep landing puff barely visible.** In the frame-stepped landing (ticks 281-290) the ochre puff is
hidden behind the figure in front and is close to the road's own colour (`backstep-844.webp`). Draw it a little wider
than the feet with a darker skid line, or accept that the echelon carries the finding. Also: squads are groups of
three in id order per card and side, not spawn batches, so when one Voltigeur falls the others regroup and slide to new
places mid-fight; group by spawn tick if the sim exposes it.

**N6 (S3). The shift unwinds after the burst.** On breakout the Sapper is drawn 48 lu ahead and slides back 41 lu in
about 100 ms, after the burst at the shifted spot. Easing the shift back over the last 300 ms of the warning would
put the burst where the Sapper fights (anticipation, then the hit). It also overlaps your own troops standing at
gate +48 during the warning (seed 4: Carbineer at 130, Sapper drawn at 104); acceptable.

**N7 (nit). Copy and report.** `docs/copy-guide.md` has no spelling line; "plow" follows the house usage (104
"armor/armored", no "armour"), so the change is right, and a one-line US-spelling rule in the guide would settle the
next case. The Carbineer's line could mirror the Fusilier's sentence ("... hit 20% harder. Against a charge they form
a Square."). The report calls the row change "a live card-detail change": `LIVE_SIGNATURE_DROP` is 0, so it touches
the drop-1 and drop-2 previews only. The drop-2 pin in `signatures3.hash.test.ts` passed unchanged although drop-2
effects changed, so that match does not field these troops: it is no evidence for drop 2, only for live.

### AI-tells pass

Changed strings ("form a Square", "plow") are plain, one term for one thing, no filler. Effects: the green fire, the
ochre dust and the dark crack clods each have an Ageborn reason; the Burn teardrops (N4) are the one repeated-shape
risk. The numeral badge uses the drop's existing plate, not a new generic chip.

### Requests and proposals (judged, no action)

- `drop2fix-hud-tells.md`: clear and sound. Item 1 (fade the fort button to 40% during a warning at your gate, taps
  live) answers S2-3 without moving the HUD; it should name who sets the HUD flag (the app from the overlay or the
  mapper's `sig.tunnel.surface.threat`). Item 3's fixed-rule fallback is the simpler one to build. With F1 fixed, item
  1 matters more: during a duel the Sapper is back under the button.
- `drop2fix-driller-silhouette.md`: sound, and given F2 the most important of the three.
- `drop2fix-focus-reset.md`: sound; the optional `reset` field makes it safe to land in either order.
- Camera at 1280: the numbers check out against `layout.ts` (both sizes 0.914 px/lu today; 1,100 lu gives 1.164;
  band 461/330 = 1.397 still allows it; `TALLEST_LU` fits). It also removes today's 21% scale jump between a 1279 px
  window (tablet, 1,100) and 1280 (desktop, 1,400). Larger desktops grow too (1920x1080: 1.75 px/lu instead of 1.37);
  include a 1920 shot when it is tried on a branch.
- War Path node: sound, and the seed-scan precondition is right. The proposed tip says "Hold them still when a charge
  comes"; the Square rule triggers on a charge within its trigger range with no stance condition
  (`sigRules.ts`, `square.triggerLu`), so drop "Hold them still" or verify it before the tip ships.

### Images (base row over head row)

- `docs/reviews/drop2-fix/tunnel-duel-844.webp`: Sapper surfacing into a Riveter, ticks 1104-1111 (F1).
- `docs/reviews/drop2-fix/focus-steps-844.webp`: Focus from the fourth hit, ticks 1112-1167 (F2).
- `docs/reviews/drop2-fix/burn-modes-844.webp`: Burn at beat +4, normal, Lite, Reduce.
- `docs/reviews/drop2-fix/backstep-844.webp`: the echelon and the landing, ticks 281-290.
- `docs/reviews/drop2-fix/rampage-844.webp`: the Rampage pop, ticks 1442-1451.
- `docs/reviews/drop2-fix/all-1280.webp`: the five at 1280 at beat +4 (Burn, Focus, Backstep, Rampage, Tunnel),
  rows base/head per mode (normal, Lite, Reduce).
