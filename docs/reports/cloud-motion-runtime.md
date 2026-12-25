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

## Step 2: R1, every loop starts at the unit's own phase

**What it was.** `play()` started every new looping clip at t = 0. Only the idle got a random phase, once, when the
battle view set the unit's identity. So a line that started walking together stepped together, and REVIEW's blocked
queue (five Bonkers behind a Hide Shield) resumed in one frame and kept the same walk frame for the whole march.

**What it does now.** When a view switches to a looping clip it is not already playing (idle, walk, hover, ready, a
stance), it starts at `loopPhase(unitId, clip)` of the cycle instead of 0. `loopPhase` is integer-hashed and
deterministic: the unit id times the golden ratio, plus a fixed offset per clip name, wrapped to 0-1. Consecutive ids,
which is what a queue or a wave gets, land evenly round the cycle (eight ids never within a twelfth of a cycle of each
other). It covers a walk started from idle, from an attack or from a hit, because it lives in the one place every loop
switch goes through. Asking again for the loop already playing keeps its phase as before; a clip with a held lead-in
(`loopFrom`, the kneel stances) still plays its lead-in from the start; a view with no identity (codex, previews,
cards) keeps the authored start. No `Math.random`.

**The spread for units on one x.** The battle view's staging already pushes a side's drawn neighbours apart
(`contact.ts`, at least 0.55 of a body, up to 20 lu, plus the depth rows), so units that share a sim x are already
drawn apart. With their own phase they no longer show the same frame either. I did not add a 1-3 frame start delay:
the sim moves the unit on that frame, so holding the walk back would make the body slide for those frames, which is
the very thing R2 is about. The phase does the job the delay was meant to do.

**Measured.** REVIEW's case on the capture page: Stone v Stone, a Hide Shield and five level-1 Bonkers against a
Tuskback, at 844 x 390 and 1280 x 720. Before: when the Tuskback died, every Bonker took the same stride on the same
frame. After: each is on its own frame for the whole march. The unit test checks the same thing exactly: five views
switched from idle to walk in one frame show five different walk frames, and still do 500 ms later.

**Evidence:** `r1-queue-phase-hd.jpg` (1280 x 720, every 66 ms) and `r1-queue-phase-phone.jpg` (844 x 390, every 33
ms), before on top, after below.

**Tests.** `motionRuntime.test.ts`, "R1": the phase is stable and evenly spread; the five-unit queue; a walk after an
attack starts at the same unit phase as a walk after idle; a repeated request keeps the phase; no identity keeps the
authored start. `atlasMotion.test.ts` (55 tests) passes unchanged.

## Step 3: R6, the cheer

**What it was.** On an age-up of the own side and on a win, the battle view plays `victory` on every unit of the side
in the same frame, and the view hopped each one |sin(t / 700 ms)| x 8 lu from t = 0: a pup and a mammoth hopped the
same height on the same beat. The battle view ends the cheer after 900 ms, which cut the second hop off mid-air
(about 5 lu), so every cheer ended with a pop.

