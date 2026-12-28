## MINT-ART round 2 (fb714e0a): FIX

Reviewed `origin/mint-art` at fb714e0a (READY FOR REVIEW 45b1f6bf, round 1 report at 14f43526, then a merge of `main-ipy06f`) against its merge-base fb3e6d20 with `origin/main-ipy06f`, by cloud reviewer REV-MINT-ART. Method as in round 1: production builds of base and head, a real sandbox battle per age (`?dev=1&source=real&art=procedural&fort=mint&format=w1.<age>#sandbox`, tower, Mint and wall placed with `__sandboxDev.fort`) at 1280x720 and 844x390, `?dev=1#mint`, and HD frame metrics. Base row over head row in every image.

### Summary

The round 1 art findings are answered, and answered well. The eight Mints are now tall, narrow buildings of their age with a flag, a roof line and one machine. They stand clear of the tower at 1280x720 and at 844x390, and the gold reads as a bright accent on the lane-facing edge. The card stills fill the card and read at 92 px. The scaffold is outside the reveal mask, and the new test catches the regression. Strikes are now 6.8-17.5% and visible at game scale. Crumble darkens and leans the machine and heap and stops the idle. Every layer flashes, and a late sheet crossfades in.

One new defect blocks the pass. On every sheet Mint the code stand-in's wooden plank shutter still drops during the close, on top of the Blender building and on top of its own age-specific shutter. A plank board falls over the Bank Vault's steel roller, the Gold Printer and the Ore Crane (`r2-close-shutter.webp`). This undoes finding 6 for the moment the player sees it. It is a one-line fix with a test. Everything else is a nit.

### Per Mint (round 2)

Metrics are the share of the body's HD pixels that change by more than 40/255. For the idle, "max" is the largest change against frame 0 and "nb" the smallest change between neighbouring frames. Gold is the strict gold-band pixel share of the full building (heap full).

| Mint | Reads as its age | Silhouette / width | Style match | Scale | AI tells | Strike | Idle max (nb) | Close |
|---|---|---|---|---|---|---|---|---|
| gold_sluice (Stone) | ok | ok, 64.2 lu | ok | ok, clear of the tower | none | 12.2% | 2.8% (1.4%) | code plank over the hide |
| coin_press (Bronze) | ok now: gable roof, press, bright krater | ok, 72.4 lu | ok | ok | none | 6.8% | 4.6% (3.6%) | code plank over the door leaves |
| penny_forge (Medieval) | ok now: chimney-led forge, raised wheel | ok, 74.4 lu | ok | ok | none | 7.8% | 7.3% (4.2%) | code plank over the plank shutters |
| assay_house (Gunpowder) | ok: hip roof, frontal balance; still the busiest at 844x390 | ok, 65.9 lu | ok | ok | none | 17.3% | 7.0% (3.5%) | code plank over the iron shutters |
| stamp_mill (Industrial) | ok now: headframe and battery | ok, 70.7 lu | ok | ok | none | 8.6% | 7.6% (4.8%) | code plank beside the roller door |
| bank_vault (Modern) | ok | ok, 72.0 lu | ok | ok | none | 9.8% | 4.3% (0.9%) | code plank over the steel roller |
| gold_printer (Future) | ok | ok, 69.9 lu | ok | ok | none | 7.0% | 18.6% (16.9%) | code plank on the pod |
| ore_crane (Cosmic) | ok | ok, 69.9 lu | ok | ok | none | 17.5% | 2.8% (0.4%) | code plank over the petals |

All eight fly the fort flag clip.

### Findings

1. **The code stand-in's shutter drops over every sheet Mint on the close (blocking).** Where: `src/visuals/fortViews/mintFortView.ts`, `close()` sets `this.shutter.visible = true` with no check for `this.sa`, and `update()` keeps scaling it in (`this.shutter.scale.y = easeOutCubic(u)` at the code door `i.door`). `attach()` hides the code layers once, but `close()` turns this one back on. The result is that the stand-in's brown plank board drops onto the Blender Mint next to (or over) the sheet's own shutter, and it stays until the close fade ends (about 1.2 s): a wooden board on a Future pod and on a Cosmic gantry. See `r2-close-shutter.webp`, the head row against the base row, where base draws the same plank as part of the stand-in. Why: it breaks finding 6 (an age-specific shutter) and the "no AI tells" rule exactly when the player watches the Mint close, and it was already present in round 1 (I missed it then). Fix: in `close()`, set `this.shutter.visible = true` only when `!this.sa`. Also, in `update()`, skip the code shutter transform when `this.sa` is set. Add a test to `mintSheets.test.ts`: after `play('close')` on a sheet view, the code `shutter` Graphics stays invisible through the fade while `sa.shutter.c` is visible.

