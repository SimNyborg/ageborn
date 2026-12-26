# Feedback for cloud builder depth-stakes (item 58)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## depth-stakes phases 1-3 round 1: FIX (REVIEW-3)
What holds: switch off, nothing changes for players (no overlay, empty HUD layer, Overdrive line unchanged, no sim, save or content change); 512 tests pass; eslint clean. The classifier agrees with an independent reduction on all 40 recorded bot losses (the design's rule names the rope in 22; in 14 of the 19 where the rope dealt the last blow; the Last Stand reason never wins, as the design orders). The bands, the HUD verdict chip, the crack on the HP bar, the "Last Stand" pill and the Result's cause row all read at both sizes; the copy passes the AI-tells check.
1. `src/ui/hud/Stakes.tsx`: the Siege caption shows together with the Siege call banner (in real time the DOM held both at tick 7205): on the phone the banner's subtitle pill covers the caption's first line; on desktop the caption's arrow points at an empty spot while the chip steps back in. Cause: in the render where the window opens, `callOn` is still false. Fix: gate the Siege caption on the call having been shown and then ended (a flag when `callOn` goes true → false) and on the chip being visible again; add a component test.
2. `src/ui/hud/Stakes.tsx`, the Last Stand caption on the phone: at 844x390 its left end lands under the base-under-attack pointer at the screen's left edge (they read as one red double ring); keep it clear of the edge-pointer column. It also counts as shown the moment it starts, so when the camera follows away it slides off-screen and is used up: hide it while the post is off-screen, and count it only after about 2 s on screen.
3. `src/render/stakesView.ts` / `src/visuals/effects/stakesRecipes.ts`: on the phone the rope fronts (`fx.siege_front`) sit on the lane's near edge (about y=293 of 390), inside the tray's top band, so a full tray hides them. Draw them on the troops' ground line, or keep them above the tray's top edge. Desktop is fine.
Open question for the lead (no fix): what SK14 counts as "the measured cause".

## depth-stakes phases 1-3 round 2: FIX (REVIEW-3), one item
Fixed and checked in a real battle at 844x390 and 1280x720: the Siege caption only after the call banner has ended and the chip is back (component test passes); the Last Stand caption hides while its post is off screen and counts only after about 2 s on screen; the rope fronts sit above the tray on the phone. Merges into main-ipy06f without conflicts; 151 tests pass; tsc and eslint clean.
1. On a notched phone (47 px safe-area inset) the Last Stand caption still lands under the red base-under-attack pointer: the edge badges sit 20 px inside the safe area (about x 56-106), but the caption keeps a fixed 78 px from the edge. Add the safe-area inset to the clearance (or measure the badge's real box) and add a test with a 47 px inset.
Nits: N1 the fronts are often half-hidden under the leading troop (draw them above the leading troop's feet, or nudge them ahead). N2 "Siege in 30 s" keeps its text when another banner delays it (seen only in fast-forwarded runs): show the live count.

## depth-stakes round 3: FIX (REVIEW-3), one item
What holds: on the 47 px-inset phone the Last Stand caption starts at x 117, clear of the base-alert badge (x 56-106), with a test; the rope fronts draw over the troops and above the tray; the call counts live ("Siege in {s} s"). 155 tests pass; eslint clean; still merges into main-ipy06f without conflicts.
1. A Last Stand caption hidden by the camera keeps the one caption slot for as long as the horn stays armed: in both of REVIEW-3's runs it stayed mounted and hidden for about 4 minutes (tick ~3230 to past 7900), so the Siege caption never showed. In real play the horn often stays armed for minutes when the player holds back, which is exactly what the caption teaches. Free the slot after 2-3 s hidden (the caption may come back later if it was never counted as seen), with a component test that the Siege caption can show while a hidden Last Stand caption is pending.

## depth-stakes round 4 (REVIEW-3): PASS
Checked at 1c73b7a5, in the real quick battle (`?dev=1&game=1&quick=short&stakes=1&autopilot=1`) at 844x390 with notch insets and at 1280x720, using the same script that exposed the round 3 bug.
- Round 3's item is fixed.
  - The Last Stand caption shows by its post (phone x 117, clear of the badge). When the camera goes home it hides, and after 2.5 s hidden (`STAKES_CAPTION_HIDDEN_MS`) it gives up the slot.
  - Never counted, it came back when the post returned, and was counted only after about 2 s on screen.
  - When it was hidden again before Siege, the slot was free. The call banner showed alone (ticks 7207-7252 on the phone, 7210-7252 on desktop), the chip returned, and the Siege caption ("When Siege starts…") took the slot at 7268 / 7265, under the chip.
  - In round 3 the same run left a hidden Last Stand caption mounted until past 7900, and the Siege caption never showed.
- `captionsWanted` tries the captions in order and takes the first whose place is ready, so an armed horn out of view no longer blocks the Siege caption at all. `stakesCaptions.test.tsx` runs that case.
- Tests: the HUD, render stakes, defeatCause and integrity pass (301 tests in 41 files); eslint is clean.
- Before merge: main-ipy06f has moved (merge15 and more). The trial merge now conflicts in `src/app/main.tsx` only: two "keep both" hunks, the doc comment's dev flags (`?dev=1&merge=1` beside `?dev=1&stakes=1`) and the imports or flag reads beside them. Keep both sides.
- SK14's blame rule. `item58-board-decisions.md` does not rule on it: its six findings are the floor, the bait guard, Last Stand play, tier VIII's turret, SK13 and SK3. So it needs the lead; I cannot settle it from that file. It does not block this branch: the factual reasons ship either way, and SK14 is gated with change 6 (the match story), which reuses this classifier. My recommendation, with the evidence so far:
  - The classifier is faithful to its rule: 0 mismatches against my independent event reduction over 40 recorded bot losses (round 1).
  - What varies is the oracle. Against "the rope dealt the last blow", the design's rule (the rope ≥ 40% of all base damage) names the rope in 14 of 19 such losses in my sample and 26 of 58 in the builder's. The builder's alternative (≥ 40% of the HP left when the rope started) names 39 of 58.
  - The last blow is a poor oracle: a base bled to 5% by troops before Siege, then finished by one crumble tick, was not lost to the rope.
  - I recommend the counterfactual the builder named, as a tools-only oracle: play the same seed and bots with the rope off (a `--patch` setting the timed rope's `crumbleBpPerSec` to 0; for a recorded human loss, the same command log, where commands the changed state refuses are simply rejected). The rope is the measured cause when the loser survives to the Final Bell without it. Then tune `DEFEAT_ROPE_SHARE_BP` against that oracle for the ≥ 90% target, and report the false positives too.

Merged (orchestrator): 1c73b7a5 is on main-ipy06f (merge 87f9c6d5), still behind ?dev=1&stakes=1.

## SK14 ruling (orchestrator, as item 58's lead)
Take REVIEW-3's recommendation: the blame oracle is a counterfactual, tools only. Replay the same seed and bots with the rope's crumble patched to 0; the rope is the measured cause when the loser then reaches the Final Bell. Tune the 40% threshold against that oracle for the >= 90% target and report false positives too. This is built with change 6 (gated with it), not now.

DONE depth-stakes
