PASS a3b69e14 (head c4738694)

# R6-LEFTOVERS review, round 1

Reviewer on `rev-r7-parity`. Brief `docs/briefs/r6-leftovers.md`, items 6-8 and the two answers in
`docs/feedback/r6-leftovers.md`, report `docs/reports/cloud-r6-leftovers.md`. Production build of c4738694 served with
`vite preview` at `/ageborn/`; Chromium at 667x375, 844x390, 844x340 (through the e2e spec) and 1280x720.

**Verdict: PASS.** Items 1-3 and 5-8 do what the brief and feedback ask, the gates are green, and three mutations turn
the new tests red. Two minor findings should be fixed soon after the merge; neither makes match 2 worse than it is
today on R6 or R7. No sim rule, golden, content hash or save version changed (`git diff --stat` of `src/sim`,
`src/content`, `src/save`, `src/ai`, `src/core` and `tests/fixtures` against the merge base is empty), and the
`m2.stance` beat is untouched.

## What I checked

| Check | Result |
|---|---|
| `npm run typecheck` (both configs), `npm run lint` | pass |
| vitest `src/tutorial src/app/test src/audio src/capsule src/ui/components tests/integrity` | 145 files passed, 1 skipped (1,459 tests) |
| e2e Chromium: `tutorial-hand`, `flows`, `capsule-card-back`, `simple-capsules`, `onboarding`, `simple-hud` | 34 of 34 passed (3.1 min) |
| Mutation: drop the card tip's Escape listener (`ClassIcon.tsx`) | `cardTipEscape.test.tsx` fails |
| Mutation: drop the `latestTick` fallback (`director.ts`) | 2 of 7 in `r6Leftovers.test.ts` fail (the 1:15 case and the hint wait) |
| Mutation: disable the battle screen's Escape effect (`BattleScreen.tsx`) | the new `battleScreen.test.tsx` case fails |
| Match 2 in real time, a player who taps the first three cards every 0.5 s, 844x390, 1280x720, 667x375, once ignoring the beat and once following it | see item 1 below |
| Escape in the app's own battle (match 1, 1280x720) | Escape pauses, Escape resumes; with Quit's confirm open, Escape closes only the confirm and the battle stays paused; with Settings over the battle, Escape closes Settings and leaves the Pause card; the next Escape resumes. No page errors |
| Quote tiles: all 40 quote texts put into a real summary tile's picture (the production CSS, `:has(.cos-qb)` rule live) | 0 cut, 0 broken words at 667x375, 844x390 and 1280x720 (4 lines at most on phones, 2-3 on desktop) |
| Voice line | the two new files exist (28,577 and 22,291 bytes, 3.46 s and 3.47 s by ffprobe), match the manifest's `bytes`, `altBytes` and `seconds`; the manifest text equals the new string in `tutorial.en.json`; the old two files are gone and nothing references them. I could not listen to the audio here |

## Item by item, as a player

1. **The Economy beat (item 7).** Real-time match 2 as a spender: the scroll beat at 0:21 (gone at 0:25), the Evolve
   hint at 1:09-1:12 when it fires, the Economy beat at 1:15-1:16 at every size, let go at 1:27. No overlap with the
   scroll beat, the Evolve hint or Last Stand in any run: the wait-out-a-hint rule holds (at 1280x720 the Evolve hint
   ended at 1:11.7 and the beat came at 1:15.0). The bubble never touched the gold readout or a card price while the
   Council was closed (checked every 0.4 s, all three sizes). Following it: tap Council, tap Economy, and the ring
   frames the Granary's "Need 58" with no hand (`economy-need-ring-844.webp`). **Does pointing at "Need N" help?**
   Yes: it shows where the pick lives and the price counting down, and there is no dead tap. What undercuts it is
   the timing (finding 2).
2. **Hand and bubble (item 6).** The spec covers every targeted beat and hint on all four screens, with the Council
   open and closed, and passes; my real-time runs found no overlap either. One case the spec does not cover is
   finding 1.
3. **Escape (items 3 and 5).** As in the table. The HUD aiming modes, the emote wheel and the fort/power cancel all
   `preventDefault` before the window bubble phase, and the age dialog stops propagation on its own element, so they
   keep their Escape. The mount popover is checked explicitly. I did not drive those last ones in a browser.
4. **Quote tiles (item 2).** Whole words everywhere. On landscape phones "Future historians will argue about this."
   takes four lines in a taller picture, as the report says.
5. **Turret hint (item 8).** "Their turret shreds melee. Try ranged troops." frames the Pebbler in the Stone Age
   (`turret-hint-844.webp`).

## Findings

1. **Minor. A card hint points into the Council sheet when the sheet covers the tray.** What: with the War Council open,
   the turret hint (and in principle the Heavies hint, which shares `trayRoleSlot`) still rings the tray slot's screen
   position, which is now under the sheet: the ring frames the sheet's Back arrow and the first research pick, and at
   667x375 the bubble lies over the hidden card row. Seen at 2:05 of match 2 at 844x390 and 667x375 after the player
   left the Council open (`turret-hint-council-open-844.webp`). Why: the player is told to "try ranged troops" with a
   ring on a research card; tapping it selects research. The same was true on R6 for the old card-2 target, so it is
   not new, but this package owns the retarget. Fix: in `TutorialBubble.tsx` (or where the prompt's target resolves),
   treat a `card*` target as hidden while `hud-council-sheet` is open: show the text without ring or hand, or hold the
   hint until the sheet closes (hints last 4 s, so holding is simpler). Add a Council-open case for a card-targeted hint
   to `tests/e2e/tutorial-hand.spec.ts`.

2. **Minor. The Economy beat lets go just before a player who followed it can pay.** What: `poorTicks` (12 s) counts from
   the beat's first ring, so a player who taps Council and Economy by about 1:19 watches "Need N" count down and then
   loses the ring at 1:27. In my run they had 112 of 150 gold, about 6 s short; nothing comes back, so the last step
   ("Tap again to research") is never prompted. A spender who ignores the beat is let go at the same 12 s, which is
   right. Fix: in `director.ts`, apply `poorTicks` only while the beat's ring is still on the Council button (the player
   has not opened the Economy line); once it is on the pick, let the beat's own 30 s `timeoutTicks` apply, so it ends on
   the research starting or at 1:45. Add the case to `r6Leftovers.test.ts`.

3. **Nit. The bubble keeps saying "Open the Council" once the Council is open.** On the Economy line the ring sits on
   "Need 58" under the text "Open the Council: Economy research earns more gold". It still reads, but the next
   instruction is missing. Fix (copy, later): a second line key for the pick step, for example "Granary: tap it when you
   can pay." (copy guide decides), shown when the ring moves to the pick.

4. **Nit. At phone sizes the tap hand on the Council button is mostly below the screen edge** (only the fingertip shows
   at 667x375 and 844x390), and the bubble's tail lands on the gold readout above the button, so the beat can read as
   being about the gold counter (`economy-beat-667.webp`, `economy-beat-844.webp`). Fix: for a target in the bottom
   corner, bring the hand in from above-right, and put the tail over the ring's centre (clamped to the bubble).

## Shots

In `docs/reviews/r6-leftovers-r1/`: `economy-beat-844.webp` (1:15, Council closed), `economy-need-ring-844.webp` (the
ring on "Need 58"), `economy-beat-667.webp`, `turret-hint-844.webp`, `turret-hint-council-open-844.webp` (finding 1).
