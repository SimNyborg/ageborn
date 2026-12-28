## MINT-ART round 1 (4ae58952): FIX

Reviewed `origin/mint-art` at 4ae58952 (READY FOR REVIEW 4c736f3d) against its merge-base 764c8d3f with `origin/main-ipy06f`, by cloud reviewer REV-MINT-ART.

### Summary

The plumbing is good. Scope is clean apart from one announced provider change, live parity holds, all gates pass, the release gate turns red when a Mint goes back to placeholder, the sheets are light, and a 3-minute match with Mints churned on both sides shows no memory growth. The code fallback shows while a sheet loads, and reduce motion stops the idle and the tool.

The art does not pass yet. At game scale, which is what the owner sees, four of the eight Mints (Coin Press, Penny Forge, Assay House, Stamp Mill) read as low grey-brown clusters of parts rather than "a gold building of this age", and the gold, which is the reason the building exists, is close to invisible. All eight are the widest forts in their age (82-94 lu against 70 lu pad spacing), low and sprawling next to tall, simple towers and walls. The payout strike and most idle loops change too few pixels to read at game scale. There is also one real view bug: the scaffold rack is sliced by the reveal mask. Close up the modelling is careful and on-style (outline v4, cel shade, consistent light); the problem is reading at 0.7 px/lu, not craft. The code stand-ins at base still read faster as "money buildings" than the Blender versions, and that should never be true when art replaces a placeholder.

### Per Mint

Judged at 1280x720 and 844x390 in a real sandbox battle (`?dev=1&source=real&art=procedural&fort=mint&format=w1.<age>#sandbox`, tower, Mint and wall placed with `__sandboxDev.fort`) and on `?dev=1#mint`, base row over head row.

| Mint | Reads as its age | Distinct silhouette | Style match | Scale | AI tells | Motion |
|---|---|---|---|---|---|---|
| gold_sluice (Stone) | ok: flume and spring rock | ok, but the team awning is one big flat blue slab that dominates | ok | wide (84.6 lu) | awning reads as a plastic sheet; heap small | strike ok (9%); idle water 0.8%, invisible at game scale |
| coin_press (Bronze) | weak: no roof, reads as a fence of beam ends beside a press | weak | ok | wide (85 lu) | shutter is a featureless slab | strike ok (11%); brazier idle 0.6% |
| penny_forge (Medieval) | weak at game scale: hall plus a brown lump | weak: the water wheel sinks into the floor plate and reads as a mound | ok | wide (91.5 lu) | half-buried wheel; slab shutter | strike 2.7%, not readable; wheel ok (5%) |
| assay_house (Gunpowder) | fails at game scale: grey dome plus clutter; the balance is lost | weak | ok | wide (89.8 lu) | slab shutter; many small props (stool, pot, grass) | strike 7.8%; furnace idle 1.0% |
| stamp_mill (Industrial) | ok-ish: stack and headframe read | ok | ok | widest fort of its age (94.3 lu) | flywheel half-buried in the plate; slab shutter | strike 2.6%, not readable; flywheel 1.6% |
| bank_vault (Modern) | ok: columns, pediment, vault door | ok | ok | wide (88.2 lu) | none found | wind-up 0.1%, strike 1.8%: the round wheel spinning barely changes; camera idle 0.9% |
| gold_printer (Future) | ok | ok | ok | wide (85.8 lu) | heap stages barely change (386 px from empty to full) | strike 6.8%; scan ring 19.7%, good |
| ore_crane (Cosmic) | ok: gantry over a comet | ok, the most distinct | ok | 82.1 lu | none found | strike 6% of a small drill; vein pulse 0.6% |

Percentages are the share of the body's pixels that change between frames in the HD sheet (difference over 40 of 255), for example work frame 0 against frame 4. At game scale a change under about 3% is not visible.

### Findings

1. **Four Mints do not read at game scale, and the gold is too quiet (blocking).** Where: `art/blender/world/mints.py`, coin_press, penny_forge, assay_house and stamp_mill; also the heap of every Mint. Why: CLAUDE.md "beautiful" and the brief ("must read at game scale as a building that makes money in its own age"); ai-tells Part 8 ("seen at game scale next to its neighbours"). See `lane-stone-to-gunpowder.webp`, `phone-844x390.webp`, where at 844x390 the Assay House is a grey clump between a clear tower and a clear gabion wall. Fix: per Mint, keep one dominant mass with one roof line plus the one machine, and drop the small props (stools, pots, grass tufts, troughs) that turn to noise at 0.7 px/lu. Coin Press: give the workshop its cedar roof so the mass reads as a building. Penny Forge: lift the water wheel fully above the plate with a visible race, or drop it for a chimney-led silhouette. Assay House: make the balance large and frontal (it is the idea of the building) and the hip roof a clear slate pitch, not a dome. Stamp Mill: raise the flywheel out of the plate. Every Mint: make the heap or gold accent about 15-20% of the silhouette area, on the lane-facing front edge, in the 46-52° gold band (keep the age containers; just bigger and brighter). Check each at 844x390 at DPR 1 beside its wall and tower before re-rendering all eight.

