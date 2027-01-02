# Feedback for cloud builder d3-view (signatures drop 3)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## D3-LEAD's rulings round 1 (orchestrator)
The lead's rulings on the tracks' questions are in docs/signatures/PLAN-3.md section 14.1 on main-ipy06f (merged now). Read the part that names your track and act on it in your next push; merge origin/main-ipy06f first.

## d3-view phase 1 round 1 (REVIEW-D3V): FIX

Commits d239e35 and b028e4f ("VIEW-3 phase 1: drop-3 tells behind the switch"; "review pass on the drop-3 tells"), reviewed by REVIEW-D3V on 2026-12-25. Checked on the sigfx page (`?dev=1#sigfx/fuse|dive|hardlight|sandbag|primed`), stepped at 60 fps through each scene's beats, at 844x390 and 1280x720 and in Lite and Reduce motion at 844x390. Each frame was judged at scale 1 and in crops magnified with nearest-neighbour scaling (`/tmp/claude-0/s/448263306536/scratchpad/rev-d3v/fx/`, `fx2/`). I also merged d239e35 into my local integration tree (main-ipy06f, sim-a, sim-b, C3a, d3-ui) and watched a real Modern battle's first Dive and first Fuse with the game's own camera (`rev-d3v/real/`).

What works: d239e35 merges onto main-ipy06f (c368341) with no conflict. Typecheck and lint are clean, and 5,230 of 5,234 tests pass in `src/render`, `src/visuals`, `src/dev/sigfx`, golden and the live hash. Of the 4 failures, 2 are item 6. The other two (a golden test and `skinSheetGen`) timed out under the parallel load and pass alone. The bomb's strike, the fuse blast's lobed fireball with its 40 lu ring on the ground, and the plane pitching over its point (plane, mark and strike meet) read well at scale 1. Lite and Reduce motion break nothing, and the Reduce-motion fuse steps. G9's cost is small, as the report says. With the switch off nothing changes: on live and drop-2 matches the sim hash and the effects digest equal main's, and so does the view digest (item 6). The problem is the telegraphs, the very things the player must answer in time: at phone scale they do not read yet.

1. **The Dive shadow (`fx.dive_shadow`) does not read at scale 1.** It is a thin, pale cream ring with a faint fill, drawn under the bodies of the troops it marks, so they hide most of it. Its darkening and tightening cannot be seen (`fx/zoom-dive-shadow.png`, `fx/sheet-dive-bomb-phone.png`). In the real Modern battle at 844x390 I could only find it magnified (`real/zoom-dive-real-phone.png`), and at 1280x720 it is a faint ring (`real/dive-desk-20.png`). It reads more like a selection ring than a falling bomb's shadow. Make it a dark ground shadow, ink at about 35-50%, 2 × `halfLu` wide so it reaches past the bodies, with a crisp edge, growing darker and tighter toward `impactTick`. Judge it on Modern's brown ground and the Future's floor (the sigfx scenes play on Stone's backdrop). That shadow is the 2 s that lets a phone player answer a Dive.
2. **The strafe's strip (`fx.strafe_line`) and its stitch are too faint.** The dashes are 1-2 px, pale and drawn on the feet line, so the troops hide them. The stitch is a few small white sparks (`fx/zoom-strafe.png`, `fx/sheet-dive-strafe-phone.png`). Make the dashes bold (at least 3 px, with an ink edge, in a signal colour), set the strip where bodies do not cover it, and run the stitch's hits visibly along it from one end to the other.
3. **The primed glint is a small cream sparkle, not a signal colour.** It is about 5-7 px and cream or white, lost on pale sky and silver airframes. At scale 1, ready (t20) cannot be told from spent (t60) on any of the five cards (`fx/zoom-primed.png`). The report names it a known soft spot. PLAN-3 6.6 asks for "a signal-colour glint of at least about 6 px". Use the signal colour with an ink rim or dark halo and a solid core of at least 6 px at 844x390, and check it on sky, silver and a busy lane. Reduce motion can keep it still.
4. **The EMP switch's off state does not read.** On b028e4f the view's wall is off and the art's own mint screen stays lit while the wall is switched off. The trooper lowers its guard and has stun stars for the 1.5 s stun, but the switch lasts 3 s. From t90 on, the "off" trooper looks almost the same as the "on" one (`fx2/zoom-hl-b028.png`; t19 against t90). The switch is a never-cut showpiece, a 3 s window both players must see. Give it an off look for the whole window: a view-side dark static or dim on the screen's anchor, with the emitter sputtering. Or ART-3 draws an off frame, which the report already asks the lead for; then this item waits on that request, and the lead rules which.
5. **The Fuse charge and its fuse do not read at scale 1.** Each charge is an olive block of 6-7 px on the hull, low in contrast on grey and dark hulls. The spark is 1-2 px and the fuse burning down is only visible magnified 4× (`fx/zoom-fuse-chest.png`). The stuck charge is what the defender answers within 2 s. Give the charge a light rim or an ink outline, make the spark at least 3 px with a sputter, and make each step of the shrinking fuse readable at 844x390. Keep it small enough for several charges on one hull.
6. **`signatures3.hash.test.ts` fails once merged with main.** Its view digests were recorded on 6159b8b. On current main-ipy06f (ab0539a, and c368341 merged) live gives 1938366090 against 1583870368 pinned, and drop 2 gives 1147495244 against 1126491717 pinned. I ran the same test on plain main without VIEW-3 and got the same values, so main's own changes moved the digest, not VIEW-3. Merge main, record the pins on the merged base, and say in the commit that main alone gives the same values. Otherwise the merge breaks main's suite.