2. **Nit: a view made while already crumbled shows the intact body.** Where: `setPose()`, the first-pose branch sets `this.crumble = p.crumbleStage` without `showFrame(...'body'...)`. When the sheet is already cached, `attach()` has shown body 0 in the constructor, so the body stays intact while the lean and darken (which read `this.crumble`) already apply. It shows on `?dev=1#mint` (the crumble column looks intact) and would show in any battle that builds a Mint view mid-match at low HP (a re-created view or a replay seek). Fix: in the first-pose branch, call `showFrame(this.sa.body, this.sa.sheet, 'body', this.crumble)` when `this.sa` is set.

3. **Nit: two idle loops sit just under the bar.** Gold Sluice and Ore Crane change 2.8% at most over the loop, and Ore Crane and Bank Vault change under 1% between some neighbouring frames, by my count (the builder's count is 3.1-3.5%; the difference is the area counted). In motion at game scale the sluice water and the vein pulse are faint but visible. Optional: one more step of contrast in the vein pulse and the water spray.

4. **Nit: gold is still small on two Mints.** The strict gold share is 2.6-4.6%, against the 15-20% I suggested, but at game scale the heap and the gold accents now read on all eight, which was the point. The builder's reason (a bigger heap hides the machine) holds. Only Assay House (ingots small at 844x390) and Ore Crane (0.4% strict gold, the chips read as ochre) would gain from a brighter heap. Not blocking.

### Round 1 findings: status

1. Readability: **done.** The four Mints now read at once at 1280x720 and 844x390 (`r2-lane-*.webp`, `r2-phone-844x390.webp`). The Assay House is still the busiest, but it reads as a gold house of its age.
2. Width: **done.** `widthLu` is 64.2-74.4 and the drawn width 70-83 lu, with the outline, heap and flag included. No Mint touches its tower in any capture.
3. Scaffold: **done**, with the test "keeps the scaffold outside the reveal mask while it builds". I moved `scaffold.c` back into `art`, and that test went red.
4. Strike and idle: **done** for the strikes (6.8-17.5%; Bank Vault from 1.8% to 9.8%). The idles are done apart from nit 3.
5. Crumble: **done** in the view (idle stops; the machine and heap darken by ×0.86 or ×0.78 and lean by 0.045 or 0.075 rad), with a test. See nit 2.
6. Shutters: **done in the sheets** (hide and ropes, door leaves, plank shutters, iron shutters, roller door), but **undone at runtime** by finding 1.
7. Card stills: **done.** They are framed on the silhouette and read at 92 px with the gold visible (`r2-fort-card-slot.webp`).
8. Flag and team colour: **done.** All eight have the flag clip, and the Stone awning is small.
9. (a) per-layer flash and (b) the 150 ms crossfade: **done**, each with a test.
10. The provider change: I still recommend accepting it.

### Gates, parity, weight

- **Scope:** against fb3e6d20 only the allowed paths changed, plus the announced `provider.ts` change and its request. `src/content` and `src/sim` are unchanged, `LIVE_MINT = false`, no other fort sheet changed, and `docs/decisions.md` was only appended to.
- **Gates on head:** `npm run typecheck` exits 0 and `npx eslint src/visuals` exits 0. Mint, mintSheets, mintRelease, forts, atlasHd, worldHd, lazyArt and manifest, plus `tests/integrity` and `src/content`: 70 files, 1997 tests pass. `npm run build` passes on base and head.
- **Release gate:** with `LIVE_MINT = true` locally, `mintRelease.test.ts` passes 3/3. Setting penny_forge to `placeholder: true, sheet: false` turns it red ("visual penny_forge"). Moving the scaffold into the masked art turns `mintSheets.test.ts` red. Everything was reverted and nothing was committed.
- **Live parity:** the content hash is unchanged (no change in `src/content`). The Mints are not in `FORT_SHEETS` or any live deck. The live portrait preview sheet grew from 452,276 to 463,948 bytes, as in round 1.
- **Weight:** the eight Mints add 1,222,602 bytes (54-90 KB HD each), up from 1.11 MB in round 1, and dist grows by 1.27 MB. The HD atlases run from 640x504 to 1536x256, within the size of the age forts.
- **Memory:** sandbox, 3 minutes at 2x speed, re-placing tower, Mint and wall on both sides every 30 s. JS heap after GC: 76.1 to 83.9 MB on head against 76.2 to 88.7 MB on base, so no spike or leak.

### Images (`docs/reviews/mint-art/`, base row over head row)

- `r2-lane-stone-to-gunpowder.webp`, `r2-lane-industrial-to-cosmic.webp`: 1280x720 (DPR 2 crop), each Mint beside its tower.
- `r2-phone-844x390.webp`: all eight ages at phone landscape.
- `r2-fort-card-slot.webp`: the Fort slot card, ready, for all eight.
- `r2-close-shutter.webp`: finding 1.

### To pass round 3

Fix finding 1 with its test. Nit 2 is a one-liner, and I would take it in the same push. Nits 3 and 4 are optional.
