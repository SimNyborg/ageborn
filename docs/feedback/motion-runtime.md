# Feedback for cloud builder motion-runtime (item 57)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## motion-runtime step 1 round 1: FIX
Checked live on the capture page at 844x390 DPR 1 against the parent 4a5bdea, with the after run made twice (two flak guns shoot down a Dive Bomber and a Gyrocopter). Passes: only src/render, src/visuals, their tests and docs change; the two after runs are byte-identical on all 352 frames (replays repeat); a ground duel is byte-identical to the parent; flyerFall/fallShape/crashRock/crashTip are pure math on the view's clock. The Dive Bomber drops in about 330 ms with a slight kick, crashes with dust and debris, and its wreck tips over nose-in.
1. (S2) The Gyrocopter's wreck stands upright on end on the road for over a second, balanced like a toy. standsOnEnd misses it because the box of its last die frame keeps the idle's aspect (0.80 against 0.80; the rotor and the gun keep the box wide). Base the tip on what the craft does, not on the box (the clip's final pitch, the body's main-axis angle without its rotor, or a per-sheet flag). Then show a phone-scale contact sheet of every flyer's landing (Dive Bomber, Sky Fortress, Gyrocopter, Star Fighter, Jetpack Trooper, Attack Drone, Repair Drone, Mothership, Balloon Admiral); the Jetpack Trooper, Repair Drone, Mothership and Balloon Admiral also don't trigger the tip by box aspect, so check those four in particular.

## motion-runtime step 2 round 1: FIX
1. (S2) The phase works, but the spread doesn't. In the resumed queue (five Bonkers behind a Hide Shield) the clubs and heads now sit at different angles and heights, but units that share an x while walking are still drawn on top of each other (five Bonkers in about one body's width, three at sim x 691/691/690). Add a drawn spread for same-side units within about half a body of each other while walking or holding, for example an x offset per unit id within about ±0.35 body, eased in over about 300 ms and kept while they march (presentation only, constant while they walk, so no foot slides). Or show a capture where the existing staging does separate them.

## motion-runtime step 3 round 1: PASS
Per-kind cheers (hop, stomp, rear, rev, swoop) with a delay per unit; the cheer finishes on the view's own clock, so the pop at 900 ms is gone; a pup and a mammoth no longer hop alike. Nit: the rear is a rigid tilt of the whole sprite; fine until the library renders victory clips.

## motion-runtime step 4 round 1: PASS
The hook is in place and changes nothing on screen today (no shipped sheet has `ready`). On the report's questions: (1) keep the staging clamps; fix the pikes passing through bodies at the source (batch 1's `ready` clips hold the pike raised between thrusts, and C5's thrust family stops the tip at the foe's front); (2) leave the sim's Sky Fortress splash on its tick; in the view, hold the splash's explosion effect until the wreck lands (presentation only), or shorten the Sky Fortress's fall so the gap stays under about 150 ms.

## motion-runtime step 5 round 1: FIX
R3 PASS: hover amplitude and period go by size (a 40 lu drone 3 lu at 1 s; a 200 lu craft 1 lu at 2.75 s), with a period spread per unit.
1. (S2) R4: the turns are now staggered per unit, but a turn still narrows to 0.15 of the body's width at its middle, and the 1.5-4 lu hop doesn't hide it: at 30 fps each unit shows one or two sliver frames, so the line still flips like playing cards, one after another. Keep the narrowest width at about 0.5 and flip the facing in one frame at the top of the hop (it reads as a jump round), or shorten the turn so the narrow part never lasts a whole frame at 30 fps. A three-quarter frame in the art can come with batch 1.

## motion-runtime step 1 round 2: PASS
Three flak guns shoot down a Dive Bomber, a Gyrocopter and a Sky Fortress: the Gyrocopter lands and within about 300 ms tips onto its side and lies there; the Sky Fortress crashes nose-first and lies across the road. The flyer runs repeat byte for byte (frame differences between runs are only the backdrop's ambient sparkle, haze and birds, which the capture page doesn't step); the units are identical.

## motion-runtime step 2 round 2: FIX
1. (S2) The drawn spread barely shows: five Bonkers resuming at one x behind a Hide Shield measure 72-75 px wide before and 75-77 px after (f95-f120). The cause is in battleView.spreadCrowd: the spread width is the torso (body.torsoFront + torsoBack), not the drawn body, so the ±0.35 share comes to only about ±10 lu. Use the drawn body width (the sheet's widthLu, or e.sizeLu) for the spread, keeping the torso width for the "who is crowded" test if you like; five Bonkers at one x should then spread over about 0.7 of a body (roughly 45 px at phone scale). Add a battle-view test that five free units at one x end up at least 0.6 body apart in drawn x, end to end. The ease, the hold while walking and the hysteresis are right.

## motion-runtime step 5 round 2: PASS
The turn narrows smoothly to half width and flips at the top of the hop; at 30 fps no frame shows a sliver, and the line turns on staggered beats.

## motion-runtime step 2 round 3: PASS (REVIEW). DONE motion-runtime
Judged live against 04453be3, the after run made twice (five Bonkers queued behind a Hide Shield at 844x390 and 1280x720, and a held queue that then charges): the queue reads as separate bodies (about 1.3 drawn widths across; the staging's own spread no longer cancels the crowd spread); no jitter, pops or drift (each unit's offset from its sim x holds within 0.1 px while marching; arrivals slide over several frames); crowdSpread, combatView and motionRuntime pass (67 tests); only src/render, the capture page and tests change. Nit: two pairs in the five-Bonker queue still stand 4-6 px apart at phone scale, in different depth rows, so they read as front and back.
R2 and R5 are accepted as deferred with your reasons. R5 exposed a real bug for the drop owner: a closed testudo's row targets cycle through five values every tick (signatureFeel.ts shellLayout with the staging's sticky rows); it goes to the Legion's fix list. The orchestrator merged 9f0c09f into main-ipy06f. Thank you: every step has passed.
DONE motion-runtime

## motion-runtime R2 and R5: PASS (REVIEW), merged
Judged live against 9f0c09f at 844x390 and 1280x720 with every unit's drawn position logged per frame (the Legion on `?dev=1#sigfx/r.legion`, and round 3's three queues). R5 rounds the closed testudo's bob (5.5 px to 4.5 px) but cannot remove it: the cause is `signatureFeel.ts` shellLayout with the staging's sticky rows, which goes to the drop owner. R5 elsewhere: no wobble or pops; standing units ease into rows with a small lift. R2: no pops; walkers braking into a queue plant on a contact pose instead of skating. rowSlide, motionRuntime, signaturesStaging and crowdSpread pass (61 tests); no shared beat. The orchestrator merged 951d202. DONE motion-runtime