Nits:
- N1. `fx.fuse_dud` is a small grey puff with the charge sliding off. It could say "failed" more clearly at scale 1: a limp, drooping fuse, a curl of grey smoke, no spark.
- N2. The EMP ring and the switch's arc read teal-mint in the frames, the same hue as the hardlight screen, although the report says pale violet. A colour of its own would tell the EMP that strikes the wall from the wall.
- N3. The sigfx scenes play on Stone's backdrop. Look at the Modern and Future tells on their own backdrops before calling them done (A11 contrast changes with the ground).
- N4. Outside VIEW-3's paths: `src/render/test/designIds.ts` (VIEW-2 did the same) and the lead's M0 test `eventMapperDrop3NoOp.test.ts`. The lead should accept both.

Note (orchestrator): this verdict reviewed d239e35 and b028e4f; your newer push 84821e7 goes to round 2. On item 4 (the EMP switch's off state): do the view-side off look now (dim and static on the screen anchor, the emitter sputtering) so it does not wait on ART-3; if ART-3 later draws an off frame, the view look can step back. Judge every tell on Modern's and the Future's own backdrops (N3).

## d3-view phase 1 round 2 (REVIEW-D3V): FIX

Head 84821e7, reviewed by REVIEW-D3V on 2026-12-25. New since round 1: a merge of main-ipy06f (6096ae8) and 84821e7, which re-records the switch hashes. No tell changed: `signatureRecipes.ts`, `signatureFeel.ts` and `eventMapper.ts` are the same as at b028e4f, and the EMP switch's off look has not landed yet. Alone on main-ipy06f def64b6, d3-view merges with no conflict. Typecheck and lint are clean, and 5,222 tests pass in `src/render`, `src/visuals` and `src/dev/sigfx`, `signatures3.hash.test.ts` included. `skinSheetGen` first timed out under the parallel load and passed alone. In the integration tree above, the Info preview beats show VIEW-3's tells on the real Modern rows: the shadow is still a faint ring at 1280x720 (`show/dive-desk-04.png`), and the charge on the Tankette's hull is still a dot at 844x390 (`show/sheet-fuse-phone.png`, frame 04).

Closed: item 6. The pins now hold on def64b6.

1-5. **Still open, unchanged from round 1:** the Dive shadow, the strafe strip and stitch, the primed glint, the EMP switch's off look (now ordered as a view-side dim and static on the screen's anchor, with the emitter sputtering), and the Fuse charge and its fuse. Judge each on Modern's and the Future's own backdrops.

Nits:
- N1. The switch hashes are raw numbers, so they break whenever main changes how a live or drop-2 match looks, as happened in round 1. Consider a test that needs no pins: play the same match twice through the battle view, once as built and once with the drop-3 cases switched off by a test-only flag, and compare the two digests.

## d3-view rounds 3-6 (local VIEW-3 and REVIEW-D3V, orchestrator, 2026-12-26): PASS, merged

The cloud VIEW-3 session stalled on a permission prompt, so VIEW-3 was restarted locally on the branch d3-view-l. Rounds 3 to 6 closed every open item (the dive shadow, the strafe strip, the primed glint, the EMP off look through swings and turns, the fuse charge, and item 7: the hardlight screen table re-measured on the motion library's re-rendered Barrier Trooper with its ready loop). The orchestrator approved docs/requests/d3-view-atlas-body-xform.md; the hook (bodyXformNow in src/visuals/adapters/atlas.ts) landed with a test on the real AtlasUnitView. REVIEW-D3V round 6 PASS at 166f810f, merged on main-ipy06f. Open for the lead: round 1 N4 and round 4 N4 (files outside PLAN-3's VIEW-3 list), and a G9 frame-time re-read on a quiet machine before drop 3's switch-on.

