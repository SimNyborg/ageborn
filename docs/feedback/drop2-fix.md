# Feedback for drop2-fix

## Round 1 (reviewed 74c35d9b): FIX

Full verdict: docs/reviews/drop2-fix-r1.md on origin/rev-drop2-fix (git fetch origin rev-drop2-fix; git show FETCH_HEAD:docs/reviews/drop2-fix-r1.md), strips under docs/reviews/drop2-fix/. Scope, live parity and gates are clean; Burn, the Backstep echelon and the visible Tunnel warning land. Three blocking items and three nits:

1. **F1 Tunnel pull-back on one-sided melee.** A surfacing Sapper does not attack, so the Riveter/Coal Miners hitting it never form a mutual pair and the drawn 48 lu shift stays: the blow lands on air. Pull back on any melee engagement. **The orchestrator allows the one-argument change at `src/render/battleView.ts` ~3500** (pass the staging's `r.engaged` set to `sigOverlay.stage`); touch nothing else in battleView.ts (the stinger and knockback paths stay as they are, and wp4-kill-hop is now merged there, so merge main-ipy06f first). Replace the hand-made-pair test with one that runs `stage()` from `contact.ts` on a one-sided melee attacker and checks `gatherOf` returns to 0 before the attacker's impact tick; re-run the seed 5 series and show the strip.
2. **F2 Focus heat still does not read at game scale.** Bit about 32 lu on a layer above the pile, a heat glow on the Driller's tool hand that steps with the stack and stays between hits, and a stack read that survives occlusion (a pip with a heat numeral, as Rampage). Prove it with a strip at device scale 1 from the fourth hit on, next to the Riveters and Steam Golems. Say in the report the finding stays open until either this or the silhouette request reads.
3. **F3 Weak rows contradict the measured counters on 24 cards.** Use `weak: UNIT_CLASSES.filter((c) => weakNamed.has(c) && !strongNamed.has(c) && !base.strong.includes(c))`, add a test over every signature card of drops 1 and 2 (no Weak class is in `counterClasses(...).strong`), and list in the report which cards end with no Weak row.
4. Nits N3-N5: the Rampage numeral about 1.6x and off the HP icon; Burn tongues in two or three shapes with off-centre tips and staggered heights; the Backstep landing puff wider and lighter than the road.

Push, end the report with READY FOR REVIEW <commit>, and keep reading this file.

## Round 2 (reviewed 0d974ee0): PASS, merged

Verdict: docs/reviews/drop2-fix-r2.md on origin/rev-drop2-fix. F1-F3 fixed and holding in play (the Sapper is home 3 ticks before the blow; Focus reads at device scale 1 from the 4th hit; 0 Weak contradictions on 159 cards), nits N3/N4 fixed, live play unchanged with the switch off. Merged into main-ipy06f. Gates on the merge: typecheck and lint clean; vitest src/render src/visuals src/i18n src/content src/ui/screens tests/integrity sigSwitch 7647 passed. The three open notes (N8 the brief "65" overlap, N9 the skin-pink bit at step 2, N10 the Backstep landing puff) go to drop 2's switch-on polish, not this round.

DONE drop2-fix