**What it does now.** The cheer runs on the view's own clock from `play('victory')` until its motion is over, so it
always lands, whatever the battle view does after its 900 ms window. Each unit waits its own delay first (0-250 ms,
`cheerDelayMs`, on R1's id sequence, so a wave spreads evenly). The motion depends on the gait and mass
(`cheerKind`, `cheerPose` in `atlasMotion.ts`, pure and deterministic):

- **hop** (light and medium foot soldiers): two hops, the second lower. A crouch, a flight with a stretch after the
  take-off and before the landing and a small lean back, a landing squash. A light unit hops 9 lu, a medium one
  6.5 lu, and a small one hops quicker (one hop is 300 ms + 1.7 ms per lu of height, at most 520 ms).
- **stomp** (heavy bipeds, mechs, walkers): twice, rising onto the toes with the chest out, then slamming down into a
  squash.
- **rear** (animals and riders): a dip, then the front rises about the hind feet (17 degrees on a horse or a boar,
  11 on a heavy animal, 8 on a giant), a short wobble at the top, the front drops with gravity and thumps down.
- **rev** (wheeled and tracked): it squats back on its springs, judders as the engine revs and lifts its nose (5 degrees
  on a car, half that on a big tank), then drops back with a bounce.
- **swoop** (flyers and hover craft): it climbs (10 lu, 5 on a giant) with the nose up, waggles its wings at the top
  and comes back down nose first.

The view finds the hind feet from the idle frame's drawn box (the back edge, a little inside). An attack, a hit or
death fades the cheer out over 120 ms. A unit that is still coming to a stop when the cheer starts (a win stops the
march) waits up to 600 ms before it begins; one that keeps walking lets it go. Reduce motion halves every amplitude
and drops the judder.

**Decision.** The audit's "raise a weapon" needs drawn poses this job cannot render, so heavy bipeds get the stomp, a
motion the whole body can do in code. Light animals rear too (a pup jumping up on its hind legs reads as an animal's
cheer; a hop reads as a toy). None of this touches the sim or the battle view's 900 ms window.

**Measured.** All twelve kinds in the art gallery at 1280 x 720 (clip `victory`, frozen at 0-1400 ms every 70 ms), and
an age-up cheer on a held Stone line (five Bonkers, a Cave Pup, a Tuskback, a Mammoth Matriarch) on the capture page
at 844 x 390. Every curve was checked for continuity: no step of 1/200 of a cheer moves more than 1.6 lu, turns more
than 2 degrees or rescales more than 4%.

**Evidence:** `r6-cheer-kinds-before.jpg` and `r6-cheer-kinds-after.jpg` (twelve units, eleven moments; the gallery has
no unit ids, so every cell starts without a delay there), `r6-cheer-phone.jpg` (the held line, every 133 ms).

**Tests.** `motionRuntime.test.ts`, "R6": the kind per gait and mass; the delays (range, spread, stable); every kind
starts and ends at rest with no jump; size scales the hop, the rear and the swoop; Reduce motion; on the view: the
delay, then the hop, finishing after the battle view moves back to idle; two units leaving the ground on different
frames; a quad rearing about its hind feet; a walk letting the cheer go.

## Step 4: C6, the ready-loop hook

**What it does now.**

- **The ready loop (view and battle view).** The battle view tells each melee unit's view when it enters and leaves
  contact (`setEngaged`, from the staging's engaged set, sent only on a change). While in contact, a view whose sheet
  has a `ready` clip plays it in place of the idle between swings: the battle view still asks for the idle after a
  swing, and the view swaps in `ready` the way it swaps in a stance (`poseFor`). A stance asked for (items 51/52)
  wins over it. When the fight ends, the idle comes back. The ready loop starts at the unit's own phase (R1), so a
  line of fighters does not bob as one. No shipped sheet has a `ready` clip yet (REVIEW's batch plan has batch 1
  render them), so today this changes nothing on screen. It is in place for the first sheet that brings one.
- **The guard room (staging, `contact.ts`).** For a unit without a ready loop, the staging now keeps a minimum
  separation at which its idle frame's held-out weapon (the frame's front, 8 lu or more past its torso) reaches at
  most `guardInLu` (6 lu) into the foe's front surface, but never past the shallow end of the swing's window, so the
  blow always lands. It applies to duels, one-sided swings and the walk-up (so a duel starts where its approach left
  it), and is held through the swing. A unit with a ready loop (`guardDown`) gets none. Only the drawn offset
  changes. The sim's contact distance is untouched.

**Decision: a constant stand-off, not one that changes between swings.** The brief allowed widening the stand-off
between swings only. A pair swings about once a second and stands for 200-400 ms in between; with the staging's
90 ms spring, a stand-off that changes with the swing would visibly step in and out on every blow. That is the
"breathing" the staging was built to avoid (its mirror exchanges keep their impact tick for that reason). So the
room is constant while engaged, inside the swing's window.

**Measured, and an honest finding.** In unit tests a spearman whose idle spear reaches past its ideal thrust stands
at the window's shallow end, and the Bonker needs no room at all (its ideal stand-off already keeps its idle club
out). Live (capture page, 1280 x 720, level-10 duels of Spear Hunter, Pikeman, Phalangite and Footman, before and
after), the frames are identical within JPEG noise: on shipped sheets the guard room never binds. What still
reads wrong in those duels (`c6-spear-duels-hd.jpg`: the pikes and spears pass through the other body) comes from
the staging's clamps, not from the stand-off rule. The sim parks melee units 37-50 lu apart and the staging may draw
each at most 22 lu back, while a pike's ideal stand-off is far beyond that. Widening those clamps moves the drawn
bodies further from the sim x (effects, hit anchors, the minimap). That is a staging decision bigger than C6, so it
is left for the reviewer (question 2).

