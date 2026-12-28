# Cloud report: DROP2-STEP4 (drop 2 captures, art and UI review, video script)

Brief: `docs/briefs/drop2-step4.md` on `main-ipy06f` daea4ebe. Branch `drop2-step4`, merged with `main-ipy06f`
c9cac892 before the push. Only new files under `docs/signatures/reports/`, `docs/signatures/video-2.md` and this
report; no `src/**`, `tools/**`, DESIGN, content, save or sim file touched, so live behaviour is unchanged.

## What was done

1. **4a, captures.** 180 frames: 15 shots covering every drop-2 tell of PLAN-2 6.4 (Burn, Focus, Backstep, Tunnel
   under, at their gate and at your gate, Overrun, Rampage, Spotting, Firing Line with Fusiliers and with
   Carbineers, Square) plus Momentum, Phalanx and Wedge on drop-2 troops; each in the dev build and the production
   build, at 844 x 390 and 1280 x 720, in normal, Lite and Reduce motion. Three contact sheets, one per age group:
   `docs/signatures/reports/drop2-captures/{stone-bronze-medieval,gunpowder,industrial}.webp`, with a README that
   lists coverage, method and ticks, and the scripts under `drop2-captures/tools/`.
2. **4c, art review:** `docs/signatures/reports/drop2-review-art.md`. Passed for switch-on, no S1, three S2 (Burn
   flames read as pale spikes and the breath is a second, green fire; the Steam Driller and its Focus heat are lost
   in the melee pile; the Tunnel warning at your own gate is hidden under the base's fort button), four S3.
3. **4c, UI review:** `docs/signatures/reports/drop2-review-ui.md`. Passed for switch-on, no S1, one S2 (the
   Sapper's card detail says "Weak vs Ranged" under a Weak line that says melee at your gate; cause and two fixes in
   `detailCounterClasses`), four S3 (fifteen more class rows the Weak line does not back, "square up" against
   "form a Square", "plough", no drop-2 War Path node).
4. **Video script:** `docs/signatures/video-2.md`, on `video-1.md`'s pattern: 15 shots in about 2:10, each with
   format, seed, decks, scripted orders and the beat's time and place, all found by a seed scan and checked on both
   builds. Not recorded (waits for the owner's formations answer and the play pass).

The play review is not written, as the brief says (it waits for the A2.7 targeting fix).

## Decisions where the brief left a choice

- **"Production" means the owner preview build.** The live build ignores `sig=2` by design (`sigSwitch.ts`), so a
  drop-2 tell can only be seen in production through `vite build --mode preview`. I built it once and served
  `dist-preview` locally; no file of the build was committed.
- **Captain Kettle at Easy, fixed seeds, a scripted side 0 where needed.** Under the autopilot at Normal, Burn,
  Square, Rampage, Spotting and the Tunnel came rarely or at the player's own gate. Easy and a short train order
  make every beat land mid-lane on a fixed tick, which is also what the video needs.
- **One sheet for the three showpieces.** Stone, Bronze and Medieval each have one drop-2 tell, so one sheet with
  three rows is easier to read than three one-row sheets. Gunpowder and Industrial have a sheet each.
- **Six of the eighteen cells per row on the sheets** (dev 844 in all three modes, dev 1280, production 844 normal,
  production 1280 Reduce), so a sheet stays under 400 KB. The other twelve cells were checked and showed the same
  beat on the same tick.
- **Committed images kept small:** 3 sheets (810 KB) and 13 review images (about 900 KB), all webp at 844 px
  height 390 or less per panel. Full frames stay out of the repo.
- **Severity:** the three art S2 are not S1 because each tell does draw on the right troop on the right tick and
  the caption teaches the rule; they block a good release, not the switch-on. The Sapper's class row is S2, not
  S1, for the same reason: the line above it is right.
- **Dropped one candidate finding:** "hops back 60" (Voltigeurs) without a unit. The copy guide and other strings
  already use bare distances ("closer than 90", "100 further"), so it is house style, not a slip.

## Measurements

- **Determinism:** every beat on the same tick in all 12 cells of its shot: Burn 919, Overrun 1823, Rampage 1443,
  Backstep 276, Firing Line 323 (Carbineers 320), Square 837, Momentum 578, Focus 1110, Tunnel 713 and 959,
  Spotting 381, Phalanx 1049, Wedge 1125. Five shots re-run on c9cac892 after the merge: same ticks.
- **Card detail:** 43 drop-2 cards at 844 x 390, 667 x 375 and 1280 x 720: no clipped text at 844 or 1280; at 667
  only the header age label hides, on every card (the screen's own rule).
- **Numbers:** every number in the drop-2 card texts matches `drop2.ts`.
- **Captions:** seven captions seen in the drop-2 battles (five drop-2 rules plus Momentum and Cover), all fit at 667, 844 and 1280.

## Screenshots

Contact sheets in `docs/signatures/reports/drop2-captures/`; review images in
`docs/signatures/reports/drop2-review/` (`art-*.webp`, `ui-*.webp`), each named in its finding.

## Not done

- The play review (waits for A2.7, per the brief).
- War Cry, Shield Wall and the Steam Tractor stagger were found by the seed scan and are in `video-2.md`, but did
  not go through the 18-cell matrix (they are drop-1 rules on drop-2 bodies).
- The video itself (needs the owner's answer and the play pass).

## Checks before push

On the merged tree (c9cac892 plus this package): `npm run typecheck` pass, `npm run lint` pass, the whole vitest
suite pass (621 files passed, 1 skipped; 11,955 tests passed, 3 skipped), `npm run build` pass. Screenshots at
844 x 390 and 1280 x 720 are the capture matrix above.

## Questions for the orchestrator

1. S2-1 of the UI review: option 1 (drop unbacked Weak classes) or option 2 (build the Weak row from the named
   counters)? Option 2 also closes S3-1 but changes rows on drop-1 cards, so it touches two test files.
2. Does PLAN-2 want a drop-2 War Path node (UI S3-4), or is teaching by caption only the plan?
3. The three art S2 belong to the visuals package; should they go to G-art as one fix round before the video is
   recorded? The video script marks Burn, Focus and the Tunnel at your gate as the shots to re-judge after it.

## Summary

Every drop-2 tell is captured in both builds, both sizes and all three graphics modes, on the same tick everywhere.
Art and UI both pass for switch-on with no S1; four S2 (Burn's look, the Steam Driller's Focus, the Tunnel warning
at your own gate, the Sapper's "Weak vs Ranged") should be fixed before release. The video 2 script is ready to
record once the owner answers on formations and the play pass is done.

READY FOR REVIEW 2d8cb42f
