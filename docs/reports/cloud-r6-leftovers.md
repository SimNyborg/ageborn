# Cloud report: R6-LEFTOVERS

Branch `r6-leftovers`, cut from `main-ipy06f` at f3e0b07c and merged with it again before each push. Brief:
`docs/briefs/r6-leftovers.md`; extra items 6-8 from `docs/feedback/r6-leftovers.md` (R7's flows review).

**This package changes what players see, so it merges only after R7 ships.** No switch, no sim, golden, content hash
or save change.

The session stopped on the weekly usage limit on 2026-12-28 at about 09:03 UTC and went on after the reset on
2027-01-01.

## What was still open

The critic's note C says none of the R6 findings had a fix commit. That was not quite true: item61-wrap had already
fixed four of them on 2026-12-28 (44ae48e5, d70f0302). So every item got a Playwright probe run against the reviewed
R6 candidate (4acc4b59), the `main-ipy06f` tip I branched from, and this branch.

| # | Finding | State at the tip | Done here |
|---|---|---|---|
| 1 | Back from a card opened in the capsule summary lands on the Result (r6-flows #5) | fixed by item61-wrap (d70f0302) | verified only |
| 2 | Quote tiles in the summary break words (r6-screens #8) | half fixed: words hyphenated ("histori- / ans"), and one quote lost its last line at 844x390 | fixed |
| 3 | Escape on an open tooltip also leaves the tab (r6-screens #7) | toasts fixed (44ae48e5); a card's tip (`CardTip`, role `tooltip`) still let Escape through | fixed |
| 4 | Album's place after Card detail; Customize group tab's New dot | waits for SHORT-PHONES (not merged yet); the dot was fixed by d70f0302 | not started (item 4a) |
| 5 | Escape does nothing in the onboarding battle on desktop (R7 code nit 2) | open | fixed |
| 6 | The tutorial hand covers the bubble's text (R7 flows #1) | open, in 21 places | fixed |
| 7 | Match 2's Economy beat comes too late, then covers the gold and prices (R7 flows #2) | open | fixed |
| 8 | The turret hint names a card that is not in the tray (R7 flows #3) | open | fixed, voice rendered again |

## What I did

**2. Quote tiles** (`src/capsule/capsule.module.css`). No hyphens (`hyphens: manual`, `overflow-wrap: break-word` as a
last resort for a word longer than a whole line, say in Danish later). The bubble takes the picture's width less 6 px
and its padding is 7 px 5 px, so its corner rivets no longer touch the first and last letters. On landscape phones the
picture grows to the bubble's height (min 56 px) and shows up to 4 lines, since 3 lines of whole words at 10.5 px do
not fit "Future historians will argue about this." in a 108 px tile. I did not go under 10.5 px (the ui-budget floor).
An earlier try that let the bubble reach into the tile's padding fitted 3 lines but cut its tail and its frame. I
dropped it after the close-up shot.

**3. Card tip and Escape** (`src/ui/components/ClassIcon.tsx`, `useCardTip`). An open tip takes the first Escape
(capture phase, `preventDefault` and `stopPropagation`, as the anchored toasts do); the next Escape goes back.

**5. Escape in the app's own battle** (`src/app/ui/BattleScreen.tsx`, the key only). Escape toggles Pause like P: it
pauses a running battle and resumes a paused one. It listens in the bubble phase on `window` and ignores an Escape that
something else has claimed (confirm, toast, chip, the HUD's aiming modes) and one that closes the HUD's mount popover.
It does nothing under the meta flow's Pause (`externalPause`), while Settings covers the battle, in a live match (which
never pauses) and once the battle is over.

**6. Hand and bubble** (`src/app/ui/TutorialBubble.tsx`). The bubble now keeps clear of everything the hand covers
while it moves, not only of its resting box. The tap (`handSweep`) swings 10 px right, 14 px down and tilts by 8°. The
power drag (`dragPath`) travels from the button to the drop point. A side whose bubble would touch the hand moves away
from its target along its axis while the screen has room, or drops out. `placeWithHand` tries the hand on its preferred
side first, then on the other. Where neither leaves room, the hand is left out and the ring alone points: no real
target needs that on the four screens.

**7. Economy beat** (`src/tutorial/director.ts`; the `m2.treasury` line and its trigger type in `scripts.ts`).
- The trigger gets `latestTick: sec(75)`. The beat still shows from 0:15 when the research is affordable, and by 1:15
  whatever the gold. It is still one beat.
- `poorTicks: sec(12)`. While the player cannot pay, the beat lets go 12 s after it showed, and it never comes back. If
  the gold comes in time, the usual 30 s apply, and starting the research ends it.
- A free-order beat now waits out an adaptive hint that is still on screen (at most `ADAPTIVE.showTicks`, 4 s) instead
  of cutting it. This applies to every free-order beat in match 2 (scroll, Economy, second mount, Last Stand), not only
  to this one, because "one prompt at a time" was the rule already.
- The bubble: the card prices (`.hud-card-cost`) join the gold counter among the things it avoids, unless a card is the
  target. When no side is clear where it stands, the first side that can move clear along its axis does. The Economy
  bubble now rises over the gold counter. It also shrinks to its widest drawn line, because `text-wrap: balance` left
  the box as wide as the longest line could have been. The measurement divides out the pop-in scale: the first try
  measured the scaled box and gave a 5-line bubble.

What a player with 20 gold sees, from the first ring to the last: at 1:15 the bubble "Open the Council: Economy research
earns more gold" appears above the Council button, with the ring and the tapping hand on the button. A tap opens the
Council, and the ring and hand move to the Economy track. A tap opens the Economy line. The ring now frames the Granary
card's "Need N" note, with no hand, because tapping a pick the player cannot pay for only shakes it. 12 s after the
bubble first showed, everything goes away and does not return. The Council button keeps its own ready glow once the
player can pay.

Real-time run of match 2 with a bot that keeps spending (it taps the first three cards every 0.5 s), 844x390 and
1280x720: the scroll beat at 0:21, the Evolve hint at about 1:10 until about 1:14, the Economy beat at 1:15 (1:16 as
sampled), gone by 1:27. The `main-ipy06f` tip never showed the Economy beat in the same run (checked to 2:45).

**8. Turret hint** (`src/tutorial/hints.ts`, `tutorial.en.json`, the voice files). The line is now "Their turret shreds
melee. Try ranged troops." (the wording the feedback proposed; it fits the copy guide: plain, names the role, no card).
The hint points at the first ranged card in this age's tray (`trayRoleSlot`, shared with the Anti-heavy hint). It stays
quiet when this age's tray holds no ranged card; it used to check the whole loadout. I rendered the narrator line again
in this container with the tools/audio recipe: Kokoro's models downloaded from the kokoro-onnx release and matched
`render.py`'s SHA-256. 3.46 s, -16.1 LUFS, TP -1.5 dBFS; `render.py --only` rewrote that one line's two files and its
manifest entry. I could not listen to it here.

## Measured

Probes are plain Playwright scripts against `vite preview` builds of R6 (4acc4b59), the tip (f3e0b07c plus the later
`main-ipy06f` merges) and this branch, at 844x390 and 1280x720.

| Probe | R6 | tip | branch |
|---|---|---|---|
| 1: Result > Open capsule > tap a card > Back shows the summary (not the Result) | FAIL both | (as branch) | PASS both |
| 2: the 40 quotes in the real summary tile, whole words, nothing cut | 39 bad at 844, 18 at 1280 | 5 bad at 844 and 667x375, 3 at 1280 | 0 bad at 667x375, 844x390, 1280x720 |
| 3: Army, hover a card until its tip opens, Escape: the tip closes and Army stays | | FAIL both (went Home) | PASS both |
| 5: fresh profile, match 1, Escape pauses, Escape resumes | | FAIL both | PASS both |
| 6: `tests/e2e/tutorial-hand.spec.ts` (every targeted beat and hint, four screens, Council closed and open, hand measured through its motion) | | 4 of 4 fail, 21 overlaps | 4 of 4 pass |
| 7: match 2 in real time, a spender | | no Economy beat by 2:45 | Economy beat at 1:15, let go at 1:27 |

## Tests added

- `src/app/test/battleScreen.test.tsx`: Escape pauses and resumes; a claimed Escape and an ended battle are left
  alone. Fails without the fix.
- `src/ui/components/test/cardTipEscape.test.tsx`: the open tip takes the first Escape, the next reaches the screen.
  Fails without the fix.
- `src/app/test/tutorialHand.test.ts`: placement (the minimap case, a grid of small targets over four screens, the
  drag path).
- `tests/e2e/tutorial-hand.spec.ts`: the rule over every targeted beat and hint at 844x390, 844x340, 667x375 and
  1280x720. Fails on the tip.
- `src/tutorial/test/r6Leftovers.test.ts`: item 8 (the string, the target at any slot, quiet without a ranged card) and
  item 7 (0:15 when affordable, 1:15 otherwise, let go after 12 s and never again, the full 30 s once it can pay,
  waits out a hint). The hint test fails without the guard.

## Checks

See the last section, updated for each push.

## Screenshots

In `/tmp` of the cloud container only (not committed): summary tiles before and after at 844x390 and 1280x720 (3x
close-ups), m2.scroll at 844x390 before and after, the Economy beat's three steps in real time at both sizes.

## Not done

- **Item 4a, the Album's place after Card detail:** waits for SHORT-PHONES to merge (it owns `collection/**`). Item 4b
  (the Customize dot) was fixed by d70f0302 (measured in its report); I did not check it again.
- **The hand still covers the label "Council"** while it taps the Council button. Every tap hand covers what is under
  its fingertip, and the Evolve button sits to the right. I left it: no feedback bullet asks for it.
- The app's own Pause does not move focus to Resume (the orchestrator's note of 2027-01-01). It is outside this brief.

## Questions for the orchestrator

1. Item 7's answer for a player who cannot pay (a ring on "Need N" with no hand, let go after 12 s): is that the one
   you want, or should the beat simply wait for 1:15 and point only at the Council button?
2. The wait-out-a-hint rule now holds for all of match 2's free-order beats. Say if you want it on the Economy beat
   only.

## Checks (last push)

- `npm run typecheck`, `npm run lint`, `npm run build`: pass.
- vitest: `src/tutorial`, `src/app/test`, `src/audio`, `src/capsule`, `src/ui/components` pass; the whole suite: 634 files, 12,130 passed, 3 skipped.
- e2e, Chromium, against a preview of this branch: `flows`, `capsule-card-back`, `simple-capsules`, `onboarding`,
  `simple-hud`, `tutorial-hand` (34 passed), `overlap` (57 passed), `tutorial-hand` again after the drag-path fix (12 of
  12 with `--repeat-each=3`). `src/app/test/narration.test.ts` passes with the new line.
- Probes 1, 3 and 5 again on the final build, 844x390 and 1280x720: PASS.

Items 1-3 and 5-8 are ready for review. Item 4a follows in a later push once SHORT-PHONES has merged (I watch the
feedback file for it).

READY FOR REVIEW a3b69e14 (push 1)

## Push 2: the review's findings (docs/reviews/r6-leftovers-r1.md, feedback round 1)

| # | Finding | Done |
|---|---|---|
| 1 | A card hint points into the Council sheet when the sheet covers the tray | The bubble holds a prompt with a `card*` target while `hud-council-sheet` is open: no bubble, ring or hand. It shows again when the sheet closes, if the prompt is still current. The director never learns about the sheet, so a hint whose 4 s run out while the sheet is open is dropped, not held longer. `tutorial-hand.spec.ts` now asserts that no card prompt shows over the open sheet. |
| 2 | The Economy beat lets go just before a follower can pay | The bubble reports the pick step (the ring on the Economy pick) through a new `onFollow` prop, which calls the director's new `follow`. `poorTicks` then no longer applies, and the beat ends on research or at its own 30 s. This is a one-line change in `BattleScreen.tsx` outside "the Escape key only": it passes the callback, next to `onDismiss`. |
| 3 | The second step has its own words | New line `tutorial.m2.treasuryPick`: "Granary: tap it when you can pay." It follows the copy guide's keyword-then-colon shape. The key lives on the trigger (`pickTextKey`). Once followed, the prompt's id becomes `m2.treasury.pick`, so the narrator voices it once. The line is in `lines.json` and was rendered with the same Kokoro recipe (2.41 s, -16.4 LUFS, TP -1.5 dBFS). I could not listen to it here. |
| 4 | Hand and tail at a bottom-corner target | A hand that would hang more than 10 px off the bottom edge at the low point of its tap now comes in from above, pointing down, still to the right of the fingertip (`handRect(..., down)`, `ab-hand--down`, keyframes `ab-tap-down`). Its sweep is taken into account. The bubble's tail points at the ring's centre (as before, clamped to the bubble); above the Council button it now points down onto the hand and the ring. At phone sizes this also applies to the tray's cards and the stance buttons. The spec checks that at least 72% of the hand is on screen through its motion. The tip failed this for Evolve at every size. |
| 5 | Item 4a | Not done: SHORT-PHONES is not on `main-ipy06f` yet. |

The hand above the Council button covers part of the gold counter while it taps. The button sits in the corner, under
the counter, so a hand that comes from above has nowhere else to go.

Measured: real-time match 2 at 844x390 with a spender who follows the beat. The beat showed at 1:16 and the player
opened the Council and the Economy line. The ring went onto "Need N" with no hand, and the bubble said "Granary: tap it
when you can pay." The beat stayed up after the 12 s and ended at its 30 s timeout (the probe never taps the research).
Before this push it let go at 1:27. `tests/e2e/tutorial-hand.spec.ts` passes at all four sizes.

Tests added: `r6Leftovers.test.ts` adds two cases (followed: the pick line, past 12 s, ended by research; not followed
or followed for another prompt: 12 s or 30 s).

Checks for push 2:
- typecheck and lint pass.
- vitest `src/tutorial src/app/test src/audio src/i18n tests/integrity`: 1,076 passed, 2 skipped.
- `render.py --check`: 56 of 56 lines up to date.
- e2e Chromium: `flows`, `onboarding`, `simple-hud`, `tutorial-hand` and `capsule-card-back`, 25 passed.

READY FOR REVIEW 8fe28ca6 (push 2; item 4a not in it: SHORT-PHONES is not on main-ipy06f yet)

## Push 3: review round 2 (docs/reviews/r6-leftovers-r2.md)

| # | Finding | Done |
|---|---|---|
| 1 | FIX: in match 2, Escape with the War Council open closes it and also pauses | Item 5's `onKey` now decides in a `setTimeout(0)`, after every other listener has had the key, and pauses only if `e.defaultPrevented` is still false. The order in which listeners registered no longer matters. The mount popover, which closes without claiming the key, is still checked at keydown time, before it leaves the DOM. New `battleScreen.test.tsx` case: Council open, Escape closes it, no pause; the next Escape pauses. (In the tiny DOM the HUD registers first, so the old code passed this case too.) New `tests/e2e/escape-council.spec.ts`: a real match 2 at 844x390 and 1280x720, where Escape closes the Council, the next pauses and the next resumes. It fails on push 2's build and passes now. |
| 2 | The hand covers "Tap again to research" | Once the pick is selected, the fingertip lands on the pick's badge, at its left (a `tip` on the target; the ring still frames the whole pick). Probe at 844x390 and 1280x720: the hand no longer touches `hud-pick-confirm`. |
| 3 | Reduce motion does not stop the tap hand | `[data-reduce-motion] .ab-hand.ab-hand--tap, [data-reduce-motion] .ab-hand--down.ab-hand--tap { animation: none }`, and the same two selectors plus the ripple inside `@media (prefers-reduced-motion: reduce)`. Both outrank the `--down` rule. Probe: the computed `animation-name` is `none` and the hand rests on its target. |
| 4 | The hand from above hides the gold counter | Not taken. The gold readout lives in the HUD's tree (`src/ui/hud/**`, not mine), so raising it over the hand is not one line here. Fading the hand where it crosses `hud-gold` would need a new measurement each frame. It stays a nit. |
| 5 | A bubble can draw over the Pause card | Not asked for. Finding 1's fix removes the way it was seen. |

Each HUD consumer of Escape keeps its Escape with the deferred check:
- mount popover: checked at keydown time.
- emote wheel: `preventDefault` and `stopPropagation` in capture.
- card info (card tip, keyword chip): capture on the document, `stopPropagation`, and the tip also calls `preventDefault`.
- Hold flag drag (`drag.ts`): `preventDefault` and `stopPropagation`.
- Fort and power aiming, the live menu, the Council: `preventDefault`.
I drove the Council, the pause, the mount popover (in unit tests) and the card tip in a browser. The others I checked by reading the code.

Checks for push 3: typecheck and lint pass. vitest `src/app/test src/tutorial`: 609 passed, 1 skipped. e2e Chromium
`escape-council`, `tutorial-hand`, `onboarding` and `simple-hud`: 16 passed.

READY FOR REVIEW 56a48179 (push 3; item 4a still waits for SHORT-PHONES)

## Push 4: the last items (orchestrator, 2027-01-01 23:27)

Merged `origin/main-ipy06f` (86d38206, with push 3 and SHORT-PHONES) first.

**1. Item 4a: the Album keeps its place after a Card detail** (`src/ui/screens/collection/{albumPlace.ts, CollectionScreen.tsx, CardDex.tsx}`).
- The album's place is kept per router entry: the tab, the age section at the top and the distance into it, and the
  filters (Have / Missing and the rest, and the keyword pick).
- Back from a Card detail, or a return to the tab, finds the same entry and restores the place. The restore uses the
  album's own jump with an offset, so the lazy sections are measured first. A new visit to the album (a new entry)
  starts fresh, as before, and so does Army's "open at this age".
- Probe and the new `tests/e2e/album-place.spec.ts`: Progress > Feats > Cards, scroll 1,400 px, open a card, Back. The
  Cards tab is selected and the same card sits within 1 px of its old height, at 844x390 and 1280x720. On the
  `main-ipy06f` tip it lands on Feats (fails); on this branch it passes.
- `album.spec` and `album-jump-engines` still pass.
- I did not use `router.replace` for the tab: it makes a new entry, which remounts the screen.
- Places are kept per router as well as per entry, since each router (a test's, Settings over a battle) counts its
  keys from 0. The first version collided across the unit tests' routers, and three album tests caught it.

**2. The turret hint names a card that is the right advice.**
- `tutorial.hint.turretShredsMelee` is now "Their turret shreds melee. Send {card}.", the same shape as "Heavies! Send
  {card}.".
- `{card}` is the first card in this age's tray that is a ranged troop and outranges the turret doing the killing (the
  longest reach among the turrets that killed the melee troops in the window). The hint points at that slot. With no
  such card in the tray it does not show.
- This changes when the hint fires. Most basic ranged troops do not outrange their age's turrets: the Pebbler reaches
  200 and the shortest Stone turret 220. So in Stone it fires only with an Atlatl Thrower (400) against a shorter turret.
  That is what "a ranged troop that outranges the turret" allows.
- Voice: one line per card the hint can name (`each: turretOutrangerNames` in `lines.json`, expansion in
  `list-lines.ts`: released, visible ranged units that outrange at least one turret of their age). 32 lines rendered
  here with the same Kokoro recipe, at -15.9 to -16.5 LUFS, and the old single line dropped. No line is missing. I could
  not listen to them; names like Coehorn, Ghillie and Dreadnought may need a `respell`.
- Size: the narrator's files grow from about 1.0 to 1.9 MB Ogg (0.8 to 1.5 MB AAC). Each line is fetched only when it
  plays.
- Tests: `r6Leftovers.test.ts` (names and points at the Atlatl Thrower in slot 3; quiet with only Pebblers; measured
  against the killing turret: quiet against a Grumpy Toad, 420, advised against a Log Roller, 300). `hints.test.ts`'s
  turret case now puts an Atlatl Thrower in the tray.

**3. The Stagger caption 7 s into match 2 (drop 1 only)** (`src/tutorial/hints.ts`, `SignatureCaptions`).
- A carried caption now also waits for its family's own event in this match, or for the match's first clash (a troop
  attacks or dies). It still needs its family on screen, as before.
- Four existing caption tests described the old rule; each now gives the clash before its caption shows.
- New test in `sigCaptions.test.ts`: a Bonker on screen 7 s and 27 s in, no fight, no caption; its own event (a shove)
  shows it; the first clash shows it.
- Live is unchanged: live content has no signatures, so no caption is ever carried.

Checks for push 4:
- typecheck (both configs) and lint on the touched folders pass.
- vitest `src/tutorial src/app/test src/audio src/i18n src/ui/screens tests/integrity`: 2,036 passed, 2 skipped.
  `narration.test.ts` now also asserts that every card the turret hint can name has a line.
- e2e Chromium: `album-place`, `album`, `tutorial-hand`, `escape-council`, `onboarding`, `simple-hud`,
  `album-jump-engines` and `overlap` pass. `overlap` "card-mammoth_matriarch 844x390n" failed once in a run of 81 under
  load; it passes alone on this branch and on the tip.

READY FOR REVIEW 304c3dd2 (push 4)

## Push 5 (review round 4; feedback 2027-01-02)

Merged `origin/main-ipy06f` first (up to b2219598). Push 4 is not on it yet, so this push brings the orchestrator's
`group !== 'support'` itself.

**1. The turret hint for the players it is meant for** (`src/tutorial/hints.ts`).
- It names the troop with the longest reach in this age's tray that is ranged, not a support (by group or role), and outranges the killing
  turret (`bestTraySlot`). New test: a Friar in slot 1 and a Longbowman in slot 2 against a Pitch Cauldron names the
  Longbowman (card 2).
- With no such troop it now says "Their turret shreds melee. Hold, then push together." (`tutorial.hint.turretHold`,
  the review's wording, which fits the copy guide) and points at the Hold button (new target `stanceHold`,
  `hud-stance-hold`). It does not show while Hold is not on the screen (`training.stanceEnabled`, the same gate as the
  "hold" hint; match 1 and 2 follow `STANCE_FROM_MATCH`).
- **Checked in the sim first, and the advice is not true against every turret.** For each live turret I measured the
  base damage dealt within 90 s with no foe troops, the age's starter infantry, 8 troops. A trickle (one every 3 s) was
  set against one push (all 8 at once, which is what holding at the line and then charging gives):
  - Push better in 23 turrets, equal in 15 (the base fell either way, or the troops never reached it), worse in 10.
  - The 10 are all turrets that hit several troops at once: Log Roller (line), Springald and Chainshot Cannon (pierce),
    Honk Ballista and Tesla Tower (chain), Grapeshot Gun (four targets), Congreve Rack, Flak Gun and Rocket Battery
    (splash or volley). Among the 19 turrets that hit one troop a shot, the push was better in 14, equal in 4 and worse
    in 1: the Anti-tank Gun, by 0.6% (798,700 against 793,800), within noise.
  - So the fallback shows only when every turret that did the killing hits one troop a shot (`singleTarget`: no splash,
    pierce, chain, line, volley or extra targets). Against the others the hint stays quiet, because "push together"
    would be wrong advice there.
  - Tests: Hold advice against a Rock Tosser with only Pebblers; nothing against a Log Roller; nothing with
    `stanceEnabled` off.
- Narrator line in the same voice: 3.85 s, -16.3 LUFS.

**2. Voice lines.**
- `turretOutrangerNames` now leaves supports out, by group and by role, because the Epic supports are in group `epic`
  with role `support`. Six lines are dropped, files and manifest entries both: Friar, Herald, Flare Spotter, Alchemist,
  Spark Scientist and Gravity Sage ("Sky Hermit"). 26 card lines remain. The hint itself uses the same filter.
- The review's nit 3 does not hold. The six "drop" names (Night Light, Dish Crawler, Tank Popper, Sky Hermit, Lens
  Ranger, Sunball Thrower) are live cards: Star Mortar, Particle Cannon, Antimatter Rifler, Gravity Sage, Ion Ranger and
  Nova Thrower under their live names (`content.en.json`). They are released, not hidden, of the Future and Cosmic Ages,
  and those ages are in the live formats (`full.bronze`, `standard.gunpowder` and others). So they stay, except the Gravity
  Sage, which is a support.
- `narration.test.ts` asserts the same filter (no supports) and that each such card has its line.

**3. Respell**, checked with the phonemes Kokoro is fed (en-gb):
- Changed:
  - "Coehorn" read as koh-EH-horn; respelled "Cohorn" (kˈəʊhɔːn).
  - "Cretan" read as KRET-an; respelled "Creeten" (kɹˈiːtən).
  - "Fusilier" read as FYOO-slee-uh; respelled "Fewzileer" (fjˌuːzɪlˈiə).
- Kept, since they come out right:
  - Atlatl (ˈatlatəl: AT-lat-ul), Ghillie (ɡˈɪli: hard G).
  - Mangonel (mˈaŋɡɒnəl), Dreadnought, Yeoman and Carbineer.
- Those three lines were rendered again. I could not listen to them.

**4. Nothing of the HUD over the Pause panel** (`src/app/ui/app.css`).
- Every HUD part with a z-index sat in the same stacking level as the Pause screen drawn after it. The edge badges
  (`hud-badges`, z-index 3) therefore painted over the panel: in the app's own battle the Pause section has no
  z-index, and in the meta flow the Pause layer has none either.
- `.ab-layer > .hud { isolation: isolate }` makes the HUD one layer, so any screen drawn after it lies above all of it,
  at any size. Inside the HUD nothing changes. The tutorial ring, hand and bubble (z-index 39-45, beside the HUD) stay
  above it as before.
- New tests in `overlap.spec.ts`: "nothing of the battle HUD lies over the Pause panel", for the app's own battle (Quick
  Battle) at 568x320, 844x390, 667x375 and 1280x720. Every 6 px of the panel must show the panel. They fail on the
  `main-ipy06f` tip (the stand-in shows through) and pass here. A Ranked battle never pauses (the simulated online
  match), so the meta flow's Pause (War Path, Daily) is covered by the same rule but was not driven. The badges appear only sometimes, so the test stands them in with a block over the whole
  HUD at the HUD's own highest z-index.

Checks for push 5:
- typecheck and lint on the touched folders pass.
- vitest `src/tutorial src/app/test src/audio src/i18n tests/integrity`: 1,105 passed, 2 skipped.
- e2e Chromium: `overlap` (with the new Pause panel tests), `simple-hud`, `onboarding` and `tutorial-hand`, 83 passed.
- The turret sim measurement was a throwaway vitest script in `src/sim/test`, removed afterwards; the numbers are above.

READY FOR REVIEW bbfb279c (push 5)

## HELD-LINE-TIP (brief docs/briefs/held-line-tip.md, 2027-01-02)

Branch `r6-leftovers`, started again from `origin/main-ipy06f` (70058fe0). Live, no switch.

**1. The level sheet shows how the General plays** (`src/ui/screens/warPath/LevelSheet.tsx`).
- The tier line now reads "AI strength Rookie · Early turrets, holds the line, pushes in Overdrive." The General's
  signature takes the place of "Plays by the same rules as you", so the sheet gains no line.
- The honesty line stays where DESIGN A7.1 puts it, on the bot's profile card. Players also read it on the VS screen
  before every War Path battle (`ui.ai.sameRules`, VsScreen) and on Conquest. The `warPath.ui.fairPlay` key is left
  unused.
- Two signatures are rewritten to say how the General fights, grounded in its AI settings (`src/content/generals.ts`,
  `src/ai/personalities.ts`). **Boomsworth's stays the list of his cards.** It is a disclosure: DESIGN's General table
  names his signature cards, and `src/content/test/strings.test.ts` ("General disclosures and signatures (A7.4)")
  asserts that the signature names every one of them. My rewrite, "Builds turrets and towers early, then shells you
  from long range.", failed that test. If you want it, the list needs another home first (his profile card or the
  VS disclosure).
  - The Twins: "Ada holds with turrets, Ivo pushes. They swap at every evolve." (ADA and IVO weights, the swap at each
    evolve).
  - The Warden: "Fights at full AI strength with all eight Legendaries." (tier 10 of 10, the disclosure).

**2. The held-line tip** (`src/app/heldLine.ts`, wired like the heavy gap in `battle.ts` and `metaUi.ts`, ordered in
`lossTip`).
- The wording, with a siege troop in the plan: "{card} breaks a held line. Gather around it at your flag, then Charge."
- With none in the plan but one owned: "Add {card} to {age}. It breaks a held line: gather around it, then Charge." The
  card is a siege troop (role `siege`), or the age's artillery where it has none (Gunpowder: the Bronze Cannon, the
  Rocket Cart). With none owned, no held-line tip.
