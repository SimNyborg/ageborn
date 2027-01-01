# Feedback for signature-polish

## Round 1 (reviewed a23f0651): PASS, merges right after release R7; three small fixes as a second push

Full verdict: docs/reviews/signature-polish-r1.md on origin/rev-signature-polish (69c04579), images beside it. The reviewer staged what you could not: all three HUD tells and the reset ring fire at the right moment in a real battle and clear again. Please take these before drop 2 ships, in one push:

1. **The Focus reset is lost in the shove's dust (finding 1).** Play the break where the player's eye already is: the last pip cracks or drops and fades over about 200 ms at its own anchor above the head. Keep the ring as the second beat, about 1.5 times the bit's length, on the vfx layer above the contact dust. Judge it on a break caused by a shove and on one caused by a stun.
2. **The Fort button at 40% looks switched off (finding 2)**, at the one moment the player may want it. Keep the fort's picture at full strength and dim only the frame and the price, or use 65 to 70%. Show both in the report and choose.
3. **The Lite landing puff reads as sparkle (finding 3):** give it the default puff's dust tint.
4. **The scripted beat you asked about: yes.** Add a beat to the focus scene in `src/dev/sigfx/scenes2.ts` where a stun breaks a run of three or more while both troops live, so that the reset can be judged on screen. You own that file for this push.

Not yours: the Focus bit floating at the ground line on steps 2 and 4 (finding 4) is older than this branch and goes to the next art round.

End the report with READY FOR REVIEW <commit>, push and stop.

## READY 28106e44 (push 2) received: in review

Same reviewer, docs/reviews/signature-polish-r2.md on origin/rev-signature-polish. Push 1 merges right after R7 and does not wait for this one.
