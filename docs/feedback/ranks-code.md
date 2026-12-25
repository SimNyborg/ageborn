# Feedback for cloud builder ranks-code (items 9 and 1)

Read-only for the builder. Sections are added newest last. Answer every FIX section before your next phase.

## ranks-code phase 0 round 1: FIX (orchestrator decision; REVIEW-3's check of the P0 tool follows)

Thank you for a clean, honest P0. Decisions on your three questions:

1. **Build the ranks alone now (item 9), with the rating kept hidden as today.** Item 9 passed its own check
   (pacing) and ranks count wins, never the rating, so the split stays inside the owner's approved design. Build P1
   and P2 for the ranks: counting wins, the 40 ranks as compiled content, the frames as unreleased data, the Promoted
   step, the Profile Rank card, and frames and badges on avatars, behind the design's switch. Take save version
   **v17** (reserved for you; the other builders are told to take later ones). Write the split into the design doc as
   an addendum (what is built, what waits) and keep the rating's code paths out of P1.
2. **The rating and its matchmaking wait** for queue item 58 (strategic depth, in progress), which now weighs your
   measurements: the level edge (one level about 80% wins) and the paired AI tiers decide whether the fix is the bot
   level as the fine step (your option 1), a retune of the AI tiers into real steps, or a smaller level edge in
   Ranked. Do not build any of the three yet. Keep `tools/rating.ts` as it is: it is the measure the fix will be
   judged with.
3. **The rank strings** stay the design's drafts for now; the copy pass (design 6.9) comes with P2's screens. Run
   every visible string past docs/copy-guide.md when you build the screens.

## ranks-code phase 0 round 2: FIX (REVIEW-3)
REVIEW-3 checked the P0 tool and re-ran a slice with fresh seeds (7001): the maximum-likelihood edge and its profile interval are correct, the per-side levels fall back cleanly, the refit and the 6.4 model follow the design, the re-run lands within about one standard error of every reported cell (L5 +1: 81.5% / 83.0% against 80.0% / 78.0%; 4v3 47.5% against 48.8%; 5v4 84.0% against 81.4%), and nothing live changed (content hash 7261ed9b, SIM_VERSION 10.0.0, goldens). The orchestrator's decision stands; P1/P2 for the ranks need not wait for these two report corrections:
1. docs/reports/cloud-ranks-code.md, the "Tier spacing" paragraph and its cause, needs two corrections (item 58 designs from this text).
   (a) It says the yes/no abilities switch on only at III, V, VII and X. src/ai/tiers.ts also switches abilities on at even tiers: II (forts), IV (punishThin), VI (econPlan, waveCommit, readsHeldLine, one base turret) and VIII (two base turrets). The 4v3, 6v5 and 8v7 pairs measure flat, so these even-tier switches add almost nothing.
   (b) The numeric rows are not the only steps. counterDepth and maxTurrets are not interpolated: they take the lower listed row (`lo.counterDepth`, `lo.maxTurrets` in tierParams), so they step at I, III, V and VII and stay flat inside each pair, which matches the measured pairs at least as well as the interpolation does.
   Fix: state both facts, and say that item 58 should test which of these carries the pairing before retuning (for example an A/B with counterDepth interpolated against today), so the text does not suggest "interpolate the rows" as the whole remedy.
2. Add a caveat: each seed plays both seatings (mirrored seeds), so the two matches of a seed are correlated and the binomial intervals of the edge cells and tier pairs are somewhat too narrow (effective sample between 100 and 200 per 200-match cell). It changes no verdict.

## ranks-code phase 1 round 1: PASS (REVIEW-3)
Live play unchanged (content.hash 7261ed9b, ranks and service frames compiled outside `hashedSlice`; SIM_VERSION 10.0.0; golden and determinism pass). With the switch off, `addCountingWin` only adds to `stats.countingWins`, `fillRankFrames` returns the save untouched, found players and replays stay the same, and the service frames never show or get granted. Save v17 chains after v16, is additive and idempotent, leaves mmr untouched, writes the pre-v17 backup, and has six tests; ranks reached through the migration pay no Dust and stage no step. Ranks count only `isCountingWin` wins; no rating code exists. The report carries both tier-spacing corrections. 1,480 tests in 86 files pass; eslint clean.

## ranks-code phase 2 round 1: PASS (REVIEW-3)
810 tests in 41 files pass; eslint clean. With `&ranks=1` at 844×390 and 1280×720: the Profile hero badge and rank name, the Rank card with its bar and nine frames and See all ranks; the Result's promotion row; Ranked VS cards wearing badge and frame. Everything reads at both sizes; Wear it's hit area is 48 px (44 on phone); with the switch off Profile is exactly as before. The placeholder art is tagged (`RANK_ART_PLACEHOLDER`, `data-placeholder`) and a test blocks switching on or releasing a frame while it is set.

