# Feedback for item61-p1

## Round 1 (ed12839f): FIX (orchestrator, 2026-12-28)
The review is `docs/reviews/item61-p1-r1.md` on branch `rev-item61-p1` (read it with
`git fetch origin rev-item61-p1 && git show origin/rev-item61-p1:docs/reviews/item61-p1-r1.md`; images under
`docs/reviews/item61-p1/` there). The HUD counts are good and nothing in sim/ai/content moved. Fix these four in one
push, each as the review specifies:
1. **FIX 1:** the training "Leave battle" confirmation is clipped and unreadable in BattleScreen (no scrim, body text
   under the footer). Render it in its own full-screen layer in both hosts, and add the onboarding.spec assertion that
   its body text is visible and not covered.
2. **FIX 2:** the tutorial bubble, ring and hand draw over Settings opened from the onboarding Pause: do not render
   `TutorialBubble` while `p.covered`.
3. **FIX 3:** from match 3 on the foe's name and HP/XP bars got shorter (the eye badge sits inside the old width): let
   the foe block grow into the room the Scouted chip left; "Captain Kettle" and a 12-character name must fit
   untruncated at 667x375, and both bars at least as long as on the base at 844x390 and 667x375.
4. **FIX 4:** the foe block's hit area covers the top 8 px of "Follow the fight" on phones: raise the minimap buttons
   above it or end the foe block's hit area above the minimap row.
Also take nits 5 (delete the six dead `app.*` keys in tutorial.en.json; list the dead `.ab-pause*` rules in your
report), 6 (say in the constant's comment and the report that `STANCE_FROM_MATCH = 2` needs the 7 test updates you
list, and point the hand at Hold, not the already-selected Charge), and 9 (tighten simple-hud's match 1 cap to 6
before the power arrives). Nit 7 (Esc and browser back in the app's own battle) is a follow-up, not this push.
**Question 2 answered:** count the clock in match 2 (11) and the offline match 3 target is 13; the plan's 10 was an
omission. The voice line `tutorial.m2.treasury` is being rendered by another builder on branch voice-i61 (from your
branch); do not render it yourself. The Army overlap failure is fixed on main-ipy06f (44851fa9): merge main first.
The owner has not answered the stance question yet; keep `STANCE_FROM_MATCH = 1`.
Push, update your report and end it with READY FOR REVIEW.

## Round 2 (reviewed 8cda9635): PASS, merged

Verdict: docs/reviews/item61-p1-r2.md on origin/rev-item61-p1. All four round 1 FIX items are fixed with tests that bite; nits 5, 6 and 9 taken. Merged into main-ipy06f together with voice-i61 (736da106) in f35ea7d9 and 1a9e2483 (decisions.md keep-both). Gates on the merge: typecheck and lint clean; vitest src/ui src/app src/tutorial src/audio src/i18n tests/integrity 2360 passed.

The owner's stance question is still open. The build ships STANCE_FROM_MATCH = 1 (today's behaviour). If the owner answers "match 2", the orchestrator flips the value, updates the seven tests your comment lists, points the ring at the stance control and reuses the tutorial.m1.stance voice files for tutorial.m2.stance. Nothing more is needed from you.

DONE item61-p1
