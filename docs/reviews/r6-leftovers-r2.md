FIX 8fe28ca6 (head 92f79aa4)

# R6-LEFTOVERS review, round 2 (push 2)

Only what changed since c4738694, on a production build (`vite preview`, `/ageborn/`), Chromium, 667x375, 844x390 and
1280x720, plus one older path that push 2 made me look at again (finding 1). R7 (7e9d507a) was the comparison build.

**Verdict: FIX, one finding.** The four round-1 follow-ups work, but Escape in match 2 now closes the War Council
**and** pauses the battle. R7 does not do that. The cause is item 5's Escape handler from push 1. I missed it in round 1
because I checked Escape only in match 1, which has no Council. The rest are minor points or nits that can follow.

## Checks

| Check | Result |
|---|---|
| `npm run typecheck`, `npm run lint` | pass |
| vitest `src/tutorial src/app/test src/audio tests/integrity` | 107 files passed, 1 skipped (1,070 tests) |
| e2e Chromium `tutorial-hand`, `onboarding`, `simple-hud` | 14 of 14 passed |
| Match 2 in real time, following the Economy beat to the end, at all three sizes | the pick line comes, it is voiced once, and the beat ends on the research (below) |
| Match 2 in real time, ignoring the beat, at all three sizes, with the Council opened at 1:58 and closed at 2:07 | no card ring on the sheet; the hint came back when the sheet closed (below) |
| Reduce motion on the tap hand | still animates, on R7 as on this branch (finding 3) |

**Following the beat.** 844x390: the beat shows at 1:15. Council at 1:17, Economy at 1:21, and the line becomes
"Granary: tap it when you can pay." with the ring on "Need N" and no hand (`pick-line-844.webp`). The ring stays past
the old 12 s. At 1:33.8 the player can pay: the hand comes back onto the Granary. Tap, tap again, research starts, and
the beat ends at 1:38. 667x375 is the same (pick line at 1:21, research at 1:35-1:39). The narrator log shows
`m2.treasury` voiced once (3.95 s), then `m2.treasury.pick` voiced once (2.41 s), then nothing more for the beat. At
1280x720 the player could already pay at 0:27, so the beat came early and ended on the research at 0:40 without the
pick line. That is right: "when you can pay" would be wrong there.

**Ignoring the beat.** It shows at 1:15-1:16 and lets go at 1:27-1:29 at every size, as in round 1.

**Council over a due card hint.** The turret hint was due at about 2:05 while the sheet was open. Nothing rang the
sheet at any size. At 844x390 the hint showed once the sheet closed (2:07). At 667x375 and 1280x720 its 4 s had run out
first and it was dropped, as the report says.

## Findings

1. **FIX. Escape with the War Council open in match 2 also pauses the battle.** What: in the app's own battle (the
   onboarding matches), the Escape that closes the Council sheet also opens the Pause card. 1280x720, match 2, Council
   open: R7 gives sheet closed, still running; this branch gives sheet closed, paused. A second Escape resumes. At
   844x390 it paused in the middle of the real-time run, and the returning turret hint's bubble drew over the Pause
   card (`escape-council-pauses-844.webp`). Where: `src/app/ui/BattleScreen.tsx` (item 5's `onKey`). It relies on the
   HUD's `preventDefault` having run first. Both listen on `window` in the bubble phase, so order of registration
   decides, and the HUD's keyboard effect can register after the screen's. Why: the brief's rule for item 5 was that
   nothing else loses its Escape, and the Council is the HUD's most common Escape target in match 2. Fix: in
   `onKey`, return early while `root.current?.querySelector('[data-testid="hud-council-sheet"]')` is present, as for
   the mount popover. More robust: defer the toggle with `queueMicrotask` (or `setTimeout(0)`) and act only if
   `e.defaultPrevented` is still false, so every HUD Escape consumer wins regardless of order. Add a
   `battleScreen.test.tsx` case (Council open, Escape closes it and does not pause) and the same check to
   `tutorial-hand.spec.ts` or `simple-hud.spec.ts` in a real match 2.

2. **Minor. The hand that taps "Tap again to research" covers that label.** When the player taps the Granary once, the
   hand returns onto the pick and sits on the green "Tap again to research" chip: "Tap again t…arch"
   (`hand-over-tap-again-844.webp`). Fix: while `hud-pick-confirm` (or the pick's confirm state) is shown, add the chip
   to the hand's avoid list, or aim the tap at the pick's icon on its left.

3. **Minor, older than this package. Reduce motion does not stop the tap hand.** With `settings.reduceMotion` on, the
   hand's computed `animation-name` stays `ab-tap` on R7 and `ab-tap-down` here, and its transform keeps changing.
   `[data-reduce-motion]` in `app.css` lists `.ab-hand-ripple` but not `.ab-hand`, and the `prefers-reduced-motion`
   block lists neither. The new `.ab-hand--down.ab-hand--tap` rule does not make this worse, but it would beat a plain
   `[data-reduce-motion] .ab-hand` rule on specificity. Fix: add `[data-reduce-motion] .ab-hand.ab-hand--tap,
   [data-reduce-motion] .ab-hand--down.ab-hand--tap { animation: none; }` (specificity at least that of the `--down`
   rule), the same inside `@media (prefers-reduced-motion: reduce)`, and keep the hand at rest on its target. There is
   no separate Lite rule for the hand; Lite keeps it animated, which is fine.

4. **Nit. The hand from above hides the gold counter while the text speaks of gold.** It looks right: it points down
   onto the Council button, the tail points at it, nothing is upside down, and left and right read correctly. But at
   667x375 and 844x390 it covers the gold figure and its rate for the whole first step
   (`hand-down-council-667.webp`), just as the line says "earns more gold", and the player is watching whether they can
   pay. It does not stop anyone, so it is a nit. Fix: let the gold readout draw above the hand (z-index) or fade the hand
   to about 50% where it crosses `hud-gold`. Coming in from the upper right, over Evolve, would also work.

5. **Nit. A tutorial bubble can draw over the Pause card.** Seen only through finding 1, but a prompt that becomes
   current while the battle is paused shows above the Pause card. Fix: hold prompts while the app's Pause card is up (as
   the bubble now does under the Council sheet).
