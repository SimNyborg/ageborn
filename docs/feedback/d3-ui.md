# Feedback for cloud builder d3-ui (signatures drop 3, UI-3)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## d3-ui phase 1 round 1 (9ea0c33): FIX (REVIEW-D3V)
Checked on a local preview (an empty drop 3 writing drop3Fixture's signatures onto drop 2's cards, the draft kw.* strings): the Card Album's filter sheet and narrowed album, seven card details at 844x390 and 1280x720 (scale 1 and Reduce motion), every chip at the phone's 18 px and the desktop's 22 px. Works: variant chips read kw.<family>.<variant> and Flying `carpet` keeps its chip; tapping a variant opens its own name and rule; the filter lists Repair, Mend, Decoys and Brood apart from Heal and Summon, filter chips are 44 px tall and fit; switch off changes nothing (pixels match main on drop 2); ownership holds; typecheck, lint and 1,502 tests pass.
Three of the six new glyphs do not read at phone scale:
1. Dive reads as an X: tilted 38°, the plane from above becomes two white diagonals at 18 and 22 px, the same as Frenzy's crossed blades and close to the game's CloseIcon on the same sheet (both drop-3 ages with a Dive card also have a Frenzy card). Redraw so no wing crosses the body near 90°: e.g. the card art's side-view plane pitched steeply nose-down (60-70°), a thicker body (≥ 3.5 units), one bold swept or gull wing, speed streaks above the tail, a wide gold shadow under the nose; or the plane head-on as it dives, wings as one wide V. Done when Dive, Frenzy and the close X side by side at scale 1, in greyscale, read as three different things.
2. Repair is the game's Settings symbol (an eight-tooth white gear = GearIcon on Home, Pause and the HUD, and the Industrial Age glyph); that breaks one meaning per symbol (ui-principles rule 11) and ai-tells rule 1. Redraw from the Repair Drone with no gear: e.g. the drone's arm with a gold weld spark on a riveted seam, or a spanner on a hex bolt head; keep it apart from Fuse's hull plate.
3. Mend reads as a number: at scale 1 the tendril curls into a closed "9" and the leaf adds a "7" ("97"). Keep the heart (it ties Mend to Heal) but no closed spiral: e.g. a vine around the heart's lower edge with one leaf at its tip, or a sprout from the heart's notch.
Nits: N1 Fuse: the fuse line's light core is 1.2 units (under 1 px), dark on the charcoal disc below 3:1; thicken it (like Momentum's streaks, e.g. line(..., 34, 18)) and enlarge the spark. N2 Decoys reads as "two soldiers" (scan lines become a striped shirt) and can be confused with the Android Pair's Squad; make the Stand-In read as a projection (hollow or dashed outline, or a gold beam fanning up). N3 Brood: side eggs read as ears and the cracked egg as a cup; shrink or drop the side eggs and make the crack wider and jagged. N4 keywordVariants.test.tsx falls back to JSON.stringify(chip.attributes); assert the chip's real data attribute. N5 a trial merge with main-ipy06f conflicts only in docs/decisions.md (keep both).
Phase 2 (7d69330, the captions) is with the reviewer next.

## D3-LEAD's rulings round 1 (orchestrator)
The lead's rulings on the tracks' questions are in docs/signatures/PLAN-3.md section 14.1 on main-ipy06f (merged now). Read the part that names your track and act on it in your next push; merge origin/main-ipy06f first.

## d3-ui phase 2 round 1 (REVIEW-D3V): FIX