- The order: after the stakes causes and the heavy gap, before the wave tip. At most one tip.
- **The pattern, as measured, is not the one the brief guessed.** Moss's stance reads Charge at almost every death of
  the stand-in's troops. Her turrets kill few of them, and most die to her troops around 50-70% of the lane. So neither
  "killed by a turret" nor "against a line on Hold" finds her.
- The detector uses what does set her apart a little: her army stays in its own half (Moss losses: 40-66% of the match;
  others: 4-70%), at least 6 of the player's troops die past 55% of the lane, and no siege troop was sent.

**3. When it stays quiet** (`src/app/test/heldLine.test.ts`, 6 tests):
- a rush: the enemy came to the player and the troops fell at home;
- a defence that held (the troops fell at home, the enemy stayed back);
- the Final Bell with the line swaying around the middle;
- a player who sent a siege troop;
- no siege card owned.

Plus the case it is for (the card in the plan, and the "add" case with the Wooden Horse into Bronze), and the order in
`lossTip`.

**4. How often** (`tools/heldLineTips.ts`).
- The stand-in is the Balanced script with the new player's plan (`newPlayerPlan`). It played every War Path level (5
  seeds, the level's General, tier and bot level) and the Ladder (the eight commander Generals, tiers II-V, Short War, 4
  seeds): 340 losses.