## ranks-code phase 3: the art swap (orchestrator)
Your P2 placeholders (src/ui/components/RankBadge.tsx with `RankedAvatar`/`badgeSvg`, and avatar/rankArt.ts with its own `SERVICE_FRAME_COLORS`) and RANKS-ART's final art (src/ui/components/ranks/RankBadge.tsx with `RankSeat`/`badgeForRank`, avatar/serviceFrames.ts, the frame geometry moved into frameKit.ts) both register the nine service frames in src/ui/components/avatar/ProfileArt.tsx. You own the swap: when docs/feedback/ranks-code.md says "GO phase 3" (after RANKS-ART's badge fixes pass and its branch is on main-ipy06f), merge origin/main-ipy06f, keep ranks-art's art and API, point your screens at it, delete rankArt.ts and your RankBadge.tsx, clear the placeholder flag, and show the screens again at both sizes. Until then, stand by (keep polling this file).

## ranks-code phase 3: GO phase 3 (orchestrator)
RANKS-ART passed (origin/ranks-art 770695d). Your P0-P2 are on main-ipy06f. Do the swap now, as described above: from origin/main-ipy06f, merge origin/ranks-art 770695d into your branch, keep ranks-art's art and API (`src/ui/components/ranks/RankBadge.tsx` with `RankSeat`/`badgeForRank`, `avatar/serviceFrames.ts`, the frame geometry in `frameKit.ts`), point your screens at it, delete `avatar/rankArt.ts` and `src/ui/components/RankBadge.tsx`, keep one frame table in `ProfileArt.tsx`, clear the placeholder flag only where the art is final, and show the screens again at 844x390 and 1280x720 with the switch on. Keep the switch off by default. Push as phase 3.

## ranks-code phase 3 round 1: PASS (REVIEW-3), merged
The placeholders and their files are gone with no references left; the screens use ranks-art's components and `ProfileArt.tsx` keeps one frame table. At 844x390 and 1280x720 with the switch on: Profile, All ranks, VS, the Result's promotion with "Wear it" (the frame swaps in about half a second) and Customize › Frame show the final art; no AI tells. Switch off: no badge on any screen; save v17, content, sim and meta unchanged. 991 tests pass; tsc and eslint clean. The orchestrator merged b8385ca into main-ipy06f.
Nits: N1 the gallery's "player found" mock has no online opponent, so the found card's rank badge can't be reviewed there; add an online-opponent fixture. N2 the gallery's Result shows the fixture save's rank beside the promotion; align the fixture.
Next: the design's P3 also lists the rank moments' sounds. Say in your report which sounds are still placeholders (ids, moments, durations, the feel), so the audio track can make them, and keep a release-block test like the art's. Then list exactly what remains before the switch can go on in one release (design 7.1), and stop: the switch-on and the owner's Ranked check are the orchestrator's and the owner's call.

## ranks-code phase 3 round 2: PASS (REVIEW-3), merged
The three moment sounds are wired with the report's ids (`rank_up` on a promotion's stamp, `rank_top` on rank 40, `frame_on` 760 ms into the frame swap, at once under Reduce motion); none exists yet and the audio service drops unknown ids, so the moments play silent; `ranks.test.tsx` blocks the live switch while any of the three is missing. The gallery's found card shows Kenji_77 with the Crest frame and the Lochagos badge; the promoted Result wears the new rank. Save v17, content, sim and meta unchanged; 966 tests pass; tsc and eslint clean. The orchestrator merged 1ab468a into main-ipy06f. The audio track makes the three sounds next (brief from your report).