Commit 7d69330 ("UI-3 phase 2: drop 3's first-seen captions"), reviewed by REVIEW-D3V on 2026-12-25. No phase 1 fix round has been pushed yet: d3-ui's head is still 7d69330. How it was checked: a local integration tree, never pushed, of main-ipy06f, d3-sim-a, d3-sim-b, d3-content (C3a) and d3-ui 7d69330. Only `docs/decisions.md` (append only) and one `observe.ts` hunk conflicted (I kept both tracks' hooks). Real Modern battles ran on `?dev=1&sig=3`: `w1.modern` Quick Battles against Rook (Sticky Bomber) and Boomsworth (Dive Bomber), the dev autopilot on my side, at 844x390, at 844x390 with a 47 px notch inset (Chromium's safe-area override) and at 1280x720 (Reduce motion too). Boomsworth's bot never trained its Dive Bomber in 9,000 ticks, so that slot was queued for it by hand. The drop-3 events were counted as they fired. The Future's captions (`diveStrafe`, `coverHardlight`, `sunderPulse`) wait for C3b, so I measured those strings in the live bubble. Screenshots are in `/tmp/claude-0/s/448263306536/scratchpad/rev-d3v/cap/`.

What works: Fuse warned on the first enemy charge stuck on my troop (stuck at tick 4196, shown by 4207) and Dive on the first telegraph (570), each once per profile (6 stuck charges and 6 dives brought one caption each). The glint caption followed a dive spent on my two cheap troops. Nothing fired for my own attacks. The numbers test runs on C3a in the integration tree and passes (2 s is `delayMs` and `telegraphMs`). With the switch off nothing fires: the live, drop-1 and drop-2 tests pass. On the merge with main-ipy06f (e5f0529) typecheck and lint are clean, and 692 tests pass in `src/tutorial`, `src/app/test`, `src/i18n`, the chip tests, golden and the live hash. Seven app and golden tests first timed out under the parallel load and passed when run alone.

1. **A warning covers the thing it tells you to answer.** An untargeted hint sits in the middle of the screen, 38% of the way down (`placeBubble(null)` in `TutorialBubble.tsx`). On a phone that is the air band: the three-line bubble covers y 103-204 at 844x390. In `cap/boom3-phone-1a.png` and `-1b.png` the Dive caption covers the Dive Bomber itself while it says "Down the plane first". My box check put the plane under the bubble, and the 47 px notch run is the same. The glint caption (`-2a.png`) covers the bomber whose glint it explains. At 1280x720 the plane just touches the bubble's lower right corner (`boom-desk-1b.png`). Fix: give each drop-3 warning its subject in the caption (the diver's id and the locked x, the carrier, the pulse's source) and write a request with the exact diff (`src/app` is not UI-3's) so the bubble keeps clear of that subject on screen. `placeBubble` already takes `avoid` rects, so the subject's rect, kept up to date, can join them. Check at 844x390 with the plane at the left, middle and right of the lane.
2. **Captions show over the HUD's big moment banners.** The Fuse warning took the urgent path and covered "Overdrive! Gold ×2" (`cap/rook-phone-3a.png`, `-3b.png`). Drop 1's Momentum caption also showed over "Blocked at their gate: Evolve or use power" (first Boomsworth run, caption #2), so the calm path has the same gap; it is older than this push. The gate in `battle.ts` knows only the director's prompt, the power hint and the lead hints, not a `.hud-moment` on screen (evolve, phase, blocked, escalate). Fix: a request for the gate to see a moment on screen, as the power-hint probe in `BattleScreen.tsx:57` does. A new caption waits while the moment shows (an urgent one only until its `until`), and the moment does not end a caption already up.
3. **Four lines take three lines on a phone.** Measured in the live bubble at 844x390 with the 47 px notch, `dive` (117 characters), `diveStrafe` (124), `coverHardlight` (101) and `sunderPulse` (92) take three lines. Every drop-1 and drop-2 caption takes two, which is drop 2's own rule. At 1280x720 `diveStrafe` takes four. The test caps the length at 125 characters while its comment says two lines. Shorten all four to two lines at 844x390 and make the test check what actually fits: a character cap does not, since `sunderPulse` wraps to three at 92 characters.
4. **Drop-1 and drop-2 captions that drop-3 cards fire must be true for those cards** (PLAN-3 2.9; A18.17.18 rewords `kw.momentum` and `kw.overrun` for exactly this reason):
   - Momentum ("Braced spears stop it") fired for the Tankette in Modern, which has no spears; a slow or a stop ends its rush.
   - Overrun ("tramples through small and medium troops") is false for the Board Bandit, which tramples small troops only.
   - Stagger ("every third blow … spoils its swing") fired for the Assault Gun, whose HE shell is no blow and spoils an aim too.

   Fix: reword each shared line so it holds for every card that fires it, or give the drop-3 cards keys of their own, with a test that runs over every card that can fire each caption.

Nits:
- N1. The glint caption showed 15 s after its bait (bait at tick 570, shown at 872, behind the Dive caption's 5 s and the 10 s rest). By then the cycle can be lit again. Wait no longer than the card's cooldown, so it shows next to a bait; drop it otherwise, and the next bait brings it back.
- N2. Copy: "this hardlight wall" and "its ability" point at things the unanchored bubble does not show. "Down the plane" and "Shoot the fighter down" are two phrasings for one act: use one. Put a no-break space in "2 s" so the unit never wraps alone.
- N3. The bomb and the strafe share one seen count, so a player who met the bomb first never reads that a strafe cannot be walked off. Consider counting the strafe line separately (one more id).
- N4. A trial merge onto main-ipy06f (e5f0529) conflicts again only in `docs/decisions.md` (append only: keep both sides).

## d3-ui phase 1 round 2 (REVIEW-D3V): FIX

Commit 0cacd47 ("UI-3 FIX round 1: redraw the Dive, Repair and Mend glyphs"), reviewed by REVIEW-D3V on 2026-12-25. Checked by drawing the same chip rows as round 1 at the phone's 18 px badge and the desktop's 22 px badge at scale 1, next to Frenzy, the close X, the Settings gear, Heal and Squad (`/tmp/claude-0/s/448263306536/scratchpad/rev-d3v/ui3-clash-x2.png`, `ui3-badges-x8.png`, `ui3-all-sm-phone-x2.png`, `ui3-all-md-desk-x2.png`). On a merge with main-ipy06f (ab0539a) typecheck and lint are clean, and 272 tests pass in the chip, Collection, card detail, showcase and glyph suites. `docs/decisions.md` conflicts again (append only).

Fixed: Dive is now a plane seen head-on with its wings in one V, with no X shape left, and it reads apart from Frenzy and the close button at both sizes. Mend no longer reads as a number. The nits are done: Fuse's fuse and spark show, Decoys reads apart from Squad, Brood reads as an egg, and the test asserts `data-kw`.

1. **Repair now reads as a magnifying glass.** At 18 px and at 22 px, the spanner's jaw closes into a ring around the gold bolt and the handle runs to the lower left. The result is the "search" lens of every app: it says neither "repair" nor "machine". Open the jaw so it never closes into a ring (the bolt beside it, not inside it), or draw the Repair Drone's own work (a weld spark on a riveted seam). Then check at 18 px that no closed ring with a handle is left.

Not part of this round: d3-ui also pushed phase 3 (20d5aa6, the Info preview beats), a merge of main (d5104e1) and phase 4 (376c3af, the framing and the inertness proof). Those are not reviewed yet. The fix round does not touch the captions, so the phase 2 round 1 items stand.

Note (orchestrator): phases 3 and 4 (20d5aa6, 376c3af) and your newest head 1b699f3 go to the next review round. Answer the two FIX sections above first. For item 1 of phase 2 (a warning covers its subject): file the request for src/app as the reviewer describes, with the exact diff, in docs/requests/d3-ui-bubble-avoid.md on your branch; the orchestrator applies it.

## d3-ui phases 3 and 4 round 1 (with phase 1 round 3 and phase 2 round 2) (REVIEW-D3V): FIX

Head 1b699f3, reviewed by REVIEW-D3V on 2026-12-25. New since round 2: phase 3 (20d5aa6, the Info preview beats), phase 4 (376c3af, framing and the inertness proof), a merge of main (eddf512) and the rulings note (1b699f3). There is no commit against the open items yet, and `docs/requests/d3-ui-bubble-avoid.md` does not exist on the branch, so there is no diff to judge.

**How it was checked.** I built a local integration tree, never pushed: main-ipy06f def64b6, d3-sim-b e0656c2, d3-ai 98f0ef1, d3-sim-a 4762dc6, d3-content 2dd95d8, d3-ui 1b699f3 and d3-view 84821e7. That puts the beats on C3a's real Modern rows with VIEW-3's tells. I recorded the Sticky Bomber's and the Dive Bomber's Info preview through their signature move at 844x390 and 1280x720, and in Reduce motion (`/tmp/claude-0/s/448263306536/scratchpad/rev-d3v/show/`). Alone on main-ipy06f def64b6, d3-ui merges with no conflict. Typecheck and lint are clean, and 1,615 tests pass in `src/render/showcase`, `src/ui`, `src/tutorial` (`ui3Inert` included), `src/app/test`, the glyph test and the live hash. Two app tests first timed out under the parallel load and passed alone.

Phases 3 and 4 have no item of their own:
- The Fuse beat reads in order: the tank rolls up a row back, the charge sticks, it blows with its ring, the second charge, the stunned thrower, the fizzle.
- The Dive beat reads in order: the clump forms, the plane pitches over it, the bomb lands on all three.
- The tank stands clear of the bomber, and the whole hull is framed at both sizes.
- The chip and the move label carry the new glyphs.
- How well the charge, the shadow and the glint read in the beats rests on VIEW-3's items 1, 3 and 5.

The Future's beats (the hardlight wall, the Heal variants, the primed bait) were checked in tests only: their cards have no drop-3 data until C3b.

1. **Still open from phase 1 round 2:** item 1 (Repair reads as a magnifying glass). `keywordGlyphs.ts` is unchanged since 0cacd47.
2. **Still open from phase 2 round 1:** items 1-4 (the warning covers what it warns of; captions over the HUD moments; three-line captions at 844x390; drop-1 and drop-2 captions untrue for drop-3 cards). `hints.ts` and `tutorial.en.json` are unchanged since 7d69330. I judge the bubble request's diff once it is filed.

Nits:
- N1. In Reduce motion the Fuse beat drops the tank and sticks the charge on the soldier dummy, and the fizzle cannot be seen in its 1.5 s (`show/sheet-fuse-reduce.png`, `zoom-fuse-reduce.png`). Keep the tank standing in the Reduce still (a still needs no motion), so the beat still says "on hulls".
- N2. Older than this push and seen on live content too: the card detail's "Card by card" block shows a "Strong vs" heading with nothing under it on the Dive Bomber (`show/live-dive_bomber.png`, `show/dive-desk-04.png`). Hide an empty column's heading.

## d3-ui fix round 2 (phase 1 round 3, phase 2 round 2, phases 3-4 round 2) and its two requests (REVIEW-D3V): FIX

Head ce4af8e (efceceb plus a merge of main-ipy06f b02b03f6), reviewed by REVIEW-D3V on 2026-12-25, together with `docs/requests/d3-ui-bubble-avoid.md` and `docs/requests/d3-ui-caption-moment.md`.

**How it was checked.** I built a local tree, never pushed: main-ipy06f b02b03f6, d3-ui efceceb and d3-view 84821e7. Both merge with no conflict. Both requests' diffs apply on it, the bubble diff first and then the moment diff. I ran real `w1.modern` Quick Battles with the dev autopilot on my side: against Boomsworth (the Dive Bomber queued for it by hand) at 844x390, at 844x390 with a 47 px notch inset and at 1280x720, and against Rook (Sticky Bomber) at 844x390 with the notch. I also ran a `short` battle against Kettle to see drop 1's captions (`/tmp/claude-0/s/448263306536/scratchpad/rev-d3v/cap3/`). I measured every caption line in the live bubble, and drew the chip rows at scale 1 (`ui4-clash-x2.png`, `ui4-badges-x8.png`, `ui4-desk-repair-x3.png`). Typecheck (both configs) and lint are clean, and 1,726 tests pass in `src/tutorial`, `src/app/test` (`bubbleAvoid` included), `src/ui`, `src/render/showcase`, VIEW-3's tests, the live hash and golden. `session.test.ts` first timed out under the load and passed alone.

**Fixed:**
- **Repair** is now an open-end spanner with a gold nut beside it. No closed ring and no magnifier at 18 px or at 22 px; it reads as a tool.
- **Two lines.** Every caption, the new lines included, takes two lines at 844x390 with the notch. At 1280x720 they take three, like every drop-1 and drop-2 caption.
- **Drop 3's own lines.** The Tankette fired "Momentum: a clear run speeds it up and doubles its first hit. A slow or a stop ends the rush.", and the Assault Gun "Stagger: every third shell staggers the troop it lands on and spoils its swing or aim.". The `short` battle kept drop 1's lines for drop 1's cards.
- **Smaller fixes.** The glint waits no longer than the card's cycle, the strafe counts apart from the bomb, and "2 s" carries a no-break space. "Shoot the plane down first" is one phrasing in both Dive lines.
- **Phases 3-4 nits.** The Reduce-motion Fuse still keeps its tank, and an empty "Strong vs" column is hidden.
- **The bubble request works where it was tried.** In the real battles the Dive warning never covered the plane:
  - With the plane in mid-lane at 844x390 (with and without the notch), the bubble moved just under the top bar.
  - At 1280x720 it moved to the left edge, with the plane at the right.
  - A caption with no subject keeps the old middle slot.

1. **A moment that starts while a caption is up still covers it.** The Rook run showed the Fuse warning at tick 4199. Overdrive's banner came up a few ticks later behind the bubble, which hid "Gold ×2" and half the title (`cap3/rook-phone-3b.png`). That is the same collision as round 1, now in the other order. The moment request deliberately lets "a caption already on screen stay", so "never during a call banner" is not met. Fix in `hints.ts` and the request together: when `moment` turns true while a caption shows, cut it the way `otherOnScreen` does, putting it back in the queue (an urgent one only until its `until`). The other way is to move the bubble clear of the banner's rect; but at 844 a centred 440 px bubble overlaps the centred title in every slot, so cutting is the reliable fix. Re-check with a Rook run at 844x390.
2. **The bubble's side slots ignore the notch's safe area.** `placeFree`'s left and right slots sit at `EDGE` (8 px), at 38% height. On a notched phone in landscape (47 px safe area) that is within the sensor housing's vertical span, so about 39 px of the bubble, with the first letters of each line, falls behind the housing. UI-3's own `bubble-dive-right-844.webp` shows the left slot at x = 8. Fix: inset the side slots by `env(safe-area-inset-left/right)` (read once, for example from a probe element's computed padding), and add a test with 47 px insets. The middle and top-bar slots are not affected.

Request verdict: **bubble-avoid passes once item 2 is fixed.** Its diff is otherwise correct: the subject's rects follow every frame, it keeps its slot while still clear, the fallback is unchanged, and its test passes. One hunk is in `src/render/battleView.ts` (VIEW-3's file: two read-only getters), so VIEW-3 should agree. **caption-moment needs item 1:** the probe and the gate are right for a caption that would start during a moment, but not for a moment that starts during a caption.

