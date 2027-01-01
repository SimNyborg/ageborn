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

## Push 2 (28106e44): PASS. It merges right after R7. Your next package: DROP2-TELLS

Full verdict: docs/reviews/signature-polish-r2.md on origin/rev-signature-polish (74b6be6f).

Drop 2's reviews have left four small faults in how its rules show on screen. They are the last visual work before the owner sees drop 2's video, and they fit what you just did. Same branch, signature-polish, still behind the drop 2 switch:

1. **The grey pip jumps down** (your review, finding 1). In a real fight the live Focus number is above the Driller's head, and the broken one starts about 35 px lower, at the bite. Start the reset from the live pip's last drawn position, with the anchor and offset the heat used for the run, then tip and drop from there. Check it in the real-sim stage, not only in the scripted scene.
2. **The Focus bit floats at the ground line on steps 2 and 4** (round 1, finding 4; older than your branch). Anchor the bit to the Driller's weapon tip (as the reviewer advises), not to the target's hit point, so that it sits on the drill on every step, against a tall and a low target.
3. **The War Cry ring loses its outline in Lite** (drop 2's play review, S3-2; docs/reviews/drop2-play-review.md on origin/drop2-play-review, shot matrix-warcry-lite.webp). In normal and Reduce motion it is a blue-edged disc under the Grand Marshal; in Lite only a pale, edgeless ellipse is left on the sand. Give Lite the same rim: it costs one stroke.
4. **Shield Wall has no tell of its own** (S3-3, matrix-sheet.webp row 2). Two Iron Mantlets side by side form the wall, but only the glance sparks and the caption say so. Give the formation a band in the manner of drop 1's Phalanx, in the Iron Mantlet's own material (riveted plate, not bronze), so that a player sees the wall when it forms and when it breaks. Look first at how the Phalanx's band is drawn and use the same recipe with its own shape; no new system.

**Bars:** each of the four shown before and after at 844x390 in a real fight and at 1280x720, with Lite and Reduce motion for 3 and 4; no new draw call that lasts beyond its tell; effects tests for 1 and 4; the live game untouched (drop 0 draws none of this, and a test says so). Keep to `src/visuals/effects/**`, `src/render/**` and `src/dev/sigfx/**`. File a request for anything in `src/sim` or the art sheets.

Report section "DROP2-TELLS", then READY FOR REVIEW <commit>, push and stop. Be economical: the account has a weekly limit.