- A: the stand-in owns only its plan. B: it also owns every siege troop of the war's ages.

A (owns only its plan):

| Losses | n | held line (in plan) | held line (add) | wave | heavy gap | none |
|---|---|---|---|---|---|---|
| War Path, Moss | 34 | 0 | 0 | 32 | 0 | 2 |
| War Path, others | 227 | 0 | 0 | 219 | 0 | 8 |
| Ladder, Moss | 14 | 0 | 0 | 14 | 0 | 0 |
| Ladder, others | 65 | 0 | 0 | 63 | 0 | 2 |
| All | 340 | 0 | 0 | 328 | 0 | 12 |

B (also owns every siege troop of the war's ages):

| Losses | n | held line (in plan) | held line (add) | wave | heavy gap | none |
|---|---|---|---|---|---|---|
| War Path, Moss | 34 | 0 | 20 | 13 | 0 | 1 |
| War Path, others | 227 | 0 | 71 | 149 | 0 | 7 |
| Ladder, Moss | 14 | 0 | 10 | 4 | 0 | 0 |
| Ladder, others | 65 | 0 | 19 | 45 | 0 | 1 |
| All | 340 | 0 | 120 | 211 | 0 | 9 |


- **As the brief defines it, a new player never gets the tip.** Every siege troop and every artillery card is an Epic,
  none is in the new player's plan, and the tip names only a card the player has, so the wave tip shows instead.
- With the siege troops owned (B), it shows in 30 of 48 losses to Moss (63%). But it also shows in 90 of 292 other
  losses (31%). Other Generals also keep their army at home against the stand-in, and I found no signal in the sim
  that separates Moss better: turret kills, Hold, death depth and army position were all tried.
- So the brief's target "at least half of the losses to Moss and few others" is met for Moss only when the player owns a
  siege troop, and not for "few others".

**5. Pictures** (scratch only, not committed):
- the level sheet for Moss (level 7), Kettle (level 4) and Pip (level 2, a two-line signature) at 568x320, 844x390 and
  1280x720;
- the Result with either tip (new gallery pages `result-heldLine` and `result-heldLineAdd`).
- At 568x320 the tip wraps into the narrow reward column, as the heavy-gap tip does. I shortened the brief's wording so
  it takes two or three lines at 844x390.

**Questions for the orchestrator:**
1. Should the tip name the age's siege card even when the player does not own it? Then it would say what to get, not
   what to use. As written, the brief keeps it from a new player.
2. Should the detector key on the General, Moss (or `personality: 'turtle'` and its kind), instead of the pattern? The
   pattern does not separate her from the others.

Checks for HELD-LINE-TIP:
- typecheck and lint pass.
- vitest `src/app/test src/ui/screens src/i18n tests/integrity src/content tools/test`: 3,448 passed, 2 skipped (after
  Boomsworth's list went back).
- e2e Chromium: `simple-result`, `modes` and `ui-budget`, filtered to War Path, result and level: 72 passed.
- `tools/lib/jobs.ts` exports `controller` for the measurement tool (no other change).

READY FOR REVIEW 401ec3bf (HELD-LINE-TIP)

## SMALL-FIXES-3 (brief docs/briefs/small-fixes-3.md, 2027-01-02)

Branch `r6-leftovers`, started again from `origin/main-ipy06f` (dff85a1d).

| # | Item | Done |
|---|---|---|
| 1 | Army band slots at 568x320 (30x40 px) | Each slot's card or empty button gets an invisible `::after` touch target of at least 44x44 px around its picture, which keeps its size (`warplan.css`). The target sits on the interactive element, where the tap handlers are. Probe at 568x320: a point 21 px left, above and below a slot's centre now lands in that slot (before: only below). A point 21 px right lands in the neighbour on its right, whose target overlaps; a tap between two slots is never on nothing. The locked Field and Fort slots at the band's right end still read "nnnn" at 568x320, because the Average level panel lies over them. I left that: it is the band's layout, not the touch target. 844x390 is unchanged (yyyy). |
| 2 | The stage chip's notch at 568 px | It is Home's arena chip ("ARENA 1"). Under 640 px the arena's name is hidden, but its dark backdrop kept the padding of a number and a name: 8 px right, 4 px left, a 5 px gap (`lobby.css`'s narrow rule), and a gradient that fades at both ends. That left a lopsided dark tail beside the gold pill. Under 640 px the backdrop now hugs the pill with 3 px on every side and a solid tint (`hub.css`; its selector outranks `lobby.css`, which loads later). Seen at 4x: an even dark ring. |
| 3 | Home's first-visit Amber bubble on "Opponent" at 568x320 | The wallet captions now sit beside their chip, in the top bar, with the arrow pointing right at the chip, instead of under it (`hub.css`). Under 700 px they wrap to three short lines (96 px wide), top-aligned with the chip. They hang over the open map, clear of the profile chip and of every panel. At 844 px and wider they are one line. |
| 4 | Tick listeners in `session.ts` | Each listener is guarded: one that throws is reported once (`console.error`) and the others and the match go on. Test: a throwing listener beside a recording one. The match ran 4 ticks, the recorder saw all 4, and one error was logged. |
| 5 | The drop-3 Dive lines | **Not word for word.** The brief's sentence after "Dive: a bomb hits the shadow 2 s later." makes a three-line bubble at 844x390 (the two-line rule in `sigCaptions3.test.ts`). The sentence alone breaks the drop-3 template ("Keyword: what it does. What stops it.") and drops the 2 s the data holds. Both lines now read "Dive: a bomb hits the shadow 2 s later. Shoot the plane down, or pull back troops not yet fighting." (the strafe line: "a strafe hits the strip"): one sentence, no semicolon, two lines at 844 and three at 1280. "Tap Back" became "pull back", since that is what fits. No voice line is recorded from either. |
| 6 | The Stagger caption with drop 1 on | Already on `main-ipy06f` from push 4: a carried caption waits for its family's event or the first clash, with tests in `sigCaptions.test.ts`. Nothing new. |
| 7 | `tools/exploits.ts` row label | `proxyChecks(p, tier)` names the tier played (`tierRoman`), and so do the report's title and the Gate sniper row. Test in `tools/test/exploits.test.ts`: tier V says "vs tier V". |
| 8 | Close the request | `docs/requests/drop1-recheck-two-tutorial-lines.md` has a "Closed" line at its top, saying where items 1 and 2 went. |

Pictures (scratch only), before and after at 568x320, 667x375 and 844x390: Home with the Amber caption, Army, and the
arena chip at 4x.

Checks for SMALL-FIXES-3:
- typecheck (both configs) and lint on the touched files pass.
- vitest `src/app/test/session.test.ts tools/test/exploits.test.ts src/tutorial src/i18n tests/integrity`: 373
  passed, 1 skipped.
- e2e Chromium: `simple-home`, `simple-army`, `short-phones` and `army`, 109 passed and 16 skipped (the spec's own
  skips).

READY FOR REVIEW ce498e6b (SMALL-FIXES-3)

## tutorial-hand.spec.ts:79 in CI run 53248079891 (orchestrator, 2027-01-02)

Branch `r6-leftovers`, started again from `origin/main-ipy06f` (bdd2fad4).

**What moves: the game's own hints, not the placement.** The spec sets its prompts into a Quick Battle that keeps
running. The director pushes its own prompts into the same signal (`battle.ts`: `director.subscribe(p => prompt.value =
p)`), and so do the captions.
- When an adaptive hint becomes due during the scan (Power ready, Buy a mount, Hold: kind `hint`, which has a target
  and a ring but never a hand, by design), it replaces the spec's prompt between its set and its measure. The spec then
  reads a bubble and a ring without a hand and blames the prompt it was iterating. How far the battle has run by the
  Council-open pass depends on the runner's speed, so the failure moved between prompts: "hint.trickle (gold)" in one
  try, "hint.hold (stance)" in the retry. Passing runs had no hint due in that window.
- The Council sheet and the gold counter do not move between runs: 24 samples at 1280x720 put the gold at 12,594
  132x56 and the sheet at y 547 every time.
- The placement never leaves the hand out for such a target either. `placeWithHand` was checked over every 20 px x 10
  px target position in the bottom 220 px, with bubbles from 150x45 to 440x130 and the real avoid rectangles: 0 cases.

**Reproduced:** the spec with a stand-in for the director, which sets a real `hint.powerReady` every 300 ms during the
scan. It fails the same way on main ("hint.buyMount (mountBuy): no hand", "hint.hold (stance): no hand", ...) and
passes with the fix.

**Fixed: the test, because it was wrong.** After setting a prompt, the spec waits its two frames and checks that the
signal still holds that prompt. If the game replaced it, the spec sets it again, up to five times, and skips it if it
never sticks. A player never meets this: a hint without a hand is what a hint is.

Checks: `tutorial-hand.spec.ts` 4 of 4 at all sizes; lint and typecheck (node) pass.

READY FOR REVIEW 2390055b (tutorial-hand flake)

## SMALL-FIXES-4 (orchestrator, 2027-01-02)

Branch `r6-leftovers` with `origin/main-ipy06f` (434ab070) merged in. Commit ae4f6c7f. The War Path Result's CSS is
untouched.

**1. The sweep is a tool of the repo.** `tests/e2e/overlap-sweep.spec.ts`, one command in its header
(`OVERLAP_SWEEP=1 npx playwright test tests/e2e/overlap-sweep.spec.ts --project=chromium --workers=4 --trace off`), off
in CI. It reads the gallery's own page list and runs the collector over every page at 568x320, 667x375, 844x340,
844x390, 932x430 and 1280x720, four parts per size. The accepted findings of `ALLOW` and the pieces that move on their
own (`ui-collect`, the map's birds, the banner bearer) are left out. It prints one row per new finding and writes one
file per part under `node_modules/.cache/overlap-sweep/`; `OVERLAP_SWEEP_PAGES=<regex>` runs a subset. The full run
takes 15 to 16 minutes on 4 workers here. Two things I found on the way: an AI's VS starts the match after 2 s, so the
pages now load with the gallery's `&hold=1` (otherwise a slow run scans the Result instead); and my first version read
the page list before the gallery had drawn it, so some parts scanned nothing and still passed. It now waits for the list
and fails if it has fewer than 100 pages. The collector, `ALLOW` and the gallery scan moved to
`tests/e2e/overlap/shared.ts`, which both specs use.

**2. The five faults, before and after** (screenshots at 568x320, 667x375, 844x340, 844x390 and 1280x720, each looked at;
long names checked too):
- *Customize › General:* the name plate was tucked 20 px under the portrait's lower edge and the frame hid all but the
  ends of the name (both 844x340 and 568x320, and a long name also at 844x390). It now stands just under the bust at
  every phone size; a 16-letter name reads whole at 844x340 and 667x375 and ends in an ellipsis at 568x320. The desktop
  is unchanged.
- *Army's band at 568x320:* the cause of both Army faults was the Troops label row ("In battle", "Troops 5/7", the five
  class marks), 30 px wider than its seven 30 px slots. It pushed the rest of the band right and squeezed the side
  column to 30 px, so "Average level" ran past the band's edge next to the Fort slot. "In battle" now keeps its mark and
  drops its word at that size (screen readers still read it). A 30 px card has no room for both the cost and the class
  glyph, so the glyph gives way and the whole price shows ("150", "110"); the class is on the art and in the selection
  bar. The locked Fort's trophy now stands over "400", which fits. 667 px and up are unchanged.
- *Card detail at 568x320:* the rarity pill keeps its gem and drops its word, as the age pill already did under 720 px.
  Both glyphs stand without a pill there, and the subtitle no longer shrinks (the name wraps at its words first). I
  checked all 327 cards at 568x320, 667x375 and 844x340 for a cut subtitle or name: none. "Longbowman" had lost its end
  too; it now reads whole.
- *VS:* beside the chips a long epithet took one line and reached the foe's base (844x340, 844x390). It now wraps to two
  balanced lines of at most 10 em, no taller than before (a row 2 px taller pushed the Warden's portrait further off
  the top, so the line height is 1.05). Under 760 px wide it takes its own line: beside the chips the tier pill had
  slid under the VS emblem at 667 and 568 px, which was true before this change too. Next to a level line that names
  the arena gap ("Tier I · Level 3 · 1 below the arena", the warm-up VS) it also takes its own line, since that row was
  too wide for both. The brief's "Grand Marshal Thunderfoot" has 25 letters, but a name is capped at 16
  (`MakeGeneral`), so I also checked a 16-letter name: it fits at 568x320 (the 25-letter one runs under the emblem there).

**3. The rest of the sweep (855 rows after the fixes, 615 after the new accepted entries).** Fixed as well, because they
were small:
- Home at 568x320: the ranked search's one-line tip showed half its second line under the first (a one-line clamp in a
  24 px box).
