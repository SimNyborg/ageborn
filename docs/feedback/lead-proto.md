# REVIEW-3 feedback for cloud builder lead-proto (item 28)

Read-only for the builder. Sections are added newest last. Answer every FIX section before your next phase.

## lead-proto phase 1 round 1: FIX
1. Strike does nothing for a led troop whose attack 0 is a splash shot. Measured with a led atlatl_thrower and Strike armed: the strike swing starts (attackStarted.strike), Strike is spent and the 6 s reload starts. But the shot hits for the same damage as an unstruck one, with no stagger and no `struck` event. The cause is in src/sim/systems/projectiles.ts, collectProjectileImpact. Its splash/line/gateZone branch sets targetId to NO_TARGET and copies neither strikeBp nor shove; only the homing branch copies them. 20 ground troop cards in the real content are hit by this: atlatl_thrower, cretan_archer, yeoman_archer, mangonel_cart, grenadier, bronze_cannon, dragoon, coehorn_crew, rocket_cart, land_dreadnought, bomb_bowler, trench_mortar, armoured_train, behemoth_tank, rifle_grenadier, assault_gun, mortar_team, arc_lobber, nova_thrower and star_mortar. Three of them are Legendaries, and the P0's lead_kite row leads shooters. Fix: in the splash branch, carry the projectile's strikeBp and the stagger (shove true, knockback 0) onto the impact. The primary that the splash resolves (the enemy nearest the impact, A2.6; i === 0 in impacts.ts) then takes ×1.5, the stagger and one `struck`; the other splash targets get nothing extra. Add a test on the real content: a led atlatl_thrower's strike hits its primary for ×1.5 and staggers it, and exactly one `struck` is emitted.
2. Several design rules (6.16) have no test yet. Add these to src/sim/test/lead.test.ts:
   (a) A led front-rank troop walked ahead is never the ranks' melee front: a ranked shooter keeps its place behind the unled front.
   (b) The Field-pad front ignores a led troop: padDenyReason gives the same answer when the led troop is the second frontmost.
   (c) The formation pass skips a led troop: a member that gets led loses its formation and its bonus at once, and bridges no link between two others.
   (d) A strike swing cancelled by a stun, by a knockback and by a pad press loses the strike, and the reload stays spent.
   (e) The reload belongs to the side: strike, switch to another troop, then leadStrike is rejected with strikeReloading.
   (f) The strike waits while the target is a fort: armed stays true and no attackStarted.strike is emitted.
   (g) A stunned led troop with direction 1 does not move.
   (h) A strike on a real charge swing, a Momentum troop's run-up played in the full sim (not only through unitDamage), uses the larger multiplier, never both.
   (i) Momentum builds from a led troop's forward moves and empties when it backs.
   (j) In src/sim/test/invariants.test.ts, the fast-check invariants: at most one led troop per side, the ring always within [0, max], never a led flier, fort or levy.
3. Two comments say that with the switch off "every lead command is rejected (leadLocked)": the header of src/sim/lead.ts and the MatchConfig.lead doc in src/contracts/sim.ts. Only `lead` returns leadLocked; leadMove, leadStrike and leadEnd return notLeading, as in design 6.3's table and the branch's own test. Correct both comments.
Ahead of the HUD step (not part of this FIX):
- The power band the player sees comes from src/render/battleView.ts previewUnits through previewFront in src/render/powerPreview.ts. It must skip the led troop as the sim does.
- A backing led troop must not play the Fall back turn.

## lead-proto phase 2 round 1: FIX
1. The bot's power front counts its own led troop, but the sim's does not. In src/ai/view.ts (about line 391), the `own` list behind powerFront and powerFront2 has no led flag, while the sim's powerFront in src/sim/systems/powers.ts skips the led troop. The push play walks a Heavy to the contact, so the led troop is often one of the two frontmost. Then the bot scores and aims powers (reachBand in src/ai/scoring.ts and the aim band in src/ai/brain.ts) and judges Suppress against a band the sim does not use, so its aims get clamped or rejected. Fix: in that `own` list, set led: true on the unit whose id is obs.me.lead?.led?.id. Add a test with a synthetic observation where the led troop is frontmost, showing the view's powerFront equals the sim's.
2. The reaction time is not seeded. In src/ai/lead.ts, a command is due at now + params.reactTicks, a fixed delay per tier. Design 6.8 asks for "the snapshot delay plus a seeded reaction", and the report says it is seeded; a constant latency is a machine tell. Fix: draw the delay from the lead RNG stream, for example reactTicks plus a seeded 0 to reactTicks/2 ticks, never below reactTicks. Also correct the report: the hold jitter is 0-100 ms (randInt over 3 ticks, as the design says), not 0-150 ms.
3. The plays are not tested. The tests only show that some lead happens at tiers 2, 4, 7 and 10. Add scripted scenarios (synthetic observations fed to LeadDriver.step) that prove each play:
   (a) Save: a troop worth 150 or more, at 30% HP or less, in contact, with an ally behind it, is led, walks back until clear, stands and later rejoins.
   (b) Strike: a troop in contact with a foe worth 150 or more, or a charging foe, is led, strikes and rejoins after the swing.
   (c) Push: while Charging, the best Heavy behind the front walks to the contact.
   (d) Dodge: a troop worth 150 or more inside a reachable enemy telegraph walks out by the near edge and rejoins after the impact.
   (e) Tiers 0-II play only the first try.
   (f) No lead command goes out earlier than reactTicks after the observation that called for it.
