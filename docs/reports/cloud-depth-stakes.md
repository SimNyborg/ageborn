# Cloud builder DEPTH-STAKES: report

Queue item 58, phase A, change 2 "Show the stakes" (`docs/design-history/item58-strategic-depth.md` 3.3 change 2).
Branch `depth-stakes`, from `main-ipy06f`. Presentation only: no sim, contract, content, save, golden or
`SIM_VERSION` change.

## The switch

Everything is behind one switch, off by default: `STAKES_RELEASED` in `src/app/stakesSwitch.ts`. To try it, add
`?dev=1&stakes=1` to the game's URL (for example `http://localhost:5173/?dev=1&stakes=1`); `?dev=1&stakes=0` turns it
off again. The flag works in a dev build and in the Pages build alike, like `?dev=1&autopilot=1`, so the owner can try
it on a phone once it is merged. The battle sandbox (`?dev=1&stakes=1#sandbox/battle`) honours it too.

With the switch off, the battle view never creates the stakes overlay, the HUD's stakes layer renders nothing (its
bridge method returns null), and the Overdrive banner keeps today's line.

## Summary for the owner (Danish)

Fase 1 er færdig. Når du slår funktionen til, viser kampen de regler, der afgør den. Fjendens Last Stand vises som et
skraveret felt foran deres port med en pæl og et horn ved kanten, der viser, hvor langt sprængningen når. Feltet står
også på minikortet, så du kan se det, selv når kameraet er et andet sted. Når fjendens base nærmer sig grænsen, er
feltet stiplet, og når Last Stand er klar, er det fyldt. Fra Overdrive viser revner foran hver port, hvor tabte tropper
koster mure. 30 sekunder før Siege kommer et banner, og en lille mærkat viser, hvem rebet ville tage lige nu. De sidste
10 sekunder revner kanten af din livsbjælke, hvis det er dig. Når en Last Stand springer, står der "Last Stand" over
sprængningen. Du skal ikke gøre noget nu.

## What was built, per phase

### Phase 1: the lane bands and the Siege warning

Rules (`src/render/stakes.ts`, pure, over the sim's public state and the content numbers):

- **Last Stand's reach** (`economy.lastStand.radius`, 450 lu, in front of a gate). From 10 points above the arming
  threshold (35% base HP with today's 25%) the band is a warning: dashed edge, light hatch. Armed it is solid, with
  stakes, a marker post with a pennant in that side's colour and the horn on top; charging, a stripe sweeps outward.
  Both sides' bands show, each in its own team colour.
- **The falling gate** (`economy.gateFall.lu`, 300 lu): from Overdrive, cracks grow out of each gate over a shadowed
  wash. A side shows one band at a time; its Last Stand band wins.
- **The Siege call**: 30 s before a timed war's Siege rope (the format's first Crumble step), a rope pegged across
  mid-lane with the dead band as a light strip, and each side's rope front as a chevron in its colour. Who the rope
  would take now is the sim's own rule (`sim/escalation.ts ropeTargets`), compared in the sim's integer units. A test
  checks it against the sim's `observe().escalation.crumbling` on every tick of the rope in two real Short Wars.

Lane decals (`src/visuals/effects/stakesRecipes.ts`): four new art-provider effects, `fx.band_last_stand`,
`fx.band_gate_fall`, `fx.siege_line` and `fx.siege_front`. They are drawn with Pixi graphics in the A11 look (ink
under a lighter stroke, hatch and cracks, no glow), enter the visual manifest through `FX_RECIPES`, and follow
Reduce motion (drawn finished, no sweep) and the lite preset (fewer strokes). Team hue appears only on a side's own
band and front; everything else is bone and ink.

Placement (`src/render/stakesView.ts`, `StakesOverlay`): keeps one decal per band, under the troops' shadows; a
stage change cross-fades (in 220 ms, out 320 ms); fronts ease after their troops; the rope and fronts dim to 55% once
Siege has run 10 s. A team-colour preset change redraws the decals. It also keeps the snapshot the HUD reads.

HUD (`src/ui/hud/Stakes.tsx`, `stakes.ts`, `stakes.css`, mounted with one line in `Hud.tsx`):

- The Siege call banner in the moment slot ("Siege in 30 s / The side fighting in its own half crumbles"), once per
  match, waiting while another moment banner is up; the far-off Siege bell at -12 dB as its sting; the clock's Siege
  mark pulses three times.
- The rope's verdict chip under the top bar until Siege starts ("You're in your half", "They're in their half",
  "Too close: both crumble"), with a rope icon whose knot leans to the side that holds. Words and shape, never colour
  alone. It steps aside while any moment banner is up.