- Home at 568x320, friend duel: "Create room" made the play row 248 px in a 236 px column. The column grew over the tab
  bar and the mode button covered Customize. Play keeps 120 px there and its label is 18 px ("Battle" too, at that size
  only).

Real but not fixed (for a later round):
- The Skirmish picker at 568x320: "Sgt. Boomsworth" is wider than its 44 px tile and runs into "Baroness Ledger". It
  needs a shorter display name or a deliberate break.
- The VS at 844x340 with a modifier line in the strip (the Warden): the foe's portrait is 5 px off the top. That was
  true before this change; my epithet adds nothing to it at line height 1.05.
- The Leaderboard's pinned "not listed" row at 568x320: its note ends "worked out on…". Accepted in CI for now.
- Profile's last match names at 568x320 end after 48 px. This is the accepted finding 8 from 667 px, now also accepted
  at 568.
- "VS A FRIEND" is a little wider than the 88 px mode button at 568x320.
- The gallery page `army-shogun` does not load at all ("Cannot read properties of undefined (reading 'units')", also
  with `&shogun=1`). The gallery's preview of the Samurai age is broken; the game is not affected.

Accepted or not real: the War Path map (region names and node crests beside neighbouring nodes, the back button over
a node while the map pans); the power cards' Home/Field tag on the rarity gem and the Lv line on the gem (already
accepted on `army`, same on its variants); copies bars over pool art (laid over the frame's foot on purpose, SHORT-PHONES
round 2); your name and trophies on your own banner's cloth (VS, Customize); the 44 px header controls reaching 2 px past
the top in a 40 px header row under 341 px (Army, Leaderboard; the pills show whole); the Decorations mock's anchors; the
unknown base's "?" on its picture; the victory moment's caption on its art.