2. **The Mints are the widest forts in every age and overlap their neighbours (blocking, part of 1).** Where: sheet `widthLu` 82-94 lu against home pads 70 lu apart (`economy.ts` pads 160/230/300); walls are 56-77 lu, towers 29-47 lu, camps 50-83 lu. In every lane crop the Mint runs into the tower. Fix: aim for 70-75 lu wide and taller (drawn height 75-85 lu), which also gives a more vertical silhouette that stands out from walls.

3. **The scaffold rack is cut by the reveal mask (blocking, bug).** Where: `src/visuals/fortViews/mintFortView.ts`, `attach()` adds `scaffold.c` to `art`, and `update()` sets `this.sa.art.mask = this.reveal`, so the rack is sliced at the reveal line while the building rises. The comment near line 344 says the scaffold stays outside the mask. The code stand-in at base does not do this. See `defects.webp`, the scaffold strip. Fix: put `scaffold.c` in its own container added to `this.body` above `art`, scaled by `sheet.luPerUnit`, and drop the `/ art.scale.y` in the build drop. Add a test to `mintSheets.test.ts` that the scaffold container is not under a masked ancestor while `scaffoldBp < 10000`.

4. **The payout strike and most idle loops are not visible at game scale (blocking).** Where: work clips of penny_forge (2.7%), stamp_mill (2.6%), bank_vault (wind-up 0.1%, strike 1.8%), ore_crane (small drill); idle clips of gold_sluice, coin_press, assay_house, bank_vault and ore_crane (0.6-1.0%). Why: the strike is the Mint's one "it pays" beat (anticipation, impact, follow-through per CLAUDE.md); today only the 4% payout squash reads. Fix: give each tool at least 8-12 lu of travel between frame 3 (the apex) and frame 4 (the hit): trip-hammer head arc, the stamps lifted higher, the drill plunging visibly. Give the Bank Vault a strike that changes the silhouette (the door swings a crack open with a gold glint, or a bullion bar slides onto the trolley), because a round wheel turning looks still. Make each idle loop change at least about 3% of the body pixels, or add smoke and glow points to the meta where the age has fire (the sluice and the vault have neither `smokeLu` nor `glowLu`).

5. **Crumble leaves the machine and heap whole, and the idle keeps running on a ruin.** Where: `mintFortView.ts` only swaps the `body` frame on a crumble stage; work, idle and heap stay pristine and the idle loop keeps going until collapse (`live` ignores crumble). See `defects.webp`, the lower row: the stamp battery, balance, press and hammer stand untouched on a ruined body. Fix: at crumble stage 2 or more, stop the idle loop and darken and tilt the work and heap layers like the body; better, have `mints.py` bake the machine into body stages 2-3 (broken) and hide the work and idle layers from stage 2.

6. **Five shutters are featureless rounded slabs (AI tell).** Where: shutter frames of gold_sluice, coin_press, penny_forge, assay_house and stamp_mill read as a boulder or sack dropped on the machine (`defects.webp`, top row). The Bank Vault's roller shutter shows how it should read. Fix: give each a closing device of its age: a lashed hide with ropes (Stone), wooden door leaves (Bronze), plank shutters across the forge front (Medieval), iron window shutters (Gunpowder), a corrugated roller door or a chained gate (Industrial).

7. **Card stills sit low and read muddy at card size.** Where: `<id>.portrait.png`; in the Fort slot the building fills the lower half of the square and the top 35-40% is empty (`fort-card-slot.webp`, head row). At base the code portraits read at a glance. Fix: frame the portrait camera on the silhouette (about 85% of the width, centred vertically, a little closer and higher), and recheck at 92 px once finding 1 is in. Team colour is correct for both sides (blue and orange mirror checked on `?dev=1#mint`).

8. **No team flag on seven Mints; team colour is thin.** Where: every wall, tower and camp sheet has a `flag` clip (team identity plus ambient motion); among the Mints only `bank_vault` has one. Team share of the drawn pixels is 4-7% for penny_forge, assay_house, stamp_mill, bank_vault and ore_crane, against 8-50% for the neighbours, while gold_sluice puts its 16% into one flat awning. Fix: add the fort `flag` clip to all eight (the view already plays it) and shrink the Stone awning so team colour reads as an accent.