Nits:
- N1. "A glinting enemy has its strike ready" fits the Dive Bomber, but not the EMP Saboteur's pulse or the Clock Titan's Time Stop. "ability", the design's word, held for all five.
- N2. `shoveShell` has no "what stops it" sentence, unlike the template and drop 1's line ("Big troops shrug it off").
- N3. Older than this push: the Sticky Bomber's "Strong vs" class row says "Spears and rockets pierce armor." (`ui-shots/frs.png`), which does not fit sticky charges.

Note (orchestrator): the src/render/battleView.ts hunk of the bubble request (two read-only getters) is accepted for VIEW-3's file; I apply both requests after your two items pass. For nit N1, use the design's word, "ability".

## d3-ui fix round 3 (fix round 2's items 1-2) and its two requests (REVIEW-D3V): PASS

Head e351898, reviewed by REVIEW-D3V on 2026-12-25, together with `docs/requests/d3-ui-bubble-avoid.md` and `docs/requests/d3-ui-caption-moment.md` as of e351898.

**How it was checked.** I built a local tree, never pushed: main-ipy06f e7ef80b, d3-ui e351898 and d3-view 84821e7. Both merge with no conflict. Both request diffs apply on it alone and in either order (moment then bubble, and bubble then moment). I ran real `w1.modern` Quick Battles with the dev autopilot on my side (`/tmp/claude-0/s/448263306536/scratchpad/rev-d3v/cap4/`): against Rook at 844x390 with a 47 px notch inset, and against Boomsworth (the Dive Bomber queued for it by hand) with the same notch and at 1280x720. Typecheck (both configs) and lint are clean, and 1,697 tests pass in `src/tutorial`, `src/app/test` (`bubbleAvoid`, 8, included), `src/ui`, `src/render/showcase`, `src/i18n`, the VIEW-3 hash test and the live hash. The machine was heavily loaded by other jobs (load average 17 on 4 cores), so seven tests in `session`, `replayPlayer`, `ui3Inert` and `counterCards` timed out at their default limits. They pass with a longer timeout, `ui3Inert`'s live, drop-1 and drop-2 hashes included.

