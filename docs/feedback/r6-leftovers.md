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