**4. CI:** `overlap.spec.ts` now runs the gallery at 568x320 and 844x340 as well, with `result-warPathLossStory`,
`customize-general` and `vs-general` added: 91 gallery tests instead of 49. On two workers here that took 92 to 100 s
instead of 58 s, so about 40 s more. The battle and Pause tests keep their own sizes. New `ALLOW` entries, each with its
reason and a page and size where it is checked: the banner's cloth (VS, Customize), the header controls under 341 px,
the profile names at 568 and the "not listed" note at 568. The War Path loss with its match story passes at all six
sizes with no entry.

**6. The wave tip counts troops that gather.** `TrickleDetector.update` now takes `sides` and skips spawns while the
player's stance is `hold`, and the in-battle hint fires on the same detector. Fall back still counts, as the brief asks
for Hold only. One unit test covers four cases: all on Hold, two of six on Hold, Fall back, and six sent one by one after
gathering. `tools/heldLineTips.ts` gives exactly the same table before and after (267 losses, the wave tip after 161),
because its stand-in never holds. A stand-in that holds 15 s and charges 5 s (a throwaway copy of the tool, not
committed) got the wave tip after 139 of its 346 losses before the change and after none now.

Checks: typecheck (both configs); lint on the changed files; vitest `src/app/test`, `src/ui/screens/{vs,cardDetail,test,
customize,warplan}` and `src/ui/components` (all pass). e2e, Chromium: `overlap`, `army`, `forts`, `customize`,
`simple-customize`, `simple-vs`, `level-step-vs`, `simple-army`, `short-phones`, `simple-home`, `homeLive`, `modes`,
`ux`, `gallery`, `darkMode`, `matchStory`, `capsule-card-back` and `ui-budget` all pass. WebKit was not run here.

