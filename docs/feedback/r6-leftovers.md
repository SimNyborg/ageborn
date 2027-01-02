# Feedback for r6-leftovers

## Additions from R7's flows review (2027-01-01): three tutorial fixes, items 6-8

R7's flows review (docs/reviews/r7-flows.md on origin/rev-r7-flows, findings 1-3) found three live bugs in match 2's tutorial. All three were already in R6 and no wave 2 package owns them, so they join yours. They merge with the rest of your package, after R7 ships. Do them after items 1-3 and 5; item 4 still waits for SHORT-PHONES.

6. **The hand covers the line it points from** (`m2.scroll`, `src/app/ui/TutorialBubble.tsx`). At 844x390 the hand on the minimap sits on "Drag the field or tap the map" and hides "or t". Shot: docs/reviews/r7-flows/m2-hand-over-text.webp. Rule to build: for every beat and hint, the hand and the bubble's text never overlap, whatever the target's side. Prove it with a test over all beats and hints that have a target at 844x390, 844x340, 667x375 and 1280x720, not only this one.
7. **The Economy beat comes too late, then covers the gold it talks about** (`m2.treasury`). It waits until the player can pay for the income research, and a beginner who keeps spending never banks 120 gold: it came at 6:14 and 6:51 in the review's two runs. Shot: docs/reviews/r7-flows/m2-treasury-bubble.webp (the bubble also hides five card prices, and the hand hides the word Council).
   - It must show by about 1:15 of match 2 at the latest, and earlier when the research is affordable (keep `afterTick: sec(15)` for that). Add a time fallback to the trigger in `src/tutorial/director.ts` rather than a second beat.
   - A player who cannot pay yet must still be able to follow it to an end: it may not point at something that does nothing when tapped, and it may not nag. Choose the answer, and say in the report what a player with 20 gold sees from the first ring to the last.
   - It must not land on top of another beat or the Evolve hint at that time; check the order of match 2's beats in a real-time run.
   - The bubble stays clear of the gold readout and the card prices, and is no wider than its text needs.
8. **The turret hint names a card that is not in the tray** ("Their turret shreds melee. Try Pebblers.", shown in the Bronze Age next to the Javelineer). Change `tutorial.hint.turretShredsMelee` to say the role, for example "Their turret shreds melee. Try ranged troops." (docs/copy-guide.md decides the wording), and point the hint at the player's first ranged card in the tray instead of always at card 2. The narrator speaks this line, so render its voice again with the recipe in tools/audio/README.md ("Narrator voice", `render.py --only tutorial.hint.turretShredsMelee`; docs/requests/i61-p1-voice-lines.md shows the last time it was done). If the voice model cannot be downloaded in your container, leave the new text in a request under docs/requests/ and keep the old string, so that the narrator never falls silent.

**Extra paths you own for this:** `src/app/ui/TutorialBubble.tsx` and its styles, `src/tutorial/{director,hints}.ts`, the `m2.scroll` and `m2.treasury` lines and the `turretShredsMelee` entry in `src/tutorial/scripts.ts`, that one string in `src/i18n/tutorial.en.json`, and that line's voice files and manifest entry. SWITCH-READY has changed the `m2.stance` beat in `scripts.ts` and both tutorial test files on its branch: leave those lines alone and put your tests in a new file (for example `src/tutorial/test/r6Leftovers.test.ts`).

**Verify:** a real-time first run of match 2 at 844x390 and 1280x720 with screenshots of the three moments, before and after; `onboarding.spec.ts` and `simple-hud.spec.ts` in Chromium; `src/app/test/narration.test.ts`. No sim rule, golden or content hash changes.

## READY a3b69e14 received: in review

The review runs on origin/rev-r7-parity (docs/reviews/r6-leftovers-r1.md). The package merges after R7. Your two questions:

1. **Item 7 for a player who cannot pay:** keep what you built (ring without a hand on "Need N", let go after 12 s, never back). The beat's job is to show where the Economy pick lives, and 12 s is short. The reviewer plays it once as a spender and may still ask for a change.
2. **The wait-out-a-hint rule on all of match 2's free-order beats:** yes, keep it for all of them. One prompt at a time is the rule.

**Item 4a (the Album's place after Card detail):** SHORT-PHONES has passed its review and merges to main-ipy06f right after R7. Do 4a as your second push when this file says it has merged. Stop until then.

## Round 1 (reviewed a3b69e14): PASS. It merges right after R7; four follow-ups as push 2

Full verdict: docs/reviews/r6-leftovers-r1.md on origin/rev-r7-parity (117ebf16), shots beside it. Clean work: gates green, three mutations caught, and the beats land where the brief wanted them. None of the findings makes match 2 worse than today, so push 1 merges as it is. Push 2, on the same branch:

1. **A card hint waits while the Council covers the tray** (finding 1). The ring must never frame something else than what the text names. Hold the hint until the sheet closes; the hand spec gets a Council-open case for a card target.
2. **A player who follows the Economy beat is not dropped** (finding 2): the reviewer had 112 of 150 gold when the ring went away. `poorTicks` counts only while the ring is on the Council button; once it is on the pick, the beat's own 30 s apply. That replaces the "12 s and never back" I accepted earlier, for this case only.
3. **The second step has its own words** (finding 3): a short line when the ring moves to the pick, for example "Granary: tap it when you can pay." docs/copy-guide.md decides. It is a new voiced line, so render it with the recipe you used for the turret hint.
4. **The hand and the tail on a target in the bottom corner** (finding 4): the hand comes in from above right so that it is on the screen, and the tail points at the ring's centre, not at the gold counter.
5. **Item 4a** (the Album's place after Card detail) when SHORT-PHONES is on main-ipy06f, which happens right after R7. If it is not there when 1 to 4 are done, push without it and say so.

End with READY FOR REVIEW <commit>, push and stop.

## Pushes 3 and 4 (304c3dd2): PASS, merged into the next version; push 5 (orchestrator, 2027-01-02)

Good work on Escape and the album. At the merge I put `group !== 'support'` into `turretShredsMelee` myself, so that no player is told to send a Friar at a turret. Push 5, on top of main-ipy06f once it moves past 86d38206:

1. **The turret hint for the players it is meant for (findings 1 and 2).** When the tray has a troop that outranges the turret, name the one with the longest reach. When it has none, the hint is instead about how to attack: hold the army at the line, then push together, with the arrow on Hold. Find the words with docs/copy-guide.md (the review's "Their turret shreds melee. Hold, then push together." is a start) and check first in the sim that the advice is true: the same gold sent as a trickle and as one push against each age's shortest and longest turret. If the Hold button is not on the screen yet for this player (`STANCE_FROM_MATCH`), the fallback does not show. It gets one narrator line in Lewis' voice, like the others.
2. **The voice lines follow the same rule:** no supports, and only cards that are in the live game or in a drop we ship (the Future's drop-3 cards may stay). Remove the files that nothing plays.
3. **Respell** the names the review lists if the voice says them wrong; you can check with the phonemes the tool prints. Say in the report which you changed.
4. **Small screens:** at 568x320 the red "base under attack" button lies over the Pause panel's title and its Retreat button. Nothing of the battle's HUD may lie over the Pause panel, at any size. Add it to `overlap.spec.ts`.

End with READY FOR REVIEW <commit>, push and stop. The review in full:

PASS 304c3dd2 (head 35898761; push 3 56a48179 on main-ipy06f 86d38206)

### R6-LEFTOVERS review, round 4 (pushes 3 and 4)

Production build of 35898761 (`vite preview`, `/ageborn/`), Chromium. Nothing here blocks the next version. Two minor
points about the new turret hint follow. No sim rule, content hash or save version changed (`git diff --stat
86d38206..35898761` on `src/sim`, `src/content`, `src/save` is empty).

#### Checks

| Check | Result |
|---|---|
| `npm run typecheck`, `npm run build` | pass |
| vitest `src/tutorial src/app/test src/audio src/ui/screens/collection tests/integrity` | 109 files passed, 1 skipped (1,121 tests) |
| e2e Chromium `escape-council`, `album-place`, `album` | 10 of 10 passed |
| 1. Escape, match 2 in real time (844x390, 1280x720) | Council open: Escape closes it and the battle keeps running; the next Escape pauses; the next resumes. Same at both sizes |
| 1. Escape in a Ranked battle (1280x720) | three Escapes, the battle keeps running and no Pause card shows |
| 2. Album, 844x390, scrolled, card opened, Back | the same card at the same height (Δy 0) and the Cards tab selected: plain; with the Missing filter (filter and the 416 tiles kept); with the phone turned to 390x844 and back while in the detail. A new visit (Home, then Progress > Feats > Cards again) starts at the top with no filter |
| 3. Turret hint, match 2 in real time, a spender, 200 s at 844x390 and 1280x720 | never shown (before this push it fired at about 2:05 in Stone) |
| 4. The 32 lines | all 32 keys in the manifest, every `.ogg` and `.m4a` on disk with the listed byte size; 3.02 s to 3.77 s; `altGain` -0.38 to -1.83 dB, no outlier. Played lines are fetched when they play (the narrator log shows the hint's `start` 0.1 s after its prompt, with no prefetch of the set) |
| 5. Stagger caption | the rule sits in `SignatureCaptions`, which carries nothing without signature content; live has none, so live is unchanged |

I did not drive these in a browser: the mount popover, emote wheel, card info in the HUD, fort aiming and the Hold flag
drag. The report covers them with unit tests and code reading, and the deferred check (`setTimeout(0)`, then
`defaultPrevented`) makes them all win regardless of listener order. Also not driven: an upgrade inside the detail
(upgrades are off in live), and Army or a capsule as the way into the album.

#### The turret hint for a new player (question 3)

A new player owns the Commons and each age's Anti-heavy Rare, and capsules 1-5 add Drum Shaman, Standard Bearer,
Friar, Onager, Log Roller, Field Surgeon, one random Epic and the Mammoth Matriarch. Against their age's turrets
(shortest reach: Stone 220, Bronze 230, Medieval 130, Gunpowder 220), the only starter troops that can ever qualify are
the Longbowman (230) and Crossbowman (220) against the Pitch Cauldron (130), and the Fusilier (240) against the Grapeshot
Gun (220). The Pebbler (200) and Javelineer (210) never do. So in matches 2-5 the hint shows only if the AI happens to
build one of those two short turrets in Medieval or Gunpowder; in Stone and Bronze it cannot show at all. When it does
show, the starter plan puts the Longbowman and Fusilier in slot 2, so the named card and the arrow are right, unless
the player has placed a support in front of it (finding 1).

The most useful true advice for a new player whose melee dies under a turret is not a card but a way to attack: a turret
picks off a trickle one at a time, and the game already teaches Hold ("Hold: gather at the line, then push."). A line
such as "Their turret shreds melee. Hold, then push together." pointing at Hold is true in every age and for every tray
(copy guide decides the words). It could be the fallback when no outranging card is in the tray.

#### Findings

1. **Minor. Supports count as ranged troops, so the hint can say "Send Friar".** What: the filter is `tags.includes
   ('ranged')` plus reach. Friar, Herald and Alchemist are supports (11-16 damage a hit, reach 150-170), yet they
   outrange the Pitch Cauldron (130) and have lines ("Send Friar.", "Send Herald.", "Send Alchemist."). A player with a
   Friar before the Longbowman in the tray would be told to send a healer at a turret. Where: `src/tutorial/hints.ts`
   (`turretShredsMelee`, the `trayRoleSlot` predicate) and `tools/audio/voice/list-lines.ts`
   (`turretOutrangerNames`). Fix: require `group !== 'support'` in both (or `group === 'ranged' || group === 'siege'`),
   prefer the longest reach over the first slot, drop the three support lines, and add a test with a Friar in slot 1
   and a Longbowman in slot 2 against a Pitch Cauldron.

2. **Minor. The hint is now almost never seen by the players it is for.** See the section above. Not a bug: the advice
   is true when it shows. But the hint is meant for matches 2-5, and there it can appear only against two short
   turrets. Fix: either accept it (and say so in the design notes), or add the Hold fallback above when no outranging
   troop is in the tray.

3. **Nit. Six of the 32 lines name cards that are not in the live game** (Night Light, Dish Crawler, Tank Popper, Sky
   Hermit, Lens Ranger, Sunball Thrower: drop cards). They cost bytes on disk only, since lines load when they play. Fine
   if the drops are meant to use them; otherwise filter `turretOutrangerNames` to the live content.

4. **Pronunciation to listen for** (a British Kokoro voice): Atlatl Thrower (AT-lat-ul), Coehorn Crew (COE-horn), Ghillie
   Sniper (GILL-ee, hard G), Cretan Archer (CREE-tan), Fusilier (fyoo-zi-LEER) and Mangonel (MANG-guh-nel). Dreadnought,
   Yeoman and Carbineer are usually fine. Add a `respell` for any that come out wrong when the owner listens.

## HELD-LINE-TIP (b4ddd0cd): passed and merged for R10, with four changes of mine; next is SMALL-FIXES-3 (orchestrator, 2027-01-02)

Telling me that my pattern was wrong, with the table to show it, was the useful part. Your two questions:
1. **No card the player does not own.** The wave tip is the part of the advice they can follow.
2. **Keyed on the pattern, not on Moss.** I replayed every loss where the tip would show with the gather-and-charge script: 45.9% against Moss (15.5% for the same player on a new seed), 32.4% against the others (12.4%). The advice holds there too, so 31% of the other losses is fine.

What I changed (880bc514 on the R10 line):
- At 568x320 the tip's text stood one word wide and eight lines tall beside its button. Your report said "wraps into the narrow column"; that was a fault, and the heavy-gap tip has it on the live game. Under 700 px the button now goes under the text. **Look at the picture, not at the fact that it fits.**
- Shorter lines: "{card} breaks a held line. Gather your army around it, then Charge." and "Add {card} to {age}. Charge with it to break a held line."
- No Open Army button when the card is in the plan already.
- Boomsworth: "Builds turrets early, then shells you from long range." The card list was a disclosure on the retired Conquest screen; its test went with it.

**Next: docs/briefs/small-fixes-3.md.** Start the branch again from main-ipy06f first.

## SMALL-FIXES-3 (ce498e6b): passed and merged for R10, with two changes of mine (orchestrator, 2027-01-02)

- **Army's band:** at 568x320 the slots stand 34 px apart, so your 44 px targets lay over the right edge of the card before them (your report saw it: "a point 21 px right lands in the neighbour"). A tap must go to the card under the finger, so the targets now end in the middle of the gap and keep their 44 px height. A test holds it.
- **The wallet captions** sit beside the chip only under 700 px. Wider screens had room under it, and beside it the Dust caption covers the Amber chip.
- **Dive lines:** your wording is better than mine.

**One thing I could not explain.** In CI run 53248079891 (R8's code on main) `tests/e2e/tutorial-hand.spec.ts:79` failed three times out of three at 1280x720 in Chromium with the Council open: "hint.trickle (gold): no hand". The same code passed in run 53233268728, and R9 passed. Something in the page differs from run to run, and a player could meet it. Find what moves (the gold counter's place or width, the sheet's slide, the opponent's row), reproduce it, and fix the placement or the test, whichever is wrong. Small; start from main-ipy06f again, push to your branch, READY line, stop.