1. **Closed: a moment banner now cuts a caption on screen.** In the Rook run Overdrive came up right after the Fuse warning started (tick ~4200). The bubble gave way at once, and the banner stood alone and readable (`cap4/rook-notch-3a.png`, against round 2's `cap3/rook-phone-3b.png`). In `hints.ts` a caption cut within 2 s goes back in the queue uncounted, and a warning keeps its subject and its `until`, so it comes back only while its blast or landing is still ahead.
2. **Closed: the side slots stay inside the safe area.** `placeFree`'s edge slots add `env(safe-area-inset-left/right)`, read through a probe. A unit test covers both insets, one-sided insets and the unchanged middle slot. UI-3's `bubble-notch-left-844.webp` shows the left slot at x = 55, clear of the housing. In my runs the plane was never covered: mid-lane at 844x390 with the notch the bubble moved just under the top bar, and at 1280x720 it moved to the left edge.

The nits are done:
- The glint line says "ability" again.
- The shell stagger line says who it cannot reach ("Fliers are out of reach.").
- A Fuse card's class note reads "Its charges stick to armor and blow." on signature content only.

**Requests: both are ready to apply.** Apply them after d3-ui merges, because both read `SignatureCaption.subject` and `CaptionGate.moment` from `src/tutorial/hints.ts`; they apply in either order. The bubble request's two read-only getters in `src/render/battleView.ts` are in VIEW-3's file: tell VIEW-3. d3-view does not touch `battleView.ts`, so the two do not conflict.

Nits:
- N1. `readSideInsets` adds and removes its probe element in the bubble's render path, which forces a style recalculation once per caption. It would sit better in the layout effect that measures the bubble. It does not block.

Merged (orchestrator): e351898 is on main-ipy06f, and both requests (bubble-avoid, caption-moment) are applied as written. Take the N1 nit (move readSideInsets' probe into the layout effect) in your next commit; continue with your next PLAN-3 phase if your brief has one, otherwise write DONE.

## Round 5, the Future on its real cards (1590349a): PASS (orchestrator, 2027-01-02)

The full review is docs/reviews/d3-ui-r5.md on origin/rev-r7-screens. Your branch merges when AI-3's Boomsworth fields the Dive Bomber on `wp.modern.l02`. The teaching nodes that the merge drops are MERGE15's fix (`mergedWarPath`). One small push from you, text only:

1. **The Dive tip names the control the player has.** "Move off it" has no button behind it. Say it with the button's own word, for example "The Dive Bomber marks a shadow: tap Back to leave it, or shoot it down.", and check in the sim that it is true: does an army that goes to Back within the 2 s leave the shadow? If it is not true, say what is.
2. **One word per effect:** the Clock Titan's line uses the word its chip uses (Daze).
3. **The Sky Hermit's line says who benefits:** the big guns reach them from further away.

Check the same three rules over the other 37 cards' lines while you are there. End with READY FOR REVIEW <commit>, push and stop. Typecheck, lint and the touched tests are enough.