READY FOR REVIEW ae4f6c7f (SMALL-FIXES-4)

### SMALL-FIXES-4 item 7: the level badge's empty stars (added 2027-01-02)

`origin/main-ipy06f` (c8083fdc) merged in first; `docs/decisions.md` had a conflict, resolved by keeping both sections.
An empty star (`StarIcon` with `filled={false}`) was a slate fill with a darker slate outline on slate. It is now a
dark well (#11151d) with a pale rim (#8a94aa, 1.6). That is one change in one place, so the map, the level sheet,
Conquest and the meters draw the same star. The size is unchanged. Screenshots I looked at: the Result's badge on a loss
with no stars (568x320 and 667x375, also at 3x) and on a win with one star (568x320, 667x375); the War Path map (667x375);
the level sheet's goal rows (667x375); Conquest. In every picture three places to fill read at a glance, a filled star
still stands out first, and the map's carried stars keep their gold outline (the CSS stroke overrides the rim).

Checks: typecheck, lint on `icons.tsx`, vitest `src/ui/components`, `src/ui/screens/{test,warPath,result}` (1087 pass).

READY FOR REVIEW 1f32aa3d (SMALL-FIXES-4 with item 7)

## SMALL-FIXES-5 (orchestrator, 2027-01-02)

Branch `r6-leftovers` with `origin/main-ipy06f` (872fa394) merged in. Code commit 8a489401. I looked at every picture
before and after; the sizes are named at each item.

**Sweep sizes first (item 9):** `overlap-sweep.spec.ts` now also runs at 640x360, 720x360 and 740x360: nine sizes,
24.5 minutes on 4 workers. I ran it over the new sizes before the fixes and over all nine after. After the fixes, what is
left is the accepted kinds (the War Path map, the copies bars, the power tags, "Flint Marmot 27" in the board's sign,
the Decorations mock) plus the short list at the end of this section.

**Item 9 L1 and item 4, VS:** measured as the top of each card's portrait box and the bottom of its flags against the
strip.
- Before, the Warden's portrait started at −12 px (640/720/740x360), −4 px (667x375) and −13 px (844x340), and his flag
  ended 11, 4 and 13 px under the strip.
- The narrow phones up to 380 px tall now pack as the screens under 340 px do, with 80 px portraits where 340 px and
  more leave the room. At 340 to 360 px and 760 px or wider (844x340), the portraits take the same 80 px step and the
  flags and gaps the tight packing.
- After: the Warden at 640/720/740x360 starts at +20 px with its flag 20 px above the strip; 667x375 +28 / 28 px;
  844x340 +2 / 2 px (tight, but whole). The general, warm-up and found-player VSes have more room still.
- **L8:** the two-line epithet starts at the pill's side (it leaned away at 932x430) and wraps only under 900 px. At
  932x430 it is one line now and clear of the base.

**Item 1, the backdrop's cut edge.** `placeLayer` clamped the camera to the world, so during the rubber band (up to
60 lu past an end at 844x390) every strip stood still in the world and showed its edge. Past an end, a strip now moves
with the camera, so it holds still on screen; the ground stretches as before.
- Before and after at 844x390, both ends, Medieval, Industrial and Modern: the Medieval trees and the Modern blocks
  ended in a vertical line about 40 px in from the edge, with pale sky beside it. Now they run to the edge.
