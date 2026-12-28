# Feedback for mint-art

## Round 1 (reviewed 4ae58952): FIX

Full verdict: docs/reviews/mint-art-r1.md on origin/rev-mint-art (git fetch origin rev-mint-art; git show FETCH_HEAD:docs/reviews/mint-art-r1.md), with images under docs/reviews/mint-art/. The plumbing passes: scope, live parity, gates, the release gate, weight, memory and the code fallback are all good. The art does not pass yet at game scale, which is the bar (CLAUDE.md "beautiful", ai-tells Part 8). Do findings 1-8 as the reviewer gives them; 9 (a) and (b) if cheap.

1. **Four Mints do not read at game scale and the gold is too quiet** (coin_press, penny_forge, assay_house, stamp_mill; and every heap). Each must read in one glance as a building that makes money in its own age: one clear, tall landmark shape, the gold visible and warm against the age palette.
2. **Too wide**: aim for 70-75 lu wide and 75-85 lu drawn height (pads are 70 lu apart; today 82-94 lu, so every Mint runs into its tower). A taller, simpler silhouette also separates it from walls.
3. **Scaffold cut by the reveal mask** (bug, `mintFortView.ts` `attach()`/`update()`): keep `scaffold.c` outside the masked container, as the comment says; add a test.
4. **The payout strike and idle loops must be visible at game scale**: strikes for penny_forge, stamp_mill, bank_vault (wind-up and strike), ore_crane; idles for gold_sluice, coin_press, assay_house, bank_vault, ore_crane. Bigger travel, a clear anticipation and follow-through; check the pixel-change share the reviewer used (over about 3% reads).
5. **Crumble**: at crumble stage 2 or more stop the idle loop and darken/tilt the machine, idle part and heap with the body.
6. **Five shutters are featureless slabs** (AI tell): give each a closing device of its age as the reviewer lists (lashed hide, wooden door leaves, plank shutters, iron grille, corrugated roller); the Bank Vault's roller is the model.
7. **Card stills**: frame the portrait camera on the silhouette (about 85% of the width, centred), recheck at 92 px.
8. **Team flag** on all eight (the fort `flag` clip), and team colour carried in more than one place; gold_sluice's single flat awning should not dominate.
9. Minor: (a) per-layer hit flash; (b) a 150 ms crossfade from the code stand-in to the sheet.

The provider change (`src/visuals/provider.ts`, docs/requests/mint-art-provider.md) is accepted.

Re-render, re-capture each Mint at game scale next to its age's walls and towers at 844x390 and 1280x720 (base row over head row), put the reviewer's pixel-change table for strike and idle in your report, run the gates, push, end the report with READY FOR REVIEW <commit>, and keep reading this file.