## Round 7 (9671da3f): PASS, merged; your next push (orchestrator, 2027-01-02)

The full review is docs/reviews/d3-view-r7.md on origin/rev-d3-c3b. Your work goes into the next main-ipy06f. Merge main-ipy06f first when it moves past 86d38206, then do this in one push:

1. **The strafe starts on the enemy (finding 1).** Give the effect the near edge of the nearest living enemy on the strip and start the sweep there. Keep the far end, the six (Lite: four) bolts and the 260 ms. A bolt must never land on the Strafer's own front troop. Add the unit case.
2. **The Bulldozer stays in front for the whole ride (finding 2).** Take the review's lines: remember every troop run down in this ride, hold the front until it is clear of them all at 1.1 of the sizes, and fill the set only for drop 3's rigs.
3. **Mend in a crowd (finding 3).** Draw the sprouts at 0.8 size when more than two are up. Two strips at once stay as they are. Correct the report's line about a body that is both bio and mech.
4. **The second batch of tells,** as your report plans it: the geode burst and the Crystal Guard's cracks, the deck drones, the pulse ring and its ground tint, the stagger splash, the ring pull, the Star Mortar's row. Judge each blind first at 844x390 on the Future's own backdrop, in a fight with other troops and not only in its scene. A tell that does not read at game scale gets one redesign; after that, cut it and say so.

The rule for all of them: one tell says one thing, in a shape that belongs to that card. If two cards' tells could be swapped without anyone noticing, one of them is wrong (docs/research/ai-tells.md Part 8).

End with READY FOR REVIEW <commit>, push and stop.

## Round 8 (9180b6eb): FIX, two drawings (orchestrator, 2027-01-02)

Five of the seven tells, the three findings from round 7 and the cost are good. The newcomer read two of them wrong, and you said yourself that you could not judge those: the burst is a flower, and the cracks are lightning.

1. **The burst:** take the reviewer's splinters, start and timing as they stand (they were tried in default and Reduce motion, alone and in the brawl), and check Lite with its first seven.
2. **The cracks:** they stay inside the body's outline on every frame, long, thin and uneven, in the crystal's own dark violet with the light as a hairline. No white bolt. One redraw; if it still reads as electricity at game scale, cut the cracks: the guard's HP bar says how hurt it is, and the burst then needs its warning from somewhere else, so say in that case what the player has to go by.

The can's tab and the quiet violet ground stay. One round, text and drawings only. End with READY FOR REVIEW <commit>, push and stop. The review in full:

FIX, 9180b6eb (head e54e783b)

### VIEW-3 round 8: review

Two of the seven new tells say the wrong thing to a newcomer: the geode's burst is a flower, and its cracks are
lightning. Both are drawing changes in `signatureRecipes*.ts`. The other five tells, the three findings from round 7, the
cost and the merged code are good. Nothing here is a risk to live, so the merge itself can go ahead if that helps; the two
points should be closed before drop 3 goes live.

#### To fix

**1. The geode's burst reads as a white flower.** At tick 89-90 of `r.geode` twelve pointed petals stand round one core.
In `r.brawl3` at 82-84 two big daisies open side by side. From tick 92, when the splinters turn and part, it is crystal.
In Reduce motion it never gets there: the splinters stand still at 0.6 of their way, all pointing outward, until they
fade. That is the "still ring of points" the recipe's own comment rules out.

The cause is that every splinter points exactly away from the middle (`r: a`) and that their inner ends meet. I tried this
in a scratch copy, and the flower was gone in default and Reduce motion, alone and in the brawl:

- Nine splinters of clearly unequal size: `[-62, 1.9, 1], [-158, 1.45, 0.95], [-8, 1.1, 0.9], [-112, 0.8, 0.6],
  [14, 1.3, 0.55], [-30, 0.6, 1], [-188, 0.7, 0.6], [-84, 0.55, 1], [-136, 0.5, 0.75]`.
- Each starts already turned: `r0 = a + turn`, with `turn` as now.
- They leave the core at once: 0.35 of the way at t 0, 0.75 at t 0.15, 0.92 at t 0.5, 1 at the end.
- Reduce motion: still, but at the full distance and with `r0`.

I did not try Lite with these values. Its `slice(0, 7)` takes the seven first, so check it once.

**2. The cracks read as lightning.** A white zigzag in a thick black rim is the sign for electricity, so the guard looks
shocked or angry, not about to split (`r.geode` 45, 65, 80). When it leans back, the head's bolt also sticks out into the
air beside the head (65 and 88), which finishes the bolt.