- No new texture, so the texture memory is unchanged. High and Lite use the same backdrop view.
- A unit test checks that each layer covers the view and holds its screen position at 20 and 60 lu past either end, at
  four view widths.

**Items 2, 3 and 9 L6:**
- The Skirmish names are 10 px under 620 px: 7 px now between "Ledger" and "Boomsworth" at 568x320.
- "VS A FRIEND" packs into the 88 px tile (65 px, was 75).
- The friend duel's "Create room" is never wider than Battle's tile under 820 px, and there it has no hero swords. At
  640 and 720 px the mode button covered Customize by 26 and 15 px; now it is clear at 568, 640, 667, 720 and 740.

**Item 5:** `army-shogun` cannot load in a build without the Samurai preview, because `&shogun=1` is dev and owner
preview only; in a dev server with `&shogun=1` it loads. The gallery now lists its Samurai pages only where that
preview is on.

**Item 6, Profile:** in a list of 280 px or narrower (568x320, 640x360, 667x375) the AI chip moves to the start of the
line under the name, and the result pill is 52 px. Every name in the fixture reads whole at 568, 640, 667 and 844. The
profile's `ALLOW` entry is gone, and the profile pages pass at all six CI sizes.

**Item 7, more air over the base: tried and not kept.** 3 px more clearance in `baseScaleFor` on phones (5 px of air
under the corner panel) fails two limits R11 was fitted to. At 932x430 the ease costs more than a fifth of a base's size
(0.7845 against 0.79). At 844x340 units mid-lane are 3.3% smaller (0.967 against 0.985). So the base would look smaller
and the troops with it. I reverted it; `framing.test.ts` passes as before.