**Tests.** `src/render/test/guardRoom.test.ts` (the Bonker needs none; a spearman stands at the shallow end and the
blow still lands; `guardDown` and a unit holding nothing out get none; the stand-off holds between swings; the
approach takes the same stand-off); `motionRuntime.test.ts`, "C6" (the ready loop in contact, after a swing, and
back to the idle; its phase; no change without a ready clip); `combatView.test.ts` (both duelists are told once
that they are in contact and once that the fight is over). One existing case in `contactTrackers.test.ts` (short
clubs, about the head room) runs without the guard room now, because its idle frame holds the club 60 lu out over a
45 lu swing, which the room would otherwise act on.

## Step 5: R3 and R4 (R2 and R5: see "R2 and R5" below)

**R3, the hover bob by size.** Every flyer used to bob 2.5 lu with a 1.2-1.6 s period, so a mothership bobbed like a
drone. Now `hoverMotion(heightLu, spread)` sets both: a 40 lu drone 3 lu every second, a 200 lu craft 1 lu every
2.75 s, smoothly in between, with the period varied by up to 8% per unit from its seed (the height not at all). The
contact shadow's shrink at the top of the bob follows the unit's own height. Measured in the art gallery at
1280 x 720: the Attack Drone's outline moves 9 px with a period of about 1 s, the Star Leviathan's 3 px over
about 2.8 s (`r3-hover-by-size-hd.jpg`).

**R4, the turn for home.** A unit falling back flipped like a playing card (x scale 1 to 0.15 to 1 over 140 ms), and
every unit of a line flipped on the same frame. The audit's first choice, a three-quarter frame, needs drawn art;
its fallback is done here. The turn is now a little hop (`turnHop`: 4 lu for a light body, 3 for a medium one, 1.5
for a heavy one, highest at the flip), so the thin middle happens in the air. Each unit turns on its own beat,
0-180 ms after the shared 700 ms threshold, by its id. At 844 x 390 (`r4-turn-hop-phone.jpg`, a Bonker and a
Tuskback on Fall back) the Bonker turns about 100 ms before the Tuskback, each lifted at the flip. The flip itself
still reads as a flip; only the three-quarter frame in the art removes it.