- The crack on your HP bar's edge in the last 10 s, when the rope would take only you.
- "Last Stand" with a horn over a blast for 1.5 s.
- Their Last Stand's reach on the minimap: a hatched strip from their gate to the band's edge (dashed while only a
  warning), so the band reads when troops hide it or the camera is elsewhere.
- With the switch on, the Overdrive banner's line names the falling gate: "Gold ×2 · Troops lost near your gate cost
  your walls" (the design asks for the gate to be named where Overdrive starts).

Strings: `src/i18n/stakes.en.json` (draft wording; phase 3 runs the copy pass).

Tests: `src/render/test/stakes.test.ts` (rules, sim parity over two real matches, the overlay's decals, fades,
blast detection and clean-up), `src/ui/hud/test/stakes.test.ts`, `src/app/test/stakesSwitch.test.ts`.

Screenshots (phone 844x390 unless named):

- `docs/reports/img/depth-stakes/p1-armed-1280.png`: their Last Stand armed in a push at 1280x720, with the minimap
  strip.
- `docs/reports/img/depth-stakes/p1-siege-verdict-844.png`: the verdict chip, the rope at mid-lane and the fronts.
- `docs/reports/img/depth-stakes/p1-blast-844.png`: the "Last Stand" caption over a blast.

Checked as well and not committed: the warning band, the falling gate, your own band, the crack, and the blue/yellow
colour-vision preset (the bands read by shape: hatch, post, dashes).

## Decisions where the design left a choice

- **The Siege call lasts 2.6 s, not 1.2 s.** Nine words cannot be read in 1.2 s; 2.6 s is the phase banner's length.
- **Its sting is the Siege bell at -12 dB.** Sounds are pre-rendered sheets; a sting of its own is an audio request.
- **The rope line and fronts stay through Siege**, dimmed after 10 s: the rope decides the end, so it stays visible.
- **The warning threshold is `thresholdBp + 1000`** (35% today), so it follows any change to the arming threshold.
- **A minimap strip for their Last Stand** (not in the design): troops standing in the band hide most of it, and on a
  phone the enemy gate is often off screen. It adds no control and nothing outside the band's own window.
- **A marker post at the armed band's edge** (not in the design's words): the ground band alone disappeared under a
  push in the screenshots.
- **"Get past the middle" and the Charge glow are not built**: the design gates them on the `siege_aware` board row,
  which is not part of this change.
- **`fx.siege_front`** is a fourth effect id beside the three the design names, so the fronts are art too.
- **The flag works in production builds** with `?dev=1`, like the autopilot flag, so the owner can test on a phone.

## Shared files touched

One mount or call line each where possible: `src/render/battleView.ts` (an option, the overlay's field, its creation,
update, destroy and the `stakes()` accessor), `src/render/index.ts` (exports), `src/visuals/effects/recipes.ts` (one
spread), `src/ui/hud/bridge.ts` (an optional `stakes?()`), `src/ui/hud/Hud.tsx` (the mount and the banner line),
`src/app/main.tsx` and `src/dev/sandbox/viewBattle.tsx` (the switch).

## Not done yet

- Phase 2: the defeat's real cause on the Result and its classifier.
- Phase 3: the copy pass, the first-time captions and a last visual pass.

## Questions for the owner or reviewer

- None yet.