**Item 8, the Result without a badge at 568x320:** before, the portrait stood on the Y of VICTORY, "vs Captain Kettle"
and "Their base fell at 5:31" took two lines each, and "Units trained" broke over two. Now there is a 56 px portrait and
the crest steps aside, as under a badge. The rival and the reason take one line each, and the recap's rows stay one line
at 12 px without their little icons. The badge variant is unchanged. `result-win` at 568x320 was already among the CI
pages, and it passes.

**The rest of item 9:**
- **L2:** the rarity's word now goes with the age's word under 740 px: 720 px cut it with five-digit wallets, so both
  limits moved from 720 to 740. All 327 cards fit the header at 568, 640, 660, 667, 720 and 740, and with five-digit
  wallets at 667 to 844.
- **L3:** the locked Fort shows the trophy and "400" alone up to 780 px (at 740 and 770 it showed "War Path Bronze" with
  the 4 cut and no 400).
- **L4:** with Auto-fill in the Army head, the decks' card glyph gives way up to 720 px. More now ends at the head's edge
  at 568 and 640 (it was 21 and 22 px past it).
- **L5:** while a try-on's card shows, the name and title it stands over are hidden, and "Trying on" stands over the
  frame's vine, which had covered it. Checked at 568x320, 844x340, 667x375 and 844x390.
- **L7:** the search tip keeps two lines at 568x320 and 740x330, and the plate still clears the top bar (60 px against
  40). The longest tip is two lines too.
- **Also from the sweep:**
  - a band slot under 40 px drops its corner glyph up to 690 px, since at 640 the Fort's "125" read "12" under its
    wall badge;
  - Home hides the trophy bar's reward art up to 660 px, since at 640x360 it stood on "1,020".

Left for later:
- The pinned "not listed" row's note at 568x320 (in `ALLOW`).
- A found player's trophies row over their banner at 1280x720 (by design, like yours).
- The warm-up VS's long level pill touching the VS emblem at 568 and 640 px.
- The sweep's header entry now covers 640/720/740x360 too.

Checks: typecheck (both configs); lint on the changed TS files; vitest `src/ui`, `src/dev`, `src/visuals` and
`src/render` (framing included). e2e, Chromium: `overlap`, `army`, `forts`, `customize`, `simple-customize`,
`simple-vs`, `level-step-vs`, `matchStory`, `simple-result`, `simple-profile`, `modes`, `simple-home`, `homeLive`,
`short-phones`, `gallery` and `simple-army` all pass (376 + 107 + 91 after the last changes). WebKit was not run.

READY FOR REVIEW 8a489401 (SMALL-FIXES-5)