**R5, the row slide: tried and reverted.** I replaced the constant 90 lu/s glide with an eased slide (it speeds up
and brakes into its row). It broke `signaturesStaging.test.ts` (the Legion's testudo), and the reason is a bug that
is already there: on `main-ipy06f`, a closed shell's row targets cycle through five values on every sim tick
(front row -6, 12, 0, 18, 6, -6 ...; logged from the test). The old glide chases whichever target the current tick
gives, and the test passes by timing; any other easing lands the members in other rows. That is drop content
(items 51/52, `signatureFeel.ts` `shellLayout` fed back through the staging's sticky rows) and outside this job, so
I reverted R5 rather than mask the bug. Playing a step while a standing unit changes row also needs a side-step or
walk-in-place that the R2 frame lock does not fight; not attempted.

**R2, the step-and-stop below a third of the walk's speed: not done.** It needs a new state in the view (one
stride, then the idle, repeated as the sim inches the unit forward) that works with the R2 frame lock and the
battle view's walk and idle switch. That is more than a runtime tweak, and with R1 now giving queued units their
own phases the slide is less visible. Left for a later step or for the reviewer to scope.

**Tests.** `motionRuntime.test.ts`, "R3" (a drone and a big craft, order in between, the per-unit period) and "R4"
(the hop's shape and mass order; a unit falling back turns round in the air). One case in `atlasMotion.test.ts`
(the balloon's bob) now checks the new size rule over 3.2 s instead of the old 2.5 lu.

## Round 1 fixes (REVIEW's FIX sections for steps 1, 2 and 5)

**Step 1 fix 1, the Gyrocopter standing on end.** The tip now goes by what each craft's shipped die clip does, not
by its box: `NOSE_DOWN_WRECKS` in `atlasCombat.ts` lists the flyers whose clip ends nose-down (Dive Bomber, Sky
Fortress, Gyrocopter, Star Fighter, Attack Drone, checked by eye on their last die frames), skins included
(`unit.gyrocopter@shark_mouth`). The box rule stays for sheets not on the list. The Jetpack Trooper, Repair Drone,
Mothership and Balloon Admiral end slumped, rolled or on their side, so they do not tip. When the new D8 clips end
on the ground, the list can be emptied. Contact sheet of all nine landings at 844 x 390, each flyer shot down by
three flak guns, 0 to 2.8 s after death: `c11-landings-phone.jpg`. The Gyrocopter now lies on its side from about
600 ms on. Test: "REVIEW fix: a craft whose clip ends nose-down tips by the list".

**Step 2 fix 1, the drawn spread.** New `src/render/crowdSpread.ts`: a free unit (not placed by the contact staging)
within half a body of a same-side unit in the same layer is drawn up to 0.35 of its body width to one side, by its
id (golden-ratio steps, so neighbouring ids land apart). It eases in over about 300 ms, then holds constant while
the crowd lasts, so a marching unit moves at its sim speed (no foot slide); it eases out over about 650 ms once the
nearest neighbour is 0.8 of a body away (hysteresis against flicker). It is added to the drawn x only, after the
staging, which reads the sim x, so contact, the minimap and power zones are unchanged. Live at 844 x 390
(`r1-crowd-spread-phone.jpg`, before above, after below): five Bonkers spawned at one x behind a Hide Shield;
the two that walk at the same sim x now stand apart. With the depth rows already in place the change is modest.
Units in a duel or an approach keep their staging offsets, so three Bonkers attacking one Tuskback still pile on
the front; spreading them would mean changing the contact solver, which I left alone. Tests: `crowdSpread.test.ts`
(five at one x, ids, who is not spread, hysteresis, ease and hold, and the battle view itself).

**Step 5 fix 1, the turn.** `turnScale` now narrows smoothly to half the body's width (`TURN_MIN_WIDTH` 0.5)
instead of 0.15, and the facing still flips in one frame at the midpoint, the top of the hop. At 30 fps no frame
shows a sliver: `r4-turn-half-width-phone.jpg` (the Tuskback turns over about 70 ms at half width, in the air, and
the Bonker behind it turns about 100 ms later). Test: "REVIEW fix: a turn never narrows past half the body".

**Step 4 notes.** (1) Pikes: noted, left to batch 1 and C5. (2) The Sky Fortress splash: not done in this round;
holding the explosion effect until the wreck lands is a change to the event mapper's death-explosion rule, and I
would rather do it as its own step with its own check than squeeze it in.

## Round 2 fix (REVIEW's step 2 round 2 FIX)

Merged `origin/main-ipy06f` into `motion-runtime` first (no conflicts).

**Why the spread barely showed.** Two causes, not one. (1) As REVIEW found, the spread was sized from the torso
(about 28 lu for a Bonker) instead of the drawn body. (2) Measured live with the capture page's new `dx` read-out:
the contact solver already has a same-side spread (`contact.ts` `spreadSides`) that steps the unit ahead forward and
the one behind back, and my per-id direction disagreed with it about half the time. One Bonker had +8.9 lu from the
crowd spread and -8 lu from the staging, so it was drawn on its sim x. Sizing alone moved three Bonkers held at one
x from 34 to 38 px apart.

**The fix** (`crowdSpread.ts`, `battleView.spreadCrowd`). The spread is sized from the drawn body (the idle frame,
capped at 1.5x the unit's size so a held-out pike does not fling the crowd wide; a Bonker's comes to 36 lu), while
the torso still decides who is crowded. Neighbours chain into a cluster, and each member takes a slot, evenly
from -0.35 to +0.35 of its drawn body, in the order the staging already draws them (sim x plus staging offset, then
id). The two spreads now add up and never cancel. A small per-id nudge (at most 0.05 body, and never enough to
swap neighbours) keeps a long cluster from looking spaced by a ruler. A unit in a duel keeps its place but holds its
slot, so a free neighbour steps away from it. The ease in, the hold while walking and the hysteresis are unchanged.

**Evidence.** Five Bonkers queued at a Hold flag (three end up at one sim x), 3.7 s in, before (round 1) above and
after below: `r1-queue-spread-r2-phone.jpg` (844 x 390: the three at one x span 47 px before and 70 px after; the
queue 130 px and 168 px) and `r1-queue-spread-r2-desktop.jpg` (1280 x 720: 71 px and 106 px; 197 px and 255 px).
Before, the back heads stood in a column; after, they fan out.

**Tests** (`crowdSpread.test.ts`, the four new ones fail on the round 1 code): five free units at one x in the
battle view end at least 0.6 of a drawn body apart end to end, none on top of another, in the staged order, and
held still; a cluster is sized by the drawn body, not the torso, in the staged order whatever the ids; a unit in a
duel holds its slot; the nudge never swaps neighbours in clusters of 2 to 20.

**Dev page.** The capture page's `units()` now also reports `dx`, the drawn x on screen, and `staging()` returns the
view's staging read-out (which gained `stageX`, `spread` and `sizeLu`), so presentation offsets can be measured.

## R2 and R5 (finished in round 2, after DONE; not reviewed)

REVIEW closed the job ("DONE motion-runtime", step 2 round 3 PASS, R2 and R5 accepted as deferred) while these two
were under way, so they were pushed afterwards and have not been reviewed. The orchestrator merged 9f0c09f, which
does not include them. They need their own review before a merge.

**R2, step-and-stop** (`atlas.ts` frame lock, `atlasMotion.ts` `stepStopSpeed`, `stepStopLagLu`, `walkContactSteps`).
A walk cycle can stretch to 3x its authored length, so it follows the ground down to a third of its natural speed.
Below that a slowed walk skated: the feet moved faster than the body. Now a legged walker slower than that takes
one step at the slowest cycle, with the body moving frame by frame at the feet's pace, and stands on the next contact
frame (both feet down; the sheet's walk contacts, else the cycle's two halves) while the sim walks on. The next
step starts once it has fallen `(clamp - speed) x cycle / 2` behind, which brings the body onto its sim x just as
that step ends. On average it keeps the sim's pace, never runs ahead and is never more than half a stride behind.
At the clamp the stand shrinks to nothing, so the change from a plain walk is seamless. A unit that slows into it
mid-stride finishes the step under way first, and a unit that speeds up again hands its lag to the frame lock's
catch-up instead of jumping. Where it shows: card speeds are about 0.8x the sheets' natural speeds, so a plain
march never gets there. It shows when a walker brakes into a queue or into its stand-off (the walk follows the
drawn speed, which eases to zero). Tests (`motionRuntime.test.ts`, the first two fail on the old view): at half
the slowest pace it stands between steps, keeps the sim's pace on average and lags at most half a stride; the body
moves forward only, by a whole frame of the feet (6 lu here, not the 3 lu a slowed walk would give); at or above
the slowest pace it never stands. I have no clear live image of this: the braking lasts a few frames, and stills
do not show feet keeping pace. The test is the evidence.

**R5, eased row change with a step** (`battleView.ts`). The depth-row slide was a constant 90 lu/s with a hard stop.
It is now a critically damped spring (half-life 70 ms) capped at the same 90 lu/s, so a row change starts from rest
and settles into its row (`r5-row-ease-curve.jpg`: three units of a live Stone melee settling into their rows,
before dashed, after solid). A standing ground unit that crosses to another row also takes a little step, a lift
over the move: 1.6 lu for a small body, 1 for a medium one and 0.5 for a beast. There is no lift for a walker (it
already steps), a flyer, a falling body, a unit in melee contact (it shuffles rows mid-swing) or a drift under 2 lu.
The lift is drawn only; the depth sort and the row stay on the unit's own y. The testudo row bug that made me revert
R5 in round 1 does not trip this version: render's tests pass. Live, a 36-unit melee showed the same number of row
reversals before and after (17 at most per unit in 25 s), so the spring adds no wobble. Those reversals are the
staging's own and are still there to fix (question 3). Tests: `rowSlide.test.ts` (eases in and out within the old
top speed, no overshoot, about as quick; the lift, most at mid-move, smaller for heavy bodies; no lift where none
belongs).

## Not done yet

- C6's `ready` clips (batch 1 renders them; the hook is ready); the pikes (REVIEW: fix at the source in batch 1).
- The Sky Fortress splash held until the wreck lands (REVIEW's step 4 note 2).
- The pile of attackers on one foe (outside the drawn spread; contact solver).

## Questions for the reviewer

1. The Sky Fortress's sim crash splash lands on its death tick, before the visual impact (see above). Leave it, or ask
   the sim owner to delay the splash by the fall time?
2. C6: pikes and spears still pass through the other body in a duel, because the staging may draw a unit at most
   22 lu back (12 forward) of its sim x, far short of a pike's stand-off. Raise the clamps for long weapons (and
   accept drawn bodies further from the sim x), wait for the `ready` clips with lowered guards, or leave it?
3. The staging's row targets reverse often in a melee (up to 17 times in 25 s per unit), and a closed testudo's cycle
   on every tick (`signatureFeel.ts` `shellLayout` and the sticky rows). R5 eases each change but does not remove
   them. Should a follow-up make the rows stickier?

## Final checks

Before the last push: `npm run typecheck` and `npm run lint` clean; the whole vitest suite 441 files, 9786 passed (round 1; 440 files and 9778 before it)
(2 skipped, as before); `npm run build` passes. The AI-tells pass (no two units doing the same thing on the same
beat): loops start on each unit's own phase (R1); the cheer has a per-unit delay and a motion by body (R6); the
ready loop starts on its own phase (C6); a line falling back turns on staggered beats (R4); flyers of one kind bob
with a slightly different period each (R3). Evidence images total about 1.7 MB.

## Summary

REVIEW: every step passed, DONE motion-runtime (9f0c09f merged into main-ipy06f).
After DONE, not reviewed: round 2 also finishes R2 (step-and-stop below the slowest walk cycle) and R5 (eased row change with a small step).
Round 2: the drawn spread is sized from the drawn body and follows the staging's own order, so the two spreads add up (three Bonkers at one x: 47 to 70 px apart at phone scale).
Round 1: the three FIX sections are answered (Gyrocopter tip by list, drawn crowd spread, half-width turn).
Steps done: C11 (dead flyers fall and crash), R1 (per-unit loop phase, including a walk after idle or an attack),
R6 (the cheer by body type, on each unit's own beat), C6's ready-loop hook (plus the guard room, which no shipped
sheet needs today), R3 (hover by size) and R4 (the turn as a hop, staggered). Not done: the `ready` clips (batch 1), the pike clamps
(question 2) and the Sky Fortress splash hold. The last pushed commit is named in the push log of branch `motion-runtime`.

