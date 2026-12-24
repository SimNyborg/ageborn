# Cloud builder MOTION-RUNTIME: report (owner item 57, the motion audit's runtime batch 0)

Branch `motion-runtime`, from `main-ipy06f` 4a5bdea6. Scope: the runtime rows of `docs/art-round/motion-audit.md`
(branch `motion-audit`) and REVIEW's two added rows in `docs/feedback/motion-audit.md`: C11 (a fall for dead flyers),
R1 (a random phase on every loop switch, with the blocked-queue spread), R6 (the cheer hop), C6's ready-loop hook, and
R2-R5 where they are code in `src/render` or `src/visuals`.

Every change is presentation only. No file in `src/sim`, `src/ai` or `src/content` changed, no clip's `durationMs` or
`impactAt`, no sheet, no golden, no `SIM_VERSION`, no save.

## Step 1: C11, dead flyers fall and crash

**What it was.** A dead Dive Bomber, Gyrocopter, Sky Fortress, Star Fighter, drone or jetpack trooper played its D8
clip (the craft noses over) at its flight altitude, then hung there nose-down for the whole 2 s lie and faded. Nothing
brought it down: `stepDeath` only lifted, bounced and faded, and the battle view kept an air unit's depth row at its
altitude (`dy: 0`).

**What it does now.**

- The battle view hands a dying air unit's height above the road to the view (`dieWith({ fallLu })`). The road row it
  lands on is one of seven rows within 8 lu of the middle, picked by the unit id, so two wrecks never stack.
- The view runs the fall on its own animation clock: a short beat in the air while the blow lands (60 ms plus 0.45 ms
  per lu of height: about 80 ms on a fighter, 140 ms on a mothership), then a drop with gravity (`fallShape`: a small
  kick up from the blow, then a parabola, so it starts slow and hits at about 2.2x its mean speed). The drop takes
  `(430 + 2.4 x height) x sqrt(fall / 118)` ms: about 540 ms for a Dive Bomber, 620 ms for a Sky Fortress, 840 ms for a
  mothership, 910 ms for the balloon. The audit asked for 400-600 ms with slower falls on the big craft.
- The battle view reads `fallShare()` every frame and moves the body down by it, so the anchors, the landing effects and
  the draw order all follow the real position, and the impact the battle view draws happens on the same frame as the
  view's own landing beat (a hit-stop on the killing blow pauses both).
- While it falls, the craft pitches up to 14 degrees further nose-down as it gains speed, on top of its clip's nose-over;
  it keeps drifting along the killing blow 1.6x as long and as far as a falling body; a dark ellipse on the road grows
  and darkens under it (the craft's own contact shadow is hidden until it lands).
- On the impact: a hard squash (0.22) and a 2.5 lu bounce, the crash beat (`death.crash.s/m/l` in `feel.config.json`:
  the landing dust one size up and rock debris; a thud for a small craft, `explosion_s` for a medium one, `explosion_m`
  with a shake and a small explosion for a big one), and a rocking settle (`crashRock`, about 9 degrees, damped; big
  craft rock less and slower). From then on the wreck sorts among the ground units (it used to stay above everything).
- A D8 clip that ends with the craft standing on its nose (the Dive Bomber, the Sky Fortress) read as a plane balanced
  on its nose on the road. The view tells such a last frame from its idle frame (`standsOnEnd`: clearly taller for its
  width than the craft at rest) and tips the wreck about 42 degrees back onto its nose after the impact, about the
  feet (the nose stays in the ground, the tail falls), with a small overshoot.
- Reduce motion: the fall stays (the wreck must reach the ground), without the beat in the air, the rock and the tip's
  overshoot, and with half the pitch and squash.

**Decisions where the audit left a choice.** The audit offered a fall in the clip or a runtime drop over 400-600 ms; this
job may not touch the sheets, so the runtime drop it is, and it will still be right when MOTION-LIB's new D8 clips end
on the ground (the fall then lands a clip that already shows the crash; `standsOnEnd` turns the tip off by itself once a
clip ends lying). The fall is timed in the view rather than the battle view so that the impact effects, the sound and
the view's squash land on one frame; the battle view keeps owning where the body is drawn. The sim still applies the
Sky Fortress's crash damage on its death tick (sim timing, not changed here), so its splash lands about 0.7 s before
the visual impact; worth a look by the sim owner if it reads wrong.

**Measured.** Battle captures on the capture page with three flak guns against a Dive Bomber and a Sky Fortress
(Modern v Modern, seed 7), and with riflemen against a Dive Bomber and a Gyrocopter, at 844 x 390 DPR 1 and 1280 x 720
DPR 2. The Dive Bomber now reaches the road about 700 ms after its death event (it used to hang for about 2 s and fade
in the air); the Sky Fortress about 900 ms. Both strips were read frame by frame.

**Evidence** (`docs/art-round/motion-runtime/`):

- `c11-flyer-fall-hd.jpg`: the Dive Bomber shot down by flak, every 100 ms, before and after, 1280 x 720 DPR 2.
- `c11-flyer-fall-phone.jpg`: the same at phone game scale.

**Tests.** `src/visuals/test/motionRuntime.test.ts` (the fall's timing and shape, the rock, the tip, `standsOnEnd`, and
on the view: the beat, the gravity, a single landing, the pitch, the squash, the shadow, the tip, the old path without
`fallLu`, Reduce motion); `src/render/test/combatView.test.ts` (the battle view hands over the height, follows the
view's share to the road, crashes with its sound and sorts the wreck among the ground units).

## Not done yet

R1, R6, C6's ready hook and R2-R5 follow in the next steps.

## Questions for the reviewer

1. The Sky Fortress's sim crash splash lands on its death tick, before the visual impact (see above). Leave it, or ask
   the sim owner to delay the splash by the fall time?
