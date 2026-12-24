# Cloud report: MOTION-AUDIT (owner item 57)

Branch `motion-audit`, from `main-ipy06f` c3852155. The audit is `docs/art-round/motion-audit.md`; the contact
sheets are in `docs/art-round/motion-audit/`. No game code, content or art was changed.

## Part 1: method, shared causes, Stone, Bronze, Medieval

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

## Part 2: Gunpowder, Industrial, Modern, Future, Cosmic

**Looked at.** Every troop of the five later ages, every clip: the same frame rebuild and metrics as Part 1, a
death grid per age, idle and flight grids for the aircraft and vehicles, and the 20 phone-scale battles of these
ages. No flyer died in those battles, so three more battles were run for it (a Sky Fortress, two Dive Bombers,
and a Star Leviathan with two Star Fighters, each against anti-air). One small helper (`evid.py`) cuts a unit's
death out of a capture by its id.

**New findings.**

- C11: dead aircraft hang in the sky for about 2 s and fade. This is S1 and now item 3 of the top ten. Seen in
  battle for the Dive Bomber and the Sky Fortress. The other five end their clips the same way, and the runtime has
  no fall for any dead flyer.
- C12: tanks and aircraft die on the light infantry timing.
- Gunpowder dies on four templates (sheet 08). Industrial has 13 identical D1 deaths.
- The Star Leviathan's riders are drawn twice (sheet 10).
- Smaller items: helmets and parts that float (Trench Mortar, Mortar Team, Walker Mech, Hover Tank), a Graviton
  Halberdier whose halberd stays planted, and a Dispatch Rider that does not move at all at rest.

**Corrections to Part 1.**

- The keep list said 140 of 150 walk clips keep a planted foot within 0.15 lu. Recounted, it is 102 of 136. 128
  of 136 are within 0.4 lu, which is under half a pixel at game scale. The conclusion (the walks are good) stands,
  and the eight worst are named.
- The idle line now separates the two counts. 164 of 168 idles loop in 900 or 920 ms. 166 of 168 use even steps.

**Committed sheets.**

- `docs/art-round/motion-audit/08-gunpowder-one-template.jpg`
- `docs/art-round/motion-audit/09-battle-flyer-hangs.jpg`
- `docs/art-round/motion-audit/10-battle-leviathan-double-riders.jpg`

All ten sheets total about 3.4 MB.

## Not done yet

- **Skins.** Not captured separately. They share their unit's clips frame for frame (item 46), so they move the
  same.
- **Sound.** Not part of this audit.
- **Some deaths are judged from the sheets only.** No battle captured a death for every troop. The judgement
  rests on the sheet strips plus the runtime code, and battles were run where the runtime changes the picture
  (light deaths, heavy beasts, melee, aircraft).
- **Leg-mask check.** An attempt to measure shared walk poses gave no clear answer (IoU 0.5 to 0.7). C8 rests on
  the shared timing and bob tables.
- **Blinks.** 125 idle notes promise a blink. Whether it shows in the six sampled steps could not be confirmed at
  sheet scale, so the audit makes no claim about it.

## Questions for the owner or reviewer

1. **Spins.** Should any troop keep a spinning death as a deliberate joke (a cartoon fling)? The audit proposes
   that most do not, and that the few that do use a smeared half-turn.
2. **Order.** Batch 0 starts with the library, so every troop gets better at once. The other way is to start with
   the four Stone starters by hand, which shows the owner something within a day. The audit recommends the
   library.
3. **Flyer fall first?** The audit proposes that the fall for dead flyers (C11) lands before the library work. It
   is a few hours of code and removes an S1 at once.
4. **Runtime fixes.** R1 (random loop phase) and the C6 ready loop are code changes in `src/visuals` and
   `src/render`. Should they be a separate small work package?