9. **Minor.** (a) The hit flash only copies the body texture, so the machine, idle part and heap do not flash (the report says so); add one add-blend flash sprite per layer. (b) The swap from the code stand-in to the sheet is an instant pop between two different buildings (`defects.webp`, right); a 150 ms crossfade in `attach()` would hide it. It rarely shows because the match hold preloads the sheet. (c) The live portrait preview sheet grew by 10 KB (`portraits.3c11371643.webp`) for cells no player sees with `LIVE_MINT` off. That is acceptable and within the brief.

10. **Scope (for the orchestrator, not a FIX item).** `src/visuals/provider.ts` (about ten lines, commit df4aac85) is outside MINT-ART's paths. It is announced in `docs/requests/mint-art-provider.md`, kept as its own commit and covered by `mintSheets.test.ts`. I read it: it holds and releases the sheet like the fort branch and changes nothing for non-Mint forts. I recommend accepting it.

### What passed

- **Scope:** besides the provider commit, only the allowed paths changed: `art/blender/world/mints.py`, the eight Mints' files under `public/art/forts/<age>/`, `forts.ts`, `mintFortView.ts`, `mint.test.ts`, the new `mintSheets.test.ts`, `portraitPreviews.gen.ts` and its webps, the report, the request and a pure append to `docs/decisions.md` (0 removed lines). Nothing changed in `src/content/**`, other forts' sheets, `art/blender/units/**` or `art/blender/ageborn_art/**`. `LIVE_MINT` stays `false`. It merges cleanly into the current `main-ipy06f`.
- **Live parity:** `src/content` is untouched, so the content hash is identical. `tests/integrity` plus `src/content` gave 62 files and 1265 tests passing on both base and head. The Mints are not in `FORT_SHEETS` and not in any live deck, so no player loads them. The other forts' sheets are byte-identical.
- **Gates (head):** `npm run typecheck` clean; `eslint src/visuals` clean; mint, mintSheets, mintRelease, forts, atlasHd, worldHd, lazyArt, manifest, `tests/integrity` and the content compile test: 36 files, 962 tests passing. `npm run build` passes on base and head.
- **Release gate:** with `LIVE_MINT = true` locally (reverted), `mintRelease.test.ts` passes 3/3. Mutations: stamp_mill back to `placeholder: true, sheet: false` turns `mintRelease` red ("visual stamp_mill"); `sheet: false` with `placeholder: false` turns `mint.test.ts` red; removing `stamp_mill.portrait_team.png` turns `mintSheets.test.ts` red. All were reverted and nothing was committed.
- **Weight:** the eight Mints add 1,110,925 bytes (581 KB HD, 182 KB 1x, plus stills); dist grows from 355.9 MB to 357.0 MB. HD atlases are 512x636 to 1024x428, in line with the largest forts of each age (for example 1024x396 for penny_forge against 1024x380 for levy_camp). Loading is lazy through the fort atlas (the lazyArt and atlasHd tests pass).
- **Memory:** a sandbox match at 2x speed for 3 minutes, re-placing tower, Mint and wall on both sides every 30 s, gave a JS heap after GC of 75.7 to 83.5 MB on head, against 76.0 to 88.6 MB on base: no spike and no leak from view churn. (A first run in the quick battle with `mint=1` placed no Mints, so I did not use it.)
- **Motion logic:** wind-up over the last 350 ms (frames 1-3), the strike (frame 4) for 176 ms, a one-frame settle, then rest; heap stages follow the purse; reduce motion freezes the idle and the tool (code and test); the code fallback draws while the sheet loads (checked with a 6 s network delay on `penny_forge.*`).
- **Style close up:** the outline weight, cel shading, light direction and palette match the age forts; there is no baked text and there are no invented glyphs.

### Images (`docs/reviews/mint-art/`, base row over head row)

- `lane-stone-to-gunpowder.webp`, `lane-industrial-to-cosmic.webp`: each Mint beside its tower at 1280x720 (DPR 2 crop).
- `phone-844x390.webp`: Gunpowder (left) and Medieval (right) lanes at phone landscape, base row over head row.
- `fort-card-slot.webp`: the Fort slot card (ready) for all eight ages.
- `defects.webp`: shutters, crumble stage 3, the sliced scaffold and the stand-in to sheet swap.

### To pass round 2

Findings 1-6 fixed and shown with the same captures (base row over head row, 844x390 at DPR 1 included), 7 and 8 done or argued, and a test for 3.