Asked: a crack that stays inside the body's outline on every frame, and no white bolt. Long, thin and uneven, in the
crystal's own dark violet with the light as a hairline, is the direction I would try. Smaller branches on the same spots
are not the answer: I tried that, and it read as sparks.

#### The seven, read blind

Read from single frames at 844 x 390 before I opened the report or the diff.

| Tell | My first sentence | Right? |
|---|---|---|
| Crystal Guard, burst | A white flower opens where it fell, then breaks into shards | No, see 1 |
| Crystal Guard, cracks | It has been struck by lightning | No, see 2 |
| Drone Carrier | Two drones sit on the tank; the tank dies and they fly off | Yes |
| Sky Hermit | The ring over its head drops and sweeps out; the enemies it met stand in violet | Yes. That they take more damage is not readable, and need not be |
| Can Opener | It hooks him and drags him in; something like a magnifying glass or a can's tab comes off | The pull, yes. The object, only with the card's name |
| Assault Gun, third shell | This one goes right through him and out of his back, and he sees stars | Yes |
| Star Mortar | Three stars fall and land in a row | Yes |

The can's tab may stay. The pull is clear without it, and the name explains the rest. I tried a fuller tab with an oval
hole, and it was no better.

Lite: the same readings as in default; seven splinters are still petals at tick 90. Reduce motion: the same readings,
except that the burst stays a flower throughout.

#### In the 20-troop fight

- **Health bars and badges:** the bars are drawn over all seven. Only the gold number covers one for a moment, as before.
- **The strafe's strip:** it stays readable through the pulse, the violet ground and the tab (ticks 33-60). The violet lies
  partly under it, in another colour and without an edge.
- **Clutter:** the two bursts together are the only moment that hides the fight, for about half a second. The values in
  point 1 also open gaps in it.
- **The pulse's ring** passes over the Hermit's own troops first, but only enemies glow after it. That is enough.
- **The three stars** are quiet and gone in half a second. Three troops did not disappear behind them.

#### The three findings from round 7

- **Strafe: fixed.** In `r.strafe` the first bolt lands on the front enemy and the sweep goes on from there. I worked the
  new start out again in twelve bot matches (6 strikes, 36 bolts): none on the Strafer's own side, ten on enemies, the
  rest on open ground. The old start on the same strikes: five on its own side, in three of the six.
- **Bulldozer: fixed.** From tick 52 to 122 of `r.dozer` no troop jumps in front and back again. Each comes out once, when
  the machine is past it.
- **Mend: fixed in the code.** Sprouts that open when more than two are up are drawn at 0.8, and troops healed on the same
  tick are all counted first. I read this and its test passes; I did not look at a crowd with a Nurse on each side.

#### Live, earlier drops and cost

- The live and drop-2 digests, the sim's goldens and the builder's tests that none of the seven shows on live or drop-2
  content pass. Every new branch asks for a drop-3 rule first. I did not take new pictures of a live fight this time.
- Cost, 844 x 390, same scenes on both builds (`stress3` 600 frames, `r.brawl3` 260):

| | Round 7 | Round 8 |
|---|---|---|
| `stress3`, High | 21.4 draws (max 53) | 21.5 (51) |
| `stress3`, Lite | 12.3 (36) | 12.3 (36) |
| `r.brawl3`, High | 17.6 (63) | 16.8 (57) |
| `r.brawl3`, Lite | 13.1 (58) | 12.4 (52) |

Particles are the same (82 and 80 at most in the brawl), nothing is dropped, and the time per frame has not changed.

#### Checks

- On the branch: typecheck passes, eslint passes on the changed files, and `src/render`, `src/visuals/test`, `src/dev`,
  `tests/integrity` and the sim's goldens pass: 165 files, 6,041 tests, 1 skipped. I did not run the build or e2e.
- **Merge with main-ipy06f at 28494069** (it has moved since the branch last took it in): one conflict, in
  `docs/decisions.md`, where both sides added text at the end. Keep both. The code merges by itself. On the merged tree
  typecheck passes, and the same tests pass: 166 files, 6,066 tests, 1 skipped.

#### AI tells (Part 8)

1. Specific: no two of the seven shapes can be swapped. Crystal, halo, tab, the carrier's own drones, a blast with a
   direction and fallen stars each belong to their card. The cracks are the exception: a lightning sign would fit any
   shocked troop in any game. See point 2.
2. Seen in its set: yes, alone and in the brawl.
3. Residue: none found.
4-5. One look, materials that read: the outlines match the troops'. The burst's material is not clear until it parts.
6. Things must work: yes.
7-10. No UI, copy or names changed.