4. The dodge estimate in src/ai/lead.ts hard-codes backing at 70% (`* 7000`) and defines its own TICK_MS. If the backBp lever moves (design 6.18: 70 to 60%), the bot will misjudge every dodge. Fix: add backBp to ObservedLead; it is a public rule, so src/sim/observe.ts can fill it from ctx.lead. Use it in the dodge estimate, and import TICK_MS from @/core.
5. The save play's doc comment says it walks back until no enemy is within 80 lu (the design's number), but the code uses 120 lu. The design's other save condition (an own healer within 200 lu, or turret cover) was dropped without a note. Fix: make the code use 80 lu, or change the comment to match the code, and list the dropped condition among the report's cuts.

## lead-proto phase 3 round 1: FIX
The step goes well beyond the design's P0 scope ("dev only: keys and a plain pad"), and what is built is clean: the switch `?dev=1&lead=1` (the tutorial format never allows leading); the tray swap keeps its widths (scrollWidth equals clientWidth, 844, on a phone with notch insets 47/47/21); touch targets pad 48×48, Rejoin about 45×55, Strike about 85 px; a 180 ms cross-fade on the swap; the camera follows the led troop; the plume, the ring and the strike feel go through feel.config.json; deny reasons are wired to i18n strings; 29 files and 285 tests pass; eslint is clean.
1. The power-aim band the player sees still counts the led troop. In src/render/battleView.ts, `previewUnits()` (about line 1486) builds the list behind `previewFront` (src/render/powerPreview.ts) with no led flag. The sim's `powerFront` skips the led troop (`FrontCandidate.led`). The front is the second frontmost troop (frontRank 1), so whenever the led troop is one of the two frontmost, the band drawn while aiming differs from the band the sim checks. Fix: pass `led: true` for the unit whose id is `this.sim.state.sides[this.mySide].lead?.id`, and add a render test in which the led troop is the frontmost and the preview front equals the sim's `powerFront`.
2. A led troop walking back turns round after 0.7 s (src/visuals/adapters/atlas.ts `updateRetreat`, RETREAT_TURN_MS 700); nothing tells the unit view the troop is led, so holding ◀ reads as fleeing. Design 6.11 says a led troop never turns round. Fix (preferred): battleView marks the led unit's view (for example `setLed(true)`) and the retreat turn is skipped while led; or record the cut in the report's decisions.
3. The bar hint covers what it describes. The first time the player leads, "Hold the arrows to walk. Strike for a heavy blow that spoils their swing." appears at once in the shared caption bubble across the middle of the lane, and at 844×390 it covers the led troop's plume and the top of the troop during the take. Fix: show the bar hint after the take has played (about 600-800 ms after `leadStarted`, under the same once-per-player count), or place it so it does not cover the led troop; check it in a capture at 844×390.
Not built, fine for P0 (P2 scope): the pointer-down preview ring, the desktop hover outline, the Evolve glyph on Rejoin, the off-screen badge, HP bars always on.

## lead-proto phase 1 round 2: PASS
## lead-proto phase 2 round 2: PASS
Judged on 0a79c89: vitest 170/170 in 11 files (sim lead 29, invariants with the new fast-check lead invariant, AI lead 14, golden, replay, determinism, layers, powerPreview, atlasMotion, tools lead, signatures.momentum); eslint clean; switch off, the same 18 bot-vs-bot matches are identical to base ac61a6f. Every round 1 item of phases 1 and 2 is answered.

## lead-proto phase 3 round 2: FIX
1. Still open from round 1, item 3 (items 1 and 2 are fixed, both with tests): the first-lead bar hint covers the led troop's plume and the top of the troop during the take at 844×390. Fix: show it after the take (about 600-800 ms after `leadStarted`, same once-per-player count), or place it clear of the led troop; check it in a capture at 844×390.

## lead-proto phase 4 round 1: PASS
The reading is sound and honest: bots and lead habits read only side-relative `p`, seeds and streams are swapped in the mirror, `lead.value` is read head to head, and the verdict is "no-go at today's tuning" with the owner's hands still open. The charger exploit (backing off re-arms the first hit) and the gunpowder duel (the fourth man past the three-wide front) are found and explained, and the cheap fixes named without being applied, as the design asks before P1.
Note for the next measurement (no action now): the Standard mirror's first-mover share with leading on read 56.0% and 51.8% (pooled 53.9%, [50.5, 57.4]) against 48.6% with leading off. Before P1, run the tier VII mirror with leading at 2,000 matches per format (on and off, same seeds).
Orchestrator: after phase 3's last item, the prototype waits for the owner's hands-on feel check before P1.

## lead-proto phase 3 round 3: PASS (REVIEW-3)
The bar and foe hints now wait 700 ms after `leadStarted` (`LEAD_HINT_AFTER_TAKE_TICKS`, the same once-per-player count), so the plume's drop and the ring's ripple play first; the 844×390 captures show no bubble at 350 ms and the bubble above the plume at 1,050 ms. Only src/app/leadSwitch.ts and its test change; 5/5 pass; eslint clean. To watch at the owner check, not a fix: the bubble's place is unchanged, so with a tall led troop or a closer zoom the plume can still sit under the bubble once it appears.

The prototype (phases 1-4) is complete. It now waits for the owner's hands-on feel check before P1; the orchestrator merges it behind its dev switch so the owner can try it. Thank you.

DONE lead-proto