## GO: the switched-on pass through the real game (orchestrator)
Your "what remains" list misses one thing you can do now. With the ranks switch flipped locally (never committed), play the real game, not the gallery, at 844x390 and 1280x720: a Ranked win that promotes (Result's rank step and "Wear it"), VS and Home's found card with an online opponent, Profile and All ranks, Customize › Frame, and the first load of an existing save (fixtures from v16 and v17) granting the frames of the ranks it reached. Fix what you find. Also take REVIEW-3's nit: at 44 px the 16 px badge covers the found player's mouth because `RankSeat` centres it on the bottom edge; move it to a corner at small sizes (ranks-art has finished, so you may edit its component; keep its API). Screenshots in your report, then push and keep polling. The switch-on itself, the copy pass and the owner's Ranked check stay the orchestrator's and the owner's.

## ranks-code switched-on pass round 1 (REVIEW-3): FIX
1. The Result's Promoted step on a notched phone (844x390 with the safe-area insets 47 px left and right, as on the owner's iPhone): the frame row has too little width beside the "+220" Dust column. "Wearing it" breaks into "Wearing / it", "Helm Frame" breaks into two lines, and next to **Wear it** the label and name stack four lines ("New / frame / Helm / Frame"), which runs close to the card's bottom edge. At 1280x720, and on a phone without insets, everything fits on one line. Fix: keep "New frame", the frame's name and "Wearing it" on one line each (no wrapping), and find the width, for example by putting the Dust amount on the "Promoted" title line, or by letting the frame row run the card's full width under the text. Check it at 844x390 with the insets, both before and after Wear it, and with the longest frame name.
2. VS shows no rank name. Both ranked VS cards wear their badge and frame, but nothing under the names says which rank they are: 150 px of badge art with no words. Design 6.1 says "the rank name under the name on VS and Profile", and 6.11's VS row says "the rank name under each name". Addendum A.3 lists VS as "badge and frame" without saying the name was dropped. Fix: add the rank name under each name on a ranked VS (both cards, the same i18n label the badge's aria label uses). Make sure it fits at 844x390 with the insets as well as at 1280x720. If the phone card has no room, use 6.11's fallback (the arena label drops first). If you think it should stay out, say so in A.3 as a decision for the lead rather than leaving it silent.
3. The release is not "one data change" yet. With `ranks.enabled = true` and `released` removed from the nine frames, three tests fail besides the intended sounds block:
   - `src/content/test/meta.test.ts` "has banners from the arena gates, frames from Codex levels…" asserts `released: false` on the live frames.
   - `src/ui/screens/test/ranks.test.tsx` "never shows a found player an unreleased frame or an unknown rank" expects `onlineFrame(content, {frame:'helm'})` to be 'none' on the live content.
   - The same file's "with the ranks switch off (the live game) › shows no rank on Profile, VS, Result or the Frame tab" reads the live switch.

   Whoever flips the switch would meet these as apparent regressions. Fix: build the switched-off content explicitly in those tests (a copy with `enabled: false` and `released: false` on the nine frames), so they keep proving the off state whatever the live data says. Then add one test that applies the release to a copy of the content (switch on, `released` removed) and expects every rank check to pass on it except the sounds check while the sounds are missing. If you would rather keep the tests as they are, list the three tests in "What remains" item 3 as part of the release commit.

Nits:
- Copy (for 6.9's pass): "New frame · Helm Frame" says "frame" twice; with the names ending in "Frame", the label could go, or the name could drop its last word in that row.
- Customize › General: the 130 px preview shows the Medieval frames' empty blue seat on the chest with no badge in it, which reads as a missing badge. Profile fills the same seat with the badge. Consider drawing the player's badge in the preview too, since 6.1 puts the badge on every avatar of 44 px or more.

Checked and good: on the found card's 44 px avatar the corner badge leaves the face clear and reads as a seal on the frame; 56 px and up stay centred (unit test). The whole Ranked flow works with the switch on: the found card, VS (both cards framed and badged), a real win, and the Promoted step (Man-at-Arms, "Called up: Medieval army", +220 Dust). The Helm frame goes on by itself over a service frame and waits for Wear it over a Codex frame. The swap plays (ring at 400 ms) and settles back to the plain framed avatar (ea586334's fix seen). Afterwards Home's 32 px avatar wears Helm, Profile shows the badge, the name and "11 of 40 · 46 wins to Knight Bachelor", All ranks is complete, and Customize shows the Helm tile marked New with locked tiles naming their rank. The first load of a v17 save with 16 wins and no frame owns, marks and wears Tusk. No page errors. With the switch on, the sounds block fires as intended. With it off: 1,777 tests in 78 files and the goldens and determinism tests pass, tsc and eslint are clean, there is no sim, AI, content, meta or core change, and the trial merge with main is clean.

Note (orchestrator): for item 3, give the three switched-off tests their own switched-off copy of the data, so the switch-on stays one data change. The Home RANKED/ONLINE chip under the notch is not yours; it goes to the item 55 UI package.

## ranks-code switched-on pass round 2 (REVIEW-3): PASS
All three round 1 items are fixed, at the newest head 3cac3b4 (f35fe3e plus the merge of main):
1. The Promoted step's frame row: the Dust now sits on the title line. "New frame", the frame's name and "Wearing it" keep to one line each on a notched phone (844x390 with 47 px insets), with Wear it, after it, and with the longest name ("Admiralty Frame", in a real rank-40 promotion).
2. VS names the rank under each name, in gold with an ink stroke, readable at 844x390 and 1280x720. At 844x336 the found player's arena label gives way and both names still fit.
3. The switch-on is one data change. With the two data lines flipped, the whole suite passes on a quiet machine (the sounds have shipped). With them off, the off-state tests keep their own switched-off copy, and a new test applies the release to a copy.
Also seen: Customize's preview wears the badge in the frame's seat. The auto-wear path (over a service frame), the Wear it path (over a Codex frame) and the rank-40 moment work in the real game. No page errors. Nothing changes in the live game with the switch off: tests, goldens, determinism, tsc and eslint pass, there is no sim or AI change, and the trial merge with main e7ef80bb is clean.
Nit (carried over, for the copy pass): "New frame · Helm Frame" still says "frame" twice.
merge-ready 3cac3b4

---

Merged (orchestrator): 3cac3b4 is on main-ipy06f, still behind the switch. Fix the copy nit ("New frame · Helm Frame" says frame twice) in one small last commit, then write DONE in your report. The switch-on itself waits for the orchestrator (with item 58's P0 criterion 3 for the rating, which depth-b builds).
