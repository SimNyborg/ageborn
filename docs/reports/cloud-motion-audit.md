# Cloud report: MOTION-AUDIT (owner item 57)

Branch `motion-audit`, from `main-ipy06f` c3852155. The audit is `docs/art-round/motion-audit.md`; the contact
sheets are in `docs/art-round/motion-audit/`. No game code, content or art was changed.

## Part 1 (this push): method, shared causes, Stone, Bronze, Medieval

**Looked at.**

- All 168 unit sheets: their timing tables, sequences and per-clip metadata (`plantedDriftLu`,
  `naturalSpeedLuPerS`, impact and hold steps).
- The library that made them: `art/blender/ageborn_art/moves.py`, the age kits and the unit scripts' clip notes.
- The runtime motion layer: `src/visuals/adapters/atlas.ts`, `atlasMotion.ts` and `atlasCombat.ts`;
  `src/render/battleView.ts`, `gait.ts` and `contact.ts`.
- For Stone, Bronze and Medieval: every troop's idle, walk, attack variants, hit and die, frame by frame. Each one
  was also seen in battle at phone game scale.

**How it was captured.** No script was committed. The tools are throwaway Node and Python files in the session's
scratch folder, and they need nothing beyond the repo's own dependencies plus Pillow and NumPy.

1. *Frame rebuild and metrics.* A Python script reads each `public/art/units/<age>/<slug>(.hd)(.x).json` and its
   PNG. It rebuilds every frame on its source canvas (extras sheets fall back to the base sheet's frames) and
   tints the `_team` layer. Per step it measures:
   - the silhouette centroid, top and main axis angle
   - the change from the step before (1 - IoU)
   - the loop seam
   - for idles, the residual after the best rigid shift

   A second script compares the timing tables across all sheets.
2. *Contact sheets.* Strips of chosen clips, with each step's start time, at HD or normal scale.
3. *Battles.* The dev capture page, run headless in the pre-installed Chromium against `npm run dev`:
   - URL: `http://localhost:5173/?dev=1&left=<age>&right=<age>&bots=0&hud=minimal&bars=0&numbers=off&seed=<n>#capture`
   - per frame, `__capture.step(2)` (30 fps), with the camera set by `__capture.camera({kind:'look',x,w,how:{kind:'cut'}})`
   - troops placed with `__capture.dev.spawn(side, card, p)`
   - per-frame unit states logged from `__capture.units()`
   - every troop in five-a-side battles at 844 x 390 DPR 1 (the phone's 923 lu view), 330 frames each, 32 battles
   - duels Bonker v Bonker, Bonker v Mammoth, Tuskback v Tuskback and Footman v Footman, at phone scale and at
     1280 x 720 DPR 2
   - a blocked queue of five Bonkers against a Mammoth

   Event crops (deaths, hits, walk stops) were cut from the frames with the unit log.

**Committed sheets.**

- `docs/art-round/motion-audit/01-d1-spin-strobe.jpg`
- `docs/art-round/motion-audit/02-heavy-death-pop.jpg`
- `docs/art-round/motion-audit/03-one-hit-timing.jpg`
- `docs/art-round/motion-audit/04-idle-one-clock.jpg`
- `docs/art-round/motion-audit/05-helmet-pop.jpg`
- `docs/art-round/motion-audit/06-battle-d1-death-30fps.jpg`
- `docs/art-round/motion-audit/07-battle-melee-standoff.jpg`

Total about 2.5 MB.

## Not done yet

- **Part 2.** The per-troop tables for Gunpowder, Industrial, Modern, Future and Cosmic. Their battles are already
  captured; the frame-by-frame review and the tables are still to do. It may also add contact sheets for the D5
  rider deaths, the flyer hover bob and the vehicle idles.
- **Skins.** Not captured separately. They share their unit's clips frame for frame (item 46), so they move the
  same.
- **Sound.** Not part of this audit. Motion is judged without sound.
- **Leg-mask check.** An attempt to measure that bipeds share the same walk poses (leg-mask overlap, 10 bipeds)
  gave no clear answer (IoU 0.5 to 0.7). The finding C8 rests on the shared timing and bob tables instead.

## Questions for the owner or reviewer

1. **Spins.** Should any troop keep a spinning death as a deliberate joke (a cartoon fling)? The audit proposes
   that most do not, and that the few that do use a smeared half-turn.
2. **Order.** Batch 0 starts with the library, so every troop gets better at once. The other way is to start with
   the four Stone starters by hand, which shows the owner something within a day. The audit recommends the
   library.
3. **Runtime fixes.** R1 (random loop phase) and the C6 ready loop are code changes in `src/visuals` and
   `src/render`. Should they be a separate small work package?
